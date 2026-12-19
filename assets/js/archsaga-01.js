/* ==========================================================================
   ArchSaga Architects Directory — Editorial 13-Section Controllers
   ========================================================================== */
(function () {
  'use strict';

  var DIRECTORY_STUDIOS = [
    {
      id: 'arch-1',
      name: 'ARUR Architects',
      monogram: 'ARUR',
      category: 'Architect',
      country: 'India',
      city: 'Ahmedabad',
      state: 'Gujarat',
      credential: 'Authorised License',
      typologies: ['Villa', 'Residential', 'Commercial'],
      pricingMode: 'Open Rate',
      rateLabel: 'INR 160 / sq.ft',
      rateInr: 160,
      currency: 'INR',
      services: 'Courtyard Homes & Masterplanning'
    },
    {
      id: 'arch-2',
      name: 'Atelier Navrang',
      monogram: 'NAVRANG',
      category: 'Architect',
      country: 'India',
      city: 'Pune',
      state: 'Maharashtra',
      credential: 'Authorised License',
      typologies: ['Villa', 'Commercial', 'Renovation'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'INR',
      services: 'Bespoke Villas & Hospitality'
    },
    {
      id: 'arch-3',
      name: 'X-Line Architects',
      monogram: 'X-LINE',
      category: 'Architect',
      country: 'United Arab Emirates',
      city: 'Dubai',
      state: 'Dubai',
      credential: 'Authorised License',
      typologies: ['Villa', 'Commercial'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'AED',
      services: 'Custom Villas & Coastal Towers'
    },
    {
      id: 'arch-4',
      name: 'Northbank Practice',
      monogram: 'NORTHBANK',
      category: 'Architect',
      country: 'United Kingdom',
      city: 'London',
      state: 'Greater London',
      credential: 'Authorised License',
      typologies: ['Residential', 'Renovation'],
      pricingMode: 'Open Rate',
      rateLabel: 'GBP 18 / sq.ft',
      rateInr: 18,
      currency: 'GBP',
      services: 'Townhouse Extensions & Offices'
    },
    {
      id: 'arch-5',
      name: 'Hudson Timber Studio',
      monogram: 'HUDSON',
      category: 'Architect',
      country: 'United States',
      city: 'New York',
      state: 'New York',
      credential: 'Authorised License',
      typologies: ['Residential', 'Commercial'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'USD',
      services: 'Urban Lofts & Timber Structures'
    },
    {
      id: 'arch-6',
      name: 'Harbour Grid Architects',
      monogram: 'HARBOUR',
      category: 'Architect',
      country: 'Singapore',
      city: 'Singapore',
      state: 'Central Region',
      credential: 'Authorised License',
      typologies: ['Residential', 'Commercial'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'SGD',
      services: 'Tropical Terrace Homes & Workspaces'
    },
    {
      id: 'int-1',
      name: 'Kalaa Space & Interiors',
      monogram: 'KALAA',
      category: 'Interior Designer',
      country: 'India',
      city: 'Bengaluru',
      state: 'Karnataka',
      credential: 'Membership Checked',
      typologies: ['Interior', 'Apartment', 'Commercial'],
      pricingMode: 'Open Rate',
      rateLabel: 'INR 125 / sq.ft',
      rateInr: 125,
      currency: 'INR',
      services: 'Turnkey Apartments & Workspaces'
    },
    {
      id: 'int-2',
      name: 'Design Dopamine',
      monogram: 'DOPAMINE',
      category: 'Interior Designer',
      country: 'India',
      city: 'Ahmedabad',
      state: 'Gujarat',
      credential: 'Portfolio Checked',
      typologies: ['Interior', 'Villa', 'Apartment'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'INR',
      services: 'Spatial Residences & Penthouses'
    },
    {
      id: 'int-3',
      name: 'Palm & Plaster Interiors',
      monogram: 'PALM',
      category: 'Interior Designer',
      country: 'United Arab Emirates',
      city: 'Dubai',
      state: 'Dubai',
      credential: 'Portfolio Checked',
      typologies: ['Interior', 'Villa'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'AED',
      services: 'Villa Fit-outs & Custom Lighting'
    },
    {
      id: 'int-4',
      name: 'Kanso Studio Tokyo',
      monogram: 'KANSO',
      category: 'Interior Designer',
      country: 'Japan',
      city: 'Tokyo',
      state: 'Tokyo',
      credential: 'Portfolio Checked',
      typologies: ['Interior', 'Commercial'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      currency: 'JPY',
      services: 'Minimal Cafes, Retail & Timber Homes'
    },
    {
      id: 'sup-1',
      name: 'Timber & Teak Collective',
      monogram: 'TIMBER & TEAK',
      category: 'Supplier',
      country: 'India',
      city: 'Vadodara',
      state: 'Gujarat',
      credential: 'Furniture Store',
      typologies: ['Villa', 'Apartment', 'Interior', 'Commercial'],
      pricingMode: 'Open Rate',
      rateLabel: 'Showroom & B2B',
      rateInr: 0,
      currency: 'INR',
      services: 'Solid Wood Furniture & Millwork'
    },
    {
      id: 'sup-2',
      name: 'Monarch Stone & Facade',
      monogram: 'MONARCH',
      category: 'Supplier',
      country: 'India',
      city: 'Hyderabad',
      state: 'Telangana',
      credential: 'Tax ID Checked',
      typologies: ['Villa', 'Commercial', 'Renovation'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Bulk & Direct Supply',
      rateInr: 0,
      currency: 'INR',
      services: 'Natural Stone & Facade Cladding'
    },
    {
      id: 'sup-3',
      name: 'Loom & Marble Showroom',
      monogram: 'LOOM',
      category: 'Supplier',
      country: 'United Arab Emirates',
      city: 'Dubai',
      state: 'Dubai',
      credential: 'Furniture Store',
      typologies: ['Interior', 'Villa'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Showroom & Direct',
      rateInr: 0,
      currency: 'AED',
      services: 'Bespoke Sofas, Rugs & Stone Tables'
    },
    {
      id: 'sup-4',
      name: 'Thames Architectural Glass',
      monogram: 'THAMES',
      category: 'Supplier',
      country: 'United Kingdom',
      city: 'London',
      state: 'Greater London',
      credential: 'Tax ID Checked',
      typologies: ['Residential', 'Commercial'],
      pricingMode: 'Ask for Price',
      rateLabel: 'Trade & Supply',
      rateInr: 0,
      currency: 'GBP',
      services: 'Acoustic Glazing & Slim Frames'
    }
  ];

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
        if (items.length === 0) {
          var empty = document.createElement('div');
          empty.className = 'dark-studio-card';
          empty.style.gridColumn = '1 / -1';
          empty.innerHTML =
            '<h3>No exact sample match for this country and city</h3>' +
            '<p style="color:rgba(255,255,255,0.7);font-size:14px;">Switch Country or City to <strong>All</strong>, or open the Full Directory to search all verified entries.</p>';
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

      on(countrySelect, 'change', function () {
        syncCitiesForCountry();
        renderMatches();
      });
      on(filterForm, 'change', function (e) {
        if (e.target && e.target.id === 'filterCountry') return;
        renderMatches();
      });
      on(filterForm, 'input', function (e) {
        if (e.target && e.target.name === 'area') renderMatches();
      });
      syncCitiesForCountry();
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

        output.className = 'form-preview-result is-success';
        output.textContent =
          'Brief Prepared (UI Preview): Submitted by ' +
          nameVal +
          ' (' + emailVal + ') for ' +
          (typologyInput ? typologyInput.value : 'Project') +
          ' in ' + cityVal +
          (areaVal ? (' • ' + areaVal + ' sq.ft') : '') +
          ' • Timeline: ' + (timelineInput ? timelineInput.value : 'Flexible') +
          '. Zero lead auctions.';
        output.hidden = false;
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

    var FALLBACK_HUBS = [
      { country: 'India', code: 'IN', coords: [78.96, 20.59], count: '214' },
      { country: 'UAE', code: 'AE', coords: [53.84, 23.42], count: '12' },
      { country: 'United Kingdom', code: 'UK', coords: [-3.43, 55.37], count: '18' },
      { country: 'United States', code: 'US', coords: [-95.71, 37.09], count: '26' },
      { country: 'Singapore', code: 'SG', coords: [103.81, 1.35], count: '9' },
      { country: 'Japan', code: 'JP', coords: [138.25, 36.20], count: '14' }
    ];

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

    var globeStudios = [
      { name: 'ARUR Architects', city: 'Ahmedabad', country: 'India', monogram: 'ARUR', logoUrl: 'assets/logos/arur.png', href: 'architect.html' },
      { name: 'OIA (Openideas Architects)', city: 'Ahmedabad', country: 'India', monogram: 'OIA', logoUrl: 'assets/logos/OIA-Black.png', href: 'architect.html' },
      { name: 'Studio Saransh', city: 'Ahmedabad', country: 'India', monogram: 'SARANSH', logoUrl: 'assets/logos/Saransh-Black.png', href: 'architect.html' }
    ];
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

    var DEFAULT_SECTION02_STUDIOS = [
      {
        name: 'ARUR Architects',
        area: 'Bodakdev, Ahmedabad',
        price: 'Open Rate: INR 160/sq.ft',
        note: 'Residential villas, brick homes, and quiet courtyards built for local heat.',
        logoUrl: 'assets/logos/arur.png',
        href: 'architect.html'
      },
      {
        name: 'OIA (Openideas Architects)',
        area: 'Navrangpura, Ahmedabad',
        price: 'Ask for Price',
        note: 'Custom private homes, offices, and structural concrete residences.',
        logoUrl: 'assets/logos/OIA-Black.png',
        href: 'architect.html'
      },
      {
        name: 'Studio Saransh',
        area: 'Sindhu Bhavan Rd, Ahmedabad',
        price: 'Open Rate: INR 185/sq.ft',
        note: 'Architecture and interior practice focused on light, craft, and context.',
        logoUrl: 'assets/logos/Saransh-Black.png',
        href: 'architect.html'
      },
      {
        name: 'INI Design Studio',
        area: 'SG Highway, Ahmedabad',
        price: 'Ask for Price',
        note: 'Large civic buildings, campuses, and mixed-use commercial towers.',
        wordmark: 'INI DESIGN',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Apurva Amin Architects',
        area: 'Prahlad Nagar, Ahmedabad',
        price: 'Ask for Price',
        note: 'Contemporary homes, corporate offices, and high-rise apartments.',
        wordmark: 'A3 ARCHITECTS',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Design Module',
        area: 'Ambawadi, Ahmedabad',
        price: 'Open Rate: INR 140/sq.ft',
        note: 'Functional family bungalows, retail fronts, and studio workspaces.',
        wordmark: 'DESIGN MODULE',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Studio Vista',
        area: 'Ambli, Ahmedabad',
        price: 'Open Rate: INR 175/sq.ft',
        note: 'Weekend homes, farmhouse retreats, and landscape-led planning.',
        wordmark: 'STUDIO VISTA',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Vastu Shilpa Consultants',
        area: 'Thaltej, Ahmedabad',
        price: 'Ask for Price',
        note: 'Institutional campuses, cultural buildings, and climate-first masterplans.',
        wordmark: 'VASTU SHILPA',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Hiren Patel Architects',
        area: 'Satellite, Ahmedabad',
        price: 'Ask for Price',
        note: 'Integrated architecture, interiors, and garden design under one studio.',
        wordmark: 'HPA STUDIO',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Mistry Architects',
        area: 'Vastrapur, Ahmedabad',
        price: 'Open Rate: INR 150/sq.ft',
        note: 'Low-impact brick and stone residences with passive cooling.',
        wordmark: 'MISTRY',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Modo Designs',
        area: 'Memnagar, Ahmedabad',
        price: 'Open Rate: INR 165/sq.ft',
        note: 'Modern courtyard houses designed around natural light and open gardens.',
        wordmark: 'MODO DESIGNS',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'tHE gRID Architects',
        area: 'Bopal, Ahmedabad',
        price: 'Ask for Price',
        note: 'Earthy material palettes for workspaces, cafes, and urban villas.',
        wordmark: 'THE GRID',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: '9th Street Architects',
        area: 'Bopal, Ahmedabad',
        price: 'Open Rate: INR 130/sq.ft',
        note: 'Practical residential layouts, duplexes, and renovation consultancy.',
        wordmark: '9TH STREET',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Uday Andhare Practice',
        area: 'Gulbai Tekra, Ahmedabad',
        price: 'Ask for Price',
        note: 'Minimal residential volumes, galleries, and timber-and-stone joinery.',
        wordmark: 'UAP STUDIO',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Vastu Kala Studio',
        area: 'Gota, Ahmedabad',
        price: 'Open Rate: INR 120/sq.ft',
        note: 'Compact urban plots, independent floors, and commercial showrooms.',
        wordmark: 'VASTU KALA',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Kothari & Associates',
        area: 'Drive-In Rd, Ahmedabad',
        price: 'Open Rate: INR 145/sq.ft',
        note: 'Township planning, industrial parks, and builder housing developments.',
        wordmark: 'KOTHARI & CO',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Sthapati Collective',
        area: 'Paldi, Ahmedabad',
        price: 'Open Rate: INR 135/sq.ft',
        note: 'Heritage restoration, lime plaster homes, and bespoke residential work.',
        wordmark: 'STHAPATI',
        submark: 'COA Registered',
        href: 'architect.html'
      },
      {
        name: 'Aakruti Design Lab',
        area: 'Science City Rd, Ahmedabad',
        price: 'Ask for Price',
        note: 'Multi-family residential towers, penthouses, and facade detailing.',
        wordmark: 'AAKRUTI LAB',
        submark: 'COA Registered',
        href: 'architect.html'
      }
    ];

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
            href: s.slug ? ('architect.html?studio=' + encodeURIComponent(s.slug)) : 'architect.html'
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

      var finalCards = items.slice(0, 10);
      grid.innerHTML = '';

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
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadLayoutComponents().then(function () {
      mountArchSagaDirectory(document);
      initHeroGlobe();
    });
  });
})();
