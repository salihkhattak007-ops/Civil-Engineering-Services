import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  ENGINEERING_DESK_SYSTEM_INSTRUCTION,
  validateChatPayload,
  formatHistoryForGemini,
} from './js/chatLogic.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env if present without overriding runtime-injected environment variables
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(path.join(__dirname, '.env'));
  } catch {
    // No local .env file present; rely on process.env
  }
}

const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 64 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const BLOCKED_STATIC_FILES = new Set([
  'server.mjs',
  'package.json',
  'package-lock.json',
  'bun.lock',
  'metadata.json',
]);

let cachedClientKey = null;
let cachedAiClient = null;

function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  if (cachedAiClient && cachedClientKey === apiKey) {
    return cachedAiClient;
  }
  cachedClientKey = apiKey;
  cachedAiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedAiClient;
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = raw ? JSON.parse(raw) : {};
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('Invalid JSON request body.'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => {
      reject(Object.assign(err, { statusCode: 400 }));
    });
  });
}

function classifyGeminiError(err) {
  const status = Number(err?.status || err?.code || 0);
  const rawMessage = String(err?.message || '');

  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      statusCode: 403,
      message:
        'The Engineering Desk Assistant could not authenticate. Please verify the Gemini API key in Settings > Secrets.',
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      statusCode: 429,
      message:
        'The Engineering Desk Assistant is temporarily at request capacity. Please try again in a moment or message 0340 9301260 directly on WhatsApp.',
    };
  }

  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      statusCode: 502,
      message: 'The configured consultation assistant service was unavailable. Please retry shortly.',
    };
  }

  return {
    statusCode: 502,
    message:
      'Unable to reach the Engineering Desk Assistant right now. Please try again or call/WhatsApp 0340 9301260 directly.',
  };
}

function isTransientError(err) {
  const status = Number(err?.status || err?.code || 0);
  return status === 429 || (status >= 500 && status < 600);
}

async function openStreamWithRetry(chat, latestMessage, maxRetries = 2) {
  let attempt = 0;
  let lastError;

  while (attempt <= maxRetries) {
    try {
      return await chat.sendMessageStream({ message: latestMessage });
    } catch (err) {
      lastError = err;
      if (!isTransientError(err) || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 350 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt += 1;
    }
  }
  throw lastError;
}

async function handleChatApi(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, err.statusCode || 400, { error: err.message || 'Invalid request.' });
    return;
  }

  const validation = validateChatPayload(body);
  if (!validation.valid) {
    sendJson(res, 400, { error: validation.error });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    sendJson(res, 503, {
      error:
        'The Engineering Desk Assistant is not configured with an API key yet. Please check Settings > Secrets or contact Muhammad Salih Khattak directly at 0340 9301260.',
    });
    return;
  }

  const { history, latestMessage } = formatHistoryForGemini(validation.messages);

  let stream;
  try {
    const chat = ai.chats.create({
      model: validation.mode.model,
      history,
      config: {
        systemInstruction: ENGINEERING_DESK_SYSTEM_INSTRUCTION,
      },
    });
    stream = await openStreamWithRetry(chat, latestMessage);
  } catch (err) {
    console.error('[api/chat] upstream error:', err?.message || err);
    const classified = classifyGeminiError(err);
    sendJson(res, classified.statusCode, { error: classified.message });
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  try {
    let emittedAny = false;
    for await (const chunk of stream) {
      const text = chunk?.text;
      if (typeof text === 'string' && text.length > 0) {
        emittedAny = true;
        res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
      }
    }

    if (!emittedAny) {
      res.write(
        `data: ${JSON.stringify({
          error: 'No response text was returned. Please rephrase your question and try again.',
        })}\n\n`
      );
    } else {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }
  } catch (err) {
    console.error('[api/chat] stream interruption:', err?.message || err);
    const classified = classifyGeminiError(err);
    res.write(`data: ${JSON.stringify({ error: classified.message })}\n\n`);
  } finally {
    res.end();
  }
}

function isSafeStaticRequest(relativePath) {
  const normalized = relativePath.replace(/\\/g, '/');
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length === 0) return false;
  if (segments.some((seg) => seg.startsWith('.') || seg === 'node_modules')) {
    return false;
  }
  const filename = segments[segments.length - 1];
  if (filename.endsWith('.test.ts') || filename.endsWith('.test.js')) {
    return false;
  }
  if (segments.length === 1 && BLOCKED_STATIC_FILES.has(segments[0])) {
    return false;
  }
  return true;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/health' || urlPath === '/api/health') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }
    if (req.method === 'HEAD') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end();
      return;
    }
    sendJson(res, 200, { ok: true, status: 'ready' });
    return;
  }

  if (urlPath === '/api/chat') {
    handleChatApi(req, res);
    return;
  }

  if (urlPath === '/favicon.ico') {
    res.writeHead(204, { 'Cache-Control': 'public, max-age=86400' });
    res.end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  if (!isSafeStaticRequest(relativePath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const resolvedPath = path.resolve(__dirname, relativePath);
  if (!resolvedPath.startsWith(__dirname + path.sep) && resolvedPath !== path.join(__dirname, 'index.html')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isCodeOrDoc = ext === '.html' || ext === '.js' || ext === '.mjs' || ext === '.css' || ext === '.json';
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': isCodeOrDoc ? 'no-store, no-cache, must-revalidate, max-age=0' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };
    if (isCodeOrDoc) {
      headers.Pragma = 'no-cache';
      headers.Expires = '0';
    }
    res.writeHead(200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(resolvedPath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Civil Engineering Services server listening on http://localhost:${PORT}`);
});
