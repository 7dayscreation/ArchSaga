/*
  Broadcast Center — ArchSaga Admin
  Handles Country/State/City/Individual Compose targeting, live Preview,
  adding newly sent campaigns to the 4-column Sent Campaigns grid,
  filtering, View Message popup modal, and Resend actions.
*/

(function () {
  'use strict';

  var GEO_DATA = {
    India: {
      Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
      Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
      Karnataka: ['Bengaluru', 'Mysuru']
    },
    UAE: {
      Dubai: ['Dubai'],
      'Abu Dhabi': ['Abu Dhabi']
    },
    USA: {
      'New York': ['New York'],
      California: ['Los Angeles', 'San Francisco']
    },
    UK: {
      London: ['London'],
      Manchester: ['Manchester']
    }
  };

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

  function activateSection(sectionId) {
    var navItem = document.querySelector('.settings-nav-item[data-section="' + sectionId + '"]');
    if (navItem) navItem.click();
  }

  // =============================================
  // 1. COMPOSE TARGETING (Global / Country / State / City / Individual)
  // =============================================
  var scopeSelect = document.getElementById('composeScope');
  var audienceRow = document.getElementById('composeAudienceRow');
  var audienceSelect = document.getElementById('composeAudience');
  var locationGrid = document.getElementById('composeLocationGrid');
  var countryWrap = document.getElementById('composeCountryWrap');
  var stateWrap = document.getElementById('composeStateWrap');
  var cityWrap = document.getElementById('composeCityWrap');
  var countrySelect = document.getElementById('composeCountry');
  var stateSelect = document.getElementById('composeState');
  var citySelect = document.getElementById('composeCity');
  var individualGrid = document.getElementById('composeIndividualGrid');
  var individualStudio = document.getElementById('composeIndividualStudio');
  var individualCustom = document.getElementById('composeIndividualEmail');
  var headlineInput = document.getElementById('composeHeadline');
  var bodyInput = document.getElementById('composeBody');
  var previewBtn = document.getElementById('previewBroadcastBtn');
  var sendBtn = document.getElementById('sendBroadcastBtn');

  function syncComposeGeo() {
    if (!countrySelect || !stateSelect || !citySelect) return;
    var country = countrySelect.value;
    var statesObj = GEO_DATA[country] || {};
    var states = Object.keys(statesObj);

    var curState = stateSelect.value;
    stateSelect.innerHTML = '';
    states.forEach(function (st) {
      var opt = document.createElement('option');
      opt.value = st;
      opt.textContent = st;
      stateSelect.appendChild(opt);
    });
    if (states.indexOf(curState) !== -1) stateSelect.value = curState;

    var selectedState = stateSelect.value;
    var cities = statesObj[selectedState] || [];
    var curCity = citySelect.value;
    citySelect.innerHTML = '';
    cities.forEach(function (ct) {
      var opt = document.createElement('option');
      opt.value = ct;
      opt.textContent = ct;
      citySelect.appendChild(opt);
    });
    if (cities.indexOf(curCity) !== -1) citySelect.value = curCity;
  }

  function syncScopeUI() {
    if (!scopeSelect) return;
    var scope = scopeSelect.value;

    var isGeo = scope === 'Country' || scope === 'State' || scope === 'City';
    var isIndividual = scope === 'Individual';

    if (locationGrid) locationGrid.classList.toggle('is-hidden', !isGeo);
    if (countryWrap) countryWrap.classList.toggle('is-hidden', !isGeo);
    if (stateWrap) stateWrap.classList.toggle('is-hidden', scope !== 'State' && scope !== 'City');
    if (cityWrap) cityWrap.classList.toggle('is-hidden', scope !== 'City');
    if (individualGrid) individualGrid.classList.toggle('is-hidden', !isIndividual);
    if (audienceRow) audienceRow.classList.toggle('is-hidden', isIndividual);
  }

  if (scopeSelect) scopeSelect.addEventListener('change', syncScopeUI);
  if (countrySelect) countrySelect.addEventListener('change', syncComposeGeo);
  if (stateSelect) stateSelect.addEventListener('change', syncComposeGeo);

  syncComposeGeo();
  syncScopeUI();

  function getComposeSummary() {
    var scope = scopeSelect ? scopeSelect.value : 'Global';
    var audience = scope === 'Individual' ? 'Individual' : (audienceSelect ? audienceSelect.value : 'All Studios');
    var country = 'Global';
    var targetLabel = 'Global · ' + audience;
    var subText = 'Global Broadcast';
    var recipients = 'All Matching';

    if (scope === 'Country') {
      country = countrySelect ? countrySelect.value : 'India';
      targetLabel = country + ' · ' + audience;
      subText = country + ' (Country Wise)';
      recipients = country + ' Segment';
    } else if (scope === 'State') {
      country = countrySelect ? countrySelect.value : 'India';
      var st = stateSelect ? stateSelect.value : '';
      targetLabel = st + ', ' + country + ' · ' + audience;
      subText = st + ', ' + country + ' (State)';
      recipients = (st || country) + ' Segment';
    } else if (scope === 'City') {
      country = countrySelect ? countrySelect.value : 'India';
      var ct = citySelect ? citySelect.value : '';
      var st2 = stateSelect ? stateSelect.value : '';
      targetLabel = ct + ', ' + st2 + ', ' + country + ' · ' + audience;
      subText = ct + ' (City Wise)';
      recipients = (ct || country) + ' Segment';
    } else if (scope === 'Individual') {
      country = 'India';
      var customVal = individualCustom ? individualCustom.value.trim() : '';
      var chosen = customVal || (individualStudio ? individualStudio.value : 'Selected Studio');
      targetLabel = chosen;
      subText = 'Individual · ' + chosen.split('(')[0].trim();
      recipients = '1 Recipient';
    }

    var channels = [];
    document.querySelectorAll('.js-compose-channel:checked').forEach(function (cb) {
      channels.push(cb.value);
    });

    return {
      title: (headlineInput && headlineInput.value.trim()) || 'Platform Broadcast Announcement',
      message: (bodyInput && bodyInput.value.trim()) || 'No message body entered yet.',
      scope: scope,
      audience: audience,
      country: country,
      target: targetLabel,
      subText: subText,
      recipients: recipients,
      channels: channels.length ? channels.join(' + ') : 'Dashboard'
    };
  }

  // =============================================
  // 2. VIEW MESSAGE / PREVIEW POPUP MODAL & RESEND
  // =============================================
  var modal = document.getElementById('campaignMessageModal');
  var modalTitle = document.getElementById('campaignModalTitle');
  var modalSub = document.getElementById('campaignModalSub');
  var modalMetaGrid = document.getElementById('campaignModalMetaGrid');
  var modalBody = document.getElementById('campaignModalMessageBody');
  var closeModalX = document.getElementById('closeCampaignModal');
  var closeModalBtn = document.getElementById('closeCampaignModalBtn');
  var modalResendBtn = document.getElementById('modalResendCampaignBtn');

  var activeCampaignCard = null;

  function openMessageModal(data, cardRef) {
    if (!modal) return;
    activeCampaignCard = cardRef || null;

    if (modalTitle) modalTitle.textContent = data.title;
    if (modalSub) modalSub.textContent = data.target + ' — ' + (data.status || 'Preview');
    if (modalBody) modalBody.textContent = data.message;

    if (modalMetaGrid) {
      modalMetaGrid.innerHTML =
        '<div class="inspect-detail-item"><span>Broadcast Scope</span><strong>' + data.scope + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Target Audience / Recipient</span><strong>' + data.target + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Estimated Reach</span><strong>' + data.recipients + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Channels &amp; Time</span><strong>' + data.channels + ' · ' + (data.date || 'Ready to Send') + '</strong></div>';
    }

    if (modalResendBtn) {
      modalResendBtn.classList.toggle('is-hidden', !activeCampaignCard);
    }

    modal.classList.add('open');
  }

  function closeMessageModal() {
    if (modal) modal.classList.remove('open');
    activeCampaignCard = null;
  }

  if (closeModalX) closeModalX.addEventListener('click', closeMessageModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeMessageModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeMessageModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMessageModal();
  });

  function resendCampaign(card) {
    if (!card) return;
    card.setAttribute('data-status', 'Delivered');
    card.setAttribute('data-date', 'Resent Just Now');

    var statusBadge = card.querySelector('.status-badge');
    if (statusBadge) {
      statusBadge.className = 'status-badge connected';
      statusBadge.innerHTML = '<span class="status-dot"></span> Delivered';
    }

    var datePill = card.querySelector('.js-sent-date-pill');
    if (datePill) {
      var channels = card.getAttribute('data-channels') || 'Dashboard + Email';
      datePill.innerHTML = '<strong>Resent Just Now</strong><span>' + channels + '</span>';
    }

    var title = card.getAttribute('data-title') || 'Campaign';
    var target = card.getAttribute('data-target') || 'recipients';
    showToast('"' + title + '" resent to ' + target + '!');
  }

  if (modalResendBtn) {
    modalResendBtn.addEventListener('click', function () {
      if (!activeCampaignCard) return;
      var ref = activeCampaignCard;
      closeMessageModal();
      resendCampaign(ref);
      filterCampaigns();
    });
  }

  if (previewBtn) {
    previewBtn.addEventListener('click', function () {
      var summary = getComposeSummary();
      summary.status = 'Live Preview';
      openMessageModal(summary, null);
    });
  }

  // =============================================
  // 3. SENT CAMPAIGNS 4-COLUMN GRID & FILTERING
  // =============================================
  var grid = document.getElementById('campaignsBoxGrid');
  var sectionHistory = document.getElementById('sectionHistory');
  var searchInput = sectionHistory ? sectionHistory.querySelector('.js-camp-search') : null;
  var scopeFilter = sectionHistory ? sectionHistory.querySelector('.js-camp-scope') : null;
  var audienceFilter = sectionHistory ? sectionHistory.querySelector('.js-camp-audience') : null;
  var countryFilter = sectionHistory ? sectionHistory.querySelector('.js-camp-country') : null;
  var statusFilter = sectionHistory ? sectionHistory.querySelector('.js-camp-status') : null;
  var visibleCountEl = sectionHistory ? sectionHistory.querySelector('.js-visible-count') : null;
  var totalCountEl = sectionHistory ? sectionHistory.querySelector('.js-total-count') : null;
  var emptyState = sectionHistory ? sectionHistory.querySelector('.js-empty-state') : null;
  var resetBtn = sectionHistory ? sectionHistory.querySelector('.js-reset-filters') : null;
  var emptyResetBtn = sectionHistory ? sectionHistory.querySelector('.js-empty-reset') : null;
  var jumpComposeBtn = sectionHistory ? sectionHistory.querySelector('.js-jump-compose') : null;
  var campaignsBadge = document.getElementById('campaignsBadge');

  function getCards() {
    return grid ? Array.prototype.slice.call(grid.querySelectorAll('.campaign-card')) : [];
  }

  function filterCampaigns() {
    var cards = getCards();

    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var scope = scopeFilter ? scopeFilter.value : 'ALL';
    var audience = audienceFilter ? audienceFilter.value : 'ALL';
    var country = countryFilter ? countryFilter.value : 'ALL';
    var status = statusFilter ? statusFilter.value : 'ALL';

    var visible = 0;
    cards.forEach(function (card) {
      var match = true;
      if (scope !== 'ALL' && card.getAttribute('data-scope') !== scope) match = false;
      if (audience !== 'ALL' && card.getAttribute('data-audience') !== audience) match = false;
      if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
      if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
      if (q) {
        var hay = [
          card.getAttribute('data-title'),
          card.getAttribute('data-target'),
          card.getAttribute('data-message'),
          card.getAttribute('data-scope'),
          card.getAttribute('data-audience')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) match = false;
      }

      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });

    if (visibleCountEl) visibleCountEl.textContent = String(visible);
    if (totalCountEl) totalCountEl.textContent = String(cards.length);
    if (campaignsBadge) campaignsBadge.textContent = String(cards.length);
    if (emptyState) emptyState.classList.toggle('is-hidden', visible !== 0);
    if (grid) grid.classList.toggle('is-hidden', visible === 0);
  }

  function resetFilters() {
    if (searchInput) searchInput.value = '';
    if (scopeFilter) scopeFilter.value = 'ALL';
    if (audienceFilter) audienceFilter.value = 'ALL';
    if (countryFilter) countryFilter.value = 'ALL';
    if (statusFilter) statusFilter.value = 'ALL';
    filterCampaigns();
  }

  if (searchInput) searchInput.addEventListener('input', filterCampaigns);
  if (scopeFilter) scopeFilter.addEventListener('change', filterCampaigns);
  if (audienceFilter) audienceFilter.addEventListener('change', filterCampaigns);
  if (countryFilter) countryFilter.addEventListener('change', filterCampaigns);
  if (statusFilter) statusFilter.addEventListener('change', filterCampaigns);
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);
  if (jumpComposeBtn) {
    jumpComposeBtn.addEventListener('click', function () {
      activateSection('sectionCompose');
    });
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var viewBtn = e.target.closest('.js-view-campaign-btn');
      if (viewBtn) {
        var card = viewBtn.closest('.campaign-card');
        if (card) {
          openMessageModal({
            title: card.getAttribute('data-title') || '',
            scope: card.getAttribute('data-scope') || '',
            audience: card.getAttribute('data-audience') || '',
            target: card.getAttribute('data-target') || '',
            recipients: card.getAttribute('data-recipients') || '',
            channels: card.getAttribute('data-channels') || '',
            date: card.getAttribute('data-date') || '',
            status: card.getAttribute('data-status') || '',
            message: card.getAttribute('data-message') || ''
          }, card);
        }
        return;
      }

      var resendBtn = e.target.closest('.js-resend-campaign-btn');
      if (resendBtn) {
        resendCampaign(resendBtn.closest('.campaign-card'));
        filterCampaigns();
      }
    });
  }

  // Add newly composed broadcast to 4-column Sent Campaigns grid
  if (sendBtn && grid) {
    sendBtn.addEventListener('click', function () {
      if (!headlineInput || !headlineInput.value.trim()) {
        showToast('Please enter a Broadcast Headline.');
        if (headlineInput) headlineInput.focus();
        return;
      }
      if (!bodyInput || !bodyInput.value.trim()) {
        showToast('Please enter a Message Body.');
        if (bodyInput) bodyInput.focus();
        return;
      }

      var summary = getComposeSummary();
      var iconCls = summary.scope === 'Individual' ? 'fa-user' : summary.scope === 'Global' ? 'fa-globe' : 'fa-tower-broadcast';
      var scopeBadgeCls = summary.scope === 'Individual' ? 'manager' : (summary.scope === 'City' || summary.scope === 'State') ? 'editor' : 'admin';

      var article = document.createElement('article');
      article.className = 'catalog-box campaign-card';
      article.setAttribute('data-title', summary.title);
      article.setAttribute('data-scope', summary.scope);
      article.setAttribute('data-audience', summary.audience);
      article.setAttribute('data-country', summary.country);
      article.setAttribute('data-target', summary.target);
      article.setAttribute('data-recipients', summary.recipients);
      article.setAttribute('data-channels', summary.channels);
      article.setAttribute('data-date', 'Just Now');
      article.setAttribute('data-status', 'Delivered');
      article.setAttribute('data-message', summary.message);

      article.innerHTML =
        '<div class="catalog-box-top">' +
          '<div class="catalog-box-brand">' +
            '<div class="catalog-box-icon"><i class="fas ' + iconCls + '"></i></div>' +
            '<div>' +
              '<h3 class="catalog-box-title"></h3>' +
              '<p class="catalog-box-sub"><i class="fas fa-location-dot"></i> </p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="catalog-box-badges">' +
          '<span class="role-badge ' + scopeBadgeCls + '"></span>' +
          '<span class="status-badge connected"><span class="status-dot"></span> Delivered</span>' +
        '</div>' +
        '<div class="catalog-box-stats">' +
          '<div class="catalog-stat-pill"><strong></strong><span>Recipients</span></div>' +
          '<div class="catalog-stat-pill js-sent-date-pill"><strong>Just Now</strong><span></span></div>' +
        '</div>' +
        '<div class="catalog-box-actions">' +
          '<button type="button" class="btn-table js-view-campaign-btn"><i class="fas fa-eye"></i> View Message</button>' +
          '<button type="button" class="btn-table approve js-resend-campaign-btn"><i class="fas fa-rotate-right"></i> Resend</button>' +
        '</div>';

      article.querySelector('.catalog-box-title').textContent = summary.title;
      article.querySelector('.catalog-box-sub').appendChild(document.createTextNode(summary.subText));
      article.querySelector('.role-badge').textContent = summary.scope;
      article.querySelector('.catalog-stat-pill strong').textContent = summary.recipients;
      article.querySelector('.js-sent-date-pill span').textContent = summary.channels;

      grid.insertBefore(article, grid.firstChild);
      headlineInput.value = '';
      bodyInput.value = '';
      if (individualCustom) individualCustom.value = '';

      filterCampaigns();
      showToast('Broadcast "' + summary.title + '" sent to ' + summary.target + '!');
      activateSection('sectionHistory');
    });
  }

  filterCampaigns();
})();
