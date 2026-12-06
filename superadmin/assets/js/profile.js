/*
  My Profile — ArchSaga Admin
  Real D1 / KV / R2 integration via /api/profile, /api/profile/export-audit, and /api/media.
  Header dropdown & mobile drawer interactions are handled globally by assets/js/layout.js.
*/

(function () {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showToast(message, isError) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast' + (isError ? ' is-error' : '');
    toast.innerHTML = '<i class="fas ' + (isError ? 'fa-circle-exclamation' : 'fa-check-circle lime-check') + '"></i> ' + esc(message);
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 3000);
  }

  function apiRequest(path, options) {
    return fetch(path, Object.assign({ credentials: 'same-origin' }, options || {})).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          throw new Error(data.error || ('Request failed (' + res.status + ')'));
        }
        return data;
      });
    });
  }

  // =============================================
  // 1. SECTION TAB SWITCHING & SEARCH
  // =============================================
  var navItems = document.querySelectorAll('.settings-nav-item');
  var sections = document.querySelectorAll('.settings-section');
  var settingsNav = document.getElementById('settingsNav');
  var navTrigger = document.getElementById('settingsNavTrigger');
  var currentLabel = document.getElementById('currentSectionLabel');

  function syncTriggerLabel() {
    if (!settingsNav || !currentLabel) return;
    var activeItem = settingsNav.querySelector('.settings-nav-item.active');
    if (!activeItem) return;
    var iconEl = activeItem.querySelector('.nav-icon');
    var clone = activeItem.cloneNode(true);
    var cIcon = clone.querySelector('.nav-icon');
    if (cIcon) cIcon.parentNode.removeChild(cIcon);
    var cBadge = clone.querySelector('.nav-badge');
    if (cBadge) cBadge.parentNode.removeChild(cBadge);
    currentLabel.innerHTML = (iconEl ? '<span class="nav-icon">' + iconEl.innerHTML + '</span>' : '') + ' ' + esc(clone.textContent.trim());
  }

  function switchSection(targetId) {
    navItems.forEach(function (n) { n.classList.remove('active'); });
    sections.forEach(function (s) { s.classList.remove('active'); });

    var navItem = document.querySelector('.settings-nav-item[data-section="' + targetId + '"]');
    var section = document.getElementById(targetId);
    if (navItem) navItem.classList.add('active');
    if (section) section.classList.add('active');
    if (settingsNav) settingsNav.classList.remove('open');
    syncTriggerLabel();
    history.replaceState(null, '', '#' + targetId);
  }

  navItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      var target = this.getAttribute('data-section');
      if (target) switchSection(target);
    });
  });

  if (navTrigger && settingsNav) {
    navTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      settingsNav.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!settingsNav.contains(e.target)) settingsNav.classList.remove('open');
    });
  }

  var initialHash = window.location.hash.replace('#', '');
  if (initialHash && document.getElementById(initialHash)) {
    switchSection(initialHash);
  } else {
    syncTriggerLabel();
  }

  var searchInput = document.getElementById('settingsSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var q = this.value.toLowerCase().trim();
      navItems.forEach(function (n) {
        n.style.display = (!q || n.textContent.toLowerCase().indexOf(q) !== -1) ? '' : 'none';
      });
    });
  }

  // =============================================
  // 2. HYDRATE REAL PROFILE FROM CLOUDFLARE D1/KV
  // =============================================
  var loadedProfile = null;

  function applyAvatarPreview(url) {
    if (!url) return;
    var heroAvatar = document.getElementById('heroAvatar');
    var topProfileBtn = document.getElementById('topProfileBtn');
    var dropdownAvatar = document.querySelector('#profileDropdown .dropdown-avatar');
    if (heroAvatar) {
      heroAvatar.style.backgroundImage = 'url(' + url + ')';
      heroAvatar.style.backgroundSize = 'cover';
      heroAvatar.style.backgroundPosition = 'center';
      heroAvatar.innerHTML = '';
    }
    [topProfileBtn, dropdownAvatar].forEach(function (el) {
      if (el) {
        el.style.backgroundImage = 'url(' + url + ')';
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
      }
    });
  }

  function applyHeaderSummary(p) {
    var displayName = document.getElementById('profileDisplayName');
    var displayEmail = document.getElementById('profileDisplayEmail');
    var displayDesig = document.getElementById('profileDisplayDesignation');
    var displayLoc = document.getElementById('profileDisplayLocation');
    var rolePill = document.getElementById('profileRolePill');
    var badgeOtp = document.getElementById('profile2faBadge');
    var secModeStat = document.getElementById('statSecurityMode');

    var fullName = p.name || [p.firstName, p.lastName].filter(Boolean).join(' ').trim() || 'Superadmin';
    if (displayName) displayName.textContent = fullName;
    if (displayEmail) displayEmail.innerHTML = '<i class="fas fa-envelope"></i> ' + esc(p.email || '—');
    if (displayDesig) displayDesig.innerHTML = '<i class="fas fa-briefcase"></i> ' + esc(p.designation || 'Platform Architect');
    if (displayLoc) displayLoc.innerHTML = '<i class="fas fa-location-dot"></i> ' + esc(p.location || 'Ahmedabad, India');
    if (rolePill) rolePill.textContent = p.role || 'Admin';

    var twoFactorOn = Boolean(p.totpEnabled);
    if (badgeOtp) {
      badgeOtp.innerHTML = '<i class="fas fa-circle-check"></i> ' + (twoFactorOn ? '2FA Active' : 'Email OTP');
    }
    if (secModeStat) {
      secModeStat.textContent = twoFactorOn ? '2FA + OTP' : 'Email OTP';
    }

    var userPayload = {
      name: fullName,
      email: p.email,
      role: p.role,
      totpEnabled: twoFactorOn,
      avatarUrl: p.avatarUrl || ''
    };
    if (window.ArchSagaLayout && typeof window.ArchSagaLayout.setProfile === 'function') {
      window.ArchSagaLayout.setProfile(userPayload);
    }
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem('archsaga_admin_user', JSON.stringify(userPayload));
      }
    } catch (_) {}
  }

  function renderAuditLogs(logs) {
    var grid = document.getElementById('loginSessionsGrid');
    var emptyCard = document.querySelector('#sectionActivity .empty-box-card');
    var badge = document.getElementById('activeSessionsBadge');
    var totalEl = document.getElementById('sessionsTotalCount');
    var items = Array.isArray(logs) ? logs : [];

    if (badge) badge.textContent = String(items.length);
    if (totalEl) totalEl.textContent = String(items.length);
    if (!grid) return;

    if (!items.length) {
      grid.innerHTML = '';
      if (emptyCard) emptyCard.style.display = '';
      return;
    }

    if (emptyCard) emptyCard.style.display = 'none';
    grid.innerHTML = items.map(function (log) {
      var isLogin = String(log.action || '').indexOf('LOGIN') === 0;
      return (
        '<article class="catalog-box session-card" data-status="Active">' +
          '<div class="catalog-box-top">' +
            '<div class="catalog-box-brand">' +
              '<div class="catalog-box-icon"><i class="fas ' + (isLogin ? 'fa-right-to-bracket' : 'fa-shield-halved') + '"></i></div>' +
              '<div>' +
                '<h3 class="catalog-box-title">' + esc(log.action || 'ACTIVITY') + '</h3>' +
                '<p class="catalog-box-sub"><i class="fas fa-user"></i> ' + esc(log.actor || 'Admin') + '</p>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="catalog-box-badges">' +
            '<span class="role-badge">' + esc(log.target_type || 'system') + '</span>' +
            '<span class="status-badge connected"><span class="status-dot"></span> Recorded</span>' +
          '</div>' +
          '<div class="catalog-box-stats">' +
            '<div class="catalog-stat-pill"><strong>#' + esc(log.id) + '</strong><span>Log ID</span></div>' +
            '<div class="catalog-stat-pill"><strong>' + esc(String(log.created_at || '').slice(0, 16)) + '</strong><span>UTC</span></div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function hydrateProfile() {
    apiRequest('/api/profile')
      .then(function (data) {
        var p = data && data.profile;
        if (!p) return;
        loadedProfile = p;

        applyHeaderSummary(p);
        if (p.avatarUrl) applyAvatarPreview(p.avatarUrl);

        var setVal = function (id, val) {
          var el = document.getElementById(id);
          if (el) el.value = val || '';
        };
        setVal('firstName', p.firstName);
        setVal('lastName', p.lastName);
        setVal('emailAddress', p.email);
        setVal('phoneNumber', p.phone);
        setVal('department', p.department);
        setVal('designation', p.designation);
        setVal('location', p.location);
        setVal('bio', p.bio);

        var stats = data.stats || {};
        var setText = function (id, val) {
          var el = document.getElementById(id);
          if (el) el.textContent = String(val);
        };
        setText('statStudiosCount', stats.studiosCount || 0);
        setText('statProjectsCount', stats.projectsCount || 0);
        setText('statLeadsCount', stats.leadsCount || 0);

        var t2fa = document.getElementById('toggle2fa');
        var tOtp = document.getElementById('toggleEmailOtp');
        var tAlerts = document.getElementById('toggleLoginAlerts');
        if (t2fa) t2fa.checked = Boolean(p.totpEnabled);
        if (tOtp) tOtp.checked = Boolean(p.securityPrefs && p.securityPrefs.emailOtp !== false);
        if (tAlerts) tAlerts.checked = Boolean(p.securityPrefs && p.securityPrefs.loginAlerts !== false);

        var nStudio = document.getElementById('notifStudioAlerts');
        var nMulti = document.getElementById('notifMultiLeadAlerts');
        var nSupp = document.getElementById('notifSupportAlerts');
        var nDigest = document.getElementById('notifWeeklyDigest');
        if (nStudio) nStudio.checked = Boolean(p.notifPrefs && p.notifPrefs.studioAlerts !== false);
        if (nMulti) nMulti.checked = Boolean(p.notifPrefs && p.notifPrefs.multiLeadAlerts !== false);
        if (nSupp) nSupp.checked = Boolean(p.notifPrefs && p.notifPrefs.supportAlerts !== false);
        if (nDigest) nDigest.checked = Boolean(p.notifPrefs && p.notifPrefs.weeklyDigest !== false);

        var lastLoginNote = document.getElementById('passwordLastChanged');
        if (lastLoginNote && p.lastLogin) {
          lastLoginNote.textContent = 'Last verified sign-in: ' + p.lastLogin + ' UTC';
        }

        renderAuditLogs(data.auditLogs);
      })
      .catch(function (err) {
        showToast(err.message || 'Unable to load profile.', true);
      });
  }

  hydrateProfile();

  // =============================================
  // 3. EDIT PROFILE SHORTCUT & SAVE PERSONAL INFO
  // =============================================
  var editProfileBtn = document.getElementById('editProfileBtn');
  if (editProfileBtn) {
    editProfileBtn.addEventListener('click', function () {
      switchSection('sectionPersonal');
      var firstNameEl = document.getElementById('firstName');
      if (firstNameEl) firstNameEl.focus();
    });
  }

  var savePersonalBtn = document.getElementById('savePersonalInfo');
  if (savePersonalBtn) {
    savePersonalBtn.addEventListener('click', function () {
      var firstName = ((document.getElementById('firstName') || {}).value || '').trim();
      var lastName = ((document.getElementById('lastName') || {}).value || '').trim();
      var email = ((document.getElementById('emailAddress') || {}).value || '').trim();
      var phone = ((document.getElementById('phoneNumber') || {}).value || '').trim();
      var department = ((document.getElementById('department') || {}).value || '').trim();
      var designation = ((document.getElementById('designation') || {}).value || '').trim();
      var location = ((document.getElementById('location') || {}).value || '').trim();
      var bio = ((document.getElementById('bio') || {}).value || '').trim();

      var origHtml = savePersonalBtn.innerHTML;
      savePersonalBtn.disabled = true;
      savePersonalBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin icon-mr"></i> Saving...';

      apiRequest('/api/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'personal',
          firstName: firstName,
          lastName: lastName,
          email: email,
          phone: phone,
          department: department,
          designation: designation,
          location: location,
          bio: bio
        })
      })
        .then(function (res) {
          var user = res.user || {};
          applyHeaderSummary({
            name: user.name || [firstName, lastName].filter(Boolean).join(' '),
            firstName: firstName,
            lastName: lastName,
            email: user.email || email,
            role: user.role || (loadedProfile && loadedProfile.role) || 'Admin',
            designation: designation,
            location: location,
            totpEnabled: Boolean(user.totpEnabled),
            avatarUrl: user.avatarUrl || (loadedProfile && loadedProfile.avatarUrl) || ''
          });
          showToast('Profile saved to Cloudflare D1!');
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to save profile.', true);
        })
        .finally(function () {
          savePersonalBtn.disabled = false;
          savePersonalBtn.innerHTML = origHtml;
        });
    });
  }

  // =============================================
  // 4. REAL R2 AVATAR UPLOAD
  // =============================================
  var changeAvatarBtn = document.getElementById('changeAvatarBtn');
  var avatarInput = document.getElementById('avatarFileInput');

  if (changeAvatarBtn && avatarInput) {
    changeAvatarBtn.addEventListener('click', function () {
      avatarInput.click();
    });

    avatarInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.type.indexOf('image/') !== 0) {
        showToast('Please select a PNG, JPG, or WEBP image file.', true);
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast('Avatar image must be under 3 MB.', true);
        return;
      }

      var adminId = (loadedProfile && loadedProfile.id) ? loadedProfile.id : 1;
      var ext = (file.type === 'image/png') ? 'png' : (file.type === 'image/webp' ? 'webp' : 'jpg');
      var key = 'avatars/admin-' + adminId + '-' + Date.now() + '.' + ext;

      changeAvatarBtn.disabled = true;
      fetch('/api/media?key=' + encodeURIComponent(key), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': file.type },
        body: file
      })
        .then(function (res) {
          return res.json().then(function (d) {
            if (!res.ok) throw new Error(d.error || 'Upload failed.');
            return d;
          });
        })
        .then(function (up) {
          return apiRequest('/api/profile', {
            method: 'PATCH',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'avatar', avatar_r2_key: up.key })
          });
        })
        .then(function (res) {
          if (res.avatarUrl) {
            applyAvatarPreview(res.avatarUrl);
            if (loadedProfile) loadedProfile.avatarUrl = res.avatarUrl;
            applyHeaderSummary(Object.assign({}, loadedProfile || {}, { avatarUrl: res.avatarUrl }));
          }
          showToast('Profile photo saved to R2!');
        })
        .catch(function (err) {
          showToast(err.message || 'Avatar upload failed.', true);
        })
        .finally(function () {
          changeAvatarBtn.disabled = false;
        });
    });
  }

  // =============================================
  // 5. SAVE SECURITY & ALERT PREFERENCES
  // =============================================
  var saveSecBtn = document.getElementById('saveSecurityBtn');
  if (saveSecBtn) {
    saveSecBtn.addEventListener('click', function () {
      var t2fa = document.getElementById('toggle2fa');
      var tOtp = document.getElementById('toggleEmailOtp');
      var tAlerts = document.getElementById('toggleLoginAlerts');

      saveSecBtn.disabled = true;
      apiRequest('/api/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'security',
          totpEnabled: Boolean(t2fa && t2fa.checked),
          emailOtp: Boolean(tOtp && tOtp.checked),
          loginAlerts: Boolean(tAlerts && tAlerts.checked)
        })
      })
        .then(function (res) {
          if (loadedProfile) loadedProfile.totpEnabled = Boolean(res.totpEnabled);
          applyHeaderSummary(loadedProfile || { totpEnabled: Boolean(res.totpEnabled) });
          showToast('Security settings saved to Cloudflare D1!');
        })
        .catch(function (err) {
          if (t2fa && loadedProfile) t2fa.checked = Boolean(loadedProfile.totpEnabled);
          showToast(err.message || 'Failed to save security settings.', true);
        })
        .finally(function () {
          saveSecBtn.disabled = false;
        });
    });
  }

  var saveNotifBtn = document.getElementById('saveNotifPrefsBtn');
  if (saveNotifBtn) {
    saveNotifBtn.addEventListener('click', function () {
      var nStudio = document.getElementById('notifStudioAlerts');
      var nMulti = document.getElementById('notifMultiLeadAlerts');
      var nSupp = document.getElementById('notifSupportAlerts');
      var nDigest = document.getElementById('notifWeeklyDigest');

      saveNotifBtn.disabled = true;
      apiRequest('/api/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'notifications',
          studioAlerts: Boolean(nStudio && nStudio.checked),
          multiLeadAlerts: Boolean(nMulti && nMulti.checked),
          supportAlerts: Boolean(nSupp && nSupp.checked),
          weeklyDigest: Boolean(nDigest && nDigest.checked)
        })
      })
        .then(function () {
          showToast('Notification preferences saved to Cloudflare D1!');
        })
        .catch(function (err) {
          showToast(err.message || 'Failed to save notification preferences.', true);
        })
        .finally(function () {
          saveNotifBtn.disabled = false;
        });
    });
  }

  // =============================================
  // 6. REAL AUDIT LOG EXPORT & ACCOUNT CONTROLS
  // =============================================
  var exportAuditBtn = document.getElementById('exportAuditBtn');
  if (exportAuditBtn) {
    exportAuditBtn.addEventListener('click', function () {
      window.location.href = '/api/profile/export-audit';
      showToast('Downloading audit logs JSON...');
    });
  }

  var revokeAllBtn = document.getElementById('revokeAllSessionsBtn');
  if (revokeAllBtn) {
    revokeAllBtn.addEventListener('click', function () {
      if (confirm('Sign out of this Superadmin session now?')) {
        if (window.ArchSagaLayout && typeof window.ArchSagaLayout.logout === 'function') {
          window.ArchSagaLayout.logout();
        }
      }
    });
  }

  var deactBtn = document.getElementById('deactivateAccountBtn');
  if (deactBtn) {
    deactBtn.addEventListener('click', function () {
      if (!confirm('Deactivate your Superadmin account? You will be signed out immediately.')) return;
      apiRequest('/api/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'deactivate' })
      })
        .then(function () {
          window.location.replace('index.html');
        })
        .catch(function (err) {
          showToast(err.message || 'Cannot deactivate account.', true);
        });
    });
  }

  var delBtn = document.getElementById('deleteAccountBtn');
  if (delBtn) {
    delBtn.addEventListener('click', function () {
      showToast('Use Settings → Admin Team to manage additional admin accounts.', true);
    });
  }
})();
