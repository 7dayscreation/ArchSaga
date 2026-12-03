/*
  Notifications — ArchSaga Admin
  Powers 4-column notification box grid, search & filters,
  Mark Read / Mark All Read, unread count sync, and Detail Popup Modal.
*/

(function () {
  'use strict';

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

  var section = document.getElementById('sectionAllAlerts');
  var grid = document.getElementById('notificationsBoxGrid');
  if (!section || !grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.notif-card'));
  var searchInput = section.querySelector('.js-notif-search');
  var moduleFilter = section.querySelector('.js-notif-module');
  var countryFilter = section.querySelector('.js-notif-country');
  var statusFilter = section.querySelector('.js-notif-status');
  var visibleCountEl = section.querySelector('.js-visible-count');
  var totalCountEl = section.querySelector('.js-total-count');
  var emptyState = section.querySelector('.js-empty-state');
  var resetBtn = section.querySelector('.js-reset-filters');
  var emptyResetBtn = section.querySelector('.js-empty-reset');
  var markAllBtn = document.getElementById('markAllReadBtn');
  var navBadge = document.getElementById('alertsNavBadge');

  function setCardStatus(card, newStatus) {
    card.setAttribute('data-status', newStatus);
    var badge = card.querySelector('.js-notif-badge');
    var toggleBtn = card.querySelector('.js-mark-read-btn');

    if (badge) {
      badge.className = 'status-badge js-notif-badge ' + (newStatus === 'Read' ? 'connected' : 'pending');
      badge.innerHTML = '<span class="status-dot"></span> ' + newStatus;
    }

    if (toggleBtn) {
      if (newStatus === 'Read') {
        toggleBtn.className = 'btn-table js-mark-read-btn';
        toggleBtn.innerHTML = '<i class="fas fa-envelope-open"></i> Unread';
      } else {
        toggleBtn.className = 'btn-table approve js-mark-read-btn';
        toggleBtn.innerHTML = '<i class="fas fa-check"></i> Mark Read';
      }
    }
  }

  function syncUnreadBadge() {
    var unread = 0;
    cards.forEach(function (card) {
      if (card.getAttribute('data-status') === 'Unread') unread += 1;
    });
    if (navBadge) {
      navBadge.textContent = String(unread);
      navBadge.classList.toggle('is-hidden', unread === 0);
    }
  }

  function filterNotifications() {
    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var mod = moduleFilter ? moduleFilter.value : 'ALL';
    var country = countryFilter ? countryFilter.value : 'ALL';
    var status = statusFilter ? statusFilter.value : 'ALL';

    var visible = 0;
    cards.forEach(function (card) {
      var match = true;
      if (mod !== 'ALL' && card.getAttribute('data-module') !== mod) match = false;
      if (country !== 'ALL' && card.getAttribute('data-country') !== country) match = false;
      if (status !== 'ALL' && card.getAttribute('data-status') !== status) match = false;
      if (q) {
        var hay = [
          card.getAttribute('data-title'),
          card.getAttribute('data-module'),
          card.getAttribute('data-location'),
          card.getAttribute('data-ref'),
          card.getAttribute('data-detail')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) match = false;
      }

      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });

    if (visibleCountEl) visibleCountEl.textContent = String(visible);
    if (totalCountEl) totalCountEl.textContent = String(cards.length);
    if (emptyState) emptyState.classList.toggle('is-hidden', visible !== 0);
    grid.classList.toggle('is-hidden', visible === 0);
    syncUnreadBadge();
  }

  function resetFilters() {
    if (searchInput) searchInput.value = '';
    if (moduleFilter) moduleFilter.value = 'ALL';
    if (countryFilter) countryFilter.value = 'ALL';
    if (statusFilter) statusFilter.value = 'ALL';
    filterNotifications();
  }

  if (searchInput) searchInput.addEventListener('input', filterNotifications);
  if (moduleFilter) moduleFilter.addEventListener('change', filterNotifications);
  if (countryFilter) countryFilter.addEventListener('change', filterNotifications);
  if (statusFilter) statusFilter.addEventListener('change', filterNotifications);
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

  if (markAllBtn) {
    markAllBtn.addEventListener('click', function () {
      cards.forEach(function (card) {
        setCardStatus(card, 'Read');
      });
      filterNotifications();
      showToast('All notifications marked as read!');
    });
  }

  // Detail Popup Modal
  var modal = document.getElementById('notifDetailModal');
  var modalTitle = document.getElementById('notifModalTitle');
  var modalSub = document.getElementById('notifModalSub');
  var modalMeta = document.getElementById('notifModalMetaGrid');
  var modalBody = document.getElementById('notifModalBody');
  var modalJump = document.getElementById('notifModalJumpLink');
  var closeModalX = document.getElementById('closeNotifModal');
  var closeModalBtn = document.getElementById('closeNotifModalBtn');

  function openNotifModal(card) {
    if (!modal || !card) return;
    if (card.getAttribute('data-status') === 'Unread') {
      setCardStatus(card, 'Read');
      filterNotifications();
    }

    var title = card.getAttribute('data-title') || 'Notification';
    var mod = card.getAttribute('data-module') || '';
    var loc = card.getAttribute('data-location') || '';
    var time = card.getAttribute('data-time') || '';
    var ref = card.getAttribute('data-ref') || '';
    var detail = card.getAttribute('data-detail') || '';
    var link = card.getAttribute('data-link') || 'dashboard.html';

    if (modalTitle) modalTitle.textContent = title;
    if (modalSub) modalSub.textContent = mod + ' · ' + loc;
    if (modalBody) modalBody.textContent = detail;
    if (modalJump) modalJump.setAttribute('href', link);

    if (modalMeta) {
      modalMeta.innerHTML =
        '<div class="inspect-detail-item"><span>Module</span><strong>' + mod + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Location</span><strong>' + loc + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Reference</span><strong>' + ref + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Received</span><strong>' + time + '</strong></div>';
    }

    modal.classList.add('open');
  }

  function closeNotifModal() {
    if (modal) modal.classList.remove('open');
  }

  if (closeModalX) closeModalX.addEventListener('click', closeNotifModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeNotifModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeNotifModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNotifModal();
  });

  grid.addEventListener('click', function (e) {
    var readBtn = e.target.closest('.js-mark-read-btn');
    if (readBtn) {
      var card = readBtn.closest('.notif-card');
      if (card) {
        var next = card.getAttribute('data-status') === 'Read' ? 'Unread' : 'Read';
        setCardStatus(card, next);
        filterNotifications();
        showToast('Marked as ' + next + '.');
      }
      return;
    }

    var viewBtn = e.target.closest('.js-view-notif-btn');
    if (viewBtn) {
      openNotifModal(viewBtn.closest('.notif-card'));
    }
  });

  filterNotifications();
})();
