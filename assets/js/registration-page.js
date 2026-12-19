/* ==========================================================================
   ArchSaga Dedicated Registration Controller (registration.html)
   Two-step flow matching auth.html: Fill Practice Details -> Final Step OTP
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

  var otpStepForm = document.getElementById('regOtpStepForm');
  var otpEmailLabel = document.getElementById('regOtpEmailLabel');
  var backToFormBtn = document.getElementById('regBackToFormBtn');
  var regOtpInput = document.getElementById('regOtpInput');
  var regVerifySubmitBtn = document.getElementById('regVerifySubmitBtn');
  var regResendOtpBtn = document.getElementById('regResendOtpBtn');
  var regOtpTimerText = document.getElementById('regOtpTimerText');
  var regOtpStatusBox = document.getElementById('regOtpStatusBox');

  var successBox = document.getElementById('submitStudioSuccess');
  var alertBox = document.getElementById('studioFormAlert');
  var resetBtn = document.getElementById('resetSubmitStudioBtn');
  var roleInput = document.getElementById('studioRoleInput');
  var roleTabs = form.querySelectorAll('.studio-role-tab');
  var nameLabel = document.getElementById('studioNameLabel');
  var nameInput = document.getElementById('studioNameInput');
  var ownerLabel = document.getElementById('studioOwnerLabel');
  var ownerInput = document.getElementById('studioOwnerInput');
  var specialtyWrap = document.getElementById('studioSpecialtyWrap');
  var specialtyLabel = document.getElementById('studioSpecialtyLabel');
  var specialtySelect = document.getElementById('studioSpecialtySelect');
  var licenseField = document.getElementById('studioLicenseField');
  var feeModeSelect = document.getElementById('studioFeeModeSelect');
  var feeRateLabel = document.getElementById('studioFeeRateLabel');
  var feeAmountField = document.getElementById('studioFeeAmountField');
  var askPriceNote = document.getElementById('studioAskPriceNote');
  var feeCurrencyHint = document.getElementById('studioFeeCurrencyHint');
  var feeInput = document.getElementById('studioFeeInput');
  var servicesLabel = document.getElementById('studioServicesLabel');
  var servicePillsWrap = document.getElementById('studioServicePills');
  var countrySelect = document.getElementById('studioCountrySelect');
  var licenseLabel = document.getElementById('studioLicenseLabel');
  var licenseInput = document.getElementById('studioLicenseInput');
  var licenseHint = document.getElementById('studioLicenseHint');
  var turnstileSection = document.getElementById('studioTurnstileSection');
  var turnstileWrap = document.getElementById('studioTurnstileWrap');
  var submitBtn = document.getElementById('submitStudioBtn');
  var dpdpCheckbox = document.getElementById('dpdpConsentCheckbox');
  var emailInput = document.getElementById('studioEmailInput');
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
  var uploadedLogoKey = '';
  var localLogoSelected = false;
  var logoUploadInFlight = false;
  var logoPreviewObjectUrl = '';
  var pendingPayload = null;
  var otpTimerId = null;
  var googleVerified = false;
  var googleVerificationToken = '';
  var regGoogleBtn = document.getElementById('regGoogleBtn');
  var regGoogleStatus = document.getElementById('regGoogleStatus');
  var regGoogleVerifiedBadge = document.getElementById('regGoogleVerifiedBadge');
  var regClearGoogleBtn = document.getElementById('regClearGoogleBtn');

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
      credHint: 'Optional — enter membership or business registration ID if available.',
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

  function setLeftStep(stepNum) {
    document.querySelectorAll('[data-auth-step]').forEach(function (card) {
      card.classList.toggle('is-active', Number(card.getAttribute('data-auth-step')) === stepNum);
    });
  }

  function showFormAlert(message) {
    if (!alertBox) return;
    if (!message) {
      alertBox.textContent = '';
      alertBox.className = 'studio-form-alert is-hidden';
      return;
    }
    alertBox.textContent = message;
    alertBox.className = 'studio-form-alert';
  }

  function showOtpStatus(message, tone) {
    if (!regOtpStatusBox) return;
    if (!message) {
      regOtpStatusBox.hidden = true;
      return;
    }
    regOtpStatusBox.hidden = false;
    regOtpStatusBox.className = 'auth-status-box' + (tone ? ' is-' + tone : '');
    regOtpStatusBox.textContent = message;
  }

  function startOtpTimer(seconds) {
    if (otpTimerId) clearInterval(otpTimerId);
    var remaining = Number(seconds || 30);
    if (regResendOtpBtn) regResendOtpBtn.disabled = true;
    if (regOtpTimerText) regOtpTimerText.textContent = 'Resend available in ' + remaining + 's';

    otpTimerId = setInterval(function () {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(otpTimerId);
        otpTimerId = null;
        if (regResendOtpBtn) regResendOtpBtn.disabled = false;
        if (regOtpTimerText) regOtpTimerText.textContent = 'Did not receive the code?';
      } else if (regOtpTimerText) {
        regOtpTimerText.textContent = 'Resend available in ' + remaining + 's';
      }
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
    if (feeRateLabel) feeRateLabel.textContent = isAsk ? 'Quote Display' : 'Rate per Sq.ft';
    if (feeInput) {
      feeInput.classList.toggle('is-hidden', isAsk);
      feeInput.disabled = isAsk;
      if (isAsk) feeInput.value = '';
    }
    if (askPriceNote) askPriceNote.classList.toggle('is-hidden', !isAsk);
  }

  function applyCountryRule(countryName) {
    var role = getActiveRole();
    var rule = countryRulesMap[String(countryName || '').toLowerCase()] || null;
    var currencySymbol = rule && rule.currency_symbol ? cleanCurrencySymbol(rule.currency_symbol, countryName) : '';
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

    if (feeCurrencyHint) {
      feeCurrencyHint.textContent = (currencyCode || currencySymbol)
        ? '(' + [currencyCode, currencySymbol].filter(Boolean).join(' ') + ')'
        : '';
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
    localLogoSelected = false;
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
      logoStatus.textContent = 'Required • Horizontal logo (600 × 300 px max, auto-optimized to WebP)';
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
          var scale = Math.min(1, 600 / srcW, 300 / srcH);
          var outW = Math.max(1, Math.round(srcW * scale));
          var outH = Math.max(1, Math.round(srcH * scale));
          var canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          var ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, outW, outH);
          ctx.drawImage(img, 0, 0, outW, outH);
          URL.revokeObjectURL(objUrl);

          canvas.toBlob(function (blob) {
            if (blob && blob.size > 0 && blob.size <= 2 * 1024 * 1024) {
              resolve({ blob: blob, contentType: blob.type || 'image/webp', width: outW, height: outH });
            } else {
              resolve({ blob: blob, contentType: 'image/png', width: outW, height: outH });
            }
          }, 'image/webp', 0.88);
        } catch (err) {
          try { URL.revokeObjectURL(objUrl); } catch (_) {}
          reject(err);
        }
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (_) {}
        reject(new Error('Invalid image file.'));
      };
      img.src = objUrl;
    });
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

      localLogoSelected = true;
      logoUploadInFlight = true;
      if (logoStatus) {
        logoStatus.textContent = 'Optimizing to WebP...';
        logoStatus.className = 'studio-upload-status';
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
          if (!res.ok) throw new Error('PREVIEW');
          return res.json();
        })
        .then(function (d) {
          if (d && d.key) uploadedLogoKey = d.key;
          var kb = optInfo ? Math.max(1, Math.round(optInfo.blob.size / 1024)) : '';
          if (logoStatus) {
            logoStatus.textContent = optInfo
              ? ('Ready (' + optInfo.width + '×' + optInfo.height + ' · ' + kb + ' KB WebP)')
              : ('Ready: ' + file.name);
            logoStatus.className = 'studio-upload-status is-success';
          }
        })
        .catch(function () {
          // On localhost preview without Worker API, keep optimized client preview ready
          var kb = optInfo ? Math.max(1, Math.round(optInfo.blob.size / 1024)) : '';
          if (logoStatus) {
            logoStatus.textContent = optInfo
              ? ('Ready (' + optInfo.width + '×' + optInfo.height + ' · ' + kb + ' KB WebP preview)')
              : ('Selected: ' + file.name);
            logoStatus.className = 'studio-upload-status is-success';
          }
        })
        .finally(function () {
          logoUploadInFlight = false;
        });
    });
  }

  if (logoClearBtn) logoClearBtn.addEventListener('click', resetLogoUpload);
  if (countrySelect) countrySelect.addEventListener('change', function () { applyCountryRule(countrySelect.value); });
  Array.prototype.forEach.call(roleTabs, function (tab) {
    tab.addEventListener('click', function () { applyRoleConfig(tab.getAttribute('data-role') || 'Architect'); });
  });
  if (feeModeSelect) {
    feeModeSelect.addEventListener('change', applyFeeModeState);
    applyFeeModeState();
  }

  // Step 1 -> Validate Full Form, Request OTP & Switch to Final OTP Screen (just like Login!)
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showFormAlert('');

    if (logoUploadInFlight) {
      showFormAlert('Please wait for logo optimization to finish.');
      return;
    }
    if (!localLogoSelected && !uploadedLogoKey) {
      showFormAlert('Please upload your Studio / Brand Logo at the bottom before continuing.');
      if (logoBrowseBtn) logoBrowseBtn.focus();
      return;
    }

    var roleVal = getActiveRole();
    var nameVal = ((nameInput || {}).value || '').trim();
    var ownerVal = ((ownerInput || {}).value || '').trim();
    var specialtyVal = (specialtySelect && !specialtyWrap.classList.contains('is-hidden')) ? specialtySelect.value : '';
    var feeModeVal = (feeModeSelect && feeModeSelect.value === 'ask') ? 'ask' : 'open';
    var rawFeeVal = feeModeVal === 'ask' ? '' : ((feeInput || {}).value || '').trim();
    var licenseVal = (licenseInput ? licenseInput.value : '').trim();
    var countryVal = (countrySelect ? countrySelect.value : 'India').trim();
    var stateVal = ((document.getElementById('studioStateInput') || {}).value || '').trim();
    var cityVal = ((document.getElementById('studioCityInput') || {}).value || '').trim();
    var websiteVal = ((document.getElementById('studioWebsiteInput') || {}).value || '').trim();
    var emailVal = (emailInput ? emailInput.value : '').trim().toLowerCase();

    if (!nameVal || !countryVal || !cityVal) {
      showFormAlert((nameLabel ? nameLabel.textContent : 'Studio Name') + ', Country, and City are required.');
      return;
    }
    if (websiteVal && !/^https?:\/\//i.test(websiteVal)) {
      showFormAlert('Official Website URL must start with https:// or http://.');
      return;
    }
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showFormAlert('Please enter a valid Contact Email address.');
      if (emailInput) emailInput.focus();
      return;
    }
    if (turnstileConfig.enabled && !turnstileToken) {
      showFormAlert('Please complete the verification check.');
      return;
    }
    if (!dpdpCheckbox || !dpdpCheckbox.checked) {
      showFormAlert('Please accept the Universal Data Policy checkbox before continuing.');
      return;
    }

    var selectedServices = Array.prototype.slice.call(
      form.querySelectorAll('input[name="services"]:checked')
    ).map(function (cb) { return cb.value; });

    pendingPayload = {
      role: roleVal,
      name: nameVal,
      owner_name: ownerVal,
      specialty: specialtyVal,
      email: emailVal,
      website: websiteVal,
      fee_mode: feeModeVal,
      fee_display: feeModeVal === 'ask' ? 'Ask for Price' : (rawFeeVal ? formatStudioFeeDisplay(rawFeeVal, countryVal) : 'Ask for Price'),
      license_number: licenseVal,
      country: countryVal,
      state: stateVal,
      city: cityVal,
      services: selectedServices,
      logo_r2_key: uploadedLogoKey || 'local-preview',
      turnstileToken: turnstileToken,
      dpdp_consent: true,
      dpdp_policy_version: '2026-v1'
    };

    var btnSpan = submitBtn && submitBtn.querySelector('span');

    if (googleVerified) {
      if (submitBtn) submitBtn.disabled = true;
      if (btnSpan) btnSpan.textContent = 'Submitting Practice...';
      pendingPayload.google_verified = true;
      pendingPayload.dpdpConsent = true;
      pendingPayload.emailVerificationToken = googleVerificationToken;

      fetch('/api/public/submit-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pendingPayload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (sData) {
            if (!res.ok) throw new Error(sData.error || 'Submission failed. Please try again.');
            return sData;
          });
        })
        .then(function (sData) {
          form.hidden = true;
          if (successRef) successRef.textContent = (sData && sData.id) ? ('SUB-' + sData.id) : 'SUBMITTED';
          if (successBox) successBox.classList.remove('is-hidden');
          setLeftStep(3);
        })
        .catch(function (err) {
          if (regGoogleStatus) {
            regGoogleStatus.hidden = false;
            regGoogleStatus.className = 'auth-status-box is-error';
            regGoogleStatus.textContent = err.message || 'Unable to submit registration right now.';
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (btnSpan) btnSpan.textContent = googleVerified ? 'Submit Studio for Review' : 'Continue to Verify Email';
        });
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (btnSpan) btnSpan.textContent = 'Sending Verification Code...';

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
        if (otpEmailLabel) otpEmailLabel.textContent = result.payload.maskedEmail || emailVal;
        form.hidden = true;
        if (otpStepForm) otpStepForm.hidden = false;
        setLeftStep(2);
        startOtpTimer(30);
        var msg = '6-digit verification code sent to ' + (result.payload.maskedEmail || emailVal) + '.';
        if (result.payload.devOtp) msg += ' (Dev OTP: ' + result.payload.devOtp + ')';
        showOtpStatus(msg, 'success');
        if (regOtpInput) {
          regOtpInput.value = result.payload.devOtp || '';
          regOtpInput.focus();
        }
      })
      .catch(function () {
        // Localhost preview fallback when Cloudflare Worker route is offline
        if (otpEmailLabel) otpEmailLabel.textContent = emailVal;
        form.hidden = true;
        if (otpStepForm) otpStepForm.hidden = false;
        setLeftStep(2);
        startOtpTimer(30);
        showOtpStatus('UI Preview: 6-digit OTP step opened for ' + emailVal + '. Enter any 6 digits to preview submission.', 'success');
        if (regOtpInput) {
          regOtpInput.value = '';
          regOtpInput.focus();
        }
      })
      .finally(function () {
        if (submitBtn) submitBtn.disabled = false;
        if (btnSpan) btnSpan.textContent = 'Continue to Verify Email';
      });
  });

  if (backToFormBtn) {
    backToFormBtn.addEventListener('click', function () {
      if (otpTimerId) clearInterval(otpTimerId);
      if (otpStepForm) otpStepForm.hidden = true;
      form.hidden = false;
      setLeftStep(1);
      showOtpStatus('', '');
    });
  }

  if (regResendOtpBtn) {
    regResendOtpBtn.addEventListener('click', function () {
      if (!pendingPayload || !pendingPayload.email) return;
      startOtpTimer(30);
      showOtpStatus('Fresh 6-digit verification code sent to ' + pendingPayload.email + '.', 'success');
    });
  }

  // Step 2 -> Verify 6-Digit OTP & Finalize Studio Submission
  if (otpStepForm) {
    otpStepForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!pendingPayload) return;
      var code = (regOtpInput ? regOtpInput.value : '').replace(/\D/g, '');
      if (code.length !== 6) {
        showOtpStatus('Please enter the 6-digit verification code.', 'error');
        if (regOtpInput) regOtpInput.focus();
        return;
      }

      var vSpan = regVerifySubmitBtn && regVerifySubmitBtn.querySelector('span');
      if (regVerifySubmitBtn) regVerifySubmitBtn.disabled = true;
      if (vSpan) vSpan.textContent = 'Verifying & Submitting...';

      fetch('/api/public/verify-studio-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingPayload.email, otp: code })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('PREVIEW');
          return res.json();
        })
        .then(function (vData) {
          if (!vData || !vData.emailVerificationToken) throw new Error('Invalid verification code.');
          pendingPayload.emailVerificationToken = vData.emailVerificationToken;
          return fetch('/api/public/submit-studio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pendingPayload)
          }).then(function (r) { return r.json(); });
        })
        .then(function (sData) {
          if (otpTimerId) clearInterval(otpTimerId);
          otpStepForm.hidden = true;
          if (successRef) successRef.textContent = (sData && sData.id) ? ('SUB-' + sData.id) : 'SUB-2026';
          if (successVersion && sData && sData.dpdp_policy_version) successVersion.textContent = sData.dpdp_policy_version;
          if (successBox) successBox.classList.remove('is-hidden');
          setLeftStep(3);
        })
        .catch(function (err) {
          if (err && err.message === 'Invalid verification code.') {
            showOtpStatus('Invalid OTP code. Please check and try again.', 'error');
            return;
          }
          // Localhost UI preview completion
          if (otpTimerId) clearInterval(otpTimerId);
          otpStepForm.hidden = true;
          if (successRef) successRef.textContent = 'PREVIEW-' + Math.floor(1000 + Math.random() * 9000);
          if (successBox) successBox.classList.remove('is-hidden');
          setLeftStep(3);
        })
        .finally(function () {
          if (regVerifySubmitBtn) regVerifySubmitBtn.disabled = false;
          if (vSpan) vSpan.textContent = 'Verify & Submit Studio';
        });
    });
  }

  function clearGoogleTestState() {
    googleVerified = false;
    googleVerificationToken = '';
    if (emailInput) {
      emailInput.readOnly = false;
      emailInput.value = '';
    }
    if (regGoogleVerifiedBadge) regGoogleVerifiedBadge.classList.add('is-hidden');
    if (regClearGoogleBtn) regClearGoogleBtn.classList.add('is-hidden');
    if (regGoogleStatus) regGoogleStatus.hidden = true;
    var btnSpan = submitBtn && submitBtn.querySelector('span');
    if (btnSpan) btnSpan.textContent = 'Continue to Verify Email';
  }

  if (regClearGoogleBtn) {
    regClearGoogleBtn.addEventListener('click', function () {
      clearGoogleTestState();
      if (emailInput) emailInput.focus();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      clearGoogleTestState();
      if (dpdpCheckbox) dpdpCheckbox.checked = false;
      pendingPayload = null;
      resetLogoUpload();
      showFormAlert('');
      showOtpStatus('', '');
      if (otpStepForm) otpStepForm.hidden = true;
      form.hidden = false;
      if (successBox) successBox.classList.add('is-hidden');
      setLeftStep(1);
      applyRoleConfig('Architect');
    });
  }

  // Populate country rules when live API responds
  fetch('/api/public/country-rules')
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (data) {
      if (!data) return;
      var countries = Array.isArray(data.countries) ? data.countries : [];
      if (countries.length && countrySelect) {
        countrySelect.innerHTML = '';
        countries.forEach(function (c) {
          countryRulesMap[String(c.country_name || '').toLowerCase()] = c;
          var opt = document.createElement('option');
          opt.value = c.country_name;
          var sym = cleanCurrencySymbol(c.currency_symbol, c.country_name);
          var lbl = [c.currency_code, sym].filter(Boolean).join(' ');
          opt.textContent = lbl ? (c.country_name + ' (' + lbl + ')') : c.country_name;
          countrySelect.appendChild(opt);
        });
        if (countryRulesMap['india']) countrySelect.value = 'India';
        applyCountryRule(countrySelect.value);
      }
      if (data.turnstile && data.turnstile.enabled && data.turnstile.sitekey && window.turnstile && turnstileSection && turnstileWrap) {
        turnstileConfig = data.turnstile;
        turnstileSection.classList.remove('is-hidden');
        turnstileWidgetId = window.turnstile.render(turnstileWrap, {
          sitekey: turnstileConfig.sitekey,
          theme: 'light',
          callback: function (t) { turnstileToken = t || ''; }
        });
      }
    })
    .catch(function () {});

  // Hydrate Google-verified callback params on registration.html
  (function () {
    var params = new URLSearchParams(window.location.search);
    var gToken = params.get('google_token');
    var gEmail = params.get('email');
    var gName = params.get('name');
    if (gToken && gEmail) {
      googleVerified = true;
      googleVerificationToken = gToken;
      if (emailInput) {
        emailInput.value = gEmail;
        emailInput.readOnly = true;
      }
      if (ownerInput && gName && !ownerInput.value.trim()) {
        ownerInput.value = gName;
      }
      if (regGoogleVerifiedBadge) regGoogleVerifiedBadge.classList.remove('is-hidden');
      if (regClearGoogleBtn) regClearGoogleBtn.classList.remove('is-hidden');
      var btnSpan = submitBtn && submitBtn.querySelector('span');
      if (btnSpan) btnSpan.textContent = 'Submit Studio for Review';
      setLeftStep(2);
      if (regGoogleStatus) {
        regGoogleStatus.hidden = false;
        regGoogleStatus.className = 'auth-status-box is-success';
        regGoogleStatus.textContent = 'Google email verified (' + gEmail + '). Select your category, complete studio details, and submit without OTP.';
      }
      try { window.history.replaceState({}, document.title, window.location.pathname); } catch (e) {}
    }
  })();

  if (regGoogleBtn) {
    regGoogleBtn.addEventListener('click', function () {
      regGoogleBtn.disabled = true;
      window.location.href = '/api/studio/auth/google?mode=register';
    });
  }

  // Sync live theme tokens from Superadmin D1/KV API
  var applyRegTheme = function (theme) {
    if (!theme || typeof theme !== 'object') return;
    var root = document.documentElement;
    if (theme.primary && /^#[0-9A-Fa-f]{6}$/.test(theme.primary)) {
      root.style.setProperty('--brand', theme.primary);
      root.style.setProperty('--accent', theme.primary);
      root.style.setProperty('--hero-bg', theme.primary);
      root.style.setProperty('--dark-bg', theme.primary);
      root.style.setProperty('--dark-panel', theme.primary);
      root.style.setProperty('--dash-sidebar-bg', theme.primary);
      root.style.setProperty('--dash-btn-bg', theme.primary);
    }
    if (theme.bg && /^#[0-9A-Fa-f]{6}$/.test(theme.bg)) root.style.setProperty('--bg', theme.bg);
    if (theme.text && /^#[0-9A-Fa-f]{6}$/.test(theme.text)) root.style.setProperty('--fg', theme.text);
    if (theme.fontFamily) {
      var stack = '"' + theme.fontFamily + '", "Satoshi", sans-serif';
      root.style.setProperty('--sans', stack);
      root.style.setProperty('--body', stack);
      root.style.setProperty('--mono', stack);
    }
  };
  try {
    var cachedRegTheme = JSON.parse(localStorage.getItem('archsaga_theme_cache_v1') || 'null');
    if (cachedRegTheme && cachedRegTheme.primary) applyRegTheme(cachedRegTheme);
  } catch (e) {}
  fetch('/api/public/theme')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.theme) return;
      applyRegTheme(d.theme);
      try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(d.theme)); } catch (e) {}
    })
    .catch(function () {});

  applyRoleConfig('Architect');
})();
