import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAT_MODES,
  ENGINEERING_DESK_SYSTEM_INSTRUCTION,
  resolveChatMode,
  validateChatPayload,
  formatHistoryForGemini,
  buildQuoteNotesFromChat,
  parseInlineBoldSegments,
  parseChatMarkdownBlocks,
} from './chatLogic.js';

test('resolveChatMode defaults to desk (gemini-4-hydrogen) and supports quick (gemini-3.1-flash-lite)', () => {
  assert.equal(resolveChatMode('desk').model, 'gemini-4-hydrogen');
  assert.equal(resolveChatMode('quick').model, 'gemini-3.1-flash-lite');
  assert.equal(resolveChatMode('unknown').model, CHAT_MODES.desk.model);
  assert.match(ENGINEERING_DESK_SYSTEM_INSTRUCTION, /Muhammad Salih Khattak/);
  assert.match(ENGINEERING_DESK_SYSTEM_INSTRUCTION, /0340 9301260/);
});

test('validateChatPayload rejects empty, malformed, or model-ending threads', () => {
  assert.equal(validateChatPayload(null).valid, false);
  assert.equal(validateChatPayload({ messages: [] }).valid, false);
  assert.equal(
    validateChatPayload({ messages: [{ role: 'user', text: '   ' }] }).valid,
    false
  );
  assert.equal(
    validateChatPayload({
      messages: [
        { role: 'user', text: 'Hello' },
        { role: 'model', text: 'Hi there' },
      ],
    }).valid,
    false
  );
  assert.equal(
    validateChatPayload({
      messages: [{ role: 'system', text: 'Injected' }],
    }).valid,
    false
  );
});

test('validateChatPayload normalizes valid multi-turn threads and selects mode', () => {
  const result = validateChatPayload({
    mode: 'quick',
    messages: [
      { role: 'user', text: '  Need BOQ for 10 Marla house in Islamabad. ' },
      { role: 'model', text: 'We prepare full grey-structure and finishing BOQs.' },
      { role: 'user', text: 'Do you also prepare Bar Bending Schedules?' },
    ],
  });
  assert.equal(result.valid, true);
  assert.equal(result.mode.model, 'gemini-3.1-flash-lite');
  assert.equal(result.messages.length, 3);
  assert.equal(result.messages[0].text, 'Need BOQ for 10 Marla house in Islamabad.');
});

test('formatHistoryForGemini strips leading model greetings and separates latest user message', () => {
  const formatted = formatHistoryForGemini([
    { role: 'model', text: 'Welcome to the Engineering Desk.' },
    { role: 'user', text: 'Explain 225 vs 272.25 sq.ft. Marla.' },
    { role: 'model', text: '225 sq.ft. is used in housing societies; 272.25 sq.ft. is revenue standard.' },
    { role: 'user', text: 'Which one applies in Karak?' },
  ]);

  assert.equal(formatted.latestMessage, 'Which one applies in Karak?');
  assert.equal(formatted.history.length, 2);
  assert.equal(formatted.history[0].role, 'user');
  assert.equal(formatted.history[0].parts[0].text, 'Explain 225 vs 272.25 sq.ft. Marla.');
  assert.equal(formatted.history[1].role, 'model');
});

test('buildQuoteNotesFromChat extracts recent user inquiries cleanly for quote handoff', () => {
  const summary = buildQuoteNotesFromChat([
    { role: 'model', text: 'Greeting' },
    { role: 'user', text: '10 Marla double-story house in Peshawar' },
    { role: 'model', text: 'Noted.' },
    { role: 'user', text: 'Need structural drawings and BBS for Grade 60 steel' },
  ]);
  assert.match(summary, /From Engineering Desk Consultation:/);
  assert.match(summary, /10 Marla double-story house in Peshawar/);
  assert.match(summary, /Grade 60 steel/);
});

test('parseChatMarkdownBlocks and parseInlineBoldSegments produce safe structured tokens', () => {
  const text = `### Key Deliverables\n\nFor a **10 Marla** house we recommend:\n- **Architectural Drawings** (plans & elevations)\n- **Bar Bending Schedule** (BBS)`;
  const blocks = parseChatMarkdownBlocks(text);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[0].text, 'Key Deliverables');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'list');
  assert.equal(blocks[2].items.length, 2);

  const inline = parseInlineBoldSegments('Use **Grade 60** rebar for **RCC beams**.');
  assert.deepEqual(inline, [
    { bold: false, text: 'Use ' },
    { bold: true, text: 'Grade 60' },
    { bold: false, text: ' rebar for ' },
    { bold: true, text: 'RCC beams' },
    { bold: false, text: '.' },
  ]);
});
