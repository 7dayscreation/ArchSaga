/*
  ArchSaga Superadmin — Passwordless Authentication JavaScript
  1. Submits Superadmin email (no password) -> /api/auth/check-email
  2. Branches automatically:
     - If 2FA active: asks for 6-digit Authenticator TOTP code
     - If 2FA inactive: sends 6-digit OTP to email with Resend support
  3. Verifies via /api/auth/verify -> sets HttpOnly KV session cookie -> redirects
*/

(function () {
  'use strict';

  var loginStep = document.getElementById('loginStep');
  var verifyStep = document.getElementById('verifyStep');
  var successStep = document.getElementById('successStep');

  var loginForm = document.getElementById('loginForm');
  var verifyForm = document.getElementById('verifyForm');

  var emailInput = document.getElementById('email');
  var rememberInput = document.getElementById('rememberMe');
  var loginBtn = document.getElementById('loginBtn');
  var verifyBtn = document.getElementById('verifyBtn');
  var backToLoginBtn = document.getElementById('backToLogin');
  var resendSection = document.getElementById('resendSection');
  var resendBtn = document.getElementById('resendBtn');
  var resendTimer = document.getElementById('resendTimer');

  var verifyTitle = document.getElementById('verifyTitle');
  var verifySubtitle = document.getElementById('verifySubtitle');
  var verifyStepIcon = document.getElementById('verifyStepIcon');
  var authMethodHint = document.getElementById('authMethodHint');
  var otpInputs = document.querySelectorAll('.otp-input');

  var challengeToken = '';
  var currentMethod = 'otp';
  var resendInterval = null;
  var toastContainer = null;
  var turnstileContainer = document.getElementById('loginTurnstileContainer');
  var turnstileEnabled = false;
  var turnstileToken = '';
  var turnstileWidgetId = null;

  function resetTurnstileWidget() {
    turnstileToken = '';
    if (window.turnstile && turnstileWidgetId !== null) {
      try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
    }
  }

  function initLoginTurnstile() {
    if (!turnstileContainer) return;
    fetch('/api/auth/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (!cfg || !cfg.turnstileEnabled || !cfg.sitekey) {
          turnstileEnabled = false;
          turnstileContainer.classList.add('is-hidden');
          return;
        }
        turnstileEnabled = true;
        turnstileContainer.classList.remove('is-hidden');

        var attempts = 0;
        function tryRender() {
          if (window.turnstile && typeof window.turnstile.render === 'function') {
            if (turnstileWidgetId !== null) return;
            turnstileWidgetId = window.turnstile.render('#loginTurnstileContainer', {
              sitekey: cfg.sitekey,
              action: 'admin_login',
              theme: cfg.theme || 'light',
              callback: function (tok) { turnstileToken = tok || ''; },
              'expired-callback': function () { turnstileToken = ''; },
              'error-callback': function () { turnstileToken = ''; }
            });
            return;
          }
          attempts += 1;
          if (attempts < 40) setTimeout(tryRender, 150);
        }
        tryRender();
      })
      .catch(function () {});
  }

  initLoginTurnstile();

  function getPostLoginTarget() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get('redirect') || '';
    if (raw && raw.indexOf('/superadmin/') === 0 && raw.indexOf('/superadmin/index') !== 0) {
      return raw;
    }
    return 'dashboard.html';
  }

  // If already authenticated via Cloudflare KV session cookie, redirect cleanly
  fetch('/api/auth/session', { credentials: 'same-origin' })
    .then(function (res) {
      if (res.ok) return res.json();
      return null;
    })
    .then(function (data) {
      if (data && data.authenticated) {
        try {
          sessionStorage.setItem('archsaga_admin_user', JSON.stringify(data.user));
        } catch (err) {}
        window.location.replace(getPostLoginTarget());
      }
    })
    .catch(function () {
      // Static mode without Worker running — stay on login page cleanly
    });

  function createToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container';
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast(message, type, duration) {
    type = type || 'success';
    duration = duration || 4500;
    var container = createToastContainer();
    var toast = document.createElement('div');
    toast.className = 'toast ' + type;

    var iconMap = {
      success: 'fas fa-check',
      error: 'fas fa-xmark',
      warning: 'fas fa-exclamation'
    };

    var iconWrap = document.createElement('div');
    iconWrap.className = 'toast-icon';
    iconWrap.innerHTML = '<i class="' + (iconMap[type] || iconMap.success) + '"></i>';

    var textEl = document.createElement('span');
    textEl.textContent = message;

    toast.appendChild(iconWrap);
    toast.appendChild(textEl);
    container.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('hiding');
      setTimeout(function () { toast.remove(); }, 300);
    }, duration);
  }

  function showStep(step) {
    [loginStep, verifyStep, successStep].forEach(function (s) {
      if (s) s.classList.remove('active');
    });
    if (step) {
      requestAnimationFrame(function () {
        step.classList.add('active');
      });
    }
  }

  function setInputError(input, message) {
    var wrapper = input.closest('.input-wrapper') || input.parentElement;
    input.classList.add('error');
    var existingError = wrapper.parentElement.querySelector('.error-message');
    if (existingError) existingError.remove();

    if (message) {
      var errorEl = document.createElement('div');
      errorEl.className = 'error-message';
      errorEl.innerHTML = '<i class="fas fa-circle-exclamation"></i> ';
      errorEl.appendChild(document.createTextNode(message));
      wrapper.parentElement.appendChild(errorEl);
    }
  }

  function clearInputError(input) {
    var wrapper = input.closest('.input-wrapper') || input.parentElement;
    input.classList.remove('error');
    var existingError = wrapper.parentElement.querySelector('.error-message');
    if (existingError) existingError.remove();
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function configureVerifyUI(method, masked) {
    currentMethod = method;

    if (method === '2fa') {
      if (verifyTitle) verifyTitle.textContent = '2FA Verification';
      if (verifySubtitle) {
        verifySubtitle.innerHTML = 'Two-factor authentication is active.<br>Enter the 6-digit code from your Authenticator app for <strong></strong>';
        verifySubtitle.querySelector('strong').textContent = masked;
      }
      if (verifyStepIcon) verifyStepIcon.className = 'fas fa-mobile-screen-button';
      if (resendSection) resendSection.classList.add('is-hidden');
      if (authMethodHint) {
        authMethodHint.innerHTML = '<i class="fas fa-shield-halved"></i> Authenticator App 2FA Active';
      }
    } else {
      if (verifyTitle) verifyTitle.textContent = 'Email OTP Verification';
      if (verifySubtitle) {
        verifySubtitle.innerHTML = 'We sent a 6-digit verification OTP to<br><strong></strong>';
        verifySubtitle.querySelector('strong').textContent = masked;
      }
      if (verifyStepIcon) verifyStepIcon.className = 'fas fa-envelope-open-text';
      if (resendSection) resendSection.classList.remove('is-hidden');
      if (authMethodHint) {
        authMethodHint.innerHTML = '<i class="fas fa-lock"></i> 2FA off — Signed via Email OTP';
      }
      startResendTimer();
    }
  }

  // Step 1: Check Superadmin email & 2FA status
  if (loginForm && emailInput) {
    emailInput.addEventListener('input', function () {
      clearInputError(emailInput);
    });

    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = emailInput.value.trim();
      var rememberMe = Boolean(rememberInput && rememberInput.checked);

      if (!email) {
        setInputError(emailInput, 'Email address is required');
        return;
      }
      if (!validateEmail(email)) {
        setInputError(emailInput, 'Please enter a valid email address');
        return;
      }

      if (turnstileEnabled && !turnstileToken) {
        showToast('Please complete the Cloudflare Turnstile verification.', 'error');
        return;
      }

      loginBtn.classList.add('loading');

      try {
        var res = await fetch('/api/auth/check-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            email: email,
            rememberMe: rememberMe,
            turnstileToken: turnstileToken
          })
        });
        var data = await res.json();

        if (!res.ok) {
          resetTurnstileWidget();
          setInputError(emailInput, data.error || 'Email is not authorized.');
          showToast(data.error || 'Email is not authorized.', 'error');
          return;
        }

        resetTurnstileWidget();

        challengeToken = data.challengeToken;
        configureVerifyUI(data.method, data.maskedEmail || email);
        clearOtp();
        showStep(verifyStep);

        if (data.method === '2fa') {
          showToast('2FA is active. Enter your Authenticator code.', 'success');
        } else if (data.devOtp) {
          showToast('OTP sent! Local test OTP: ' + data.devOtp, 'success', 8000);
        } else {
          showToast('6-digit OTP sent to ' + (data.maskedEmail || email), 'success');
        }

        setTimeout(function () {
          if (otpInputs[0]) otpInputs[0].focus();
        }, 300);
      } catch (err) {
        showToast('Cloudflare Worker API unavailable. Start local server with npm run dev.', 'error');
      } finally {
        loginBtn.classList.remove('loading');
      }
    });
  }

  // 6-digit input UX
  if (otpInputs.length > 0) {
    otpInputs.forEach(function (input, index) {
      input.addEventListener('input', function () {
        var value = this.value.replace(/[^0-9]/g, '');
        this.value = value;
        if (value) {
          this.classList.add('filled');
          this.classList.remove('error');
          if (index < otpInputs.length - 1) otpInputs[index + 1].focus();
        } else {
          this.classList.remove('filled');
        }
      });

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace') {
          if (!this.value && index > 0) {
            otpInputs[index - 1].focus();
            otpInputs[index - 1].value = '';
            otpInputs[index - 1].classList.remove('filled');
          } else {
            this.classList.remove('filled');
          }
        }
        if (e.key === 'ArrowLeft' && index > 0) {
          e.preventDefault();
          otpInputs[index - 1].focus();
        }
        if (e.key === 'ArrowRight' && index < otpInputs.length - 1) {
          e.preventDefault();
          otpInputs[index + 1].focus();
        }
      });

      input.addEventListener('paste', function (e) {
        e.preventDefault();
        var pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/[^0-9]/g, '');
        if (!pasted) return;
        pasted.split('').slice(0, otpInputs.length).forEach(function (digit, i) {
          if (otpInputs[i]) {
            otpInputs[i].value = digit;
            otpInputs[i].classList.add('filled');
            otpInputs[i].classList.remove('error');
          }
        });
        var nextEmpty = Array.prototype.findIndex.call(otpInputs, function (inp) { return !inp.value; });
        if (nextEmpty !== -1) {
          otpInputs[nextEmpty].focus();
        } else {
          otpInputs[otpInputs.length - 1].focus();
        }
      });

      input.addEventListener('focus', function () {
        this.select();
      });
    });
  }

  function getOtpValue() {
    return Array.prototype.map.call(otpInputs, function (inp) { return inp.value; }).join('');
  }

  function clearOtp() {
    otpInputs.forEach(function (inp) {
      inp.value = '';
      inp.classList.remove('filled', 'error');
    });
  }

  // Step 2: Verify code (2FA TOTP or Email OTP)
  if (verifyForm) {
    verifyForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      var code = getOtpValue();

      if (code.length < 6) {
        otpInputs.forEach(function (inp) {
          if (!inp.value) inp.classList.add('error');
        });
        showToast('Please enter the complete 6-digit code', 'error');
        return;
      }

      verifyBtn.classList.add('loading');

      try {
        var res = await fetch('/api/auth/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ challengeToken: challengeToken, code: code })
        });
        var data = await res.json();

        if (!res.ok) {
          otpInputs.forEach(function (inp) { inp.classList.add('error'); });
          showToast(data.error || 'Verification failed', 'error');
          return;
        }

        try {
          sessionStorage.setItem('archsaga_admin_user', JSON.stringify(data.user));
        } catch (err) {}

        if (resendInterval) clearInterval(resendInterval);
        showToast('Verification successful!', 'success');
        showStep(successStep);

        setTimeout(function () {
          window.location.replace(getPostLoginTarget());
        }, 1400);
      } catch (err) {
        showToast('Unable to verify code. Check server connection.', 'error');
      } finally {
        verifyBtn.classList.remove('loading');
      }
    });
  }

  if (backToLoginBtn) {
    backToLoginBtn.addEventListener('click', function () {
      challengeToken = '';
      showStep(loginStep);
      clearOtp();
      if (resendInterval) clearInterval(resendInterval);
    });
  }

  function startResendTimer() {
    var seconds = 30;
    if (resendBtn) resendBtn.disabled = true;
    if (resendTimer) resendTimer.textContent = '(' + seconds + 's)';
    if (resendInterval) clearInterval(resendInterval);

    resendInterval = setInterval(function () {
      seconds--;
      if (resendTimer) resendTimer.textContent = '(' + seconds + 's)';
      if (seconds <= 0) {
        clearInterval(resendInterval);
        if (resendBtn) resendBtn.disabled = false;
        if (resendTimer) resendTimer.textContent = '';
      }
    }, 1000);
  }

  if (resendBtn) {
    resendBtn.addEventListener('click', async function () {
      if (this.disabled || currentMethod !== 'otp' || !challengeToken) return;
      try {
        var res = await fetch('/api/auth/resend-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ challengeToken: challengeToken })
        });
        var data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Could not resend OTP.', 'error');
          return;
        }
        clearOtp();
        startResendTimer();
        if (data.devOtp) {
          showToast('OTP resent! Local test OTP: ' + data.devOtp, 'success', 8000);
        } else {
          showToast('OTP resent to ' + (data.maskedEmail || 'your email'), 'success');
        }
        if (otpInputs[0]) otpInputs[0].focus();
      } catch (err) {
        showToast('Network error while resending OTP.', 'error');
      }
    });
  }

  document.querySelectorAll('.input-wrapper input').forEach(function (input) {
    input.addEventListener('focus', function () {
      this.closest('.input-wrapper').classList.add('focused');
    });
    input.addEventListener('blur', function () {
      this.closest('.input-wrapper').classList.remove('focused');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && verifyStep && verifyStep.classList.contains('active')) {
      if (backToLoginBtn) backToLoginBtn.click();
    }
  });
})();
