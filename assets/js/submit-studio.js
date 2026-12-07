/* ==========================================================================
   ArchSaga — Dedicated Submit Your Studio Page Controller (submit-studio.html)
   ========================================================================== */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var form = document.getElementById('submitStudioForm');
  if (!form) return;

  var successBox = document.getElementById('submitStudioSuccess');
  var alertBox = document.getElementById('studioFormAlert');
  var resetBtn = document.getElementById('resetSubmitStudioBtn');
  var roleInput = document.getElementById('studioRoleInput');
  var roleTabs = form.querySelectorAll('.studio-role-tab');
  var nameLabel = document.getElementById('studioNameLabel');
  var nameInput = document.getElementById('studioNameInput');
  var ownerLabel = document.getElementById('studioOwnerLabel');
  var ownerInput = document.getElementById('studioOwnerInput');
  var metaGrid = document.getElementById('studioMetaGrid');
  var specialtyWrap = document.getElementById('studioSpecialtyWrap');
  var specialtyLabel = document.getElementById('studioSpecialtyLabel');
  var specialtySelect = document.getElementById('studioSpecialtySelect');
  var licenseField = document.getElementById('studioLicenseField');
  var feeModeSelect = document.getElementById('studioFeeModeSelect');
  var feeRateLabel = document.getElementById('studioFeeRateLabel');
  var feeRow = form.querySelector('.studio-fee-row');
  var askPriceNote = document.getElementById('studioAskPriceNote');
  var feeCurrencyHint = document.getElementById('studioFeeCurrencyHint');
  var feeInput = document.getElementById('studioFeeInput');
  var servicesLabel = document.getElementById('studioServicesLabel');
  var servicePillsWrap = document.getElementById('studioServicePills');
  var countrySelect = document.getElementById('studioCountrySelect');
  var licenseLabel = document.getElementById('studioLicenseLabel');
  var licenseReqBadge = document.getElementById('studioLicenseReqBadge');
  var licenseInput = document.getElementById('studioLicenseInput');
  var licenseHint = document.getElementById('studioLicenseHint');
  var turnstileSection = document.getElementById('studioTurnstileSection');
  var turnstileWrap = document.getElementById('studioTurnstileWrap');
  var submitBtn = document.getElementById('submitStudioBtn');
  var dpdpCheckbox = document.getElementById('dpdpConsentCheckbox');
  var emailInput = document.getElementById('studioEmailInput');
  var sendOtpBtn = document.getElementById('studioSendOtpBtn');
  var otpRow = document.getElementById('studioOtpRow');
  var otpInput = document.getElementById('studioOtpInput');
  var verifyOtpBtn = document.getElementById('studioVerifyOtpBtn');
  var otpStatus = document.getElementById('studioOtpStatus');
  var emailVerifiedBadge = document.getElementById('studioEmailVerifiedBadge');
  var successRef = document.getElementById('studioSuccessRef');
  var successVersion = document.getElementById('studioSuccessVersion');

  var logoFileInput = document.getElementById('studioLogoFile');
  var logoBrowseBtn = document.getElementById('studioLogoBrowseBtn');
  var logoClearBtn = document.getElementById('studioLogoClearBtn');
  var logoPreviewImg = document.getElementById('studioLogoPreviewImg');
  var logoPlaceholder = document.getElementById('studioLogoPlaceholder');
  var logoStatus = document.getElementById('studioLogoStatus');

  var countryRulesMap = {};
  var turnstileConfig = { enabled: false, sitekey: '', theme: 'light' };
  var turnstileWidgetId = null;
  var turnstileToken = '';
  var verifiedEmail = '';
  var emailVerificationToken = '';
  var otpCooldownTimer = null;
  var uploadedLogoKey = '';
  var logoUploadInFlight = false;
  var logoPreviewObjectUrl = '';

  var ROLE_CONFIGS = {
    Architect: {
      nameLabel: 'Studio / Firm Name',
      namePlaceholder: 'e.g. Atelier Horizon Architects',
      ownerLabel: 'Principal Architect / Contact Name',
      ownerPlaceholder: 'e.g. Ar. Vikramaditya Rao',
      specialtyLabel: '',
      specialties: [],
      servicesLabel: 'Services Offered',
      services: [
        { label: 'Architectural Design', checked: true },
        { label: 'Interior Architecture', checked: true },
        { label: 'Urban Planning', checked: false },
        { label: 'Turnkey Execution', checked: false },
        { label: 'Landscape Design', checked: false },
        { label: '3D BIM Modeling', checked: false }
      ]
    },
    Interior: {
      nameLabel: 'Studio / Firm Name',
      namePlaceholder: 'e.g. Atelier Lumina Interiors',
      ownerLabel: 'Principal Designer',
      ownerPlaceholder: 'e.g. Ananya Verma',
      specialtyLabel: 'Specialty',
      specialties: ['Residential', 'Commercial', 'Hospitality', 'Turnkey'],
      credLabel: 'IIID / Practice Reg. ID',
      credPlaceholder: 'IIID-GJ-XXXX / Gov. Tax ID',
      credHint: 'Optional — enter IIID membership or business registration ID if available.',
      servicesLabel: 'Services Offered',
      services: [
        { label: 'Space Planning', checked: true },
        { label: '3D Visualization', checked: true },
        { label: 'Turnkey Execution', checked: false },
        { label: 'Custom Furniture', checked: false }
      ]
    },
    Supplier: {
      nameLabel: 'Supplier / Brand Name',
      namePlaceholder: 'e.g. Monarch Stone & Tiles',
      ownerLabel: 'Primary Contact Person',
      ownerPlaceholder: 'e.g. Rajesh Agarwal',
      specialtyLabel: 'Material Category',
      specialties: ['Furniture Store', 'Stone & Marble', 'Lighting', 'Timber & Veneer', 'Glass & Facade', 'Sanitaryware'],
      credLabel: 'Gov. Tax ID (GST / VAT / EIN)',
      credPlaceholder: 'GSTIN / VAT / TRN / EIN (Optional)',
      credHint: 'Optional — global tax or trade registration identifier.',
      servicesLabel: 'Supply Scope',
      services: [
        { label: 'Bulk B2B Supply', checked: true },
        { label: 'Architect Spec Samples', checked: true },
        { label: 'Pan-Country Delivery', checked: false },
        { label: 'Custom Fabrication', checked: false }
      ]
    }
  };

  function showFormAlert(message) {
    if (!alertBox) return;
    if (!message) {
      alertBox.textContent = '';
      alertBox.className = 'studio-form-alert is-hidden';
      return;
    }
    alertBox.textContent = message;
    alertBox.className = 'studio-form-alert is-error';
  }

  function setOtpStatus(msg, tone) {
    if (!otpStatus) return;
    if (!msg) {
      otpStatus.textContent = '';
      otpStatus.className = 'studio-otp-status is-hidden';
      return;
    }
    otpStatus.textContent = msg;
    otpStatus.className = 'studio-otp-status' + (tone ? (' is-' + tone) : '');
  }

  function clearEmailVerificationState() {
    verifiedEmail = '';
    emailVerificationToken = '';
    if (emailVerifiedBadge) emailVerifiedBadge.classList.add('is-hidden');
  }

  function startOtpCooldown(seconds) {
    if (!sendOtpBtn) return;
    if (otpCooldownTimer) clearInterval(otpCooldownTimer);
    var remaining = Number(seconds || 60);
    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = 'Resend (' + remaining + 's)';
    otpCooldownTimer = setInterval(function () {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(otpCooldownTimer);
        otpCooldownTimer = null;
        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = emailVerificationToken ? 'Verified' : 'Resend OTP';
        return;
      }
      sendOtpBtn.textContent = 'Resend (' + remaining + 's)';
    }, 1000);
  }

  function cleanCurrencySymbol(rawSym, countryName) {
    var unit = String(rawSym || '').replace(/\s*\/\s*sq\.?ft\b/gi, '').trim();
    if (unit) return unit;
    return countryName === 'India' ? '₹' : countryName === 'UAE' ? 'AED' : countryName === 'UK' ? '£' : '$';
  }

  function formatStudioFeeDisplay(rawFee, countryName) {
    var s = String(rawFee || '').trim();
    if (!s) return 'Ask for Price';
    if (/^\d+(\.\d+)?$/.test(s)) {
      var rule = countryRulesMap[String(countryName || '').toLowerCase()] || null;
      var symbol = cleanCurrencySymbol(rule && rule.currency_symbol, countryName);
      var sep = /^[A-Za-z]+$/.test(symbol) ? ' ' : '';
      return symbol + sep + s + ' / sq.ft';
    }
    return s;
  }

  function getActiveRole() {
    return (roleInput && ROLE_CONFIGS[roleInput.value]) ? roleInput.value : 'Architect';
  }

  function applyFeeModeState() {
    var isAsk = feeModeSelect && feeModeSelect.value === 'ask';
    if (feeRow) feeRow.classList.toggle('is-ask-only', isAsk);
    if (feeRateLabel) feeRateLabel.textContent = isAsk ? 'Quote Display' : 'Rate per Sq.ft';
    if (feeInput) {
      feeInput.classList.toggle('is-hidden', isAsk);
      feeInput.disabled = isAsk;
      if (isAsk) feeInput.value = '';
    }
    if (askPriceNote) {
      askPriceNote.classList.toggle('is-hidden', !isAsk);
    }
  }

  function applyCountryRule(countryName) {
    var role = getActiveRole();
    var rule = countryRulesMap[String(countryName || '').toLowerCase()] || null;
    var rawCurrencySymbol = (rule && rule.currency_symbol) ? rule.currency_symbol : '';
    var currencySymbol = rawCurrencySymbol ? cleanCurrencySymbol(rawCurrencySymbol, countryName) : '';
    var currencyCode = (rule && rule.currency_code) ? rule.currency_code : '';

    if (role === 'Architect') {
      var title = (rule && rule.license_title) ? rule.license_title : 'Statutory License No. (COA / AIA / RIBA)';
      var example = (rule && rule.example_code) ? rule.example_code : 'COA/2020/XXXXX';
      if (licenseLabel) licenseLabel.textContent = title;
      if (licenseInput) {
        licenseInput.required = false;
        licenseInput.placeholder = example;
      }
      if (licenseHint) {
        licenseHint.textContent = 'Optional — enter ' + (rule ? rule.country_name : countryName) + ' license number if available.';
      }
    } else {
      var cfg = ROLE_CONFIGS[role];
      if (licenseLabel) licenseLabel.textContent = cfg.credLabel;
      if (licenseInput) {
        licenseInput.required = false;
        licenseInput.placeholder = cfg.credPlaceholder;
      }
      if (licenseHint) licenseHint.textContent = cfg.credHint;
    }

    if (licenseReqBadge) {
      licenseReqBadge.textContent = 'Optional';
      licenseReqBadge.classList.add('is-optional');
    }
    if (feeCurrencyHint) {
      feeCurrencyHint.textContent = (currencyCode || currencySymbol)
        ? '(' + [currencyCode, currencySymbol].filter(Boolean).join(' ') + ')'
        : '';
    }
    if (feeInput) {
      feeInput.placeholder = '150';
    }
  }

  function applyRoleConfig(roleName) {
    var role = ROLE_CONFIGS[roleName] ? roleName : 'Architect';
    var cfg = ROLE_CONFIGS[role];
    if (roleInput) roleInput.value = role;

    Array.prototype.forEach.call(roleTabs, function (tab) {
      var active = tab.getAttribute('data-role') === role;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (nameLabel) nameLabel.textContent = cfg.nameLabel;
    if (nameInput) nameInput.placeholder = cfg.namePlaceholder;
    if (ownerLabel) ownerLabel.textContent = cfg.ownerLabel;
    if (ownerInput) ownerInput.placeholder = cfg.ownerPlaceholder;

    var hasSpecialty = cfg.specialties.length > 0;
    if (metaGrid) {
      metaGrid.classList.remove('studio-form-grid-3');
      metaGrid.classList.add('studio-form-grid-2');
    }
    if (specialtyWrap) specialtyWrap.classList.toggle('is-hidden', !hasSpecialty);
    if (licenseField) licenseField.classList.toggle('is-span-2', !hasSpecialty);
    if (specialtyLabel && cfg.specialtyLabel) specialtyLabel.textContent = cfg.specialtyLabel;
    if (specialtySelect) {
      specialtySelect.innerHTML = '';
      cfg.specialties.forEach(function (sp) {
        var opt = document.createElement('option');
        opt.value = sp;
        opt.textContent = sp;
        specialtySelect.appendChild(opt);
      });
    }

    if (servicesLabel) servicesLabel.textContent = cfg.servicesLabel;
    if (servicePillsWrap) {
      servicePillsWrap.innerHTML = cfg.services.map(function (svc) {
        return '<label class="service-pill-option"><input type="checkbox" name="services" value="' +
          escapeHtml(svc.label) + '"' + (svc.checked ? ' checked' : '') + ' /><span>' +
          escapeHtml(svc.label) + '</span></label>';
      }).join('');
    }

    applyCountryRule(countrySelect ? countrySelect.value : 'India');
  }

  function resetLogoUpload() {
    uploadedLogoKey = '';
    logoUploadInFlight = false;
    if (logoPreviewObjectUrl) {
      try { URL.revokeObjectURL(logoPreviewObjectUrl); } catch (_) {}
      logoPreviewObjectUrl = '';
    }
    if (logoFileInput) logoFileInput.value = '';
    if (logoPreviewImg) {
      logoPreviewImg.removeAttribute('src');
      logoPreviewImg.classList.add('is-hidden');
    }
    if (logoPlaceholder) logoPlaceholder.classList.remove('is-hidden');
    if (logoClearBtn) logoClearBtn.classList.add('is-hidden');
    if (logoStatus) {
      logoStatus.textContent = 'Required • Horizontal/rectangle logo (600 × 300 px max, auto-optimized to WebP)';
      logoStatus.className = 'studio-upload-status';
    }
  }

  function optimizeLogoToWebp(file) {
    return new Promise(function (resolve, reject) {
      if (!file || ['image/png', 'image/jpeg', 'image/webp'].indexOf(file.type) === -1) {
        reject(new Error('Only PNG, JPG, or WEBP logos are supported.'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('Source image exceeds 10 MB limit.'));
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var srcW = img.naturalWidth || img.width || 600;
          var srcH = img.naturalHeight || img.height || 300;
          var maxW = 600;
          var maxH = 300;
          var scale = Math.min(1, maxW / srcW, maxH / srcH);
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
              var outType = blob.type === 'image/webp' ? 'image/webp' : 'image/png';
              resolve({ blob: blob, contentType: outType, width: outW, height: outH });
              return;
            }
            canvas.toBlob(function (fallbackBlob) {
              if (!fallbackBlob || fallbackBlob.size > 2 * 1024 * 1024) {
                reject(new Error('Optimized logo still exceeds 2 MB limit.'));
                return;
              }
              resolve({ blob: fallbackBlob, contentType: fallbackBlob.type || 'image/png', width: outW, height: outH });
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

  function renderTurnstileWidget(attempt) {
    if (!turnstileConfig.enabled || !turnstileConfig.sitekey || !turnstileSection || !turnstileWrap) return;
    turnstileSection.classList.remove('is-hidden');

    if (window.turnstile && typeof window.turnstile.render === 'function') {
      if (turnstileWidgetId !== null) {
        try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
        return;
      }
      turnstileWrap.innerHTML = '';
      turnstileWidgetId = window.turnstile.render(turnstileWrap, {
        sitekey: turnstileConfig.sitekey,
        theme: turnstileConfig.theme || 'light',
        action: 'studio_submit',
        callback: function (token) {
          turnstileToken = token || '';
          showFormAlert('');
        },
        'expired-callback': function () {
          turnstileToken = '';
        },
        'error-callback': function () {
          turnstileToken = '';
        }
      });
      return;
    }

    if ((attempt || 0) < 30) {
      setTimeout(function () {
        renderTurnstileWidget((attempt || 0) + 1);
      }, 200);
    }
  }

  function loadRulesAndSecurity() {
    fetch('/api/public/country-rules')
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data) return;
        var countries = Array.isArray(data.countries) ? data.countries : [];
        if (countries.length && countrySelect) {
          var currentVal = countrySelect.value || 'India';
          countrySelect.innerHTML = '';
          countries.forEach(function (c) {
            countryRulesMap[String(c.country_name || '').toLowerCase()] = c;
            var opt = document.createElement('option');
            opt.value = c.country_name;
            var currSym = cleanCurrencySymbol(c.currency_symbol, c.country_name);
            var currLabel = [c.currency_code, currSym].filter(Boolean).join(' ');
            opt.textContent = currLabel ? (c.country_name + ' (' + currLabel + ')') : c.country_name;
            countrySelect.appendChild(opt);
          });
          if (countryRulesMap[currentVal.toLowerCase()]) {
            countrySelect.value = countryRulesMap[currentVal.toLowerCase()].country_name;
          } else if (countryRulesMap['india']) {
            countrySelect.value = 'India';
          }
          applyCountryRule(countrySelect.value);
        }

        if (data.turnstile && data.turnstile.enabled && data.turnstile.sitekey) {
          turnstileConfig = data.turnstile;
          renderTurnstileWidget(0);
        }
      })
      .catch(function () {});
  }

  if (logoBrowseBtn && logoFileInput) {
    logoBrowseBtn.addEventListener('click', function () {
      logoFileInput.click();
    });
    logoFileInput.addEventListener('change', function () {
      var file = logoFileInput.files && logoFileInput.files[0];
      if (!file) return;
      if (['image/png', 'image/jpeg', 'image/webp'].indexOf(file.type) === -1) {
        if (logoStatus) {
          logoStatus.textContent = 'Only PNG, JPG, or WEBP logos are supported.';
          logoStatus.className = 'studio-upload-status is-error';
        }
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        if (logoStatus) {
          logoStatus.textContent = 'Source image exceeds 10 MB limit.';
          logoStatus.className = 'studio-upload-status is-error';
        }
        return;
      }

      if (logoPreviewObjectUrl) {
        try { URL.revokeObjectURL(logoPreviewObjectUrl); } catch (_) {}
      }
      logoPreviewObjectUrl = URL.createObjectURL(file);
      if (logoPreviewImg) {
        logoPreviewImg.src = logoPreviewObjectUrl;
        logoPreviewImg.classList.remove('is-hidden');
      }
      if (logoPlaceholder) logoPlaceholder.classList.add('is-hidden');
      if (logoClearBtn) logoClearBtn.classList.remove('is-hidden');

      logoUploadInFlight = true;
      if (logoStatus) {
        logoStatus.textContent = 'Optimizing to WebP & uploading...';
        logoStatus.className = 'studio-upload-status is-uploading';
      }

      var optInfo = null;
      optimizeLogoToWebp(file)
        .then(function (opt) {
          optInfo = opt;
          return fetch('/api/public/upload-logo', {
            method: 'POST',
            headers: { 'Content-Type': opt.contentType },
            body: opt.blob
          });
        })
        .then(function (res) {
          return res.json().then(function (d) { return { ok: res.ok, d: d }; });
        })
        .then(function (r) {
          if (!r.ok || !r.d || !r.d.key) {
            throw new Error((r.d && r.d.error) || 'Logo upload failed.');
          }
          uploadedLogoKey = r.d.key;
          var kb = optInfo ? Math.max(1, Math.round(optInfo.blob.size / 1024)) : '';
          var fmt = optInfo && optInfo.contentType === 'image/webp' ? 'WebP' : 'PNG';
          if (logoStatus) {
            logoStatus.textContent = optInfo
              ? ('Uploaded (' + optInfo.width + '×' + optInfo.height + ' · ' + kb + ' KB ' + fmt + ')')
              : ('Uploaded: ' + file.name);
            logoStatus.className = 'studio-upload-status is-uploaded';
          }
        })
        .catch(function (err) {
          uploadedLogoKey = '';
          if (logoStatus) {
            logoStatus.textContent = err && err.message ? err.message : 'Logo upload failed.';
            logoStatus.className = 'studio-upload-status is-error';
          }
        })
        .finally(function () {
          logoUploadInFlight = false;
        });
    });
  }

  if (logoClearBtn) {
    logoClearBtn.addEventListener('click', resetLogoUpload);
  }

  if (countrySelect) {
    countrySelect.addEventListener('change', function () {
      applyCountryRule(countrySelect.value);
    });
  }

  Array.prototype.forEach.call(roleTabs, function (tab) {
    tab.addEventListener('click', function () {
      applyRoleConfig(tab.getAttribute('data-role') || 'Architect');
    });
  });

  if (feeModeSelect) {
    feeModeSelect.addEventListener('change', applyFeeModeState);
    applyFeeModeState();
  }

  if (emailInput) {
    emailInput.addEventListener('input', function () {
      var current = emailInput.value.trim().toLowerCase();
      if (verifiedEmail && current !== verifiedEmail) {
        clearEmailVerificationState();
        if (sendOtpBtn && !otpCooldownTimer) sendOtpBtn.textContent = 'Send OTP';
        setOtpStatus('Email changed — please verify the new email via OTP.', '');
      }
    });
  }

  if (sendOtpBtn) {
    sendOtpBtn.addEventListener('click', function () {
      showFormAlert('');
      var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setOtpStatus('Enter a valid Contact Email first.', 'error');
        if (emailInput) emailInput.focus();
        return;
      }

      clearEmailVerificationState();
      sendOtpBtn.disabled = true;
      sendOtpBtn.textContent = 'Sending...';
      setOtpStatus('Sending 6-digit verification code...', '');

      fetch('/api/public/send-studio-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailVal })
      })
        .then(function (res) {
          return res.json().then(function (payload) { return { ok: res.ok, payload: payload }; });
        })
        .then(function (result) {
          if (!result.ok || !result.payload || !result.payload.ok) {
            throw new Error((result.payload && result.payload.error) || 'Failed to send OTP.');
          }
          if (otpRow) otpRow.classList.remove('is-hidden');
          if (otpInput) {
            otpInput.value = result.payload.devOtp ? result.payload.devOtp : '';
            otpInput.focus();
          }
          var infoMsg = 'OTP sent to ' + (result.payload.maskedEmail || emailVal) + '. Valid for 10 minutes.';
          if (result.payload.devOtp) {
            infoMsg += ' (Local OTP: ' + result.payload.devOtp + ')';
          }
          setOtpStatus(infoMsg, '');
          startOtpCooldown(60);
        })
        .catch(function (err) {
          sendOtpBtn.disabled = false;
          sendOtpBtn.textContent = 'Send OTP';
          setOtpStatus(err && err.message ? err.message : 'Unable to send OTP.', 'error');
        });
    });
  }

  if (verifyOtpBtn) {
    verifyOtpBtn.addEventListener('click', function () {
      showFormAlert('');
      var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();
      var otpVal = (otpInput ? otpInput.value : '').trim();
      if (!/^\d{6}$/.test(otpVal)) {
        setOtpStatus('Enter the 6-digit OTP code from your email.', 'error');
        if (otpInput) otpInput.focus();
        return;
      }

      verifyOtpBtn.disabled = true;
      verifyOtpBtn.textContent = 'Verifying...';

      fetch('/api/public/verify-studio-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailVal, otp: otpVal })
      })
        .then(function (res) {
          return res.json().then(function (payload) { return { ok: res.ok, payload: payload }; });
        })
        .then(function (result) {
          if (!result.ok || !result.payload || !result.payload.emailVerificationToken) {
            throw new Error((result.payload && result.payload.error) || 'OTP verification failed.');
          }
          verifiedEmail = result.payload.email || emailVal;
          emailVerificationToken = result.payload.emailVerificationToken;
          if (otpCooldownTimer) {
            clearInterval(otpCooldownTimer);
            otpCooldownTimer = null;
          }
          if (sendOtpBtn) {
            sendOtpBtn.disabled = true;
            sendOtpBtn.textContent = 'Verified';
          }
          if (otpRow) otpRow.classList.add('is-hidden');
          if (emailVerifiedBadge) emailVerifiedBadge.classList.remove('is-hidden');
          setOtpStatus('Email verified! Complete the remaining details and submit.', 'success');
        })
        .catch(function (err) {
          setOtpStatus(err && err.message ? err.message : 'Invalid OTP code.', 'error');
        })
        .finally(function () {
          verifyOtpBtn.disabled = false;
          verifyOtpBtn.textContent = 'Verify OTP';
        });
    });
  }

  function resetAllFormState() {
    form.reset();
    if (dpdpCheckbox) dpdpCheckbox.checked = false;
    turnstileToken = '';
    clearEmailVerificationState();
    resetLogoUpload();
    if (otpCooldownTimer) {
      clearInterval(otpCooldownTimer);
      otpCooldownTimer = null;
    }
    if (sendOtpBtn) {
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = 'Send OTP';
    }
    if (otpInput) otpInput.value = '';
    if (otpRow) otpRow.classList.add('is-hidden');
    setOtpStatus('', '');
    showFormAlert('');
    form.classList.remove('is-hidden');
    if (successBox) successBox.classList.add('is-hidden');
    if (feeModeSelect) feeModeSelect.value = 'open';
    applyFeeModeState();
    applyRoleConfig('Architect');
    if (turnstileWidgetId !== null && window.turnstile) {
      try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetAllFormState);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showFormAlert('');

    if (logoUploadInFlight) {
      showFormAlert('Please wait for your Studio Logo upload to finish before submitting.');
      return;
    }
    if (!uploadedLogoKey) {
      showFormAlert('Please upload your Studio / Brand Logo before submitting.');
      if (logoBrowseBtn) logoBrowseBtn.focus();
      return;
    }

    var roleVal = getActiveRole();
    var nameVal = ((nameInput || {}).value || '').trim();
    var ownerVal = ((ownerInput || {}).value || '').trim();
    var specialtyVal = (specialtySelect && !specialtyWrap.classList.contains('is-hidden'))
      ? specialtySelect.value
      : '';
    var feeModeVal = (feeModeSelect && feeModeSelect.value === 'ask') ? 'ask' : 'open';
    var rawFeeVal = feeModeVal === 'ask' ? '' : ((feeInput || {}).value || '').trim();
    var licenseVal = (licenseInput ? licenseInput.value : '').trim();
    var countryVal = (countrySelect ? countrySelect.value : 'India').trim();
    var stateVal = ((document.getElementById('studioStateInput') || {}).value || '').trim();
    var cityVal = ((document.getElementById('studioCityInput') || {}).value || '').trim();
    var websiteVal = ((document.getElementById('studioWebsiteInput') || {}).value || '').trim();
    var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();

    if (!nameVal || !countryVal || !cityVal) {
      showFormAlert((nameLabel ? nameLabel.textContent : 'Studio / Firm Name') + ', Country, and City are required.');
      return;
    }
    if (websiteVal && !/^https?:\/\//i.test(websiteVal)) {
      showFormAlert('Official Website URL must start with https:// or http://.');
      return;
    }
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showFormAlert('Please enter a valid Contact Email address.');
      return;
    }
    if (!emailVerificationToken || verifiedEmail !== emailVal) {
      showFormAlert('Please click Send OTP and verify your Contact Email before submitting.');
      return;
    }
    if (turnstileConfig.enabled && !turnstileToken) {
      showFormAlert('Please complete the human verification check.');
      return;
    }
    if (!dpdpCheckbox || !dpdpCheckbox.checked) {
      showFormAlert('Please check the DPDP Act 2023 consent box before submitting.');
      return;
    }

    var selectedServices = Array.prototype.slice.call(
      form.querySelectorAll('input[name="services"]:checked')
    ).map(function (cb) { return cb.value; });

    var feeDisplayVal = feeModeVal === 'ask'
      ? 'Ask for Price'
      : (rawFeeVal ? formatStudioFeeDisplay(rawFeeVal, countryVal) : 'Ask for Price');

    var originalText = submitBtn ? submitBtn.textContent : 'Submit Studio for Review';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    fetch('/api/public/submit-studio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: roleVal,
        name: nameVal,
        owner_name: ownerVal,
        specialty: specialtyVal,
        email: emailVal,
        emailVerificationToken: emailVerificationToken,
        website: websiteVal,
        fee_mode: feeModeVal,
        fee_display: feeDisplayVal,
        license_number: licenseVal,
        country: countryVal,
        state: stateVal,
        city: cityVal,
        services: selectedServices,
        logo_r2_key: uploadedLogoKey,
        dpdpConsent: true,
        turnstileToken: turnstileToken
      })
    })
      .then(function (res) {
        return res.json().then(function (payload) { return { ok: res.ok, payload: payload }; });
      })
      .then(function (result) {
        if (!result.ok || !result.payload || !result.payload.ok) {
          throw new Error((result.payload && result.payload.error) || 'Submission failed. Please check your details.');
        }
        if (successRef) successRef.textContent = result.payload.referenceId || 'SUB-PENDING';
        if (successVersion) successVersion.textContent = result.payload.dpdpConsentVersion || '2026-v1';
        form.classList.add('is-hidden');
        if (successBox) successBox.classList.remove('is-hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (turnstileWidgetId !== null && window.turnstile) {
          try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
        }
        turnstileToken = '';
      })
      .catch(function (err) {
        showFormAlert(err && err.message ? err.message : 'Unable to submit right now. Please try again.');
        if (turnstileWidgetId !== null && window.turnstile) {
          try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
        }
        turnstileToken = '';
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      });
  });

  // Boot: honour optional ?role=architect|interior|supplier query param + load country rules & Turnstile
  try {
    var params = new URLSearchParams(window.location.search);
    var qRole = String(params.get('role') || '').toLowerCase();
    var initialRole = qRole === 'interior' ? 'Interior' : (qRole === 'supplier' ? 'Supplier' : 'Architect');
    applyRoleConfig(initialRole);
  } catch (_) {
    applyRoleConfig('Architect');
  }
  loadRulesAndSecurity();
})();
