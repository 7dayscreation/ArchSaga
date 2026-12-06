/* ==========================================================================
   ArchSaga Worldwide — Homepage Main Controller (assets/js/main.js)
   Sections:
     1. State & Constants
     2. Interactive 3D Rotatable Globe (D3 Orthographic + TopoJSON)
     3. Spotlight Studio Dock
     4. Split-Screen Spatial Explorer (Leaflet Map + Filters + Directory)
     5. Latest Architecture News Strip
     6. DOM Event Bindings & Boot
   ========================================================================== */

(function () {
  'use strict';

  // 1. State & Constants
  var map = null;
  var markersLayer = null;
  var boundaryLayer = null;
  var showBoundary = true;
  var selectedArchitectId = 'arch-in-1';
  var activeSlideIndex = 0;

  var activeGlobeCountry = '';
  var detectedGeoCountry = '';
  var globeRotation = [-68, -18, 0];
  var targetRotation = null;
  var isDraggingGlobe = false;
  var isHoveringGlobe = false;
  var projectedNodes = [];
  var globeHubs = [];
  var globeStudios = [];
  var globeTotalArchitects = 0;
  var globeDataLoaded = false;
  var spotlightCycleIndex = 0;

  var COUNTRY_COORDS_FALLBACK = {
    India: [78.96, 20.59],
    'United States': [-95.71, 37.09],
    'United Kingdom': [-3.43, 55.37],
    'United Arab Emirates': [53.84, 23.42],
    Singapore: [103.81, 1.35],
    Japan: [138.25, 36.20],
    Canada: [-106.34, 56.13],
    Australia: [133.77, -25.27],
    Germany: [10.45, 51.16],
    France: [2.21, 46.22],
    Italy: [12.56, 41.87],
    Spain: [-3.74, 40.46],
    Netherlands: [5.29, 52.13],
    Switzerland: [8.22, 46.81],
    Brazil: [-51.92, -14.23],
    'South Korea': [127.76, 35.90]
  };

  function escapeHtmlText(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 2. Interactive 3D Rotatable Globe
  function initInteractiveGlobe() {
    var wrap = document.getElementById('globeWrap');
    var canvas = document.getElementById('archGlobeCanvas');
    if (!wrap || !canvas || typeof d3 === 'undefined') return;

    var ctx = canvas.getContext('2d');
    var landFeatures = null;

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
      .then(function (r) { return r.json(); })
      .then(function (world) {
        if (typeof topojson !== 'undefined') {
          landFeatures = topojson.feature(world, world.objects.land);
        }
      })
      .catch(function () {
        landFeatures = null;
      });

    var dragStart = null;
    var rotStart = null;

    canvas.addEventListener('pointerdown', function (e) {
      var rect = canvas.getBoundingClientRect();
      var mx = e.clientX - rect.left;
      var my = e.clientY - rect.top;

      var hit = projectedNodes.find(function (n) {
        return Math.hypot(mx - n.x, my - n.y) < 26;
      });
      if (hit) {
        activateGlobeCountry(hit.country, hit.archId);
        return;
      }

      isDraggingGlobe = true;
      targetRotation = null;
      dragStart = [e.clientX, e.clientY];
      rotStart = globeRotation.slice();
    });

    window.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      var mx = e.clientX - rect.left;
      var my = e.clientY - rect.top;

      if (isDraggingGlobe && dragStart) {
        var dx = e.clientX - dragStart[0];
        var dy = e.clientY - dragStart[1];
        globeRotation[0] = rotStart[0] + dx * 0.35;
        globeRotation[1] = Math.max(-55, Math.min(55, rotStart[1] - dy * 0.35));
        return;
      }

      var hoverHit = projectedNodes.some(function (n) {
        return Math.hypot(mx - n.x, my - n.y) < 24;
      });
      canvas.style.cursor = hoverHit ? 'pointer' : 'grab';
    });

    window.addEventListener('pointerup', function () {
      isDraggingGlobe = false;
    });

    canvas.addEventListener('mouseenter', function () { isHoveringGlobe = true; });
    canvas.addEventListener('mouseleave', function () { isHoveringGlobe = false; });

    function drawFrame(now) {
      var rect = canvas.getBoundingClientRect();
      var w = rect.width;
      var h = rect.height;
      var dpr = window.devicePixelRatio || 1;
      var targetW = Math.round(w * dpr);
      var targetH = Math.round(h * dpr);
      if (w > 0 && h > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
        canvas.width = targetW;
        canvas.height = targetH;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      var isDesktop = window.innerWidth > 960;
      var radius = isDesktop ? Math.min(w * 0.42, h * 0.64) : Math.min(w * 0.44, h * 0.47);
      var cx = w * 0.5;
      var cy = isDesktop ? h * 0.68 : h * 0.5;

      if (targetRotation) {
        globeRotation[0] += (targetRotation[0] - globeRotation[0]) * 0.08;
        globeRotation[1] += (targetRotation[1] - globeRotation[1]) * 0.08;
        if (Math.abs(targetRotation[0] - globeRotation[0]) < 0.2) {
          targetRotation = null;
        }
      } else if (!isDraggingGlobe && !isHoveringGlobe) {
        globeRotation[0] = (globeRotation[0] + 0.14) % 360;
      }

      ctx.clearRect(0, 0, w, h);

      var projection = d3.geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .clipAngle(90)
        .rotate(globeRotation);

      var path = d3.geoPath(projection, ctx);

      var sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, '#FFFFFF');
      sphereGrad.addColorStop(0.65, '#F3F5F8');
      sphereGrad.addColorStop(1, '#E2E6ED');

      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.08)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      var graticule = d3.geoGraticule10();
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      if (landFeatures) {
        ctx.beginPath();
        path(landFeatures);
        ctx.fillStyle = '#DFE3EA';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      var activeHub = globeHubs.find(function (hb) {
        return hb.country === activeGlobeCountry;
      }) || globeHubs[0] || null;

      if (activeHub) {
        globeHubs.forEach(function (hub) {
          if (hub.country === activeHub.country) return;
          var arcGeo = { type: 'LineString', coordinates: [activeHub.coords, hub.coords] };
          ctx.beginPath();
          path(arcGeo);
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.24)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      projectedNodes = [];
      var centerGeo = [-globeRotation[0], -globeRotation[1]];

      globeHubs.forEach(function (hub) {
        var dist = d3.geoDistance(hub.coords, centerGeo);
        if (dist > Math.PI / 2 - 0.08) return;

        var pt = projection(hub.coords);
        if (!pt) return;

        var isActive = hub.country === activeGlobeCountry;
        projectedNodes.push(Object.assign({}, hub, { x: pt[0], y: pt[1] }));

        if (isActive) {
          var pulse = 7 + Math.sin(now * 0.005) * 3;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], pulse, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(pt[0], pt[1], isActive ? 5.2 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#2563EB' : '#10B981';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        var labelX = pt[0] + 10;
        var labelY = pt[1] - 12;

        ctx.beginPath();
        ctx.moveTo(pt[0], pt[1] - 4);
        ctx.lineTo(pt[0], labelY - 8);
        ctx.strokeStyle = isActive ? '#2563EB' : 'rgba(100, 116, 139, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isActive ? '#2563EB' : '#111111';
        ctx.fillText(hub.count, labelX, labelY);

        var countWidth = ctx.measureText(hub.count).width;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.fillText('|', labelX + countWidth + 5, labelY);

        ctx.font = isActive ? '800 12px "Plus Jakarta Sans", sans-serif' : '600 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isActive ? '#111111' : '#64748B';
        ctx.fillText(hub.country, labelX + countWidth + 12, labelY);
      });

      requestAnimationFrame(drawFrame);
    }

    requestAnimationFrame(drawFrame);
  }

  function activateGlobeCountry(countryName) {
    var hub = globeHubs.find(function (h) {
      return h.country.toLowerCase() === String(countryName || '').toLowerCase();
    }) || null;

    activeGlobeCountry = hub ? hub.country : (countryName || '');
    if (hub && Array.isArray(hub.coords)) {
      targetRotation = [-hub.coords[0], -hub.coords[1] + 10, 0];
    }

    var heroSel = document.getElementById('heroCountrySelect');
    var countryFilter = document.getElementById('countryFilter');
    if (heroSel && activeGlobeCountry && Array.prototype.some.call(heroSel.options, function (o) { return o.value === activeGlobeCountry; })) {
      heroSel.value = activeGlobeCountry;
      if (countryFilter) countryFilter.value = activeGlobeCountry;
      populateCityOptions(activeGlobeCountry);
    }

    renderHeroSpotlight(hub || activeGlobeCountry);
  }

  // 3. Spotlight Country Dock (Real D1 Database Entries Only)
  function getSpotlightSlides() {
    var defaultCover = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';

    if (globeStudios.length > 0) {
      return globeStudios.map(function (studio) {
        var matchingHub = globeHubs.find(function (h) {
          return h.country.toLowerCase() === String(studio.country || '').toLowerCase();
        }) || null;
        var countDisplay = matchingHub
          ? Number(matchingHub.countNum || matchingHub.count || 0).toLocaleString()
          : '1';
        var projectsVal = studio.projectsCount ? Number(studio.projectsCount) : 0;
        var ratingVal = studio.rating ? Number(studio.rating).toFixed(1) : '';
        var locLine = [studio.city, studio.state, studio.country].filter(Boolean).join(', ');

        return {
          id: studio.id,
          country: studio.country,
          coords: studio.coords || (matchingHub && matchingHub.coords) || COUNTRY_COORDS_FALLBACK[studio.country] || [78.96, 20.59],
          badge: studio.country,
          title: studio.name || (studio.country + ' Architect'),
          city: locLine || studio.country,
          specText: countDisplay + ' Verified in ' + studio.country +
            (projectsVal > 0 ? (' • ' + projectsVal + ' Built') : '') +
            (ratingVal && Number(ratingVal) > 0 ? (' • ★ ' + ratingVal) : ''),
          footValue: studio.feeDisplay && studio.feeDisplay !== '—' ? studio.feeDisplay : (countDisplay + ' Active'),
          footUnit: studio.specialty || 'Architect',
          cover: studio.bannerUrl || defaultCover
        };
      });
    }

    return globeHubs.map(function (hub) {
      var studio = hub.topStudio;
      var countDisplay = Number(hub.countNum || hub.count || 0).toLocaleString();
      var projectsVal = studio && studio.projectsCount ? Number(studio.projectsCount) : 0;
      var ratingVal = studio && studio.rating ? Number(studio.rating).toFixed(1) : '';
      var feeText = studio && studio.feeDisplay ? studio.feeDisplay : (countDisplay + ' Active');
      var locLine = studio && studio.city
        ? [studio.city, studio.state, hub.country].filter(Boolean).join(', ')
        : (hub.country + ' • All Cities Combined');

      return {
        country: hub.country,
        coords: hub.coords || COUNTRY_COORDS_FALLBACK[hub.country] || [78.96, 20.59],
        badge: hub.country,
        title: studio && studio.name ? studio.name : (hub.country + ' Architects'),
        city: locLine,
        specText: countDisplay + ' Architects' +
          (projectsVal > 0 ? (' • ' + projectsVal + ' Built') : '') +
          (ratingVal && Number(ratingVal) > 0 ? (' • ★ ' + ratingVal) : ''),
        footValue: feeText,
        footUnit: 'Verified Studios',
        cover: (studio && studio.bannerUrl) || defaultCover
      };
    });
  }

  function renderHeroSpotlight(countryOrHub) {
    var card = document.getElementById('heroSpotlightCard');
    if (!card) return;

    var defaultCover = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';

    if (!globeDataLoaded) {
      card.innerHTML =
        '<div class="hero-spotlight-media">' +
          '<img src="' + defaultCover + '" alt="ArchSaga Architects Directory" />' +
          '<span class="spotlight-new-badge">Live Sync</span>' +
        '</div>' +
        '<div class="spotlight-card-title">Global Architect Index</div>' +
        '<div class="spotlight-card-loc">' +
          '<i data-lucide="globe" class="lucide-xs"></i>' +
          '<span>Loading D1 directory...</span>' +
        '</div>' +
        '<div class="spotlight-specs">' +
          '<span>Syncing Cloudflare D1</span>' +
        '</div>' +
        '<div class="spotlight-card-foot">' +
          '<div>' +
            '<strong class="spotlight-fee">—</strong>' +
            '<span class="spotlight-fee-unit"> Architects</span>' +
          '</div>' +
          '<span class="spotlight-fee-unit">Live DB</span>' +
        '</div>';
      if (window.lucide) lucide.createIcons();
      return;
    }

    var slides = getSpotlightSlides();
    if (!slides.length) {
      card.innerHTML =
        '<div class="hero-spotlight-media">' +
          '<img src="' + defaultCover + '" alt="ArchSaga Architects Directory" />' +
          '<span class="spotlight-new-badge">Onboarding</span>' +
        '</div>' +
        '<div class="spotlight-card-title">Verified Directory</div>' +
        '<div class="spotlight-card-loc">' +
          '<i data-lucide="map-pin" class="lucide-xs"></i>' +
          '<span>Approved D1 studios appear here</span>' +
        '</div>' +
        '<div class="spotlight-specs">' +
          '<span><strong>0</strong> Approved Studios Listed</span>' +
        '</div>' +
        '<div class="spotlight-card-foot">' +
          '<div>' +
            '<strong class="spotlight-fee">Live</strong>' +
            '<span class="spotlight-fee-unit"> • Cloudflare D1</span>' +
          '</div>' +
          '<span class="spotlight-fee-unit">Launching Soon</span>' +
        '</div>';
      if (window.lucide) lucide.createIcons();
      return;
    }

    var targetCountry = '';
    if (countryOrHub && typeof countryOrHub === 'object' && countryOrHub.country) {
      targetCountry = countryOrHub.country;
    } else if (typeof countryOrHub === 'string' && countryOrHub) {
      targetCountry = countryOrHub;
    }

    if (targetCountry && !(countryOrHub && typeof countryOrHub === 'object' && countryOrHub._fromCycle)) {
      var foundIdx = slides.findIndex(function (s) {
        return s.country.toLowerCase() === targetCountry.toLowerCase();
      });
      if (foundIdx >= 0) spotlightCycleIndex = foundIdx;
    }

    if (spotlightCycleIndex >= slides.length) spotlightCycleIndex = 0;
    var slide = slides[spotlightCycleIndex];
    var totalSlides = slides.length;
    var indexLabel = totalSlides > 1
      ? ('<span class="spotlight-index-pill">' + String(spotlightCycleIndex + 1).padStart(2, '0') + ' / ' + String(totalSlides).padStart(2, '0') + '</span>')
      : '';
    var nextActionHtml = totalSlides > 1
      ? '<button type="button" class="spotlight-next-btn js-spotlight-next">Next &#8635;</button>'
      : '<span class="spotlight-fee-unit">Verified D1</span>';

    card.innerHTML =
      '<div class="hero-spotlight-media">' +
        '<img src="' + escapeHtmlText(slide.cover) + '" alt="' + escapeHtmlText(slide.country) + ' Architecture" />' +
        indexLabel +
        '<span class="spotlight-new-badge">' + escapeHtmlText(slide.badge) + '</span>' +
      '</div>' +
      '<div class="spotlight-card-title">' + escapeHtmlText(slide.title) + '</div>' +
      '<div class="spotlight-card-loc">' +
        '<i data-lucide="map-pin" class="lucide-xs"></i>' +
        '<span>' + escapeHtmlText(slide.city) + '</span>' +
      '</div>' +
      '<div class="spotlight-specs">' +
        '<span>' + escapeHtmlText(slide.specText) + '</span>' +
      '</div>' +
      '<div class="spotlight-card-foot">' +
        '<div>' +
          '<strong class="spotlight-fee">' + escapeHtmlText(slide.footValue) + '</strong>' +
          '<div class="spotlight-fee-unit">' + escapeHtmlText(slide.footUnit) + '</div>' +
        '</div>' +
        nextActionHtml +
      '</div>';

    if (window.lucide) lucide.createIcons();
  }

  function cycleHeroSpotlight() {
    var slides = getSpotlightSlides();
    if (!slides.length) {
      targetRotation = [globeRotation[0] + 65, globeRotation[1], 0];
      return;
    }
    if (slides.length === 1) {
      var only = slides[0];
      activeGlobeCountry = only.country;
      if (Array.isArray(only.coords) && only.coords.length === 2) {
        targetRotation = [-only.coords[0], -only.coords[1] + 10, 0];
      }
      renderHeroSpotlight(only);
      return;
    }
    spotlightCycleIndex = (spotlightCycleIndex + 1) % slides.length;
    var slide = slides[spotlightCycleIndex];
    activeGlobeCountry = slide.country;
    if (Array.isArray(slide.coords) && slide.coords.length === 2) {
      targetRotation = [-slide.coords[0], -slide.coords[1] + 10, 0];
    }
    renderHeroSpotlight(Object.assign({ _fromCycle: true }, slide));
  }

  function loadGlobeCountriesFromBackend() {
    if (typeof fetch !== 'function') {
      globeDataLoaded = true;
      renderHeroSpotlight(null);
      return;
    }

    fetch('/api/public/globe-countries', { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        globeDataLoaded = true;
        if (!data) {
          globeHubs = [];
          globeStudios = [];
          renderHeroSpotlight(null);
          return;
        }

        if (data.geo && (data.geo.city || data.geo.country)) {
          applyDetectedCity(data.geo.city, data.geo.country);
        }

        var rawCountries = Array.isArray(data.countries) ? data.countries : [];
        globeStudios = Array.isArray(data.studios) ? data.studios : [];
        globeTotalArchitects = Number(data.totalArchitects || 0);

        globeHubs = rawCountries.map(function (item) {
          var coords = Array.isArray(item.coords) && item.coords.length === 2
            ? item.coords
            : (COUNTRY_COORDS_FALLBACK[item.country] || null);
          var numericCount = Number(item.count || 0);
          if (!coords || numericCount <= 0) return null;
          return {
            country: item.country,
            code: item.code || '',
            coords: coords,
            countNum: numericCount,
            count: numericCount.toLocaleString(),
            topStudio: item.topStudio || null
          };
        }).filter(Boolean);

        if (globeHubs.length > 0) {
          var preferred = detectedGeoCountry
            ? globeHubs.find(function (h) { return h.country.toLowerCase() === detectedGeoCountry.toLowerCase(); })
            : null;
          var initialHub = preferred || globeHubs[0];
          activateGlobeCountry(initialHub.country);
        } else {
          activeGlobeCountry = '';
          renderHeroSpotlight(null);
        }
      })
      .catch(function () {
        globeDataLoaded = true;
        globeHubs = [];
        renderHeroSpotlight(null);
      });
  }

  function onHeroFilterChange() {
    var heroCountry = document.getElementById('heroCountrySelect');
    var heroType = document.getElementById('heroTypologySelect');
    var heroBudget = document.getElementById('heroBudgetSelect');
    if (!heroCountry || !heroType || !heroBudget) return;

    var c = heroCountry.value;
    var t = heroType.value;
    var b = heroBudget.value;

    var countryFilter = document.getElementById('countryFilter');
    var typeFilter = document.getElementById('typeFilter');
    var budgetSlider = document.getElementById('budgetSlider');
    var budgetReadout = document.getElementById('budgetReadout');

    if (countryFilter) countryFilter.value = c;
    if (typeFilter) typeFilter.value = t;
    if (budgetSlider) budgetSlider.value = b;

    var val = Number(b);
    if (budgetReadout) {
      budgetReadout.textContent = val >= 1000000 ? '$' + (val / 1000000).toFixed(1) + 'M' : '$' + (val / 1000).toFixed(0) + 'K';
    }

    if (c !== 'ALL') {
      activeGlobeCountry = c;
      var hub = GLOBE_HUBS.find(function (h) { return h.country === c; });
      if (hub) targetRotation = [-hub.coords[0], -hub.coords[1] + 10, 0];
    }

    populateCityOptions(c);
    updateDirectory();

    var filtered = getFilteredArchitects();
    if (filtered.length > 0) {
      renderHeroSpotlight(filtered[0].id);
    }
  }

  function jumpToFullExplorer() {
    onHeroFilterChange();
    var target = document.getElementById('mapExplorerSection');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    var filtered = getFilteredArchitects();
    if (filtered.length > 0) {
      renderHeroSpotlight(filtered[0].id);
      if (typeof showToast === 'function') {
        showToast('Showing top match: ' + filtered[0].name);
      }
    } else if (typeof showToast === 'function') {
      showToast('No spotlight match for current filter — full directory coming soon');
    }
  }

  // 4. Split-Screen Spatial Explorer
  function initMap() {
    var mapEl = document.getElementById('directoryMap');
    if (!mapEl || typeof L === 'undefined') return;

    map = L.map('directoryMap', { zoomControl: false, worldCopyJump: true }).setView([24.0, 42.0], 2);

    var mainTileUrl = window.ARCHSAGA_CARTO_KEY
      ? 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=' + window.ARCHSAGA_CARTO_KEY
      : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    var mainAttribution = window.ARCHSAGA_CARTO_KEY
      ? '&copy; OpenStreetMap &copy; CARTO'
      : '&copy; OpenStreetMap contributors';

    L.tileLayer(mainTileUrl, { attribution: mainAttribution, maxZoom: 19 }).addTo(map);

    markersLayer = L.layerGroup().addTo(map);
    boundaryLayer = L.layerGroup().addTo(map);

    var zoomInBtn = document.getElementById('zoomInBtn');
    var zoomOutBtn = document.getElementById('zoomOutBtn');
    var toggleBoundaryBtn = document.getElementById('toggleBoundaryBtn');
    var resetWorldBtn = document.getElementById('resetWorldBtn');

    if (zoomInBtn) zoomInBtn.addEventListener('click', function () { map.zoomIn(); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () { map.zoomOut(); });
    if (toggleBoundaryBtn) {
      toggleBoundaryBtn.addEventListener('click', function () {
        showBoundary = !showBoundary;
        toggleBoundaryBtn.classList.toggle('active', showBoundary);
        updateDirectory();
      });
    }
    if (resetWorldBtn) {
      resetWorldBtn.addEventListener('click', function () {
        var cf = document.getElementById('countryFilter');
        if (cf) cf.value = 'ALL';
        populateCityOptions('ALL');
        map.flyTo([24.0, 42.0], 2, { duration: 0.7 });
        updateDirectory();
      });
    }
  }

  function populateCityOptions(country) {
    var cityFilter = document.getElementById('cityFilter');
    if (!cityFilter) return;

    var state = getUnifiedState();
    var cities = country === 'ALL'
      ? Array.from(new Set(state.architects.map(function (a) { return a.city; })))
      : Array.from(new Set(state.architects.filter(function (a) { return a.country === country; }).map(function (a) { return a.city; })));

    cityFilter.innerHTML =
      '<option value="ALL">City: All</option>' +
      cities.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
  }

  function getFilteredArchitects() {
    var state = getUnifiedState();
    var countryEl = document.getElementById('countryFilter') || document.getElementById('heroCountrySelect');
    var budgetEl = document.getElementById('budgetSlider') || document.getElementById('heroBudgetSelect');
    var typeEl = document.getElementById('typeFilter') || document.getElementById('heroTypologySelect');
    var country = (countryEl || {}).value || 'ALL';
    var city = (document.getElementById('cityFilter') || {}).value || 'ALL';
    var maxUsd = Number((budgetEl || {}).value || 5000000);
    var typology = (typeEl || {}).value || 'ALL';
    var style = (document.getElementById('styleFilter') || {}).value || 'ALL';
    var query = ((document.getElementById('globalSearchInput') || {}).value || '').trim().toLowerCase();

    return state.architects.filter(function (arch) {
      if (arch.status === 'Suspended') return false;
      if (country !== 'ALL' && arch.country !== country) return false;
      if (city !== 'ALL' && arch.city !== city) return false;
      if (arch.minBudgetUSD > maxUsd) return false;
      if (typology !== 'ALL' && !arch.typologies.includes(typology)) return false;
      if (style !== 'ALL' && arch.style !== style) return false;
      if (query) {
        var hay = (arch.name + ' ' + arch.principal + ' ' + arch.city + ' ' + arch.country + ' ' + arch.locality + ' ' + arch.regBoard).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });
  }

  function renderFeaturedStudio(arch) {
    var container = document.getElementById('featuredStudioContainer');
    if (!container) return;

    if (!arch) {
      container.innerHTML =
        '<div class="card empty-filter-card">' +
          '<h3 class="empty-filter-title">No studios match your current filter</h3>' +
          '<p class="empty-filter-desc">Reset country/city filters or expand your USD budget range.</p>' +
          '<button type="button" class="btn btn-primary js-reset-filters">Reset All Filters</button>' +
        '</div>';
      return;
    }

    var state = getUnifiedState();
    var isSaved = state.savedIds.includes(arch.id);
    var isFollowed = state.followedIds.includes(arch.id);
    var slides = arch.gallery && arch.gallery.length
      ? arch.gallery
      : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80'];
    if (activeSlideIndex >= slides.length) activeSlideIndex = 0;

    var dotsHtml = slides.map(function (_, idx) {
      return '<button type="button" class="carousel-dot js-carousel-dot ' + (idx === activeSlideIndex ? 'active' : '') + '" data-slide="' + idx + '" aria-label="Slide ' + (idx + 1) + '"></button>';
    }).join('');

    container.innerHTML =
      '<div class="featured-studio-card">' +
        '<div class="featured-media">' +
          '<img src="' + slides[activeSlideIndex] + '" alt="' + arch.name + '" />' +
          '<div class="media-overlay-top">' +
            '<span class="rating-pill">' +
              '<i data-lucide="star" class="lucide-star-amber"></i> ' +
              arch.rating + ' (' + arch.reviewsCount + ')' +
            '</span>' +
            '<button type="button" class="studio-save-btn js-save-studio" data-arch-id="' + arch.id + '" title="Save to Shortlist">' +
              '<i data-lucide="heart" class="' + (isSaved ? 'lucide-heart-saved' : 'lucide-heart-idle') + '"></i>' +
            '</button>' +
          '</div>' +
          '<div class="carousel-dots">' + dotsHtml + '</div>' +
        '</div>' +
        '<div class="featured-body">' +
          '<div>' +
            '<div class="studio-meta-row">' +
              '<span class="badge ' + (arch.status === 'Verified' ? 'badge-verified' : 'badge-amber') + '">' +
                '<i data-lucide="shield-check" class="lucide-sm"></i> ' + arch.regBoard + ' (' + arch.status + ')' +
              '</span>' +
              '<span class="badge badge-dark">' + arch.country + '</span>' +
            '</div>' +
            '<h2 class="studio-card-title">' + arch.name + '</h2>' +
            '<p class="studio-card-sub">' +
              '<i data-lucide="map-pin" class="lucide-sm"></i> ' +
              arch.principal + ' • ' + arch.city + ', ' + arch.country +
            '</p>' +
            '<div class="specs-grid">' +
              '<div><strong>' + arch.experienceYears + ' Yrs</strong> Experience</div>' +
              '<div><strong>' + arch.completedProjects + '</strong> Built Projects</div>' +
              '<div><strong>' + formatBudgetRange(arch) + '</strong> Scope</div>' +
              '<div><strong>' + arch.followers.toLocaleString() + '</strong> Followers</div>' +
            '</div>' +
            '<p class="studio-card-desc">' + arch.tagline + '</p>' +
          '</div>' +
          '<div class="studio-fee-footer">' +
            '<div class="studio-fee-row">' +
              '<span class="studio-fee-label">Base Design Fee</span>' +
              '<div>' +
                '<strong class="studio-fee-val">' + arch.currencySymbol + arch.feePerSqFt.toLocaleString() + '</strong> ' +
                '<span class="studio-fee-unit">/ sq.ft</span>' +
              '</div>' +
            '</div>' +
            '<div class="studio-cta-row">' +
              '<a href="architect-profile.html?id=' + arch.id + '" class="btn btn-primary studio-cta-primary">View Full Profile &amp; Brief</a>' +
              '<button type="button" class="btn btn-secondary js-follow-studio" data-arch-id="' + arch.id + '">' +
                '<i data-lucide="' + (isFollowed ? 'user-check' : 'user-plus') + '" class="lucide-sm"></i> ' +
                (isFollowed ? 'Following' : 'Follow') +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (window.lucide) lucide.createIcons();
  }

  function renderStudioStrip(list) {
    var strip = document.getElementById('studioStripContainer');
    var countEl = document.getElementById('matchCount');
    if (countEl) countEl.textContent = String(list.length);
    if (!strip) return;

    strip.innerHTML = list.map(function (arch) {
      return (
        '<div class="mini-studio-card ' + (arch.id === selectedArchitectId ? 'active' : '') + '" data-arch-id="' + arch.id + '">' +
          '<img class="mini-studio-thumb" src="' + arch.gallery[0] + '" alt="' + arch.name + '" />' +
          '<div class="mini-studio-top">' +
            '<strong class="mini-studio-fee">' + arch.currencySymbol + arch.feePerSqFt.toLocaleString() + ' <span class="mini-studio-unit">/sq.ft</span></strong>' +
            '<span class="mini-studio-rating">★ ' + arch.rating + '</span>' +
          '</div>' +
          '<div class="mini-studio-name">' + arch.name + '</div>' +
          '<div class="mini-studio-loc">' + arch.city + ', ' + arch.country + '</div>' +
          '<a href="architect-profile.html?id=' + arch.id + '" class="btn btn-secondary btn-sm mini-studio-link js-studio-open-link">Open Studio</a>' +
        '</div>'
      );
    }).join('');
  }

  function updateMap(list) {
    if (!map || !markersLayer || !boundaryLayer) return;

    markersLayer.clearLayers();
    boundaryLayer.clearLayers();
    var country = (document.getElementById('countryFilter') || {}).value || 'ALL';

    if (country !== 'ALL' && WORLD_GEO[country]) {
      var cfg = WORLD_GEO[country];
      map.flyTo(cfg.center, cfg.zoom, { duration: 0.7 });
      if (showBoundary && cfg.polygon) {
        L.polygon(cfg.polygon, {
          color: '#111111',
          weight: 1.6,
          dashArray: '5, 5',
          fillColor: '#111111',
          fillOpacity: 0.05
        }).addTo(boundaryLayer);
      }
    }

    list.forEach(function (arch) {
      var isSelected = arch.id === selectedArchitectId;
      var icon = L.divIcon({
        className: '',
        html: '<div class="arch-pin ' + (isSelected ? 'active' : '') + '">' + arch.currencySymbol + arch.feePerSqFt.toLocaleString() + '/sq.ft • ' + arch.city + '</div>',
        iconSize: [155, 32],
        iconAnchor: [77, 16]
      });

      var marker = L.marker([arch.lat, arch.lng], { icon: icon });
      marker.on('click', function () {
        selectArchitect(arch.id);
        map.flyTo([arch.lat, arch.lng], Math.max(map.getZoom(), 6), { duration: 0.5 });
      });
      marker.addTo(markersLayer);
    });
  }

  function updateDirectory() {
    var filtered = getFilteredArchitects();
    if (!filtered.some(function (a) { return a.id === selectedArchitectId; })) {
      selectedArchitectId = filtered.length ? filtered[0].id : null;
      activeSlideIndex = 0;
    }
    var activeArch = filtered.find(function (a) { return a.id === selectedArchitectId; }) || null;
    renderFeaturedStudio(activeArch);
    renderStudioStrip(filtered);
    updateMap(filtered);
  }

  function selectArchitect(id) {
    selectedArchitectId = id;
    activeSlideIndex = 0;
    updateDirectory();
  }

  function handleSave(id) {
    var saved = toggleSaveArchitect(id);
    var s = getUnifiedState();
    var countEl = document.getElementById('navShortlistCount');
    if (countEl) countEl.textContent = String(s.savedIds.length);
    showToast(saved ? 'Saved to Shortlist for comparison' : 'Removed from Shortlist');
    updateDirectory();
  }

  function handleFollow(id) {
    var res = toggleFollowArchitect(id);
    showToast(res.following ? 'Following studio updates' : 'Unfollowed studio');
    updateDirectory();
  }

  function resetFilters() {
    var countryFilter = document.getElementById('countryFilter');
    var budgetSlider = document.getElementById('budgetSlider');
    var budgetReadout = document.getElementById('budgetReadout');
    var typeFilter = document.getElementById('typeFilter');
    var styleFilter = document.getElementById('styleFilter');
    var searchInput = document.getElementById('globalSearchInput');

    if (countryFilter) countryFilter.value = 'ALL';
    populateCityOptions('ALL');
    if (budgetSlider) budgetSlider.value = '5000000';
    if (budgetReadout) budgetReadout.textContent = '$5.0M';
    if (typeFilter) typeFilter.value = 'ALL';
    if (styleFilter) styleFilter.value = 'ALL';
    if (searchInput) searchInput.value = '';
    if (map) map.flyTo([24.0, 42.0], 2);
    updateDirectory();
  }

  // 5. Latest Architecture News Strip
  function renderLandingNews() {
    var newsGrid = document.getElementById('landingNewsGrid');
    if (!newsGrid) return;

    var s = getUnifiedState();
    var published = s.newsArticles.filter(function (n) { return n.status === 'Published'; }).slice(0, 3);

    newsGrid.innerHTML = published.map(function (art) {
      return (
        '<article class="card news-card">' +
          '<div>' +
            '<img src="' + art.cover + '" alt="' + art.title + '" class="news-card-cover" />' +
            '<div class="news-card-body">' +
              '<div class="news-card-tags">' +
                '<span class="badge badge-dark">' + art.country + '</span>' +
                '<span class="badge badge-blue">' + art.category + '</span>' +
              '</div>' +
              '<h3 class="news-card-title">' + art.title + '</h3>' +
              '<p class="news-card-summary">' + art.summary + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="news-card-footer">' +
            '<span class="news-card-meta">' + art.cityTag + ' • ' + art.readTime + '</span>' +
            '<a href="news.html?country=' + encodeURIComponent(art.country) + '" class="btn btn-secondary btn-sm">Read Edition</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  // 6. Hero Geolocation & Footer Meta
  var GEO_COUNTRY_ALIASES = {
    IN: 'India',
    US: 'United States',
    USA: 'United States',
    GB: 'United Kingdom',
    UK: 'United Kingdom',
    AE: 'United Arab Emirates',
    UAE: 'United Arab Emirates',
    SG: 'Singapore',
    JP: 'Japan',
    DE: 'Germany',
    CA: 'Canada'
  };

  function resolveGeoCountryName(rawCountry) {
    if (!rawCountry) return '';
    var trimmed = String(rawCountry).trim();
    var upper = trimmed.toUpperCase();
    return GEO_COUNTRY_ALIASES[upper] || trimmed;
  }

  function applyDetectedCity(city, country) {
    var cleanCity = city ? String(city).trim() : '';
    var cleanCountry = resolveGeoCountryName(country);
    var prefixEl = document.getElementById('heroLocationPrefix');
    var cityEl = document.getElementById('detectedCityName');
    var footerGeoEl = document.getElementById('footerGeoHint');

    if (cleanCity && cityEl) {
      if (prefixEl) prefixEl.textContent = 'Live in';
      cityEl.textContent = cleanCity;
    }
    if (footerGeoEl && (cleanCity || cleanCountry)) {
      footerGeoEl.textContent = cleanCity && cleanCountry
        ? cleanCity + ', ' + cleanCountry
        : (cleanCity || cleanCountry);
    }

    if (cleanCountry) {
      detectedGeoCountry = cleanCountry;
      var matchedHub = globeHubs.find(function (h) {
        return h.country.toLowerCase() === cleanCountry.toLowerCase();
      });
      if (matchedHub) {
        activateGlobeCountry(matchedHub.country);
      }
    }
  }

  function initHeroGeolocation() {
    var footerYearEl = document.getElementById('footerYear');
    if (footerYearEl) footerYearEl.textContent = String(new Date().getFullYear());

    if (!document.getElementById('detectedCityName')) return;

    if (window.__ARCHSAGA_GEO__ && (window.__ARCHSAGA_GEO__.city || window.__ARCHSAGA_GEO__.country)) {
      applyDetectedCity(window.__ARCHSAGA_GEO__.city, window.__ARCHSAGA_GEO__.country);
      return;
    }

    var metaCity = document.querySelector('meta[name="archsaga-geo-city"]');
    var metaCountry = document.querySelector('meta[name="archsaga-geo-country"]');
    if (metaCity && metaCity.content) {
      applyDetectedCity(metaCity.content, metaCountry ? metaCountry.content : '');
      return;
    }

    try {
      var params = new URLSearchParams(window.location.search);
      var qCity = params.get('city');
      var qCountry = params.get('country');
      if (qCity || qCountry) {
        applyDetectedCity(qCity, qCountry);
        return;
      }

      var cached = sessionStorage.getItem('archsagas_geo_cache');
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && (parsed.city || parsed.country)) {
          applyDetectedCity(parsed.city, parsed.country);
          return;
        }
      }
    } catch (_) {}

    if (typeof fetch !== 'function') return;

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 2500) : null;

    fetch('https://get.geojs.io/v1/ip/geo.json', controller ? { signal: controller.signal } : {})
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || (!data.city && !data.country)) return;
        var geo = { city: data.city || '', country: data.country || '' };
        try { sessionStorage.setItem('archsagas_geo_cache', JSON.stringify(geo)); } catch (_) {}
        applyDetectedCity(geo.city, geo.country);
      })
      .catch(function () {})
      .finally(function () {
        if (timer) clearTimeout(timer);
      });
  }

  // 7. DOM Event Bindings & Boot
  function bindEvents() {
    var heroCountry = document.getElementById('heroCountrySelect');
    var heroType = document.getElementById('heroTypologySelect');
    var heroBudget = document.getElementById('heroBudgetSelect');
    var heroSearchBtn = document.getElementById('heroSearchBtn');
    var compareShortlistBtn = document.getElementById('compareShortlistBtn');

    if (heroCountry) heroCountry.addEventListener('change', onHeroFilterChange);
    if (heroType) heroType.addEventListener('change', onHeroFilterChange);
    if (heroBudget) heroBudget.addEventListener('change', onHeroFilterChange);
    if (heroSearchBtn) heroSearchBtn.addEventListener('click', jumpToFullExplorer);
    var cycleSpotlightBtn = document.getElementById('cycleSpotlightBtn');
    if (cycleSpotlightBtn) {
      cycleSpotlightBtn.addEventListener('click', cycleHeroSpotlight);
    }
    var spotlightCard = document.getElementById('heroSpotlightCard');
    if (spotlightCard) {
      spotlightCard.addEventListener('click', function (e) {
        if (e.target.closest('.js-spotlight-next')) {
          cycleHeroSpotlight();
        }
      });
    }
    if (compareShortlistBtn) {
      compareShortlistBtn.addEventListener('click', function () {
        if (typeof window.openShortlistModal === 'function') window.openShortlistModal();
      });
    }

    var countryFilter = document.getElementById('countryFilter');
    var cityFilter = document.getElementById('cityFilter');
    var typeFilter = document.getElementById('typeFilter');
    var styleFilter = document.getElementById('styleFilter');
    var budgetSlider = document.getElementById('budgetSlider');
    var searchInput = document.getElementById('globalSearchInput');
    var clearSearchBtn = document.getElementById('clearSearchBtn');

    if (countryFilter) {
      countryFilter.addEventListener('change', function (e) {
        if (heroCountry) heroCountry.value = e.target.value;
        if (e.target.value !== 'ALL') activeGlobeCountry = e.target.value;
        populateCityOptions(e.target.value);
        updateDirectory();
      });
    }
    if (cityFilter) cityFilter.addEventListener('change', updateDirectory);
    if (typeFilter) typeFilter.addEventListener('change', updateDirectory);
    if (styleFilter) styleFilter.addEventListener('change', updateDirectory);
    if (budgetSlider) {
      budgetSlider.addEventListener('input', function (e) {
        var val = Number(e.target.value);
        var budgetReadout = document.getElementById('budgetReadout');
        if (budgetReadout) {
          budgetReadout.textContent = val >= 1000000 ? '$' + (val / 1000000).toFixed(1) + 'M' : '$' + (val / 1000).toFixed(0) + 'K';
        }
        updateDirectory();
      });
    }
    if (searchInput && clearSearchBtn) {
      searchInput.addEventListener('input', function (e) {
        clearSearchBtn.classList.toggle('is-hidden', !e.target.value);
        updateDirectory();
      });
      clearSearchBtn.addEventListener('click', function () {
        searchInput.value = '';
        clearSearchBtn.classList.add('is-hidden');
        updateDirectory();
      });
    }

    var featuredContainer = document.getElementById('featuredStudioContainer');
    if (featuredContainer) {
      featuredContainer.addEventListener('click', function (e) {
        var resetBtn = e.target.closest('.js-reset-filters');
        if (resetBtn) {
          resetFilters();
          return;
        }
        var dotBtn = e.target.closest('.js-carousel-dot');
        if (dotBtn) {
          activeSlideIndex = Number(dotBtn.getAttribute('data-slide') || 0);
          renderFeaturedStudio(getArchitectById(selectedArchitectId));
          return;
        }
        var saveBtn = e.target.closest('.js-save-studio');
        if (saveBtn) {
          handleSave(saveBtn.getAttribute('data-arch-id'));
          return;
        }
        var followBtn = e.target.closest('.js-follow-studio');
        if (followBtn) {
          handleFollow(followBtn.getAttribute('data-arch-id'));
        }
      });
    }

    var studioStrip = document.getElementById('studioStripContainer');
    if (studioStrip) {
      studioStrip.addEventListener('click', function (e) {
        if (e.target.closest('.js-studio-open-link')) return;
        var card = e.target.closest('.mini-studio-card');
        if (card) {
          selectArchitect(card.getAttribute('data-arch-id'));
        }
      });
    }
  }

  // 8. Public Submit Your Studio Modal (Aligned 1:1 with Superadmin #sectionAddStudio + DPDP Act 2023 + Turnstile)
  function initSubmitStudioModal() {
    var modal = document.getElementById('submitStudioModal');
    var openBtn = document.getElementById('openSubmitStudioBtn');
    var closeBtn = document.getElementById('closeSubmitStudioBtn');
    var cancelBtn = document.getElementById('cancelSubmitStudioBtn');
    var doneBtn = document.getElementById('doneSubmitStudioBtn');
    var resetBtn = document.getElementById('resetSubmitStudioBtn');
    var form = document.getElementById('submitStudioForm');
    var successBox = document.getElementById('submitStudioSuccess');
    var alertBox = document.getElementById('studioFormAlert');
    var roleInput = document.getElementById('studioRoleInput');
    var roleTabs = form ? form.querySelectorAll('.studio-role-tab') : [];
    var nameLabel = document.getElementById('studioNameLabel');
    var nameInput = document.getElementById('studioNameInput');
    var ownerLabel = document.getElementById('studioOwnerLabel');
    var ownerInput = document.getElementById('studioOwnerInput');
    var metaGrid = document.getElementById('studioMetaGrid');
    var specialtyWrap = document.getElementById('studioSpecialtyWrap');
    var specialtyLabel = document.getElementById('studioSpecialtyLabel');
    var specialtySelect = document.getElementById('studioSpecialtySelect');
    var feeModeSelect = document.getElementById('studioFeeModeSelect');
    var feeRow = form ? form.querySelector('.studio-fee-row') : null;
    var askPriceNote = document.getElementById('studioAskPriceNote');
    var servicesLabel = document.getElementById('studioServicesLabel');
    var servicePillsWrap = document.getElementById('studioServicePills');
    var countrySelect = document.getElementById('studioCountrySelect');
    var licenseLabel = document.getElementById('studioLicenseLabel');
    var licenseReqBadge = document.getElementById('studioLicenseReqBadge');
    var licenseInput = document.getElementById('studioLicenseInput');
    var licenseHint = document.getElementById('studioLicenseHint');
    var feeCurrencyHint = document.getElementById('studioFeeCurrencyHint');
    var feeInput = document.getElementById('studioFeeInput');
    var turnstileSection = document.getElementById('studioTurnstileSection');
    var turnstileWrap = document.getElementById('studioTurnstileWrap');
    var submitBtn = document.getElementById('submitStudioBtn');
    var dpdpCheckbox = document.getElementById('dpdpConsentCheckbox');
    var emailInput = document.getElementById('studioEmailInput');
    var sendOtpBtn = document.getElementById('studioSendOtpBtn');
    var otpRow = document.getElementById('studioOtpRow');
    var otpInput = document.getElementById('studioOtpInput');
    var verifyOtpBtn = document.getElementById('studioVerifyOtpBtn');
    var otpStatus = document.getElementById('studioOtpStatus');
    var emailVerifiedBadge = document.getElementById('studioEmailVerifiedBadge');
    var successRef = document.getElementById('studioSuccessRef');
    var successVersion = document.getElementById('studioSuccessVersion');

    if (!modal || !form) return;

    var countryRulesMap = {};
    var rulesLoaded = false;
    var rulesLoadingPromise = null;
    var turnstileConfig = { enabled: false, sitekey: '', theme: 'light' };
    var turnstileWidgetId = null;
    var turnstileToken = '';
    var verifiedEmail = '';
    var emailVerificationToken = '';
    var otpCooldownTimer = null;

    function setOtpStatus(msg, tone) {
      if (!otpStatus) return;
      if (!msg) {
        otpStatus.textContent = '';
        otpStatus.className = 'studio-otp-status is-hidden';
        return;
      }
      otpStatus.textContent = msg;
      otpStatus.className = 'studio-otp-status' + (tone ? (' is-' + tone) : '');
    }

    function clearEmailVerificationState() {
      verifiedEmail = '';
      emailVerificationToken = '';
      if (emailVerifiedBadge) emailVerifiedBadge.classList.add('is-hidden');
    }

    function startOtpCooldown(seconds) {
      if (!sendOtpBtn) return;
      if (otpCooldownTimer) clearInterval(otpCooldownTimer);
      var remaining = Number(seconds || 60);
      sendOtpBtn.disabled = true;
      sendOtpBtn.textContent = 'Resend (' + remaining + 's)';
      otpCooldownTimer = setInterval(function () {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(otpCooldownTimer);
          otpCooldownTimer = null;
          sendOtpBtn.disabled = false;
          sendOtpBtn.textContent = emailVerificationToken ? 'Verified' : 'Resend OTP';
          return;
        }
        sendOtpBtn.textContent = 'Resend (' + remaining + 's)';
      }, 1000);
    }

    function showFormAlert(message) {
      if (!alertBox) return;
      if (!message) {
        alertBox.textContent = '';
        alertBox.className = 'studio-form-alert is-hidden';
        return;
      }
      alertBox.textContent = message;
      alertBox.className = 'studio-form-alert is-error';
    }

    function cleanCurrencySymbol(rawSym, countryName) {
      var unit = String(rawSym || '').replace(/\s*\/\s*sq\.?ft\b/gi, '').trim();
      if (unit) return unit;
      return countryName === 'India' ? '₹' : countryName === 'UAE' ? 'AED' : countryName === 'UK' ? '£' : '$';
    }

    function formatStudioFeeDisplay(rawFee, countryName) {
      var s = String(rawFee || '').trim();
      if (!s) return '—';
      if (/^\d+(\.\d+)?$/.test(s)) {
        var rule = countryRulesMap[String(countryName || '').toLowerCase()] || null;
        var symbol = cleanCurrencySymbol(rule && rule.currency_symbol, countryName);
        var sep = /^[A-Za-z]+$/.test(symbol) ? ' ' : '';
        return symbol + sep + s + ' / sq.ft';
      }
      return s;
    }

    var ROLE_CONFIGS = {
      Architect: {
        nameLabel: 'Studio / Firm Name',
        namePlaceholder: 'e.g. Atelier Horizon Architects',
        ownerLabel: 'Principal Architect / Contact Name',
        ownerPlaceholder: 'e.g. Ar. Vikramaditya Rao',
        specialtyLabel: '',
        specialties: [],
        servicesLabel: 'Services Offered',
        services: [
          { label: 'Architectural Design', checked: true },
          { label: 'Interior Architecture', checked: true },
          { label: 'Urban Planning', checked: false },
          { label: 'Turnkey Execution', checked: false },
          { label: 'Landscape Design', checked: false },
          { label: '3D BIM Modeling', checked: false }
        ]
      },
      Interior: {
        nameLabel: 'Studio / Firm Name',
        namePlaceholder: 'e.g. Atelier Lumina Interiors',
        ownerLabel: 'Principal Designer',
        ownerPlaceholder: 'e.g. Ananya Verma',
        specialtyLabel: 'Specialty',
        specialties: ['Residential', 'Commercial', 'Hospitality', 'Turnkey'],
        credLabel: 'IIID / Reg. ID or Portfolio URL',
        credPlaceholder: 'IIID-GJ-XXXX or https://portfolio.com',
        credHint: 'Optional — enter IIID ID, GSTIN, or portfolio website link.',
        servicesLabel: 'Services Offered',
        services: [
          { label: 'Space Planning', checked: true },
          { label: '3D Visualization', checked: true },
          { label: 'Turnkey Execution', checked: false },
          { label: 'Custom Furniture', checked: false }
        ]
      },
      Supplier: {
        nameLabel: 'Supplier / Brand Name',
        namePlaceholder: 'e.g. Monarch Stone & Tiles',
        ownerLabel: 'Primary Contact Person',
        ownerPlaceholder: 'e.g. Rajesh Agarwal',
        specialtyLabel: 'Material Category',
        specialties: ['Stone & Marble', 'Lighting', 'Timber & Veneer', 'Glass & Facade', 'Sanitaryware'],
        credLabel: 'Gov. Tax ID (GST / VAT / EIN)',
        credPlaceholder: 'GSTIN / VAT / TRN / EIN (Optional)',
        credHint: 'Optional — global tax or trade registration identifier.',
        servicesLabel: 'Supply Scope',
        services: [
          { label: 'Bulk B2B Supply', checked: true },
          { label: 'Architect Spec Samples', checked: true },
          { label: 'Pan-Country Delivery', checked: false },
          { label: 'Custom Fabrication', checked: false }
        ]
      }
    };

    function getActiveRole() {
      return (roleInput && ROLE_CONFIGS[roleInput.value]) ? roleInput.value : 'Architect';
    }

    function applyFeeModeState() {
      var isAsk = feeModeSelect && feeModeSelect.value === 'ask';
      if (feeRow) feeRow.classList.toggle('is-ask-only', isAsk);
      if (feeInput) {
        feeInput.classList.toggle('is-hidden', isAsk);
        feeInput.disabled = isAsk;
        if (isAsk) feeInput.value = '';
      }
      if (askPriceNote) {
        askPriceNote.classList.toggle('is-hidden', !isAsk);
      }
    }

    function applyRoleConfig(roleName) {
      var role = ROLE_CONFIGS[roleName] ? roleName : 'Architect';
      var cfg = ROLE_CONFIGS[role];
      if (roleInput) roleInput.value = role;

      Array.prototype.forEach.call(roleTabs, function (tab) {
        var active = tab.getAttribute('data-role') === role;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (nameLabel) nameLabel.textContent = cfg.nameLabel;
      if (nameInput) nameInput.placeholder = cfg.namePlaceholder;
      if (ownerLabel) ownerLabel.textContent = cfg.ownerLabel;
      if (ownerInput) ownerInput.placeholder = cfg.ownerPlaceholder;

      var hasSpecialty = cfg.specialties.length > 0;
      if (metaGrid) {
        metaGrid.classList.toggle('studio-form-grid-3', hasSpecialty);
        metaGrid.classList.toggle('studio-form-grid-2', !hasSpecialty);
      }
      if (specialtyWrap) specialtyWrap.classList.toggle('is-hidden', !hasSpecialty);
      if (specialtyLabel && cfg.specialtyLabel) specialtyLabel.textContent = cfg.specialtyLabel;
      if (specialtySelect) {
        specialtySelect.innerHTML = '';
        cfg.specialties.forEach(function (sp) {
          var opt = document.createElement('option');
          opt.value = sp;
          opt.textContent = sp;
          specialtySelect.appendChild(opt);
        });
      }

      if (servicesLabel) servicesLabel.textContent = cfg.servicesLabel;
      if (servicePillsWrap) {
        servicePillsWrap.innerHTML = cfg.services.map(function (svc) {
          return '<label class="service-pill-option"><input type="checkbox" name="services" value="' +
            escapeHtmlText(svc.label) + '"' + (svc.checked ? ' checked' : '') + ' /><span>' +
            escapeHtmlText(svc.label) + '</span></label>';
        }).join('');
      }

      applyCountryRule(countrySelect ? countrySelect.value : 'India');
    }

    function applyCountryRule(countryName) {
      var role = getActiveRole();
      var rule = countryRulesMap[String(countryName || '').toLowerCase()] || null;
      var rawCurrencySymbol = (rule && rule.currency_symbol) ? rule.currency_symbol : '';
      var currencySymbol = rawCurrencySymbol ? cleanCurrencySymbol(rawCurrencySymbol, countryName) : '';
      var currencyCode = (rule && rule.currency_code) ? rule.currency_code : '';

      if (role === 'Architect') {
        var title = (rule && rule.license_title) ? rule.license_title : 'Statutory License No. (COA / AIA / RIBA)';
        var example = (rule && rule.example_code) ? rule.example_code : 'COA/2020/XXXXX';
        if (licenseLabel) licenseLabel.textContent = title;
        if (licenseInput) {
          licenseInput.required = false;
          licenseInput.placeholder = example;
        }
        if (licenseHint) {
          licenseHint.textContent = 'Optional — enter ' + (rule ? rule.country_name : countryName) + ' license number if available.';
        }
      } else {
        var cfg = ROLE_CONFIGS[role];
        if (licenseLabel) licenseLabel.textContent = cfg.credLabel;
        if (licenseInput) {
          licenseInput.required = false;
          licenseInput.placeholder = cfg.credPlaceholder;
        }
        if (licenseHint) licenseHint.textContent = cfg.credHint;
      }

      if (licenseReqBadge) {
        licenseReqBadge.textContent = 'Optional';
        licenseReqBadge.classList.add('is-optional');
      }
      if (feeCurrencyHint) {
        feeCurrencyHint.textContent = (currencyCode || currencySymbol)
          ? '(' + [currencyCode, currencySymbol].filter(Boolean).join(' ') + ')'
          : '';
      }
      if (feeInput) {
        feeInput.placeholder = '150';
      }
    }

    function renderTurnstileWidget(attempt) {
      if (!turnstileConfig.enabled || !turnstileConfig.sitekey || !turnstileSection || !turnstileWrap) return;
      turnstileSection.classList.remove('is-hidden');

      if (window.turnstile && typeof window.turnstile.render === 'function') {
        if (turnstileWidgetId !== null) {
          try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
          return;
        }
        turnstileWrap.innerHTML = '';
        turnstileWidgetId = window.turnstile.render(turnstileWrap, {
          sitekey: turnstileConfig.sitekey,
          theme: turnstileConfig.theme || 'light',
          action: 'studio_submit',
          callback: function (token) {
            turnstileToken = token || '';
            showFormAlert('');
          },
          'expired-callback': function () {
            turnstileToken = '';
          },
          'error-callback': function () {
            turnstileToken = '';
          }
        });
        return;
      }

      if ((attempt || 0) < 25) {
        setTimeout(function () {
          renderTurnstileWidget((attempt || 0) + 1);
        }, 200);
      }
    }

    function loadRulesAndSecurity() {
      if (rulesLoaded) {
        renderTurnstileWidget(0);
        return Promise.resolve();
      }
      if (rulesLoadingPromise) return rulesLoadingPromise;

      rulesLoadingPromise = fetch('/api/public/country-rules')
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          rulesLoaded = true;
          if (!data) return;

          var countries = Array.isArray(data.countries) ? data.countries : [];
          if (countries.length && countrySelect) {
            var currentVal = countrySelect.value || 'India';
            countrySelect.innerHTML = '';
            countries.forEach(function (c) {
              countryRulesMap[String(c.country_name || '').toLowerCase()] = c;
              var opt = document.createElement('option');
              opt.value = c.country_name;
              var currSym = cleanCurrencySymbol(c.currency_symbol, c.country_name);
              var currLabel = [c.currency_code, currSym].filter(Boolean).join(' ');
              opt.textContent = currLabel ? (c.country_name + ' (' + currLabel + ')') : c.country_name;
              countrySelect.appendChild(opt);
            });
            if (countryRulesMap[currentVal.toLowerCase()]) {
              countrySelect.value = countryRulesMap[currentVal.toLowerCase()].country_name;
            } else if (countryRulesMap['india']) {
              countrySelect.value = 'India';
            }
            applyCountryRule(countrySelect.value);
          }

          if (data.turnstile && data.turnstile.enabled && data.turnstile.sitekey) {
            turnstileConfig = data.turnstile;
            renderTurnstileWidget(0);
          }
        })
        .catch(function () {
          rulesLoadingPromise = null;
        });

      return rulesLoadingPromise;
    }

    function resetModalToForm() {
      form.reset();
      if (dpdpCheckbox) dpdpCheckbox.checked = false;
      turnstileToken = '';
      clearEmailVerificationState();
      if (otpCooldownTimer) {
        clearInterval(otpCooldownTimer);
        otpCooldownTimer = null;
      }
      if (sendOtpBtn) {
        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = 'Send OTP';
      }
      if (otpInput) otpInput.value = '';
      if (otpRow) otpRow.classList.add('is-hidden');
      setOtpStatus('', '');
      showFormAlert('');
      form.classList.remove('is-hidden');
      if (successBox) successBox.classList.add('is-hidden');
      if (feeModeSelect) feeModeSelect.value = 'open';
      applyFeeModeState();
      applyRoleConfig('Architect');
      if (turnstileWidgetId !== null && window.turnstile) {
        try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
      }
    }

    function openModal() {
      modal.classList.remove('is-hidden');
      document.body.style.overflow = 'hidden';
      showFormAlert('');
      loadRulesAndSecurity();
    }

    function closeModal() {
      modal.classList.add('is-hidden');
      document.body.style.overflow = '';
    }

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        resetModalToForm();
        closeModal();
      });
    }
    if (resetBtn) resetBtn.addEventListener('click', resetModalToForm);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.classList.contains('is-hidden')) {
        closeModal();
      }
    });

    if (countrySelect) {
      countrySelect.addEventListener('change', function () {
        applyCountryRule(countrySelect.value);
      });
    }

    Array.prototype.forEach.call(roleTabs, function (tab) {
      tab.addEventListener('click', function () {
        applyRoleConfig(tab.getAttribute('data-role') || 'Architect');
      });
    });

    if (feeModeSelect) {
      feeModeSelect.addEventListener('change', applyFeeModeState);
      applyFeeModeState();
    }

    if (emailInput) {
      emailInput.addEventListener('input', function () {
        var current = emailInput.value.trim().toLowerCase();
        if (verifiedEmail && current !== verifiedEmail) {
          clearEmailVerificationState();
          if (sendOtpBtn && !otpCooldownTimer) sendOtpBtn.textContent = 'Send OTP';
          setOtpStatus('Email changed — please verify the new email via OTP.', '');
        }
      });
    }

    if (sendOtpBtn) {
      sendOtpBtn.addEventListener('click', function () {
        showFormAlert('');
        var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();
        if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          setOtpStatus('Enter a valid Contact Email first.', 'error');
          if (emailInput) emailInput.focus();
          return;
        }

        clearEmailVerificationState();
        sendOtpBtn.disabled = true;
        sendOtpBtn.textContent = 'Sending...';
        setOtpStatus('Sending 6-digit verification code...', '');

        fetch('/api/public/send-studio-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailVal })
        })
          .then(function (res) {
            return res.json().then(function (payload) {
              return { ok: res.ok, payload: payload };
            });
          })
          .then(function (result) {
            if (!result.ok || !result.payload || !result.payload.ok) {
              throw new Error((result.payload && result.payload.error) || 'Failed to send OTP.');
            }
            if (otpRow) otpRow.classList.remove('is-hidden');
            if (otpInput) {
              otpInput.value = result.payload.devOtp ? result.payload.devOtp : '';
              otpInput.focus();
            }
            var infoMsg = 'OTP sent to ' + (result.payload.maskedEmail || emailVal) + '. Valid for 10 minutes.';
            if (result.payload.devOtp) {
              infoMsg += ' (Local OTP: ' + result.payload.devOtp + ')';
            }
            setOtpStatus(infoMsg, '');
            startOtpCooldown(60);
          })
          .catch(function (err) {
            sendOtpBtn.disabled = false;
            sendOtpBtn.textContent = 'Send OTP';
            setOtpStatus(err && err.message ? err.message : 'Unable to send OTP.', 'error');
          });
      });
    }

    if (verifyOtpBtn) {
      verifyOtpBtn.addEventListener('click', function () {
        showFormAlert('');
        var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();
        var otpVal = (otpInput ? otpInput.value : '').trim();
        if (!/^\d{6}$/.test(otpVal)) {
          setOtpStatus('Enter the 6-digit OTP code from your email.', 'error');
          if (otpInput) otpInput.focus();
          return;
        }

        verifyOtpBtn.disabled = true;
        verifyOtpBtn.textContent = 'Verifying...';

        fetch('/api/public/verify-studio-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailVal, otp: otpVal })
        })
          .then(function (res) {
            return res.json().then(function (payload) {
              return { ok: res.ok, payload: payload };
            });
          })
          .then(function (result) {
            if (!result.ok || !result.payload || !result.payload.emailVerificationToken) {
              throw new Error((result.payload && result.payload.error) || 'OTP verification failed.');
            }
            verifiedEmail = result.payload.email || emailVal;
            emailVerificationToken = result.payload.emailVerificationToken;
            if (otpCooldownTimer) {
              clearInterval(otpCooldownTimer);
              otpCooldownTimer = null;
            }
            if (sendOtpBtn) {
              sendOtpBtn.disabled = true;
              sendOtpBtn.textContent = 'Verified';
            }
            if (otpRow) otpRow.classList.add('is-hidden');
            if (emailVerifiedBadge) emailVerifiedBadge.classList.remove('is-hidden');
            setOtpStatus('Email verified! Complete the remaining details and submit.', 'success');
          })
          .catch(function (err) {
            setOtpStatus(err && err.message ? err.message : 'Invalid OTP code.', 'error');
          })
          .finally(function () {
            verifyOtpBtn.disabled = false;
            verifyOtpBtn.textContent = 'Verify OTP';
          });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showFormAlert('');

      var roleVal = getActiveRole();
      var nameVal = ((document.getElementById('studioNameInput') || {}).value || '').trim();
      var ownerVal = ((document.getElementById('studioOwnerInput') || {}).value || '').trim();
      var specialtyVal = (specialtySelect && !specialtyWrap.classList.contains('is-hidden'))
        ? specialtySelect.value
        : '';
      var feeModeVal = (feeModeSelect && feeModeSelect.value === 'ask') ? 'ask' : 'open';
      var rawFeeVal = feeModeVal === 'ask' ? '' : ((feeInput || {}).value || '').trim();
      var licenseVal = (licenseInput ? licenseInput.value : '').trim();
      var countryVal = (countrySelect ? countrySelect.value : 'India').trim();
      var stateVal = ((document.getElementById('studioStateInput') || {}).value || '').trim();
      var cityVal = ((document.getElementById('studioCityInput') || {}).value || '').trim();
      var websiteVal = ((document.getElementById('studioWebsiteInput') || {}).value || '').trim();
      var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();

      if (!nameVal || !countryVal || !cityVal) {
        showFormAlert((nameLabel ? nameLabel.textContent : 'Studio / Firm Name') + ', Country, and City are required.');
        return;
      }
      if (websiteVal && !/^https?:\/\//i.test(websiteVal)) {
        showFormAlert('Official Website URL must start with https:// or http://.');
        return;
      }
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showFormAlert('Please enter a valid Contact Email address.');
        return;
      }
      if (!emailVerificationToken || verifiedEmail !== emailVal) {
        showFormAlert('Please click Send OTP and verify your Contact Email before submitting.');
        return;
      }
      if (turnstileConfig.enabled && !turnstileToken) {
        showFormAlert('Please complete the human verification check.');
        return;
      }
      if (!dpdpCheckbox || !dpdpCheckbox.checked) {
        showFormAlert('Please check the DPDP Act 2023 consent box before submitting.');
        return;
      }

      var selectedServices = Array.prototype.slice.call(
        form.querySelectorAll('input[name="services"]:checked')
      ).map(function (cb) { return cb.value; });

      var feeDisplayVal = feeModeVal === 'ask'
        ? 'Ask for Price'
        : (rawFeeVal ? formatStudioFeeDisplay(rawFeeVal, countryVal) : 'Ask for Price');

      var originalText = submitBtn ? submitBtn.textContent : 'Submit Studio for Review';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      fetch('/api/public/submit-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: roleVal,
          name: nameVal,
          owner_name: ownerVal,
          specialty: specialtyVal,
          email: emailVal,
          emailVerificationToken: emailVerificationToken,
          website: websiteVal,
          fee_mode: feeModeVal,
          fee_display: feeDisplayVal,
          license_number: licenseVal,
          country: countryVal,
          state: stateVal,
          city: cityVal,
          services: selectedServices,
          dpdpConsent: true,
          turnstileToken: turnstileToken
        })
      })
        .then(function (res) {
          return res.json().then(function (payload) {
            return { ok: res.ok, payload: payload };
          });
        })
        .then(function (result) {
          if (!result.ok || !result.payload || !result.payload.ok) {
            throw new Error((result.payload && result.payload.error) || 'Submission failed. Please check your details.');
          }
          if (successRef) successRef.textContent = result.payload.referenceId || 'SUB-PENDING';
          if (successVersion) successVersion.textContent = result.payload.dpdpConsentVersion || '2026-v1';
          form.classList.add('is-hidden');
          if (successBox) successBox.classList.remove('is-hidden');
          if (turnstileWidgetId !== null && window.turnstile) {
            try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
          }
          turnstileToken = '';
        })
        .catch(function (err) {
          showFormAlert(err && err.message ? err.message : 'Unable to submit right now. Please try again.');
          if (turnstileWidgetId !== null && window.turnstile) {
            try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
          }
          turnstileToken = '';
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
          }
        });
    });

    if (window.location.hash === '#submit-studio') {
      openModal();
    }
  }

  if (typeof window.renderFrontendShell === 'function') {
    window.renderFrontendShell('explore');
  }

  bindEvents();
  populateCityOptions('ALL');
  renderHeroSpotlight(null);
  initInteractiveGlobe();
  initHeroGeolocation();
  loadGlobeCountriesFromBackend();
  initSubmitStudioModal();
  initMap();
  updateDirectory();
  renderLandingNews();
  if (window.lucide) lucide.createIcons();
})();
