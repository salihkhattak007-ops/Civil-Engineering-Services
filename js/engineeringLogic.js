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
    year: '2025',
    metric: '4,500 sq.ft. · 20 Marla',
    quoteCategory: 'Residential House',
    quoteService: 'Complete Package (Drawings + BOQ/BBS + Supervision)',
    image: '/src/assets/images/project_residential_islamabad_1796122079071.jpg',
    alt: 'Completed modern 1-kanal two-story reinforced concrete residence in Sector F-11 Islamabad with cantilevered white stucco and sandstone facade',
    summary:
      'Full architectural floor plans, seismic-compliant RCC structural framing, photorealistic 3D elevation modeling, grey-structure BOQ, and Grade 60 steel bar bending schedules for a cantilevered Margalla-facing villa.',
    deliverables: [
      'Architectural & Working Drawings',
      'BCP-2021 RCC Framing & Cantilever Slabs',
      'Grey & Finishing BOQ + Steel BBS',
    ],
  },
  {
    id: 'karak-family-villa',
    title: '10-Marla Dual-Unit Family Villa',
    category: 'residential',
    categoryLabel: 'Residential',
    location: 'Karak, Khyber Pakhtunkhwa',
    year: '2025',
    metric: '2,723 sq.ft. · Revenue Marla',
    quoteCategory: 'Residential House',
    quoteService: 'Site Inspection & Construction Supervision',
    image: '/src/assets/images/project_residential_karak_1796122080366.jpg',
    alt: 'Completed two-story limestone and travertine family villa in Karak Khyber Pakhtunkhwa with covered verandah and paved courtyard',
    summary:
      'End-to-end plot boundary survey, architectural layout optimized for local climate, reinforced concrete framing, and milestone-by-milestone site supervision from foundation excavation through roof slab pouring.',
    deliverables: [
      'Plot Level Survey & Setback Layout',
      'Architectural & Structural Drawing Set',
      'Pre-Pour Rebar & Concrete Supervision',
    ],
  },
  {
    id: 'peshawar-commercial-plaza',
    title: 'Five-Story Commercial & Office Plaza',
    category: 'commercial',
    categoryLabel: 'Commercial',
    location: 'University Road, Peshawar',
    year: '2025',
    metric: '14,200 sq.ft. · G+4 Levels',
    quoteCategory: 'Commercial / Office',
    quoteService: 'Bar Bending Schedules (BBS)',
    image: '/src/assets/images/project_commercial_peshawar_1796122081891.jpg',
    alt: 'Completed five-story commercial and office plaza in Peshawar with reinforced concrete frame, stone cladding, and ground-floor retail arcade',
    summary:
      'Multi-story reinforced concrete frame detailing, basement retaining wall reinforcement, optimized steel bar bending schedules, market rate analysis, and running contractor IPC certification across five levels.',
    deliverables: [
      'Multi-Story RCC Frame & Column Schedules',
      'Member-Wise Bar Bending Schedules (BBS)',
      'Rate Analysis & Running IPC Billing',
    ],
  },
  {
    id: 'lahore-corporate-showroom',
    title: 'Retail & Corporate Showroom Complex',
    category: 'commercial',
    categoryLabel: 'Commercial',
    location: 'Gulberg, Lahore',
    year: '2024',
    metric: '9,800 sq.ft. · Triple-Height Bay',
    quoteCategory: 'Commercial / Office',
    quoteService: '3D Visualization & 3D Drawings',
    image: '/src/assets/images/project_commercial_lahore_1796122082953.jpg',
    alt: 'Completed contemporary three-story corporate showroom in Gulberg Lahore with exposed concrete fins, brick accents, and double-height glazing',
    summary:
      'Architectural 3D facade visualization, double-height long-span beam structural drawings, complete interior and exterior BOQ takeoffs, and scheduled milestone steel verification prior to slab pours.',
    deliverables: [
      '3D Exterior & Interior Visualization',
      'Long-Span RCC Transfer Beam Details',
      'Itemized BOQ & Pre-Pour Steel QA',
    ],
  },
  {
    id: 'karak-kohat-link-road',
    title: '4.2 km Mountain Link Road & Box Culverts',
    category: 'infrastructure',
    categoryLabel: 'Roads & Infrastructure',
    location: 'Karak–Kohat Corridor, KPK',
    year: '2025',
    metric: '4.2 km Asphalt · 3 RCC Culverts',
    quoteCategory: 'Road / Infrastructure',
    quoteService: 'Topographic Surveying',
    image: '/src/assets/images/project_road_kpk_1796122084956.jpg',
    alt: 'Completed two-lane asphalt mountain link road in Khyber Pakhtunkhwa with reinforced concrete retaining wall and box culvert drainage channel',
    summary:
      'Total station corridor topographic survey, horizontal and vertical alignment profiles, cross-section earthwork cut-and-fill volume computations, RCC retaining wall & culvert BBS, and NHA-aligned IPC billing.',
    deliverables: [
      'Total Station Contour & Corridor Survey',
      'L-Section Profiles & Cut-Fill Earthwork BOQ',
      'Retaining Wall & Box Culvert BBS + IPC',
    ],
  },
  {
    id: 'hattar-industrial-warehouse',
    title: 'Long-Span RCC & Steel Warehouse Facility',
    category: 'structural',
    categoryLabel: 'Structural & Industrial',
    location: 'Hattar Industrial Estate, KPK',
    year: '2024',
    metric: '18,500 sq.ft. · Heavy Apron',
    quoteCategory: 'Commercial / Office',
    quoteService: 'Structural Drawings',
    image: '/src/assets/images/project_industrial_hattar_1796122084718.jpg',
    alt: 'Completed modern industrial warehouse and logistics facility in Hattar Pakistan with heavy reinforced concrete columns, steel portal roof, and concrete truck apron',
    summary:
      'Deep isolated footing design, heavy-duty RCC perimeter columns and dock plinths, industrial slab-on-grade joint detailing, complete civil BOQ, and full-cycle construction quality inspection.',
    deliverables: [
      'Heavy Foundation & Plinth Structural Drawings',
      'Industrial Slab-on-Grade & Rebar BBS',
      'BOQ Estimation & Construction Supervision',
    ],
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

