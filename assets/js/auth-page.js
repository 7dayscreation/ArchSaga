/* ==========================================================================
   ArchSaga Studio Login Page — Random Architecture Background & OTP UI Flow
   ========================================================================== */
(function () {
  'use strict';

  var ARCH_BG_GALLERY = [
    {
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      alt: 'Brick courtyard residence bathed in warm sunlight'
    },
    {
      url: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80',
      alt: 'Contemporary cantilevered concrete and glass villa'
    },
    {
      url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      alt: 'Minimalist timber and stone architectural courtyard'
    },
    {
      url: 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80',
      alt: 'Double-height modern pavilion with natural daylight'
    },
    {
      url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      alt: 'Refined architectural interior with warm wood joinery'
    },
    {
      url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      alt: 'Clean modern residential facade overlooking calm water'
    }
  ];

  function pickRandomArchBackground() {
    var img = document.getElementById('authRandomBg');
    if (!img || !ARCH_BG_GALLERY.length) return;
    var pick = ARCH_BG_GALLERY[Math.floor(Math.random() * ARCH_BG_GALLERY.length)];
    img.src = pick.url;
    img.alt = pick.alt;
  }

  function setActiveStep(stepNum) {
    document.querySelectorAll('[data-auth-step]').forEach(function (card) {
      card.classList.toggle('is-active', Number(card.getAttribute('data-auth-step')) === stepNum);
    });
  }

  function sanitizeUserError(msg, fallback) {
    var s = String(msg || '').trim();
    if (!s || /\b(KV|D1|R2|SQL|SQLITE|expiration_ttl|stack|internal server|PUT failed|GET failed)\b/i.test(s)) {
      return fallback || 'Something went wrong. Please try again in a moment.';
    }
    return s;
  }

  function showStatus(msg, tone) {
    var box = document.getElementById('authStatusBox');
    if (!box) return;
    box.hidden = false;
    box.className = 'auth-status-box' + (tone ? ' is-' + tone : '');
    box.textContent = tone === 'error' ? sanitizeUserError(msg) : msg;
  }

  function hideStatus() {
    var box = document.getElementById('authStatusBox');
    if (box) box.hidden = true;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Sync live theme tokens from Superadmin D1/KV API
    var applyAuthTheme = function (theme) {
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
      var cachedAuthTheme = JSON.parse(localStorage.getItem('archsaga_theme_cache_v1') || 'null');
      if (cachedAuthTheme && cachedAuthTheme.primary) applyAuthTheme(cachedAuthTheme);
    } catch (e) {}
    fetch('/api/public/theme')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.theme) return;
        applyAuthTheme(d.theme);
        try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(d.theme)); } catch (e) {}
      })
      .catch(function () {});

    pickRandomArchBackground();

    var emailForm = document.getElementById('authEmailForm');
    var otpForm = document.getElementById('authOtpForm');
    var emailInput = document.getElementById('authLoginEmail');
    var sentEmailLabel = document.getElementById('authSentEmailLabel');
    var otpInput = document.getElementById('authOtpInput');
    var changeBtn = document.getElementById('authChangeEmailBtn');
    var resendBtn = document.getElementById('authResendBtn');
    var timerText = document.getElementById('authOtpTimerText');
    var activeEmail = '';
    var timerId = null;

    function startResendTimer() {
      var remaining = 30;
      if (timerId) clearInterval(timerId);
      if (resendBtn) resendBtn.disabled = true;
      if (timerText) timerText.textContent = 'Resend available in ' + remaining + 's';

      timerId = setInterval(function () {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(timerId);
          timerId = null;
          if (resendBtn) resendBtn.disabled = false;
          if (timerText) timerText.textContent = 'Did not receive the code?';
        } else if (timerText) {
          timerText.textContent = 'Resend available in ' + remaining + 's';
        }
      }, 1000);
    }

    var params = new URLSearchParams(window.location.search);
    var googleErr = params.get('google_error');
    if (googleErr) {
      var errMap = {
        cancelled: 'Google sign-in was cancelled. You can try again anytime.',
        expired: 'Google sign-in session expired. Please try again.',
        inactive: 'This studio account is currently inactive. Please contact ArchSaga Support.',
        unverified_email: 'Your Google account email is not verified.',
        not_configured: 'Google Sign-In is temporarily unavailable. Please use Email OTP.'
      };
      showStatus(errMap[googleErr] || 'Unable to complete Google sign-in. Please try again or use Email OTP.', 'error');
      try { window.history.replaceState({}, document.title, window.location.pathname); } catch (e) {}
    }

    // Redirect straight to dashboard if a live Studio session already exists
    fetch('/api/studio/auth/session', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.authenticated && d.studio) {
          setActiveStep(3);
          showStatus('Signed in as ' + (d.studio.name || d.studio.email) + '. Redirecting to Studio Dashboard...', 'success');
          setTimeout(function () { window.location.href = 'dashboard/index.html'; }, 500);
        }
      })
      .catch(function () {});

    function sendLoginOtp(email, submitBtn) {
      var origText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending OTP...';
      }
      return fetch('/api/studio/auth/send-otp', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email })
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (data) {
            if (!r.ok) throw new Error(data.error || 'Unable to send login OTP.');
            return data;
          });
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origText;
          }
        });
    }

    if (emailForm && otpForm && emailInput) {
      emailForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = emailInput.value.trim().toLowerCase();
        if (!email || !emailInput.checkValidity()) {
          showStatus('Please enter a valid studio or business email address.', 'error');
          emailInput.focus();
          return;
        }
        var submitBtn = emailForm.querySelector('button[type="submit"]');
        hideStatus();
        sendLoginOtp(email, submitBtn)
          .then(function (data) {
            activeEmail = data.email || email;
            if (sentEmailLabel) sentEmailLabel.textContent = data.maskedEmail || activeEmail;
            emailForm.hidden = true;
            otpForm.hidden = false;
            setActiveStep(2);
            startResendTimer();
            var devHint = data.devOtp ? (' (Local Dev OTP: ' + data.devOtp + ')') : '';
            showStatus('6-digit login code sent to ' + (data.maskedEmail || activeEmail) + '.' + devHint, 'success');
            if (otpInput) otpInput.focus();
          })
          .catch(function (err) {
            showStatus(err.message || 'Unable to send OTP right now.', 'error');
          });
      });
    }

    if (changeBtn && emailForm && otpForm) {
      changeBtn.addEventListener('click', function () {
        if (timerId) clearInterval(timerId);
        otpForm.hidden = true;
        emailForm.hidden = false;
        setActiveStep(1);
        hideStatus();
        if (emailInput) emailInput.focus();
      });
    }

    if (resendBtn) {
      resendBtn.addEventListener('click', function () {
        if (!activeEmail) return;
        resendBtn.disabled = true;
        sendLoginOtp(activeEmail, null)
          .then(function (data) {
            startResendTimer();
            var devHint = data.devOtp ? (' (Local Dev OTP: ' + data.devOtp + ')') : '';
            showStatus('Fresh 6-digit OTP sent to ' + (data.maskedEmail || activeEmail) + '.' + devHint, 'success');
          })
          .catch(function (err) {
            resendBtn.disabled = false;
            showStatus(err.message || 'Unable to resend OTP.', 'error');
          });
      });
    }

    if (otpForm && otpInput) {
      otpForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var code = otpInput.value.replace(/\D/g, '');
        if (code.length !== 6) {
          showStatus('Please enter the 6-digit verification code.', 'error');
          otpInput.focus();
          return;
        }
        var submitBtn = otpForm.querySelector('button[type="submit"]');
        var origText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Verifying...';
        }
        fetch('/api/studio/auth/verify-otp', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: activeEmail, otp: code })
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) {
              if (!r.ok) throw new Error(data.error || 'Invalid OTP code.');
              return data;
            });
          })
          .then(function (data) {
            setActiveStep(3);
            var sName = (data.studio && data.studio.name) ? data.studio.name : activeEmail;
            showStatus('Verified! Welcome back, ' + sName + '. Redirecting to Studio Dashboard...', 'success');
            setTimeout(function () { window.location.href = 'dashboard/index.html'; }, 600);
          })
          .catch(function (err) {
            showStatus(err.message || 'Verification failed.', 'error');
            otpInput.focus();
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = origText;
            }
          });
      });
    }

    var googleBtn = document.getElementById('authGoogleBtn');
    if (googleBtn) {
      googleBtn.addEventListener('click', function () {
        googleBtn.disabled = true;
        window.location.href = '/api/studio/auth/google?mode=login';
      });
    }
  });
})();
