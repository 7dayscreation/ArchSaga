/*
  Real Estate Builder — ArchSaga Admin (Cloudflare D1 + R2 Connected)
  Live CRUD, cascading location filters, Builder Logo WebP upload,
  and Builder Projects / Linking Rules management on builders.html.
*/

(function () {
  'use strict';

  function esc(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function activateSection(sectionId) {
    var navItem = document.querySelector('.settings-nav-item[data-section="' + sectionId + '"]');
    if (navItem) navItem.click();
  }

  function showToast(message, isError) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = isError
      ? '<i class="fas fa-triangle-exclamation" style="color:#ef4444;"></i> ' + esc(message)
      : '<i class="fas fa-check-circle lime-check"></i> ' + esc(message);
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 3000);
  }

  function apiRequest(url, options) {
    var opts = Object.assign({ credentials: 'same-origin', cache: 'no-store' }, options || {});
    return fetch(url, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          throw new Error(data.error || ('Request failed (' + res.status + ')'));
        }
        return data;
      });
    });
  }

  function normalizeCountry(raw) {
    var s = String(raw || '').trim();
    var map = {
      IN: 'India',
      AE: 'UAE',
      'UNITED ARAB EMIRATES': 'UAE',
      US: 'USA',
      'UNITED STATES': 'USA',
      UK: 'UK',
      'UNITED KINGDOM': 'UK'
    };
    return map[s.toUpperCase()] || s || 'India';
  }

  function optimizeBuilderLogoToWebp(file) {
    return new Promise(function (resolve, reject) {
      var allowed = { 'image/png': true, 'image/jpeg': true, 'image/webp': true };
      if (!file || !allowed[String(file.type || '').toLowerCase()]) {
        reject(new Error('Only PNG, JPG, or WEBP logos are allowed.'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('Source image size must be 10 MB or smaller.'));
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var srcW = img.naturalWidth || img.width || 600;
          var srcH = img.naturalHeight || img.height || 300;
          var scale = Math.min(1, 600 / srcW, 300 / srcH);
          var outW = Math.max(1, Math.round(srcW * scale));
          var outH = Math.max(1, Math.round(srcH * scale));
          var canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          var ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objUrl);
            reject(new Error('Could not initialize image processor.'));
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, outW, outH);
          ctx.drawImage(img, 0, 0, outW, outH);
          URL.revokeObjectURL(objUrl);

          canvas.toBlob(function (blob) {
            if (blob && blob.size > 0 && blob.size <= 2 * 1024 * 1024) {
              var isWebp = blob.type === 'image/webp';
              resolve({ blob: blob, contentType: isWebp ? 'image/webp' : 'image/png', ext: isWebp ? 'webp' : 'png', width: outW, height: outH });
              return;
            }
            canvas.toBlob(function (fallbackBlob) {
              if (!fallbackBlob || fallbackBlob.size > 2 * 1024 * 1024) {
                reject(new Error('Optimized logo size must be 2 MB or smaller.'));
                return;
              }
              resolve({ blob: fallbackBlob, contentType: 'image/png', ext: 'png', width: outW, height: outH });
            }, 'image/png');
          }, 'image/webp', 0.88);
        } catch (err) {
          try { URL.revokeObjectURL(objUrl); } catch (_) {}
          reject(err);
        }
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (_) {}
        reject(new Error('Invalid or corrupted image file.'));
      };
      img.src = objUrl;
    });
  }

  function uploadBuilderLogoFile(file) {
    if (!file) return Promise.reject(new Error('No file selected.'));
    return optimizeBuilderLogoToWebp(file).then(function (opt) {
      var rand = Math.random().toString(36).slice(2, 8);
      var key = 'builders/logos/builder-' + Date.now() + '-' + rand + '.' + opt.ext;
      return apiRequest('/api/media?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'content-type': opt.contentType },
        body: opt.blob
      }).then(function (res) {
        return {
          key: res.key || key,
          width: opt.width,
          height: opt.height,
          kb: Math.max(1, Math.round(opt.blob.size / 1024)),
          fmt: opt.ext.toUpperCase()
        };
      });
    });
  }

  function renderLogoPreview(previewEl, statusEl, keyOrUrl, statusText) {
    if (previewEl) {
      if (keyOrUrl) {
        var src = keyOrUrl.indexOf('blob:') === 0 || keyOrUrl.indexOf('/api/media/') === 0
          ? keyOrUrl
          : ('/api/media/' + encodeURIComponent(keyOrUrl));
        previewEl.innerHTML = '<img src="' + esc(src) + '" alt="Builder logo preview">';
      } else {
        previewEl.innerHTML = '<i class="fas fa-building"></i>';
      }
    }
    if (statusEl && statusText !== undefined) {
      statusEl.textContent = statusText;
    }
  }

  // State
  var buildersList = [];
  var projectsList = [];

  // DOM — Builders Directory
  var buildersGrid = document.getElementById('buildersBoxGrid');
  var builderSearch = document.getElementById('builderSearchInput');
  var builderCountry = document.getElementById('builderCountryFilter');
  var builderState = document.getElementById('builderStateFilter');
  var builderCity = document.getElementById('builderCityFilter');
  var builderStatus = document.getElementById('builderStatusFilter');
  var buildersVisibleEl = document.getElementById('buildersVisibleCount');
  var buildersTotalEl = document.getElementById('buildersTotalCount');
  var buildersEmpty = document.getElementById('buildersEmptyState');

  // DOM — Projects Directory
  var projectsGrid = document.getElementById('projectsBoxGrid');
  var projectSearch = document.getElementById('projectSearchInput');
  var projectBuilder = document.getElementById('projectBuilderFilter');
  var projectType = document.getElementById('projectTypeFilter');
  var projectCountry = document.getElementById('projectCountryFilter');
  var projectCity = document.getElementById('projectCityFilter');
  var projectStatus = document.getElementById('projectStatusFilter');
  var projectsVisibleEl = document.getElementById('projectsVisibleCount');
  var projectsTotalEl = document.getElementById('projectsTotalCount');
  var projectsEmpty = document.getElementById('projectsEmptyState');
  var projectsNavBadge = document.getElementById('projectsNavBadge');

  // DOM — Add Builder
  var addBuilderName = document.getElementById('addBuilderNameInput');
  var addBuilderWebsite = document.getElementById('addBuilderWebsiteInput');
  var addBuilderCountry = document.getElementById('addBuilderCountrySelect');
  var addBuilderState = document.getElementById('addBuilderStateInput');
  var addBuilderCity = document.getElementById('addBuilderCityInput');
  var addBuilderRera = document.getElementById('addBuilderReraInput');
  var addBuilderActiveToggle = document.getElementById('addBuilderActiveToggle');
  var addBuilderLogoFile = document.getElementById('addBuilderLogoFile');
  var addBuilderLogoPreview = document.getElementById('addBuilderLogoPreview');
  var addBuilderLogoStatus = document.getElementById('addBuilderLogoStatus');
  var clearAddBuilderLogoBtn = document.getElementById('clearAddBuilderLogoBtn');
  var saveNewBuilderBtn = document.getElementById('saveNewBuilderBtn');
  var uploadedAddBuilderLogoKey = '';

  // DOM — Add Project
  var addProjectBuilder = document.getElementById('addProjectBuilderSelect');
  var addProjectName = document.getElementById('addProjectNameInput');
  var addProjectType = document.getElementById('addProjectTypeSelect');
  var addProjectCountry = document.getElementById('addProjectCountrySelect');
  var addProjectState = document.getElementById('addProjectStateInput');
  var addProjectCity = document.getElementById('addProjectCityInput');
  var addProjectPublishToggle = document.getElementById('addProjectPublishToggle');
  var saveNewProjectBtn = document.getElementById('saveNewProjectBtn');

  // DOM — Edit Builder Modal
  var editBuilderModal = document.getElementById('editBuilderModal');
  var editBuilderForm = document.getElementById('editBuilderForm');
  var editBuilderName = document.getElementById('editBuilderName');
  var editBuilderWebsite = document.getElementById('editBuilderWebsite');
  var editBuilderCountry = document.getElementById('editBuilderCountry');
  var editBuilderState = document.getElementById('editBuilderState');
  var editBuilderCity = document.getElementById('editBuilderCity');
  var editBuilderRera = document.getElementById('editBuilderRera');
  var editBuilderStatus = document.getElementById('editBuilderStatus');
  var editBuilderLogoFile = document.getElementById('editBuilderLogoFile');
  var editBuilderLogoPreview = document.getElementById('editBuilderLogoPreview');
  var editBuilderLogoStatus = document.getElementById('editBuilderLogoStatus');
  var clearEditBuilderLogoBtn = document.getElementById('clearEditBuilderLogoBtn');
  var closeEditBuilderBtn = document.getElementById('closeEditBuilderModal');
  var cancelEditBuilderBtn = document.getElementById('cancelEditBuilderBtn');
  var deleteBuilderBtn = document.getElementById('deleteBuilderBtn');
  var activeBuilderId = null;
  var pendingEditBuilderLogoKey = '';

  // DOM — Edit Project Modal
  var editProjectModal = document.getElementById('editProjectModal');
  var editProjectForm = document.getElementById('editProjectForm');
  var editProjectName = document.getElementById('editProjectName');
  var editProjectBuilder = document.getElementById('editProjectBuilder');
  var editProjectType = document.getElementById('editProjectType');
  var editProjectCountry = document.getElementById('editProjectCountry');
  var editProjectState = document.getElementById('editProjectState');
  var editProjectCity = document.getElementById('editProjectCity');
  var editProjectStatus = document.getElementById('editProjectStatus');
  var closeEditProjectBtn = document.getElementById('closeEditProjectModal');
  var cancelEditProjectBtn = document.getElementById('cancelEditProjectBtn');
  var deleteProjectBtn = document.getElementById('deleteProjectBtn');
  var activeProjectId = null;

  // DOM — Tagged Studios Modal
  var studiosModal = document.getElementById('taggedStudiosModal');
  var studiosTitle = document.getElementById('taggedStudiosTitle');
  var studiosSub = document.getElementById('taggedStudiosSub');
  var studiosList = document.getElementById('taggedStudiosList');
  var closeStudiosBtn = document.getElementById('closeTaggedStudiosModal');
  var doneStudiosBtn = document.getElementById('doneTaggedStudiosBtn');

  // DOM — Linking Rules
  var ruleManualCb = document.getElementById('ruleAllowManualProjects');
  var ruleVerifiedCb = document.getElementById('ruleDisplayVerifiedBadge');
  var saveLinkingRulesBtn = document.getElementById('saveBuilderLinkingRulesBtn');

  // Helper — Select Option Population
  function populateSelect(selectEl, values, prefix) {
    if (!selectEl) return;
    var current = selectEl.value;
    selectEl.innerHTML = '<option value="ALL">' + esc(prefix) + ': All</option>';
    values.forEach(function (val) {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
    selectEl.value = values.indexOf(current) !== -1 ? current : 'ALL';
  }

  function uniqueAttr(cards, attr) {
    var seen = {};
    var list = [];
    cards.forEach(function (c) {
      var v = c.getAttribute(attr);
      if (v && !seen[v]) {
        seen[v] = true;
        list.push(v);
      }
    });
    return list.sort();
  }

  function populateCountryDropdowns(countries) {
    var names = (countries || []).map(function (c) { return normalizeCountry(c.country_name || c.country || c); }).filter(Boolean);
    if (!names.length) names = ['India', 'UAE', 'USA', 'UK'];
    [addBuilderCountry, addProjectCountry, editBuilderCountry, editProjectCountry].forEach(function (sel) {
      if (!sel) return;
      var cur = sel.value || 'India';
      sel.innerHTML = '';
      names.forEach(function (n) {
        var opt = document.createElement('option');
        opt.value = n;
        opt.textContent = n;
        sel.appendChild(opt);
      });
      sel.value = names.indexOf(cur) !== -1 ? cur : names[0];
    });
  }

  function syncBuilderSelects() {
    var builderNames = buildersList.map(function (b) { return b.name; }).filter(Boolean);
    populateSelect(projectBuilder, builderNames.slice().sort(), 'Builder');

    if (addProjectBuilder) {
      var prevId = addProjectBuilder.value;
      if (!buildersList.length) {
        addProjectBuilder.innerHTML = '<option value="">No builders found — create a builder first</option>';
      } else {
        addProjectBuilder.innerHTML = '';
        buildersList.forEach(function (b) {
          var opt = document.createElement('option');
          opt.value = String(b.id);
          opt.textContent = b.name + (b.city ? ' (' + b.city + ')' : '');
          addProjectBuilder.appendChild(opt);
        });
        if (prevId && Array.prototype.some.call(addProjectBuilder.options, function (o) { return o.value === prevId; })) {
          addProjectBuilder.value = prevId;
        }
        prefillProjectLocationFromSelectedBuilder();
      }
    }

    if (editProjectBuilder) {
      var prevEdit = editProjectBuilder.value;
      editProjectBuilder.innerHTML = '';
      buildersList.forEach(function (b) {
        var opt = document.createElement('option');
        opt.value = b.name;
        opt.setAttribute('data-builder-id', String(b.id));
        opt.textContent = b.name;
        editProjectBuilder.appendChild(opt);
      });
      if (prevEdit && Array.prototype.some.call(editProjectBuilder.options, function (o) { return o.value === prevEdit; })) {
        editProjectBuilder.value = prevEdit;
      }
    }
  }

  function prefillProjectLocationFromSelectedBuilder() {
    if (!addProjectBuilder || !addProjectBuilder.value) return;
    var selectedId = Number(addProjectBuilder.value);
    var match = buildersList.find(function (b) { return Number(b.id) === selectedId; });
    if (!match) return;
    if (addProjectCountry && match.country) {
      var cNorm = normalizeCountry(match.country);
      if (!Array.prototype.some.call(addProjectCountry.options, function (o) { return o.value === cNorm; })) {
        var opt = document.createElement('option');
        opt.value = cNorm;
        opt.textContent = cNorm;
        addProjectCountry.appendChild(opt);
      }
      addProjectCountry.value = cNorm;
    }
    if (addProjectState && !addProjectState.value.trim()) addProjectState.value = match.state || '';
    if (addProjectCity && !addProjectCity.value.trim()) addProjectCity.value = match.city || '';
  }

  // Render Builders Cards
  function buildBuilderCard(item) {
    var card = document.createElement('div');
    card.className = 'catalog-box builder-card';
    card.setAttribute('data-id', item.id);
    card.setAttribute('data-name', item.name || '');
    card.setAttribute('data-country', normalizeCountry(item.country));
    card.setAttribute('data-state', item.state || '');
    card.setAttribute('data-city', item.city || '');
    card.setAttribute('data-status', item.status || 'Active');

    var logoKey = item.logo_r2_key || '';
    var iconHtml = logoKey
      ? '<div class="catalog-box-icon has-logo"><img src="/api/media/' + encodeURIComponent(logoKey) + '" alt="' + esc(item.name) + '"></div>'
      : '<div class="catalog-box-icon"><i class="fas fa-building"></i></div>';

    var st = item.status || 'Active';
    var stClass = st === 'Active' ? 'connected' : st === 'Inactive' ? 'disconnected' : 'pending';
    var locText = [item.city, item.state, normalizeCountry(item.country)].filter(Boolean).join(', ');
    var pCount = Number(item.projects_count || 0);

    card.innerHTML =
      '<div class="catalog-box-top">' +
        '<div class="catalog-box-brand">' +
          iconHtml +
          '<div style="min-width:0;">' +
            '<h4 class="catalog-box-title">' + esc(item.name) + '</h4>' +
            '<p class="catalog-box-sub"><i class="fas fa-location-dot"></i> ' + esc(locText || '—') + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="status-badge ' + stClass + '"><span class="status-dot"></span> ' + esc(st) + '</span>' +
      '</div>' +
      '<div class="catalog-box-stats">' +
        '<div class="catalog-stat-pill"><strong>' + pCount + ' ' + (pCount === 1 ? 'Project' : 'Projects') + '</strong><span>Linked Catalog</span></div>' +
        '<div class="catalog-stat-pill"><strong>' + esc(item.rera_id || (item.website ? item.website.replace(/^https?:\/\//, '') : '—')) + '</strong><span>' + (item.rera_id ? 'RERA / Reg ID' : 'Website') + '</span></div>' +
      '</div>' +
      '<div class="catalog-box-actions">' +
        '<button type="button" class="btn-test btn-toolbar builder-view-projects" data-builder="' + esc(item.name) + '"><i class="fas fa-city icon-mr"></i>Projects</button>' +
        '<button type="button" class="btn-save btn-toolbar builder-edit-btn"><i class="fas fa-pen icon-mr"></i>Edit Builder</button>' +
      '</div>';

    return card;
  }

  function renderBuildersGrid() {
    if (!buildersGrid) return;
    buildersGrid.innerHTML = '';
    buildersList.forEach(function (item) {
      buildersGrid.appendChild(buildBuilderCard(item));
    });
    var cards = Array.prototype.slice.call(buildersGrid.querySelectorAll('.builder-card'));
    populateSelect(builderCountry, uniqueAttr(cards, 'data-country'), 'Country');
    syncBuilderLocationOptions();
    filterBuilders();
  }

  function getBuilderCards() {
    return buildersGrid ? Array.prototype.slice.call(buildersGrid.querySelectorAll('.builder-card')) : [];
  }

  function syncBuilderLocationOptions() {
    if (!builderCountry || !builderState || !builderCity) return;
    var cards = getBuilderCards();
    var country = builderCountry.value;
    var statePool = country === 'ALL'
      ? cards
      : cards.filter(function (c) { return c.getAttribute('data-country') === country; });
    populateSelect(builderState, uniqueAttr(statePool, 'data-state'), 'State');

    var state = builderState.value;
    var cityPool = state === 'ALL'
      ? statePool
      : statePool.filter(function (c) { return c.getAttribute('data-state') === state; });
    populateSelect(builderCity, uniqueAttr(cityPool, 'data-city'), 'City');
  }

  function filterBuilders() {
    var cards = getBuilderCards();
    var q = (builderSearch ? builderSearch.value : '').trim().toLowerCase();
    var country = builderCountry ? builderCountry.value : 'ALL';
    var state = builderState ? builderState.value : 'ALL';
    var city = builderCity ? builderCity.value : 'ALL';
    var status = builderStatus ? builderStatus.value : 'ALL';

    var visible = 0;
    cards.forEach(function (card) {
      var match = true;
      if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
      if (state !== 'ALL' && card.getAttribute('data-state') !== state) match = false;
      if (city !== 'ALL' && card.getAttribute('data-city') !== city) match = false;
      if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
      if (q) {
        var hay = [
          card.getAttribute('data-name'),
          card.getAttribute('data-city'),
          card.getAttribute('data-state'),
          card.getAttribute('data-country')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) match = false;
      }
      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });

    if (buildersVisibleEl) buildersVisibleEl.textContent = String(visible);
    if (buildersTotalEl) buildersTotalEl.textContent = String(cards.length);
    if (buildersEmpty) buildersEmpty.classList.toggle('is-hidden', visible !== 0);
    if (buildersGrid) buildersGrid.classList.toggle('is-hidden', visible === 0);
  }

  function resetBuilderFilters() {
    if (builderSearch) builderSearch.value = '';
    if (builderCountry) builderCountry.value = 'ALL';
    syncBuilderLocationOptions();
    if (builderState) builderState.value = 'ALL';
    syncBuilderLocationOptions();
    if (builderCity) builderCity.value = 'ALL';
    if (builderStatus) builderStatus.value = 'ALL';
    filterBuilders();
  }

  // Render Projects Cards
  function buildProjectCard(item) {
    var card = document.createElement('div');
    card.className = 'catalog-box project-card';
    card.setAttribute('data-id', item.id);
    card.setAttribute('data-name', item.name || '');
    card.setAttribute('data-builder', item.builder_name || '');
    card.setAttribute('data-type', item.project_type || 'Residential');
    card.setAttribute('data-country', normalizeCountry(item.country));
    card.setAttribute('data-state', item.state || '');
    card.setAttribute('data-city', item.city || '');
    card.setAttribute('data-status', item.status || 'Active');

    var pType = item.project_type || 'Residential';
    var typeCls = pType === 'Residential' ? 'manager' : pType === 'Township' ? 'editor' : 'admin';
    var st = item.status || 'Active';
    var stCls = st === 'Active' ? 'connected' : st === 'Upcoming' ? 'pending' : 'editor';

    card.innerHTML =
      '<div class="catalog-box-top">' +
        '<div class="catalog-box-brand">' +
          '<div class="catalog-box-icon"><i class="fas fa-city"></i></div>' +
          '<div style="min-width:0;">' +
            '<h4 class="catalog-box-title">' + esc(item.name) + '</h4>' +
            '<p class="catalog-box-sub"><i class="fas fa-building"></i> ' + esc(item.builder_name || '—') + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="status-badge ' + stCls + '"><span class="status-dot"></span> ' + esc(st) + '</span>' +
      '</div>' +
      '<div class="catalog-box-badges">' +
        '<span class="role-badge ' + typeCls + '">' + esc(pType) + '</span>' +
      '</div>' +
      '<div class="catalog-box-stats">' +
        '<div class="catalog-stat-pill"><strong>' + esc(item.city || '—') + '</strong><span>' + esc(normalizeCountry(item.country)) + '</span></div>' +
        '<div class="catalog-stat-pill"><strong>' + Number(item.linked_studios_count || 0) + ' Studios</strong><span>Tagged</span></div>' +
      '</div>' +
      '<div class="catalog-box-actions">' +
        '<button type="button" class="btn-test btn-toolbar project-studios-btn"><i class="fas fa-users icon-mr"></i>Studios</button>' +
        '<button type="button" class="btn-save btn-toolbar project-edit-btn"><i class="fas fa-pen icon-mr"></i>Edit</button>' +
      '</div>';

    return card;
  }

  function renderProjectsGrid() {
    if (!projectsGrid) return;
    projectsGrid.innerHTML = '';
    projectsList.forEach(function (item) {
      projectsGrid.appendChild(buildProjectCard(item));
    });
    if (projectsNavBadge) projectsNavBadge.textContent = String(projectsList.length);
    var cards = getProjectCards();
    populateSelect(projectCountry, uniqueAttr(cards, 'data-country'), 'Country');
    syncProjectCityOptions();
    filterProjects();
  }

  function getProjectCards() {
    return projectsGrid ? Array.prototype.slice.call(projectsGrid.querySelectorAll('.project-card')) : [];
  }

  function syncProjectCityOptions() {
    if (!projectCountry || !projectCity) return;
    var cards = getProjectCards();
    var country = projectCountry.value;
    var cityPool = country === 'ALL'
      ? cards
      : cards.filter(function (c) { return c.getAttribute('data-country') === country; });
    populateSelect(projectCity, uniqueAttr(cityPool, 'data-city'), 'City');
  }

  function filterProjects() {
    var cards = getProjectCards();
    var q = (projectSearch ? projectSearch.value : '').trim().toLowerCase();
    var builder = projectBuilder ? projectBuilder.value : 'ALL';
    var type = projectType ? projectType.value : 'ALL';
    var country = projectCountry ? projectCountry.value : 'ALL';
    var city = projectCity ? projectCity.value : 'ALL';
    var status = projectStatus ? projectStatus.value : 'ALL';

    var visible = 0;
    cards.forEach(function (card) {
      var match = true;
      if (builder !== 'ALL' && card.getAttribute('data-builder') !== builder) match = false;
      if (type !== 'ALL' && card.getAttribute('data-type') !== type) match = false;
      if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
      if (city !== 'ALL' && card.getAttribute('data-city') !== city) match = false;
      if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
      if (q) {
        var hay = [
          card.getAttribute('data-name'),
          card.getAttribute('data-builder'),
          card.getAttribute('data-type'),
          card.getAttribute('data-city'),
          card.getAttribute('data-country')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) match = false;
      }
      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });

    if (projectsVisibleEl) projectsVisibleEl.textContent = String(visible);
    if (projectsTotalEl) projectsTotalEl.textContent = String(cards.length);
    if (projectsEmpty) projectsEmpty.classList.toggle('is-hidden', visible !== 0);
    if (projectsGrid) projectsGrid.classList.toggle('is-hidden', visible === 0);
  }

  function resetProjectFilters() {
    if (projectSearch) projectSearch.value = '';
    if (projectBuilder) projectBuilder.value = 'ALL';
    if (projectType) projectType.value = 'ALL';
    if (projectCountry) projectCountry.value = 'ALL';
    syncProjectCityOptions();
    if (projectCity) projectCity.value = 'ALL';
    if (projectStatus) projectStatus.value = 'ALL';
    filterProjects();
  }

  // Fetch all Builder data from D1
  function refreshAllBuilderData() {
    return Promise.all([
      apiRequest('/api/builders', { method: 'GET' }),
      apiRequest('/api/projects', { method: 'GET' })
    ]).then(function (results) {
      buildersList = Array.isArray(results[0].items) ? results[0].items : [];
      projectsList = Array.isArray(results[1].items) ? results[1].items : [];
      syncBuilderSelects();
      renderBuildersGrid();
      renderProjectsGrid();
    }).catch(function (err) {
      showToast(err.message || 'Could not load builders from Cloudflare D1.', true);
    });
  }

  // Initial Bootstrap
  apiRequest('/api/country-licenses', { method: 'GET' })
    .then(function (d) { populateCountryDropdowns(d.items || []); })
    .catch(function () { populateCountryDropdowns([]); });

  apiRequest('/api/settings?key=builder_linking_rules', { method: 'GET' })
    .then(function (d) {
      var val = d && d.value;
      if (val) {
        if (ruleManualCb && val.allowManualProjects !== undefined) ruleManualCb.checked = !!val.allowManualProjects;
        if (ruleVerifiedCb && val.displayVerifiedBadge !== undefined) ruleVerifiedCb.checked = !!val.displayVerifiedBadge;
      }
    })
    .catch(function () {});

  refreshAllBuilderData();

  // Filter Event Listeners
  if (builderSearch) builderSearch.addEventListener('input', filterBuilders);
  if (builderCountry) {
    builderCountry.addEventListener('change', function () {
      if (builderState) builderState.value = 'ALL';
      if (builderCity) builderCity.value = 'ALL';
      syncBuilderLocationOptions();
      filterBuilders();
    });
  }
  if (builderState) {
    builderState.addEventListener('change', function () {
      if (builderCity) builderCity.value = 'ALL';
      syncBuilderLocationOptions();
      filterBuilders();
    });
  }
  if (builderCity) builderCity.addEventListener('change', filterBuilders);
  if (builderStatus) builderStatus.addEventListener('change', filterBuilders);

  var resetBuilderBtn = document.getElementById('resetBuilderFiltersBtn');
  var emptyBuilderResetBtn = document.getElementById('buildersEmptyResetBtn');
  if (resetBuilderBtn) resetBuilderBtn.addEventListener('click', resetBuilderFilters);
  if (emptyBuilderResetBtn) emptyBuilderResetBtn.addEventListener('click', resetBuilderFilters);

  var jumpAddBuilderBtn = document.getElementById('jumpAddBuilderBtn');
  if (jumpAddBuilderBtn) {
    jumpAddBuilderBtn.addEventListener('click', function () {
      activateSection('sectionAddBuilder');
    });
  }

  if (projectSearch) projectSearch.addEventListener('input', filterProjects);
  if (projectBuilder) projectBuilder.addEventListener('change', filterProjects);
  if (projectType) projectType.addEventListener('change', filterProjects);
  if (projectCountry) {
    projectCountry.addEventListener('change', function () {
      if (projectCity) projectCity.value = 'ALL';
      syncProjectCityOptions();
      filterProjects();
    });
  }
  if (projectCity) projectCity.addEventListener('change', filterProjects);
  if (projectStatus) projectStatus.addEventListener('change', filterProjects);

  var resetProjectBtn = document.getElementById('resetProjectFiltersBtn');
  var emptyProjectResetBtn = document.getElementById('projectsEmptyResetBtn');
  if (resetProjectBtn) resetProjectBtn.addEventListener('click', resetProjectFilters);
  if (emptyProjectResetBtn) emptyProjectResetBtn.addEventListener('click', resetProjectFilters);

  var jumpAddProjectBtn = document.getElementById('jumpAddProjectBtn');
  if (jumpAddProjectBtn) {
    jumpAddProjectBtn.addEventListener('click', function () {
      activateSection('sectionAddProject');
    });
  }

  // Logo Upload — Add Builder
  if (addBuilderLogoFile) {
    addBuilderLogoFile.addEventListener('change', function () {
      var file = addBuilderLogoFile.files && addBuilderLogoFile.files[0];
      if (!file) return;
      var localUrl = URL.createObjectURL(file);
      renderLogoPreview(addBuilderLogoPreview, addBuilderLogoStatus, localUrl, 'Optimizing to WebP & uploading...');
      uploadBuilderLogoFile(file)
        .then(function (res) {
          uploadedAddBuilderLogoKey = res.key;
          renderLogoPreview(
            addBuilderLogoPreview,
            addBuilderLogoStatus,
            res.key,
            'Ready (' + res.width + '×' + res.height + ' · ' + res.kb + ' KB ' + res.fmt + ').'
          );
          showToast('Builder logo optimized (' + res.fmt + ') and uploaded.');
        })
        .catch(function (err) {
          uploadedAddBuilderLogoKey = '';
          addBuilderLogoFile.value = '';
          renderLogoPreview(addBuilderLogoPreview, addBuilderLogoStatus, '', err.message || 'Logo upload failed.');
          showToast(err.message || 'Logo upload failed.', true);
        });
    });
  }

  if (clearAddBuilderLogoBtn) {
    clearAddBuilderLogoBtn.addEventListener('click', function () {
      uploadedAddBuilderLogoKey = '';
      if (addBuilderLogoFile) addBuilderLogoFile.value = '';
      renderLogoPreview(addBuilderLogoPreview, addBuilderLogoStatus, '', 'Rectangle PNG, JPG or WEBP (auto-resized to 600×300 WebP).');
    });
  }

  // Save New Builder (#sectionAddBuilder)
  if (saveNewBuilderBtn) {
    saveNewBuilderBtn.addEventListener('click', function () {
      var name = addBuilderName ? addBuilderName.value.trim() : '';
      var website = addBuilderWebsite ? addBuilderWebsite.value.trim() : '';
      var country = addBuilderCountry ? normalizeCountry(addBuilderCountry.value) : 'India';
      var state = addBuilderState ? addBuilderState.value.trim() : '';
      var city = addBuilderCity ? addBuilderCity.value.trim() : '';
      var rera = addBuilderRera ? addBuilderRera.value.trim() : '';
      var status = addBuilderActiveToggle && addBuilderActiveToggle.checked ? 'Active' : 'Pending';

      if (!name || !city) {
        showToast('Builder Name aur Primary City required hain.', true);
        return;
      }
      if (website && !/^https?:\/\//i.test(website)) {
        showToast('Official Website URL http:// ya https:// se start hona chahiye.', true);
        return;
      }

      var origHtml = saveNewBuilderBtn.innerHTML;
      saveNewBuilderBtn.disabled = true;
      saveNewBuilderBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin icon-mr"></i> Saving...';

      apiRequest('/api/builders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name,
          website: website,
          country: country,
          state: state,
          city: city,
          rera_id: rera,
          status: status,
          logo_r2_key: uploadedAddBuilderLogoKey
        })
      })
        .then(function () {
          if (addBuilderName) addBuilderName.value = '';
          if (addBuilderWebsite) addBuilderWebsite.value = '';
          if (addBuilderState) addBuilderState.value = '';
          if (addBuilderCity) addBuilderCity.value = '';
          if (addBuilderRera) addBuilderRera.value = '';
          uploadedAddBuilderLogoKey = '';
          if (addBuilderLogoFile) addBuilderLogoFile.value = '';
          renderLogoPreview(addBuilderLogoPreview, addBuilderLogoStatus, '', 'Rectangle PNG, JPG or WEBP (auto-resized to 600×300 WebP).');
          showToast('"' + name + '" saved to Cloudflare D1!');
          return refreshAllBuilderData().then(function () {
            activateSection('sectionBuilders');
          });
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to save builder.', true);
        })
        .finally(function () {
          saveNewBuilderBtn.disabled = false;
          saveNewBuilderBtn.innerHTML = origHtml;
        });
    });
  }

  // Save New Project (#sectionAddProject)
  if (addProjectBuilder) {
    addProjectBuilder.addEventListener('change', function () {
      if (addProjectState) addProjectState.value = '';
      if (addProjectCity) addProjectCity.value = '';
      prefillProjectLocationFromSelectedBuilder();
    });
  }

  if (saveNewProjectBtn) {
    saveNewProjectBtn.addEventListener('click', function () {
      var builderIdVal = addProjectBuilder ? addProjectBuilder.value : '';
      var selectedBuilderObj = buildersList.find(function (b) { return String(b.id) === String(builderIdVal); });
      var name = addProjectName ? addProjectName.value.trim() : '';
      var pType = addProjectType ? addProjectType.value : 'Residential';
      var country = addProjectCountry ? normalizeCountry(addProjectCountry.value) : 'India';
      var state = addProjectState ? addProjectState.value.trim() : '';
      var city = addProjectCity ? addProjectCity.value.trim() : '';
      var status = addProjectPublishToggle && addProjectPublishToggle.checked ? 'Active' : 'Upcoming';

      if (!selectedBuilderObj || !builderIdVal) {
        showToast('Pehle Builder select karein (ya Add Builder se builder add karein).', true);
        return;
      }
      if (!name || !city) {
        showToast('Project Name aur City required hain.', true);
        return;
      }

      var origHtml = saveNewProjectBtn.innerHTML;
      saveNewProjectBtn.disabled = true;
      saveNewProjectBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin icon-mr"></i> Adding...';

      apiRequest('/api/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          builder_id: selectedBuilderObj.id,
          builder_name: selectedBuilderObj.name,
          name: name,
          project_type: pType,
          country: country,
          state: state,
          city: city,
          status: status
        })
      })
        .then(function () {
          if (addProjectName) addProjectName.value = '';
          if (addProjectState) addProjectState.value = '';
          if (addProjectCity) addProjectCity.value = '';
          showToast('Project "' + name + '" added to D1!');
          return refreshAllBuilderData().then(function () {
            activateSection('sectionProjects');
          });
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to add project.', true);
        })
        .finally(function () {
          saveNewProjectBtn.disabled = false;
          saveNewProjectBtn.innerHTML = origHtml;
        });
    });
  }

  // Edit Builder Logo & Modal
  if (editBuilderLogoFile) {
    editBuilderLogoFile.addEventListener('change', function () {
      var file = editBuilderLogoFile.files && editBuilderLogoFile.files[0];
      if (!file) return;
      var localUrl = URL.createObjectURL(file);
      renderLogoPreview(editBuilderLogoPreview, editBuilderLogoStatus, localUrl, 'Optimizing to WebP & uploading...');
      uploadBuilderLogoFile(file)
        .then(function (res) {
          pendingEditBuilderLogoKey = res.key;
          renderLogoPreview(
            editBuilderLogoPreview,
            editBuilderLogoStatus,
            res.key,
            'Uploaded (' + res.width + '×' + res.height + ' · ' + res.kb + ' KB ' + res.fmt + '). Save Changes to apply.'
          );
          showToast('Builder logo uploaded (' + res.fmt + ').');
        })
        .catch(function (err) {
          renderLogoPreview(editBuilderLogoPreview, editBuilderLogoStatus, pendingEditBuilderLogoKey, err.message || 'Logo upload failed.');
          editBuilderLogoFile.value = '';
          showToast(err.message || 'Logo upload failed.', true);
        });
    });
  }

  if (clearEditBuilderLogoBtn) {
    clearEditBuilderLogoBtn.addEventListener('click', function () {
      pendingEditBuilderLogoKey = '';
      if (editBuilderLogoFile) editBuilderLogoFile.value = '';
      renderLogoPreview(editBuilderLogoPreview, editBuilderLogoStatus, '', 'Logo removed. Save Changes to apply.');
    });
  }

  function openEditBuilderModal(builderId) {
    var item = buildersList.find(function (b) { return Number(b.id) === Number(builderId); });
    if (!editBuilderModal || !item) return;
    activeBuilderId = item.id;
    if (editBuilderName) editBuilderName.value = item.name || '';
    if (editBuilderWebsite) editBuilderWebsite.value = item.website || '';
    if (editBuilderCountry) editBuilderCountry.value = normalizeCountry(item.country);
    if (editBuilderState) editBuilderState.value = item.state || '';
    if (editBuilderCity) editBuilderCity.value = item.city || '';
    if (editBuilderRera) editBuilderRera.value = item.rera_id || '';
    if (editBuilderStatus) editBuilderStatus.value = item.status || 'Active';
    pendingEditBuilderLogoKey = item.logo_r2_key || '';
    if (editBuilderLogoFile) editBuilderLogoFile.value = '';
    renderLogoPreview(
      editBuilderLogoPreview,
      editBuilderLogoStatus,
      pendingEditBuilderLogoKey,
      pendingEditBuilderLogoKey ? 'Current builder logo attached.' : 'Rectangle PNG, JPG or WEBP (auto-resized to 600×300 WebP).'
    );
    editBuilderModal.classList.add('open');
  }

  function closeEditBuilderModal() {
    if (editBuilderModal) editBuilderModal.classList.remove('open');
    activeBuilderId = null;
  }

  if (closeEditBuilderBtn) closeEditBuilderBtn.addEventListener('click', closeEditBuilderModal);
  if (cancelEditBuilderBtn) cancelEditBuilderBtn.addEventListener('click', closeEditBuilderModal);
  if (editBuilderModal) {
    editBuilderModal.addEventListener('click', function (e) {
      if (e.target === editBuilderModal) closeEditBuilderModal();
    });
  }

  if (editBuilderForm) {
    editBuilderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeBuilderId) return;
      var name = editBuilderName ? editBuilderName.value.trim() : '';
      var website = editBuilderWebsite ? editBuilderWebsite.value.trim() : '';
      var country = editBuilderCountry ? normalizeCountry(editBuilderCountry.value) : 'India';
      var state = editBuilderState ? editBuilderState.value.trim() : '';
      var city = editBuilderCity ? editBuilderCity.value.trim() : '';
      var rera = editBuilderRera ? editBuilderRera.value.trim() : '';
      var status = editBuilderStatus ? editBuilderStatus.value : 'Active';

      apiRequest('/api/builders', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: activeBuilderId,
          name: name,
          website: website,
          country: country,
          state: state,
          city: city,
          rera_id: rera,
          status: status,
          logo_r2_key: pendingEditBuilderLogoKey
        })
      })
        .then(function () {
          closeEditBuilderModal();
          showToast('Builder "' + name + '" updated in D1!');
          return refreshAllBuilderData();
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to update builder.', true);
        });
    });
  }

  if (deleteBuilderBtn) {
    deleteBuilderBtn.addEventListener('click', function () {
      if (!activeBuilderId) return;
      var idToDelete = activeBuilderId;
      apiRequest('/api/builders?id=' + encodeURIComponent(String(idToDelete)), { method: 'DELETE' })
        .then(function () {
          closeEditBuilderModal();
          showToast('Builder deleted from D1.');
          return refreshAllBuilderData();
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to delete builder.', true);
        });
    });
  }

  // Edit Project Modal
  function openEditProjectModal(projectId) {
    var item = projectsList.find(function (p) { return Number(p.id) === Number(projectId); });
    if (!editProjectModal || !item) return;
    activeProjectId = item.id;
    if (editProjectName) editProjectName.value = item.name || '';
    if (editProjectBuilder) {
      var bName = item.builder_name || '';
      if (bName && !Array.prototype.some.call(editProjectBuilder.options, function (o) { return o.value === bName; })) {
        var extraOpt = document.createElement('option');
        extraOpt.value = bName;
        extraOpt.textContent = bName;
        editProjectBuilder.appendChild(extraOpt);
      }
      editProjectBuilder.value = bName;
    }
    if (editProjectType) editProjectType.value = item.project_type || 'Residential';
    if (editProjectCountry) editProjectCountry.value = normalizeCountry(item.country);
    if (editProjectState) editProjectState.value = item.state || '';
    if (editProjectCity) editProjectCity.value = item.city || '';
    if (editProjectStatus) editProjectStatus.value = item.status || 'Active';
    editProjectModal.classList.add('open');
  }

  function closeEditProjectModal() {
    if (editProjectModal) editProjectModal.classList.remove('open');
    activeProjectId = null;
  }

  if (closeEditProjectBtn) closeEditProjectBtn.addEventListener('click', closeEditProjectModal);
  if (cancelEditProjectBtn) cancelEditProjectBtn.addEventListener('click', closeEditProjectModal);
  if (editProjectModal) {
    editProjectModal.addEventListener('click', function (e) {
      if (e.target === editProjectModal) closeEditProjectModal();
    });
  }

  if (editProjectForm) {
    editProjectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeProjectId) return;
      var builderName = editProjectBuilder ? editProjectBuilder.value : '';
      var opt = editProjectBuilder && editProjectBuilder.options[editProjectBuilder.selectedIndex];
      var builderId = opt && opt.getAttribute('data-builder-id') ? Number(opt.getAttribute('data-builder-id')) : null;
      var newName = editProjectName ? editProjectName.value.trim() : '';

      apiRequest('/api/projects', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: activeProjectId,
          builder_id: builderId,
          builder_name: builderName,
          name: newName,
          project_type: editProjectType ? editProjectType.value : 'Residential',
          country: editProjectCountry ? normalizeCountry(editProjectCountry.value) : 'India',
          state: editProjectState ? editProjectState.value.trim() : '',
          city: editProjectCity ? editProjectCity.value.trim() : '',
          status: editProjectStatus ? editProjectStatus.value : 'Active'
        })
      })
        .then(function () {
          closeEditProjectModal();
          showToast('Project "' + newName + '" updated in D1!');
          return refreshAllBuilderData();
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to update project.', true);
        });
    });
  }

  if (deleteProjectBtn) {
    deleteProjectBtn.addEventListener('click', function () {
      if (!activeProjectId) return;
      var idToDelete = activeProjectId;
      apiRequest('/api/projects?id=' + encodeURIComponent(String(idToDelete)), { method: 'DELETE' })
        .then(function () {
          closeEditProjectModal();
          showToast('Project deleted from D1.');
          return refreshAllBuilderData();
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to delete project.', true);
        });
    });
  }

  // Tagged Studios Modal
  function openStudiosModal(card) {
    if (!studiosModal || !card) return;
    var projectName = card.getAttribute('data-name') || 'Project';
    var builderName = card.getAttribute('data-builder') || 'Builder';
    var city = card.getAttribute('data-city') || 'City';
    var country = card.getAttribute('data-country') || '';

    if (studiosTitle) studiosTitle.textContent = 'Studios in ' + projectName;
    if (studiosSub) studiosSub.textContent = builderName + ' · ' + city + (country ? ', ' + country : '') + ' — City-matched verified practices in D1.';

    if (studiosList) {
      studiosList.innerHTML = '<div class="empty-box-card" style="padding:18px;"><p>Loading matching studios...</p></div>';
    }
    studiosModal.classList.add('open');

    apiRequest('/api/providers?status=Approved', { method: 'GET' })
      .then(function (data) {
        var list = Array.isArray(data.items) ? data.items : [];
        var matches = list.filter(function (p) {
          return String(p.city || '').trim().toLowerCase() === city.trim().toLowerCase();
        }).slice(0, 8);
        if (!studiosList) return;
        if (!matches.length) {
          studiosList.innerHTML = '<div class="empty-box-card" style="padding:18px;"><p>No approved studios currently listed in ' + esc(city) + '.</p></div>';
          return;
        }
        studiosList.innerHTML = matches.map(function (st) {
          var roleLbl = st.role === 'Interior' ? 'Interior Designer' : (st.role || 'Architect');
          var badgeCls = st.role === 'Interior' ? 'manager' : st.role === 'Supplier' ? 'editor' : 'admin';
          return '<div class="tagged-studio-item">' +
            '<div class="tagged-studio-info">' +
              '<strong>' + esc(st.name) + '</strong>' +
              '<span>' + esc(st.specialty || roleLbl) + ' · ' + esc([st.city, st.country].filter(Boolean).join(', ')) + '</span>' +
            '</div>' +
            '<div class="tagged-studio-meta">' +
              '<span class="role-badge ' + badgeCls + '">' + esc(roleLbl) + '</span>' +
              '<a href="studios.html" class="btn-table"><i class="fas fa-eye"></i> Inspect</a>' +
            '</div>' +
          '</div>';
        }).join('');
      })
      .catch(function () {
        if (studiosList) {
          studiosList.innerHTML = '<div class="empty-box-card" style="padding:18px;"><p>Could not load directory matches.</p></div>';
        }
      });
  }

  function closeStudiosModal() {
    if (studiosModal) studiosModal.classList.remove('open');
  }

  if (closeStudiosBtn) closeStudiosBtn.addEventListener('click', closeStudiosModal);
  if (doneStudiosBtn) doneStudiosBtn.addEventListener('click', closeStudiosModal);
  if (studiosModal) {
    studiosModal.addEventListener('click', function (e) {
      if (e.target === studiosModal) closeStudiosModal();
    });
  }

  // Event Delegation on Dynamic Grids
  if (buildersGrid) {
    buildersGrid.addEventListener('click', function (e) {
      var viewBtn = e.target.closest('.builder-view-projects');
      if (viewBtn) {
        var bName = viewBtn.getAttribute('data-builder');
        resetProjectFilters();
        if (projectBuilder && bName) {
          projectBuilder.value = bName;
          filterProjects();
        }
        activateSection('sectionProjects');
        return;
      }
      var editBtn = e.target.closest('.builder-edit-btn');
      if (editBtn) {
        var card = editBtn.closest('.builder-card');
        if (card) openEditBuilderModal(card.getAttribute('data-id'));
      }
    });
  }

  if (projectsGrid) {
    projectsGrid.addEventListener('click', function (e) {
      var studiosBtn = e.target.closest('.project-studios-btn');
      if (studiosBtn) {
        var pCard = studiosBtn.closest('.project-card');
        if (pCard) openStudiosModal(pCard);
        return;
      }
      var editBtn = e.target.closest('.project-edit-btn');
      if (editBtn) {
        var card = editBtn.closest('.project-card');
        if (card) openEditProjectModal(card.getAttribute('data-id'));
      }
    });
  }

  // Save Linking Rules
  if (saveLinkingRulesBtn) {
    saveLinkingRulesBtn.addEventListener('click', function () {
      var payload = {
        allowManualProjects: ruleManualCb ? !!ruleManualCb.checked : true,
        displayVerifiedBadge: ruleVerifiedCb ? !!ruleVerifiedCb.checked : true
      };
      apiRequest('/api/settings', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key: 'builder_linking_rules', value: payload })
      })
        .then(function () {
          showToast('Builder linking rules saved to Cloudflare D1!');
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to save linking rules.', true);
        });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeEditBuilderModal();
      closeEditProjectModal();
      closeStudiosModal();
    }
  });
})();
