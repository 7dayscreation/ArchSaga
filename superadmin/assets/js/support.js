/*
  Support Desk — ArchSaga Admin
  Powers 4-column Open & Resolved ticket box grids, search & role/category/priority filters,
  Inspect & Reply popup modal with canned templates, one-click Resolve, and Reopen actions.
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

  var openGrid = document.getElementById('openTicketsBoxGrid');
  var resolvedGrid = document.getElementById('resolvedTicketsBoxGrid');
  if (!openGrid || !resolvedGrid) return;

  var openSection = document.getElementById('sectionOpenTickets');
  var resolvedSection = document.getElementById('sectionResolvedTickets');

  var openNavBadge = document.getElementById('openTicketsNavBadge');
  var resolvedNavBadge = document.getElementById('resolvedTicketsNavBadge');

  var CANNED_TEMPLATES = {
    license: 'Hi Team, we have verified your uploaded license document and refreshed the verified badge on your public profile.',
    otp: 'Hi, we checked our verification gateway and cleared your session retry limit. Please submit your project request again or reply here with your studio list.',
    catalog: 'Hi Team, we have added the requested catalog update to our directory database. Please refresh your studio dashboard to tag it.',
    invoice: 'Hi Team, we have updated your billing profile with your GSTIN details and resent the tax invoice PDF to your registered email.'
  };

  function getCards(grid) {
    return Array.prototype.slice.call(grid.querySelectorAll('.ticket-card'));
  }

  function applyGridFilter(config) {
    var cards = getCards(config.grid);
    var q = (config.search ? config.search.value : '').trim().toLowerCase();
    var role = config.role ? config.role.value : 'ALL';
    var cat = config.category ? config.category.value : 'ALL';
    var prio = config.priority ? config.priority.value : 'ALL';

    var visible = 0;
    cards.forEach(function (card) {
      var match = true;
      if (role !== 'ALL' && card.getAttribute('data-role') !== role) match = false;
      if (cat !== 'ALL' && card.getAttribute('data-category') !== cat) match = false;
      if (prio !== 'ALL' && card.getAttribute('data-priority') !== prio) match = false;

      if (q) {
        var hay = [
          card.getAttribute('data-ticket-id'),
          card.getAttribute('data-subject'),
          card.getAttribute('data-user'),
          card.getAttribute('data-location'),
          card.getAttribute('data-category'),
          card.getAttribute('data-detail'),
          card.getAttribute('data-resolution')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) match = false;
      }

      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });

    if (config.visibleEl) config.visibleEl.textContent = String(visible);
    if (config.totalEl) config.totalEl.textContent = String(cards.length);
    if (config.emptyEl) config.emptyEl.classList.toggle('is-hidden', visible !== 0);
    config.grid.classList.toggle('is-hidden', visible === 0);
  }

  var openFilterCfg = {
    grid: openGrid,
    search: openSection.querySelector('.js-open-search'),
    role: openSection.querySelector('.js-open-role'),
    category: openSection.querySelector('.js-open-category'),
    priority: openSection.querySelector('.js-open-priority'),
    visibleEl: openSection.querySelector('.js-open-visible'),
    totalEl: openSection.querySelector('.js-open-total'),
    emptyEl: openSection.querySelector('.js-open-empty')
  };

  var resolvedFilterCfg = {
    grid: resolvedGrid,
    search: resolvedSection.querySelector('.js-resolved-search'),
    role: resolvedSection.querySelector('.js-resolved-role'),
    category: resolvedSection.querySelector('.js-resolved-category'),
    priority: resolvedSection.querySelector('.js-resolved-priority'),
    visibleEl: resolvedSection.querySelector('.js-resolved-visible'),
    totalEl: resolvedSection.querySelector('.js-resolved-total'),
    emptyEl: resolvedSection.querySelector('.js-resolved-empty')
  };

  function syncCountsAndFilters() {
    applyGridFilter(openFilterCfg);
    applyGridFilter(resolvedFilterCfg);

    var openCount = getCards(openGrid).length;
    var resolvedCount = getCards(resolvedGrid).length;

    if (openNavBadge) {
      openNavBadge.textContent = String(openCount);
      openNavBadge.classList.toggle('is-hidden', openCount === 0);
    }
    if (resolvedNavBadge) {
      resolvedNavBadge.textContent = String(resolvedCount);
    }
  }

  function bindFilters(cfg, resetBtns) {
    if (cfg.search) cfg.search.addEventListener('input', syncCountsAndFilters);
    if (cfg.role) cfg.role.addEventListener('change', syncCountsAndFilters);
    if (cfg.category) cfg.category.addEventListener('change', syncCountsAndFilters);
    if (cfg.priority) cfg.priority.addEventListener('change', syncCountsAndFilters);

    resetBtns.forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (cfg.search) cfg.search.value = '';
        if (cfg.role) cfg.role.value = 'ALL';
        if (cfg.category) cfg.category.value = 'ALL';
        if (cfg.priority) cfg.priority.value = 'ALL';
        syncCountsAndFilters();
      });
    });
  }

  bindFilters(openFilterCfg, [
    openSection.querySelector('.js-reset-open-filters'),
    openSection.querySelector('.js-open-empty-reset')
  ]);

  bindFilters(resolvedFilterCfg, [
    resolvedSection.querySelector('.js-reset-resolved-filters'),
    resolvedSection.querySelector('.js-resolved-empty-reset')
  ]);

  function getPriorityBadgeClass(prio) {
    if (prio === 'Urgent') return 'disconnected';
    if (prio === 'High') return 'pending';
    return 'connected';
  }

  function resolveTicketCard(card, resolutionText) {
    if (!card) return;
    card.setAttribute('data-status', 'Resolved');
    if (resolutionText) {
      card.setAttribute('data-resolution', resolutionText);
    } else if (!card.getAttribute('data-resolution')) {
      card.setAttribute('data-resolution', 'Resolved by Superadmin (' + (card.getAttribute('data-category') || 'Support') + ')');
    }

    var badgeSlot = card.querySelector('.catalog-box-badges');
    var roleText = card.getAttribute('data-role') || 'User';
    var roleBadge = badgeSlot ? badgeSlot.querySelector('.role-badge') : null;
    var roleClass = roleBadge ? roleBadge.className : 'role-badge user';

    if (badgeSlot) {
      badgeSlot.innerHTML =
        '<span class="' + roleClass + '">' + roleText + '</span>' +
        '<span class="status-badge connected"><span class="status-dot"></span> Resolved</span>';
    }

    var iconWrap = card.querySelector('.catalog-box-icon');
    if (iconWrap) iconWrap.innerHTML = '<i class="fas fa-circle-check"></i>';

    var stats = card.querySelector('.catalog-box-stats');
    if (stats) {
      stats.innerHTML =
        '<div class="catalog-stat-pill"><strong>Just now</strong><span>Closed</span></div>' +
        '<div class="catalog-stat-pill"><strong>Dhruv Patel</strong><span>Closed By</span></div>';
    }

    var actions = card.querySelector('.catalog-box-actions');
    if (actions) {
      actions.innerHTML =
        '<button type="button" class="btn-table js-inspect-ticket-btn"><i class="fas fa-eye"></i> View Log</button>' +
        '<button type="button" class="btn-table js-reopen-ticket-btn"><i class="fas fa-rotate-left"></i> Reopen</button>';
    }

    resolvedGrid.insertBefore(card, resolvedGrid.firstChild);
    syncCountsAndFilters();
  }

  function reopenTicketCard(card) {
    if (!card) return;
    card.setAttribute('data-status', 'Open');
    var prio = card.getAttribute('data-priority') || 'Normal';
    var cat = card.getAttribute('data-category') || 'Support';
    var roleText = card.getAttribute('data-role') || 'User';

    var badgeSlot = card.querySelector('.catalog-box-badges');
    var roleBadge = badgeSlot ? badgeSlot.querySelector('.role-badge') : null;
    var roleClass = roleBadge ? roleBadge.className : 'role-badge user';

    if (badgeSlot) {
      badgeSlot.innerHTML =
        '<span class="' + roleClass + '">' + roleText + '</span>' +
        '<span class="status-badge ' + getPriorityBadgeClass(prio) + ' js-ticket-priority"><span class="status-dot"></span> ' + prio + '</span>';
    }

    var iconWrap = card.querySelector('.catalog-box-icon');
    if (iconWrap) iconWrap.innerHTML = '<i class="fas fa-headset"></i>';

    var stats = card.querySelector('.catalog-box-stats');
    if (stats) {
      stats.innerHTML =
        '<div class="catalog-stat-pill"><strong>Reopened</strong><span>Updated</span></div>' +
        '<div class="catalog-stat-pill"><strong>' + cat + '</strong><span>Category</span></div>';
    }

    var actions = card.querySelector('.catalog-box-actions');
    if (actions) {
      actions.innerHTML =
        '<button type="button" class="btn-table js-inspect-ticket-btn"><i class="fas fa-eye"></i> Reply</button>' +
        '<button type="button" class="btn-table approve js-resolve-ticket-btn"><i class="fas fa-check"></i> Resolve</button>';
    }

    openGrid.insertBefore(card, openGrid.firstChild);
    syncCountsAndFilters();
  }

  // Modal Inspect & Reply
  var modal = document.getElementById('ticketDetailModal');
  var modalTitle = document.getElementById('ticketModalTitle');
  var modalSub = document.getElementById('ticketModalSub');
  var modalMeta = document.getElementById('ticketModalMetaGrid');
  var modalIssue = document.getElementById('ticketModalIssueText');
  var cannedSelect = document.getElementById('ticketCannedSelect');
  var actionStatus = document.getElementById('ticketActionStatus');
  var replyTextarea = document.getElementById('ticketReplyMessage');
  var replyForm = document.getElementById('ticketReplyForm');
  var closeModalX = document.getElementById('closeTicketModal');
  var closeModalBtn = document.getElementById('closeTicketModalBtn');

  var activeTicketCard = null;

  function openTicketModal(card) {
    if (!modal || !card) return;
    activeTicketCard = card;

    var id = card.getAttribute('data-ticket-id') || '#TK';
    var subject = card.getAttribute('data-subject') || 'Support Ticket';
    var user = card.getAttribute('data-user') || '';
    var email = card.getAttribute('data-email') || '';
    var phone = card.getAttribute('data-phone') || '';
    var role = card.getAttribute('data-role') || '';
    var cat = card.getAttribute('data-category') || '';
    var prio = card.getAttribute('data-priority') || 'Normal';
    var loc = card.getAttribute('data-location') || '';
    var time = card.getAttribute('data-time') || '';
    var page = card.getAttribute('data-page') || '/';
    var detail = card.getAttribute('data-detail') || '';
    var resolution = card.getAttribute('data-resolution') || '';

    if (modalTitle) modalTitle.textContent = id + ' · ' + subject;
    if (modalSub) modalSub.textContent = user + ' (' + role + ') · ' + loc;
    if (modalIssue) {
      modalIssue.textContent = detail + (resolution ? ' — [Latest Note: ' + resolution + ']' : '');
    }

    if (modalMeta) {
      modalMeta.innerHTML =
        '<div class="inspect-detail-item"><span>Requester &amp; Role</span><strong>' + user + ' · ' + role + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Contact</span><strong>' + email + ' · ' + phone + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Category &amp; Priority</span><strong>' + cat + ' · ' + prio + '</strong></div>' +
        '<div class="inspect-detail-item"><span>Frontend Page &amp; Time</span><strong>' + page + ' (' + time + ')</strong></div>';
    }

    if (cannedSelect) cannedSelect.value = '';
    if (replyTextarea) replyTextarea.value = '';
    if (actionStatus) {
      actionStatus.value = card.getAttribute('data-status') === 'Resolved' ? 'Pending User' : 'Resolved';
    }

    modal.classList.add('open');
  }

  function closeTicketModal() {
    if (modal) modal.classList.remove('open');
    activeTicketCard = null;
  }

  if (cannedSelect && replyTextarea) {
    cannedSelect.addEventListener('change', function () {
      var tpl = CANNED_TEMPLATES[this.value];
      if (tpl) {
        replyTextarea.value = tpl;
        replyTextarea.focus();
      }
    });
  }

  if (closeModalX) closeModalX.addEventListener('click', closeTicketModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeTicketModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeTicketModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeTicketModal();
  });

  if (replyForm) {
    replyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeTicketCard) return;

      var id = activeTicketCard.getAttribute('data-ticket-id') || 'Ticket';
      var msg = (replyTextarea ? replyTextarea.value : '').trim();
      var nextStatus = actionStatus ? actionStatus.value : 'Resolved';

      if (nextStatus === 'Resolved') {
        resolveTicketCard(activeTicketCard, msg);
        showToast('Reply sent & ' + id + ' resolved!');
      } else if (nextStatus === 'Urgent') {
        activeTicketCard.setAttribute('data-priority', 'Urgent');
        activeTicketCard.setAttribute('data-resolution', msg);
        var prioEl = activeTicketCard.querySelector('.js-ticket-priority');
        if (prioEl) {
          prioEl.className = 'status-badge disconnected js-ticket-priority';
          prioEl.innerHTML = '<span class="status-dot"></span> Urgent';
        }
        if (activeTicketCard.parentElement === resolvedGrid) {
          reopenTicketCard(activeTicketCard);
        }
        syncCountsAndFilters();
        showToast('Reply sent & ' + id + ' escalated to Urgent!');
      } else {
        activeTicketCard.setAttribute('data-resolution', msg);
        if (activeTicketCard.parentElement === resolvedGrid) {
          reopenTicketCard(activeTicketCard);
        }
        showToast('Reply sent to user for ' + id + '!');
      }

      closeTicketModal();
    });
  }

  // Delegate clicks on Open and Resolved grids
  function handleGridClick(e) {
    var resolveBtn = e.target.closest('.js-resolve-ticket-btn');
    if (resolveBtn) {
      var card = resolveBtn.closest('.ticket-card');
      var id = card ? card.getAttribute('data-ticket-id') : 'Ticket';
      resolveTicketCard(card);
      showToast(id + ' resolved & moved to archive!');
      return;
    }

    var reopenBtn = e.target.closest('.js-reopen-ticket-btn');
    if (reopenBtn) {
      var rCard = reopenBtn.closest('.ticket-card');
      var rId = rCard ? rCard.getAttribute('data-ticket-id') : 'Ticket';
      reopenTicketCard(rCard);
      showToast(rId + ' reopened in Open Tickets!');
      return;
    }

    var inspectBtn = e.target.closest('.js-inspect-ticket-btn');
    if (inspectBtn) {
      openTicketModal(inspectBtn.closest('.ticket-card'));
    }
  }

  openGrid.addEventListener('click', handleGridClick);
  resolvedGrid.addEventListener('click', handleGridClick);

  syncCountsAndFilters();
})();
