import {
  SERVICES_CATALOG,
  filterServices,
  formatNumber,
  computeProjectScope,
  validateInquiryForm,
  buildInquiryBrief,
  buildWhatsAppUrl,
  getCoverageSelection,
  MAP_BASE_VIEWBOX,
  MAP_ZOOM_LEVELS,
  getNextZoomLevel,
  computeMapZoomViewBox,
  panMapViewBox,
  formatViewBoxAttr,
  MAP_HUB_PING_ORDER,
  getNextPingHubId,
  computeProvinceTooltipLayout,
  getMapFullscreenMeta,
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
  formatPkrCurrency,
  calculateGalleryConstructionCost,
} from './engineeringLogic.js?v=20261218';
import {
  QUICK_CHAT_PROMPTS,
  buildQuoteNotesFromChat,
  parseInlineBoldSegments,
  parseChatMarkdownBlocks,
} from './chatLogic.js?v=20261202';

function initApp() {
  // Copyright Year
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  // Image Resilience Fallbacks
  document.querySelectorAll('img[data-fallback-id]').forEach((img) => {
    const showFallback = () => {
      img.classList.add('hidden');
      const fallbackId = img.getAttribute('data-fallback-id');
      const fallback = fallbackId ? document.getElementById(fallbackId) : null;
      if (fallback) {
        fallback.classList.remove('hidden');
        fallback.classList.add('flex');
      }
    };
    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  });

  // 1. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const menuIconOpen = document.getElementById('menuIconOpen');
  const menuIconClose = document.getElementById('menuIconClose');

  const closeMobileMenu = () => {
    if (!mobileNav || !mobileMenuBtn) return;
    mobileNav.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.classList.remove('hidden');
      menuIconClose.classList.add('hidden');
    }
  };

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const willOpen = mobileNav.classList.contains('hidden');
      mobileNav.classList.toggle('hidden', !willOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
      if (menuIconOpen && menuIconClose) {
        menuIconOpen.classList.toggle('hidden', willOpen);
        menuIconClose.classList.toggle('hidden', !willOpen);
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.classList.contains('hidden')) {
        closeMobileMenu();
        mobileMenuBtn.focus();
      }
    });
  }

  // 2. Services Filter & Dynamic Grid Rendering
  const servicesGrid = document.getElementById('servicesGrid');
  const filterButtons = document.querySelectorAll('.service-filter-btn');
  const serviceSelect = document.getElementById('serviceSelect');
  const activeServicesCount = document.getElementById('activeServicesCount');

  function renderServices(category = 'all') {
    if (!servicesGrid) return;
    const filtered = filterServices(SERVICES_CATALOG, category);
    if (activeServicesCount) {
      activeServicesCount.textContent = `Showing ${filtered.length} of ${SERVICES_CATALOG.length} disciplines`;
    }

    servicesGrid.innerHTML = '';
    filtered.forEach((service) => {
      const article = document.createElement('article');
      article.className =
        'group bg-white border border-slate-200/90 hover:border-slate-400 rounded-xl p-6 flex flex-col justify-between transition-colors duration-200';
      article.setAttribute('data-service-id', service.id);

      article.innerHTML = `
        <div>
          <div class="flex items-baseline justify-between gap-3 pb-4 border-b border-slate-100">
            <span class="font-mono text-sm font-semibold text-amber-700 tabular-nums">${service.number}.</span>
            <span class="text-xs text-slate-500 text-right">${service.discipline}</span>
          </div>
          <h3 class="font-display text-lg font-semibold text-slate-900 tracking-tight mt-4 mb-2.5 leading-snug">
            ${service.name}
          </h3>
          <p class="text-sm text-slate-600 leading-relaxed mb-4">
            ${service.summary}
          </p>
          <p class="text-xs text-slate-500 leading-relaxed pt-3 border-t border-slate-100">
            <span class="font-semibold text-slate-700">Deliverables:</span> ${service.deliverables}
          </p>
        </div>
        <div class="pt-5 mt-2">
          <button
            type="button"
            data-service-name="${service.name}"
            class="inquire-service-btn w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-50 hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-200 hover:border-slate-900 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <span>Select for Inquiry</span>
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      `;

      servicesGrid.appendChild(article);
    });

    servicesGrid.querySelectorAll('.inquire-service-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const serviceName = btn.getAttribute('data-service-name');
        if (serviceSelect && serviceName) {
          const exists = Array.from(serviceSelect.options).some(
            (opt) => opt.value === serviceName
          );
          if (exists) {
            serviceSelect.value = serviceName;
          }
        }
        updateInquirySummary();
        const quoteSection = document.getElementById('quote-form');
        if (quoteSection) {
          quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.setAttribute('aria-pressed', String(isActive));
        b.className = isActive
          ? 'service-filter-btn px-3.5 py-2 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0'
          : 'service-filter-btn px-3.5 py-2 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
      });
      renderServices(filter);
    });
  });

  // 3. Technical Deliverable Sheet Inspector Tabs
  const sampleTabs = document.querySelectorAll('[data-sample-tab]');
  const samplePanels = document.querySelectorAll('[data-sample-panel]');

  sampleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-sample-tab');
      sampleTabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.className = active
          ? 'px-4 py-2 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0'
          : 'px-4 py-2 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
      });
      samplePanels.forEach((panel) => {
        const matches = panel.getAttribute('data-sample-panel') === targetId;
        panel.classList.toggle('hidden', !matches);
      });
    });
  });

  // 4. Interactive Project Scope & Area Estimator
  const projectTypeBtns = document.querySelectorAll('.project-type-btn');
  const scaleTierBtns = document.querySelectorAll('.scale-tier-btn');
  const marlaStd225Btn = document.getElementById('marlaStd225Btn');
  const marlaStd272Btn = document.getElementById('marlaStd272Btn');
  const unitMarlaBtn = document.getElementById('unitMarlaBtn');
  const unitSqftBtn = document.getElementById('unitSqftBtn');
  const areaInput = document.getElementById('areaInput');
  const areaSlider = document.getElementById('areaSlider');
  const sliderMinLabel = document.getElementById('sliderMinLabel');
  const sliderMidLabel = document.getElementById('sliderMidLabel');
  const sliderMaxLabel = document.getElementById('sliderMaxLabel');
  const areaConversionText = document.getElementById('areaConversionText');
  const scaleLabelHeading = document.getElementById('scaleLabelHeading');

  const delivDrawings = document.getElementById('delivDrawings');
  const delivSurvey = document.getElementById('delivSurvey');
  const delivBoqBbs = document.getElementById('delivBoqBbs');
  const delivSupervision = document.getElementById('delivSupervision');

  const estProjectTitle = document.getElementById('estProjectTitle');
  const estScaleSubtitle = document.getElementById('estScaleSubtitle');
  const estComplexityText = document.getElementById('estComplexityText');
  const estAreaDisplay = document.getElementById('estAreaDisplay');
  const estAreaSub = document.getElementById('estAreaSub');
  const estTimelineDisplay = document.getElementById('estTimelineDisplay');
  const estStageNote = document.getElementById('estStageNote');
  const estDeliverablesList = document.getElementById('estDeliverablesList');
  const estWhatsAppLink = document.getElementById('estWhatsAppLink');
  const applyScopeToFormBtn = document.getElementById('applyScopeToFormBtn');

  const projectCategoryInput = document.getElementById('projectCategory');
  const projectAreaNoteInput = document.getElementById('projectAreaNote');
  const projectNotesInput = document.getElementById('projectNotes');

  let state = {
    projectType: 'Residential House',
    scaleTier: 'double',
    areaUnit: 'marla',
    marlaSqft: 225,
    areaValue: 10,
  };

  function syncTierLabels() {
    const isRoad = state.projectType === 'Road / Infrastructure';
    if (scaleLabelHeading) {
      scaleLabelHeading.textContent = isRoad
        ? '2. Corridor & Structure Scope'
        : '2. Building Configuration';
    }
    const labels = isRoad
      ? [
          { key: 'standard', title: 'Access Road', sub: 'Local street or plot road' },
          { key: 'double', title: 'Collector + Culverts', sub: 'Grading, base & drainage' },
          { key: 'multi', title: 'Major Infrastructure', sub: 'Multi-km road & structures' },
        ]
      : [
          { key: 'standard', title: 'Single Story', sub: 'Ground floor construction' },
          { key: 'double', title: 'Double Story', sub: 'Ground + first floor' },
          { key: 'multi', title: 'Multi-Story / Plaza', sub: 'Basement or 3+ levels' },
        ];

    scaleTierBtns.forEach((btn, idx) => {
      const item = labels[idx];
      if (!item) return;
      const titleEl = btn.querySelector('[data-tier-title]');
      const subEl = btn.querySelector('[data-tier-sub]');
      if (titleEl) titleEl.textContent = item.title;
      if (subEl) subEl.textContent = item.sub;
    });
  }

  function syncSliderBounds() {
    if (!areaSlider || !sliderMinLabel || !sliderMidLabel || !sliderMaxLabel) return;
    if (state.areaUnit === 'marla') {
      areaSlider.min = '1';
      areaSlider.max = '100';
      areaSlider.step = '0.5';
      sliderMinLabel.textContent = '1 Marla';
      sliderMidLabel.textContent = '50 Marla';
      sliderMaxLabel.textContent = '100 Marla';
    } else {
      areaSlider.min = '225';
      areaSlider.max = '25000';
      areaSlider.step = '25';
      sliderMinLabel.textContent = '225 sq.ft.';
      sliderMidLabel.textContent = '12,500 sq.ft.';
      sliderMaxLabel.textContent = '25,000 sq.ft.';
    }
  }

  function getEstimatorResult() {
    const parsed = parseFloat(areaInput && areaInput.value ? areaInput.value : '10');
    const safeVal = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    state.areaValue = safeVal;

    return computeProjectScope({
      projectType: state.projectType,
      areaValue: state.areaValue,
      areaUnit: state.areaUnit,
      marlaSqft: state.marlaSqft,
      scaleTier: state.scaleTier,
      deliverables: {
        drawings: Boolean(delivDrawings && delivDrawings.checked),
        survey: Boolean(delivSurvey && delivSurvey.checked),
        boqBbs: Boolean(delivBoqBbs && delivBoqBbs.checked),
        supervision: Boolean(delivSupervision && delivSupervision.checked),
      },
    });
  }

  function renderEstimator() {
    const res = getEstimatorResult();

    if (areaConversionText) {
      areaConversionText.textContent = `${formatNumber(res.marla, 1)} Marla = ${formatNumber(res.sqft, 0)} sq. ft. · ${formatNumber(res.sqm, 1)} sq. m. · ${formatNumber(res.kanal, 2)} Kanal`;
    }

    if (estProjectTitle) estProjectTitle.textContent = res.projectType;
    if (estScaleSubtitle) estScaleSubtitle.textContent = `${res.scaleLabel} · ${res.marlaSqft} sq.ft./Marla standard`;
    if (estComplexityText) estComplexityText.textContent = res.complexityLabel;
    if (estAreaDisplay) estAreaDisplay.textContent = `${formatNumber(res.sqft, 0)} sq.ft.`;
    if (estAreaSub) {
      estAreaSub.textContent = `${formatNumber(res.marla, 1)} Marla (${formatNumber(res.sqm, 0)} sq.m.)`;
    }
    if (estTimelineDisplay) estTimelineDisplay.textContent = res.timelineWindow;
    if (estStageNote) estStageNote.textContent = res.deliveryStage;

    if (estDeliverablesList) {
      estDeliverablesList.innerHTML = '';
      res.deliverables.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed';
        li.innerHTML = `
          <span class="font-mono text-xs text-amber-400 mt-0.5 tabular-nums">0${idx + 1}.</span>
          <span>${item}</span>
        `;
        estDeliverablesList.appendChild(li);
      });
    }

    if (estWhatsAppLink) {
      estWhatsAppLink.href = res.whatsappUrl;
    }
  }

  projectTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.projectType = btn.getAttribute('data-project-type') || 'Residential House';
      projectTypeBtns.forEach((b) => {
        const selected = b === btn;
        b.setAttribute('aria-pressed', String(selected));
        b.className = selected
          ? 'project-type-btn px-4 py-3.5 rounded-lg border border-slate-900 bg-slate-900 text-white text-left transition-colors'
          : 'project-type-btn px-4 py-3.5 rounded-lg border border-slate-200 hover:border-slate-400 bg-white text-slate-900 text-left transition-colors';
        const sub = b.querySelector('[data-type-sub]');
        if (sub) {
          sub.className = selected
            ? 'text-xs text-slate-300 mt-0.5'
            : 'text-xs text-slate-500 mt-0.5';
        }
      });
      syncTierLabels();
      renderEstimator();
    });
  });

  scaleTierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scaleTier = btn.getAttribute('data-scale-tier') || 'standard';
      scaleTierBtns.forEach((b) => {
        const selected = b === btn;
        b.setAttribute('aria-pressed', String(selected));
        b.className = selected
          ? 'scale-tier-btn px-3.5 py-2.5 rounded-lg border border-amber-700 bg-amber-50/70 text-slate-900 text-left transition-colors'
          : 'scale-tier-btn px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-800 text-left transition-colors';
      });
      renderEstimator();
    });
  });

  function setMarlaStandard(newSqftPerMarla) {
    if (state.marlaSqft === newSqftPerMarla) return;
    state.marlaSqft = newSqftPerMarla;
    if (marlaStd225Btn && marlaStd272Btn) {
      const is225 = newSqftPerMarla === 225;
      marlaStd225Btn.setAttribute('aria-pressed', String(is225));
      marlaStd272Btn.setAttribute('aria-pressed', String(!is225));
      marlaStd225Btn.className = is225
        ? 'px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0'
        : 'px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
      marlaStd272Btn.className = !is225
        ? 'px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0'
        : 'px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
    }
    renderEstimator();
  }

  if (marlaStd225Btn && marlaStd272Btn) {
    marlaStd225Btn.addEventListener('click', () => setMarlaStandard(225));
    marlaStd272Btn.addEventListener('click', () => setMarlaStandard(272.25));
  }

  if (unitMarlaBtn && unitSqftBtn && areaInput && areaSlider) {
    unitMarlaBtn.addEventListener('click', () => {
      if (state.areaUnit === 'marla') return;
      const currentRes = getEstimatorResult();
      state.areaUnit = 'marla';
      unitMarlaBtn.setAttribute('aria-pressed', 'true');
      unitSqftBtn.setAttribute('aria-pressed', 'false');
      unitMarlaBtn.className =
        'px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0';
      unitSqftBtn.className =
        'px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
      syncSliderBounds();
      const newMarla = Math.max(0.5, Number(currentRes.marla.toFixed(1)));
      areaInput.value = String(newMarla);
      areaSlider.value = String(Math.min(100, Math.max(1, newMarla)));
      renderEstimator();
    });

    unitSqftBtn.addEventListener('click', () => {
      if (state.areaUnit === 'sqft') return;
      const currentRes = getEstimatorResult();
      state.areaUnit = 'sqft';
      unitSqftBtn.setAttribute('aria-pressed', 'true');
      unitMarlaBtn.setAttribute('aria-pressed', 'false');
      unitSqftBtn.className =
        'px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs transition-colors whitespace-nowrap shrink-0';
      unitMarlaBtn.className =
        'px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0';
      syncSliderBounds();
      const roundedSqft = Math.max(50, Math.round(currentRes.sqft));
      areaInput.value = String(roundedSqft);
      areaSlider.value = String(Math.min(25000, Math.max(225, roundedSqft)));
      renderEstimator();
    });

    areaInput.addEventListener('input', () => {
      const val = parseFloat(areaInput.value);
      if (Number.isFinite(val) && val > 0) {
        areaSlider.value = String(val);
      }
      renderEstimator();
    });

    areaSlider.addEventListener('input', () => {
      areaInput.value = areaSlider.value;
      renderEstimator();
    });
  }

  [delivDrawings, delivSurvey, delivBoqBbs, delivSupervision].forEach((chk) => {
    if (chk) chk.addEventListener('change', renderEstimator);
  });

  if (applyScopeToFormBtn) {
    applyScopeToFormBtn.addEventListener('click', () => {
      const res = getEstimatorResult();
      if (projectCategoryInput) {
        projectCategoryInput.value = res.projectType;
      }
      if (projectAreaNoteInput) {
        projectAreaNoteInput.value = `${formatNumber(res.marla, 1)} Marla (${formatNumber(res.sqft, 0)} sq.ft. · ${res.marlaSqft} std)`;
      }
      if (projectNotesInput) {
        projectNotesInput.value = `${res.scaleLabel} — Requested Scope: ${res.deliverables.join(' | ')}`;
      }
      updateInquirySummary();
      const formSection = document.getElementById('quote-form');
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const statusEl = document.getElementById('scopeLoadedNotice');
      if (statusEl) {
        statusEl.classList.remove('hidden');
      }
    });
  }

  // 5. Nationwide Coverage & Interactive Pakistan SVG Map
  const zoneButtons = document.querySelectorAll('[data-zone-btn]');
  const mapProvinces = document.querySelectorAll('[data-map-province]');
  const mapHubs = document.querySelectorAll('[data-map-hub]');
  const mapLinks = document.querySelectorAll('[data-hub-link]');
  const zoneTitle = document.getElementById('zoneDetailTitle');
  const zoneMode = document.getElementById('zoneDetailMode');
  const zoneDesc = document.getElementById('zoneDetailDesc');
  const zoneResponse = document.getElementById('zoneDetailResponse');
  const mapHubLabel = document.getElementById('mapHubLabel');
  const mapHubCoords = document.getElementById('mapHubCoords');
  const mapHubSummary = document.getElementById('mapHubSummary');
  const mapPrefillCityBtn = document.getElementById('mapPrefillCityBtn');

  let activeHub = null;
  let activeZoneKey = 'nationwide';
  let activeSelectionMode = 'zone';

  function applyCoverageSelection(selection, mode = activeSelectionMode) {
    const { zoneKey, zone, activeProvinces, selectedHub } = selection;
    activeHub = selectedHub;
    activeZoneKey = zoneKey;
    activeSelectionMode = mode;

    zoneButtons.forEach((b) => {
      const active = b.getAttribute('data-zone-btn') === zoneKey;
      b.setAttribute('aria-pressed', String(active));
      b.className = active
        ? 'text-left p-4 rounded-xl border border-amber-500/80 bg-slate-800/90 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400'
        : 'text-left p-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400';
      const kicker = b.querySelector('div:first-child');
      if (kicker) {
        kicker.className = active
          ? 'text-xs font-medium text-amber-400'
          : 'text-xs font-medium text-slate-400';
      }
    });

    mapProvinces.forEach((prov) => {
      const pid = prov.getAttribute('data-map-province');
      const isHighlighted = activeProvinces.includes(pid);
      if (zoneKey === 'nationwide') {
        prov.setAttribute('data-selected', 'false');
        prov.setAttribute('fill', pid === 'kpk' ? '#362614' : '#25211B');
        prov.setAttribute('stroke', pid === 'kpk' ? '#F59E0B' : '#D97706');
        prov.setAttribute('stroke-width', pid === 'kpk' ? '1.6' : '1.25');
      } else if (isHighlighted) {
        prov.setAttribute('data-selected', 'true');
        prov.setAttribute('fill', '#3B2814');
        prov.setAttribute('stroke', '#F59E0B');
        prov.setAttribute('stroke-width', '1.6');
      } else {
        prov.setAttribute('data-selected', 'false');
        prov.setAttribute('fill', '#111827');
        prov.setAttribute('stroke', '#334155');
        prov.setAttribute('stroke-width', '1');
      }
    });

    mapLinks.forEach((line) => {
      const linkHub = line.getAttribute('data-hub-link');
      const isSelectedLink = selectedHub && linkHub === selectedHub.id;
      if (zoneKey === 'nationwide') {
        line.setAttribute('opacity', '0.78');
        line.setAttribute('stroke-width', '1.2');
      } else if (isSelectedLink) {
        line.setAttribute('opacity', '0.95');
        line.setAttribute('stroke-width', '1.6');
      } else {
        line.setAttribute('opacity', '0.2');
        line.setAttribute('stroke-width', '0.9');
      }
    });

    mapHubs.forEach((hubEl) => {
      const hid = hubEl.getAttribute('data-map-hub');
      const isSelected = selectedHub && hid === selectedHub.id;
      const ring = hubEl.querySelector('.hub-ring');
      const dot = hubEl.querySelector('.hub-dot');
      if (ring) {
        if (isSelected || hid === 'karak') {
          ring.setAttribute('opacity', '1');
          ring.setAttribute('stroke-width', isSelected ? '2' : '1.4');
        } else if (zoneKey === 'nationwide') {
          ring.setAttribute('opacity', '0.75');
          ring.setAttribute('stroke-width', '1.25');
        } else {
          ring.setAttribute('opacity', '0.35');
          ring.setAttribute('stroke-width', '1.1');
        }
      }
      if (dot && hid !== 'karak') {
        dot.setAttribute('fill', isSelected ? '#F59E0B' : '#F8FAFC');
        dot.setAttribute('r', isSelected ? '4.5' : '3.5');
      }
    });

    if (zoneTitle) zoneTitle.textContent = zone.title;
    if (zoneMode) zoneMode.textContent = zone.mode;
    if (zoneDesc) zoneDesc.textContent = zone.desc;
    if (zoneResponse) zoneResponse.textContent = zone.response;

    if (selectedHub) {
      if (mapHubLabel) {
        mapHubLabel.textContent = `${selectedHub.label} · ${selectedHub.provinceName}`;
      }
      if (mapHubCoords) mapHubCoords.textContent = selectedHub.coords;
      if (mapHubSummary) mapHubSummary.textContent = selectedHub.summary;
      if (mapPrefillCityBtn) {
        mapPrefillCityBtn.textContent = `Inquire for ${selectedHub.name}`;
      }
    }
  }

  zoneButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-zone-btn') || 'nationwide';
      const selection = getCoverageSelection({ zoneKey: key });
      applyCoverageSelection(selection, 'zone');
      if (selection.selectedHub) {
        startHubPingCycle({ initialHubId: selection.selectedHub.id });
      }
    });
  });

  const pakistanMapCard = document.getElementById('pakistanMapCard');
  const pakistanCoverageMap = document.getElementById('pakistanCoverageMap');
  const pakistanMapViewport = document.getElementById('pakistanMapViewport');
  const mapZoomInBtn = document.getElementById('mapZoomInBtn');
  const mapZoomOutBtn = document.getElementById('mapZoomOutBtn');
  const mapZoomResetBtn = document.getElementById('mapZoomResetBtn');
  const mapHomeBtn = document.getElementById('mapHomeBtn');
  const mapShareBtn = document.getElementById('mapShareBtn');
  const mapShareIcon = document.getElementById('mapShareIcon');
  const mapShareCheckIcon = document.getElementById('mapShareCheckIcon');
  const mapShareToast = document.getElementById('mapShareToast');
  const mapZoomLevelEl = document.getElementById('mapZoomLevel');
  const mapInteractionHint = document.getElementById('mapInteractionHint');
  const mapFullscreenBtn = document.getElementById('mapFullscreenBtn');
  const mapFullscreenLabel = document.getElementById('mapFullscreenLabel');
  const mapFsEnterIcon = document.getElementById('mapFsEnterIcon');
  const mapFsExitIcon = document.getElementById('mapFsExitIcon');
  const mapProvinceTooltip = document.getElementById('mapProvinceTooltip');
  const mapTooltipTitle = document.getElementById('mapTooltipTitle');
  const mapTooltipTag = document.getElementById('mapTooltipTag');
  const mapTooltipServices = [
    document.getElementById('mapTooltipService0'),
    document.getElementById('mapTooltipService1'),
    document.getElementById('mapTooltipService2'),
  ];
  const mapHubTooltip = document.getElementById('mapHubTooltip');
  const mapHubTooltipCity = document.getElementById('mapHubTooltipCity');
  const mapHubTooltipTag = document.getElementById('mapHubTooltipTag');
  const mapHubTooltipFocus = document.getElementById('mapHubTooltipFocus');

  let activePingHubId = MAP_HUB_PING_ORDER[0] || 'karak';
  let pingIntervalId = null;

  function setActivePingHub(hubId, { restart = true } = {}) {
    if (!hubId) return;
    activePingHubId = hubId;
    if (pakistanCoverageMap) {
      pakistanCoverageMap.setAttribute('data-active-ping-hub', hubId);
    }

    mapHubs.forEach((hubEl) => {
      const hid = hubEl.getAttribute('data-map-hub');
      const isActive = hid === hubId;
      if (isActive && restart) {
        hubEl.setAttribute('data-ping-active', 'false');
        void hubEl.getBoundingClientRect();
      }
      hubEl.setAttribute('data-ping-active', String(isActive));
    });

    mapLinks.forEach((line) => {
      const linkHub = line.getAttribute('data-hub-link');
      line.setAttribute('data-ping-link', String(linkHub === hubId));
    });
  }

  function stopHubPingCycle() {
    if (pingIntervalId !== null) {
      clearInterval(pingIntervalId);
      pingIntervalId = null;
    }
  }

  function startHubPingCycle({ initialHubId } = {}) {
    stopHubPingCycle();
    const targetInitial = initialHubId || activePingHubId || MAP_HUB_PING_ORDER[0];
    setActivePingHub(targetInitial, { restart: true });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || document.hidden) {
      return;
    }

    pingIntervalId = window.setInterval(() => {
      const nextHubId = getNextPingHubId(activePingHubId, MAP_HUB_PING_ORDER);
      if (nextHubId) {
        setActivePingHub(nextHubId, { restart: true });
      }
    }, 1150);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopHubPingCycle();
    } else {
      startHubPingCycle({ initialHubId: activePingHubId });
    }
  });

  let currentViewBox = { ...MAP_BASE_VIEWBOX, zoom: 1 };
  let targetViewBox = { ...MAP_BASE_VIEWBOX, zoom: 1 };
  let zoomAnimFrameId = null;
  let suppressNextMapClick = false;

  let isMapFullscreen = false;

  function syncZoomControlsUi() {
    const zoom = targetViewBox.zoom;
    const isMin = zoom <= MAP_ZOOM_LEVELS[0] + 0.01;
    const isMax = zoom >= MAP_ZOOM_LEVELS[MAP_ZOOM_LEVELS.length - 1] - 0.01;

    if (mapZoomLevelEl) {
      mapZoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    }
    if (mapZoomOutBtn) mapZoomOutBtn.disabled = isMin;
    if (mapZoomResetBtn) mapZoomResetBtn.disabled = isMin;
    if (mapZoomInBtn) mapZoomInBtn.disabled = isMax;

    if (pakistanMapViewport) {
      pakistanMapViewport.classList.toggle('cursor-grab', !isMin);
      pakistanMapViewport.classList.toggle('touch-none', !isMin);
    }
    if (mapInteractionHint) {
      const baseHint = isMin
        ? 'Click province/hub · + to inspect closely'
        : 'Drag to pan · Click Reset for full view';
      mapInteractionHint.textContent = isMapFullscreen ? `${baseHint} · Esc to exit` : baseHint;
    }
  }

  function applyViewBoxImmediate(vb) {
    currentViewBox = { ...vb };
    if (pakistanCoverageMap) {
      pakistanCoverageMap.setAttribute('viewBox', formatViewBoxAttr(currentViewBox));
    }
  }

  function animateToViewBox(nextVb) {
    targetViewBox = { ...nextVb };
    syncZoomControlsUi();

    if (zoomAnimFrameId !== null) {
      cancelAnimationFrame(zoomAnimFrameId);
      zoomAnimFrameId = null;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      applyViewBoxImmediate(targetViewBox);
      return;
    }

    const startVb = { ...currentViewBox };
    const startTime = performance.now();
    const duration = 240;

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      applyViewBoxImmediate({
        x: startVb.x + (targetViewBox.x - startVb.x) * eased,
        y: startVb.y + (targetViewBox.y - startVb.y) * eased,
        width: startVb.width + (targetViewBox.width - startVb.width) * eased,
        height: startVb.height + (targetViewBox.height - startVb.height) * eased,
        zoom: startVb.zoom + (targetViewBox.zoom - startVb.zoom) * eased,
      });

      if (t < 1) {
        zoomAnimFrameId = requestAnimationFrame(step);
      } else {
        applyViewBoxImmediate(targetViewBox);
        zoomAnimFrameId = null;
      }
    };

    zoomAnimFrameId = requestAnimationFrame(step);
  }

  function stepMapZoom(direction) {
    const nextZoom = getNextZoomLevel(targetViewBox.zoom, direction);
    const focusPoint =
      direction === 'in' && targetViewBox.zoom <= 1.01 && activeHub
        ? { x: activeHub.x, y: activeHub.y }
        : undefined;
    const nextVb = computeMapZoomViewBox({
      currentViewBox: targetViewBox,
      nextZoom,
      focusPoint,
    });
    animateToViewBox(nextVb);
  }

  function resetMapZoom() {
    animateToViewBox({ ...MAP_BASE_VIEWBOX, zoom: 1 });
  }

  function centerMapHome() {
    hideProvinceTooltip();
    hideHubTooltip();
    animateToViewBox(getMapHomeViewBox());
  }

  if (mapZoomInBtn) {
    mapZoomInBtn.addEventListener('click', () => stepMapZoom('in'));
  }
  if (mapZoomOutBtn) {
    mapZoomOutBtn.addEventListener('click', () => stepMapZoom('out'));
  }
  if (mapZoomResetBtn) {
    mapZoomResetBtn.addEventListener('click', () => resetMapZoom());
  }
  if (mapHomeBtn) {
    mapHomeBtn.addEventListener('click', () => centerMapHome());
  }

  let shareToastTimerId = null;
  if (mapShareBtn) {
    mapShareBtn.addEventListener('click', async () => {
      const shareUrl = buildMapShareUrl({
        origin: window.location.origin,
        pathname: window.location.pathname,
        search: window.location.search,
        zoneKey: activeZoneKey,
        hubId: activeHub ? activeHub.id : 'karak',
        selectionMode: activeSelectionMode,
        viewBox: targetViewBox,
      });

      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const tempTextarea = document.createElement('textarea');
          tempTextarea.value = shareUrl;
          tempTextarea.setAttribute('readonly', '');
          tempTextarea.style.position = 'fixed';
          tempTextarea.style.left = '-9999px';
          document.body.appendChild(tempTextarea);
          tempTextarea.select();
          copied = document.execCommand('copy');
          document.body.removeChild(tempTextarea);
        } catch {
          copied = false;
        }
      }

      mapShareBtn.setAttribute('data-copied', String(copied));
      mapShareBtn.setAttribute('data-share-url', shareUrl);
      if (mapShareIcon && mapShareCheckIcon) {
        mapShareIcon.classList.toggle('hidden', copied);
        mapShareCheckIcon.classList.toggle('hidden', !copied);
      }
      if (mapShareToast) {
        const hubLabel = activeHub ? activeHub.label : 'Pakistan';
        mapShareToast.textContent = copied
          ? `Link copied · ${hubLabel}`
          : `Ready to share · ${hubLabel}`;
        mapShareToast.classList.remove('hidden');
      }

      if (shareToastTimerId !== null) {
        window.clearTimeout(shareToastTimerId);
      }
      shareToastTimerId = window.setTimeout(() => {
        mapShareBtn.setAttribute('data-copied', 'false');
        if (mapShareIcon && mapShareCheckIcon) {
          mapShareIcon.classList.remove('hidden');
          mapShareCheckIcon.classList.add('hidden');
        }
        if (mapShareToast) {
          mapShareToast.classList.add('hidden');
        }
        shareToastTimerId = null;
      }, 2200);
    });
  }

  if (pakistanMapViewport && pakistanCoverageMap) {
    let dragState = null;

    pakistanMapViewport.addEventListener('pointerdown', (e) => {
      if (targetViewBox.zoom <= 1.01 || e.button !== 0) return;
      const rect = pakistanCoverageMap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      dragState = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startVb: { ...targetViewBox },
        rectWidth: rect.width,
        rectHeight: rect.height,
        moved: false,
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dxPx = e.clientX - dragState.startClientX;
      const dyPx = e.clientY - dragState.startClientY;

      if (!dragState.moved && Math.hypot(dxPx, dyPx) < 5) {
        return;
      }

      if (!dragState.moved) {
        dragState.moved = true;
        hideProvinceTooltip();
        hideHubTooltip();
        pakistanMapViewport.classList.add('cursor-grabbing');
        if (zoomAnimFrameId !== null) {
          cancelAnimationFrame(zoomAnimFrameId);
          zoomAnimFrameId = null;
        }
      }

      const deltaSvgX = -(dxPx / dragState.rectWidth) * dragState.startVb.width;
      const deltaSvgY = -(dyPx / dragState.rectHeight) * dragState.startVb.height;
      const panned = panMapViewBox({
        currentViewBox: dragState.startVb,
        deltaX: deltaSvgX,
        deltaY: deltaSvgY,
      });
      targetViewBox = { ...panned };
      applyViewBoxImmediate(panned);
    });

    const endDrag = (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      if (dragState.moved) {
        suppressNextMapClick = true;
        setTimeout(() => {
          suppressNextMapClick = false;
        }, 80);
      }
      pakistanMapViewport.classList.remove('cursor-grabbing');
      dragState = null;
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  const bindInteractiveSvg = (elements, handler) => {
    elements.forEach((el) => {
      el.addEventListener('click', () => {
        if (suppressNextMapClick) return;
        handler(el);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler(el);
        }
      });
    });
  };

  function setMapFullscreen(nextState, { restoreFocus = false } = {}) {
    const active = Boolean(nextState);
    isMapFullscreen = active;
    const meta = getMapFullscreenMeta(active);

    if (pakistanMapCard) {
      pakistanMapCard.setAttribute('data-fullscreen', String(active));
      pakistanMapCard.className = active
        ? 'fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex flex-col justify-between'
        : 'lg:col-span-6 bg-slate-900/95 border border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between';
    }
    if (pakistanMapViewport) {
      pakistanMapViewport.className = active
        ? 'relative my-3 sm:my-4 flex-1 min-h-0 rounded-lg bg-slate-950/50 border border-slate-800/90 overflow-hidden flex items-center justify-center'
        : 'relative my-3 rounded-lg bg-slate-950/35 border border-slate-800/80 overflow-hidden flex items-center justify-center';
    }
    if (pakistanCoverageMap) {
      pakistanCoverageMap.setAttribute(
        'class',
        active ? 'w-full h-full max-w-full max-h-full select-none' : 'w-full max-w-[490px] h-auto select-none'
      );
    }
    if (mapFullscreenBtn) {
      mapFullscreenBtn.setAttribute('aria-pressed', String(meta.isFullscreen));
      mapFullscreenBtn.setAttribute('aria-label', meta.ariaLabel);
      mapFullscreenBtn.setAttribute('title', meta.buttonLabel);
      mapFullscreenBtn.classList.toggle('bg-amber-600/20', active);
      mapFullscreenBtn.classList.toggle('text-amber-300', active);
      mapFullscreenBtn.classList.toggle('text-slate-200', !active);
    }
    if (mapFullscreenLabel) {
      mapFullscreenLabel.textContent = meta.buttonLabel;
    }
    if (mapFsEnterIcon && mapFsExitIcon) {
      mapFsEnterIcon.classList.toggle('hidden', active);
      mapFsExitIcon.classList.toggle('hidden', !active);
    }

    document.body.classList.toggle('overflow-hidden', active);
    hideProvinceTooltip();
    hideHubTooltip();
    syncZoomControlsUi();

    if (!active && restoreFocus && mapFullscreenBtn) {
      mapFullscreenBtn.focus();
    }
  }

  if (mapFullscreenBtn) {
    mapFullscreenBtn.addEventListener('click', () => {
      setMapFullscreen(!isMapFullscreen);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMapFullscreen) {
      setMapFullscreen(false, { restoreFocus: true });
    }
  });

  let hoveredProvinceId = null;
  let hoveredHubId = null;

  function clientToSvgPoint(clientX, clientY) {
    if (!pakistanCoverageMap || typeof clientX !== 'number' || typeof clientY !== 'number') {
      return null;
    }
    const ctm = typeof pakistanCoverageMap.getScreenCTM === 'function'
      ? pakistanCoverageMap.getScreenCTM()
      : null;
    if (ctm && typeof DOMPoint !== 'undefined') {
      const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
      return { x: pt.x, y: pt.y };
    }
    const rect = pakistanCoverageMap.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: currentViewBox.x + ((clientX - rect.left) / rect.width) * currentViewBox.width,
      y: currentViewBox.y + ((clientY - rect.top) / rect.height) * currentViewBox.height,
    };
  }

  function showHubTooltip(hubId) {
    if (!mapHubTooltip || !hubId) return;
    const layout = computeHubTooltipLayout({
      hubId,
      viewBox: currentViewBox,
    });
    if (!layout) return;

    hideProvinceTooltip();
    hoveredHubId = hubId;
    if (mapHubTooltipCity) mapHubTooltipCity.textContent = layout.cityLabel;
    if (mapHubTooltipTag) mapHubTooltipTag.textContent = layout.focusTag;
    if (mapHubTooltipFocus) mapHubTooltipFocus.textContent = layout.serviceFocus;

    mapHubTooltip.setAttribute(
      'transform',
      `translate(${layout.boxX}, ${layout.boxY}) scale(${layout.scale})`
    );
    mapHubTooltip.setAttribute('data-hub', hubId);
    mapHubTooltip.setAttribute('opacity', '1');
    mapHubTooltip.setAttribute('aria-hidden', 'false');
  }

  function hideHubTooltip() {
    hoveredHubId = null;
    if (!mapHubTooltip) return;
    mapHubTooltip.setAttribute('opacity', '0');
    mapHubTooltip.setAttribute('aria-hidden', 'true');
  }

  function showProvinceTooltip(provinceId, pointerSvgPoint) {
    if (!mapProvinceTooltip || !provinceId) return;
    const layout = computeProvinceTooltipLayout({
      provinceId,
      viewBox: currentViewBox,
      pointerSvgPoint,
    });
    if (!layout) return;

    hideHubTooltip();
    hoveredProvinceId = provinceId;
    if (mapTooltipTitle) mapTooltipTitle.textContent = layout.name;
    if (mapTooltipTag) mapTooltipTag.textContent = layout.tag;
    layout.services.forEach((svc, idx) => {
      if (mapTooltipServices[idx]) {
        mapTooltipServices[idx].textContent = svc;
      }
    });

    mapProvinceTooltip.setAttribute(
      'transform',
      `translate(${layout.boxX}, ${layout.boxY}) scale(${layout.scale})`
    );
    mapProvinceTooltip.setAttribute('data-province', provinceId);
    mapProvinceTooltip.setAttribute('opacity', '1');
    mapProvinceTooltip.setAttribute('aria-hidden', 'false');
  }

  function hideProvinceTooltip() {
    hoveredProvinceId = null;
    if (!mapProvinceTooltip) return;
    mapProvinceTooltip.setAttribute('opacity', '0');
    mapProvinceTooltip.setAttribute('aria-hidden', 'true');
  }

  mapProvinces.forEach((prov) => {
    const pid = prov.getAttribute('data-map-province');
    prov.addEventListener('pointerenter', (e) => {
      if (hoveredHubId) return;
      showProvinceTooltip(pid, clientToSvgPoint(e.clientX, e.clientY));
    });
    prov.addEventListener('pointermove', (e) => {
      if (hoveredHubId) return;
      showProvinceTooltip(pid, clientToSvgPoint(e.clientX, e.clientY));
    });
    prov.addEventListener('pointerleave', () => {
      if (hoveredProvinceId === pid) {
        hideProvinceTooltip();
      }
    });
    prov.addEventListener('focus', () => {
      showProvinceTooltip(pid);
    });
    prov.addEventListener('blur', () => {
      if (hoveredProvinceId === pid) {
        hideProvinceTooltip();
      }
    });
  });

  mapHubs.forEach((hubEl) => {
    const hid = hubEl.getAttribute('data-map-hub');
    hubEl.addEventListener('pointerenter', () => {
      showHubTooltip(hid);
    });
    hubEl.addEventListener('pointerleave', () => {
      if (hoveredHubId === hid) {
        hideHubTooltip();
      }
    });
    hubEl.addEventListener('focus', () => {
      showHubTooltip(hid);
    });
    hubEl.addEventListener('blur', () => {
      if (hoveredHubId === hid) {
        hideHubTooltip();
      }
    });
  });

  if (pakistanCoverageMap) {
    pakistanCoverageMap.addEventListener('pointerleave', () => {
      hideProvinceTooltip();
      hideHubTooltip();
    });
  }

  bindInteractiveSvg(mapProvinces, (prov) => {
    const pid = prov.getAttribute('data-map-province');
    const selection = getCoverageSelection({ provinceId: pid });
    applyCoverageSelection(selection, 'province');
    if (selection.selectedHub) {
      startHubPingCycle({ initialHubId: selection.selectedHub.id });
    }
  });

  bindInteractiveSvg(mapHubs, (hubEl) => {
    const hid = hubEl.getAttribute('data-map-hub');
    const selection = getCoverageSelection({ hubId: hid });
    applyCoverageSelection(selection, 'hub');
    if (selection.selectedHub) {
      startHubPingCycle({ initialHubId: selection.selectedHub.id });
    }
  });

  if (mapPrefillCityBtn) {
    mapPrefillCityBtn.addEventListener('click', () => {
      if (isMapFullscreen) {
        setMapFullscreen(false);
      }
      if (activeHub && projectLocationInput) {
        projectLocationInput.value = `${activeHub.name}, ${activeHub.provinceName}`;
        clearFieldError('projectLocation', projectLocationInput);
        updateInquirySummary();
      }
      const quoteSection = document.getElementById('quote-form');
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  const sharedMapState = parseMapShareParams(window.location.search);
  if (sharedMapState.hasMapParams) {
    if (sharedMapState.selection) {
      applyCoverageSelection(sharedMapState.selection, sharedMapState.selectionMode);
    }
    if (sharedMapState.viewBox) {
      targetViewBox = { ...sharedMapState.viewBox };
      applyViewBoxImmediate(sharedMapState.viewBox);
    }
  }

  syncZoomControlsUi();
  startHubPingCycle({
    initialHubId: sharedMapState.selection?.selectedHub?.id || 'karak',
  });

  // 6. Validated Consultation & Quote Desk Form
  const inquiryForm = document.getElementById('inquiryForm');
  const clientNameInput = document.getElementById('clientName');
  const clientPhoneInput = document.getElementById('clientPhone');
  const projectLocationInput = document.getElementById('projectLocation');
  const summaryPreviewBox = document.getElementById('summaryPreviewBox');
  const directWhatsAppSubmitLink = document.getElementById('directWhatsAppSubmitLink');
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const copyBtnLabel = document.getElementById('copyBtnLabel');
  const statusFeedback = document.getElementById('statusFeedback');
  const statusFeedbackText = document.getElementById('statusFeedbackText');

  const errorEls = {
    clientName: document.getElementById('clientNameError'),
    clientPhone: document.getElementById('clientPhoneError'),
    projectLocation: document.getElementById('projectLocationError'),
  };

  function getFormFields() {
    return {
      clientName: clientNameInput ? clientNameInput.value : '',
      clientPhone: clientPhoneInput ? clientPhoneInput.value : '',
      serviceSelect: serviceSelect ? serviceSelect.value : 'Architectural Drawings',
      projectLocation: projectLocationInput ? projectLocationInput.value : '',
      projectCategory: projectCategoryInput ? projectCategoryInput.value : 'Residential House',
      projectAreaNote: projectAreaNoteInput ? projectAreaNoteInput.value : '',
      projectNotes: projectNotesInput ? projectNotesInput.value : '',
    };
  }

  function clearFieldError(fieldKey, inputEl) {
    const errEl = errorEls[fieldKey];
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
    if (inputEl) {
      inputEl.removeAttribute('aria-invalid');
      inputEl.classList.remove('border-red-600', 'focus:border-red-600');
      inputEl.classList.add('border-slate-300', 'focus:border-amber-700');
    }
  }

  function showValidationErrors(errors) {
    const map = [
      ['clientName', clientNameInput],
      ['clientPhone', clientPhoneInput],
      ['projectLocation', projectLocationInput],
    ];
    let firstInvalid = null;

    map.forEach(([key, inputEl]) => {
      const msg = errors[key];
      const errEl = errorEls[key];
      if (msg) {
        if (!firstInvalid && inputEl) firstInvalid = inputEl;
        if (errEl) {
          errEl.textContent = msg;
          errEl.classList.remove('hidden');
        }
        if (inputEl) {
          inputEl.setAttribute('aria-invalid', 'true');
          inputEl.classList.remove('border-slate-300', 'focus:border-amber-700');
          inputEl.classList.add('border-red-600', 'focus:border-red-600');
        }
      } else {
        clearFieldError(key, inputEl);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
    }
  }

  function updateInquirySummary() {
    const brief = buildInquiryBrief(getFormFields());
    if (summaryPreviewBox) {
      summaryPreviewBox.textContent = brief;
    }
    if (directWhatsAppSubmitLink) {
      directWhatsAppSubmitLink.href = buildWhatsAppUrl(brief);
    }
  }

  if (inquiryForm) {
    const watched = [
      [clientNameInput, 'clientName'],
      [clientPhoneInput, 'clientPhone'],
      [projectLocationInput, 'projectLocation'],
      [serviceSelect, null],
      [projectCategoryInput, null],
      [projectAreaNoteInput, null],
      [projectNotesInput, null],
    ];

    watched.forEach(([el, key]) => {
      if (!el) return;
      const onChange = () => {
        if (key) clearFieldError(key, el);
        updateInquirySummary();
      };
      el.addEventListener('input', onChange);
      el.addEventListener('change', onChange);
    });

    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const fields = getFormFields();
      const validation = validateInquiryForm(fields);

      if (!validation.valid) {
        showValidationErrors(validation.errors);
        if (statusFeedback) statusFeedback.classList.add('hidden');
        return;
      }

      showValidationErrors({});
      updateInquirySummary();
      if (statusFeedback && statusFeedbackText) {
        statusFeedbackText.textContent = `Consultation brief prepared for ${fields.clientName.trim()}. Copy the summary or launch WhatsApp to send directly to 0340 9301260.`;
        statusFeedback.classList.remove('hidden');
      }
    });
  }

  if (copySummaryBtn && summaryPreviewBox) {
    copySummaryBtn.addEventListener('click', async () => {
      const textToCopy = summaryPreviewBox.textContent || buildInquiryBrief(getFormFields());
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(textToCopy);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const tempTextarea = document.createElement('textarea');
          tempTextarea.value = textToCopy;
          tempTextarea.setAttribute('readonly', '');
          tempTextarea.style.position = 'fixed';
          tempTextarea.style.left = '-9999px';
          document.body.appendChild(tempTextarea);
          tempTextarea.select();
          copied = document.execCommand('copy');
          document.body.removeChild(tempTextarea);
        } catch {
          copied = false;
        }
      }

      if (copyBtnLabel) {
        copyBtnLabel.textContent = copied ? 'Brief Copied' : 'Ready to Copy';
        setTimeout(() => {
          copyBtnLabel.textContent = 'Copy Brief';
        }, 2200);
      }

      if (statusFeedback && statusFeedbackText) {
        statusFeedbackText.textContent = copied
          ? 'Consultation brief copied to clipboard. Paste it into WhatsApp or SMS to 0340 9301260.'
          : 'Brief is highlighted in the panel—select and copy or open WhatsApp directly.';
        statusFeedback.classList.remove('hidden');
      }
    });
  }

  // 7. Multi-Turn Engineering Desk Assistant (Server-Side Gemini Proxy)
  const chatLauncherBtn = document.getElementById('chatLauncherBtn');
  const heroOpenChatBtn = document.getElementById('heroOpenChatBtn');
  const chatDrawer = document.getElementById('engineeringChatDrawer');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatResetBtn = document.getElementById('chatResetBtn');
  const chatModeBtns = document.querySelectorAll('[data-chat-mode]');
  const chatMessagesEl = document.getElementById('chatMessages');
  const chatQuickPromptsEl = document.getElementById('chatQuickPrompts');
  const chatQuickPromptListEl = document.getElementById('chatQuickPromptList');
  const chatTransferBar = document.getElementById('chatTransferBar');
  const chatTransferToQuoteBtn = document.getElementById('chatTransferToQuoteBtn');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatSendBtn = document.getElementById('chatSendBtn');

  const INITIAL_WELCOME_TEXT =
    'Assalam-o-Alaikum. I am the Engineering Desk Assistant for **Civil Engineering Services** (led by Muhammad Salih Khattak). Ask about architectural or structural drawings, 225 vs 272.25 sq.ft. Marla conversions, BOQ & Bar Bending Schedules, IPC billing, or nationwide project mobilization across Pakistan.';

  let chatState = {
    isOpen: false,
    mode: 'desk',
    isStreaming: false,
    messages: [{ role: 'model', text: INITIAL_WELCOME_TEXT }],
    lastFailedPrompt: null,
  };

  function appendFormattedInlineText(parent, text) {
    const segments = parseInlineBoldSegments(text);
    segments.forEach((seg) => {
      if (seg.bold) {
        const strong = document.createElement('strong');
        strong.className = 'font-semibold text-ink';
        strong.textContent = seg.text;
        parent.appendChild(strong);
      } else {
        parent.appendChild(document.createTextNode(seg.text));
      }
    });
  }

  function renderSafeModelContent(container, text) {
    container.textContent = '';
    const blocks = parseChatMarkdownBlocks(text);
    if (blocks.length === 0) {
      const p = document.createElement('p');
      p.textContent = text;
      container.appendChild(p);
      return;
    }

    blocks.forEach((block, idx) => {
      if (block.type === 'heading') {
        const h = document.createElement('div');
        h.className = idx > 0 ? 'font-display font-semibold text-ink text-xs uppercase tracking-wider mt-3 mb-1' : 'font-display font-semibold text-ink text-xs uppercase tracking-wider mb-1';
        h.textContent = block.text;
        container.appendChild(h);
      } else if (block.type === 'list') {
        const ul = document.createElement('ul');
        ul.className = idx > 0 ? 'list-disc pl-4 space-y-1 mt-1.5' : 'list-disc pl-4 space-y-1';
        block.items.forEach((item) => {
          const li = document.createElement('li');
          appendFormattedInlineText(li, item);
          ul.appendChild(li);
        });
        container.appendChild(ul);
      } else {
        const p = document.createElement('p');
        p.className = idx > 0 ? 'mt-2' : '';
        appendFormattedInlineText(p, block.text);
        container.appendChild(p);
      }
    });
  }

  function scrollChatToBottom() {
    if (chatMessagesEl) {
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }
  }

  function createMessageNode(msg) {
    const wrapper = document.createElement('div');

    if (msg.role === 'user') {
      wrapper.className = 'flex justify-end';
      const bubble = document.createElement('div');
      bubble.className =
        'max-w-[86%] rounded-xl rounded-br-sm bg-ink text-white px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap';
      bubble.textContent = msg.text;
      wrapper.appendChild(bubble);
      return wrapper;
    }

    wrapper.className = 'flex flex-col items-start';
    const label = document.createElement('div');
    label.className = 'text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-1 px-0.5';
    label.textContent = 'Engineering Desk';

    const bubble = document.createElement('div');
    if (msg.isError) {
      bubble.className =
        'max-w-[94%] rounded-xl rounded-bl-sm bg-red-50 text-red-900 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed space-y-2';
      const errP = document.createElement('p');
      errP.textContent = msg.text;
      bubble.appendChild(errP);

      if (chatState.lastFailedPrompt) {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className =
          'inline-flex items-center px-2.5 py-1 rounded-md bg-white border border-red-300 text-xs font-semibold text-red-900 hover:bg-red-100 transition-colors cursor-pointer';
        retryBtn.textContent = 'Retry Last Question';
        retryBtn.addEventListener('click', () => {
          const promptToRetry = chatState.lastFailedPrompt;
          if (!promptToRetry || chatState.isStreaming) return;
          // Remove trailing error message and duplicate user message before resending cleanly
          chatState.messages = chatState.messages.filter((m) => !m.isError);
          if (
            chatState.messages.length > 0 &&
            chatState.messages[chatState.messages.length - 1].role === 'user' &&
            chatState.messages[chatState.messages.length - 1].text === promptToRetry
          ) {
            chatState.messages.pop();
          }
          chatState.lastFailedPrompt = null;
          sendChatMessage(promptToRetry);
        });
        bubble.appendChild(retryBtn);
      }
    } else {
      bubble.className =
        'max-w-[94%] rounded-xl rounded-bl-sm bg-white text-slate-700 border border-slate-200 border-l-2 border-l-amber-700 px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs';
      if (msg.pending && !msg.text) {
        const loading = document.createElement('span');
        loading.className = 'text-slate-500 font-mono text-xs';
        loading.textContent = 'Reviewing engineering scope...';
        bubble.appendChild(loading);
      } else {
        renderSafeModelContent(bubble, msg.text);
      }
    }

    wrapper.appendChild(label);
    wrapper.appendChild(bubble);
    return wrapper;
  }

  function renderChatThread() {
    if (!chatMessagesEl) return;
    chatMessagesEl.textContent = '';
    chatState.messages.forEach((msg) => {
      chatMessagesEl.appendChild(createMessageNode(msg));
    });

    const hasUserTurns = chatState.messages.some((m) => m.role === 'user');
    if (chatQuickPromptsEl) {
      chatQuickPromptsEl.classList.toggle('hidden', hasUserTurns);
    }
    if (chatTransferBar) {
      chatTransferBar.classList.toggle('hidden', !hasUserTurns);
    }
    if (chatSendBtn) {
      chatSendBtn.disabled = chatState.isStreaming;
      chatSendBtn.textContent = chatState.isStreaming ? 'Sending...' : 'Send';
    }
    scrollChatToBottom();
  }

  function renderQuickPrompts() {
    if (!chatQuickPromptListEl) return;
    chatQuickPromptListEl.textContent = '';
    QUICK_CHAT_PROMPTS.forEach((promptText) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'text-left px-3 py-2 rounded-lg bg-white hover:bg-amber-50/70 border border-slate-200 hover:border-amber-700/60 text-xs text-slate-700 hover:text-ink transition-colors cursor-pointer';
      btn.textContent = promptText;
      btn.addEventListener('click', () => {
        if (!chatState.isStreaming) {
          sendChatMessage(promptText);
        }
      });
      chatQuickPromptListEl.appendChild(btn);
    });
  }

  function setChatDrawerOpen(open) {
    chatState.isOpen = open;
    if (chatDrawer) {
      chatDrawer.classList.toggle('hidden', !open);
    }
    if (chatLauncherBtn) {
      chatLauncherBtn.setAttribute('aria-expanded', String(open));
      chatLauncherBtn.classList.toggle('hidden', open);
    }
    if (open) {
      scrollChatToBottom();
      if (chatInput) {
        setTimeout(() => chatInput.focus(), 60);
      }
    }
  }

  async function sendChatMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || chatState.isStreaming) return;

    // Clear previous error banner if present
    chatState.messages = chatState.messages.filter((m) => !m.isError);
    chatState.lastFailedPrompt = null;
    chatState.messages.push({ role: 'user', text });

    const payloadMessages = chatState.messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const assistantMsg = { role: 'model', text: '', pending: true };
    chatState.messages.push(assistantMsg);
    chatState.isStreaming = true;
    if (chatInput) {
      chatInput.value = '';
      chatInput.style.height = 'auto';
    }
    renderChatThread();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: chatState.mode,
          messages: payloadMessages,
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let errorMessage =
          response.status === 404 || response.status === 405
            ? 'Live AI chat is unavailable on static hosting. Message Muhammad Salih Khattak directly on WhatsApp (0340 9301260) or use the Quote Form below.'
            : 'Unable to reach the Engineering Desk Assistant right now.';
        if (contentType.includes('application/json')) {
          const errData = await response.json().catch(() => null);
          if (errData && errData.error) errorMessage = errData.error;
        }
        throw new Error(errorMessage);
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const line = evt.trim();
            if (!line.startsWith('data:')) continue;
            const jsonText = line.slice(5).trim();
            if (!jsonText) continue;

            let parsed;
            try {
              parsed = JSON.parse(jsonText);
            } catch {
              continue;
            }

            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (typeof parsed.chunk === 'string') {
              assistantMsg.text += parsed.chunk;
              assistantMsg.pending = false;
              renderChatThread();
            }
          }
        }

        if (!assistantMsg.text.trim()) {
          throw new Error('No response was received. Please try asking again.');
        }
      } else {
        const data = await response.json().catch(() => null);
        if (!data || !data.text) {
          throw new Error(data?.error || 'Unexpected response format from Engineering Desk.');
        }
        assistantMsg.text = data.text;
        assistantMsg.pending = false;
      }
    } catch (err) {
      chatState.messages.pop();
      chatState.lastFailedPrompt = text;
      chatState.messages.push({
        role: 'model',
        isError: true,
        text: err?.message || 'Unable to reach the Engineering Desk Assistant right now.',
      });
    } finally {
      chatState.isStreaming = false;
      renderChatThread();
    }
  }

  if (chatLauncherBtn) {
    chatLauncherBtn.addEventListener('click', () => setChatDrawerOpen(true));
  }
  if (heroOpenChatBtn) {
    heroOpenChatBtn.addEventListener('click', () => setChatDrawerOpen(true));
  }
  if (chatCloseBtn) {
    chatCloseBtn.addEventListener('click', () => setChatDrawerOpen(false));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatState.isOpen) {
      setChatDrawerOpen(false);
    }
  });

  chatModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedMode = btn.getAttribute('data-chat-mode') === 'quick' ? 'quick' : 'desk';
      chatState.mode = selectedMode;
      chatModeBtns.forEach((b) => {
        const active = b.getAttribute('data-chat-mode') === selectedMode;
        b.setAttribute('aria-pressed', String(active));
        b.className = active
          ? 'chat-mode-btn px-2.5 py-0.5 rounded text-[11px] font-semibold bg-amber-600 text-white transition-colors cursor-pointer'
          : 'chat-mode-btn px-2.5 py-0.5 rounded text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer';
      });
    });
  });

  if (chatResetBtn) {
    chatResetBtn.addEventListener('click', () => {
      if (chatState.isStreaming) return;
      chatState.messages = [{ role: 'model', text: INITIAL_WELCOME_TEXT }];
      chatState.lastFailedPrompt = null;
      renderChatThread();
    });
  }

  if (chatTransferToQuoteBtn) {
    chatTransferToQuoteBtn.addEventListener('click', () => {
      const summary = buildQuoteNotesFromChat(chatState.messages);
      if (summary && projectNotesInput) {
        projectNotesInput.value = summary;
        updateInquirySummary();
      }
      setChatDrawerOpen(false);
      const quoteSection = document.getElementById('quote-form');
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  if (chatInput) {
    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = `${Math.min(chatInput.scrollHeight, 112)}px`;
    });
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage(chatInput.value);
      }
    });
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (chatInput) {
        sendChatMessage(chatInput.value);
      }
    });
  }

  // 9. Completed Civil Engineering Projects Gallery & Full-Screen Lightbox
  const projectGalleryFilters = document.getElementById('projectGalleryFilters');
  const projectGalleryGrid = document.getElementById('projectGalleryGrid');
  const activeProjectsCount = document.getElementById('activeProjectsCount');
  const projectLightbox = document.getElementById('projectLightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxZoomBtn = document.getElementById('lightboxZoomBtn');
  const lightboxZoomLabel = document.getElementById('lightboxZoomLabel');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxImgFallback = document.getElementById('lightboxImgFallback');
  const lightboxFallbackTitle = document.getElementById('lightboxFallbackTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxLocationTop = document.getElementById('lightboxLocationTop');
  const lightboxMetaLine = document.getElementById('lightboxMetaLine');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxLocation = document.getElementById('lightboxLocation');
  const lightboxSummary = document.getElementById('lightboxSummary');
  const lightboxCompletionTime = document.getElementById('lightboxCompletionTime');
  const lightboxDeliverables = document.getElementById('lightboxDeliverables');
  const lightboxThumbnails = document.getElementById('lightboxThumbnails');
  const lightboxDownloadPdfBtn = document.getElementById('lightboxDownloadPdfBtn');
  const lightboxDownloadPdfLabel = document.getElementById('lightboxDownloadPdfLabel');
  const lightboxInquireBtn = document.getElementById('lightboxInquireBtn');

  const galleryState = {
    category: 'all',
    lightboxOpen: false,
    activeProjectId: null,
    isZoomed: false,
    lastTriggerEl: null,
    touchStartX: null,
  };

  function getFilteredProjects() {
    return filterCompletedProjects(COMPLETED_PROJECTS_GALLERY, galleryState.category);
  }

  function setLightboxZoom(zoomed) {
    galleryState.isZoomed = Boolean(zoomed);
    if (lightboxImage) {
      lightboxImage.style.transform = galleryState.isZoomed ? 'scale(1.5)' : 'scale(1)';
      lightboxImage.classList.toggle('cursor-zoom-out', galleryState.isZoomed);
      lightboxImage.classList.toggle('cursor-zoom-in', !galleryState.isZoomed);
    }
    if (lightboxZoomBtn) {
      lightboxZoomBtn.setAttribute('aria-pressed', String(galleryState.isZoomed));
      lightboxZoomBtn.setAttribute(
        'aria-label',
        galleryState.isZoomed ? 'Reset project photograph zoom' : 'Zoom project photograph'
      );
    }
    if (lightboxZoomLabel) {
      lightboxZoomLabel.textContent = galleryState.isZoomed ? 'Reset 1x' : 'Zoom 1.5x';
    }
  }

  function renderLightboxContent(direction = 'current') {
    const filtered = getFilteredProjects();
    const nav = getLightboxNavigationState({
      projects: filtered,
      currentId: galleryState.activeProjectId,
      direction,
    });
    if (!nav.project) return;

    const project = nav.project;
    galleryState.activeProjectId = project.id;
    setLightboxZoom(false);

    if (lightboxCounter) lightboxCounter.textContent = nav.counterLabel;
    if (lightboxCategory) lightboxCategory.textContent = project.categoryLabel;
    if (lightboxLocationTop) lightboxLocationTop.textContent = project.location;
    if (lightboxMetaLine) {
      lightboxMetaLine.textContent = `${project.categoryLabel} · ${project.year} · ${project.metric}`;
    }
    if (lightboxTitle) lightboxTitle.textContent = project.title;
    if (lightboxLocation) lightboxLocation.textContent = project.location;
    if (lightboxSummary) lightboxSummary.textContent = project.summary;
    if (lightboxCompletionTime) {
      lightboxCompletionTime.textContent = project.estimatedCompletionTime || 'On Request';
    }
    if (lightboxFallbackTitle) lightboxFallbackTitle.textContent = project.title;

    if (lightboxImage) {
      lightboxImage.classList.remove('hidden');
      if (lightboxImgFallback) {
        lightboxImgFallback.classList.add('hidden');
        lightboxImgFallback.classList.remove('flex');
      }
      lightboxImage.src = project.image;
      lightboxImage.alt = project.alt;
    }

    if (lightboxDeliverables) {
      lightboxDeliverables.innerHTML = project.deliverables
        .map(
          (item, index) => `
          <li class="flex items-start gap-2.5">
            <span class="font-mono text-amber-400 text-xs mt-0.5 tabular-nums">0${index + 1}.</span>
            <span class="leading-snug">${item}</span>
          </li>`
        )
        .join('');
    }

    const disableStep = filtered.length <= 1;
    if (lightboxPrevBtn) {
      lightboxPrevBtn.disabled = disableStep;
      lightboxPrevBtn.classList.toggle('opacity-40', disableStep);
      lightboxPrevBtn.classList.toggle('pointer-events-none', disableStep);
    }
    if (lightboxNextBtn) {
      lightboxNextBtn.disabled = disableStep;
      lightboxNextBtn.classList.toggle('opacity-40', disableStep);
      lightboxNextBtn.classList.toggle('pointer-events-none', disableStep);
    }

    if (lightboxDownloadPdfBtn) {
      lightboxDownloadPdfBtn.setAttribute(
        'aria-label',
        `Download PDF project summary for ${project.title}`
      );
      lightboxDownloadPdfBtn.setAttribute('data-project-id', project.id);
    }
    if (lightboxDownloadPdfLabel) {
      lightboxDownloadPdfLabel.textContent = 'Download Project Summary';
    }

    if (lightboxThumbnails) {
      lightboxThumbnails.innerHTML = filtered
        .map((item) => {
          const isCurrent = item.id === project.id;
          return `
            <button
              type="button"
              data-lightbox-thumb="${item.id}"
              aria-label="View ${item.title}"
              aria-current="${isCurrent ? 'true' : 'false'}"
              class="relative aspect-[4/3] rounded-md overflow-hidden border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                isCurrent
                  ? 'border-amber-400 ring-1 ring-amber-400'
                  : 'border-slate-700 opacity-65 hover:opacity-100 hover:border-slate-500'
              }"
            >
              <img
                src="${item.image}"
                alt="${item.title}"
                referrerPolicy="no-referrer"
                class="w-full h-full object-cover"
              />
            </button>
          `;
        })
        .join('');

      lightboxThumbnails.querySelectorAll('button[data-lightbox-thumb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextId = btn.getAttribute('data-lightbox-thumb');
          if (nextId) {
            galleryState.activeProjectId = nextId;
            renderLightboxContent('current');
          }
        });
      });
    }
  }

  function openProjectLightbox(projectId, triggerEl = null) {
    if (!projectLightbox) return;
    galleryState.activeProjectId = projectId;
    galleryState.lastTriggerEl = triggerEl || document.activeElement;
    galleryState.lightboxOpen = true;

    renderLightboxContent('current');
    projectLightbox.classList.remove('hidden');
    projectLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeProjectLightbox() {
    if (!projectLightbox || !galleryState.lightboxOpen) return;
    galleryState.lightboxOpen = false;
    setLightboxZoom(false);
    projectLightbox.classList.add('hidden');
    projectLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (galleryState.lastTriggerEl && typeof galleryState.lastTriggerEl.focus === 'function') {
      galleryState.lastTriggerEl.focus();
    }
    galleryState.lastTriggerEl = null;
  }

  function renderGalleryFilters() {
    if (!projectGalleryFilters) return;
    const counts = getGalleryCategoryCounts(COMPLETED_PROJECTS_GALLERY);
    projectGalleryFilters.innerHTML = PROJECT_GALLERY_CATEGORIES.map((cat) => {
      const isActive = galleryState.category === cat.id;
      const count = counts[cat.id] || 0;
      return `
        <button
          type="button"
          data-gallery-filter="${cat.id}"
          aria-pressed="${isActive ? 'true' : 'false'}"
          class="px-3.5 py-2 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
            isActive
              ? 'font-semibold bg-amber-600 text-white'
              : 'font-medium text-slate-300 hover:text-white hover:bg-slate-800'
          }"
        >
          ${cat.label} (${count})
        </button>
      `;
    }).join('');

    projectGalleryFilters.querySelectorAll('button[data-gallery-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCategory = btn.getAttribute('data-gallery-filter') || 'all';
        renderProjectGallery(nextCategory);
      });
    });
  }

  function renderProjectGallery(category = 'all') {
    galleryState.category = category;
    renderGalleryFilters();

    const items = getFilteredProjects();
    if (activeProjectsCount) {
      activeProjectsCount.textContent = `Showing ${items.length} of ${COMPLETED_PROJECTS_GALLERY.length} completed projects`;
    }
    if (!projectGalleryGrid) return;

    projectGalleryGrid.innerHTML = items
      .map(
        (project) => `
        <article class="group flex flex-col bg-slate-900/90 border border-slate-800 hover:border-slate-600 rounded-xl overflow-hidden transition-colors">
          <button
            type="button"
            data-open-lightbox="${project.id}"
            aria-label="Open full-screen view for ${project.title}"
            class="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-400"
          >
            <img
              src="${project.image}"
              alt="${project.alt}"
              referrerPolicy="no-referrer"
              loading="lazy"
              class="gallery-card-img w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
            <div class="gallery-img-fallback hidden absolute inset-0 bg-slate-900 blueprint-subtle flex-col items-center justify-center p-6 text-center">
              <div class="font-display text-sm font-semibold text-white">${project.title}</div>
              <div class="text-xs text-slate-400 mt-1">${project.location}</div>
            </div>
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pt-12 px-4 pb-3.5 flex items-end justify-between gap-2">
              <span class="font-mono text-[11px] text-slate-200 tabular-nums">${project.metric}</span>
              <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 group-hover:text-amber-200 transition-colors whitespace-nowrap">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
                </svg>
                <span>Inspect</span>
              </span>
            </div>
          </button>

          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                <span class="text-amber-400 font-medium">${project.categoryLabel}</span>
                <span aria-hidden="true" class="text-slate-600">·</span>
                <span>${project.location}</span>
                <span aria-hidden="true" class="text-slate-600">·</span>
                <span class="font-mono tabular-nums">${project.year}</span>
              </div>
              <h3 class="font-display text-lg font-semibold text-white tracking-tight mt-1.5 leading-snug">
                ${project.title}
              </h3>
              <p class="text-sm text-slate-300 leading-relaxed mt-2">
                ${project.summary}
              </p>
            </div>

            <div class="pt-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  data-view-on-map="${project.id}"
                  aria-label="View ${project.title} (${project.location}) on Pakistan map"
                  class="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <svg class="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10z" />
                    <circle cx="12" cy="11" r="2.2" />
                  </svg>
                  <span>View on Map</span>
                </button>
                <span aria-hidden="true" class="h-3.5 w-px bg-slate-700/80 shrink-0"></span>
                <button
                  type="button"
                  data-zoom-to-region="${project.id}"
                  aria-label="Zoom Pakistan map to ${project.title} region (${project.location})"
                  class="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 8.5v5M8.5 11h5M20 20l-4.2-4.2" />
                  </svg>
                  <span>Zoom to Region</span>
                </button>
              </div>
              <button
                type="button"
                data-open-lightbox="${project.id}"
                aria-label="Inspect ${project.title} in full-screen viewer"
                class="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                Full Screen &rarr;
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    projectGalleryGrid.querySelectorAll('img.gallery-card-img').forEach((img) => {
      const showCardFallback = () => {
        img.classList.add('hidden');
        const fallback = img.parentElement?.querySelector('.gallery-img-fallback');
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.classList.add('flex');
        }
      };
      img.addEventListener('error', showCardFallback);
      if (img.complete && img.naturalWidth === 0) {
        showCardFallback();
      }
    });

    projectGalleryGrid.querySelectorAll('button[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const projectId = btn.getAttribute('data-open-lightbox');
        if (projectId) {
          openProjectLightbox(projectId, btn);
        }
      });
    });

    projectGalleryGrid.querySelectorAll('button[data-view-on-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const projectId = btn.getAttribute('data-view-on-map');
        if (projectId) {
          focusProjectOnMap(projectId, { mode: 'overview' });
        }
      });
    });

    projectGalleryGrid.querySelectorAll('button[data-zoom-to-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const projectId = btn.getAttribute('data-zoom-to-region');
        if (projectId) {
          focusProjectOnMap(projectId, { mode: 'region' });
        }
      });
    });
  }

  let mapHighlightRingTimerId = null;
  let mapHighlightTooltipTimerId = null;

  function focusProjectOnMap(projectId, { mode = 'region' } = {}) {
    const highlight = getProjectMapHighlightState(projectId, {
      projects: COMPLETED_PROJECTS_GALLERY,
      mode,
    });
    if (!highlight) return;

    if (galleryState.lightboxOpen) {
      closeProjectLightbox();
    }

    applyCoverageSelection(highlight.selection, 'hub');
    animateToViewBox(highlight.viewBox);
    startHubPingCycle({ initialHubId: highlight.hubId });

    if (mapHubSummary && highlight.selection.selectedHub) {
      const prefix =
        highlight.mode === 'region'
          ? `Regional Zoom (${Math.round(highlight.viewBox.zoom * 100)}%)`
          : 'Featured Project';
      mapHubSummary.textContent = `${prefix}: ${highlight.project.title} (${highlight.project.location}) — ${highlight.selection.selectedHub.summary}`;
    }

    const serviceAreasSection = document.getElementById('service-areas');
    if (serviceAreasSection) {
      serviceAreasSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (pakistanMapCard) {
      pakistanMapCard.classList.add('ring-2', 'ring-amber-500/70');
      if (mapHighlightRingTimerId !== null) {
        window.clearTimeout(mapHighlightRingTimerId);
      }
      mapHighlightRingTimerId = window.setTimeout(() => {
        pakistanMapCard.classList.remove('ring-2', 'ring-amber-500/70');
        mapHighlightRingTimerId = null;
      }, 1800);
    }

    if (mapHighlightTooltipTimerId !== null) {
      window.clearTimeout(mapHighlightTooltipTimerId);
    }
    mapHighlightTooltipTimerId = window.setTimeout(() => {
      showHubTooltip(highlight.hubId);
      mapHighlightTooltipTimerId = null;
    }, 280);
  }

  if (lightboxImage) {
    lightboxImage.addEventListener('error', () => {
      lightboxImage.classList.add('hidden');
      if (lightboxImgFallback) {
        lightboxImgFallback.classList.remove('hidden');
        lightboxImgFallback.classList.add('flex');
      }
    });
    lightboxImage.addEventListener('click', () => {
      setLightboxZoom(!galleryState.isZoomed);
    });
  }

  if (lightboxZoomBtn) {
    lightboxZoomBtn.addEventListener('click', () => {
      setLightboxZoom(!galleryState.isZoomed);
    });
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeProjectLightbox);
  }

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', () => renderLightboxContent('prev'));
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', () => renderLightboxContent('next'));
  }

  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener('click', (e) => {
      if (e.target === lightboxBackdrop) {
        closeProjectLightbox();
      }
    });
    lightboxBackdrop.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          galleryState.touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    lightboxBackdrop.addEventListener(
      'touchend',
      (e) => {
        if (galleryState.touchStartX === null || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - galleryState.touchStartX;
        galleryState.touchStartX = null;
        if (Math.abs(dx) > 48) {
          renderLightboxContent(dx < 0 ? 'next' : 'prev');
        }
      },
      { passive: true }
    );
  }

  let pdfDownloadFeedbackTimerId = null;

  if (lightboxDownloadPdfBtn) {
    lightboxDownloadPdfBtn.addEventListener('click', () => {
      const activeProject = COMPLETED_PROJECTS_GALLERY.find(
        (item) => item.id === galleryState.activeProjectId
      );
      if (!activeProject) return;

      const pdfBytes = buildProjectSummaryPdfBytes(activeProject, COMPLETED_PROJECTS_GALLERY);
      if (!pdfBytes) return;

      const filename = getProjectSummaryFilename(activeProject, COMPLETED_PROJECTS_GALLERY);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 1500);

      lightboxDownloadPdfBtn.setAttribute('data-last-download', filename);
      if (lightboxDownloadPdfLabel) {
        lightboxDownloadPdfLabel.textContent = 'Summary PDF Downloaded';
      }
      if (pdfDownloadFeedbackTimerId !== null) {
        window.clearTimeout(pdfDownloadFeedbackTimerId);
      }
      pdfDownloadFeedbackTimerId = window.setTimeout(() => {
        if (lightboxDownloadPdfLabel) {
          lightboxDownloadPdfLabel.textContent = 'Download Project Summary';
        }
        pdfDownloadFeedbackTimerId = null;
      }, 2200);
    });
  }

  if (lightboxInquireBtn) {
    lightboxInquireBtn.addEventListener('click', () => {
      const activeProject = COMPLETED_PROJECTS_GALLERY.find(
        (item) => item.id === galleryState.activeProjectId
      );
      if (activeProject) {
        if (projectCategoryInput) {
          projectCategoryInput.value = activeProject.quoteCategory;
        }
        if (serviceSelect) {
          const exists = Array.from(serviceSelect.options).some(
            (opt) => opt.value === activeProject.quoteService
          );
          if (exists) {
            serviceSelect.value = activeProject.quoteService;
          }
        }
        if (projectLocationInput) {
          projectLocationInput.value = activeProject.location;
          clearFieldError('projectLocation', projectLocationInput);
        }
        if (projectAreaNoteInput) {
          projectAreaNoteInput.value = activeProject.metric;
        }
        if (projectNotesInput) {
          projectNotesInput.value = `Reference Completed Project: ${activeProject.title} (${activeProject.location}) — Interested in similar scope: ${activeProject.deliverables.join('; ')}.`;
        }
        updateInquirySummary();
      }

      closeProjectLightbox();
      const quoteSection = document.getElementById('quote-form');
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (clientNameInput) {
        setTimeout(() => clientNameInput.focus(), 350);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!galleryState.lightboxOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeProjectLightbox();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderLightboxContent('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderLightboxContent('prev');
    }
  });

  // 9B. Project Gallery Construction Cost Estimator Calculator
  const galleryCostSqftInput = document.getElementById('galleryCostSqftInput');
  const galleryCostSqftSlider = document.getElementById('galleryCostSqftSlider');
  const galleryCostPresetBtns = document.querySelectorAll('[data-cost-sqft-preset]');
  const galleryCostGradeBtns = document.querySelectorAll('[data-material-grade]');
  const galleryCostInputError = document.getElementById('galleryCostInputError');
  const galleryCostGradeNote = document.getElementById('galleryCostGradeNote');
  const galleryCostTotalDisplay = document.getElementById('galleryCostTotalDisplay');
  const galleryCostReadableDisplay = document.getElementById('galleryCostReadableDisplay');
  const galleryCostRateDisplay = document.getElementById('galleryCostRateDisplay');
  const galleryCostStructureVal = document.getElementById('galleryCostStructureVal');
  const galleryCostFinishVal = document.getElementById('galleryCostFinishVal');
  const galleryCostMepVal = document.getElementById('galleryCostMepVal');
  const galleryCostApplyQuoteBtn = document.getElementById('galleryCostApplyQuoteBtn');

  const galleryCostState = {
    squareFeet: 2250,
    materialGrade: 'a_class',
  };

  function syncGalleryCostGradeButtons() {
    galleryCostGradeBtns.forEach((btn) => {
      const gradeId = btn.getAttribute('data-material-grade');
      const active = gradeId === galleryCostState.materialGrade;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.className = active
        ? 'gallery-grade-btn text-left p-3.5 rounded-lg border border-amber-500 bg-slate-800/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400'
        : 'gallery-grade-btn text-left p-3.5 rounded-lg border border-slate-800 hover:border-slate-600 bg-slate-950/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400';
      const rateSpan = btn.querySelector('.font-mono');
      if (rateSpan) {
        rateSpan.className = active
          ? 'font-mono text-[11px] text-amber-400 tabular-nums whitespace-nowrap'
          : 'font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap';
      }
    });
  }

  function renderGalleryCostEstimator() {
    const result = calculateGalleryConstructionCost({
      squareFeet: galleryCostState.squareFeet,
      materialGrade: galleryCostState.materialGrade,
    });

    if (galleryCostGradeNote) {
      galleryCostGradeNote.textContent = result.grade.summary;
    }
    if (galleryCostRateDisplay) {
      galleryCostRateDisplay.textContent = formatPkrCurrency(result.ratePerSqft);
    }

    if (!result.valid) {
      if (galleryCostInputError) {
        galleryCostInputError.textContent = result.error;
        galleryCostInputError.classList.remove('hidden');
      }
      if (galleryCostTotalDisplay) galleryCostTotalDisplay.textContent = 'PKR 0';
      if (galleryCostReadableDisplay) galleryCostReadableDisplay.textContent = 'Enter area >= 100 sq.ft.';
      if (galleryCostStructureVal) galleryCostStructureVal.textContent = 'PKR 0';
      if (galleryCostFinishVal) galleryCostFinishVal.textContent = 'PKR 0';
      if (galleryCostMepVal) galleryCostMepVal.textContent = 'PKR 0';
      return result;
    }

    if (galleryCostInputError) {
      galleryCostInputError.textContent = '';
      galleryCostInputError.classList.add('hidden');
    }
    if (galleryCostTotalDisplay) {
      galleryCostTotalDisplay.textContent = result.formattedTotal;
    }
    if (galleryCostReadableDisplay) {
      galleryCostReadableDisplay.textContent = `${result.formattedShort} · ${formatNumber(result.squareFeet, 0)} sq.ft.`;
    }
    if (galleryCostStructureVal) {
      galleryCostStructureVal.textContent = formatPkrCurrency(result.breakdown.structurePkr);
    }
    if (galleryCostFinishVal) {
      galleryCostFinishVal.textContent = formatPkrCurrency(result.breakdown.finishingPkr);
    }
    if (galleryCostMepVal) {
      galleryCostMepVal.textContent = formatPkrCurrency(result.breakdown.mepPkr);
    }

    return result;
  }

  if (galleryCostSqftInput) {
    galleryCostSqftInput.addEventListener('input', () => {
      const raw = galleryCostSqftInput.value.trim();
      const parsed = raw === '' ? 0 : Number(raw);
      galleryCostState.squareFeet = parsed;
      if (galleryCostSqftSlider && Number.isFinite(parsed) && parsed > 0) {
        galleryCostSqftSlider.value = String(Math.min(20000, Math.max(500, parsed)));
      }
      renderGalleryCostEstimator();
    });
  }

  if (galleryCostSqftSlider) {
    galleryCostSqftSlider.addEventListener('input', () => {
      const parsed = Number(galleryCostSqftSlider.value) || 2250;
      galleryCostState.squareFeet = parsed;
      if (galleryCostSqftInput) {
        galleryCostSqftInput.value = String(parsed);
      }
      renderGalleryCostEstimator();
    });
  }

  galleryCostPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = Number(btn.getAttribute('data-cost-sqft-preset'));
      if (!Number.isFinite(preset) || preset <= 0) return;
      galleryCostState.squareFeet = preset;
      if (galleryCostSqftInput) galleryCostSqftInput.value = String(preset);
      if (galleryCostSqftSlider) {
        galleryCostSqftSlider.value = String(Math.min(20000, Math.max(500, preset)));
      }
      renderGalleryCostEstimator();
    });
  });

  galleryCostGradeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const gradeId = btn.getAttribute('data-material-grade');
      if (!gradeId) return;
      galleryCostState.materialGrade = gradeId;
      syncGalleryCostGradeButtons();
      renderGalleryCostEstimator();
    });
  });

  if (galleryCostApplyQuoteBtn) {
    galleryCostApplyQuoteBtn.addEventListener('click', () => {
      const result = renderGalleryCostEstimator();
      if (!result.valid) {
        if (galleryCostSqftInput) galleryCostSqftInput.focus();
        return;
      }

      if (serviceSelect) {
        serviceSelect.value = 'Quantity Estimation & BOQ Preparation';
      }
      if (projectAreaNoteInput) {
        projectAreaNoteInput.value = `${formatNumber(result.squareFeet, 0)} sq.ft.`;
      }
      if (projectNotesInput) {
        projectNotesInput.value = `Gallery Cost Estimate Request: ${formatNumber(result.squareFeet, 0)} sq.ft. covered area under ${result.grade.label} (${formatPkrCurrency(result.ratePerSqft)}/sq.ft.) — Indicative Total: ${result.formattedTotal} (${result.formattedShort}). Please prepare an itemized BOQ & rate analysis.`;
      }
      updateInquirySummary();

      const quoteSection = document.getElementById('quote-form');
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (clientNameInput) {
        setTimeout(() => clientNameInput.focus(), 350);
      }
    });
  }

  // 10. Client Feedback Carousel (Nationwide Project-Specific Testimonials)
  const feedbackCarouselViewport = document.getElementById('feedbackCarouselViewport');
  const feedbackCarouselTrack = document.getElementById('feedbackCarouselTrack');
  const feedbackCityNav = document.getElementById('feedbackCityNav');
  const feedbackCounter = document.getElementById('feedbackCounter');
  const feedbackPrevBtn = document.getElementById('feedbackPrevBtn');
  const feedbackNextBtn = document.getElementById('feedbackNextBtn');
  const feedbackAutoplayBtn = document.getElementById('feedbackAutoplayBtn');

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const feedbackState = {
    activeIndex: 0,
    visibleCount: window.innerWidth >= 1024 ? 2 : 1,
    isPaused: prefersReducedMotion,
    isHovered: false,
    timerId: null,
    touchStartX: null,
  };

  function getResponsiveFeedbackCount() {
    return window.innerWidth >= 1024 ? 2 : 1;
  }

  function syncFeedbackAutoplayButton() {
    if (!feedbackAutoplayBtn) return;
    feedbackAutoplayBtn.setAttribute('aria-pressed', feedbackState.isPaused ? 'true' : 'false');
    feedbackAutoplayBtn.setAttribute(
      'aria-label',
      feedbackState.isPaused
        ? 'Resume automatic feedback rotation'
        : 'Pause automatic feedback rotation'
    );
    feedbackAutoplayBtn.textContent = feedbackState.isPaused ? 'Play' : 'Pause';
  }

  function stopFeedbackAutoplayTimer() {
    if (feedbackState.timerId !== null) {
      clearInterval(feedbackState.timerId);
      feedbackState.timerId = null;
    }
  }

  function startFeedbackAutoplayTimer() {
    stopFeedbackAutoplayTimer();
    if (feedbackState.isPaused || feedbackState.isHovered) return;
    feedbackState.timerId = setInterval(() => {
      updateFeedbackCarousel('next');
    }, 7000);
  }

  function renderFeedbackCarousel() {
    const state = getFeedbackCarouselState({
      items: CLIENT_FEEDBACK_QUOTES,
      activeIndex: feedbackState.activeIndex,
      visibleCount: feedbackState.visibleCount,
      direction: 'current',
    });

    feedbackState.activeIndex = state.activeIndex;

    if (feedbackCounter) {
      feedbackCounter.textContent = state.rangeLabel;
    }

    if (feedbackCarouselTrack) {
      feedbackCarouselTrack.innerHTML = state.visibleItems
        .map(
          (item) => `
          <article
            data-feedback-id="${item.id}"
            class="bg-paper border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div class="space-y-4">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span class="font-semibold text-amber-800">${item.city}</span>
                <span aria-hidden="true" class="text-slate-400">&middot;</span>
                <span class="font-medium text-slate-700">${item.projectType}</span>
              </div>

              <blockquote class="font-display text-base sm:text-[1.0625rem] font-medium text-ink leading-relaxed">
                &ldquo;${item.quote}&rdquo;
              </blockquote>
            </div>

            <footer class="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div class="min-w-0">
                <div class="font-display text-sm font-bold text-ink">${item.clientName}</div>
                <div class="text-xs text-slate-500 mt-0.5">
                  ${item.clientRole} &middot; ${item.city}, ${item.province}
                </div>
              </div>
              <div class="shrink-0 sm:text-right">
                <div class="text-xs font-mono text-slate-600 whitespace-nowrap">${item.projectScope}</div>
                <div class="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">Delivered ${item.year}</div>
              </div>
            </footer>
          </article>
        `
        )
        .join('');
    }

    if (feedbackCityNav) {
      const visibleIndexes = new Set(state.visibleItems.map((entry) => entry.slideIndex));
      feedbackCityNav.innerHTML = CLIENT_FEEDBACK_QUOTES.map((item, idx) => {
        const isPrimary = idx === state.activeIndex;
        const isVisible = visibleIndexes.has(idx);
        return `
          <button
            type="button"
            role="tab"
            data-feedback-index="${idx}"
            aria-selected="${isPrimary ? 'true' : 'false'}"
            aria-label="Show client feedback from ${item.city} (${item.projectType})"
            class="px-3 py-2 rounded-md text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 ${
              isPrimary
                ? 'font-semibold bg-slate-900 text-white'
                : isVisible
                  ? 'font-medium bg-slate-100 text-slate-900 hover:bg-slate-200'
                  : 'font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }"
          >
            ${item.city}
          </button>
        `;
      }).join('');

      feedbackCityNav.querySelectorAll('button[data-feedback-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetIndex = Number(btn.getAttribute('data-feedback-index'));
          if (Number.isFinite(targetIndex)) {
            updateFeedbackCarousel('goto', targetIndex);
          }
        });
      });
    }
  }

  function updateFeedbackCarousel(direction = 'next', targetIndex = null) {
    const nextState = getFeedbackCarouselState({
      items: CLIENT_FEEDBACK_QUOTES,
      activeIndex: feedbackState.activeIndex,
      visibleCount: feedbackState.visibleCount,
      direction,
      targetIndex,
    });
    feedbackState.activeIndex = nextState.activeIndex;

    if (feedbackCarouselTrack && !prefersReducedMotion) {
      feedbackCarouselTrack.classList.add('opacity-0');
      setTimeout(() => {
        renderFeedbackCarousel();
        feedbackCarouselTrack.classList.remove('opacity-0');
      }, 90);
    } else {
      renderFeedbackCarousel();
    }

    startFeedbackAutoplayTimer();
  }

  if (feedbackPrevBtn) {
    feedbackPrevBtn.addEventListener('click', () => updateFeedbackCarousel('prev'));
  }

  if (feedbackNextBtn) {
    feedbackNextBtn.addEventListener('click', () => updateFeedbackCarousel('next'));
  }

  if (feedbackAutoplayBtn) {
    feedbackAutoplayBtn.addEventListener('click', () => {
      feedbackState.isPaused = !feedbackState.isPaused;
      syncFeedbackAutoplayButton();
      if (feedbackState.isPaused) {
        stopFeedbackAutoplayTimer();
      } else {
        startFeedbackAutoplayTimer();
      }
    });
  }

  if (feedbackCarouselViewport) {
    feedbackCarouselViewport.addEventListener('mouseenter', () => {
      feedbackState.isHovered = true;
      stopFeedbackAutoplayTimer();
    });
    feedbackCarouselViewport.addEventListener('mouseleave', () => {
      feedbackState.isHovered = false;
      startFeedbackAutoplayTimer();
    });
    feedbackCarouselViewport.addEventListener('focusin', () => {
      feedbackState.isHovered = true;
      stopFeedbackAutoplayTimer();
    });
    feedbackCarouselViewport.addEventListener('focusout', () => {
      feedbackState.isHovered = false;
      startFeedbackAutoplayTimer();
    });
    feedbackCarouselViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateFeedbackCarousel('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateFeedbackCarousel('prev');
      }
    });
    feedbackCarouselViewport.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          feedbackState.touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    feedbackCarouselViewport.addEventListener(
      'touchend',
      (e) => {
        if (feedbackState.touchStartX === null || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - feedbackState.touchStartX;
        feedbackState.touchStartX = null;
        if (Math.abs(dx) > 48) {
          updateFeedbackCarousel(dx < 0 ? 'next' : 'prev');
        }
      },
      { passive: true }
    );
  }

  window.addEventListener('resize', () => {
    const nextVisible = getResponsiveFeedbackCount();
    if (nextVisible !== feedbackState.visibleCount) {
      feedbackState.visibleCount = nextVisible;
      renderFeedbackCarousel();
    }
  });

  // Initial Renders
  renderServices('all');
  renderProjectGallery('all');
  syncGalleryCostGradeButtons();
  renderGalleryCostEstimator();
  syncFeedbackAutoplayButton();
  renderFeedbackCarousel();
  startFeedbackAutoplayTimer();
  syncTierLabels();
  syncSliderBounds();
  renderEstimator();
  if (!sharedMapState.selection) {
    applyCoverageSelection(getCoverageSelection({ zoneKey: 'nationwide' }), 'zone');
  }
  updateInquirySummary();
  renderQuickPrompts();
  renderChatThread();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
