/*
  Lead Center — ArchSaga Admin
  Powers both ArchSaga Lead Flows:
  1. Multi-Provider Requests (Store -> Verify -> Send to Selected Provider Profiles & Emails)
  2. Direct 1-to-1 & Sent Leads Tracker (Search, filters, Inspect & Track, Resend Email)
*/

(function () {
  'use strict';

  function activateSection(sectionId) {
    var navItem = document.querySelector('.settings-nav-item[data-section="' + sectionId + '"]');
    if (navItem) navItem.click();
  }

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

  function uniqueAttr(cards, attr) {
    var seen = {};
    var out = [];
    cards.forEach(function (card) {
      var val = card.getAttribute(attr);
      if (val && !seen[val]) {
        seen[val] = true;
        out.push(val);
      }
    });
    return out.sort();
  }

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
    selectEl.value = values.indexOf(current) !== -1 ? current : 'ALL';
  }

  function renderClientGrid(gridEl, card) {
    if (!gridEl || !card) return;
    var client = card.getAttribute('data-client') || '';
    var phone = card.getAttribute('data-phone') || '';
    var email = card.getAttribute('data-email') || '';
    var otp = card.getAttribute('data-otp') || 'Verified';
    var city = card.getAttribute('data-city') || '';
    var state = card.getAttribute('data-state') || '';
    var country = card.getAttribute('data-country') || '';
    var area = card.getAttribute('data-area') || '';
    var budget = card.getAttribute('data-budget') || '';
    var flow = card.getAttribute('data-flow') || '';
    var service = card.getAttribute('data-service') || '';

    gridEl.innerHTML =
      '<div class="inspect-detail-item"><span>Client &amp; Verification</span><strong>' + client + ' · ' + otp + '</strong></div>' +
      '<div class="inspect-detail-item"><span>Contact</span><strong>' + phone + ' · ' + email + '</strong></div>' +
      '<div class="inspect-detail-item"><span>Location</span><strong>' + city + ', ' + state + ', ' + country + '</strong></div>' +
      '<div class="inspect-detail-item"><span>Scope &amp; Budget</span><strong>' + area + ' · ' + budget + '</strong></div>' +
      '<div class="inspect-detail-item"><span>Requested Service</span><strong>' + service + '</strong></div>' +
      '<div class="inspect-detail-item"><span>Lead Flow</span><strong>' + flow + '</strong></div>';
  }

  function renderProviderList(listEl, card, withCheckboxes) {
    if (!listEl || !card) return;
    var raw = card.getAttribute('data-providers') || '';
    var items = raw ? raw.split(';') : [];

    listEl.innerHTML = items.map(function (entry, idx) {
      var parts = entry.split('|');
      var name = parts[0] || 'Studio';
      var cat = parts[1] || 'Architect';
      var rating = parts[2] || '4.8★';
      var delivery = parts[3] || 'Profile + Email';
      var badgeCls = cat === 'Interior Designer' ? 'manager' : cat === 'Supplier' ? 'editor' : 'admin';

      var rightSide = withCheckboxes
        ? '<div class="table-action-group"><button type="button" class="btn-table js-popup-view-profile" data-provider-name="' + name + '"><i class="fas fa-user"></i> View Profile</button><label class="checkbox-item"><input type="checkbox" class="js-provider-select" checked> <span class="role-badge ' + badgeCls + '">' + cat + '</span></label></div>'
        : '<div class="table-action-group"><span class="delivery-tag">' + delivery + '</span><button type="button" class="btn-table js-popup-view-profile" data-provider-name="' + name + '"><i class="fas fa-user"></i> View Profile</button></div>';

      return '<div class="lead-provider-row">' +
        '<div class="lead-provider-info">' +
          '<span class="lead-priority-rank">#' + (idx + 1) + '</span>' +
          '<div>' +
            '<span class="lead-provider-name">' + name + ' (' + rating + ')</span>' +
            '<span class="lead-provider-meta">' + cat + ' · ' + delivery + '</span>' +
          '</div>' +
        '</div>' +
        rightSide +
      '</div>';
    }).join('');
  }

  function updateCardStatus(card, newStatus, badgeText) {
    card.setAttribute('data-status', newStatus);
    var statusBadge = card.querySelector('.status-badge');
    if (statusBadge) {
      var cls = (newStatus === 'Verified & Sent' || newStatus === 'Sent to Profile & Email' || newStatus === 'Viewed by Provider' || newStatus === 'Responded')
        ? 'connected'
        : newStatus === 'Rejected'
          ? 'disconnected'
          : 'pending';
      statusBadge.className = 'status-badge ' + cls;
      statusBadge.innerHTML = '<span class="status-dot"></span> ' + (badgeText || newStatus);
    }
  }

  // Modal references
  var verifyModal = document.getElementById('verifyDispatchModal');
  var verifyForm = document.getElementById('verifyDispatchForm');
  var verifyTitle = document.getElementById('verifyModalTitle');
  var verifySub = document.getElementById('verifyModalSub');
  var verifyClientGrid = document.getElementById('verifyClientGrid');
  var verifyBrief = document.getElementById('verifyLeadBrief');
  var verifyProviders = document.getElementById('verifyProviderList');
  var sendProfileCheck = document.getElementById('sendToProfileCheck');
  var sendEmailCheck = document.getElementById('sendToEmailCheck');
  var closeVerifyBtn = document.getElementById('closeVerifyModal');
  var cancelVerifyBtn = document.getElementById('cancelVerifyModalBtn');

  var inspectModal = document.getElementById('inspectLeadModal');
  var inspectTitle = document.getElementById('inspectLeadTitle');
  var inspectSub = document.getElementById('inspectLeadSub');
  var inspectGrid = document.getElementById('inspectLeadGrid');
  var inspectBrief = document.getElementById('inspectLeadBrief');
  var inspectProviders = document.getElementById('inspectLeadProviders');
  var closeInspectBtn = document.getElementById('closeInspectLeadModal');
  var doneInspectBtn = document.getElementById('closeInspectLeadDoneBtn');
  var resendEmailBtn = document.getElementById('resendEmailBtn');

  var rejectModal = document.getElementById('rejectLeadModal');
  var rejectForm = document.getElementById('rejectLeadForm');
  var rejectTarget = document.getElementById('rejectLeadTarget');
  var rejectReason = document.getElementById('rejectLeadReason');
  var closeRejectBtn = document.getElementById('closeRejectLeadModal');
  var cancelRejectBtn = document.getElementById('cancelRejectLeadBtn');

  var activeCard = null;
  var activeRefresh = null;

  function openVerifyModal(card, refreshFn) {
    if (!verifyModal || !card) return;
    activeCard = card;
    activeRefresh = refreshFn;
    if (verifyTitle) verifyTitle.textContent = 'Verify & Send ' + (card.getAttribute('data-id') || '') + ' · ' + (card.getAttribute('data-client') || '');
    if (verifySub) verifySub.textContent = (card.getAttribute('data-service') || 'Service Inquiry') + ' — ' + (card.getAttribute('data-city') || '');
    renderClientGrid(verifyClientGrid, card);
    if (verifyBrief) verifyBrief.textContent = card.getAttribute('data-brief') || '';
    renderProviderList(verifyProviders, card, true);
    verifyModal.classList.add('open');
  }

  function openInspectModal(card, refreshFn) {
    if (!inspectModal || !card) return;
    activeCard = card;
    activeRefresh = refreshFn;
    if (inspectTitle) inspectTitle.textContent = (card.getAttribute('data-id') || '') + ' · ' + (card.getAttribute('data-client') || '');
    if (inspectSub) inspectSub.textContent = (card.getAttribute('data-flow') || '') + ' Request · ' + (card.getAttribute('data-status') || '');
    renderClientGrid(inspectGrid, card);
    if (inspectBrief) inspectBrief.textContent = card.getAttribute('data-brief') || '';
    renderProviderList(inspectProviders, card, false);
    inspectModal.classList.add('open');
  }

  function openRejectModal(card, refreshFn) {
    if (!rejectModal || !card) return;
    activeCard = card;
    activeRefresh = refreshFn;
    if (rejectTarget) rejectTarget.value = (card.getAttribute('data-id') || '') + ' · ' + (card.getAttribute('data-client') || '') + ' (' + (card.getAttribute('data-city') || '') + ')';
    if (rejectReason) rejectReason.value = '';
    rejectModal.classList.add('open');
  }

  function closeAllModals() {
    if (verifyModal) verifyModal.classList.remove('open');
    if (inspectModal) inspectModal.classList.remove('open');
    if (rejectModal) rejectModal.classList.remove('open');
    activeCard = null;
    activeRefresh = null;
  }

  [closeVerifyBtn, cancelVerifyBtn, closeInspectBtn, doneInspectBtn, closeRejectBtn, cancelRejectBtn].forEach(function (btn) {
    if (btn) btn.addEventListener('click', closeAllModals);
  });

  [verifyModal, inspectModal, rejectModal].forEach(function (modal) {
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeAllModals();
      });
    }
  });

  if (verifyForm) {
    verifyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeCard) return;

      var toProfile = sendProfileCheck && sendProfileCheck.checked;
      var toEmail = sendEmailCheck && sendEmailCheck.checked;
      if (!toProfile && !toEmail) {
        showToast('Select Profile Dashboard or Email delivery channel.');
        return;
      }

      var checkedProviders = verifyProviders ? verifyProviders.querySelectorAll('.js-provider-select:checked').length : 1;
      if (!checkedProviders) {
        showToast('Select at least one service provider.');
        return;
      }

      updateCardStatus(activeCard, 'Verified & Sent', 'Verified & Sent');
      var leadId = activeCard.getAttribute('data-id') || 'Lead';
      if (activeRefresh) activeRefresh();
      closeAllModals();

      var channels = (toProfile && toEmail) ? 'Profile & Email' : toProfile ? 'Profile Dashboard' : 'Email';
      showToast(leadId + ' verified & sent to ' + checkedProviders + ' provider(s) via ' + channels + '!');
    });
  }

  if (resendEmailBtn) {
    resendEmailBtn.addEventListener('click', function () {
      if (!activeCard) return;
      var leadId = activeCard.getAttribute('data-id') || 'Lead';
      closeAllModals();
      showToast('Lead email alert resent for ' + leadId + '!');
    });
  }

  if (rejectForm) {
    rejectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeCard) return;
      updateCardStatus(activeCard, 'Rejected', 'Rejected');
      var leadId = activeCard.getAttribute('data-id') || 'Lead';
      if (activeRefresh) activeRefresh();
      closeAllModals();
      showToast(leadId + ' marked rejected and blocked from routing.');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (profileModal && profileModal.classList.contains('open')) {
        closeProfileModal();
      } else {
        closeAllModals();
      }
    }
  });

  // =============================================
  // SERVICE PROVIDER PROFILE POPUP MODAL
  // =============================================
  var PROVIDER_PROFILES = window.ARCHSAGA_PROVIDER_PROFILES || {};

  var profileModal = document.getElementById('providerProfileModal');
  var profileSwitcher = document.getElementById('providerSwitcherTabs');
  var profileHero = document.getElementById('providerProfileHero');
  var profileGrid = document.getElementById('providerProfileGrid');
  var profileServices = document.getElementById('providerProfileServices');
  var profileDirectoryLink = document.getElementById('providerDirectoryLink');
  var closeProfileBtn = document.getElementById('closeProviderProfileModal');
  var doneProfileBtn = document.getElementById('doneProviderProfileBtn');

  function closeProfileModal() {
    if (profileModal) profileModal.classList.remove('open');
  }

  function renderSingleProviderProfile(providerInfo, fallbackCard) {
    var name = providerInfo.name;
    var cat = providerInfo.cat || (fallbackCard && fallbackCard.getAttribute('data-category')) || 'Architect';
    var rating = providerInfo.rating || '4.8★';
    var profile = PROVIDER_PROFILES[name] || {
      owner: 'Verified Principal',
      category: cat,
      rating: rating,
      fee: 'Custom Quote',
      license: 'Verified Reg.',
      location: fallbackCard ? ((fallbackCard.getAttribute('data-city') || '') + ', ' + (fallbackCard.getAttribute('data-country') || '')) : 'Global',
      projects: '15+ Completed',
      email: 'contact@archsaga.com',
      website: 'archsaga.com',
      directory: cat === 'Interior Designer' ? 'interiors.html' : cat === 'Supplier' ? 'suppliers.html' : 'studios.html',
      services: [cat + ' Consultation', 'Design Execution', 'Verified Builder Projects']
    };

    var iconCls = profile.category === 'Interior Designer' ? 'fa-couch' : profile.category === 'Supplier' ? 'fa-boxes-stacked' : 'fa-compass-drafting';
    var badgeCls = profile.category === 'Interior Designer' ? 'manager' : profile.category === 'Supplier' ? 'editor' : 'admin';

    if (profileHero) {
      profileHero.innerHTML =
        '<div class="provider-profile-head">' +
          '<div class="provider-profile-avatar"><i class="fas ' + iconCls + '"></i></div>' +
          '<div>' +
            '<h4>' + name + '</h4>' +
            '<p>' + profile.owner + ' · ' + profile.location + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="catalog-box-badges">' +
          '<span class="role-badge ' + badgeCls + '">' + profile.category + '</span>' +
          '<span class="status-badge connected"><span class="status-dot"></span> Verified · ' + rating + '</span>' +
        '</div>';
    }

    if (profileGrid) {
      profileGrid.innerHTML =
        '<div class="inspect-detail-item"><span>Pricing / Rate</span><strong>' + profile.fee + '</strong></div>' +
        '<div class="inspect-detail-item"><span>License / Registration</span><strong>' + profile.license + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Portfolio Track Record</span><strong>' + profile.projects + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Email &amp; Website</span><strong>' + profile.email + ' · ' + profile.website + '</strong></div>';
    }

    if (profileServices) {
      profileServices.innerHTML = profile.services.map(function (srv) {
        return '<span class="provider-service-chip"><i class="fas fa-check"></i> ' + srv + '</span>';
      }).join('');
    }

    if (profileDirectoryLink) {
      profileDirectoryLink.setAttribute('href', profile.directory);
    }
  }

  function openProviderProfileModal(card, focusName) {
    if (!profileModal || !card) return;
    var raw = card.getAttribute('data-providers') || '';
    var providers = raw ? raw.split(';').map(function (entry) {
      var parts = entry.split('|');
      return { name: parts[0] || 'Studio', cat: parts[1] || 'Architect', rating: parts[2] || '4.8★' };
    }) : [];

    if (!providers.length) return;

    var selectedIdx = 0;
    if (focusName) {
      providers.forEach(function (p, i) {
        if (p.name === focusName) selectedIdx = i;
      });
    }

    if (profileSwitcher) {
      if (providers.length > 1) {
        profileSwitcher.classList.remove('is-hidden');
        profileSwitcher.innerHTML = providers.map(function (p, i) {
          var activeCls = i === selectedIdx ? ' active' : '';
          return '<button type="button" class="provider-switcher-tab' + activeCls + '" data-idx="' + i + '">#' + (i + 1) + ' ' + p.name + ' (' + p.rating + ')</button>';
        }).join('');

        profileSwitcher.querySelectorAll('.provider-switcher-tab').forEach(function (tab) {
          tab.addEventListener('click', function () {
            profileSwitcher.querySelectorAll('.provider-switcher-tab').forEach(function (t) { t.classList.remove('active'); });
            this.classList.add('active');
            var idx = parseInt(this.getAttribute('data-idx'), 10) || 0;
            renderSingleProviderProfile(providers[idx], card);
          });
        });
      } else {
        profileSwitcher.classList.add('is-hidden');
        profileSwitcher.innerHTML = '';
      }
    }

    renderSingleProviderProfile(providers[selectedIdx], card);
    profileModal.classList.add('open');
  }

  if (closeProfileBtn) closeProfileBtn.addEventListener('click', closeProfileModal);
  if (doneProfileBtn) doneProfileBtn.addEventListener('click', closeProfileModal);
  if (profileModal) {
    profileModal.addEventListener('click', function (e) {
      if (e.target === profileModal) closeProfileModal();
    });
  }

  [verifyProviders, inspectProviders].forEach(function (container) {
    if (container) {
      container.addEventListener('click', function (e) {
        var btn = e.target.closest('.js-popup-view-profile');
        if (btn && activeCard) {
          openProviderProfileModal(activeCard, btn.getAttribute('data-provider-name'));
        }
      });
    }
  });

  // =============================================
  // SCOPED LEAD SECTION INITIALIZATION
  // =============================================
  function initLeadSection(sectionEl) {
    var boxGrid = sectionEl.querySelector('.box-grid-4');
    if (!boxGrid) return;

    var cards = Array.prototype.slice.call(boxGrid.querySelectorAll('.lead-card'));
    var searchInput = sectionEl.querySelector('.js-lead-search');
    var flowFilter = sectionEl.querySelector('.js-lead-flow');
    var categoryFilter = sectionEl.querySelector('.js-lead-category');
    var countryFilter = sectionEl.querySelector('.js-lead-country');
    var stateFilter = sectionEl.querySelector('.js-lead-state');
    var cityFilter = sectionEl.querySelector('.js-lead-city');
    var statusFilter = sectionEl.querySelector('.js-lead-status');
    var visibleCountEl = sectionEl.querySelector('.js-visible-count');
    var totalCountEl = sectionEl.querySelector('.js-total-count');
    var emptyState = sectionEl.querySelector('.js-empty-state');
    var resetBtn = sectionEl.querySelector('.js-reset-filters');
    var emptyResetBtn = sectionEl.querySelector('.js-empty-reset');
    var jumpBtns = sectionEl.querySelectorAll('.js-jump-section');

    function syncLocationOptions() {
      if (!countryFilter || !stateFilter || !cityFilter) return;
      var country = countryFilter.value;
      var statePool = country === 'ALL'
        ? cards
        : cards.filter(function (c) { return c.getAttribute('data-country') === country; });
      populateSelect(stateFilter, uniqueAttr(statePool, 'data-state'), 'State');

      var state = stateFilter.value;
      var cityPool = state === 'ALL'
        ? statePool
        : statePool.filter(function (c) { return c.getAttribute('data-state') === state; });
      populateSelect(cityFilter, uniqueAttr(cityPool, 'data-city'), 'City');
    }

    function filterCards() {
      var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var flow = flowFilter ? flowFilter.value : 'ALL';
      var cat = categoryFilter ? categoryFilter.value : 'ALL';
      var country = countryFilter ? countryFilter.value : 'ALL';
      var state = stateFilter ? stateFilter.value : 'ALL';
      var city = cityFilter ? cityFilter.value : 'ALL';
      var status = statusFilter ? statusFilter.value : 'ALL';

      var visible = 0;
      cards.forEach(function (card) {
        var match = true;
        if (flow !== 'ALL' && card.getAttribute('data-flow') !== flow) match = false;
        if (cat !== 'ALL' && card.getAttribute('data-category') !== cat) match = false;
        if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
        if (state !== 'ALL' && card.getAttribute('data-state') !== state) match = false;
        if (city !== 'ALL' && card.getAttribute('data-city') !== city) match = false;
        if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
        if (q) {
          var hay = [
            card.getAttribute('data-id'),
            card.getAttribute('data-client'),
            card.getAttribute('data-service'),
            card.getAttribute('data-providers'),
            card.getAttribute('data-city'),
            card.getAttribute('data-country')
          ].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) match = false;
        }

        card.classList.toggle('is-hidden', !match);
        if (match) visible += 1;
      });

      if (visibleCountEl) visibleCountEl.textContent = String(visible);
      if (totalCountEl) totalCountEl.textContent = String(cards.length);
      if (emptyState) emptyState.classList.toggle('is-hidden', visible !== 0);
      boxGrid.classList.toggle('is-hidden', visible === 0);
    }

    function resetFilters() {
      if (searchInput) searchInput.value = '';
      if (flowFilter) flowFilter.value = 'ALL';
      if (categoryFilter) categoryFilter.value = 'ALL';
      if (countryFilter) countryFilter.value = 'ALL';
      syncLocationOptions();
      if (stateFilter) stateFilter.value = 'ALL';
      syncLocationOptions();
      if (cityFilter) cityFilter.value = 'ALL';
      if (statusFilter) statusFilter.value = 'ALL';
      filterCards();
    }

    if (searchInput) searchInput.addEventListener('input', filterCards);
    if (flowFilter) flowFilter.addEventListener('change', filterCards);
    if (categoryFilter) categoryFilter.addEventListener('change', filterCards);
    if (countryFilter) {
      countryFilter.addEventListener('change', function () {
        if (stateFilter) stateFilter.value = 'ALL';
        if (cityFilter) cityFilter.value = 'ALL';
        syncLocationOptions();
        filterCards();
      });
    }
    if (stateFilter) {
      stateFilter.addEventListener('change', function () {
        if (cityFilter) cityFilter.value = 'ALL';
        syncLocationOptions();
        filterCards();
      });
    }
    if (cityFilter) cityFilter.addEventListener('change', filterCards);
    if (statusFilter) statusFilter.addEventListener('change', filterCards);
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);
    jumpBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = this.getAttribute('data-target');
        if (target) activateSection(target);
      });
    });

    syncLocationOptions();
    filterCards();

    boxGrid.addEventListener('click', function (e) {
      var verifyBtn = e.target.closest('.js-verify-send-btn');
      if (verifyBtn) {
        openVerifyModal(verifyBtn.closest('.lead-card'), filterCards);
        return;
      }
      var rejectBtn = e.target.closest('.js-reject-lead-btn');
      if (rejectBtn) {
        openRejectModal(rejectBtn.closest('.lead-card'), filterCards);
        return;
      }
      var inspectBtn = e.target.closest('.js-inspect-lead-btn');
      if (inspectBtn) {
        openInspectModal(inspectBtn.closest('.lead-card'), filterCards);
        return;
      }
      var viewProfileBtn = e.target.closest('.js-view-profile-btn');
      if (viewProfileBtn) {
        openProviderProfileModal(viewProfileBtn.closest('.lead-card'));
      }
    });
  }

  document.querySelectorAll('.lead-box-section').forEach(initLeadSection);
})();
