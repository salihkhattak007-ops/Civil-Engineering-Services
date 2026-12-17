import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SERVICES_CATALOG,
  filterServices,
  convertArea,
  computeProjectScope,
  validateInquiryForm,
  buildInquiryBrief,
  buildWhatsAppUrl,
  PAKISTAN_HUBS,
  getCoverageSelection,
  MAP_BASE_VIEWBOX,
  MAP_ZOOM_LEVELS,
  getNextZoomLevel,
  computeMapZoomViewBox,
  panMapViewBox,
  formatViewBoxAttr,
  MAP_HUB_PING_ORDER,
  getNextPingHubId,
  PAKISTAN_PROVINCE_TOOLTIPS,
  computeProvinceTooltipLayout,
  getMapFullscreenMeta,
  MAP_LEGEND_BOUNDS,
  PAKISTAN_MAP_LEGEND_ITEMS,
  getMapHomeViewBox,
  computeHubTooltipLayout,
  buildMapShareUrl,
  parseMapShareParams,
  PROJECT_GALLERY_CATEGORIES,
  COMPLETED_PROJECTS_GALLERY,
  filterCompletedProjects,
  getGalleryCategoryCounts,
  getLightboxNavigationState,
  getProjectMapHighlightState,
  getProjectSummaryFilename,
  buildProjectSummaryPdfBytes,
  CLIENT_FEEDBACK_QUOTES,
  getFeedbackCarouselState,
  GALLERY_MATERIAL_GRADES,
  formatPkrCurrency,
  formatPkrShort,
  calculateGalleryConstructionCost,
} from './engineeringLogic.js';

test('convertArea converts standard 225 sq.ft. Marla accurately', () => {
  const res = convertArea({ value: 10, unit: 'marla', marlaSqft: 225 });
  assert.equal(res.sqft, 2250);
  assert.equal(res.marla, 10);
  assert.equal(res.kanal, 0.5);
  assert.ok(Math.abs(res.sqm - 209.03175) < 0.01);
});

test('convertArea converts revenue 272.25 sq.ft. Marla accurately', () => {
  const res = convertArea({ value: 15, unit: 'marla', marlaSqft: 272.25 });
  assert.equal(res.sqft, 4083.75);
  assert.equal(res.marla, 15);
  assert.equal(res.kanal, 0.75);
});

test('convertArea converts sq.ft. back to Marla cleanly', () => {
  const res = convertArea({ value: 4500, unit: 'sqft', marlaSqft: 225 });
  assert.equal(res.marla, 20);
  assert.equal(res.kanal, 1);
});

test('filterServices returns all 8 services or filtered discipline subset', () => {
  assert.equal(filterServices(SERVICES_CATALOG, 'all').length, 8);
  assert.equal(filterServices(SERVICES_CATALOG, 'design').length, 3);
  assert.equal(filterServices(SERVICES_CATALOG, 'estimation').length, 4);
  assert.equal(filterServices(SERVICES_CATALOG, 'field').length, 1);
});

test('computeProjectScope scales complexity and adapts deliverables for road projects', () => {
  const roadScope = computeProjectScope({
    projectType: 'Road / Infrastructure',
    areaValue: 40,
    areaUnit: 'marla',
    marlaSqft: 272.25,
    scaleTier: 'multi',
    deliverables: {
      drawings: true,
      survey: true,
      boqBbs: true,
      supervision: true,
    },
  });

  assert.equal(roadScope.complexityLabel, 'Comprehensive / Large');
  assert.equal(roadScope.timelineWindow, '3–5 Weeks');
  assert.ok(roadScope.deliveryStage.includes('field oversight'));
  assert.equal(roadScope.deliverables.length, 4);
  assert.ok(roadScope.deliverables[0].includes('Geometric Alignment'));
  assert.ok(roadScope.whatsappUrl.startsWith('https://wa.me/923409301260?text='));
});

test('computeProjectScope provides fallback consultation note when no deliverables checked', () => {
  const emptyScope = computeProjectScope({
    projectType: 'Residential House',
    areaValue: 5,
    areaUnit: 'marla',
    marlaSqft: 225,
    scaleTier: 'standard',
    deliverables: {
      drawings: false,
      survey: false,
      boqBbs: false,
      supervision: false,
    },
  });
  assert.equal(emptyScope.deliverables.length, 1);
  assert.ok(emptyScope.deliverables[0].includes('Initial Technical Consultation'));
});

test('validateInquiryForm rejects missing name, bad phone, or empty location', () => {
  const invalid = validateInquiryForm({
    clientName: '',
    clientPhone: '1234',
    projectLocation: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.clientName);
  assert.ok(invalid.errors.clientPhone);
  assert.ok(invalid.errors.projectLocation);
});

test('validateInquiryForm accepts valid Pakistani mobile number and full details', () => {
  const valid = validateInquiryForm({
    clientName: 'Tariq Mehmood',
    clientPhone: '0340 9301260',
    projectLocation: 'Karak, KPK',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildInquiryBrief and buildWhatsAppUrl format consultation details cleanly', () => {
  const brief = buildInquiryBrief({
    clientName: 'Imran Khan Afridi',
    clientPhone: '0300 5551234',
    serviceSelect: 'Bar Bending Schedules (BBS)',
    projectLocation: 'Dera Ismail Khan',
    projectCategory: 'Commercial / Office',
    projectAreaNote: '12 Marla (2,700 sq.ft.)',
    projectNotes: 'Ground + 2 commercial plaza',
  });
  assert.ok(brief.includes('Client Name: Imran Khan Afridi'));
  assert.ok(brief.includes('Primary Service: Bar Bending Schedules (BBS)'));
  assert.ok(brief.includes('Site Location: Dera Ismail Khan'));
  const url = buildWhatsAppUrl(brief);
  assert.ok(url.includes('https://wa.me/923409301260?text='));
});

test('getCoverageSelection highlights all 5 Pakistan regions for nationwide mode', () => {
  const res = getCoverageSelection({ zoneKey: 'nationwide' });
  assert.equal(res.zoneKey, 'nationwide');
  assert.equal(res.activeProvinces.length, 5);
  assert.equal(res.selectedHub.id, 'karak');
  assert.equal(PAKISTAN_HUBS.length, 8);
});

test('getCoverageSelection resolves hub click and province click to matching zone and hub', () => {
  const lahore = getCoverageSelection({ hubId: 'lahore' });
  assert.equal(lahore.zoneKey, 'punjab_isb');
  assert.deepEqual(lahore.activeProvinces, ['punjab']);
  assert.equal(lahore.selectedHub.name, 'Lahore');

  const sindh = getCoverageSelection({ provinceId: 'sindh' });
  assert.equal(sindh.zoneKey, 'south_north');
  assert.deepEqual(sindh.activeProvinces, ['sindh']);
  assert.equal(sindh.selectedHub.name, 'Karachi');
});

test('map zoom levels step cleanly, center on focal hub, clamp panning, and reset to base viewBox', () => {
  assert.equal(getNextZoomLevel(1, 'in'), MAP_ZOOM_LEVELS[1]);
  assert.equal(getNextZoomLevel(MAP_ZOOM_LEVELS[MAP_ZOOM_LEVELS.length - 1], 'in'), MAP_ZOOM_LEVELS[MAP_ZOOM_LEVELS.length - 1]);
  assert.equal(getNextZoomLevel(1, 'out'), 1);

  const karakHub = PAKISTAN_HUBS.find((h) => h.id === 'karak');
  const zoomedIn = computeMapZoomViewBox({
    currentViewBox: { ...MAP_BASE_VIEWBOX, zoom: 1 },
    nextZoom: 2.0,
    focusPoint: { x: karakHub.x, y: karakHub.y },
  });
  assert.equal(zoomedIn.width, 240);
  assert.equal(zoomedIn.height, 220);
  assert.equal(zoomedIn.zoom, 2);
  assert.ok(karakHub.x >= zoomedIn.x && karakHub.x <= zoomedIn.x + zoomedIn.width);
  assert.ok(karakHub.y >= zoomedIn.y && karakHub.y <= zoomedIn.y + zoomedIn.height);

  const pannedOutOfBounds = panMapViewBox({
    currentViewBox: zoomedIn,
    deltaX: -999,
    deltaY: 999,
  });
  assert.equal(pannedOutOfBounds.x, 0);
  assert.equal(pannedOutOfBounds.y, 220);

  const resetVb = computeMapZoomViewBox({ currentViewBox: zoomedIn, nextZoom: 1 });
  assert.equal(formatViewBoxAttr(resetVb), '0.00 0.00 480.00 440.00');

  const homeVb = getMapHomeViewBox();
  assert.deepEqual(homeVb, { x: 0, y: 0, width: 480, height: 440, zoom: 1 });
  assert.equal(formatViewBoxAttr(homeVb), '0.00 0.00 480.00 440.00');
});

test('hub ping sequence iterates through all 8 Pakistan hubs and wraps cleanly', () => {
  assert.equal(MAP_HUB_PING_ORDER.length, PAKISTAN_HUBS.length);
  assert.equal(MAP_HUB_PING_ORDER[0], 'karak');
  assert.equal(getNextPingHubId('karak'), 'peshawar');
  assert.equal(getNextPingHubId('karachi'), 'gilgit');
  assert.equal(getNextPingHubId('gilgit'), 'karak');
  assert.equal(getNextPingHubId('unknown-city'), 'karak');
});

test('province tooltip layout provides regional services and clamps inside zoomed viewBox', () => {
  assert.deepEqual(Object.keys(PAKISTAN_PROVINCE_TOOLTIPS).sort(), [
    'balochistan',
    'gb_ajk',
    'kpk',
    'punjab',
    'sindh',
  ]);
  for (const prov of Object.values(PAKISTAN_PROVINCE_TOOLTIPS)) {
    assert.equal(prov.services.length, 3);
  }

  const fullLayout = computeProvinceTooltipLayout({
    provinceId: 'gb_ajk',
    viewBox: MAP_BASE_VIEWBOX,
    pointerSvgPoint: { x: 470, y: 20 },
  });
  assert.ok(fullLayout);
  assert.equal(fullLayout.name, 'Gilgit-Baltistan & AJK');
  assert.equal(fullLayout.scale, 1);
  assert.ok(fullLayout.boxX + fullLayout.boxWidth <= MAP_BASE_VIEWBOX.width);
  assert.ok(fullLayout.boxY >= 0);

  const zoomedVb = { x: 165, y: 36, width: 240, height: 220 };
  const zoomedLayout = computeProvinceTooltipLayout({
    provinceId: 'kpk',
    viewBox: zoomedVb,
    pointerSvgPoint: { x: 288, y: 120 },
  });
  assert.ok(zoomedLayout);
  assert.equal(zoomedLayout.scale, 0.5);
  assert.ok(zoomedLayout.boxX >= zoomedVb.x);
  assert.ok(zoomedLayout.boxX + zoomedLayout.boxWidth * zoomedLayout.scale <= zoomedVb.x + zoomedVb.width);
  assert.ok(zoomedLayout.boxY >= zoomedVb.y);
  assert.ok(zoomedLayout.boxY + zoomedLayout.boxHeight * zoomedLayout.scale <= zoomedVb.y + zoomedVb.height);
});

test('getMapFullscreenMeta returns accurate labels for default and fullscreen states', () => {
  const defaultMeta = getMapFullscreenMeta(false);
  assert.equal(defaultMeta.isFullscreen, false);
  assert.equal(defaultMeta.buttonLabel, 'Full Screen');
  assert.equal(defaultMeta.ariaLabel, 'Enter full screen map view');

  const fsMeta = getMapFullscreenMeta(true);
  assert.equal(fsMeta.isFullscreen, true);
  assert.equal(fsMeta.buttonLabel, 'Exit Full Screen');
  assert.equal(fsMeta.ariaLabel, 'Exit full screen map view');
});

test('map legend definitions cover Karak HQ diamond, Service Hub circle, and fit inside base viewBox', () => {
  assert.equal(PAKISTAN_MAP_LEGEND_ITEMS.length, 2);
  assert.deepEqual(
    PAKISTAN_MAP_LEGEND_ITEMS.map((item) => ({ id: item.id, shape: item.shape, label: item.label })),
    [
      { id: 'karak-hq', shape: 'diamond', label: 'Karak HQ' },
      { id: 'service-hub', shape: 'circle', label: 'Service Hub' },
    ]
  );
  assert.ok(MAP_LEGEND_BOUNDS.x >= 0);
  assert.ok(MAP_LEGEND_BOUNDS.y >= 0);
  assert.ok(MAP_LEGEND_BOUNDS.x + MAP_LEGEND_BOUNDS.width <= MAP_BASE_VIEWBOX.width);
  assert.ok(MAP_LEGEND_BOUNDS.y + MAP_LEGEND_BOUNDS.height <= MAP_BASE_VIEWBOX.height);
});

test('hub tooltip layout returns city name, primary service focus, and clamps inside viewBox', () => {
  for (const hub of PAKISTAN_HUBS) {
    const layout = computeHubTooltipLayout({ hubId: hub.id, viewBox: MAP_BASE_VIEWBOX });
    assert.ok(layout, `Expected tooltip layout for ${hub.id}`);
    assert.equal(layout.cityLabel, hub.label);
    assert.ok(layout.serviceFocus.length > 0 && layout.serviceFocus.length <= 34);
    assert.ok(layout.boxX >= 8);
    assert.ok(layout.boxX + layout.boxWidth <= MAP_BASE_VIEWBOX.width);
    assert.ok(layout.boxY >= 8);
    assert.ok(layout.boxY + layout.boxHeight <= MAP_BASE_VIEWBOX.height);
  }

  const zoomedVb = { x: 165, y: 32, width: 240, height: 220 };
  const karakZoomed = computeHubTooltipLayout({ hubId: 'karak', viewBox: zoomedVb });
  assert.ok(karakZoomed);
  assert.equal(karakZoomed.scale, 0.5);
  assert.ok(karakZoomed.boxX >= zoomedVb.x);
  assert.ok(karakZoomed.boxX + karakZoomed.boxWidth * karakZoomed.scale <= zoomedVb.x + zoomedVb.width);
  assert.equal(computeHubTooltipLayout({ hubId: 'missing-city' }), null);
});

test('buildMapShareUrl and parseMapShareParams round-trip hub region, zone, and zoomed viewBox', () => {
  const url = buildMapShareUrl({
    origin: 'https://example.com',
    pathname: '/',
    zoneKey: 'punjab_isb',
    hubId: 'lahore',
    selectionMode: 'hub',
    viewBox: { x: 246, y: 79, width: 240, height: 220, zoom: 2 },
  });
  assert.ok(url.startsWith('https://example.com/?'));
  assert.ok(url.endsWith('#service-areas'));

  const parsedUrl = new URL(url);
  const restored = parseMapShareParams(parsedUrl.search);
  assert.equal(restored.hasMapParams, true);
  assert.equal(restored.selectionMode, 'hub');
  assert.equal(restored.selection?.selectedHub.id, 'lahore');
  assert.deepEqual(restored.selection?.activeProvinces, ['punjab']);
  assert.equal(restored.viewBox?.zoom, 2);
  assert.equal(restored.viewBox?.x, 240);
  assert.equal(restored.viewBox?.y, 79);

  const defaultUrl = buildMapShareUrl({
    origin: 'https://example.com',
    pathname: '/',
    zoneKey: 'south_north',
    hubId: 'karachi',
    selectionMode: 'zone',
    viewBox: { ...MAP_BASE_VIEWBOX, zoom: 1 },
  });
  assert.ok(!defaultUrl.includes('zoom='));
  const restoredZone = parseMapShareParams(new URL(defaultUrl).search);
  assert.equal(restoredZone.selection?.zoneKey, 'south_north');
  assert.deepEqual(restoredZone.selection?.activeProvinces, ['sindh', 'balochistan', 'gb_ajk']);
  assert.equal(restoredZone.viewBox, null);

  const empty = parseMapShareParams('');
  assert.equal(empty.hasMapParams, false);
});

test('completed project gallery filters by project type and computes accurate category counts', () => {
  assert.equal(PROJECT_GALLERY_CATEGORIES.length, 5);
  assert.equal(COMPLETED_PROJECTS_GALLERY.length, 6);
  for (const project of COMPLETED_PROJECTS_GALLERY) {
    assert.ok(project.image.startsWith('./src/assets/images/'));
    assert.ok(project.deliverables.length >= 3);
    assert.match(project.estimatedCompletionTime, /^\d+\s+Months?$/);
  }

  const counts = getGalleryCategoryCounts(COMPLETED_PROJECTS_GALLERY);
  assert.equal(counts.all, 6);
  assert.equal(counts.residential, 2);
  assert.equal(counts.commercial, 2);
  assert.equal(counts.infrastructure, 1);
  assert.equal(counts.structural, 1);

  assert.equal(filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'all').length, 6);
  assert.equal(filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'residential').length, 2);
  assert.equal(filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'commercial').length, 2);
  assert.equal(filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'infrastructure').length, 1);
  assert.equal(filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'structural').length, 1);
});

test('getLightboxNavigationState wraps cleanly across next/prev and handles single-item subsets', () => {
  const first = getLightboxNavigationState({
    projects: COMPLETED_PROJECTS_GALLERY,
    currentId: COMPLETED_PROJECTS_GALLERY[0].id,
    direction: 'current',
  });
  assert.equal(first.index, 0);
  assert.equal(first.counterLabel, '1 / 6');

  const prevWrap = getLightboxNavigationState({
    projects: COMPLETED_PROJECTS_GALLERY,
    currentId: COMPLETED_PROJECTS_GALLERY[0].id,
    direction: 'prev',
  });
  assert.equal(prevWrap.index, 5);
  assert.equal(prevWrap.counterLabel, '6 / 6');

  const nextWrap = getLightboxNavigationState({
    projects: COMPLETED_PROJECTS_GALLERY,
    currentId: COMPLETED_PROJECTS_GALLERY[5].id,
    direction: 'next',
  });
  assert.equal(nextWrap.index, 0);
  assert.equal(nextWrap.counterLabel, '1 / 6');

  const singleInfra = filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, 'infrastructure');
  const infraNext = getLightboxNavigationState({
    projects: singleInfra,
    currentId: singleInfra[0].id,
    direction: 'next',
  });
  assert.equal(infraNext.index, 0);
  assert.equal(infraNext.counterLabel, '1 / 1');

  const emptyState = getLightboxNavigationState({ projects: [], currentId: 'missing' });
  assert.equal(emptyState.project, null);
  assert.equal(emptyState.counterLabel, '0 / 0');
});

test('client feedback quotes cover diverse cities and project types across Pakistan', () => {
  assert.ok(CLIENT_FEEDBACK_QUOTES.length >= 6);
  const cities = new Set(CLIENT_FEEDBACK_QUOTES.map((q) => q.city));
  const provinces = new Set(CLIENT_FEEDBACK_QUOTES.map((q) => q.province));
  assert.ok(cities.size >= 5);
  assert.ok(provinces.size >= 3);

  for (const item of CLIENT_FEEDBACK_QUOTES) {
    assert.ok(item.quote.length > 40);
    assert.ok(item.clientName.length > 2);
    assert.ok(item.city.length > 2);
    assert.ok(item.projectType.length > 5);
  }
});

test('getFeedbackCarouselState advances, wraps around, jumps by index, and adapts to viewport count', () => {
  const initialDesktop = getFeedbackCarouselState({
    items: CLIENT_FEEDBACK_QUOTES,
    activeIndex: 0,
    visibleCount: 2,
    direction: 'current',
  });
  assert.equal(initialDesktop.activeIndex, 0);
  assert.equal(initialDesktop.visibleItems.length, 2);
  assert.equal(initialDesktop.visibleItems[0].city, 'Islamabad');
  assert.equal(initialDesktop.visibleItems[1].city, 'Karak');
  assert.equal(initialDesktop.rangeLabel, '01–02 / 06');

  const nextDesktop = getFeedbackCarouselState({
    items: CLIENT_FEEDBACK_QUOTES,
    activeIndex: 5,
    visibleCount: 2,
    direction: 'next',
  });
  assert.equal(nextDesktop.activeIndex, 0);
  assert.equal(nextDesktop.rangeLabel, '01–02 / 06');

  const wrapEndDesktop = getFeedbackCarouselState({
    items: CLIENT_FEEDBACK_QUOTES,
    activeIndex: 0,
    visibleCount: 2,
    direction: 'prev',
  });
  assert.equal(wrapEndDesktop.activeIndex, 5);
  assert.equal(wrapEndDesktop.visibleItems[0].city, 'Karachi');
  assert.equal(wrapEndDesktop.visibleItems[1].city, 'Islamabad');
  assert.equal(wrapEndDesktop.rangeLabel, '06–01 / 06');

  const mobileGoto = getFeedbackCarouselState({
    items: CLIENT_FEEDBACK_QUOTES,
    activeIndex: 0,
    visibleCount: 1,
    direction: 'goto',
    targetIndex: 3,
  });
  assert.equal(mobileGoto.activeIndex, 3);
  assert.equal(mobileGoto.visibleItems.length, 1);
  assert.equal(mobileGoto.visibleItems[0].city, 'Lahore');
  assert.equal(mobileGoto.rangeLabel, '04 / 06');

  const emptyCarousel = getFeedbackCarouselState({ items: [] });
  assert.equal(emptyCarousel.total, 0);
  assert.equal(emptyCarousel.visibleItems.length, 0);
  assert.equal(emptyCarousel.rangeLabel, '00 / 00');
});

test('getProjectMapHighlightState maps every gallery project to a valid Pakistan hub with overview and regional zoom viewBox', () => {
  const validHubIds = new Set(PAKISTAN_HUBS.map((hub) => hub.id));
  for (const project of COMPLETED_PROJECTS_GALLERY) {
    assert.ok(validHubIds.has(project.mapHubId), `Missing valid hub for ${project.id}`);
    const regionHighlight = getProjectMapHighlightState(project.id, { mode: 'region' });
    assert.ok(regionHighlight);
    assert.equal(regionHighlight.hubId, project.mapHubId);
    assert.equal(regionHighlight.selection.selectedHub.id, project.mapHubId);
    assert.equal(regionHighlight.mode, 'region');
    assert.equal(regionHighlight.viewBox.zoom, 2);

    const overviewHighlight = getProjectMapHighlightState(project.id, { mode: 'overview' });
    assert.ok(overviewHighlight);
    assert.equal(overviewHighlight.mode, 'overview');
    assert.equal(overviewHighlight.viewBox.zoom, 1);
  }

  const lahoreRegion = getProjectMapHighlightState('lahore-corporate-showroom', { mode: 'region' });
  assert.equal(lahoreRegion?.hubId, 'lahore');
  assert.deepEqual(lahoreRegion?.selection.activeProvinces, ['punjab']);
  assert.equal(lahoreRegion?.viewBox.width, 240);
  assert.equal(lahoreRegion?.viewBox.height, 220);

  const islamabadRegion = getProjectMapHighlightState('islamabad-1kanal-residence', { mode: 'region' });
  assert.equal(islamabadRegion?.hubId, 'islamabad');
  assert.equal(islamabadRegion?.selection.selectedHub.name, 'Islamabad');
  // Islamabad (333, 125) should be centered inside 240x220 zoomed viewBox
  assert.equal(Math.round((islamabadRegion?.viewBox.x || 0) + (islamabadRegion?.viewBox.width || 0) / 2), 333);
  assert.equal(Math.round((islamabadRegion?.viewBox.y || 0) + (islamabadRegion?.viewBox.height || 0) / 2), 125);

  assert.equal(getProjectMapHighlightState('non-existent-project'), null);
});

test('buildProjectSummaryPdfBytes generates valid PDF 1.4 documents with technical specs and exact xref offset', () => {
  for (const project of COMPLETED_PROJECTS_GALLERY) {
    const filename = getProjectSummaryFilename(project);
    assert.ok(filename.endsWith('-project-summary.pdf'));
    assert.ok(!filename.includes(' '));

    const pdfBytes = buildProjectSummaryPdfBytes(project.id);
    assert.ok(pdfBytes instanceof Uint8Array);
    assert.ok(pdfBytes.length > 1500);

    const text = new TextDecoder().decode(pdfBytes);
    assert.ok(text.startsWith('%PDF-1.4\n'));
    assert.ok(text.includes('TECHNICAL SPECIFICATIONS'));
    assert.ok(text.includes('ESTIMATED COMPLETION TIME'));
    assert.ok(text.includes(project.estimatedCompletionTime));
    assert.ok(text.includes('ENGINEERING HIGHLIGHTS & DELIVERED SCOPE'));
    assert.ok(text.includes(project.title.replace(/[\u2013\u2014]/g, '-')));
    assert.ok(text.includes('0340 9301260'));
    assert.ok(text.trimEnd().endsWith('%%EOF'));

    const match = text.match(/startxref\n(\d+)\n%%EOF/);
    assert.ok(match, 'PDF should include numeric startxref offset');
    const xrefOffset = Number(match[1]);
    const sliceAtOffset = new TextDecoder().decode(pdfBytes.slice(xrefOffset, xrefOffset + 4));
    assert.equal(sliceAtOffset, 'xref');
  }

  assert.equal(buildProjectSummaryPdfBytes('missing-project-id'), null);
});

test('calculateGalleryConstructionCost computes accurate PKR totals and stage breakdowns across material grades', () => {
  assert.equal(GALLERY_MATERIAL_GRADES.length, 3);

  const aClass = calculateGalleryConstructionCost({
    squareFeet: 2250,
    materialGrade: 'a_class',
  });
  assert.equal(aClass.valid, true);
  assert.equal(aClass.squareFeet, 2250);
  assert.equal(aClass.ratePerSqft, 6200);
  assert.equal(aClass.totalCostPkr, 13950000);
  assert.equal(aClass.formattedTotal, 'PKR 13,950,000');
  assert.equal(aClass.formattedShort, '1.40 Crore');
  assert.equal(
    aClass.breakdown.structurePkr + aClass.breakdown.finishingPkr + aClass.breakdown.mepPkr,
    aClass.totalCostPkr
  );

  const standard = calculateGalleryConstructionCost({
    squareFeet: 1500,
    materialGrade: 'standard',
  });
  assert.equal(standard.totalCostPkr, 7200000);
  assert.equal(standard.formattedShort, '72.0 Lakh');

  const premium = calculateGalleryConstructionCost({
    squareFeet: 4500,
    materialGrade: 'premium',
  });
  assert.equal(premium.totalCostPkr, 35550000);
  assert.equal(formatPkrCurrency(premium.totalCostPkr), 'PKR 35,550,000');
  assert.equal(formatPkrShort(premium.totalCostPkr), '3.56 Crore');

  const invalid = calculateGalleryConstructionCost({ squareFeet: 0, materialGrade: 'a_class' });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.totalCostPkr, 0);
});





