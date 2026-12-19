/*
  Client Reviews Moderation — ArchSaga Superadmin
  Connects to GET /api/reviews and PATCH /api/reviews.
*/
(function () {
  'use strict';

  var tbody = document.getElementById('reviewsTableBody');
  if (!tbody) return;

  var searchInput = document.getElementById('reviewsSearchInput');
  var filterTabs = document.getElementById('revFilterTabs');
  var visibleEl = document.getElementById('revVisibleCount');
  var pendingEl = document.getElementById('revCountPending');
  var deleteReqEl = document.getElementById('revCountDeleteReq');
  var approvedEl = document.getElementById('revCountApproved');
  var rejectedEl = document.getElementById('revCountRejected');

  var allReviews = [];
  var activeFilter = 'all';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = '<i class="fas fa-check-circle lime-check"></i> ' + esc(message);
    document.body.appendChild(toast);
    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 2800);
  }

  function render() {
    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var filtered = allReviews.filter(function (r) {
      if (activeFilter === 'pending' && r.status !== 'Pending') return false;
      if (activeFilter === 'approved' && r.status !== 'Approved') return false;
      if (activeFilter === 'rejected' && r.status !== 'Rejected') return false;
      if (activeFilter === 'delete_requested' && !r.deleteRequested) return false;
      if (q) {
        var hay = [r.id, r.studioName, r.studioCity, r.author, r.gmail, r.project, r.text].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (visibleEl) visibleEl.textContent = String(filtered.length);

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--text-muted);">No reviews match the current filter.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (r) {
      var stars = '';
      for (var i = 0; i < 5; i++) {
        stars += i < Number(r.rating || 5) ? '&#9733;' : '&#9734;';
      }

      var statusBadge = '';
      if (r.deleteRequested) {
        statusBadge = '<span class="status-badge pending"><span class="status-dot"></span> Delete Requested</span>';
      } else if (r.status === 'Approved') {
        statusBadge = '<span class="status-badge connected"><span class="status-dot"></span> Approved</span>';
      } else if (r.status === 'Rejected') {
        statusBadge = '<span class="status-badge declined"><span class="status-dot"></span> Rejected</span>';
      } else {
        statusBadge = '<span class="status-badge pending"><span class="status-dot"></span> Pending</span>';
      }

      var flagInfo = r.deleteRequested
        ? '<div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(180,35,24,0.08);font-size:12px;"><strong>Studio Flag:</strong> ' + esc(r.deleteReason) + (r.deleteNote ? ' &mdash; ' + esc(r.deleteNote) : '') + '</div>'
        : '';

      var actions = '';
      if (r.status === 'Pending') {
        actions += '<button type="button" class="btn-table approve" data-rev-action="approve" data-rev-id="' + esc(r.id) + '"><i class="fas fa-check"></i> Approve</button> ';
        actions += '<button type="button" class="btn-table" data-rev-action="reject" data-rev-id="' + esc(r.id) + '"><i class="fas fa-ban"></i> Reject</button>';
      } else if (r.deleteRequested) {
        actions += '<button type="button" class="btn-table" data-rev-action="delete" data-rev-id="' + esc(r.id) + '"><i class="fas fa-trash"></i> Delete Review</button> ';
        actions += '<button type="button" class="btn-table approve" data-rev-action="dismiss_delete" data-rev-id="' + esc(r.id) + '"><i class="fas fa-check"></i> Keep Live</button>';
      } else if (r.status === 'Approved') {
        actions += '<button type="button" class="btn-table" data-rev-action="delete" data-rev-id="' + esc(r.id) + '"><i class="fas fa-trash"></i> Delete</button>';
      } else {
        actions += '<button type="button" class="btn-table approve" data-rev-action="approve" data-rev-id="' + esc(r.id) + '"><i class="fas fa-check"></i> Approve</button> ';
        actions += '<button type="button" class="btn-table" data-rev-action="delete" data-rev-id="' + esc(r.id) + '"><i class="fas fa-trash"></i> Delete</button>';
      }

      return (
        '<tr>' +
        '  <td><strong>' + esc(r.id) + '</strong><div style="font-size:12px;opacity:.7;">' + esc((r.createdAt || '').slice(0, 10)) + '</div></td>' +
        '  <td><strong>' + esc(r.studioName) + '</strong><div style="font-size:12px;opacity:.7;">' + esc(r.studioRole) + ' &bull; ' + esc(r.studioCity) + '</div></td>' +
        '  <td><strong>' + esc(r.author) + '</strong><div style="font-size:12px;opacity:.75;">' + esc(r.gmail) + '</div><div style="font-size:12px;opacity:.65;">' + esc(r.project) + '</div></td>' +
        '  <td style="max-width:340px;"><div style="color:#b45309;font-weight:600;margin-bottom:4px;">' + stars + ' (' + esc(Number(r.rating || 5).toFixed(1)) + ')</div><div style="font-size:13px;line-height:1.45;">' + esc(r.text) + '</div>' + flagInfo + '</td>' +
        '  <td>' + statusBadge + '</td>' +
        '  <td>' + actions + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function loadReviews() {
    fetch('/api/reviews', { credentials: 'same-origin' })
      .then(function (r) {
        if (r.status === 401) {
          window.location.href = 'index.html';
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (!data) return;
        allReviews = Array.isArray(data.reviews) ? data.reviews : [];
        var c = data.counts || {};
        if (pendingEl) pendingEl.textContent = String(c.pending || 0);
        if (deleteReqEl) deleteReqEl.textContent = String(c.deleteRequested || 0);
        if (approvedEl) approvedEl.textContent = String(c.approved || 0);
        if (rejectedEl) rejectedEl.textContent = String(c.rejected || 0);
        render();
      })
      .catch(function () {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:#b42318;">Failed to load reviews.</td></tr>';
      });
  }

  if (filterTabs) {
    filterTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-rev-filter]');
      if (!btn) return;
      activeFilter = btn.getAttribute('data-rev-filter') || 'all';
      filterTabs.querySelectorAll('[data-rev-filter]').forEach(function (b) {
        b.className = (b === btn) ? 'btn-save btn-toolbar' : 'btn-test btn-toolbar';
      });
      render();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', render);
  }

  tbody.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-rev-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-rev-action');
    var reviewId = btn.getAttribute('data-rev-id');
    if (!action || !reviewId) return;

    btn.disabled = true;
    fetch('/api/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ reviewId: reviewId, action: action })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          showToast((res.data && res.data.error) || 'Action failed');
          return;
        }
        showToast('Review ' + reviewId + ' updated.');
        loadReviews();
      })
      .catch(function () {
        showToast('Network error');
      })
      .finally(function () {
        btn.disabled = false;
      });
  });

  loadReviews();
})();
