/*
  My Profile — ArchSaga Admin
  Handles tabbed profile navigation, mobile trigger, section search,
  personal info updates, avatar upload, Change Password popup,
  session revocation, and account controls.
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

  // =============================================
  // 1. SECTION TAB SWITCHING & MOBILE NAV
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
    currentLabel.innerHTML = (iconEl ? '<span class="nav-icon">' + iconEl.innerHTML + '</span>' : '') + ' ' + clone.textContent.trim();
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
  // 2. MOBILE SIDEBAR & PROFILE DROPDOWN
  // =============================================
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var sidebarOverlay = document.getElementById('sidebarOverlay');
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      document.body.classList.toggle('sidebar-open');
    });
  }
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', function () {
      document.body.classList.remove('sidebar-open');
    });
  }

  var profileBtn = document.getElementById('topProfileBtn');
  var profileContainer = profileBtn ? profileBtn.closest('.profile-dropdown-container') : null;
  if (profileBtn && profileContainer) {
    profileBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      profileContainer.classList.toggle('active');
    });
    document.addEventListener('click', function (e) {
      if (!profileContainer.contains(e.target)) profileContainer.classList.remove('active');
    });
  }

  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('Logging out...');
      if (window.ArchSagaLayout && typeof window.ArchSagaLayout.logout === 'function') {
        window.ArchSagaLayout.logout();
      } else {
        setTimeout(function () { window.location.href = 'index.html'; }, 600);
      }
    });
  }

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
      var first = (document.getElementById('firstName') || {}).value || 'Dhruv';
      var last = (document.getElementById('lastName') || {}).value || 'Patel';
      var email = (document.getElementById('emailAddress') || {}).value || 'dhruv@archsaga.com';
      var designation = (document.getElementById('designation') || {}).value || 'Platform Architect';
      var location = (document.getElementById('location') || {}).value || 'Ahmedabad, India';

      var fullName = (first.trim() + ' ' + last.trim()).trim();

      var displayName = document.getElementById('profileDisplayName');
      var displayEmail = document.getElementById('profileDisplayEmail');
      var displayDesig = document.getElementById('profileDisplayDesignation');
      var displayLoc = document.getElementById('profileDisplayLocation');
      var dropName = document.getElementById('dropdownUserName');
      var dropEmail = document.getElementById('dropdownUserEmail');

      if (displayName) displayName.textContent = fullName;
      if (displayEmail) displayEmail.innerHTML = '<i class="fas fa-envelope"></i> ' + email.trim();
      if (displayDesig) displayDesig.innerHTML = '<i class="fas fa-briefcase"></i> ' + designation.trim();
      if (displayLoc) displayLoc.innerHTML = '<i class="fas fa-location-dot"></i> ' + location.trim();
      if (dropName) dropName.textContent = fullName;
      if (dropEmail) dropEmail.textContent = email.trim();

      showToast('Profile information updated!');
    });
  }

  // =============================================
  // 4. AVATAR UPLOAD PREVIEW
  // =============================================
  var changeAvatarBtn = document.getElementById('changeAvatarBtn');
  var avatarInput = document.getElementById('avatarFileInput');
  var heroAvatar = document.getElementById('heroAvatar');
  var dropdownAvatar = document.querySelector('.dropdown-avatar');

  if (changeAvatarBtn && avatarInput) {
    changeAvatarBtn.addEventListener('click', function () {
      avatarInput.click();
    });

    avatarInput.addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.type.indexOf('image/') !== 0) {
        showToast('Please select an image file.');
        return;
      }

      var reader = new FileReader();
      reader.onload = function (ev) {
        var url = ev.target.result;
        if (heroAvatar) {
          heroAvatar.style.backgroundImage = 'url(' + url + ')';
          heroAvatar.innerHTML = '';
        }
        if (profileBtn) {
          profileBtn.style.backgroundImage = 'url(' + url + ')';
          profileBtn.style.backgroundSize = 'cover';
        }
        if (dropdownAvatar) {
          dropdownAvatar.style.backgroundImage = 'url(' + url + ')';
          dropdownAvatar.style.backgroundSize = 'cover';
        }
        showToast('Profile photo updated!');
      };
      reader.readAsDataURL(file);
    });
  }

  // =============================================
  // 5. TOGGLE SWITCHES & SAVE BUTTONS
  // =============================================
  document.querySelectorAll('.toggle-input').forEach(function (toggle) {
    toggle.addEventListener('change', function () {
      showToast('Preference updated');
    });
  });

  var saveSecBtn = document.getElementById('saveSecurityBtn');
  if (saveSecBtn) {
    saveSecBtn.addEventListener('click', function () {
      showToast('Security & 2FA settings saved!');
    });
  }

  var saveNotifBtn = document.getElementById('saveNotifPrefsBtn');
  if (saveNotifBtn) {
    saveNotifBtn.addEventListener('click', function () {
      showToast('Notification preferences saved!');
    });
  }

  // =============================================
  // 6. CHANGE PASSWORD POPUP MODAL
  // =============================================
  var pwdModal = document.getElementById('changePasswordModal');
  var openPwdBtn = document.getElementById('openChangePwdBtn');
  var closePwdX = document.getElementById('closeChangePwdModal');
  var cancelPwdBtn = document.getElementById('cancelChangePwdBtn');
  var pwdForm = document.getElementById('changePasswordForm');
  var pwdLastChanged = document.getElementById('passwordLastChanged');

  function closePwdModal() {
    if (pwdModal) pwdModal.classList.remove('open');
  }

  if (openPwdBtn && pwdModal) {
    openPwdBtn.addEventListener('click', function () {
      if (pwdForm) pwdForm.reset();
      pwdModal.classList.add('open');
    });
  }
  if (closePwdX) closePwdX.addEventListener('click', closePwdModal);
  if (cancelPwdBtn) cancelPwdBtn.addEventListener('click', closePwdModal);
  if (pwdModal) {
    pwdModal.addEventListener('click', function (e) {
      if (e.target === pwdModal) closePwdModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePwdModal();
  });

  if (pwdForm) {
    pwdForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var newPwd = (document.getElementById('newPasswordInput') || {}).value || '';
      var confPwd = (document.getElementById('confirmPasswordInput') || {}).value || '';
      if (newPwd !== confPwd) {
        showToast('New password and confirmation do not match.');
        return;
      }
      if (pwdLastChanged) pwdLastChanged.textContent = 'Last changed Just now';
      closePwdModal();
      showToast('Master password updated successfully!');
    });
  }

  // =============================================
  // 7. LOGIN SESSIONS REVOKE & ACCOUNT CONTROLS
  // =============================================
  var activeBadge = document.getElementById('activeSessionsBadge');
  var sessionsGrid = document.getElementById('loginSessionsGrid');

  function syncActiveSessionsCount() {
    if (!sessionsGrid || !activeBadge) return;
    var activeCount = sessionsGrid.querySelectorAll('.session-card[data-status="Current"], .session-card[data-status="Active"]').length;
    activeBadge.textContent = String(activeCount);
  }

  function revokeSessionCard(card) {
    if (!card || card.getAttribute('data-status') === 'Current') return;
    card.setAttribute('data-status', 'Expired');
    var badge = card.querySelector('.js-session-badge');
    if (badge) {
      badge.className = 'status-badge disconnected js-session-badge';
      badge.innerHTML = '<span class="status-dot"></span> Revoked';
    }
    var actions = card.querySelector('.catalog-box-actions');
    if (actions) actions.innerHTML = '<span class="delivery-tag">Signed Out</span>';
  }

  if (sessionsGrid) {
    sessionsGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.js-revoke-session-btn');
      if (btn) {
        revokeSessionCard(btn.closest('.session-card'));
        syncActiveSessionsCount();
        showToast('Device session revoked!');
      }
    });
  }

  var revokeAllBtn = document.getElementById('revokeAllSessionsBtn');
  if (revokeAllBtn && sessionsGrid) {
    revokeAllBtn.addEventListener('click', function () {
      sessionsGrid.querySelectorAll('.session-card[data-status="Active"]').forEach(revokeSessionCard);
      syncActiveSessionsCount();
      showToast('All other device sessions signed out!');
    });
  }

  var exportAuditBtn = document.getElementById('exportAuditBtn');
  if (exportAuditBtn) {
    exportAuditBtn.addEventListener('click', function () {
      showToast('Superadmin audit log exported!');
    });
  }

  var deactBtn = document.getElementById('deactivateAccountBtn');
  if (deactBtn) {
    deactBtn.addEventListener('click', function () {
      if (confirm('Temporarily deactivate your Superadmin account?')) {
        showToast('Account deactivation requested.');
      }
    });
  }

  var delBtn = document.getElementById('deleteAccountBtn');
  if (delBtn) {
    delBtn.addEventListener('click', function () {
      var typed = prompt('Type DELETE to permanently delete this Superadmin account:');
      if (typed === 'DELETE') {
        showToast('Account deletion initiated.');
      }
    });
  }
})();
