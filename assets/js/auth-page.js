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

  function showStatus(msg, tone) {
    var box = document.getElementById('authStatusBox');
    if (!box) return;
    box.hidden = false;
    box.className = 'auth-status-box' + (tone ? ' is-' + tone : '');
    box.textContent = msg;
  }

  function hideStatus() {
    var box = document.getElementById('authStatusBox');
    if (box) box.hidden = true;
  }

  document.addEventListener('DOMContentLoaded', function () {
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

    if (emailForm && otpForm && emailInput) {
      emailForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = emailInput.value.trim();
        if (!email || !emailInput.checkValidity()) {
          showStatus('Please enter a valid studio or business email address.', 'error');
          emailInput.focus();
          return;
        }
        activeEmail = email;
        if (sentEmailLabel) sentEmailLabel.textContent = email;
        emailForm.hidden = true;
        otpForm.hidden = false;
        setActiveStep(2);
        startResendTimer();
        showStatus('UI Preview: OTP step opened for ' + email + '. Live Email OTP delivery connects in backend setup.', 'success');
        if (otpInput) otpInput.focus();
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
        startResendTimer();
        showStatus('UI Preview: Fresh 6-digit OTP queued for ' + activeEmail + '.', 'success');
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
        setActiveStep(3);
        showStatus('UI Preview: Code verified for ' + activeEmail + '. Redirecting to Studio Dashboard...', 'success');
        setTimeout(function () { window.location.href = 'dashboard/index.html'; }, 700);
      });
    }

    var googleBtn = document.getElementById('authGoogleBtn');
    if (googleBtn) {
      googleBtn.addEventListener('click', function () {
        var previewEmail = (emailInput && emailInput.value.trim()) ? emailInput.value.trim() : 'studio.partner@gmail.com';
        setActiveStep(3);
        showStatus('Google Test UI: Signed in as ' + previewEmail + '. Redirecting to Studio Dashboard...', 'success');
        setTimeout(function () { window.location.href = 'dashboard/index.html'; }, 700);
      });
    }
  });
})();
