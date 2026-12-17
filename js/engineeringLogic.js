export const WHATSAPP_NUMBER = '923409301260';
export const DISPLAY_PHONE = '0340 9301260';
export const SQFT_TO_SQM = 0.092903;
export const MARLA_PER_KANAL = 20;

export const MARLA_STANDARDS = {
  standard: {
    id: 'standard',
    label: '225 sq.ft. (Standard)',
    sqftPerMarla: 225,
  },
  revenue: {
    id: 'revenue',
    label: '272.25 sq.ft. (Revenue)',
    sqftPerMarla: 272.25,
  },
};

export const SERVICES_CATALOG = [
  {
    id: 'architectural-drawings',
    number: '01',
    name: 'Architectural Drawings',
    category: 'design',
    discipline: 'Drafting · Residential & Commercial',
    summary:
      'Detailed architectural floor plans, elevations, sections, and working layout drawings engineered for practical site execution and spatial efficiency.',
    deliverables:
      'Dimensioned floor plans, front & side elevations, cross-sections, door/window schedules, and furniture/circulation layouts.',
  },
  {
    id: 'structural-drawings',
    number: '02',
    name: 'Structural Drawings',
    category: 'design',
    discipline: 'Structural · RCC & Load-Bearing',
    summary:
      'Reinforced concrete framing, footing layouts, beam-column joints, slab reinforcement schedules, and structural detailing aligned with seismic safety.',
    deliverables:
      'Excavation & foundation plans, column layout & tie schedules, lintel/plinth beams, roof slab steel detailing, and structural notes.',
  },
  {
    id: '3d-visualization',
    number: '03',
    name: '3D Visualization & 3D Drawings',
    category: 'design',
    discipline: '3D Modeling · Exterior & Interior',
    summary:
      'Photorealistic exterior elevations, interior architectural views, and 3D massing models to verify proportions and finishes before construction begins.',
    deliverables:
      'Daylight exterior facade views, interior room visualizations, material/color studies, and 3D volumetric perspective sheets.',
  },
  {
    id: 'topographic-surveying',
    number: '04',
    name: 'Topographic Surveying',
    category: 'estimation',
    discipline: 'Surveying · Land & Alignment',
    summary:
      'Field topographic surveys, reduced-level grids, contour mapping, and plot boundary measurements for residential sites and road corridors.',
    deliverables:
      'Contour & elevation maps, plot coordinate verification, road longitudinal profiles, cross-sections, and cut-fill reference data.',
  },
  {
    id: 'quantity-estimation-boq',
    number: '05',
    name: 'Quantity Estimation & BOQ Preparation',
    category: 'estimation',
    discipline: 'Estimation · Building & Roads',
    summary:
      'Disciplined material quantity takeoffs and structured Bills of Quantities (BOQ) for grey structure, finishing, and civil infrastructure works.',
    deliverables:
      'Item-wise earthwork, PCC/RCC concrete, brick/block masonry, plaster, finishes, and road layer quantities in structured BOQ sheets.',
  },
  {
    id: 'bar-bending-schedules',
    number: '06',
    name: 'Bar Bending Schedules (BBS)',
    category: 'estimation',
    discipline: 'Rebar BBS · Steel Optimization',
    summary:
      'Comprehensive reinforcement bar bending schedules designed to minimize site steel wastage and streamline cutting and fixing on site.',
    deliverables:
      'Member-wise bar marks, bar diameters, cutting lengths, bend geometries, stirrup/tie counts, and diameter-wise steel tonnage summaries.',
  },
  {
    id: 'rate-analysis-ipc',
    number: '07',
    name: 'Rate Analysis & IPC Billing',
    category: 'estimation',
    discipline: 'Commercial · Rates & Contracts',
    summary:
      'Transparent construction rate analysis, Interim Payment Certificates (IPC), variation orders, and price escalation billing documentation.',
    deliverables:
      'Labor/material/plant rate buildups, running IPC measurement sheets, abstract of cost, variation valuations, and escalation records.',
  },
  {
    id: 'site-supervision',
    number: '08',
    name: 'Site Inspection & Construction Supervision',
    category: 'field',
    discipline: 'Field Control · Quality Assurance',
    summary:
      'On-site engineering inspections covering layout setting-out, steel and formwork verification, concrete pouring oversight, and milestone checks.',
    deliverables:
      'Pre-pour steel & shuttering sign-off, concrete batching/curing supervision, alignment verification, and periodic progress reporting.',
  },
];

export function filterServices(services, category) {
  if (!category || category === 'all') {
    return services;
  }
  return services.filter((item) => item.category === category);
}

export function formatNumber(num, decimals = 0) {
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function convertArea({ value, unit = 'marla', marlaSqft = 225 }) {
  const safeValue = Number.isFinite(value) && value > 0 ? value : 1;
  const safeMarlaSqft = Number.isFinite(marlaSqft) && marlaSqft > 0 ? marlaSqft : 225;

  const sqft = unit === 'marla' ? safeValue * safeMarlaSqft : safeValue;
  const marla = sqft / safeMarlaSqft;
  const kanal = marla / MARLA_PER_KANAL;
  const sqm = sqft * SQFT_TO_SQM;

  return { sqft, marla, kanal, sqm, marlaSqft: safeMarlaSqft };
}

export function computeProjectScope({
  projectType = 'Residential House',
  areaValue = 10,
  areaUnit = 'marla',
  marlaSqft = 225,
  scaleTier = 'standard',
  deliverables = {
    drawings: true,
    survey: false,
    boqBbs: true,
    supervision: false,
  },
}) {
  const converted = convertArea({
    value: areaValue,
    unit: areaUnit,
    marlaSqft,
  });

  // Multiplier for total built-up scope complexity based on building stories or road tier
  const tierMultiplier =
    scaleTier === 'multi' ? 1.85 : scaleTier === 'double' ? 1.35 : 1.0;
  const effectiveSqft = converted.sqft * tierMultiplier;

  const selectedDeliverables = [];
  if (deliverables.drawings) {
    selectedDeliverables.push(
      projectType === 'Road / Infrastructure'
        ? 'Geometric Alignment, Cross-Sections & Drainage Drawings'
        : 'Architectural, Structural & 3D Visualization Drawings'
    );
  }
  if (deliverables.survey) {
    selectedDeliverables.push(
      'Topographic Field Survey, Reduced Levels & Contour Mapping'
    );
  }
  if (deliverables.boqBbs) {
    selectedDeliverables.push(
      'Quantity Estimation (BOQ), Bar Bending Schedules (BBS) & Rate Analysis'
    );
  }
  if (deliverables.supervision) {
    selectedDeliverables.push(
      'Site Inspection, Construction Supervision & IPC Billing Support'
    );
  }
  if (selectedDeliverables.length === 0) {
    selectedDeliverables.push(
      'Initial Technical Consultation & Preliminary Scope Review'
    );
  }

  let complexityLabel = 'Standard Package';
  let timelineWindow = '1–2 Weeks';
  let deliveryStage = 'Drafting & estimation';

  const hasSupervision = Boolean(deliverables.supervision);
  const hasSurvey = Boolean(deliverables.survey);

  if (effectiveSqft <= 2600 && !hasSurvey && projectType !== 'Road / Infrastructure') {
    complexityLabel = 'Compact / Standard';
    timelineWindow = '1–2 Weeks';
    deliveryStage = hasSupervision
      ? 'Design & BOQ + phased site checks'
      : 'Working drawings & quantity schedules';
  } else if (effectiveSqft <= 9500) {
    complexityLabel = 'Multi-Discipline';
    timelineWindow = '2–3 Weeks';
    deliveryStage = hasSupervision
      ? 'Full technical set + site supervision'
      : 'Detailed engineering sheets & BOQ/BBS';
  } else {
    complexityLabel = 'Comprehensive / Large';
    timelineWindow = '3–5 Weeks';
    deliveryStage = hasSupervision
      ? 'Phased engineering + field oversight'
      : 'Comprehensive design, BOQ & billing';
  }

  const tierLabelMap =
    projectType === 'Road / Infrastructure'
      ? {
          standard: 'Access Road / Local Corridor',
          double: 'Collector Road / Culverts',
          multi: 'Major Civil Infrastructure',
        }
      : {
          standard: 'Single Story / Ground Level',
          double: 'Double Story (Ground + First)',
          multi: 'Multi-Story / Basement + Floors',
        };

  const scaleLabel = tierLabelMap[scaleTier] || tierLabelMap.standard;

  const whatsappMessage = [
    'Assalam-o-Alaikum Muhammad Salih Khattak (Civil Engineering Services),',
    'Indicative Project Scope Inquiry:',
    `• Project Type: ${projectType} (${scaleLabel})`,
    `• Site Area: ${formatNumber(converted.marla, 1)} Marla @ ${marlaSqft} sq.ft. (${formatNumber(converted.sqft, 0)} sq.ft. / ${formatNumber(converted.sqm, 1)} sq.m.)`,
    `• Package Tier: ${complexityLabel}`,
    `• Selected Deliverables: ${selectedDeliverables.join('; ')}`,
    `• Indicative Window: ${timelineWindow} (Subject to drawing/site verification)`,
  ].join('\n');

  return {
    projectType,
    scaleTier,
    scaleLabel,
    ...converted,
    effectiveSqft,
    deliverables: selectedDeliverables,
    complexityLabel,
    timelineWindow,
    deliveryStage,
    whatsappMessage,
    whatsappUrl: buildWhatsAppUrl(whatsappMessage),
  };
}

export function validateInquiryForm(fields) {
  const errors = {};
  const name = (fields.clientName || '').trim();
  const phone = (fields.clientPhone || '').trim();
  const location = (fields.projectLocation || '').trim();

  if (name.length < 2) {
    errors.clientName = 'Please enter your full name (at least 2 characters).';
  }

  const digitsOnly = phone.replace(/[^\d]/g, '');
  if (!phone) {
    errors.clientPhone = 'Please provide a phone or WhatsApp number for callback.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.clientPhone =
      'Enter a valid Pakistani or international number (e.g., 0340 9301260).';
  }

  if (location.length < 2) {
    errors.projectLocation = 'Please enter the project city or site location.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildInquiryBrief(fields) {
  const name = (fields.clientName || '').trim() || '[Your Name]';
  const phone = (fields.clientPhone || '').trim() || '[Your Contact Number]';
  const service = (fields.serviceSelect || '').trim() || 'Architectural Drawings';
  const location = (fields.projectLocation || '').trim() || 'Pakistan';
  const category = (fields.projectCategory || '').trim() || 'Residential House';
  const area = (fields.projectAreaNote || '').trim() || 'To be confirmed';
  const notes =
    (fields.projectNotes || '').trim() ||
    'Please share estimated fee, turnaround schedule, and next steps.';

  return [
    'Assalam-o-Alaikum Muhammad Salih Khattak,',
    'Project Consultation Request — Civil Engineering Services',
    '',
    `Client Name: ${name}`,
    `Phone / WhatsApp: ${phone}`,
    `Primary Service: ${service}`,
    `Project Category: ${category}`,
    `Site Location: ${location}`,
    `Approx. Area / Length: ${area}`,
    `Technical Notes: ${notes}`,
  ].join('\n');
}

export const PAKISTAN_ZONES = {
  nationwide: {
    key: 'nationwide',
    title: 'All Over Pakistan — Nationwide Engineering Coverage',
    mode: 'Complete Remote Engineering Desk + Scheduled Onsite Mobilization Across Pakistan',
    desc: 'Supporting homeowners, builders, and civil contractors in every city across Pakistan with architectural and structural drawings, 3D exterior/interior views, BOQ takeoffs, Bar Bending Schedules (BBS), rate analysis, IPC billing, and arranged onsite supervision.',
    response: 'Online Estimates: Same Day · Site Mobilization: Scheduled Nationwide',
    provinces: ['kpk', 'punjab', 'balochistan', 'sindh', 'gb_ajk'],
  },
  kpk: {
    key: 'kpk',
    title: 'Karak & Khyber Pakhtunkhwa — Head Office & Provincial Hub',
    mode: 'Full Onsite & Office Coordination · Yaghi Musakan, Karak 27200',
    desc: 'Direct site mobilization across Karak, Dera Ismail Khan, Peshawar, Kohat, Bannu, Lakki Marwat, Mardan, and Swat for topographic surveys, layout setting-out, steel and formwork checks prior to concrete pours, and in-person drawing reviews.',
    response: 'Local Karak Mobilization: 24–48 Hours · Provincial KPK: Scheduled Visits',
    provinces: ['kpk'],
  },
  punjab_isb: {
    key: 'punjab_isb',
    title: 'Islamabad & Punjab — Capital & Central Pakistan Desk',
    mode: 'Full Technical Drafting, BOQ/BBS & Arranged Field Inspections',
    desc: 'Serving residential societies, commercial plazas, and civil infrastructure projects across Islamabad, Rawalpindi, Lahore, Multan, Faisalabad, Gujranwala, and Sialkot with coordinated CAD/3D packages, steel schedules, rate analysis, and milestone visits.',
    response: 'Digital Drafting & BOQ: Same-Day Start · Site Visits by Milestone',
    provinces: ['punjab'],
  },
  south_north: {
    key: 'south_north',
    title: 'Sindh, Balochistan, AJK & Gilgit-Baltistan — South, West & North',
    mode: 'Nationwide Technical Documentation, Seismic RCC & Road/Site Support',
    desc: 'Delivering architectural plans, seismic-conscious structural detailing, topographic contour processing, road BOQs, and contractor IPC/escalation billing for projects in Karachi, Hyderabad, Quetta, Gwadar, Muzaffarabad, Mirpur, Gilgit, and Skardu.',
    response: 'Remote Engineering Delivery: All Cities · Field Audits by Arrangement',
    provinces: ['sindh', 'balochistan', 'gb_ajk'],
  },
};

export const PAKISTAN_HUBS = [
  {
    id: 'karak',
    name: 'Karak',
    label: 'Karak (HQ)',
    province: 'kpk',
    provinceName: 'Khyber Pakhtunkhwa',
    zoneKey: 'kpk',
    coords: '33.11°N, 71.09°E',
    x: 285,
    y: 142,
    isHq: true,
    focusTag: 'Head Office · Karak, KPK',
    serviceFocus: 'Surveys, Drafting & Supervision',
    summary: 'Head office in Yaghi Musakan, Karak 27200 — direct 24–48 hr onsite surveys, drafting & pour supervision.',
  },
  {
    id: 'peshawar',
    name: 'Peshawar',
    label: 'Peshawar',
    province: 'kpk',
    provinceName: 'Khyber Pakhtunkhwa',
    zoneKey: 'kpk',
    coords: '34.01°N, 71.52°E',
    x: 295,
    y: 116,
    isHq: false,
    focusTag: 'KPK Regional Hub · 34.01°N',
    serviceFocus: 'Architectural, RCC & BOQ Sets',
    summary: 'Residential & commercial architectural sets, structural RCC detailing, BOQs, and scheduled site visits.',
  },
  {
    id: 'islamabad',
    name: 'Islamabad',
    label: 'Islamabad',
    province: 'punjab',
    provinceName: 'Federal Capital (ICT)',
    zoneKey: 'punjab_isb',
    coords: '33.69°N, 73.05°E',
    x: 333,
    y: 125,
    isHq: false,
    focusTag: 'Federal Capital Hub · ICT',
    serviceFocus: 'CDA Plans, 3D Views & Rebar BBS',
    summary: 'CDA/society-compliant 225 sq.ft. Marla working drawings, 3D elevations, BBS, and milestone checks.',
  },
  {
    id: 'lahore',
    name: 'Lahore',
    label: 'Lahore',
    province: 'punjab',
    provinceName: 'Punjab',
    zoneKey: 'punjab_isb',
    coords: '31.52°N, 74.35°E',
    x: 366,
    y: 189,
    isHq: false,
    focusTag: 'Central Punjab Hub · 31.52°N',
    serviceFocus: 'Grey-Structure BOQs, BBS & Rates',
    summary: 'Complete grey-structure BOQs, steel bar bending schedules, 3D modeling, and rate analysis.',
  },
  {
    id: 'multan',
    name: 'Multan',
    label: 'Multan',
    province: 'punjab',
    provinceName: 'South Punjab',
    zoneKey: 'punjab_isb',
    coords: '30.16°N, 71.52°E',
    x: 295,
    y: 230,
    isHq: false,
    focusTag: 'South Punjab Hub · 30.16°N',
    serviceFocus: 'Plaza Framing, BOQs & IPC Billing',
    summary: 'Commercial plaza framing, quantity takeoffs, contractor IPC billing, and arranged field visits.',
  },
  {
    id: 'quetta',
    name: 'Quetta',
    label: 'Quetta',
    province: 'balochistan',
    provinceName: 'Balochistan',
    zoneKey: 'south_north',
    coords: '30.18°N, 66.98°E',
    x: 182,
    y: 229,
    isHq: false,
    focusTag: 'Balochistan Hub · 30.18°N',
    serviceFocus: 'Seismic RCC & Road Profile BOQs',
    summary: 'Seismic-conscious RCC structural detailing, topographic road profiles, and civil BOQ packages.',
  },
  {
    id: 'karachi',
    name: 'Karachi',
    label: 'Karachi',
    province: 'sindh',
    provinceName: 'Sindh',
    zoneKey: 'south_north',
    coords: '24.86°N, 67.01°E',
    x: 183,
    y: 387,
    isHq: false,
    focusTag: 'Sindh Coastal Hub · 24.86°N',
    serviceFocus: 'Multi-Story BBS, Rates & IPC',
    summary: 'Remote CAD drafting, multi-story BBS optimization, rate analysis, and running IPC verification.',
  },
  {
    id: 'gilgit',
    name: 'Gilgit',
    label: 'Gilgit',
    province: 'gb_ajk',
    provinceName: 'Gilgit-Baltistan & AJK',
    zoneKey: 'south_north',
    coords: '35.92°N, 74.31°E',
    x: 365,
    y: 59,
    isHq: false,
    focusTag: 'Northern Terrain Hub · GB/AJK',
    serviceFocus: 'Cut-Fill, Culverts & Seismic RCC',
    summary: 'High-terrain cut-fill estimation, retaining wall & culvert BOQs, and seismic structural drawings.',
  },
];

export function getCoverageSelection({ zoneKey, hubId, provinceId } = {}) {
  if (hubId) {
    const hub = PAKISTAN_HUBS.find((h) => h.id === hubId) || PAKISTAN_HUBS[0];
    const zone = PAKISTAN_ZONES[hub.zoneKey] || PAKISTAN_ZONES.nationwide;
    return {
      zoneKey: zone.key,
      zone,
      activeProvinces: [hub.province],
      selectedHub: hub,
    };
  }

  if (provinceId) {
    const hub = PAKISTAN_HUBS.find((h) => h.province === provinceId) || PAKISTAN_HUBS[0];
    const zone = PAKISTAN_ZONES[hub.zoneKey] || PAKISTAN_ZONES.nationwide;
    return {
      zoneKey: zone.key,
      zone,
      activeProvinces: [provinceId],
      selectedHub: hub,
    };
  }

  const zone = PAKISTAN_ZONES[zoneKey] || PAKISTAN_ZONES.nationwide;
  const defaultHub =
    zone.key === 'nationwide'
      ? PAKISTAN_HUBS[0]
      : PAKISTAN_HUBS.find((h) => h.zoneKey === zone.key) || PAKISTAN_HUBS[0];

  return {
    zoneKey: zone.key,
    zone,
    activeProvinces: zone.provinces,
    selectedHub: defaultHub,
  };
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const MAP_BASE_VIEWBOX = { x: 0, y: 0, width: 480, height: 440 };
export const MAP_ZOOM_LEVELS = [1, 1.5, 2.0, 2.6];

export function clampMapViewBox(vb) {
  const width = Math.min(MAP_BASE_VIEWBOX.width, Math.max(MAP_BASE_VIEWBOX.width / 2.6, vb.width));
  const height = Math.min(MAP_BASE_VIEWBOX.height, Math.max(MAP_BASE_VIEWBOX.height / 2.6, vb.height));
  const maxX = Math.max(0, MAP_BASE_VIEWBOX.width - width);
  const maxY = Math.max(0, MAP_BASE_VIEWBOX.height - height);
  const x = Math.min(maxX, Math.max(0, vb.x));
  const y = Math.min(maxY, Math.max(0, vb.y));
  const zoom = Number((MAP_BASE_VIEWBOX.width / width).toFixed(2));
  return { x, y, width, height, zoom };
}

export function computeMapZoomViewBox({ currentViewBox, nextZoom, focusPoint } = {}) {
  const base = MAP_BASE_VIEWBOX;
  const vb = currentViewBox || { ...base, zoom: 1 };
  const clampedZoom = Math.min(
    MAP_ZOOM_LEVELS[MAP_ZOOM_LEVELS.length - 1],
    Math.max(MAP_ZOOM_LEVELS[0], Number(nextZoom) || 1)
  );

  if (clampedZoom <= 1.001) {
    return { ...base, zoom: 1 };
  }

  const newWidth = base.width / clampedZoom;
  const newHeight = base.height / clampedZoom;

  // Focus on either the specified geographic point or the center of the current view
  const anchorX =
    focusPoint && typeof focusPoint.x === 'number'
      ? focusPoint.x
      : vb.x + vb.width / 2;
  const anchorY =
    focusPoint && typeof focusPoint.y === 'number'
      ? focusPoint.y
      : vb.y + vb.height / 2;

  // Preserve anchor's relative ratio inside current view when zooming from >1,
  // or center around focusPoint when zooming in from 1x
  const relX =
    vb.width >= base.width - 0.5 && focusPoint
      ? 0.5
      : (anchorX - vb.x) / vb.width;
  const relY =
    vb.height >= base.height - 0.5 && focusPoint
      ? 0.5
      : (anchorY - vb.y) / vb.height;

  const targetX = anchorX - relX * newWidth;
  const targetY = anchorY - relY * newHeight;

  return clampMapViewBox({
    x: targetX,
    y: targetY,
    width: newWidth,
    height: newHeight,
  });
}

export function getNextZoomLevel(currentZoom, direction) {
  const idx = MAP_ZOOM_LEVELS.reduce((bestIdx, level, i) => {
    return Math.abs(level - currentZoom) < Math.abs(MAP_ZOOM_LEVELS[bestIdx] - currentZoom)
      ? i
      : bestIdx;
  }, 0);

  if (direction === 'in') {
    return MAP_ZOOM_LEVELS[Math.min(MAP_ZOOM_LEVELS.length - 1, idx + 1)];
  }
  if (direction === 'out') {
    return MAP_ZOOM_LEVELS[Math.max(0, idx - 1)];
  }
  return MAP_ZOOM_LEVELS[0];
}

export function getMapHomeViewBox() {
  return { ...MAP_BASE_VIEWBOX, zoom: 1 };
}

export function panMapViewBox({ currentViewBox, deltaX, deltaY }) {
  return clampMapViewBox({
    x: currentViewBox.x + deltaX,
    y: currentViewBox.y + deltaY,
    width: currentViewBox.width,
    height: currentViewBox.height,
  });
}

export function formatViewBoxAttr(vb) {
  return `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.width.toFixed(2)} ${vb.height.toFixed(2)}`;
}

export const MAP_HUB_PING_ORDER = PAKISTAN_HUBS.map((hub) => hub.id);

export function getNextPingHubId(currentHubId, order = MAP_HUB_PING_ORDER) {
  if (!Array.isArray(order) || order.length === 0) return null;
  const idx = order.indexOf(currentHubId);
  if (idx === -1) return order[0];
  return order[(idx + 1) % order.length];
}

export const PAKISTAN_PROVINCE_TOOLTIPS = {
  kpk: {
    id: 'kpk',
    name: 'Khyber Pakhtunkhwa',
    tag: 'Head Office · Karak HQ',
    anchor: { x: 294, y: 122 },
    services: [
      'Architectural & RCC Drafting',
      'Topographic & Road Surveys',
      '24–48 hr Field Supervision',
    ],
  },
  punjab: {
    id: 'punjab',
    name: 'Punjab & Islamabad',
    tag: 'Capital & Central Hub',
    anchor: { x: 318, y: 216 },
    services: [
      'CAD Plans & 3D Facade Views',
      'Building BOQs & Rebar BBS',
      'Rate Analysis & Milestone QA',
    ],
  },
  sindh: {
    id: 'sindh',
    name: 'Sindh',
    tag: 'South Corridor Desk',
    anchor: { x: 238, y: 348 },
    services: [
      'Multi-Story Structural Sets',
      'Quantity Estimation & BBS',
      'Rate Buildups & IPC Billing',
    ],
  },
  balochistan: {
    id: 'balochistan',
    name: 'Balochistan',
    tag: 'West & Infrastructure',
    anchor: { x: 130, y: 282 },
    services: [
      'Road Profiles & Cut-Fill BOQs',
      'Seismic-Safe RCC Detailing',
      'Remote Drafting & Supervision',
    ],
  },
  gb_ajk: {
    id: 'gb_ajk',
    name: 'Gilgit-Baltistan & AJK',
    tag: 'Northern Terrain Desk',
    anchor: { x: 378, y: 84 },
    services: [
      'Contour Surveys & Alignments',
      'Retaining Wall & Culvert BOQs',
      'Seismic RCC & 3D Modeling',
    ],
  },
};

export function computeProvinceTooltipLayout({ provinceId, viewBox, pointerSvgPoint } = {}) {
  const info = PAKISTAN_PROVINCE_TOOLTIPS[provinceId];
  if (!info) return null;

  const vb = viewBox || MAP_BASE_VIEWBOX;
  const scale = Number((vb.width / MAP_BASE_VIEWBOX.width).toFixed(4));
  const rawWidth = 198;
  const rawHeight = 86;
  const scaledWidth = rawWidth * scale;
  const scaledHeight = rawHeight * scale;
  const pad = 8 * scale;

  const refX =
    pointerSvgPoint && typeof pointerSvgPoint.x === 'number'
      ? pointerSvgPoint.x
      : info.anchor.x;
  const refY =
    pointerSvgPoint && typeof pointerSvgPoint.y === 'number'
      ? pointerSvgPoint.y
      : info.anchor.y;

  const offset = 14 * scale;
  let boxX = refX + offset;
  if (boxX + scaledWidth > vb.x + vb.width - pad) {
    boxX = refX - scaledWidth - offset;
  }
  let boxY = refY - scaledHeight - 8 * scale;
  if (boxY < vb.y + pad) {
    boxY = refY + offset;
  }

  const maxX = Math.max(vb.x + pad, vb.x + vb.width - scaledWidth - pad);
  const maxY = Math.max(vb.y + pad, vb.y + vb.height - scaledHeight - pad);

  boxX = Number(Math.min(maxX, Math.max(vb.x + pad, boxX)).toFixed(2));
  boxY = Number(Math.min(maxY, Math.max(vb.y + pad, boxY)).toFixed(2));

  return {
    provinceId: info.id,
    name: info.name,
    tag: info.tag,
    services: info.services,
    boxX,
    boxY,
    boxWidth: rawWidth,
    boxHeight: rawHeight,
    scale,
  };
}

export function getMapFullscreenMeta(isFullscreen) {
  const active = Boolean(isFullscreen);
  return {
    isFullscreen: active,
    buttonLabel: active ? 'Exit Full Screen' : 'Full Screen',
    ariaLabel: active ? 'Exit full screen map view' : 'Enter full screen map view',
  };
}

export const MAP_LEGEND_BOUNDS = {
  x: 300,
  y: 322,
  width: 168,
  height: 92,
};

export const PAKISTAN_MAP_LEGEND_ITEMS = [
  {
    id: 'karak-hq',
    shape: 'diamond',
    label: 'Karak HQ',
    description: 'Head Office · Primary Dispatch',
  },
  {
    id: 'service-hub',
    shape: 'circle',
    label: 'Service Hub',
    description: 'Regional Engineering Node',
  },
];

export function computeHubTooltipLayout({ hubId, viewBox } = {}) {
  const hub = PAKISTAN_HUBS.find((h) => h.id === hubId);
  if (!hub) return null;

  const vb = viewBox || MAP_BASE_VIEWBOX;
  const scale = Number((vb.width / MAP_BASE_VIEWBOX.width).toFixed(4));
  const rawWidth = 184;
  const rawHeight = 58;
  const scaledWidth = rawWidth * scale;
  const scaledHeight = rawHeight * scale;
  const pad = 8 * scale;
  const offset = 14 * scale;

  let boxX = hub.x + offset;
  if (boxX + scaledWidth > vb.x + vb.width - pad) {
    boxX = hub.x - scaledWidth - offset;
  }

  let boxY = hub.y - scaledHeight - 10 * scale;
  if (boxY < vb.y + pad) {
    boxY = hub.y + offset;
  }

  const maxX = Math.max(vb.x + pad, vb.x + vb.width - scaledWidth - pad);
  const maxY = Math.max(vb.y + pad, vb.y + vb.height - scaledHeight - pad);

  boxX = Number(Math.min(maxX, Math.max(vb.x + pad, boxX)).toFixed(2));
  boxY = Number(Math.min(maxY, Math.max(vb.y + pad, boxY)).toFixed(2));

  return {
    hubId: hub.id,
    cityLabel: hub.label,
    focusTag: hub.focusTag,
    serviceFocus: hub.serviceFocus,
    boxX,
    boxY,
    boxWidth: rawWidth,
    boxHeight: rawHeight,
    scale,
  };
}

export function buildMapShareUrl({
  origin = '',
  pathname = '/',
  search = '',
  zoneKey = 'nationwide',
  hubId = 'karak',
  selectionMode = 'zone',
  viewBox = MAP_BASE_VIEWBOX,
} = {}) {
  const params = new URLSearchParams(search || '');
  const validZone = PAKISTAN_ZONES[zoneKey] ? zoneKey : 'nationwide';
  const validHub = PAKISTAN_HUBS.find((h) => h.id === hubId) || PAKISTAN_HUBS[0];

  params.set('zone', validZone);
  params.set('hub', validHub.id);
  params.set('scope', selectionMode === 'hub' || selectionMode === 'province' ? 'hub' : 'zone');

  const zoom = viewBox && typeof viewBox.zoom === 'number'
    ? viewBox.zoom
    : viewBox && viewBox.width
      ? Number((MAP_BASE_VIEWBOX.width / viewBox.width).toFixed(2))
      : 1;

  if (zoom > 1.01) {
    const clamped = clampMapViewBox({
      x: Number(viewBox?.x) || 0,
      y: Number(viewBox?.y) || 0,
      width: MAP_BASE_VIEWBOX.width / zoom,
      height: MAP_BASE_VIEWBOX.height / zoom,
    });
    params.set('zoom', String(clamped.zoom));
    params.set('vx', clamped.x.toFixed(2));
    params.set('vy', clamped.y.toFixed(2));
  } else {
    params.delete('zoom');
    params.delete('vx');
    params.delete('vy');
  }

  const query = params.toString();
  const base = `${origin || ''}${pathname || '/'}`;
  return `${base}${query ? `?${query}` : ''}#service-areas`;
}

export function parseMapShareParams(search = '') {
  const params = new URLSearchParams(search || '');
  const rawZone = params.get('zone');
  const rawHub = params.get('hub');
  const rawScope = params.get('scope');
  const rawZoom = params.get('zoom');
  const rawVx = params.get('vx');
  const rawVy = params.get('vy');

  const validZone = rawZone && PAKISTAN_ZONES[rawZone] ? rawZone : null;
  const validHub = rawHub ? PAKISTAN_HUBS.find((h) => h.id === rawHub) || null : null;

  let selection = null;
  if (validHub && (rawScope === 'hub' || !validZone)) {
    selection = getCoverageSelection({ hubId: validHub.id });
  } else if (validZone) {
    selection = getCoverageSelection({ zoneKey: validZone });
    if (validHub && selection.selectedHub?.id !== validHub.id) {
      selection = {
        ...selection,
        selectedHub: validHub,
      };
    }
  }

  let viewBox = null;
  const parsedZoom = rawZoom !== null ? Number(rawZoom) : NaN;
  if (Number.isFinite(parsedZoom) && parsedZoom > 1.01) {
    const clampedZoom = Math.min(
      MAP_ZOOM_LEVELS[MAP_ZOOM_LEVELS.length - 1],
      Math.max(MAP_ZOOM_LEVELS[0], parsedZoom)
    );
    const parsedVx = rawVx !== null ? Number(rawVx) : NaN;
    const parsedVy = rawVy !== null ? Number(rawVy) : NaN;
    if (Number.isFinite(parsedVx) && Number.isFinite(parsedVy)) {
      viewBox = clampMapViewBox({
        x: parsedVx,
        y: parsedVy,
        width: MAP_BASE_VIEWBOX.width / clampedZoom,
        height: MAP_BASE_VIEWBOX.height / clampedZoom,
      });
    } else {
      const focal = validHub || selection?.selectedHub;
      viewBox = computeMapZoomViewBox({
        currentViewBox: { ...MAP_BASE_VIEWBOX, zoom: 1 },
        nextZoom: clampedZoom,
        focusPoint: focal ? { x: focal.x, y: focal.y } : undefined,
      });
    }
  }

  return {
    hasMapParams: Boolean(selection || viewBox),
    selectionMode: rawScope === 'hub' ? 'hub' : 'zone',
    selection,
    viewBox,
  };
}

// Completed Civil Engineering Projects Gallery & Lightbox Logic
export const PROJECT_GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'infrastructure', label: 'Roads & Infrastructure' },
  { id: 'structural', label: 'Structural & Industrial' },
];

export const COMPLETED_PROJECTS_GALLERY = [
  {
    id: 'islamabad-1kanal-residence',
    title: '1-Kanal Contemporary RCC Residence',
    category: 'residential',
    categoryLabel: 'Residential',
    location: 'Sector F-11, Islamabad',
    mapHubId: 'islamabad',
    year: '2025',
    estimatedCompletionTime: '14 Months',
    metric: '4,500 sq.ft. · 20 Marla',
    quoteCategory: 'Residential House',
    quoteService: 'Complete Package (Drawings + BOQ/BBS + Supervision)',
    image: './src/assets/images/project_residential_islamabad_1796122079071.jpg',
    alt: 'Completed modern 1-kanal two-story reinforced concrete residence in Sector F-11 Islamabad with cantilevered white stucco and sandstone facade',
    summary:
      'Full architectural floor plans, seismic-compliant RCC structural framing, photorealistic 3D elevation modeling, grey-structure BOQ, and Grade 60 steel bar bending schedules for a cantilevered Margalla-facing villa.',
    deliverables: [
      'Architectural & Working Drawings',
      'BCP-2021 RCC Framing & Cantilever Slabs',
      'Grey & Finishing BOQ + Steel BBS',
    ],
    technicalSpecs: {
      structuralSystem: 'Seismic RCC Moment Frame w/ Cantilever Roof Slabs',
      designStandards: 'BCP-2021 Seismic Zone 2B | ACI 318',
      materialSpec: '3,000-4,000 PSI Concrete | Grade 60 Deformed Rebar',
      engineeringHighlight: 'Optimized bar bending schedule minimized cantilever steel wastage and aligned all MEP sleeves prior to pour.',
    },
  },
  {
    id: 'karak-family-villa',
    title: '10-Marla Dual-Unit Family Villa',
    category: 'residential',
    categoryLabel: 'Residential',
    location: 'Karak, Khyber Pakhtunkhwa',
    mapHubId: 'karak',
    year: '2025',
    estimatedCompletionTime: '11 Months',
    metric: '2,723 sq.ft. · Revenue Marla',
    quoteCategory: 'Residential House',
    quoteService: 'Site Inspection & Construction Supervision',
    image: './src/assets/images/project_residential_karak_1796122080366.jpg',
    alt: 'Completed two-story limestone and travertine family villa in Karak Khyber Pakhtunkhwa with covered verandah and paved courtyard',
    summary:
      'End-to-end plot boundary survey, architectural layout optimized for local climate, reinforced concrete framing, and milestone-by-milestone site supervision from foundation excavation through roof slab pouring.',
    deliverables: [
      'Plot Level Survey & Setback Layout',
      'Architectural & Structural Drawing Set',
      'Pre-Pour Rebar & Concrete Supervision',
    ],
    technicalSpecs: {
      structuralSystem: 'Confined Masonry & RCC Beam-Column Frame',
      designStandards: 'BCP-2021 Seismic | Revenue 272.25 sq.ft. Marla',
      materialSpec: '1:2:4 RCC Structural Mix | Grade 60 Rebar',
      engineeringHighlight: 'Direct onsite pre-pour checks on footings, plinth beams, and roof slab shuttering ensured plumb alignment and zero honeycombing.',
    },
  },
  {
    id: 'peshawar-commercial-plaza',
    title: 'Five-Story Commercial & Office Plaza',
    category: 'commercial',
    categoryLabel: 'Commercial',
    location: 'University Road, Peshawar',
    mapHubId: 'peshawar',
    year: '2025',
    estimatedCompletionTime: '18 Months',
    metric: '14,200 sq.ft. · G+4 Levels',
    quoteCategory: 'Commercial / Office',
    quoteService: 'Bar Bending Schedules (BBS)',
    image: './src/assets/images/project_commercial_peshawar_1796122081891.jpg',
    alt: 'Completed five-story commercial and office plaza in Peshawar with reinforced concrete frame, stone cladding, and ground-floor retail arcade',
    summary:
      'Multi-story reinforced concrete frame detailing, basement retaining wall reinforcement, optimized steel bar bending schedules, market rate analysis, and running contractor IPC certification across five levels.',
    deliverables: [
      'Multi-Story RCC Frame & Column Schedules',
      'Member-Wise Bar Bending Schedules (BBS)',
      'Rate Analysis & Running IPC Billing',
    ],
    technicalSpecs: {
      structuralSystem: '5-Story Ductile RCC Frame w/ Basement Retaining Wall',
      designStandards: 'BCP-2021 Seismic | ACI 318 | CSR Rate Buildup',
      materialSpec: '4,000 PSI Column Concrete | Grade 60 Rebar',
      engineeringHighlight: 'Member-wise steel cutting schedules and running monthly IPC measurement sheets kept multi-floor billing transparent and dispute-free.',
    },
  },
  {
    id: 'lahore-corporate-showroom',
    title: 'Retail & Corporate Showroom Complex',
    category: 'commercial',
    categoryLabel: 'Commercial',
    location: 'Gulberg, Lahore',
    mapHubId: 'lahore',
    year: '2024',
    estimatedCompletionTime: '12 Months',
    metric: '9,800 sq.ft. · Triple-Height Bay',
    quoteCategory: 'Commercial / Office',
    quoteService: '3D Visualization & 3D Drawings',
    image: './src/assets/images/project_commercial_lahore_1796122082953.jpg',
    alt: 'Completed contemporary three-story corporate showroom in Gulberg Lahore with exposed concrete fins, brick accents, and double-height glazing',
    summary:
      'Architectural 3D facade visualization, double-height long-span beam structural drawings, complete interior and exterior BOQ takeoffs, and scheduled milestone steel verification prior to slab pours.',
    deliverables: [
      '3D Exterior & Interior Visualization',
      'Long-Span RCC Transfer Beam Details',
      'Itemized BOQ & Pre-Pour Steel QA',
    ],
    technicalSpecs: {
      structuralSystem: 'Long-Span RCC Transfer Beams & Double-Height Bay',
      designStandards: 'BCP-2021 | ACI 318 Deflection Control',
      materialSpec: '4,000 PSI Ready-Mix | Architectural Exposed Concrete',
      engineeringHighlight: 'Coordinated 3D facade geometry with deep transfer-beam reinforcement so curtain-wall glazing installed cleanly without field rework.',
    },
  },
  {
    id: 'karak-kohat-link-road',
    title: '4.2 km Mountain Link Road & Box Culverts',
    category: 'infrastructure',
    categoryLabel: 'Roads & Infrastructure',
    location: 'Karak–Kohat Corridor, KPK',
    mapHubId: 'karak',
    year: '2025',
    estimatedCompletionTime: '9 Months',
    metric: '4.2 km Asphalt · 3 RCC Culverts',
    quoteCategory: 'Road / Infrastructure',
    quoteService: 'Topographic Surveying',
    image: './src/assets/images/project_road_kpk_1796122084956.jpg',
    alt: 'Completed two-lane asphalt mountain link road in Khyber Pakhtunkhwa with reinforced concrete retaining wall and box culvert drainage channel',
    summary:
      'Total station corridor topographic survey, horizontal and vertical alignment profiles, cross-section earthwork cut-and-fill volume computations, RCC retaining wall & culvert BBS, and NHA-aligned IPC billing.',
    deliverables: [
      'Total Station Contour & Corridor Survey',
      'L-Section Profiles & Cut-Fill Earthwork BOQ',
      'Retaining Wall & Box Culvert BBS + IPC',
    ],
    technicalSpecs: {
      structuralSystem: 'Flexible Asphalt Carriageway, RCC Box Culverts & Breast Walls',
      designStandards: 'NHA General Specifications | AASHTO Road Geometry',
      materialSpec: 'Sub-base/WBM Layers | Asphaltic Wearing Course | RCC Culverts',
      engineeringHighlight: 'Reduced-level cross-sections at 25m intervals produced verified cut-and-fill earthwork volumes accepted cleanly for contractor IPC certification.',
    },
  },
  {
    id: 'hattar-industrial-warehouse',
    title: 'Long-Span RCC & Steel Warehouse Facility',
    category: 'structural',
    categoryLabel: 'Structural & Industrial',
    location: 'Hattar Industrial Estate, KPK',
    mapHubId: 'peshawar',
    year: '2024',
    estimatedCompletionTime: '10 Months',
    metric: '18,500 sq.ft. · Heavy Apron',
    quoteCategory: 'Commercial / Office',
    quoteService: 'Structural Drawings',
    image: './src/assets/images/project_industrial_hattar_1796122084718.jpg',
    alt: 'Completed modern industrial warehouse and logistics facility in Hattar Pakistan with heavy reinforced concrete columns, steel portal roof, and concrete truck apron',
    summary:
      'Deep isolated footing design, heavy-duty RCC perimeter columns and dock plinths, industrial slab-on-grade joint detailing, complete civil BOQ, and full-cycle construction quality inspection.',
    deliverables: [
      'Heavy Foundation & Plinth Structural Drawings',
      'Industrial Slab-on-Grade & Rebar BBS',
      'BOQ Estimation & Construction Supervision',
    ],
    technicalSpecs: {
      structuralSystem: 'Heavy Isolated Footings, RCC Pedestals & Steel Portal Roof',
      designStandards: 'BCP-2021 | ACI 318 | Industrial Floor Joint Detailing',
      materialSpec: '4,000 PSI Fiber/Mesh Slab-on-Grade | Anchor Bolt Embeds',
      engineeringHighlight: 'Precision pedestal anchor-bolt layout and control-jointed heavy truck apron slabs prevented differential settlement under logistics loads.',
    },
  },
];

export function filterCompletedProjects(projects, category = 'all') {
  if (!Array.isArray(projects)) return [];
  if (!category || category === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getGalleryCategoryCounts(projects = COMPLETED_PROJECTS_GALLERY) {
  const counts = { all: Array.isArray(projects) ? projects.length : 0 };
  for (const cat of PROJECT_GALLERY_CATEGORIES) {
    if (cat.id !== 'all') {
      counts[cat.id] = 0;
    }
  }
  if (Array.isArray(projects)) {
    for (const item of projects) {
      if (item && typeof item.category === 'string') {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    }
  }
  return counts;
}

export function getLightboxNavigationState({ projects, currentId, direction = 'current' } = {}) {
  const list = Array.isArray(projects) ? projects : [];
  if (list.length === 0) {
    return { project: null, index: -1, total: 0, counterLabel: '0 / 0' };
  }

  let idx = list.findIndex((item) => item.id === currentId);
  if (idx === -1) idx = 0;

  if (direction === 'next') {
    idx = (idx + 1) % list.length;
  } else if (direction === 'prev') {
    idx = (idx - 1 + list.length) % list.length;
  }

  return {
    project: list[idx],
    index: idx,
    total: list.length,
    counterLabel: `${idx + 1} / ${list.length}`,
  };
}

export function getProjectMapHighlightState(
  projectOrId,
  { projects = COMPLETED_PROJECTS_GALLERY, mode = 'region', zoomLevel } = {}
) {
  const project =
    typeof projectOrId === 'string'
      ? (Array.isArray(projects) ? projects.find((item) => item.id === projectOrId) : null)
      : projectOrId && typeof projectOrId === 'object'
        ? projectOrId
        : null;

  if (!project || !project.mapHubId) {
    return null;
  }

  const resolvedMode = mode === 'overview' ? 'overview' : 'region';
  const resolvedZoom =
    typeof zoomLevel === 'number' && Number.isFinite(zoomLevel)
      ? zoomLevel
      : resolvedMode === 'overview'
        ? 1
        : 2.0;

  const selection = getCoverageSelection({ hubId: project.mapHubId });
  const hub = selection.selectedHub;
  const viewBox = computeMapZoomViewBox({
    currentViewBox: { ...MAP_BASE_VIEWBOX, zoom: 1 },
    nextZoom: resolvedZoom,
    focusPoint: hub ? { x: hub.x, y: hub.y } : undefined,
  });

  return {
    project,
    hubId: hub.id,
    mode: resolvedMode,
    selection,
    viewBox,
  };
}

function sanitizePdfText(value) {
  return String(value ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/\u00b0/g, ' deg')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x20-\x7e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfLiteral(value) {
  return sanitizePdfText(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapPdfLines(text, maxChars = 84) {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function getProjectSummaryFilename(projectOrId, projects = COMPLETED_PROJECTS_GALLERY) {
  const project =
    typeof projectOrId === 'string'
      ? (Array.isArray(projects) ? projects.find((item) => item.id === projectOrId) : null)
      : projectOrId && typeof projectOrId === 'object'
        ? projectOrId
        : null;

  const base = (project?.id || project?.title || 'civil-engineering-project')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'project'}-project-summary.pdf`;
}

export function buildProjectSummaryPdfBytes(projectOrId, projects = COMPLETED_PROJECTS_GALLERY) {
  const project =
    typeof projectOrId === 'string'
      ? (Array.isArray(projects) ? projects.find((item) => item.id === projectOrId) : null)
      : projectOrId && typeof projectOrId === 'object'
        ? projectOrId
        : null;

  if (!project) {
    return null;
  }

  const hub = PAKISTAN_HUBS.find((h) => h.id === project.mapHubId) || PAKISTAN_HUBS[0];
  const specs = project.technicalSpecs || {
    structuralSystem: 'Reinforced Concrete & Civil Structural Package',
    designStandards: 'BCP-2021 Seismic | ACI 318 | CSR/NHA',
    materialSpec: 'Grade 60 Deformed Steel | Engineered Concrete Mix',
    engineeringHighlight: 'Coordinated drawings, quantity takeoffs, and field quality oversight from layout to handover.',
  };

  const cmds = [];
  const pushText = (x, y, text, { font = 'F1', size = 10, color = '0.08 0.11 0.18' } = {}) => {
    cmds.push(`BT ${color} rg /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfLiteral(text)}) Tj ET`);
  };

  // 1. Executive Header Banner (A4: 595 x 842)
  cmds.push('0.043 0.071 0.125 rg 0 742 595 100 re f');
  cmds.push('0.851 0.467 0.024 rg 0 738 595 4 re f');
  pushText(44, 804, 'CIVIL ENGINEERING SERVICES', { font: 'F2', size: 15, color: '1 1 1' });
  pushText(44, 785, 'Principal Civil Engineer: Muhammad Salih Khattak | All Over Pakistan', {
    font: 'F1',
    size: 9.5,
    color: '0.95 0.78 0.42',
  });
  pushText(44, 764, 'Completed Project Technical Summary & Engineering Highlights', {
    font: 'F1',
    size: 9,
    color: '0.78 0.83 0.90',
  });
  pushText(425, 804, `DOC REF: ${(project.id || 'PROJECT').slice(0, 14).toUpperCase()}`, {
    font: 'F3',
    size: 8.5,
    color: '0.78 0.83 0.90',
  });
  pushText(425, 788, `COMPLETED: ${project.year || '2025'}`, {
    font: 'F3',
    size: 8.5,
    color: '0.95 0.78 0.42',
  });

  // 2. Project Title & Metadata Block
  let y = 706;
  pushText(44, y, `${project.categoryLabel || 'Civil Engineering'}  |  ${project.location || 'Pakistan'}  |  ${project.metric || ''}`, {
    font: 'F2',
    size: 9.5,
    color: '0.71 0.33 0.04',
  });
  y -= 24;
  const titleLines = wrapPdfLines(project.title || 'Completed Civil Engineering Project', 48);
  for (const line of titleLines) {
    pushText(44, y, line, { font: 'F2', size: 18, color: '0.043 0.071 0.125' });
    y -= 22;
  }
  y -= 4;
  cmds.push(`0.84 0.87 0.91 RG 0.75 w 44 ${y} m 551 ${y} l S`);
  y -= 22;

  // 3. Technical Specifications Grid Panel
  pushText(44, y, 'TECHNICAL SPECIFICATIONS', { font: 'F2', size: 9.5, color: '0.28 0.34 0.43' });
  y -= 10;

  const specRows = [
    ['Project Category', project.categoryLabel || 'Civil Engineering', 'Site Location', project.location || 'Pakistan'],
    ['Scale & Footprint', project.metric || 'Custom Scope', 'Estimated Completion Time', project.estimatedCompletionTime || 'On Request'],
    ['Regional Hub', `${hub.label} (${hub.coords})`, 'Primary Package', project.quoteService || 'Full Engineering Package'],
    ['Structural System', specs.structuralSystem, 'Design Standards', specs.designStandards],
    ['Material Spec', specs.materialSpec, 'Completion Year', project.year || '2025'],
  ];

  const rowHeight = 32;
  const panelHeight = specRows.length * rowHeight + 12;
  const panelBottom = y - panelHeight;
  cmds.push(`0.973 0.980 0.988 rg 44 ${panelBottom} 507 ${panelHeight} re f`);
  cmds.push(`0.82 0.86 0.90 RG 0.75 w 44 ${panelBottom} 507 ${panelHeight} re S`);

  let rowY = y - 16;
  specRows.forEach(([labelL, valL, labelR, valR], rowIdx) => {
    pushText(56, rowY, labelL.toUpperCase(), { font: 'F2', size: 7.5, color: '0.45 0.51 0.60' });
    pushText(312, rowY, labelR.toUpperCase(), { font: 'F2', size: 7.5, color: '0.45 0.51 0.60' });

    const leftLine = wrapPdfLines(valL, 38)[0] || '';
    const rightLine = wrapPdfLines(valR, 36)[0] || '';
    pushText(56, rowY - 12, leftLine, { font: 'F1', size: 9.2, color: '0.07 0.11 0.18' });
    pushText(312, rowY - 12, rightLine, { font: 'F1', size: 9.2, color: '0.07 0.11 0.18' });

    if (rowIdx < specRows.length - 1) {
      const dividerY = rowY - 20;
      cmds.push(`0.89 0.91 0.94 RG 0.5 w 56 ${dividerY} m 539 ${dividerY} l S`);
    }
    rowY -= rowHeight;
  });

  y = panelBottom - 26;

  // 4. Project Overview
  pushText(44, y, 'PROJECT OVERVIEW', { font: 'F2', size: 9.5, color: '0.28 0.34 0.43' });
  y -= 17;
  const summaryLines = wrapPdfLines(project.summary || '', 84);
  for (const line of summaryLines) {
    pushText(44, y, line, { font: 'F1', size: 10.5, color: '0.15 0.21 0.30' });
    y -= 15;
  }

  y -= 14;

  // 5. Engineering Highlights & Delivered Scope
  pushText(44, y, 'ENGINEERING HIGHLIGHTS & DELIVERED SCOPE', {
    font: 'F2',
    size: 9.5,
    color: '0.28 0.34 0.43',
  });
  y -= 18;

  const deliverables = Array.isArray(project.deliverables) ? project.deliverables : [];
  deliverables.forEach((item, idx) => {
    const idxLabel = `${String(idx + 1).padStart(2, '0')}.`;
    pushText(44, y, idxLabel, { font: 'F3', size: 10, color: '0.71 0.33 0.04' });
    const itemLines = wrapPdfLines(item, 76);
    itemLines.forEach((line, lineIdx) => {
      pushText(68, y - lineIdx * 14, line, { font: 'F2', size: 10, color: '0.07 0.11 0.18' });
    });
    y -= Math.max(1, itemLines.length) * 14 + 6;
  });

  y -= 8;

  // Key Engineering Highlight Callout Box (hairline bordered, no left-bar cliché)
  const highlightLines = wrapPdfLines(specs.engineeringHighlight, 78);
  const hlBoxHeight = highlightLines.length * 14 + 34;
  const hlBottom = y - hlBoxHeight;
  cmds.push(`0.996 0.976 0.937 rg 44 ${hlBottom} 507 ${hlBoxHeight} re f`);
  cmds.push(`0.91 0.78 0.56 RG 0.75 w 44 ${hlBottom} 507 ${hlBoxHeight} re S`);
  pushText(56, y - 16, 'KEY ENGINEERING HIGHLIGHT', { font: 'F2', size: 8, color: '0.71 0.33 0.04' });
  highlightLines.forEach((line, idx) => {
    pushText(56, y - 31 - idx * 14, line, { font: 'F1', size: 9.8, color: '0.16 0.13 0.08' });
  });

  y = hlBottom - 22;

  // 6. Consultancy Execution Assurance
  if (y > 115) {
    pushText(44, y, 'CONSULTANCY QUALITY & NATIONWIDE EXECUTION', {
      font: 'F2',
      size: 9,
      color: '0.28 0.34 0.43',
    });
    y -= 15;
    const assuranceLines = wrapPdfLines(
      'All architectural drawings, RCC structural schedules, BOQs, Bar Bending Schedules (BBS), rate analysis, and IPC billing packages are coordinated under Muhammad Salih Khattak for residential, commercial, road, and industrial projects across Pakistan.',
      88
    );
    for (const line of assuranceLines) {
      pushText(44, y, line, { font: 'F1', size: 9.2, color: '0.33 0.39 0.48' });
      y -= 13;
    }
  }

  // 7. Footer
  cmds.push('0.84 0.87 0.91 RG 0.75 w 44 68 m 551 68 l S');
  pushText(44, 52, 'Civil Engineering Services | Muhammad Salih Khattak', {
    font: 'F2',
    size: 9,
    color: '0.07 0.11 0.18',
  });
  pushText(44, 38, 'Head Office: Yaghi Musakan, Karak 27200, Khyber Pakhtunkhwa, Pakistan', {
    font: 'F1',
    size: 8.5,
    color: '0.38 0.45 0.54',
  });
  pushText(380, 52, 'Direct Line / WhatsApp: 0340 9301260', {
    font: 'F3',
    size: 8.5,
    color: '0.71 0.33 0.04',
  });
  pushText(380, 38, 'Hours: Sun-Sat | 09:00 AM - 05:00 PM PKT', {
    font: 'F1',
    size: 8.5,
    color: '0.38 0.45 0.54',
  });

  const streamBody = `${cmds.join('\n')}\n`;
  const encoder = new TextEncoder();
  const streamByteLength = encoder.encode(streamBody).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    `7 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${streamBody}endstream\nendobj\n`,
  ];

  const chunks = [];
  let offset = 0;
  const appendStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  };

  appendStr('%PDF-1.4\n%\x25\x25\x25\n');
  const offsets = [0];
  for (const objStr of objects) {
    offsets.push(offset);
    appendStr(objStr);
  }

  const xrefOffset = offset;
  appendStr(`xref\n0 ${objects.length + 1}\n`);
  appendStr('0000000000 65535 f \n');
  for (let i = 1; i <= objects.length; i += 1) {
    appendStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  appendStr(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const totalLength = chunks.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of chunks) {
    result.set(part, cursor);
    cursor += part.length;
  }
  return result;
}

export const CLIENT_FEEDBACK_QUOTES = [
  {
    id: 'feedback-islamabad-residence',
    quote:
      'Every beam depth and cantilever reinforcement detail matched site dimensions on the first pour, and the bar bending schedule cut our steel wastage by over a ton.',
    clientName: 'Tariq Mehmood',
    clientRole: 'Homeowner',
    city: 'Islamabad',
    province: 'Federal Capital',
    projectType: 'Residential · 1-Kanal RCC Residence',
    projectScope: 'Architectural, Structural & BBS',
    year: '2025',
  },
  {
    id: 'feedback-karak-villa',
    quote:
      'Having Muhammad Salih inspect our footing steel and slab shuttering in person gave our family total peace of mind from excavation through final roof pour.',
    clientName: 'Haji Gulzar Khan',
    clientRole: 'Private Client',
    city: 'Karak',
    province: 'Khyber Pakhtunkhwa',
    projectType: 'Residential · 10-Marla Family Villa',
    projectScope: 'Plot Survey, Drawings & Supervision',
    year: '2025',
  },
  {
    id: 'feedback-peshawar-plaza',
    quote:
      'The column framing schedules and monthly IPC measurement verification kept contractor billing completely transparent and dispute-free across all five floors.',
    clientName: 'Engr. Farhan Afridi',
    clientRole: 'Project Director',
    city: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    projectType: 'Commercial · Five-Story Office Plaza',
    projectScope: 'RCC Frame, BBS & IPC Billing',
    year: '2025',
  },
  {
    id: 'feedback-lahore-showroom',
    quote:
      'We coordinated drawings remotely before site mobilization—the 3D elevation views and transfer-beam sheets let our team start excavation two weeks ahead of schedule.',
    clientName: 'Salman Qureshi',
    clientRole: 'Managing Partner',
    city: 'Lahore',
    province: 'Punjab',
    projectType: 'Commercial · Corporate Showroom',
    projectScope: '3D Visualization, Structural & BOQ',
    year: '2024',
  },
  {
    id: 'feedback-kohat-road',
    quote:
      'Accurate total station cross-sections and cut-and-fill earthwork BOQs eliminated quantity disputes with the supervising department from kilometer zero to handover.',
    clientName: 'Nadeem Shah',
    clientRole: 'Civil Contractor',
    city: 'Kohat',
    province: 'Khyber Pakhtunkhwa',
    projectType: 'Roads & Infrastructure · 4.2 km Link Road',
    projectScope: 'Topographic Survey, Culvert BBS & IPC',
    year: '2025',
  },
  {
    id: 'feedback-karachi-warehouse',
    quote:
      'Even coordinating remotely with the Karak office, our heavy footing drawings and industrial slab joint details arrived on time and cleared review without a single revision.',
    clientName: 'Kamran Siddiqui',
    clientRole: 'Operations Lead',
    city: 'Karachi',
    province: 'Sindh',
    projectType: 'Structural & Industrial · Logistics Warehouse',
    projectScope: 'Foundation Design, BOQ & QA',
    year: '2024',
  },
];

export function getFeedbackCarouselState({
  items = CLIENT_FEEDBACK_QUOTES,
  activeIndex = 0,
  visibleCount = 2,
  direction = 'current',
  targetIndex = null,
} = {}) {
  const list = Array.isArray(items) ? items : [];
  const total = list.length;
  if (total === 0) {
    return {
      activeIndex: 0,
      visibleCount: 0,
      total: 0,
      visibleItems: [],
      rangeLabel: '00 / 00',
    };
  }

  const safeVisible = Math.max(1, Math.min(total, Math.floor(Number(visibleCount) || 1)));
  let nextIdx = ((Math.floor(Number(activeIndex) || 0) % total) + total) % total;

  if (direction === 'next') {
    nextIdx = (nextIdx + 1) % total;
  } else if (direction === 'prev') {
    nextIdx = (nextIdx - 1 + total) % total;
  } else if (direction === 'goto' && typeof targetIndex === 'number' && Number.isFinite(targetIndex)) {
    nextIdx = ((Math.floor(targetIndex) % total) + total) % total;
  }

  const visibleItems = [];
  for (let offset = 0; offset < safeVisible; offset += 1) {
    const itemIndex = (nextIdx + offset) % total;
    visibleItems.push({
      ...list[itemIndex],
      slideIndex: itemIndex,
      isPrimary: offset === 0,
    });
  }

  const pad = (n) => String(n).padStart(2, '0');
  const startNum = nextIdx + 1;
  const endNum = ((nextIdx + safeVisible - 1) % total) + 1;
  const rangeLabel =
    safeVisible > 1
      ? `${pad(startNum)}–${pad(endNum)} / ${pad(total)}`
      : `${pad(startNum)} / ${pad(total)}`;

  return {
    activeIndex: nextIdx,
    visibleCount: safeVisible,
    total,
    visibleItems,
    rangeLabel,
  };
}

export const GALLERY_MATERIAL_GRADES = [
  {
    id: 'standard',
    label: 'Standard Grade',
    shortLabel: 'Standard',
    ratePerSqft: 4800,
    summary: 'Grade 60 RCC steel, A-class brickwork, standard tile finishes & UPVC/aluminum windows.',
    shares: { structure: 0.56, finishing: 0.28, mep: 0.16 },
  },
  {
    id: 'a_class',
    label: 'A-Class Grade',
    shortLabel: 'A-Class',
    ratePerSqft: 6200,
    summary: 'BCP-2021 ductile RCC frame, porcelain flooring, concealed MEP & solid woodwork.',
    shares: { structure: 0.52, finishing: 0.31, mep: 0.17 },
  },
  {
    id: 'premium',
    label: 'Premium Turnkey',
    shortLabel: 'Premium',
    ratePerSqft: 7900,
    summary: '4,000 PSI structural concrete, stone facade cladding, thermal glazing & bespoke fixtures.',
    shares: { structure: 0.48, finishing: 0.34, mep: 0.18 },
  },
];

export function formatPkrCurrency(amount) {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `PKR ${safe.toLocaleString('en-US')}`;
}

export function formatPkrShort(amount) {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe >= 10000000) {
    return `${(safe / 10000000).toFixed(2)} Crore`;
  }
  if (safe >= 100000) {
    return `${(safe / 100000).toFixed(1)} Lakh`;
  }
  return formatPkrCurrency(safe);
}

export function calculateGalleryConstructionCost({
  squareFeet = 2250,
  materialGrade = 'a_class',
} = {}) {
  const grade =
    GALLERY_MATERIAL_GRADES.find((item) => item.id === materialGrade) ||
    GALLERY_MATERIAL_GRADES[1];

  const numericSqft = Number(squareFeet);
  if (!Number.isFinite(numericSqft) || numericSqft <= 0) {
    return {
      valid: false,
      error: 'Enter a valid covered area greater than 0 sq.ft.',
      squareFeet: 0,
      grade,
      ratePerSqft: grade.ratePerSqft,
      totalCostPkr: 0,
      formattedTotal: 'PKR 0',
      formattedShort: 'PKR 0',
      breakdown: {
        structurePkr: 0,
        finishingPkr: 0,
        mepPkr: 0,
      },
    };
  }

  const clampedSqft = Math.min(250000, Math.max(100, Math.round(numericSqft)));
  const totalCostPkr = clampedSqft * grade.ratePerSqft;
  const structurePkr = Math.round(totalCostPkr * grade.shares.structure);
  const finishingPkr = Math.round(totalCostPkr * grade.shares.finishing);
  const mepPkr = Math.max(0, totalCostPkr - structurePkr - finishingPkr);

  return {
    valid: true,
    error: '',
    squareFeet: clampedSqft,
    grade,
    ratePerSqft: grade.ratePerSqft,
    totalCostPkr,
    formattedTotal: formatPkrCurrency(totalCostPkr),
    formattedShort: formatPkrShort(totalCostPkr),
    breakdown: {
      structurePkr,
      finishingPkr,
      mepPkr,
    },
  };
}



