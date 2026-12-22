/* ==========================================================================
   ArchSaga Architects Directory — Editorial 13-Section Controllers
   ========================================================================== */
(function () {
  'use strict';

  var DIRECTORY_STUDIOS = [];
  var PROVIDERS_LOADED = false;

  function mountArchSagaDirectory(root) {
    root = root || document;
    var clean = [];
    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var on = function (el, ev, fn, opts) {
      if (!el) return;
      el.addEventListener(ev, fn, opts);
      clean.push(function () { el.removeEventListener(ev, fn, opts); });
    };

    // 1. Adaptive Header Theme (Dark Hero / Dark Sections vs Light Editorial Sections)
    var nav = q('.site-nav');
    if (nav) {
      var pending = false;
      var updateNavTheme = function () {
        pending = false;
        var y = nav.getBoundingClientRect().bottom;
        var sections = qa('[data-nav-theme]');
        var active = null;
        for (var i = 0; i < sections.length; i++) {
          var r = sections[i].getBoundingClientRect();
          if (r.top <= y && r.bottom > y) {
            active = sections[i];
            break;
          }
        }
        nav.classList.toggle('is-light', active && active.dataset.navTheme === 'light');
      };
      var onScrollOrResize = function () {
        if (!pending) {
          pending = true;
          requestAnimationFrame(updateNavTheme);
        }
      };
      on(window, 'scroll', onScrollOrResize, { passive: true });
      on(window, 'resize', onScrollOrResize);
      updateNavTheme();
    }

    // 2. Mobile Menu Drawer
    var toggle = q('[data-menu-toggle]');
    var menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
    if (toggle && menu) {
      var prevFocus = null;
      var setMenu = function (open) {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('menu-open', open);
        if (open) {
          prevFocus = document.activeElement;
          var firstFocusable = menu.querySelector('button, a, input');
          if (firstFocusable) firstFocusable.focus();
        } else if (prevFocus) {
          prevFocus.focus();
        }
      };
      on(toggle, 'click', function () { setMenu(menu.hidden); });
      on(menu.querySelector('[data-menu-close]'), 'click', function () { setMenu(false); });
      on(menu, 'click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
      on(document, 'keydown', function (e) {
        if (menu.hidden) return;
        if (e.key === 'Escape') setMenu(false);
      });
      var mq = window.matchMedia('(min-width: 810px)');
      on(mq, 'change', function (e) {
        if (e.matches && !menu.hidden) setMenu(false);
      });
    }

    // 3. Exclusive FAQ Accordion
    qa('[data-accordion]').forEach(function (group) {
      group.querySelectorAll('.accordion-trigger').forEach(function (btn) {
        on(btn, 'click', function () {
          var panel = document.getElementById(btn.getAttribute('aria-controls'));
          if (!panel) return;
          var open = btn.getAttribute('aria-expanded') !== 'true';
          if (open && group.hasAttribute('data-exclusive')) {
            group.querySelectorAll('.accordion-trigger').forEach(function (other) {
              other.setAttribute('aria-expanded', 'false');
              var p = document.getElementById(other.getAttribute('aria-controls'));
              if (p) p.hidden = true;
            });
          }
          btn.setAttribute('aria-expanded', String(open));
          panel.hidden = !open;
        });
      });
    });

    // 4. Multi-Currency / Cadence Switch on Fee Models (INR vs USD)
    qa('[data-billing]').forEach(function (group) {
      group.querySelectorAll('[data-period]').forEach(function (btn) {
        on(btn, 'click', function () {
          var period = btn.dataset.period;
          group.querySelectorAll('[data-period]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          group.querySelectorAll('[data-price]').forEach(function (el) {
            var val = el.dataset[period];
            if (val !== undefined) el.textContent = val;
          });
        });
      });
    });

    // 5. Testimonials Horizontal Carousel
    qa('[data-carousel]').forEach(function (wrap) {
      var rail = wrap.querySelector('.carousel');
      if (!rail) return;
      var move = function (dir) {
        var slide = rail.firstElementChild;
        if (!slide) return;
        var gap = parseFloat(getComputedStyle(rail).gap) || 0;
        rail.scrollBy({
          left: dir * (slide.getBoundingClientRect().width + gap),
          behavior: reduced ? 'instant' : 'smooth'
        });
      };
      on(wrap.querySelector('[data-prev]'), 'click', function () { move(-1); });
      on(wrap.querySelector('[data-next]'), 'click', function () { move(1); });
    });

    // 6. Native Dialog Lightbox (Brief Architecture Walkthrough)
    qa('[data-open-dialog]').forEach(function (btn) {
      on(btn, 'click', function () {
        var dlg = document.getElementById(btn.dataset.openDialog);
        if (dlg && !dlg.open) dlg.showModal();
      });
    });
    qa('dialog').forEach(function (dlg) {
      on(dlg.querySelector('[data-close-dialog]'), 'click', function () { dlg.close(); });
      on(dlg, 'click', function (e) {
        if (e.target !== dlg) return;
        var r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          dlg.close();
        }
      });
    });

    // 7. Interactive Smart Requirement Filter inside Dark Panel (04)
    var filterForm = q('#smartFilterForm');
    var matchGrid = q('#smartMatchGrid');
    var matchCountTextEl = q('#smartMatchCountText');
    var matchNoteEl = q('#smartMatchNote');
    var countrySelect = q('#filterCountry');
    var citySelect = q('#filterCity');
    var searchDirBtn = q('#smartFilterSearchBtn');

    function escHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    if (filterForm && matchGrid) {
      var syncCountriesAndCities = function () {
        if (!countrySelect || !citySelect) return;
        var prevCountry = countrySelect.value || 'ALL';
        var seenC = Object.create(null);
        var countries = [];
        DIRECTORY_STUDIOS.forEach(function (s) {
          if (s.country && !seenC[s.country]) {
            seenC[s.country] = true;
            countries.push(s.country);
          }
        });
        countries.sort();
        countrySelect.innerHTML = '<option value="ALL">All Countries</option>';
        countries.forEach(function (c) {
          var opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          countrySelect.appendChild(opt);
        });
        if (prevCountry !== 'ALL' && seenC[prevCountry]) {
          countrySelect.value = prevCountry;
        } else {
          countrySelect.value = 'ALL';
        }
        syncCitiesForCountry();
      };

      var syncCitiesForCountry = function () {
        if (!countrySelect || !citySelect) return;
        var selectedCountry = countrySelect.value || 'ALL';
        var prevCity = citySelect.value || 'ALL';
        var seen = Object.create(null);
        var cities = [];
        DIRECTORY_STUDIOS.forEach(function (s) {
          if (selectedCountry !== 'ALL' && s.country !== selectedCountry) return;
          if (s.city && !seen[s.city]) {
            seen[s.city] = true;
            cities.push(s.city);
          }
        });
        citySelect.innerHTML = '<option value="ALL">All Cities</option>';
        cities.forEach(function (c) {
          var opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c;
          citySelect.appendChild(opt);
        });
        if (prevCity !== 'ALL' && seen[prevCity]) {
          citySelect.value = prevCity;
        } else {
          citySelect.value = 'ALL';
        }
      };

      var renderMatches = function () {
        var data = new FormData(filterForm);
        var cat = data.get('category') || 'Architect';
        var country = data.get('country') || 'ALL';
        var city = data.get('city') || 'ALL';
        var area = Number(data.get('area')) || 3000;

        if (searchDirBtn) {
          var qs = [];
          if (cat && cat !== 'ALL') qs.push('category=' + encodeURIComponent(cat));
          if (country && country !== 'ALL') qs.push('country=' + encodeURIComponent(country));
          if (city && city !== 'ALL') qs.push('city=' + encodeURIComponent(city));
          searchDirBtn.setAttribute('href', 'directory.html' + (qs.length ? '?' + qs.join('&') : ''));
        }

        var items = DIRECTORY_STUDIOS.filter(function (s) {
          if (cat !== 'ALL' && s.category !== cat) return false;
          if (country !== 'ALL' && s.country !== country) return false;
          if (city !== 'ALL' && s.city !== city) return false;
          return true;
        });

        var unitLabel = cat === 'Supplier' ? 'supplier' : (cat === 'Interior Designer' ? 'designer' : 'architect');
        if (matchCountTextEl) {
          matchCountTextEl.textContent = items.length + ' verified ' + unitLabel + (items.length === 1 ? '' : 's') + ' matched';
        }

        matchGrid.innerHTML = '';
        if (!PROVIDERS_LOADED) {
          var loading = document.createElement('div');
          loading.className = 'dark-studio-card';
          loading.style.gridColumn = '1 / -1';
          loading.innerHTML = '<h3>Loading verified practices…</h3>';
          matchGrid.appendChild(loading);
          if (matchCountTextEl) matchCountTextEl.textContent = 'Loading…';
          return;
        }
        if (items.length === 0) {
          var empty = document.createElement('div');
          empty.className = 'dark-studio-card';
          empty.style.gridColumn = '1 / -1';
          empty.innerHTML =
            '<h3>No ' + unitLabel + 's listed yet</h3>' +
            '<p style="color:rgba(255,255,255,0.7);font-size:14px;">This category is just opening. You can still submit your project requirement below and we will match you as studios join — or <a href="submit-studio.html" style="color:#fff;text-decoration:underline;">register your studio</a> to be listed first.</p>';
          matchGrid.appendChild(empty);
          return;
        }

        items.slice(0, 4).forEach(function (studio) {
          var card = document.createElement('article');
          card.className = 'dark-studio-card';
          var est =
            studio.pricingMode === 'Open Rate' && studio.rateInr > 0
              ? (studio.currency || 'INR') + ' ' + (studio.rateInr * area).toLocaleString('en-US')
              : 'Custom Proposal';

          var secondLabel = studio.category === 'Supplier' ? 'Supply Scope' : 'Est. for ' + area.toLocaleString('en-US') + ' sq.ft';
          var secondValue = studio.category === 'Supplier' ? studio.rateLabel : est;
          var firstLabel = studio.category === 'Supplier' ? 'Store Type' : 'Fee Model';
          var firstValue = studio.category === 'Supplier' ? studio.credential : studio.rateLabel;

          card.innerHTML =
            '<div class="dark-studio-top">' +
            '  <div class="studio-monogram-box">' + escHtml(studio.monogram) + '</div>' +
            '  <span class="studio-verified-pill">' + escHtml(studio.credential) + '</span>' +
            '</div>' +
            '<div>' +
            '  <h3 style="font-size:18px;font-weight:500;">' + escHtml(studio.name) + '</h3>' +
            '  <p style="font-size:13.5px;color:rgba(255,255,255,0.68);margin-top:4px;">' + escHtml(studio.city) + ', ' + escHtml(studio.country) + '</p>' +
            '</div>' +
            '<div class="dark-studio-meta">' +
            '  <div><span>' + escHtml(firstLabel) + '</span><strong>' + escHtml(firstValue) + '</strong></div>' +
            '  <div><span>' + escHtml(secondLabel) + '</span><strong>' + escHtml(secondValue) + '</strong></div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
            '  <span style="font-size:12.5px;color:rgba(255,255,255,0.65);">' + escHtml(studio.services) + '</span>' +
            '  <a href="#contact" class="studio-select-link" data-studio-name="' + escHtml(studio.name) + '" data-studio-cat="' + escHtml(studio.category) + '" style="padding:8px 14px;border-radius:999px;background:#ffffff;color:#111111;font-size:12.5px;font-weight:600;white-space:nowrap;">Select &rarr;</a>' +
            '</div>';
          matchGrid.appendChild(card);
        });

        matchGrid.querySelectorAll('.studio-select-link').forEach(function (link) {
          link.addEventListener('click', function () {
            var reqScope = q('#req-category');
            var reqNotes = q('#req-notes');
            var name = link.getAttribute('data-studio-name');
            var sCat = link.getAttribute('data-studio-cat');
            if (reqScope) reqScope.value = sCat;
            if (reqNotes) reqNotes.value = 'Interested in connecting with ' + name + ' (' + area + ' sq.ft project).';
            if (matchNoteEl) {
              matchNoteEl.hidden = false;
              matchNoteEl.textContent = 'Shortlisted "' + name + '" — prefilled your project requirement form below.';
            }
          });
        });
      };

      var userTouchedFilter = false;
      on(countrySelect, 'change', function () {
        userTouchedFilter = true;
        syncCitiesForCountry();
        renderMatches();
      });
      on(filterForm, 'change', function (e) {
        if (e.target && e.target.id === 'filterCountry') return;
        userTouchedFilter = true;
        renderMatches();
      });
      on(filterForm, 'input', function (e) {
        if (e.target && e.target.name === 'area') renderMatches();
      });
      window.addEventListener('archsaga:geo', function (ev) {
        if (userTouchedFilter || !ev.detail) return;
        var gCountry = ev.detail.country || '';
        var gCity = ev.detail.city || '';
        var changed = false;
        if (gCountry && countrySelect) {
          var hasCountry = Array.prototype.some.call(countrySelect.options, function (o) {
            return o.value.toLowerCase() === gCountry.toLowerCase();
          });
          if (hasCountry) {
            countrySelect.value = Array.prototype.find.call(countrySelect.options, function (o) {
              return o.value.toLowerCase() === gCountry.toLowerCase();
            }).value;
            syncCitiesForCountry();
            changed = true;
          }
        }
        if (gCity && citySelect) {
          var matchCityOpt = Array.prototype.find.call(citySelect.options, function (o) {
            return o.value.toLowerCase() === gCity.toLowerCase();
          });
          if (matchCityOpt) {
            citySelect.value = matchCityOpt.value;
            changed = true;
          }
        }
        if (changed) renderMatches();
      });
      var renderLogoBand = function (providers) {
        var logoGrid = document.getElementById('logoBandGrid');
        if (!logoGrid) return;
        logoGrid.innerHTML = '';
        var list = Array.isArray(providers) ? providers.slice(0, 7) : [];
        list.forEach(function (s) {
          var link = document.createElement('a');
          var rolePage = s.category === 'Supplier' ? '/supplier.html' : (s.category === 'Interior Designer' ? '/interior-designer.html' : '/architect.html');
          link.href = s.profileUrl || (rolePage + '?id=' + encodeURIComponent(s.id));
          link.className = 'logo-tile';
          link.setAttribute('aria-label', s.name);
          if (s.logoUrl) {
            var img = document.createElement('img');
            img.className = 'logo-tile-img';
            img.src = s.logoUrl;
            img.alt = s.name + ' logo';
            link.appendChild(img);
          } else {
            var span = document.createElement('span');
            span.className = 'logo-wordmark';
            span.textContent = (s.name || '').toUpperCase();
            link.appendChild(span);
          }
          logoGrid.appendChild(link);
        });
        var statTile = document.createElement('a');
        statTile.href = 'directory.html?city=ALL';
        statTile.className = 'logo-tile stat-tile';
        var total = Array.isArray(providers) ? providers.length : 0;
        statTile.innerHTML = '<span>Explore Directory</span><div>' + total + ' Verified ' + (total === 1 ? 'Studio' : 'Studios') + ' &rarr;</div>';
        logoGrid.appendChild(statTile);
      };

      fetch('/api/public/providers')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !Array.isArray(data.providers)) return;
          DIRECTORY_STUDIOS = data.providers;
          PROVIDERS_LOADED = true;
          syncCountriesAndCities();
          renderMatches();
          renderLogoBand(data.providers);
        })
        .catch(function () {
          renderLogoBand([]);
        });

      syncCountriesAndCities();
      renderMatches();
    }

    // 8. Section (10) Start Your Project Brief Conversion Form
    var reqForm = q('#requirement-preview-form');
    if (reqForm) {
      var reqFields = reqForm.querySelectorAll('input, select, textarea');
      reqFields.forEach(function (field) {
        on(field, field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input', function () {
          if (field.getAttribute('aria-invalid') === 'true') {
            field.setAttribute('aria-invalid', field.checkValidity() ? 'false' : 'true');
          }
        });
      });

      on(reqForm, 'submit', function (e) {
        e.preventDefault();
        var nameInput = q('#req-name');
        var emailInput = q('#req-email');
        var cityInput = q('#req-city');
        var typologyInput = q('#req-typology');
        var areaInput = q('#req-area');
        var timelineInput = q('#req-timeline');
        var notesInput = q('#req-notes');
        var termsCb = q('#req-terms-check');
        var output = q('#requirement-preview-output');

        output.hidden = true;
        var controls = [nameInput, emailInput, cityInput, areaInput, notesInput, termsCb].filter(Boolean);
        controls.forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });

        var nameVal = nameInput ? nameInput.value.trim() : '';
        var emailVal = emailInput ? emailInput.value.trim() : '';
        var cityVal = cityInput ? cityInput.value.trim() : '';
        var areaVal = areaInput ? areaInput.value.trim() : '';
        var notesVal = notesInput ? notesInput.value.trim() : '';

        var firstInvalid = null;
        var errMsg = '';

        if (nameVal.length < 2) {
          if (nameInput) nameInput.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || nameInput;
          errMsg = errMsg || 'Please enter your full name (at least 2 characters).';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          if (emailInput) emailInput.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || emailInput;
          errMsg = errMsg || 'Please enter a valid email address (for example, name@example.com).';
        }
        if (cityVal.length < 2) {
          if (cityInput) cityInput.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || cityInput;
          errMsg = errMsg || 'Please enter your project city and locality.';
        }
        if (areaVal && !/^[0-9]+$/.test(areaVal)) {
          if (areaInput) areaInput.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || areaInput;
          errMsg = errMsg || 'Please enter estimated area using numbers only (sq.ft).';
        }
        if (notesVal.length < 5) {
          if (notesInput) notesInput.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || notesInput;
          errMsg = errMsg || 'Please describe your project brief and expectations.';
        }
        if (termsCb && !termsCb.checked) {
          termsCb.setAttribute('aria-invalid', 'true');
          firstInvalid = firstInvalid || termsCb;
          errMsg = errMsg || 'Please accept Terms & Policy and Universal Data Policy before submitting.';
        }

        if (firstInvalid) {
          output.className = 'form-preview-result is-error';
          output.textContent = errMsg;
          output.hidden = false;
          firstInvalid.focus();
          return;
        }

        var submitBtn = reqForm.querySelector('button[type="submit"]');
        var origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          var sp = submitBtn.querySelector('span');
          if (sp) sp.textContent = 'Submitting Brief...';
        }

        fetch('/api/public/submit-brief', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            flowType: 'Multi-Provider',
            name: nameVal,
            email: emailVal,
            city: cityVal,
            typology: typologyInput ? typologyInput.value : 'Architectural Design',
            area: areaVal,
            timeline: timelineInput ? timelineInput.value : 'Flexible',
            notes: notesVal,
            dpdpConsent: true
          })
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              if (!r.ok) throw new Error(d.error || 'Unable to submit brief.');
              return d;
            });
          })
          .then(function (d) {
            output.className = 'form-preview-result is-success';
            output.textContent =
              'Brief Submitted (' + (d.leadCode || 'Confirmed') + '): Dispatched directly to ' +
              (d.dispatchedCount || 1) + ' verified practice(s) for ' +
              (typologyInput ? typologyInput.value : 'Project') + ' in ' + cityVal + '. Zero lead auctions.';
            output.hidden = false;
            reqForm.reset();
          })
          .catch(function (err) {
            output.className = 'form-preview-result is-error';
            output.textContent = err.message || 'Unable to submit brief right now.';
            output.hidden = false;
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = origBtnHtml;
            }
          });
      });
    }

    // 9. Reveal Observer & Metric Counters
    var reveal = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.removeAttribute('data-pending');
            reveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    if (!reduced) {
      qa('.reveal').forEach(function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight) {
          el.setAttribute('data-pending', '');
          reveal.observe(el);
        }
      });
      document.documentElement.classList.add('js-ready');
    }

    var counter = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          counter.unobserve(entry.target);
          var end = Number(entry.target.dataset.count);
          var start = performance.now();
          var suffix = entry.target.dataset.suffix || '';
          var decimals = Number(entry.target.dataset.decimals || 0);
          var draw = function (now) {
            var t = reduced ? 1 : Math.min(1, (now - start) / 1200);
            var value = end * (1 - Math.pow(1 - t, 3));
            entry.target.textContent =
              value.toLocaleString('en-US', { maximumFractionDigits: decimals }) + suffix;
            if (t < 1) requestAnimationFrame(draw);
          };
          requestAnimationFrame(draw);
        });
      },
      { threshold: 0.4 }
    );
    qa('[data-count]').forEach(function (el) { counter.observe(el); });

    // 9.5 Circular Scroll-to-Top Button with Live Loading Progress Ring
    var scrollBtn = document.getElementById('scrollTopBtn');
    if (scrollBtn) {
      var ring = scrollBtn.querySelector('.scroll-top-ring');
      var radius = 23;
      var circumference = 2 * Math.PI * radius;
      var scrollTick = false;

      if (ring) {
        ring.style.strokeDasharray = circumference.toFixed(2);
        ring.style.strokeDashoffset = circumference.toFixed(2);
      }

      var updateScrollProgress = function () {
        scrollTick = false;
        var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        var progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

        scrollBtn.classList.toggle('is-visible', scrollTop > 140);
        if (ring) {
          ring.style.strokeDashoffset = (circumference * (1 - progress)).toFixed(2);
        }
      };

      var onScrollProgress = function () {
        if (!scrollTick) {
          scrollTick = true;
          requestAnimationFrame(updateScrollProgress);
        }
      };

      on(window, 'scroll', onScrollProgress, { passive: true });
      on(window, 'resize', onScrollProgress);
      on(scrollBtn, 'click', function () {
        window.scrollTo({
          top: 0,
          behavior: reduced ? 'instant' : 'smooth'
        });
      });

      updateScrollProgress();
    }

    return function () {
      clean.reverse().forEach(function (fn) { fn(); });
      reveal.disconnect();
      counter.disconnect();
      document.documentElement.classList.remove('js-ready');
    };
  }

  // 10. Hero Interactive 3D Globe (D3 Orthographic + TopoJSON, matches index.html)
  function initHeroGlobe() {
    var wrap = document.getElementById('globeWrap');
    var canvas = document.getElementById('archGlobeCanvas');
    if (!wrap || !canvas || typeof d3 === 'undefined') return;

    var ctx = canvas.getContext('2d');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var landFeatures = null;

    var FALLBACK_HUBS = [];

    var COORDS_FALLBACK = {
      India: [78.96, 20.59],
      'United States': [-95.71, 37.09],
      'United Kingdom': [-3.43, 55.37],
      'United Arab Emirates': [53.84, 23.42],
      Singapore: [103.81, 1.35],
      Japan: [138.25, 36.20],
      Canada: [-106.34, 56.13],
      Australia: [133.77, -25.27],
      Germany: [10.45, 51.16]
    };

    var globeStudios = [];
    var globeHubs = FALLBACK_HUBS.slice();
    var activeGlobeCountry = 'India';
    var globeRotation = [-78.96, -12, 0];
    var targetRotation = null;
    var isDraggingGlobe = false;
    var isHoveringGlobe = false;
    var projectedNodes = [];

    function renderSpotlightBoxes(countryFilter) {
      var card = document.getElementById('heroSpotlightCard');
      var logoSlot = document.getElementById('spotlightLogoSlot');
      var nameEl = document.getElementById('spotlightStudioName');
      var locEl = document.getElementById('spotlightStudioLocation');
      if (!card || !logoSlot || !nameEl || !locEl || !globeStudios.length) return;

      var pool = countryFilter
        ? globeStudios.filter(function (s) {
            return String(s.country || '').toLowerCase() === String(countryFilter).toLowerCase();
          })
        : globeStudios;
      if (!pool.length) pool = globeStudios;

      var studio = pool[Math.floor(Math.random() * pool.length)];
      var studioName = studio.name || studio.studio_name || 'ArchSaga Studio';
      var locParts = [studio.city, studio.country].filter(Boolean);
      var locText = locParts.join(', ') || 'Global Network';
      var logoUrl = studio.logo_url || studio.logoUrl || '';
      var initials = studio.monogram || studioName.split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();

      nameEl.textContent = studioName;
      locEl.textContent = locText;
      card.setAttribute('aria-label', studioName + ', ' + locText);
      if (studio.href) card.setAttribute('href', studio.href);

      logoSlot.innerHTML = '';
      if (logoUrl) {
        var img = document.createElement('img');
        img.src = logoUrl;
        img.alt = studioName + ' logo';
        img.addEventListener('error', function () {
          logoSlot.innerHTML = '<span class="spotlight-logo-fallback"></span>';
          logoSlot.firstChild.textContent = initials;
        });
        logoSlot.appendChild(img);
      } else {
        var span = document.createElement('span');
        span.className = 'spotlight-logo-fallback';
        span.textContent = initials;
        logoSlot.appendChild(span);
      }
    }

    renderSpotlightBoxes(activeGlobeCountry);

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
      .then(function (r) { return r.json(); })
      .then(function (world) {
        if (typeof topojson !== 'undefined' && world && world.objects && world.objects.land) {
          landFeatures = topojson.feature(world, world.objects.land);
        }
      })
      .catch(function () {
        landFeatures = null;
      });

    var DEFAULT_SECTION02_STUDIOS = [];

    var LOGO_TRIM_CACHE = Object.create(null);

    function trimLogoWhitespace(img) {
      if (!img || img.dataset.logoTrimmed === '1') return;
      var src = img.currentSrc || img.src;
      if (!src || src.indexOf('data:') === 0) return;
      if (LOGO_TRIM_CACHE[src]) {
        img.dataset.logoTrimmed = '1';
        img.src = LOGO_TRIM_CACHE[src];
        return;
      }
      try {
        var w = img.naturalWidth;
        var h = img.naturalHeight;
        if (!w || !h || w > 2400 || h > 2400) return;
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        var data = ctx.getImageData(0, 0, w, h).data;
        var minX = w, minY = h, maxX = -1, maxY = -1;
        for (var y = 0; y < h; y++) {
          for (var x = 0; x < w; x++) {
            var a = data[(y * w + x) * 4 + 3];
            if (a > 4) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX < minX || maxY < minY) return;
        var cropW = maxX - minX + 1;
        var cropH = maxY - minY + 1;
        if (cropW >= w - 2 && cropH >= h - 2) {
          img.dataset.logoTrimmed = '1';
          return;
        }
        var out = document.createElement('canvas');
        out.width = cropW;
        out.height = cropH;
        out.getContext('2d').drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
        var trimmedUrl = out.toDataURL('image/png');
        LOGO_TRIM_CACHE[src] = trimmedUrl;
        img.dataset.logoTrimmed = '1';
        img.src = trimmedUrl;
      } catch (e) {
        img.dataset.logoTrimmed = '1';
      }
    }

    function renderSection02CityStudios(cityName, liveStudios) {
      var grid = document.getElementById('featuredCityStudiosGrid');
      if (!grid) return;

      var city = (cityName && String(cityName).trim()) || 'Ahmedabad';
      var sec02CityEl = document.getElementById('sec02City');
      var sec02SubCityEl = document.getElementById('sec02SubCity');
      var sec02FooterCityEl = document.getElementById('sec02FooterCity');
      var sec02DirBtn = document.getElementById('sec02DirectoryBtn');

      if (sec02CityEl) sec02CityEl.textContent = city;
      if (sec02SubCityEl) sec02SubCityEl.textContent = city;
      if (sec02FooterCityEl) sec02FooterCityEl.textContent = city;
      if (sec02DirBtn) sec02DirBtn.setAttribute('href', 'directory.html?city=' + encodeURIComponent(city));

      var items = [];
      if (Array.isArray(liveStudios) && liveStudios.length) {
        var matchingCity = liveStudios.filter(function (s) {
          return String(s.city || '').trim().toLowerCase() === city.toLowerCase();
        });
        matchingCity.forEach(function (s) {
          var sName = s.name || s.studio_name || 'Registered Studio';
          items.push({
            name: sName,
            area: [s.city, s.country].filter(Boolean).join(', ') || city,
            price: s.pricing_type === 'Open' && s.rate ? ('Open Rate: ' + s.rate) : (s.pricing_type || 'Ask for Price'),
            note: s.specialty || s.services || 'Verified registered practice in our city directory.',
            logoUrl: s.logo_url || s.logoUrl || '',
            wordmark: (s.monogram || sName).toUpperCase(),
            submark: 'COA Registered',
            href: s.profileUrl || ('/architect.html?id=' + encodeURIComponent(s.id || ''))
          });
        });
      }

      DEFAULT_SECTION02_STUDIOS.forEach(function (fallback) {
        if (items.length >= 10) return;
        var exists = items.some(function (existing) {
          return existing.name.toLowerCase() === fallback.name.toLowerCase();
        });
        if (!exists) {
          var copy = Object.assign({}, fallback);
          if (city.toLowerCase() !== 'ahmedabad') {
            copy.area = city + ' • COA Verified';
          }
          items.push(copy);
        }
      });

      var finalCards = items;
      grid.innerHTML = '';

      if (!finalCards.length) {
        var emptyCityCard = document.createElement('article');
        emptyCityCard.className = 'case-card case-card--logo';
        emptyCityCard.style.gridColumn = '1 / -1';
        var ecCopy = document.createElement('div');
        ecCopy.className = 'copy';
        var ecBody = document.createElement('div');
        ecBody.className = 'studio-card-body';
        var ecH3 = document.createElement('h3');
        ecH3.textContent = 'No verified studios listed in ' + city + ' yet';
        var ecP = document.createElement('p');
        ecP.textContent = 'As soon as practices in ' + city + ' are approved by ArchSaga Admin, they will appear here automatically.';
        ecBody.appendChild(ecH3);
        ecBody.appendChild(ecP);
        ecCopy.appendChild(ecBody);
        emptyCityCard.appendChild(ecCopy);
        grid.appendChild(emptyCityCard);
        return;
      }

      finalCards.forEach(function (studio) {
        var card = document.createElement('article');
        card.className = 'case-card case-card--logo';

        var stage = document.createElement('div');
        stage.className = 'studio-logo-stage';

        if (studio.logoUrl) {
          var img = document.createElement('img');
          img.alt = studio.name + ' logo';
          img.loading = 'lazy';
          img.onload = function () {
            trimLogoWhitespace(img);
          };
          img.onerror = function () {
            stage.innerHTML = '';
            var wm = document.createElement('div');
            wm.className = 'studio-wordmark-tile';
            var st = document.createElement('strong');
            st.textContent = studio.wordmark || studio.name;
            var sp = document.createElement('span');
            sp.textContent = studio.submark || 'COA Registered';
            wm.appendChild(st);
            wm.appendChild(sp);
            stage.appendChild(wm);
          };
          img.src = studio.logoUrl;
          stage.appendChild(img);
        } else {
          var wordmarkBox = document.createElement('div');
          wordmarkBox.className = 'studio-wordmark-tile';
          var strongEl = document.createElement('strong');
          strongEl.textContent = studio.wordmark || studio.name;
          var subEl = document.createElement('span');
          subEl.textContent = studio.submark || 'COA Registered';
          wordmarkBox.appendChild(strongEl);
          wordmarkBox.appendChild(subEl);
          stage.appendChild(wordmarkBox);
        }

        var copyDiv = document.createElement('div');
        copyDiv.className = 'copy';

        var topDiv = document.createElement('div');
        topDiv.className = 'studio-card-body';

        var h3 = document.createElement('h3');
        h3.textContent = studio.name;

        var locDiv = document.createElement('div');
        locDiv.className = 'studio-card-location';
        locDiv.textContent = studio.area;

        var p = document.createElement('p');
        p.textContent = studio.note;

        topDiv.appendChild(h3);
        topDiv.appendChild(locDiv);
        topDiv.appendChild(p);

        var link = document.createElement('a');
        link.className = 'case-link-footer';
        link.href = studio.href || 'architect.html';

        var linkLabel = document.createElement('span');
        linkLabel.textContent = 'View Studio Profile';

        var arrowBox = document.createElement('span');
        arrowBox.className = 'case-link-arrow';
        arrowBox.setAttribute('aria-hidden', 'true');
        arrowBox.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4 10L10 4M10 4H5M10 4V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>';

        link.appendChild(linkLabel);
        link.appendChild(arrowBox);

        copyDiv.appendChild(topDiv);
        copyDiv.appendChild(link);

        card.appendChild(stage);
        card.appendChild(copyDiv);
        grid.appendChild(card);
      });
    }

    function applyHeroGeoCity(cityName) {
      var cityEl = document.getElementById('heroGeoCity');
      if (cityEl && cityName && String(cityName).trim()) {
        cityEl.textContent = String(cityName).trim();
      }
      renderSection02CityStudios(cityName);
    }

    var urlCity = new URLSearchParams(window.location.search).get('city');
    renderSection02CityStudios(urlCity || 'Ahmedabad');
    if (urlCity) applyHeroGeoCity(urlCity);

    function applyRegisteredCounts(counts) {
      if (!counts || typeof counts !== 'object') return;
      var archEl = document.getElementById('metricArchitectsCount');
      var intEl = document.getElementById('metricInteriorsCount');
      var supEl = document.getElementById('metricSuppliersCount');
      if (archEl && counts.architects !== undefined) {
        archEl.dataset.count = String(counts.architects);
        archEl.textContent = Number(counts.architects).toLocaleString('en-US');
      }
      if (intEl && counts.interiorDesigners !== undefined) {
        intEl.dataset.count = String(counts.interiorDesigners);
        intEl.textContent = Number(counts.interiorDesigners).toLocaleString('en-US');
      }
      if (supEl && counts.suppliers !== undefined) {
        supEl.dataset.count = String(counts.suppliers);
        supEl.textContent = Number(counts.suppliers).toLocaleString('en-US');
      }
    }

    fetch('/api/public/globe-countries')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var resolvedCity = urlCity || (data.geo && data.geo.city) || 'Ahmedabad';
        if (!urlCity && data.geo && data.geo.city) {
          applyHeroGeoCity(data.geo.city);
        }
        if (data.geo) {
          try {
            window.dispatchEvent(new CustomEvent('archsaga:geo', { detail: data.geo }));
          } catch (e) {}
        }
        if (data.registeredCounts) {
          applyRegisteredCounts(data.registeredCounts);
        }
        if (Array.isArray(data.studios) && data.studios.length) {
          globeStudios = data.studios;
        }
        renderSection02CityStudios(resolvedCity, globeStudios);
        if (!Array.isArray(data.countries) || !data.countries.length) return;
        var mapped = data.countries
          .map(function (item) {
            var coords = Array.isArray(item.coords) && item.coords.length === 2
              ? item.coords
              : (COORDS_FALLBACK[item.country] || null);
            var n = Number(item.count || 0);
            if (!coords || n <= 0) return null;
            return {
              country: item.country,
              code: item.code || '',
              coords: coords,
              count: n.toLocaleString()
            };
          })
          .filter(Boolean);
        if (mapped.length) {
          globeHubs = mapped;
          var primary = mapped[0];
          activeGlobeCountry = primary.country;
          targetRotation = [-primary.coords[0], -primary.coords[1] + 8, 0];
          renderSpotlightBoxes(activeGlobeCountry);
        }
      })
      .catch(function () {
        // Keep localhost fallback hubs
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
        activeGlobeCountry = hit.country;
        targetRotation = [-hit.coords[0], -hit.coords[1] + 8, 0];
        renderSpotlightBoxes(hit.country);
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

      if (w > 0 && h > 0) {
        var radius = Math.min(w, h) * 0.48;
        var cx = w * 0.5;
        var cy = h * 0.5;

        if (targetRotation) {
          globeRotation[0] += (targetRotation[0] - globeRotation[0]) * 0.08;
          globeRotation[1] += (targetRotation[1] - globeRotation[1]) * 0.08;
          if (Math.abs(targetRotation[0] - globeRotation[0]) < 0.2) targetRotation = null;
        } else if (!reduced && !isDraggingGlobe && !isHoveringGlobe) {
          globeRotation[0] = (globeRotation[0] + 0.14) % 360;
        }

        ctx.clearRect(0, 0, w, h);

        var projection = d3.geoOrthographic()
          .scale(radius)
          .translate([cx, cy])
          .clipAngle(90)
          .rotate(globeRotation);

        var path = d3.geoPath(projection, ctx);

        ctx.beginPath();
        path({ type: 'Sphere' });
        ctx.fillStyle = '#4A5D4E';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.0;
        ctx.stroke();

        var graticule = d3.geoGraticule10();
        ctx.beginPath();
        path(graticule);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
        ctx.lineWidth = 0.65;
        ctx.stroke();

        if (landFeatures) {
          ctx.beginPath();
          path(landFeatures);
          ctx.fillStyle = '#4A5D4E';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        var activeHub = globeHubs.find(function (hb) {
          return hb.country === activeGlobeCountry;
        }) || globeHubs[0] || null;

        if (activeHub) {
          globeHubs.forEach(function (hub) {
            if (hub.country === activeHub.country) return;
            ctx.beginPath();
            path({ type: 'LineString', coordinates: [activeHub.coords, hub.coords] });
            ctx.strokeStyle = 'rgba(233, 110, 40, 0.42)';
            ctx.lineWidth = 1.15;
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

          if (isActive && !reduced) {
            var pulse = 8 + Math.sin(now * 0.005) * 3.5;
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], pulse, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(233, 110, 40, 0.28)';
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(pt[0], pt[1], isActive ? 5.4 : 3.8, 0, Math.PI * 2);
          ctx.fillStyle = isActive ? '#E96E28' : '#10B981';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          var labelX = pt[0] + 10;
          var labelY = pt[1] - 12;

          ctx.beginPath();
          ctx.moveTo(pt[0], pt[1] - 4);
          ctx.lineTo(pt[0], labelY - 8);
          ctx.strokeStyle = isActive ? '#E96E28' : 'rgba(255, 255, 255, 0.36)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = '600 11.5px "satoshi", "Satoshi", sans-serif';
          ctx.fillStyle = isActive ? '#FDBA8C' : '#6EE7B7';
          ctx.fillText(hub.count, labelX, labelY);

          var countWidth = ctx.measureText(hub.count).width;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fillText('|', labelX + countWidth + 5, labelY);

          ctx.font = isActive ? '600 12px "satoshi", "Satoshi", sans-serif' : '500 11.5px "satoshi", "Satoshi", sans-serif';
          ctx.fillStyle = isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.82)';
          ctx.fillText(hub.country, labelX + countWidth + 12, labelY);
        });
      }

      requestAnimationFrame(drawFrame);
    }

    requestAnimationFrame(drawFrame);
  }

  function loadLayoutComponents() {
    var mounts = Array.prototype.slice.call(document.querySelectorAll('[data-component]'));
    if (!mounts.length) return Promise.resolve();
    return Promise.all(
      mounts.map(function (el) {
        var url = el.getAttribute('data-component');
        if (!url) return Promise.resolve();
        return fetch(url)
          .then(function (res) { return res.ok ? res.text() : ''; })
          .then(function (html) {
            if (html && el.parentNode) {
              el.outerHTML = html;
            }
          })
          .catch(function () {
            // Keep rest of homepage interactive if component fetch is blocked
          });
      })
    ).then(function () {
      var page = (window.location.pathname.split('/').pop() || 'archsaga-01.html').toLowerCase();
      document.querySelectorAll('.nav-pill a, .menu-links a').forEach(function (a) {
        var href = (a.getAttribute('href') || '').split('#')[0].split('?')[0].toLowerCase();
        if (href && href === page) {
          a.setAttribute('aria-current', 'page');
        }
      });

      var cityWrap = document.getElementById('navCityWrap');
      var cityTrigger = document.getElementById('navCityTrigger');
      var cityMenu = document.getElementById('navCityMenu');
      var cityLabel = document.getElementById('navCityLabel');
      if (cityWrap && cityTrigger && cityMenu) {
        var cityParam = new URLSearchParams(window.location.search).get('city');
        if (cityParam && cityParam.toLowerCase() !== 'all') {
          var cleanCity = cityParam.trim();
          cityMenu.querySelectorAll('[data-nav-city]').forEach(function (link) {
            var val = link.getAttribute('data-nav-city') || '';
            if (val.toLowerCase() === cleanCity.toLowerCase()) {
              link.classList.add('is-active');
              link.setAttribute('aria-current', 'true');
              if (cityLabel) cityLabel.textContent = val;
            }
          });
        }

        var setCityOpen = function (open) {
          cityMenu.hidden = !open;
          cityTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        cityTrigger.addEventListener('click', function (e) {
          e.stopPropagation();
          var am = document.getElementById('navAccountMenu');
          var at = document.getElementById('navAccountTrigger');
          if (am && !am.hidden) {
            am.hidden = true;
            if (at) at.setAttribute('aria-expanded', 'false');
          }
          setCityOpen(cityMenu.hidden);
        });

        document.addEventListener('click', function (e) {
          if (!cityMenu.hidden && !cityWrap.contains(e.target)) {
            setCityOpen(false);
          }
        });

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && !cityMenu.hidden) {
            setCityOpen(false);
            cityTrigger.focus();
          }
        });

        cityMenu.addEventListener('click', function (e) {
          if (e.target && e.target.closest('a')) {
            setCityOpen(false);
          }
        });

        // Sync live D1 approved cities & counts into Header Cities dropdown (no dummy cities)
        fetch('/api/public/cities')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            var indiaGroup = document.getElementById('navIndiaCitiesGroup');
            var globalGroup = document.getElementById('navGlobalCitiesGroup');
            var indiaGrid = document.getElementById('navIndiaCitiesGrid');
            var globalGrid = document.getElementById('navGlobalCitiesGrid');
            var emptyNote = document.getElementById('navCitiesEmpty');
            if (!indiaGrid || !globalGrid) return;

            indiaGrid.innerHTML = '';
            globalGrid.innerHTML = '';
            var list = (data && Array.isArray(data.cities)) ? data.cities : [];
            var geoCity = (data && data.geo && data.geo.city) ? String(data.geo.city).trim().toLowerCase() : '';
            var currentParam = (new URLSearchParams(window.location.search).get('city') || '').trim().toLowerCase();
            var indiaCount = 0;
            var globalCount = 0;

            list.forEach(function (item) {
              var cName = String(item.city || '').trim();
              if (!cName) return;
              var isIndia = String(item.country || '').toLowerCase() === 'india';
              var targetGrid = isIndia ? indiaGrid : globalGrid;
              var link = document.createElement('a');
              link.href = 'directory.html?city=' + encodeURIComponent(cName);
              link.setAttribute('data-nav-city', cName);
              var nameSpan = document.createElement('span');
              nameSpan.textContent = cName;
              var cnt = document.createElement('span');
              cnt.className = 'nav-city-count';
              cnt.textContent = String(item.count || 0);
              link.appendChild(nameSpan);
              link.appendChild(cnt);
              if (currentParam && currentParam === cName.toLowerCase()) {
                link.classList.add('is-active');
                link.setAttribute('aria-current', 'true');
                if (cityLabel) cityLabel.textContent = cName;
              }
              if (geoCity && cName.toLowerCase() === geoCity) {
                link.setAttribute('data-geo-match', 'true');
              }
              targetGrid.appendChild(link);
              if (isIndia) indiaCount += 1;
              else globalCount += 1;
            });

            if (indiaGroup) indiaGroup.hidden = indiaCount === 0;
            if (globalGroup) globalGroup.hidden = globalCount === 0;
            if (emptyNote) {
              if (list.length > 0) {
                emptyNote.hidden = true;
              } else {
                emptyNote.hidden = false;
                emptyNote.textContent = 'No verified cities listed yet.';
              }
            }
          })
          .catch(function () {
            var emptyNote = document.getElementById('navCitiesEmpty');
            if (emptyNote) {
              emptyNote.hidden = false;
              emptyNote.textContent = 'No verified cities listed yet.';
            }
          });
      }

      // Swap Login button -> Round Profile Avatar Dropdown when Studio session is active
      var loginBtn = document.getElementById('navLoginBtn');
      var accWrap = document.getElementById('navAccountWrap');
      var accTrigger = document.getElementById('navAccountTrigger');
      var accMenu = document.getElementById('navAccountMenu');
      var accAvatar = document.getElementById('navAccountAvatar');
      var accName = document.getElementById('navAccountName');
      var accMeta = document.getElementById('navAccountMeta');
      var accEmail = document.getElementById('navAccountEmail');
      var accPublicLink = document.getElementById('navAccountPublicLink');
      var accLogoutBtn = document.getElementById('navAccountLogoutBtn');

      if (accWrap && accTrigger && accMenu) {
        var setAccOpen = function (open) {
          accMenu.hidden = !open;
          accTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        accTrigger.addEventListener('click', function (e) {
          e.stopPropagation();
          if (cityMenu && !cityMenu.hidden) {
            cityMenu.hidden = true;
            if (cityTrigger) cityTrigger.setAttribute('aria-expanded', 'false');
          }
          setAccOpen(accMenu.hidden);
        });

        document.addEventListener('click', function (e) {
          if (!accMenu.hidden && !accWrap.contains(e.target)) {
            setAccOpen(false);
          }
        });

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && !accMenu.hidden) {
            setAccOpen(false);
            accTrigger.focus();
          }
        });

        if (accLogoutBtn) {
          accLogoutBtn.addEventListener('click', function () {
            accLogoutBtn.disabled = true;
            try { sessionStorage.removeItem('archsaga_studio_dash_state_v1'); } catch (err) {}
            fetch('/api/studio/auth/logout', { method: 'POST', credentials: 'same-origin' })
              .finally(function () {
                setAccOpen(false);
                accWrap.hidden = true;
                if (loginBtn) loginBtn.hidden = false;
                accLogoutBtn.disabled = false;
              });
          });
        }

        fetch('/api/studio/auth/session', { credentials: 'same-origin' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data || !data.authenticated || !data.studio) return;
            var st = data.studio;
            var sName = st.name || 'Studio Account';
            var initials = sName.trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase() || 'AS';

            if (accName) accName.textContent = sName;
            if (accMeta) accMeta.textContent = [st.category, st.city].filter(Boolean).join(' • ') || 'Verified Practice';
            if (accEmail) accEmail.textContent = st.email || '';

            if (accAvatar) {
              accAvatar.textContent = '';
              if (st.logoUrl) {
                var img = document.createElement('img');
                img.src = st.logoUrl;
                img.alt = sName;
                img.onerror = function () { accAvatar.textContent = initials; };
                accAvatar.appendChild(img);
              } else {
                accAvatar.textContent = initials;
              }
            }

            if (accPublicLink) {
              var rolePage = st.category === 'Supplier' ? '/supplier.html' : (st.category === 'Interior Designer' ? '/interior-designer.html' : '/architect.html');
              accPublicLink.href = st.profileUrl || (rolePage + '?id=' + encodeURIComponent(st.id || ''));
            }

            if (loginBtn) loginBtn.hidden = true;
            accWrap.hidden = false;
          })
          .catch(function () {});
      }
    });
  }

  function applyArchSagaTheme(theme) {
    if (!theme || typeof theme !== 'object') return;
    var root = document.documentElement;
    if (theme.primary && /^#[0-9A-Fa-f]{6}$/.test(theme.primary)) {
      root.style.setProperty('--brand', theme.primary);
      root.style.setProperty('--accent', theme.primary);
      root.style.setProperty('--fg', theme.primary);
      root.style.setProperty('--hero-bg', theme.primary);
      root.style.setProperty('--dark-bg', theme.primary);
      root.style.setProperty('--dark-surface', theme.primary);
      root.style.setProperty('--dark-panel', theme.primary);
      root.style.setProperty('--dark-card', theme.primary);
      root.style.setProperty('--media-bg', theme.primary);
      root.style.setProperty('--process-panel-bg', theme.primary);
      root.style.setProperty('--dash-sidebar-bg', theme.primary);
      root.style.setProperty('--dash-btn-bg', theme.primary);
      root.style.setProperty('--globe-hint-bg', theme.primary);
    }
    if (theme.bg && /^#[0-9A-Fa-f]{6}$/.test(theme.bg)) {
      root.style.setProperty('--bg', theme.bg);
    }
    if (theme.text && /^#[0-9A-Fa-f]{6}$/.test(theme.text)) {
      root.style.setProperty('--fg', theme.text);
    }
    if (theme.fontFamily) {
      var fontStack = '"' + theme.fontFamily + '", "Satoshi", sans-serif';
      root.style.setProperty('--sans', fontStack);
      root.style.setProperty('--body', fontStack);
      root.style.setProperty('--mono', fontStack);
    }
  }

  function syncArchSagaTheme() {
    try {
      var cached = JSON.parse(localStorage.getItem('archsaga_theme_cache_v1') || 'null');
      if (cached && cached.primary) applyArchSagaTheme(cached);
    } catch (e) {}
    fetch('/api/public/theme')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.theme) return;
        applyArchSagaTheme(d.theme);
        try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(d.theme)); } catch (e) {}
      })
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncArchSagaTheme();
    loadLayoutComponents().then(function () {
      mountArchSagaDirectory(document);
      initHeroGlobe();
    });
  });
})();
