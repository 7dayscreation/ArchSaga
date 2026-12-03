/*
  Real Estate Builder — ArchSaga Admin
  Search, cascading location filters, and 4-column box filtering
  for Builders Directory (#sectionBuilders) & Builder Projects (#sectionProjects).
*/

(function () {
  'use strict';

  function activateSection(sectionId) {
    var navItem = document.querySelector('.settings-nav-item[data-section="' + sectionId + '"]');
    if (navItem) {
      navItem.click();
    }
  }

  // =============================================
  // 1. BUILDERS DIRECTORY FILTERING
  // =============================================
  var builderCards = Array.prototype.slice.call(document.querySelectorAll('#buildersBoxGrid .builder-card'));
  var builderSearch = document.getElementById('builderSearchInput');
  var builderCountry = document.getElementById('builderCountryFilter');
  var builderState = document.getElementById('builderStateFilter');
  var builderCity = document.getElementById('builderCityFilter');
  var builderStatus = document.getElementById('builderStatusFilter');
  var buildersVisibleEl = document.getElementById('buildersVisibleCount');
  var buildersTotalEl = document.getElementById('buildersTotalCount');
  var buildersEmpty = document.getElementById('buildersEmptyState');
  var buildersGrid = document.getElementById('buildersBoxGrid');

  function populateSelect(selectEl, values, prefix) {
    if (!selectEl) return;
    var current = selectEl.value;
    selectEl.innerHTML = '<option value="ALL">' + prefix + ': All</option>';
    values.forEach(function (val) {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
    if (values.indexOf(current) !== -1) {
      selectEl.value = current;
    } else {
      selectEl.value = 'ALL';
    }
  }

  function uniqueAttr(cards, attr) {
    var map = {};
    var list = [];
    cards.forEach(function (c) {
      var v = c.getAttribute(attr);
      if (v && !map[v]) {
        map[v] = true;
        list.push(v);
      }
    });
    return list.sort();
  }

  function syncBuilderLocationOptions() {
    if (!builderCountry || !builderState || !builderCity) return;
    var country = builderCountry.value;
    var statePool = country === 'ALL'
      ? builderCards
      : builderCards.filter(function (c) { return c.getAttribute('data-country') === country; });

    populateSelect(builderState, uniqueAttr(statePool, 'data-state'), 'State');

    var state = builderState.value;
    var cityPool = state === 'ALL'
      ? statePool
      : statePool.filter(function (c) { return c.getAttribute('data-state') === state; });

    populateSelect(builderCity, uniqueAttr(cityPool, 'data-city'), 'City');
  }

  function filterBuilders() {
    var q = (builderSearch ? builderSearch.value : '').trim().toLowerCase();
    var country = builderCountry ? builderCountry.value : 'ALL';
    var state = builderState ? builderState.value : 'ALL';
    var city = builderCity ? builderCity.value : 'ALL';
    var status = builderStatus ? builderStatus.value : 'ALL';

    var visible = 0;
    builderCards.forEach(function (card) {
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
    if (buildersTotalEl) buildersTotalEl.textContent = String(builderCards.length);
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

  // =============================================
  // 2. BUILDER PROJECTS FILTERING
  // =============================================
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('#projectsBoxGrid .project-card'));
  var projectSearch = document.getElementById('projectSearchInput');
  var projectBuilder = document.getElementById('projectBuilderFilter');
  var projectType = document.getElementById('projectTypeFilter');
  var projectCountry = document.getElementById('projectCountryFilter');
  var projectCity = document.getElementById('projectCityFilter');
  var projectStatus = document.getElementById('projectStatusFilter');
  var projectsVisibleEl = document.getElementById('projectsVisibleCount');
  var projectsTotalEl = document.getElementById('projectsTotalCount');
  var projectsEmpty = document.getElementById('projectsEmptyState');
  var projectsGrid = document.getElementById('projectsBoxGrid');

  function syncProjectCityOptions() {
    if (!projectCountry || !projectCity) return;
    var country = projectCountry.value;
    var cityPool = country === 'ALL'
      ? projectCards
      : projectCards.filter(function (c) { return c.getAttribute('data-country') === country; });
    populateSelect(projectCity, uniqueAttr(cityPool, 'data-city'), 'City');
  }

  function filterProjects() {
    var q = (projectSearch ? projectSearch.value : '').trim().toLowerCase();
    var builder = projectBuilder ? projectBuilder.value : 'ALL';
    var type = projectType ? projectType.value : 'ALL';
    var country = projectCountry ? projectCountry.value : 'ALL';
    var city = projectCity ? projectCity.value : 'ALL';
    var status = projectStatus ? projectStatus.value : 'ALL';

    var visible = 0;
    projectCards.forEach(function (card) {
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
    if (projectsTotalEl) projectsTotalEl.textContent = String(projectCards.length);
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

  // View Projects shortcut from Builder card
  document.querySelectorAll('.builder-view-projects').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var builderName = this.getAttribute('data-builder');
      resetProjectFilters();
      if (projectBuilder && builderName) {
        projectBuilder.value = builderName;
        filterProjects();
      }
      activateSection('sectionProjects');
    });
  });

  // Initialize counts and cascading options
  syncBuilderLocationOptions();
  filterBuilders();
  syncProjectCityOptions();
  filterProjects();

  // =============================================
  // 3. TOAST HELPER
  // =============================================
  function showToast(message) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = '<i class="fas fa-check-circle lime-check"></i> ' + message;
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 2800);
  }

  // =============================================
  // 4. EDIT BUILDER PROJECT POPUP MODAL
  // =============================================
  var editModal = document.getElementById('editProjectModal');
  var editForm = document.getElementById('editProjectForm');
  var editNameInput = document.getElementById('editProjectName');
  var editBuilderSelect = document.getElementById('editProjectBuilder');
  var editTypeSelect = document.getElementById('editProjectType');
  var editCountrySelect = document.getElementById('editProjectCountry');
  var editCityInput = document.getElementById('editProjectCity');
  var editStatusSelect = document.getElementById('editProjectStatus');
  var closeEditBtn = document.getElementById('closeEditProjectModal');
  var cancelEditBtn = document.getElementById('cancelEditProjectBtn');
  var activeProjectCard = null;

  function openEditModal(card) {
    if (!editModal || !card) return;
    activeProjectCard = card;
    if (editNameInput) editNameInput.value = card.getAttribute('data-name') || '';
    if (editBuilderSelect) editBuilderSelect.value = card.getAttribute('data-builder') || 'Adani Realty';
    if (editTypeSelect) editTypeSelect.value = card.getAttribute('data-type') || 'Mixed-Use';
    if (editCountrySelect) editCountrySelect.value = card.getAttribute('data-country') || 'India';
    if (editCityInput) editCityInput.value = card.getAttribute('data-city') || '';
    if (editStatusSelect) editStatusSelect.value = card.getAttribute('data-status') || 'Live';
    editModal.classList.add('open');
  }

  function closeEditModal() {
    if (editModal) editModal.classList.remove('open');
    activeProjectCard = null;
  }

  document.querySelectorAll('.project-edit-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openEditModal(this.closest('.project-card'));
    });
  });

  if (closeEditBtn) closeEditBtn.addEventListener('click', closeEditModal);
  if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeEditModal);
  if (editModal) {
    editModal.addEventListener('click', function (e) {
      if (e.target === editModal) closeEditModal();
    });
  }

  if (editForm) {
    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeProjectCard) return;

      var newName = editNameInput.value.trim();
      var newBuilder = editBuilderSelect.value;
      var newType = editTypeSelect.value;
      var newCountry = editCountrySelect.value;
      var newCity = editCityInput.value.trim();
      var newStatus = editStatusSelect.value;

      activeProjectCard.setAttribute('data-name', newName);
      activeProjectCard.setAttribute('data-builder', newBuilder);
      activeProjectCard.setAttribute('data-type', newType);
      activeProjectCard.setAttribute('data-country', newCountry);
      activeProjectCard.setAttribute('data-city', newCity);
      activeProjectCard.setAttribute('data-status', newStatus);

      var titleEl = activeProjectCard.querySelector('.catalog-box-title');
      if (titleEl) titleEl.textContent = newName;

      var subEl = activeProjectCard.querySelector('.catalog-box-sub');
      if (subEl) subEl.innerHTML = '<i class="fas fa-building"></i> ' + newBuilder;

      var typeBadge = activeProjectCard.querySelector('.role-badge');
      if (typeBadge) {
        typeBadge.textContent = newType;
        typeBadge.className = 'role-badge ' + (newType === 'Residential' ? 'manager' : newType === 'Township' ? 'editor' : 'admin');
      }

      var statusBadge = activeProjectCard.querySelector('.status-badge');
      if (statusBadge) {
        statusBadge.className = 'status-badge ' + (newStatus === 'Live' ? 'connected' : 'pending');
        statusBadge.innerHTML = '<span class="status-dot"></span> ' + newStatus;
      }

      var firstStat = activeProjectCard.querySelector('.catalog-stat-pill');
      if (firstStat) {
        firstStat.innerHTML = '<strong>' + newCity + '</strong><span>' + newCountry + '</span>';
      }

      syncProjectCityOptions();
      filterProjects();
      closeEditModal();
      showToast('Project "' + newName + '" updated!');
    });
  }

  // =============================================
  // 5. TAGGED STUDIOS POPUP MODAL
  // =============================================
  var studiosModal = document.getElementById('taggedStudiosModal');
  var studiosTitle = document.getElementById('taggedStudiosTitle');
  var studiosSub = document.getElementById('taggedStudiosSub');
  var studiosList = document.getElementById('taggedStudiosList');
  var closeStudiosBtn = document.getElementById('closeTaggedStudiosModal');
  var doneStudiosBtn = document.getElementById('doneTaggedStudiosBtn');

  function openStudiosModal(card) {
    if (!studiosModal || !card) return;
    var projectName = card.getAttribute('data-name') || 'Project';
    var builderName = card.getAttribute('data-builder') || 'Builder';
    var city = card.getAttribute('data-city') || 'City';
    var country = card.getAttribute('data-country') || '';

    if (studiosTitle) studiosTitle.textContent = 'Studios in ' + projectName;
    if (studiosSub) studiosSub.textContent = builderName + ' · ' + city + (country ? ', ' + country : '') + ' — Architects, Interiors & Suppliers tagged on this project.';

    var sampleStudios = [
      { name: 'Studio Verve', role: 'Architect', badge: 'admin', work: 'Tower Layout & Master Architecture' },
      { name: 'KalaKriti Design', role: 'Interior Designer', badge: 'manager', work: 'Sample Flat & Clubhouse Interiors' },
      { name: 'Brick & Beam Supply', role: 'Supplier', badge: 'editor', work: 'Facade Cladding & Stone Material' }
    ];

    if (studiosList) {
      studiosList.innerHTML = sampleStudios.map(function (st) {
        return '<div class="tagged-studio-item">' +
          '<div class="tagged-studio-info">' +
            '<strong>' + st.name + '</strong>' +
            '<span>' + st.work + ' · ' + city + '</span>' +
          '</div>' +
          '<div class="tagged-studio-meta">' +
            '<span class="role-badge ' + st.badge + '">' + st.role + '</span>' +
            '<a href="studios.html" class="btn-table"><i class="fas fa-eye"></i> Inspect</a>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    studiosModal.classList.add('open');
  }

  function closeStudiosModal() {
    if (studiosModal) studiosModal.classList.remove('open');
  }

  document.querySelectorAll('.project-studios-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openStudiosModal(this.closest('.project-card'));
    });
  });

  if (closeStudiosBtn) closeStudiosBtn.addEventListener('click', closeStudiosModal);
  if (doneStudiosBtn) doneStudiosBtn.addEventListener('click', closeStudiosModal);
  if (studiosModal) {
    studiosModal.addEventListener('click', function (e) {
      if (e.target === studiosModal) closeStudiosModal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeEditModal();
      closeStudiosModal();
    }
  });
})();
