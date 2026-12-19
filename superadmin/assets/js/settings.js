/*
  Admin Settings — ArchSaga (Cloudflare D1 + KV + R2 + 2FA Connected)
  Handles all 11 tabs on settings.html:
    1. General (+ R2 file uploads)        7. Theme & Design (+ live preview)
    2. SEO & Analytics (+ OG R2 upload)   8. AI Integration
    3. Email (Resend) + SMTP Fallback     9. Maintenance Mode (+ live preview)
    4. Payment (Razorpay)                10. Backup & Data (+ D1 stats + KV cache clear)
    5. Security (Turnstile + 2FA + Policy)11. Social Links
    6. User Management (admin_users CRUD)
*/

(function () {
  'use strict';

  function esc(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showSaveToast(message, isError) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = isError
      ? '<i class="fas fa-triangle-exclamation" style="color:#ef4444;"></i> ' + esc(message)
      : '<i class="fas fa-check-circle lime-check"></i> ' + esc(message);
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      setTimeout(function () { toast.remove(); }, 300);
    }, 3000);
  }

  function apiCall(url, opts) {
    return fetch(url, Object.assign({ credentials: 'same-origin', cache: 'no-store' }, opts || {}))
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) throw new Error(d.error || ('Request failed (' + r.status + ')'));
          return d;
        });
      });
  }

  function setStatusBadge(el, active, activeText, inactiveText) {
    if (!el) return;
    el.className = 'status-badge ' + (active ? 'connected' : 'disconnected');
    el.innerHTML = '<span class="status-dot"></span> ' + esc(active ? activeText : inactiveText);
  }

  function syncToggleDependent(input, animate) {
    var card = input.closest('.ai-provider-block') || input.closest('.settings-card');
    var dependents = card ? card.querySelectorAll('.toggle-dependent') : [];
    dependents.forEach(function (dep) {
      if (input.checked) {
        if (animate) {
          dep.style.maxHeight = dep.scrollHeight + 'px';
          dep.style.opacity = '1';
          dep.style.pointerEvents = 'auto';
          var onEnd = function () {
            if (input.checked) dep.style.maxHeight = 'none';
            dep.removeEventListener('transitionend', onEnd);
          };
          dep.addEventListener('transitionend', onEnd);
        } else {
          dep.style.maxHeight = 'none';
          dep.style.opacity = '1';
          dep.style.pointerEvents = 'auto';
        }
      } else {
        if (animate) {
          dep.style.maxHeight = dep.scrollHeight + 'px';
          dep.offsetHeight;
        }
        dep.style.maxHeight = '0';
        dep.style.opacity = '0';
        dep.style.pointerEvents = 'none';
      }
    });
  }

  // =============================================
  // 1. TAB NAVIGATION & HASH SYNC
  // =============================================
  var navItems = document.querySelectorAll('.settings-nav-item');
  var sections = document.querySelectorAll('.settings-section');

  function switchSection(targetId) {
    navItems.forEach(function (n) { n.classList.remove('active'); });
    sections.forEach(function (s) { s.classList.remove('active'); });

    var navItem = document.querySelector('.settings-nav-item[data-section="' + targetId + '"]');
    var section = document.getElementById(targetId);

    if (navItem) navItem.classList.add('active');
    if (section) {
      section.classList.add('active');
      section.style.animation = 'none';
      section.offsetHeight;
      section.style.animation = '';
    }
    history.replaceState(null, '', '#' + targetId);
  }

  navItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      var target = this.getAttribute('data-section');
      if (target) switchSection(target);
    });
  });

  var hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById(hash)) {
    switchSection(hash);
  }

  window.addEventListener('hashchange', function () {
    var newHash = window.location.hash.replace('#', '');
    if (newHash && document.getElementById(newHash)) {
      switchSection(newHash);
    }
  });

  // =============================================
  // 2. TOGGLES, COPY, COLORS, FONT & SLIDERS
  // =============================================
  document.querySelectorAll('.toggle-input').forEach(function (input) {
    syncToggleDependent(input, false);
    input.addEventListener('change', function () {
      syncToggleDependent(input, true);
    });
  });

  document.querySelectorAll('.api-copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var field = this.closest('.api-key-field');
      var input = field ? field.querySelector('input') : null;
      if (!input) return;
      var self = this;
      navigator.clipboard.writeText(input.value).then(function () {
        self.classList.add('copied');
        var icon = self.querySelector('i');
        var span = self.querySelector('span');
        var origClass = icon ? icon.className : '';
        if (icon) icon.className = 'fas fa-check';
        if (span) span.textContent = 'Copied';
        setTimeout(function () {
          self.classList.remove('copied');
          if (icon) icon.className = origClass;
          if (span) span.textContent = 'Copy';
        }, 1800);
      }).catch(function () {
        showSaveToast('Copy failed — please copy manually.', true);
      });
    });
  });

  document.querySelectorAll('.color-picker-group').forEach(function (group) {
    var colorInput = group.querySelector('input[type="color"]');
    var hexInput = group.querySelector('.color-hex-input');
    if (colorInput && hexInput) {
      colorInput.addEventListener('input', function () {
        hexInput.value = this.value.toUpperCase();
      });
      hexInput.addEventListener('input', function () {
        if (/^#[0-9A-Fa-f]{6}$/.test(this.value)) {
          colorInput.value = this.value;
        }
      });
    }
  });

  var fontSelect = document.getElementById('fontFamily');
  var fontPreview = document.getElementById('fontPreview');
  if (fontSelect && fontPreview) {
    fontSelect.addEventListener('change', function () {
      fontPreview.style.fontFamily = "'" + this.value + "', sans-serif";
      fontPreview.textContent = 'The quick brown fox jumps over the lazy dog — ' + this.value;
    });
  }

  document.querySelectorAll('.size-slider').forEach(function (slider) {
    var display = slider.parentElement.querySelector('.size-value');
    if (display) {
      slider.addEventListener('input', function () {
        display.textContent = this.value + 'px';
      });
    }
  });

  var maintToggle = document.getElementById('maintenanceToggle');
  var maintPreview = document.getElementById('maintenancePreview');
  var maintMsg = document.getElementById('maintenanceMessage');
  if (maintToggle && maintPreview) {
    maintToggle.addEventListener('change', function () {
      maintPreview.style.display = this.checked ? 'block' : 'none';
    });
  }
  if (maintMsg && maintPreview) {
    maintMsg.addEventListener('input', function () {
      var previewText = maintPreview.querySelector('.preview-message');
      if (previewText) previewText.textContent = this.value || 'We are currently performing scheduled maintenance.';
    });
  }

  // R2 Media Upload on General & SEO file inputs
  document.querySelectorAll('.file-upload-area input[type="file"]').forEach(function (fileInput) {
    fileInput.addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var area = this.closest('.file-upload-area');
      var labelSpan = area ? area.querySelector('span') : null;
      var safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      var key = 'system/branding/' + Date.now() + '-' + safeName;
      if (labelSpan) labelSpan.textContent = 'Uploading ' + file.name + '...';

      fetch('/api/media?key=' + encodeURIComponent(key), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file
      })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('Upload failed')); })
        .then(function (res) {
          if (labelSpan) labelSpan.textContent = 'Uploaded: ' + file.name;
          if (area) area.setAttribute('data-r2-key', res.key || key);
          showSaveToast('Uploaded "' + file.name + '" to Cloudflare R2!');
        })
        .catch(function (err) {
          if (labelSpan) labelSpan.textContent = file.name + ' (Upload error)';
          showSaveToast(err.message || 'R2 upload failed.', true);
        });
    });
  });

  // =============================================
  // 3. SEARCH SETTINGS & RESPONSIVE NAV TRIGGER
  // =============================================
  var searchInput = document.getElementById('settingsSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var query = this.value.toLowerCase().trim();
      if (!query) {
        navItems.forEach(function (n) { n.style.display = ''; });
        return;
      }
      var firstMatch = null;
      navItems.forEach(function (n) {
        var secId = n.getAttribute('data-section');
        var secEl = secId ? document.getElementById(secId) : null;
        var navText = n.textContent.toLowerCase();
        var secText = secEl ? secEl.textContent.toLowerCase() : '';
        var matched = navText.indexOf(query) !== -1 || secText.indexOf(query) !== -1;
        n.style.display = matched ? '' : 'none';
        if (matched && !firstMatch) firstMatch = secId;
      });
      if (firstMatch) switchSection(firstMatch);
    });
  }

  var settingsNav = document.getElementById('settingsNav');
  var navTrigger = document.getElementById('settingsNavTrigger');
  var currentLabel = document.getElementById('currentSectionLabel');
  if (settingsNav && navTrigger) {
    navTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      settingsNav.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!settingsNav.contains(e.target)) settingsNav.classList.remove('open');
    });
    var syncTriggerLabel = function () {
      var activeItem = settingsNav.querySelector('.settings-nav-item.active');
      if (!activeItem || !currentLabel) return;
      var iconEl = activeItem.querySelector('.nav-icon');
      var iconHtml = iconEl ? iconEl.innerHTML : '';
      var clone = activeItem.cloneNode(true);
      var cIcon = clone.querySelector('.nav-icon');
      var cBadge = clone.querySelector('.nav-badge');
      if (cIcon) cIcon.remove();
      if (cBadge) cBadge.remove();
      currentLabel.innerHTML = (iconHtml ? '<span class="nav-icon">' + iconHtml + '</span> ' : '') + esc(clone.textContent.trim());
    };
    syncTriggerLabel();
    navItems.forEach(function (item) {
      item.addEventListener('click', function () {
        settingsNav.classList.remove('open');
        setTimeout(syncTriggerLabel, 30);
      });
    });
    window.addEventListener('hashchange', function () { setTimeout(syncTriggerLabel, 30); });
  }

  // =============================================
  // 4. GENERIC D1 SETTINGS CARDS ([data-setting-card])
  // =============================================
  function getCardControls(card) {
    var body = card.querySelector('.settings-card-body');
    if (!body) return [];
    return Array.prototype.slice.call(body.querySelectorAll('input:not([type="file"]):not([readonly]), select, textarea'));
  }

  function collectCardValues(card) {
    var values = {};
    getCardControls(card).forEach(function (el, idx) {
      var key = 'c_' + idx;
      values[key] = (el.type === 'checkbox' || el.type === 'radio') ? Boolean(el.checked) : el.value;
    });
    return { items: values };
  }

  function applyCardValues(card, saved) {
    if (!saved || !saved.items) return;
    var items = saved.items;
    getCardControls(card).forEach(function (el, idx) {
      var key = 'c_' + idx;
      if (!(key in items)) return;
      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = Boolean(items[key]);
        if (el.classList.contains('toggle-input')) {
          syncToggleDependent(el, false);
        }
      } else {
        el.value = items[key] != null ? String(items[key]) : '';
        if (el.type === 'color') {
          var hex = el.parentElement ? el.parentElement.querySelector('.color-hex-input') : null;
          if (hex) hex.value = el.value.toUpperCase();
        }
        if (el.classList.contains('size-slider')) {
          var disp = el.parentElement ? el.parentElement.querySelector('.size-value') : null;
          if (disp) disp.textContent = el.value + 'px';
        }
      }
    });

    if (maintToggle && maintPreview) {
      maintPreview.style.display = maintToggle.checked ? 'block' : 'none';
    }
    if (maintMsg && maintPreview) {
      var pt = maintPreview.querySelector('.preview-message');
      if (pt) pt.textContent = maintMsg.value || 'We are currently performing scheduled maintenance.';
    }
    if (fontSelect && fontPreview) {
      fontPreview.style.fontFamily = "'" + fontSelect.value + "', sans-serif";
      fontPreview.textContent = 'The quick brown fox jumps over the lazy dog — ' + fontSelect.value;
    }
  }

  function updateRazorpayBadge(secrets) {
    var rpCard = document.querySelector('[data-setting-card="payment_config"]');
    var rpBadge = document.getElementById('razorpayStatusBadge');
    if (!rpCard || !rpBadge) return;
    var toggles = rpCard.querySelectorAll('.toggle-input');
    var enabled = toggles[0] ? toggles[0].checked : false;
    var testMode = toggles[1] ? toggles[1].checked : true;
    var hasKeys = Boolean(secrets && secrets.razorpayConfigured);
    if (!enabled) {
      setStatusBadge(rpBadge, false, 'Active', 'Disabled');
    } else if (hasKeys) {
      setStatusBadge(rpBadge, true, testMode ? 'Test Mode Active' : 'Live Connected', 'Not Connected');
    } else {
      rpBadge.className = 'status-badge pending';
      rpBadge.innerHTML = '<span class="status-dot"></span> Worker Key Pending';
    }
  }

  function collectThemeConfig() {
    var getVal = function (id, fb) {
      var el = document.getElementById(id);
      return el && el.value ? el.value : fb;
    };
    return {
      primary: getVal('themePrimaryColor', '#4A5D4E'),
      secondary: getVal('themeSecondaryColor', '#1a1a1a'),
      accent: getVal('themeAccentColor', '#667D6B'),
      bg: getVal('themeBgColor', '#f7f7f7'),
      text: getVal('themeTextColor', '#4A5D4E'),
      link: getVal('themeLinkColor', '#4A5D4E'),
      fontFamily: getVal('fontFamily', 'Satoshi'),
      headingFont: getVal('headingFontFamily', 'Satoshi')
    };
  }

  function applyAdminThemeLive(theme) {
    if (!theme || typeof theme !== 'object') return;
    var root = document.documentElement;
    if (theme.primary) {
      root.style.setProperty('--admin-primary', theme.primary);
      root.style.setProperty('--dash-primary', theme.primary);
      root.style.setProperty('--dash-lime', theme.primary);
      root.style.setProperty('--dash-sidebar-bg', theme.primary);
    }
    if (theme.secondary) root.style.setProperty('--dash-secondary', theme.secondary);
    if (theme.accent) root.style.setProperty('--dash-primary-light', theme.accent);
    if (theme.fontFamily) {
      root.style.setProperty('--dash-font', "'" + theme.fontFamily + "', 'Satoshi', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif");
    }
    try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(theme)); } catch (e) {}
  }

  function hydrateThemeConfig(theme) {
    if (!theme || typeof theme !== 'object') return;
    var map = [
      ['themePrimaryColor', theme.primary],
      ['themeSecondaryColor', theme.secondary],
      ['themeAccentColor', theme.accent],
      ['themeBgColor', theme.bg],
      ['themeTextColor', theme.text],
      ['themeLinkColor', theme.link]
    ];
    map.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el && pair[1] && /^#[0-9A-Fa-f]{6}$/.test(pair[1])) {
        el.value = pair[1];
        var hex = el.parentElement ? el.parentElement.querySelector('.color-hex-input') : null;
        if (hex) hex.value = pair[1].toUpperCase();
      }
    });
    if (theme.fontFamily && fontSelect) fontSelect.value = theme.fontFamily;
    var headFontSel = document.getElementById('headingFontFamily');
    if (theme.headingFont && headFontSel) headFontSel.value = theme.headingFont;
    if (fontSelect && fontPreview) {
      fontPreview.style.fontFamily = "'" + fontSelect.value + "', sans-serif";
      fontPreview.textContent = 'The quick brown fox jumps over the lazy dog — ' + fontSelect.value;
    }
    applyAdminThemeLive(theme);
  }

  document.querySelectorAll('[data-setting-card]').forEach(function (card) {
    var settingKey = card.getAttribute('data-setting-card');
    var saveBtn = card.querySelector('.settings-card-footer .btn-save');
    if (!saveBtn || !settingKey) return;

    saveBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var orig = saveBtn.innerHTML;
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin" style="margin-right:6px;"></i> Saving...';

      var payloadValue = settingKey === 'theme_config' ? collectThemeConfig() : collectCardValues(card);

      apiCall('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: settingKey, value: payloadValue })
      })
        .then(function () {
          if (settingKey === 'theme_config') applyAdminThemeLive(payloadValue);
          if (settingKey === 'payment_config') updateRazorpayBadge(window.__archsagaSecrets || {});
          showSaveToast(settingKey === 'theme_config' ? 'Theme saved & synced to Frontend + Dashboard!' : 'Settings saved to Cloudflare D1!');
        })
        .catch(function (err) {
          showSaveToast(err.message || 'Failed to save settings.', true);
        })
        .finally(function () {
          saveBtn.disabled = false;
          saveBtn.innerHTML = orig;
        });
    });
  });

  // =============================================
  // 5. SPECIAL BUTTONS: PAYMENT TEST, THEME PREVIEW, AI TEST
  // =============================================
  var razorpayTestBtn = document.getElementById('razorpayTestBtn');
  if (razorpayTestBtn) {
    razorpayTestBtn.addEventListener('click', function (e) {
      e.preventDefault();
      apiCall('/api/settings', { method: 'GET' })
        .then(function (data) {
          updateRazorpayBadge(data.secrets);
          if (data.secrets && data.secrets.razorpayConfigured) {
            showSaveToast('Razorpay Worker secrets verified!');
          } else {
            showSaveToast('Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Cloudflare Worker Secrets.');
          }
        })
        .catch(function (err) { showSaveToast(err.message, true); });
    });
  }

  var themePreviewBtn = document.getElementById('themePreviewBtn');
  if (themePreviewBtn) {
    themePreviewBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var themeCfg = collectThemeConfig();
      applyAdminThemeLive(themeCfg);
      if (fontSelect && fontPreview) {
        fontPreview.style.fontFamily = "'" + fontSelect.value + "', sans-serif";
      }
      showSaveToast('Theme preview applied!');
    });
  }

  var aiTestBtn = document.getElementById('aiTestBtn');
  if (aiTestBtn) {
    aiTestBtn.addEventListener('click', function (e) {
      e.preventDefault();
      apiCall('/api/settings', { method: 'GET' })
        .then(function (data) {
          var s = data.secrets || {};
          var active = [];
          if (s.openaiConfigured) active.push('OpenAI');
          if (s.geminiConfigured) active.push('Gemini');
          if (s.anthropicConfigured) active.push('Anthropic');
          if (active.length) {
            showSaveToast('Connected AI Secrets: ' + active.join(', '));
          } else {
            showSaveToast('AI toggles saved; add provider API key in Cloudflare Worker Secrets when needed.');
          }
        })
        .catch(function (err) { showSaveToast(err.message, true); });
    });
  }

  // =============================================
  // 6. RESEND EMAIL & CLOUDFLARE TURNSTILE SETTINGS
  // =============================================
  function initResendAndTurnstileAndHydrateAll() {
    var resendBadge = document.getElementById('resendStatusBadge');
    var resendToggle = document.getElementById('resendEnabledToggle');
    var turnstileBadge = document.getElementById('turnstileStatusBadge');
    var turnstileToggle = document.getElementById('turnstileEnabledToggle');
    var turnstileTheme = document.getElementById('turnstileThemeSelect');
    var turnstileTargetsGroup = document.getElementById('turnstileTargetsGroup');
    var turnstileSaveBtn = document.getElementById('turnstileSaveBtn');
    var turnstileVerifyBtn = document.getElementById('turnstileVerifyBtn');

    var resendFromEmail = document.getElementById('resendFromEmail');
    var resendFromName = document.getElementById('resendFromName');
    var resendReplyTo = document.getElementById('resendReplyTo');
    var resendTemplate = document.getElementById('resendTemplate');
    var resendTestEmail = document.getElementById('resendTestEmailInput');
    var resendSendTestBtn = document.getElementById('resendSendTestBtn');
    var resendTestConnBtn = document.getElementById('resendTestConnBtn');
    var resendSaveBtn = document.getElementById('resendSaveBtn');

    function collectTurnstilePayload() {
      var targets = [];
      if (turnstileTargetsGroup) {
        turnstileTargetsGroup.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
          if (cb.checked && cb.value) targets.push(cb.value);
        });
      }
      return {
        enabled: Boolean(turnstileToggle && turnstileToggle.checked),
        theme: turnstileTheme ? turnstileTheme.value : 'light',
        targets: targets
      };
    }

    function collectEmailPayload() {
      return {
        enabled: resendToggle ? Boolean(resendToggle.checked) : true,
        fromEmail: resendFromEmail ? resendFromEmail.value.trim() : 'noreply@archsaga.com',
        fromName: resendFromName ? resendFromName.value.trim() : 'ArchSaga',
        replyTo: resendReplyTo ? resendReplyTo.value.trim() : 'support@archsaga.com',
        template: resendTemplate ? resendTemplate.value : 'default'
      };
    }

    function refreshAllSettings() {
      return apiCall('/api/settings', { method: 'GET' })
        .then(function (data) {
          var s = data.settings || {};
          var sec = data.secrets || {};
          window.__archsagaSecrets = sec;

          // Hydrate all generic [data-setting-card] sections
          document.querySelectorAll('[data-setting-card]').forEach(function (card) {
            var key = card.getAttribute('data-setting-card');
            if (key === 'theme_config' && s.theme_config && s.theme_config.primary) {
              hydrateThemeConfig(s.theme_config);
            } else if (key && s[key]) {
              applyCardValues(card, s[key]);
            }
          });
          updateRazorpayBadge(sec);

          // Hydrate Resend
          var emailCfg = s.email_config || {};
          if (resendToggle) resendToggle.checked = emailCfg.enabled !== false;
          if (resendFromEmail && emailCfg.fromEmail) resendFromEmail.value = emailCfg.fromEmail;
          if (resendFromName && emailCfg.fromName) resendFromName.value = emailCfg.fromName;
          if (resendReplyTo && emailCfg.replyTo) resendReplyTo.value = emailCfg.replyTo;
          if (resendTemplate && emailCfg.template) resendTemplate.value = emailCfg.template;
          setStatusBadge(resendBadge, Boolean(sec.resendConfigured && emailCfg.enabled !== false), 'Connected', emailCfg.enabled === false ? 'Disabled' : 'Missing Secret');

          // Hydrate Turnstile
          var tsCfg = s.turnstile_config || {};
          if (turnstileTheme && tsCfg.theme) turnstileTheme.value = tsCfg.theme;
          if (turnstileToggle) {
            turnstileToggle.checked = tsCfg.enabled !== false;
            syncToggleDependent(turnstileToggle, false);
          }
          if (turnstileTargetsGroup && Array.isArray(tsCfg.targets)) {
            turnstileTargetsGroup.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
              cb.checked = tsCfg.targets.indexOf(cb.value) !== -1;
            });
          }
          var tsActive = Boolean((tsCfg.enabled !== false) && sec.turnstileSecretConfigured && sec.turnstileSitekeyConfigured);
          setStatusBadge(turnstileBadge, tsActive, 'Active', tsCfg.enabled === false ? 'Disabled' : 'Missing Worker Var');
          return data;
        })
        .catch(function (err) {
          showSaveToast(err.message || 'Could not load settings from D1.', true);
        });
    }

    if (resendToggle) {
      resendToggle.addEventListener('change', function () {
        var payload = collectEmailPayload();
        apiCall('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'email_config', value: payload })
        })
          .then(function () {
            setStatusBadge(resendBadge, payload.enabled, 'Connected', 'Disabled');
            showSaveToast(payload.enabled ? 'Resend Email API turned ON!' : 'Resend Email API turned OFF.');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    if (turnstileToggle) {
      turnstileToggle.addEventListener('change', function () {
        var payload = collectTurnstilePayload();
        apiCall('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'turnstile_config', value: payload })
        })
          .then(function () {
            setStatusBadge(turnstileBadge, payload.enabled, 'Active', 'Disabled');
            showSaveToast(payload.enabled ? 'Cloudflare Turnstile Captcha turned ON!' : 'Cloudflare Turnstile Captcha turned OFF.');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    if (turnstileSaveBtn) {
      turnstileSaveBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var payload = collectTurnstilePayload();
        apiCall('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'turnstile_config', value: payload })
        })
          .then(function () {
            setStatusBadge(turnstileBadge, payload.enabled, 'Active', 'Disabled');
            showSaveToast('Turnstile settings saved to D1!');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    if (turnstileVerifyBtn) {
      turnstileVerifyBtn.addEventListener('click', function (e) {
        e.preventDefault();
        refreshAllSettings().then(function (data) {
          var sec = (data && data.secrets) || {};
          if (sec.turnstileSecretConfigured && sec.turnstileSitekeyConfigured) {
            showSaveToast('Cloudflare Turnstile Worker Variables verified!');
          } else {
            showSaveToast('Turnstile Worker Variable/Secret is missing.', true);
          }
        });
      });
    }

    if (resendSaveBtn) {
      resendSaveBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var payload = collectEmailPayload();
        apiCall('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'email_config', value: payload })
        })
          .then(function () {
            setStatusBadge(resendBadge, payload.enabled, 'Connected', 'Disabled');
            showSaveToast('Resend email settings saved to D1!');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    function runResendTest(btnEl) {
      var to = resendTestEmail && resendTestEmail.value.trim() ? resendTestEmail.value.trim() : 'info@archsaga.com';
      var orig = btnEl.innerHTML;
      btnEl.disabled = true;
      btnEl.innerHTML = '<i class="fas fa-circle-notch fa-spin" style="margin-right:6px;"></i> Testing...';
      apiCall('/api/settings/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: to })
      })
        .then(function () {
          setStatusBadge(resendBadge, true, 'Connected', 'Disabled');
          showSaveToast('Test email sent via Resend to ' + to + '!');
        })
        .catch(function (err) { showSaveToast(err.message || 'Resend test failed.', true); })
        .finally(function () {
          btnEl.disabled = false;
          btnEl.innerHTML = orig;
        });
    }

    if (resendSendTestBtn) resendSendTestBtn.addEventListener('click', function (e) { e.preventDefault(); runResendTest(this); });
    if (resendTestConnBtn) resendTestConnBtn.addEventListener('click', function (e) { e.preventDefault(); runResendTest(this); });

    refreshAllSettings();
    return refreshAllSettings;
  }

  var reloadSettingsFn = initResendAndTurnstileAndHydrateAll();

  // =============================================
  // 7. GOOGLE AUTHENTICATOR (2FA) REAL D1 TOTP
  // =============================================
  var auth2faCard = document.getElementById('google2faCard');
  if (auth2faCard) {
    var auth2faToggle = document.getElementById('auth2faToggle');
    var auth2faBadge = document.getElementById('auth2faBadge');
    var secretDisplay = document.getElementById('authSecretKey');
    var qrPlaceholder = document.getElementById('authQrCode');
    var generateAuthBtn = document.getElementById('generateAuthSecret');
    var verifyCodeInput = document.getElementById('authVerifyCodeInput');
    var verifyAuthBtn = document.getElementById('authVerifyBtn');
    var save2faBtn = document.getElementById('authSaveBtn');
    var pendingTotpSecret = '';

    function renderQr(otpauthUrl) {
      if (!qrPlaceholder || !otpauthUrl) return;
      var qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(otpauthUrl);
      qrPlaceholder.innerHTML =
        '<img src="' + qrUrl + '" alt="2FA QR Code" style="width:180px;height:180px;border-radius:12px;border:1px solid #e5e5e5;background:#fff;padding:6px;" />' +
        '<p style="font-size:12px;color:#71717a;margin-top:8px;">Scan with Google Authenticator</p>';
    }

    apiCall('/api/auth/2fa', { method: 'GET' })
      .then(function (data) {
        if (auth2faToggle) {
          auth2faToggle.checked = Boolean(data.totpEnabled);
          syncToggleDependent(auth2faToggle, false);
        }
        setStatusBadge(auth2faBadge, Boolean(data.totpEnabled), 'Active', 'Inactive');
        if (data.hasSecret && secretDisplay) {
          secretDisplay.textContent = 'Secret configured in D1 (Generate new to rotate)';
        }
      })
      .catch(function () {});

    if (generateAuthBtn) {
      generateAuthBtn.addEventListener('click', function () {
        apiCall('/api/auth/2fa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'generate' })
        })
          .then(function (res) {
            pendingTotpSecret = res.secret || '';
            if (secretDisplay) {
              secretDisplay.textContent = pendingTotpSecret.replace(/(.{4})/g, '$1 ').trim();
            }
            renderQr(res.otpauthUrl);
            showSaveToast('Authenticator secret generated! Scan QR & verify.');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    if (verifyAuthBtn) {
      verifyAuthBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var code = verifyCodeInput ? verifyCodeInput.value.trim() : '';
        apiCall('/api/auth/2fa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify', secret: pendingTotpSecret, code: code })
        })
          .then(function () {
            showSaveToast('2FA code verified! Click "Save 2FA Settings" to activate.');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }

    if (save2faBtn) {
      save2faBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var enable = Boolean(auth2faToggle && auth2faToggle.checked);
        apiCall('/api/auth/2fa', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: enable, secret: pendingTotpSecret || undefined })
        })
          .then(function (res) {
            setStatusBadge(auth2faBadge, Boolean(res.totpEnabled), 'Active', 'Inactive');
            if (res.totpSecret && secretDisplay) {
              secretDisplay.textContent = res.totpSecret.replace(/(.{4})/g, '$1 ').trim();
            }
            if (res.otpauthUrl) renderQr(res.otpauthUrl);
            showSaveToast(res.totpEnabled ? 'Google Authenticator 2FA enabled!' : 'Google Authenticator 2FA disabled.');
          })
          .catch(function (err) { showSaveToast(err.message, true); });
      });
    }
  }

  // =============================================
  // 8. USER MANAGEMENT (#sectionUsers -> D1 admin_users)
  // =============================================
  var teamTbody = document.getElementById('teamUsersTbody');
  var createUserBtn = document.getElementById('createUserBtn');

  function loadTeamUsers() {
    if (!teamTbody) return;
    apiCall('/api/team', { method: 'GET' })
      .then(function (data) {
        var items = Array.isArray(data.items) ? data.items : [];
        var currentId = Number(data.currentAdminId || 0);
        if (!items.length) {
          teamTbody.innerHTML = '<tr><td colspan="6" class="text-secondary">No admin accounts found in D1.</td></tr>';
          return;
        }
        teamTbody.innerHTML = items.map(function (u) {
          var isSelf = Number(u.id) === currentId;
          var active = u.status === 'Active';
          return (
            '<tr data-user-id="' + u.id + '">' +
              '<td><strong>' + esc(u.name) + '</strong>' + (isSelf ? ' <span class="badge badge-muted">You</span>' : '') + '</td>' +
              '<td>' + esc(u.email) + '</td>' +
              '<td>' + esc(u.role) + (Number(u.totp_enabled) === 1 ? ' · 2FA' : '') + '</td>' +
              '<td><span class="status-badge ' + (active ? 'connected' : 'disconnected') + '"><span class="status-dot"></span> ' + esc(u.status) + '</span></td>' +
              '<td>' + esc(u.last_login || 'Never') + '</td>' +
              '<td>' +
                '<div style="display:flex;gap:6px;">' +
                  '<button type="button" class="btn-test btn-toolbar js-toggle-user" data-next-status="' + (active ? 'Inactive' : 'Active') + '" ' + (isSelf ? 'disabled' : '') + '>' + (active ? 'Disable' : 'Activate') + '</button>' +
                  '<button type="button" class="btn-danger btn-toolbar js-delete-user" ' + (isSelf ? 'disabled' : '') + '><i class="fas fa-trash"></i></button>' +
                '</div>' +
              '</td>' +
            '</tr>'
          );
        }).join('');
      })
      .catch(function () {});
  }

  if (teamTbody) {
    teamTbody.addEventListener('click', function (e) {
      var toggleBtn = e.target.closest('.js-toggle-user');
      var delBtn = e.target.closest('.js-delete-user');
      var row = e.target.closest('tr[data-user-id]');
      if (!row) return;
      var id = Number(row.getAttribute('data-user-id'));

      if (toggleBtn) {
        apiCall('/api/team', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id, status: toggleBtn.getAttribute('data-next-status') })
        })
          .then(function () { showSaveToast('Account status updated!'); loadTeamUsers(); })
          .catch(function (err) { showSaveToast(err.message, true); });
      } else if (delBtn) {
        apiCall('/api/team?id=' + encodeURIComponent(id), { method: 'DELETE' })
          .then(function () { showSaveToast('Account removed from D1.'); loadTeamUsers(); })
          .catch(function (err) { showSaveToast(err.message, true); });
      }
    });
    loadTeamUsers();
  }

  if (createUserBtn) {
    createUserBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('newUserName');
      var emailEl = document.getElementById('newUserEmail');
      var roleEl = document.getElementById('newUserRole');
      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var role = roleEl ? roleEl.value : 'manager';

      if (!name || !email) {
        showSaveToast('Full Name and Email Address are required.', true);
        return;
      }

      apiCall('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, email: email, role: role })
      })
        .then(function () {
          if (nameEl) nameEl.value = '';
          if (emailEl) emailEl.value = '';
          showSaveToast('Account created in Cloudflare D1!');
          loadTeamUsers();
        })
        .catch(function (err) { showSaveToast(err.message, true); });
    });
  }

  // =============================================
  // 9. BACKUP, EXPORT CSV, CACHE CLEAR & D1 STATS
  // =============================================
  var dbStatsTbody = document.getElementById('dbStatsTbody');
  var backupDownloadBtn = document.getElementById('backupDownloadBtn');
  var backupRestoreBtn = document.getElementById('backupRestoreBtn');
  var backupRestoreFile = document.getElementById('backupRestoreFile');
  var backupExportCsvBtn = document.getElementById('backupExportCsvBtn');
  var backupClearCacheBtn = document.getElementById('backupClearCacheBtn');

  function loadDbStats() {
    if (!dbStatsTbody) return;
    apiCall('/api/settings/db-stats', { method: 'GET' })
      .then(function (data) {
        var rows = Array.isArray(data.tables) ? data.tables : [];
        if (!rows.length) return;
        var checked = data.checkedAt ? new Date(data.checkedAt).toLocaleString() : 'Live';
        dbStatsTbody.innerHTML = rows.map(function (r) {
          return (
            '<tr>' +
              '<td><code>' + esc(r.table) + '</code></td>' +
              '<td><strong>' + Number(r.records || 0).toLocaleString() + '</strong></td>' +
              '<td>Cloudflare D1</td>' +
              '<td>' + esc(checked) + '</td>' +
            '</tr>'
          );
        }).join('');
      })
      .catch(function () {});
  }

  if (dbStatsTbody) loadDbStats();

  if (backupDownloadBtn) {
    backupDownloadBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = '/api/settings/export?format=json';
      showSaveToast('Downloading D1 settings backup...');
    });
  }

  if (backupExportCsvBtn) {
    backupExportCsvBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = '/api/settings/export?format=csv';
      showSaveToast('Exporting D1 providers CSV...');
    });
  }

  if (backupRestoreBtn && backupRestoreFile) {
    backupRestoreBtn.addEventListener('click', function (e) {
      e.preventDefault();
      backupRestoreFile.click();
    });
    backupRestoreFile.addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '{}'));
          var settingsObj = parsed.settings || parsed;
          var entries = Object.keys(settingsObj);
          if (!entries.length) throw new Error('Backup JSON contains no settings.');
          Promise.all(entries.map(function (k) {
            return apiCall('/api/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ key: k, value: settingsObj[k] })
            }).catch(function () { return null; });
          })).then(function () {
            showSaveToast('Backup settings restored to D1!');
            reloadSettingsFn();
            loadDbStats();
          });
        } catch (err) {
          showSaveToast(err.message || 'Invalid backup JSON file.', true);
        }
      };
      reader.readAsText(file);
    });
  }

  if (backupClearCacheBtn) {
    backupClearCacheBtn.addEventListener('click', function (e) {
      e.preventDefault();
      apiCall('/api/settings/cache/clear', { method: 'POST' })
        .then(function () { showSaveToast('Cloudflare KV cache cleared!'); })
        .catch(function (err) { showSaveToast(err.message, true); });
    });
  }
})();
