/* ==========================================================================
   ArchSaga Studio User Dashboard Controller (dashboard/index.html)
   Clean Test UI & Local State Workspace — Ready for D1 API Integration
   ========================================================================== */
(function () {
  'use strict';

  var TAB_ORDER = [
    'overview',
    'profile',
    'pricing',
    'projects',
    'inquiries',
    'reviews',
    'followers',
    'verification',
    'settings'
  ];

  var TAB_PAGES = {
    overview: 'index.html',
    profile: 'profile.html',
    pricing: 'pricing.html',
    projects: 'projects.html',
    inquiries: 'inquiries.html',
    reviews: 'reviews.html',
    followers: 'followers.html',
    verification: 'verification.html',
    settings: 'settings.html',
    notifications: 'notifications.html'
  };

  var DASH_STATE_KEY = 'archsaga_studio_dash_state_v1';

  function loadPersistedState() {
    try {
      var raw = sessionStorage.getItem(DASH_STATE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      Object.keys(saved).forEach(function (k) {
        if (k === 'activeTab') return;
        if (Object.prototype.hasOwnProperty.call(studioState, k)) {
          studioState[k] = saved[k];
        }
      });
    } catch (e) {}
  }

  function savePersistedState() {
    try {
      var copy = {};
      Object.keys(studioState).forEach(function (k) {
        if (k === 'activeTab' || k === 'activeInquiryId' || k === 'editingProjectId' || k === 'activeDeleteReviewId') return;
        copy[k] = studioState[k];
      });
      sessionStorage.setItem(DASH_STATE_KEY, JSON.stringify(copy));
    } catch (e) {}
  }

  var BUILDER_OPTIONS = [
    'Independent Private Client',
    'Shivalik Group (Ahmedabad)',
    'Goyal & Co (Ahmedabad / Bengaluru)',
    'Gala Infrastructure (Ahmedabad)',
    'Adani Realty (Pan-India)',
    'Godrej Properties (Pan-India)',
    'Lodha Group (Mumbai)',
    'Hiranandani Communities'
  ];

  /* Country-wise Media Add-on Rates (controlled by Superadmin Settings) */
  var MEDIA_PRICING_BY_COUNTRY = {
    India: { symbol: '₹', code: 'INR', images10: 85, video1: 85 },
    'United States': { symbol: '$', code: 'USD', images10: 1, video1: 1 },
    'United Arab Emirates': { symbol: 'AED ', code: 'AED', images10: 4, video1: 4 },
    'United Kingdom': { symbol: '£', code: 'GBP', images10: 1, video1: 1 },
    Singapore: { symbol: 'S$', code: 'SGD', images10: 1.5, video1: 1.5 },
    Default: { symbol: '$', code: 'USD', images10: 1, video1: 1 }
  };

  function getCountryMediaRate() {
    return MEDIA_PRICING_BY_COUNTRY[studioState.country] || MEDIA_PRICING_BY_COUNTRY.Default;
  }

  function formatMediaFee(amount, rate) {
    return rate.symbol + amount;
  }

  var studioState = {
    activeTab: 'overview',
    name: 'Studio Saransh',
    owner: 'Ar. Malvika & Manish Doshi',
    category: 'Architect',
    country: 'India',
    state: 'Gujarat',
    city: 'Ahmedabad',
    email: 'studio@saransharchitects.com',
    website: 'https://saransharchitects.com',
    licenseId: 'COA/2014/62148',
    feeMode: 'open',
    feeRate: '185',
    currency: 'INR ₹',
    logoUrl: 'assets/images/default-studio-logo.png',
    brief: 'Ahmedabad architectural and interior practice crafting daylight-rich residential courtyards, brick homes, and contextual commercial workspaces.',
    services: ['Architectural Design', 'Interior Architecture', 'Landscape Design'],
    googleLinked: true,
    emailAlerts: true,
    totalViews: 0,
    viewsThisMonth: 0,
    accountSource: 'Admin Pre-Seeded · Activated via Email',
    secondaryEmail: '',
    secondaryEmailVerified: false,
    editingProjectId: null,
    activeInquiryId: null,
    activeDeleteReviewId: null,
    emailChangeFlow: {
      step: 'idle', /* idle | form | otp */
      pendingEmail: '',
      reason: 'Transfer from Team/Info Email to Principal Owner',
      newWebsite: '',
      otpCode: '',
      resendSeconds: 0,
      statusNotice: ''
    },
    secondaryFlow: {
      step: 'idle', /* idle | form | otp */
      pendingEmail: '',
      otpCode: '',
      resendSeconds: 0,
      statusNotice: ''
    },
    deleteFlow: {
      step: 'idle', /* idle | confirm | otp | deleted */
      otpCode: '',
      resendSeconds: 0,
      statusNotice: ''
    },
    projects: [
      {
        id: 'prj-1',
        title: 'The Brick Courtyard Residence',
        location: 'Ambli, Ahmedabad',
        area: '6,400 sq.ft',
        typology: 'Villa / Bungalow',
        builder: 'Independent Private Client',
        coverUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
        mediaSummary: '1 Cover Image',
        hasExtraImages: false,
        hasVideo: false
      },
      {
        id: 'prj-2',
        title: 'Shivalik Shilp Commercial Atrium Interiors',
        location: 'SG Highway, Ahmedabad',
        area: '14,200 sq.ft',
        typology: 'Commercial Office',
        builder: 'Shivalik Group (Ahmedabad)',
        coverUrl: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=400&q=80',
        mediaSummary: '1 Cover + 10 Extra Images',
        hasExtraImages: true,
        hasVideo: false
      }
    ],
    inquiries: [
      {
        id: 'INQ-408',
        clientName: 'Rohan & Meera Shah',
        clientEmail: 'rohan.shah@example.com',
        clientPhone: '+91 98250 41209',
        city: 'Ahmedabad',
        siteLocation: 'Sindhu Bhavan Road, Ahmedabad',
        scope: 'Villa / Bungalow',
        area: '4,800 sq.ft',
        budget: 'INR 2.4 Cr – 3.0 Cr',
        timeline: 'Start within 2 months',
        received: 'Today · Via Email Match',
        slaHours: 24,
        expiresAtMs: Date.now() + (18 * 3600 + 42 * 60) * 1000,
        message: 'We recently acquired a 620 sq.yd corner plot off Sindhu Bhavan Road and would love to discuss a courtyard-centric 4BHK family residence with natural stone, cross-ventilation, and landscape integration.',
        status: 'New',
        replyMessage: '',
        confirmationType: '',
        repliedAt: ''
      },
      {
        id: 'INQ-405',
        clientName: 'Nidhi & Vikram Desai',
        clientEmail: 'nidhi.desai@example.com',
        clientPhone: '+91 98791 33410',
        city: 'Ahmedabad',
        siteLocation: 'Satellite, Ahmedabad',
        scope: 'Interior Architecture',
        area: '2,900 sq.ft',
        budget: 'INR 85L – 1.1 Cr',
        timeline: 'Handover next month',
        received: '44 hrs ago · Smart Filter',
        slaHours: 48,
        expiresAtMs: Date.now() + (3 * 3600 + 18 * 60) * 1000,
        message: 'Looking for full-scope turnkey interior architecture, bespoke millwork, and lighting design for a 4BHK apartment in Satellite. Ready to meet your principal architect this week.',
        status: 'New',
        replyMessage: '',
        confirmationType: '',
        repliedAt: ''
      },
      {
        id: 'INQ-392',
        clientName: 'Karanvir Singh',
        clientEmail: 'karanvir.s@example.com',
        clientPhone: '+91 99090 77812',
        city: 'Gandhinagar',
        siteLocation: 'Sector 21, Gandhinagar',
        scope: 'Architectural Design',
        area: '3,200 sq.ft',
        budget: 'INR 1.6 Cr – 2.0 Cr',
        timeline: 'Flexible (Q1 2027)',
        received: '2 days ago · Direct Profile',
        slaHours: 72,
        expiresAtMs: Date.now() + 24 * 3600 * 1000,
        message: 'Planning a minimal brick and exposed concrete residence overlooking a green belt in Gandhinagar. Impressed by your Courtyard Residence work and would like to understand your fee structure.',
        status: 'Replied',
        replyMessage: 'Thank you Karanvir — we reviewed your 3,200 sq.ft brief in Sector 21 and are excited to confirm our availability. Let us meet at our Ahmedabad studio this Friday at 4:00 PM to walk through concept options.',
        confirmationType: 'Confirm Availability & Schedule Intro Call',
        repliedAt: '15 Dec 2026, 05:18 PM'
      },
      {
        id: 'INQ-381',
        clientName: 'Parth Trivedi',
        clientEmail: 'parth.t@example.com',
        clientPhone: '+91 98240 00000',
        city: 'Ahmedabad',
        siteLocation: 'Prahladnagar, Ahmedabad',
        scope: 'Commercial Workspace',
        area: '6,100 sq.ft',
        budget: 'INR 1.4 Cr – 1.8 Cr',
        timeline: 'Immediate',
        received: '3 days ago · Smart Filter',
        slaHours: 48,
        expiresAtMs: Date.now() - 4 * 3600 * 1000,
        message: 'Office headquarters fit-out requirement.',
        status: 'Blocked',
        replyMessage: '',
        confirmationType: '',
        repliedAt: ''
      }
    ],
    broadcasts: [],
    activeFollowerFilter: 'all',
    followers: [],
    reviews: []
  };

  function escHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function syncInquiryExpiries() {
    var changed = false;
    var now = Date.now();
    studioState.inquiries.forEach(function (inq) {
      if (inq.status === 'New' && inq.expiresAtMs && now >= inq.expiresAtMs) {
        inq.status = 'Blocked';
        if (studioState.activeInquiryId === inq.id) {
          studioState.activeInquiryId = null;
        }
        changed = true;
      }
    });
    return changed;
  }

  function formatSlaCountdown(inq) {
    if (!inq.expiresAtMs) {
      return { expired: false, urgent: false, shortText: inq.slaHours + 'h SLA', longText: inq.slaHours + 'h SLA window' };
    }
    var diffMs = inq.expiresAtMs - Date.now();
    if (diffMs <= 0) {
      return { expired: true, urgent: true, shortText: '00h 00m left', longText: 'SLA window expired' };
    }
    var totalSec = Math.floor(diffMs / 1000);
    var hrs = Math.floor(totalSec / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var urgent = hrs < 6;
    return {
      expired: false,
      urgent: urgent,
      shortText: pad(hrs) + 'h ' + pad(mins) + 'm ' + pad(secs) + 's left',
      longText: pad(hrs) + 'h ' + pad(mins) + 'm ' + pad(secs) + 's left (' + inq.slaHours + 'h SLA)'
    };
  }

  function updateNotifBadge() {
    var unreadBc = studioState.broadcasts.filter(function (b) { return b.unread; }).length;
    var unreadRev = studioState.reviews.filter(function (r) { return r.unread; }).length;
    var unread = unreadBc + unreadRev;
    var countEl = document.getElementById('dashNotifCount');
    var btnEl = document.getElementById('dashNotifBtn');
    if (countEl) {
      countEl.textContent = String(unread);
      countEl.hidden = unread === 0;
    }
    if (btnEl) {
      btnEl.classList.toggle('is-active', studioState.activeTab === 'notifications');
    }
  }

  function updateStepperUI() {
    var activeIdx = TAB_ORDER.indexOf(studioState.activeTab);
    document.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
      var tab = btn.getAttribute('data-dash-tab');
      var idx = TAB_ORDER.indexOf(tab);
      btn.classList.toggle('is-active', tab === studioState.activeTab);
      btn.classList.toggle('is-done', activeIdx !== -1 && idx < activeIdx);
    });
    updateNotifBadge();
  }

  function scrollMainToTop(smooth) {
    var behavior = smooth ? 'smooth' : 'auto';
    var panel = document.querySelector('.dash-main-panel');
    if (panel) panel.scrollTo({ top: 0, behavior: behavior });
    window.scrollTo({ top: 0, behavior: behavior });
  }

  function goToTab(tab) {
    if (!TAB_PAGES[tab]) return;
    savePersistedState();
    var targetFile = TAB_PAGES[tab];
    var currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (currentFile !== targetFile.toLowerCase()) {
      window.location.href = targetFile;
      return;
    }
    studioState.activeTab = tab;
    updateStepperUI();
    renderActiveTab();
    scrollMainToTop(false);
  }

  function renderFooterActions(backLabel, backAction, nextLabel, nextAction, statusText) {
    return (
      '<div class="dash-actions-row">' +
      '  <button type="button" class="dash-soft-btn" id="dashBackBtn" data-action="' + escHtml(backAction) + '">' + escHtml(backLabel) + '</button>' +
      '  <button type="button" class="dash-primary-btn" id="dashNextBtn" data-action="' + escHtml(nextAction) + '">' + escHtml(nextLabel) + '</button>' +
      '</div>' +
      (statusText
        ? '<div class="auth-status-box is-success" id="dashSavedMsg">' + escHtml(statusText) + '</div>'
        : '<div class="auth-status-box is-success" id="dashSavedMsg" hidden></div>') +
      '<p class="dash-security-note">Protected under ArchSaga Universal Data Policy &bull; Direct email leads only, zero spam calls.</p>'
    );
  }

  function renderOverview() {
    syncInquiryExpiries();
    var feeText = studioState.feeMode === 'ask'
      ? 'Ask for Price'
      : (studioState.currency + ' ' + studioState.feeRate + ' / sq.ft');

    var activeInqCount = studioState.inquiries.filter(function (i) { return i.status === 'New'; }).length;
    var repliedInqCount = studioState.inquiries.filter(function (i) { return i.status === 'Replied'; }).length;
    var blockedInqCount = studioState.inquiries.filter(function (i) { return i.status === 'Blocked'; }).length;
    var totalInqCount = studioState.inquiries.length;

    var checklistItems = [
      {
        done: Boolean(studioState.website && studioState.licenseId),
        doneText: 'Official website (' + studioState.website + ') and statutory license verified.',
        pendingText: 'Pending: Add official website and practice license ID under Profile / Verification.',
        targetTab: 'profile',
        actionLabel: 'Complete'
      },
      {
        done: Boolean(studioState.brief && studioState.brief.trim().length >= 20 && studioState.city),
        doneText: 'Studio brief, city location (' + studioState.city + '), and pricing rules configured.',
        pendingText: 'Pending: Add your Studio Short Brief and city details for client discovery.',
        targetTab: 'profile',
        actionLabel: 'Update Profile'
      },
      {
        done: studioState.projects.length > 0,
        doneText: 'Portfolio published (' + studioState.projects.length + ' projects with builder & media credits).',
        pendingText: 'Pending: Publish at least 1 Portfolio Project to appear in city search results.',
        targetTab: 'projects',
        actionLabel: 'Add Project'
      },
      {
        done: Boolean(studioState.secondaryEmailVerified && studioState.secondaryEmail),
        doneText: 'Secondary recovery email verified (' + studioState.secondaryEmail + ').',
        pendingText: 'Pending: Add & verify a Secondary Recovery Email (protects access if domain or team email changes).',
        targetTab: 'verification',
        actionLabel: 'Add Email'
      },
      {
        done: activeInqCount === 0,
        doneText: 'All active client inquiries responded within the 24 / 48 / 72 hr SLA window.',
        pendingText: 'Pending: ' + activeInqCount + ' active client ' + (activeInqCount === 1 ? 'inquiry awaiting' : 'inquiries awaiting') + ' reply before 24 / 48 / 72 hr auto-forward.',
        targetTab: 'inquiries',
        actionLabel: 'Reply Now'
      }
    ];

    var doneCount = checklistItems.filter(function (c) { return c.done; }).length;

    return (
      '<div class="dash-head">' +
      '  <h1>' + escHtml(studioState.name) + ' &mdash; Studio Overview</h1>' +
      '  <p>Manage how homeowners and builders discover your verified practice across ArchSaga.</p>' +
      '</div>' +

      '<div class="dash-kpi-grid">' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Total Profile Views</span>' +
      '      <span class="dash-status-pill is-verified">+' + escHtml(String(studioState.viewsThisMonth)) + ' this month</span>' +
      '    </div>' +
      '    <div class="dash-kpi-value">' + Number(studioState.totalViews || 0).toLocaleString('en-US') + '</div>' +
      '    <div class="dash-kpi-sub">Directory spotlight &amp; ' + escHtml(studioState.city) + ' searches</div>' +
      '  </div>' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Total Inquiries</span>' +
      (activeInqCount > 0
        ? '<button type="button" class="dash-check-link" data-jump-tab="inquiries">' + activeInqCount + ' awaiting reply</button>'
        : '<span class="dash-status-pill is-verified">All Answered</span>') +
      '    </div>' +
      '    <div class="dash-kpi-value">' + escHtml(String(totalInqCount)) + '</div>' +
      '    <div class="dash-kpi-sub">' + repliedInqCount + ' confirmed &bull; ' + activeInqCount + ' pending &bull; ' + blockedInqCount + ' auto-forwarded</div>' +
      '  </div>' +
      '</div>' +

      '<div class="dash-callout-box">' +
      '  <div class="dash-callout-title">Your live directory listing summary (' + escHtml(studioState.city) + ', ' + escHtml(studioState.country) + '):</div>' +
      '  <ul class="dash-callout-grid">' +
      '    <li>Category: <strong>' + escHtml(studioState.category) + '</strong></li>' +
      '    <li>Pricing: <strong>' + escHtml(feeText) + '</strong></li>' +
      '    <li>Published Projects: <strong>' + studioState.projects.length + ' listed</strong></li>' +
      '    <li>Followers: <strong>' + studioState.followers.length + ' members</strong></li>' +
      '    <li>Backup Recovery Email: <strong>' + (studioState.secondaryEmailVerified ? escHtml(studioState.secondaryEmail) : 'Not Verified Yet') + '</strong></li>' +
      '  </ul>' +
      '</div>' +

      '<div class="dash-split-guide">' +
      '  <div>' +
      '    <h2>Your public studio profile</h2>' +
      '    <p>Check how clients see your studio logo, services, and builder-linked projects before contacting you by email.</p>' +
      '    <div style="margin-top:14px;">' +
      '      <a href="../architect.html" class="dash-soft-btn">Preview Public Page</a>' +
      '    </div>' +
      '  </div>' +
      '  <div class="dash-guide-thumb">' +
      '    <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80" alt="Featured residential project preview" />' +
      '    <span class="dash-guide-badge">' + escHtml(studioState.city) + ' Directory</span>' +
      '  </div>' +
      '</div>' +

      '<div>' +
      '  <div class="dash-checklist-head">' +
      '    <h3>Important Studio Checklist</h3>' +
      '    <span class="dash-status-pill ' + (doneCount === checklistItems.length ? 'is-verified' : 'is-urgent') + '">' + doneCount + ' of ' + checklistItems.length + ' Completed</span>' +
      '  </div>' +
      '  <ul class="dash-checklist-list">' +
      checklistItems.map(function (item) {
        return (
          '<li class="dash-check-item ' + (item.done ? 'is-done' : 'is-pending') + '">' +
          '  <span class="dash-check-main">' +
          '    <span class="dash-check-icon" aria-hidden="true">' + (item.done ? '&#10003;' : '!') + '</span>' +
          '    <span class="dash-check-text">' + escHtml(item.done ? item.doneText : item.pendingText) + '</span>' +
          '  </span>' +
          (item.done
            ? '<span class="dash-status-pill is-verified">Done</span>'
            : '<button type="button" class="dash-check-link" data-jump-tab="' + escHtml(item.targetTab) + '">' + escHtml(item.actionLabel) + '</button>') +
          '</li>'
        );
      }).join('') +
      '  </ul>' +
      '</div>' +

      renderFooterActions('Back to Directory', 'dir', 'Continue to Profile', 'next:profile')
    );
  }

  function renderProfile(savedMsg) {
    return (
      '<div class="dash-head">' +
      '  <h1>Studio Profile Details</h1>' +
      '  <p>Update your studio name, logo, location, and license information shown across the directory.</p>' +
      '</div>' +

      '<div class="studio-modal-form">' +
      '  <div class="studio-form-grid studio-form-grid-2">' +
      '    <div class="studio-field">' +
      '      <label for="dashStudioName">Studio / Firm Name</label>' +
      '      <input id="dashStudioName" type="text" value="' + escHtml(studioState.name) + '" />' +
      '    </div>' +
      '    <div class="studio-field">' +
      '      <label for="dashOwnerName">Principal / Contact Name</label>' +
      '      <input id="dashOwnerName" type="text" value="' + escHtml(studioState.owner) + '" />' +
      '    </div>' +
      '  </div>' +

      '  <div class="studio-form-grid studio-form-grid-2">' +
      '    <div class="studio-field">' +
      '      <label for="dashCategory">Discipline</label>' +
      '      <select id="dashCategory">' +
      '        <option value="Architect"' + (studioState.category === 'Architect' ? ' selected' : '') + '>Authorised Architect</option>' +
      '        <option value="Interior Designer"' + (studioState.category === 'Interior Designer' ? ' selected' : '') + '>Interior Designer</option>' +
      '        <option value="Supplier"' + (studioState.category === 'Supplier' ? ' selected' : '') + '>Material Supplier / Furniture Store</option>' +
      '      </select>' +
      '    </div>' +
      '    <div class="studio-field">' +
      '      <label for="dashLicenseId">License / Tax ID (Optional)</label>' +
      '      <input id="dashLicenseId" type="text" value="' + escHtml(studioState.licenseId) + '" />' +
      '    </div>' +
      '  </div>' +

      '  <div class="studio-form-grid studio-form-grid-2">' +
      '    <div class="studio-field">' +
      '      <label for="dashCity">City</label>' +
      '      <input id="dashCity" type="text" value="' + escHtml(studioState.city) + '" />' +
      '    </div>' +
      '    <div class="studio-field">' +
      '      <label for="dashCountry">Country</label>' +
      '      <input id="dashCountry" type="text" value="' + escHtml(studioState.country) + '" />' +
      '    </div>' +
      '  </div>' +

      '  <div class="studio-field">' +
      '    <label for="dashWebsite">Official Website</label>' +
      '    <input id="dashWebsite" type="url" value="' + escHtml(studioState.website) + '" />' +
      '  </div>' +

      '  <div class="studio-field">' +
      '    <label for="dashStudioBrief">About Studio / Short Brief</label>' +
      '    <textarea id="dashStudioBrief" rows="4" maxlength="450" placeholder="Share a concise overview of your practice, design philosophy, and signature project types...">' + escHtml(studioState.brief) + '</textarea>' +
      '    <p class="studio-help-text">Shown on your public profile and city directory listing (max 450 characters).</p>' +
      '  </div>' +

      '  <div class="studio-logo-upload-card">' +
      '    <div class="studio-logo-preview-box">' +
      '      <img id="dashLogoPreview" src="' + escHtml(studioState.logoUrl) + '" alt="Studio Logo" />' +
      '    </div>' +
      '    <div class="studio-logo-upload-info">' +
      '      <span class="studio-logo-upload-title">Update Brand Logo</span>' +
      '      <p class="studio-help-text">Landscape PNG or WebP displayed across homepage city grid and spotlight.</p>' +
      '      <div>' +
      '        <input type="file" id="dashLogoInput" accept="image/png,image/jpeg,image/webp" class="studio-file-input" />' +
      '        <button type="button" class="dash-soft-btn" id="dashUploadLogoBtn">Replace Logo</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      renderFooterActions('Back', 'next:overview', 'Save & Continue', 'save-profile:pricing', savedMsg)
    );
  }

  function renderPricing(savedMsg) {
    var availableServices = [
      'Architectural Design',
      'Interior Architecture',
      'Landscape Design',
      'Urban Planning',
      'Turnkey Execution',
      '3D BIM Modeling'
    ];
    return (
      '<div class="dash-head">' +
      '  <h1>Pricing &amp; Services</h1>' +
      '  <p>Choose whether clients see a starting rate per sq.ft or an Ask for Price label on your listing.</p>' +
      '</div>' +

      '<div class="studio-modal-form">' +
      '  <div class="studio-form-grid studio-form-grid-2">' +
      '    <div class="studio-field">' +
      '      <label for="dashFeeMode">Pricing Visibility</label>' +
      '      <select id="dashFeeMode">' +
      '        <option value="open"' + (studioState.feeMode === 'open' ? ' selected' : '') + '>Open Rate (/ sq.ft)</option>' +
      '        <option value="ask"' + (studioState.feeMode === 'ask' ? ' selected' : '') + '>Ask for Price</option>' +
      '      </select>' +
      '    </div>' +
      '    <div class="studio-field" id="dashRateFieldWrap"' + (studioState.feeMode === 'ask' ? ' style="opacity:0.45;"' : '') + '>' +
      '      <label for="dashFeeRate">Rate (' + escHtml(studioState.currency) + ' / sq.ft)</label>' +
      '      <input id="dashFeeRate" type="number" min="0" value="' + escHtml(studioState.feeRate) + '"' + (studioState.feeMode === 'ask' ? ' disabled' : '') + ' />' +
      '    </div>' +
      '  </div>' +

      '  <div class="studio-field">' +
      '    <span class="studio-group-label">Services Offered</span>' +
      '    <div class="studio-service-pills">' +
      availableServices.map(function (svc) {
        var checked = studioState.services.indexOf(svc) !== -1;
        return '<label class="service-pill-option"><input type="checkbox" name="dashServices" value="' + escHtml(svc) + '"' + (checked ? ' checked' : '') + ' /><span>' + escHtml(svc) + '</span></label>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>' +

      renderFooterActions('Back', 'next:profile', 'Save & Continue', 'save-pricing:projects', savedMsg)
    );
  }

  function renderProjects(savedMsg) {
    var rate = getCountryMediaRate();
    var imgPriceLabel = formatMediaFee(rate.images10, rate) + ' / 10 Images';
    var vidPriceLabel = formatMediaFee(rate.video1, rate) + ' / 1 Video';

    var editingProj = null;
    if (studioState.editingProjectId) {
      studioState.projects.forEach(function (item) {
        if (item.id === studioState.editingProjectId) editingProj = item;
      });
    }

    var isEdit = !!editingProj;
    var locAreaVal = isEdit ? [editingProj.location, editingProj.area].filter(Boolean).join(' · ') : '';
    var hasExtraImg = isEdit && !!editingProj.hasExtraImages;
    var hasVid = isEdit && !!editingProj.hasVideo;
    var initCharge = (hasExtraImg ? Number(rate.images10 || 0) : 0) + (hasVid ? Number(rate.video1 || 0) : 0);
    var initChargeText = initCharge > 0 ? (formatMediaFee(initCharge, rate) + ' (' + rate.code + ')') : 'Free (1 Cover Image)';

    return (
      '<div class="dash-head">' +
      '  <h1>Portfolio Projects &amp; Builder Credits</h1>' +
      '  <p>Each project includes 1 free cover image. Optional extra gallery images and walkthrough videos follow ' + escHtml(studioState.country) + ' pricing set by ArchSaga Admin.</p>' +
      '</div>' +

      '<div class="dash-callout-box">' +
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
      '    <div class="dash-callout-title">' + (isEdit ? ('Edit Project: ' + escHtml(editingProj.title)) : 'Add New Project') + '</div>' +
      (isEdit ? '<button type="button" class="dash-soft-btn" id="dashCancelEditProjBtn">Cancel Edit</button>' : '') +
      '  </div>' +
      '  <div class="studio-form-grid studio-form-grid-2">' +
      '    <div class="studio-field">' +
      '      <label for="newProjTitle">Project Title <span class="req-star">*</span></label>' +
      '      <input id="newProjTitle" type="text" value="' + escHtml(isEdit ? editingProj.title : '') + '" placeholder="e.g. Veranda Courtyard Villa" />' +
      '    </div>' +
      '    <div class="studio-field">' +
      '      <label for="newProjLocation">Location &amp; Area</label>' +
      '      <input id="newProjLocation" type="text" value="' + escHtml(locAreaVal) + '" placeholder="e.g. Sindhu Bhavan Rd · 5,200 sq.ft" />' +
      '    </div>' +
      '  </div>' +
      '  <div class="studio-field">' +
      '    <label for="newProjBuilder">Real Estate Builder / Developer Credit</label>' +
      '    <select id="newProjBuilder">' +
      BUILDER_OPTIONS.map(function (b) {
        var sel = isEdit && editingProj.builder === b ? ' selected' : '';
        return '<option value="' + escHtml(b) + '"' + sel + '>' + escHtml(b) + '</option>';
      }).join('') +
      '    </select>' +
      '  </div>' +

      '  <div class="studio-logo-upload-card">' +
      '    <div class="studio-logo-preview-box">' +
      (isEdit && editingProj.coverUrl
        ? '<img id="newProjCoverPreview" src="' + escHtml(editingProj.coverUrl) + '" alt="Cover preview" />' +
          '<span class="studio-logo-placeholder is-hidden" id="newProjCoverPlaceholder">COVER</span>'
        : '<img id="newProjCoverPreview" class="is-hidden" alt="Cover preview" />' +
          '<span class="studio-logo-placeholder" id="newProjCoverPlaceholder">COVER</span>') +
      '    </div>' +
      '    <div class="studio-logo-upload-info">' +
      '      <span class="studio-logo-upload-title">Project Cover Image (1 Image) <span class="studio-req-badge">Included Free</span></span>' +
      '      <p class="studio-help-text">Upload 1 primary photo representing this built project (JPG, PNG, WEBP).</p>' +
      '      <div>' +
      '        <input type="file" id="newProjCoverFile" accept="image/png,image/jpeg,image/webp" class="studio-file-input" />' +
      '        <button type="button" class="dash-soft-btn" id="newProjCoverBtn">' + (isEdit ? 'Change Cover Image' : 'Upload 1 Image') + '</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="dash-addon-card' + (hasExtraImg ? ' is-selected' : '') + '" id="extraImagesCard">' +
      '    <label class="dash-addon-head" for="newProjExtraImagesToggle">' +
      '      <span class="dash-addon-check">' +
      '        <input type="checkbox" id="newProjExtraImagesToggle"' + (hasExtraImg ? ' checked' : '') + ' />' +
      '        <span>Add up to 10 Extra Project Images</span>' +
      '      </span>' +
      '      <span class="dash-addon-price">' + escHtml(imgPriceLabel) + '</span>' +
      '    </label>' +
      '    <div id="newProjExtraImagesWrap"' + (hasExtraImg ? '' : ' class="is-hidden"') + '>' +
      '      <input type="file" id="newProjExtraImagesFile" accept="image/png,image/jpeg,image/webp" multiple />' +
      '      <p class="studio-help-text" style="margin-top:4px;" id="newProjExtraImagesCount">Select up to 10 gallery images.</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="dash-addon-card' + (hasVid ? ' is-selected' : '') + '" id="extraVideoCard">' +
      '    <label class="dash-addon-head" for="newProjVideoToggle">' +
      '      <span class="dash-addon-check">' +
      '        <input type="checkbox" id="newProjVideoToggle"' + (hasVid ? ' checked' : '') + ' />' +
      '        <span>Add 1 Project Walkthrough Video</span>' +
      '      </span>' +
      '      <span class="dash-addon-price">' + escHtml(vidPriceLabel) + '</span>' +
      '    </label>' +
      '    <div id="newProjVideoWrap"' + (hasVid ? '' : ' class="is-hidden"') + '>' +
      '      <input type="file" id="newProjVideoFile" accept="video/mp4,video/webm" />' +
      '      <p class="studio-help-text" style="margin-top:4px;">MP4 / WebM walkthrough clip.</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="dash-addon-total">' +
      '    <span>Media Add-on Charge (' + escHtml(studioState.country) + ' &mdash; admin configurable)</span>' +
      '    <strong id="newProjMediaTotal">' + escHtml(initChargeText) + '</strong>' +
      '  </div>' +

      '  <div class="dpdp-consent-box">' +
      '    <label class="dpdp-consent-label" for="newProjPolicyCheckbox">' +
      '      <input type="checkbox" id="newProjPolicyCheckbox"' + (isEdit ? ' checked' : '') + ' />' +
      '      <span>I confirm all uploaded project photos and videos belong to our studio, accurate builder credits are provided, and this listing complies with ArchSaga&rsquo;s <a href="../terms-and-conditions.html" target="_blank" rel="noopener">Terms &amp; Policy</a>.</span>' +
      '    </label>' +
      '  </div>' +

      '  <div class="studio-form-alert is-hidden" id="dashProjAlert" role="alert"></div>' +
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
      '    <button type="button" class="dash-soft-btn" id="dashAddProjectBtn">' + (isEdit ? 'Update Project' : '+ Add Project to Portfolio') + '</button>' +
      (isEdit ? '<button type="button" class="dash-delete-btn" id="dashDeleteEditingProjBtn">Delete Project</button>' : '') +
      '  </div>' +
      '</div>' +

      '<div class="dash-cards-list">' +
      '<div class="dash-callout-title">Published Portfolio Projects (' + studioState.projects.length + ')</div>' +
      (studioState.projects.length
        ? studioState.projects.map(function (p) {
            return (
              '<article class="dash-list-card">' +
              '  <div class="dash-proj-row">' +
              '    <img class="dash-proj-thumb" src="' + escHtml(p.coverUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80') + '" alt="' + escHtml(p.title) + '" />' +
              '    <div>' +
              '      <h4>' + escHtml(p.title) + '</h4>' +
              '      <p>' + escHtml(p.location) + (p.area ? ' &bull; ' + escHtml(p.area) : '') + ' &bull; ' + escHtml(p.builder) + '</p>' +
              '      <p style="font-size:12px;">' + escHtml(p.mediaSummary || '1 Cover Image') + '</p>' +
              '    </div>' +
              '  </div>' +
              '  <div class="dash-card-actions">' +
              '    <span class="dash-status-pill">' + escHtml(p.typology) + '</span>' +
              '    <button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 14px;font-size:12.5px;" data-edit-proj="' + escHtml(p.id) + '">Edit</button>' +
              '  </div>' +
              '</article>'
            );
          }).join('')
        : '<div class="dash-callout-box"><p class="studio-help-text">No projects listed yet. Add your first project above.</p></div>') +
      '</div>' +

      renderFooterActions('Back', 'next:pricing', 'Continue to Inquiries', 'next:inquiries', savedMsg)
    );
  }

  function renderInquiries(savedMsg) {
    syncInquiryExpiries();
    var activeInq = null;
    if (studioState.activeInquiryId) {
      studioState.inquiries.forEach(function (item) {
        if (item.id === studioState.activeInquiryId && item.status !== 'Blocked') {
          activeInq = item;
        }
      });
    }

    var viewerHtml = '';
    if (activeInq) {
      var isNewActive = activeInq.status === 'New';
      var slaInfo = formatSlaCountdown(activeInq);
      viewerHtml = (
        '<div class="dash-inq-viewer" id="dashInqViewer">' +
        '  <div class="dash-inq-viewer-head">' +
        '    <div>' +
        '      <h3>' + escHtml(activeInq.id) + ' &mdash; ' + escHtml(activeInq.clientName) + '</h3>' +
        '      <p class="dash-inq-viewer-sub">' + escHtml(activeInq.scope) + ' &bull; ' + escHtml(activeInq.received) + '</p>' +
        '    </div>' +
        '    <div class="dash-card-actions">' +
        (isNewActive
          ? '<span class="dash-status-pill ' + (slaInfo.urgent ? 'is-urgent' : 'is-verified') + '" data-inq-countdown="' + escHtml(activeInq.id) + '" data-countdown-mode="long">' + escHtml(slaInfo.longText) + '</span>'
          : '<span class="dash-status-pill is-verified">Confirmed &bull; Auto-forward Cancelled</span>') +
        '      <button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 14px;font-size:12.5px;" id="dashCloseInqBtn">Close</button>' +
        '    </div>' +
        '  </div>' +

        '  <div class="dash-inq-meta-grid">' +
        '    <div class="dash-inq-meta-item"><span>Site Location</span><strong>' + escHtml(activeInq.siteLocation || activeInq.city) + '</strong></div>' +
        '    <div class="dash-inq-meta-item"><span>Project Area</span><strong>' + escHtml(activeInq.area) + '</strong></div>' +
        '    <div class="dash-inq-meta-item"><span>Estimated Budget</span><strong>' + escHtml(activeInq.budget || 'Upon Discussion') + '</strong></div>' +
        '    <div class="dash-inq-meta-item"><span>Target Timeline</span><strong>' + escHtml(activeInq.timeline || 'Flexible') + '</strong></div>' +
        '    <div class="dash-inq-meta-item"><span>Client Email</span><strong>' + escHtml(activeInq.clientEmail) + '</strong></div>' +
        '    <div class="dash-inq-meta-item"><span>Client Phone</span><strong>' + escHtml(activeInq.clientPhone) + '</strong></div>' +
        '  </div>' +

        '  <div class="dash-inq-msg-box">' +
        '    <span class="dash-inq-msg-label">Client Brief &amp; Message</span>' +
        escHtml(activeInq.message) +
        '  </div>' +

        (isNewActive
          ? (
              '<div class="studio-modal-form">' +
              '  <div class="studio-field">' +
              '    <label for="dashInqConfirmType">Client Confirmation Action</label>' +
              '    <select id="dashInqConfirmType">' +
              '      <option value="Confirm Availability &amp; Accept Brief">Confirm Availability &amp; Accept Brief</option>' +
              '      <option value="Confirm &amp; Request Site Visit">Confirm &amp; Request Site Visit</option>' +
              '      <option value="Confirm &amp; Schedule Intro Call">Confirm &amp; Schedule Intro Call</option>' +
              '    </select>' +
              '  </div>' +
              '  <div class="studio-field">' +
              '    <label for="dashInqReplyText">Reply Message to ' + escHtml(activeInq.clientName) + '</label>' +
              '    <textarea id="dashInqReplyText" rows="4" placeholder="Introduce your practice, confirm availability for this ' + escHtml(activeInq.scope) + ' brief, and propose next steps or meeting slots..."></textarea>' +
              '  </div>' +
              '  <div class="dpdp-consent-box">' +
              '    <label class="dpdp-consent-label" for="dashInqConfirmCheck">' +
              '      <input type="checkbox" id="dashInqConfirmCheck" checked />' +
              '      <span>Send direct email confirmation to client and lock this inquiry (stops ' + activeInq.slaHours + 'h auto-forwarding).</span>' +
              '    </label>' +
              '  </div>' +
              '  <div class="studio-form-alert is-hidden" id="dashInqAlert" role="alert"></div>' +
              '  <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
              '    <button type="button" class="dash-primary-btn" style="min-height:42px;padding:8px 22px;" id="dashSendInqReplyBtn">Send Reply &amp; Confirm Client</button>' +
              '  </div>' +
              '</div>'
            )
          : (
              '<div class="dash-inq-reply-receipt">' +
              '  <div class="dash-inq-reply-receipt-meta">Confirmation Sent to Client &bull; ' + escHtml(activeInq.confirmationType || 'Confirmed') + ' (' + escHtml(activeInq.repliedAt || 'Recorded') + ')</div>' +
              '  <div>' + escHtml(activeInq.replyMessage) + '</div>' +
              '</div>'
            )) +
        '</div>'
      );
    }

    return (
      '<div class="dash-head">' +
      '  <h1>Client Inquiries</h1>' +
      '  <p>Structured project briefs sent directly to ' + escHtml(studioState.email) + '.</p>' +
      '</div>' +

      '<div class="dash-sla-banner">' +
      '  <div>' +
      '    <strong>Fast-Response Rule (24 / 48 / 72 Hours):</strong> View and confirm client inquiries before their response window expires. Missed inquiries automatically forward to another verified practice and are permanently <strong>Blocked</strong> here.' +
      '  </div>' +
      '</div>' +

      viewerHtml +

      '<div class="dash-cards-list">' +
      studioState.inquiries.map(function (inq) {
        var isBlocked = inq.status === 'Blocked';
        var isReplied = inq.status === 'Replied';
        var sla = formatSlaCountdown(inq);

        if (isBlocked) {
          return (
            '<article class="dash-list-card is-blocked" aria-disabled="true">' +
            '  <div>' +
            '    <h4>' + escHtml(inq.clientName) + ' &mdash; ' + escHtml(inq.scope) + '</h4>' +
            '    <p>' + escHtml(inq.city) + ' &bull; ' + escHtml(inq.area) + ' &bull; ' + escHtml(inq.slaHours) + 'h SLA expired &mdash; auto-forwarded to another practice.</p>' +
            '  </div>' +
            '  <div class="dash-card-actions">' +
            '    <span class="dash-status-pill is-blocked">Auto-Forwarded</span>' +
            '    <button type="button" class="dash-blocked-btn" disabled aria-disabled="true">Blocked</button>' +
            '  </div>' +
            '</article>'
          );
        }

        return (
          '<article class="dash-list-card">' +
          '  <div>' +
          '    <h4>' + escHtml(inq.clientName) + ' &mdash; ' + escHtml(inq.scope) + '</h4>' +
          '    <p>' + escHtml(inq.city) + ' &bull; ' + escHtml(inq.area) + ' &bull; ' + escHtml(inq.received) + ' &bull; ' + escHtml(inq.slaHours) + 'h SLA</p>' +
          '  </div>' +
          '  <div class="dash-card-actions">' +
          (isReplied
            ? '<span class="dash-status-pill is-verified">Confirmed</span>'
            : '<span class="dash-status-pill ' + (sla.urgent ? 'is-urgent' : 'is-verified') + '" data-inq-countdown="' + escHtml(inq.id) + '" data-countdown-mode="short">' + escHtml(sla.shortText) + '</span>') +
          '    <button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 14px;font-size:12.5px;" data-view-inq="' + escHtml(inq.id) + '">' + (isReplied ? 'View Confirmation' : 'View Message') + '</button>' +
          '  </div>' +
          '</article>'
        );
      }).join('') +
      '</div>' +

      renderFooterActions('Back', 'next:projects', 'Continue to Client Reviews', 'next:reviews', savedMsg)
    );
  }

  function renderReviews(savedMsg) {
    var approved = studioState.reviews.filter(function (r) { return r.status === 'Approved'; });
    var pending = studioState.reviews.filter(function (r) { return r.status !== 'Approved'; });
    var reqDelCount = studioState.reviews.filter(function (r) { return r.deleteRequested; }).length;
    var ratingSum = approved.reduce(function (acc, r) { return acc + Number(r.rating || 5); }, 0);
    var avgRating = approved.length ? (ratingSum / approved.length).toFixed(1) : '—';

    return (
      '<div class="dash-head">' +
      '  <h1>Client Reviews (Read-Only)</h1>' +
      '  <p>Only Gmail-verified clients can submit reviews. Pending reviews appear here before Superadmin approval; approved reviews can be flagged for removal if improper.</p>' +
      '</div>' +

      '<div class="dash-kpi-grid">' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Approved Public Rating</span>' +
      '      <span class="dash-status-pill is-verified">' + approved.length + ' Live</span>' +
      '    </div>' +
      '    <div class="dash-kpi-value">' + (approved.length ? ('&#9733; ' + escHtml(avgRating) + ' / 5.0') : 'No Live Rating') + '</div>' +
      '    <div class="dash-kpi-sub">Calculated only from Superadmin-approved reviews</div>' +
      '  </div>' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Moderation &amp; Flags</span>' +
      '      <span class="dash-status-pill ' + (pending.length ? 'is-urgent' : 'is-verified') + '">' + pending.length + ' Pending Admin</span>' +
      '    </div>' +
      '    <div class="dash-kpi-value">' + studioState.reviews.length + ' Total</div>' +
      '    <div class="dash-kpi-sub">' + pending.length + ' awaiting approval &bull; ' + reqDelCount + ' delete request' + (reqDelCount === 1 ? '' : 's') + '</div>' +
      '  </div>' +
      '</div>' +

      '<div class="dash-cards-list">' +
      (studioState.reviews.length ? studioState.reviews.map(function (rev) {
        var isApproved = rev.status === 'Approved';
        var isEditingReq = isApproved && !rev.deleteRequested && studioState.activeDeleteReviewId === rev.id;
        var stars = '';
        for (var i = 0; i < 5; i++) {
          stars += i < Number(rev.rating || 5) ? '&#9733;' : '&#9734;';
        }

        var actionHtml = '';
        if (!isApproved) {
          actionHtml =
            '<span class="dash-review-readonly-note">Read-only &bull; Awaiting Superadmin review (hidden on public profile until approved)</span>' +
            '<span class="dash-status-pill is-urgent">Pending Superadmin Approval</span>';
        } else if (rev.deleteRequested) {
          actionHtml =
            '<span class="dash-review-readonly-note">Flagged reason: <strong>' + escHtml(rev.deleteReason) + '</strong></span>' +
            '<span class="dash-status-pill is-blocked">Delete Requested</span>';
        } else {
          actionHtml =
            '<span class="dash-review-readonly-note">Read-only &bull; Live on public studio profile</span>' +
            '<div class="dash-card-actions">' +
            '  <span class="dash-status-pill is-verified">Approved</span>' +
            '  <button type="button" class="dash-danger-btn" data-req-del-rev="' + escHtml(rev.id) + '">Request to Delete</button>' +
            '</div>';
        }

        var reqBoxHtml = '';
        if (isEditingReq) {
          reqBoxHtml = (
            '<div class="dash-review-req-box">' +
            '  <div class="studio-field">' +
            '    <label for="dashRevDelReason">Reason to Request Removal from Superadmin</label>' +
            '    <select id="dashRevDelReason">' +
            '      <option value="Fake / Never worked with this client">Fake / Never worked with this client</option>' +
            '      <option value="Improper, abusive or defamatory content">Improper, abusive or defamatory content</option>' +
            '      <option value="Wrong studio or unrelated project tagged">Wrong studio or unrelated project tagged</option>' +
            '      <option value="Spam or promotional content">Spam or promotional content</option>' +
            '    </select>' +
            '  </div>' +
            '  <div class="studio-field">' +
            '    <label for="dashRevDelNote">Details for Superadmin Moderation Team (Required)</label>' +
            '    <textarea id="dashRevDelNote" rows="2" placeholder="Explain briefly why this review is improper or inaccurate..."></textarea>' +
            '  </div>' +
            '  <div class="studio-form-alert is-hidden" id="dashRevDelAlert" role="alert"></div>' +
            '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '    <button type="button" class="dash-danger-solid-btn" id="dashSendRevDelBtn">Submit Delete Request</button>' +
            '    <button type="button" class="dash-soft-btn" id="dashCancelRevDelBtn">Cancel</button>' +
            '  </div>' +
            '</div>'
          );
        }

        return (
          '<article class="dash-review-card' + (!isApproved ? ' is-pending' : '') + '">' +
          '  <div class="dash-review-top">' +
          '    <div>' +
          '      <h4>' + escHtml(rev.author) + '</h4>' +
          '      <p class="dash-review-meta">Gmail Verified (' + escHtml(rev.gmail) + ') &bull; ' + escHtml(rev.project) + ' &bull; ' + escHtml(rev.date) + '</p>' +
          '    </div>' +
          '    <span class="dash-review-stars">' + stars + ' (' + Number(rev.rating || 5).toFixed(1) + ')</span>' +
          '  </div>' +
          '  <p class="dash-review-body">&ldquo;' + escHtml(rev.text) + '&rdquo;</p>' +
          '  <div class="dash-review-foot">' + actionHtml + '</div>' +
          reqBoxHtml +
          '</article>'
        );
      }).join('') : '<div class="dash-empty-state" style="padding:28px;border:1px dashed var(--dash-border,#d8d8d0);border-radius:12px;text-align:center;color:var(--dash-muted,#666);">No client reviews yet. Gmail-verified client reviews submitted on your public profile will appear here.</div>') +
      '</div>' +

      renderFooterActions('Back', 'next:inquiries', 'Continue to Followers', 'next:followers', savedMsg)
    );
  }

  function renderFollowers(savedMsg) {
    var allFollowers = studioState.followers || [];
    var filter = studioState.activeFollowerFilter || 'all';
    var newCount = allFollowers.filter(function (f) { return f.isNew; }).length;
    var clientCount = allFollowers.filter(function (f) { return f.group === 'client'; }).length;
    var tradeCount = allFollowers.filter(function (f) { return f.group === 'trade'; }).length;

    var visible = allFollowers.filter(function (f) {
      if (filter === 'new') return f.isNew;
      if (filter === 'client') return f.group === 'client';
      if (filter === 'trade') return f.group === 'trade';
      return true;
    });

    var filtersHtml = [
      { id: 'all', label: 'All (' + allFollowers.length + ')' },
      { id: 'new', label: 'New (' + newCount + ')' },
      { id: 'client', label: 'Clients (' + clientCount + ')' },
      { id: 'trade', label: 'Builders & Trade (' + tradeCount + ')' }
    ].map(function (item) {
      return (
        '<button type="button" class="dash-follower-filter-btn' + (filter === item.id ? ' is-active' : '') + '" data-follower-filter="' + item.id + '">' +
        escHtml(item.label) +
        '</button>'
      );
    }).join('');

    var listHtml = visible.length
      ? visible.map(function (f) {
          return (
            '<article class="dash-follower-card' + (f.isNew ? ' is-new' : '') + '">' +
            '  <div class="dash-follower-main">' +
            '    <span class="dash-follower-avatar" aria-hidden="true">' + escHtml(f.initials || f.name.slice(0, 2).toUpperCase()) + '</span>' +
            '    <div class="dash-follower-info">' +
            '      <div class="dash-follower-name-row">' +
            '        <h4>' + escHtml(f.name) + '</h4>' +
            (f.verified ? '<span class="dash-status-pill is-verified">Verified</span>' : '') +
            (f.isNew ? '<span class="dash-status-pill is-urgent">New</span>' : '') +
            '      </div>' +
            '      <p class="dash-follower-meta">' + escHtml(f.role) + ' &bull; ' + escHtml(f.city) + ' &bull; Followed ' + escHtml(f.followedDate) + '</p>' +
            '      <span class="dash-follower-source">Source: ' + escHtml(f.source) + '</span>' +
            '    </div>' +
            '  </div>' +
            '</article>'
          );
        }).join('')
      : '<div class="dash-callout-box"><p class="dash-muted" style="margin:0;">No followers match this filter yet.</p></div>';

    return (
      '<div class="dash-head">' +
      '  <h1>Followers</h1>' +
      '  <p>See which homeowners, real estate builders, and industry members follow your studio from your public ArchSaga profile.</p>' +
      '</div>' +

      '<div class="dash-kpi-grid">' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Total Followers</span>' +
      '      <span class="dash-status-pill is-verified">+' + newCount + ' recent</span>' +
      '    </div>' +
      '    <div class="dash-kpi-value">' + allFollowers.length + ' Members</div>' +
      '    <div class="dash-kpi-sub">Synced with the Follow button on your public studio profile</div>' +
      '  </div>' +
      '  <div class="dash-kpi-card">' +
      '    <div class="dash-kpi-top">' +
      '      <span class="dash-kpi-label">Follower Breakdown</span>' +
      '      <span class="dash-status-pill is-verified">Active Reach</span>' +
      '    </div>' +
      '    <div class="dash-kpi-value">' + clientCount + ' Clients / ' + tradeCount + ' Trade</div>' +
      '    <div class="dash-kpi-sub">Homeowners, builders, designers &amp; material partners</div>' +
      '  </div>' +
      '</div>' +

      '<div class="dash-follower-filter-row" role="group" aria-label="Filter followers">' +
      filtersHtml +
      '</div>' +

      '<div class="dash-cards-list">' +
      listHtml +
      '</div>' +

      renderFooterActions('Back', 'next:reviews', 'Continue to Verification', 'next:verification', savedMsg)
    );
  }

  function renderVerification(savedMsg) {
    var ec = studioState.emailChangeFlow;
    var sc = studioState.secondaryFlow;

    var primarySubHtml = '';
    if (ec.step === 'form') {
      primarySubHtml = (
        '<div class="dash-inline-subpanel">' +
        '  <div class="studio-form-grid studio-form-grid-2">' +
        '    <div class="studio-field">' +
        '      <label for="dashChangeEmailReason">Reason for Email Update</label>' +
        '      <select id="dashChangeEmailReason">' +
        '        <option value="Transfer from Team/Info Email to Principal Owner"' + (ec.reason.indexOf('Team') !== -1 ? ' selected' : '') + '>Pre-seeded team email &rarr; Principal owner</option>' +
        '        <option value="Studio Website / Domain Changed or Closed"' + (ec.reason.indexOf('Website') !== -1 ? ' selected' : '') + '>Studio website / domain changed or closed</option>' +
        '        <option value="Update Primary Google / Login Inbox"' + (ec.reason.indexOf('Google') !== -1 ? ' selected' : '') + '>Update primary login &amp; lead inbox</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="studio-field">' +
        '      <label for="dashNewPrimaryEmail">New Registered Email</label>' +
        '      <input type="email" id="dashNewPrimaryEmail" placeholder="principal@newstudio.com" value="' + escHtml(ec.pendingEmail) + '" />' +
        '    </div>' +
        '  </div>' +
        '  <div class="studio-field">' +
        '    <label for="dashNewWebsiteInput">Updated Official Website (Optional &mdash; fill if your old website changed)</label>' +
        '    <input type="url" id="dashNewWebsiteInput" placeholder="https://newstudio.com" value="' + escHtml(ec.newWebsite || studioState.website) + '" />' +
        '  </div>' +
        '  <p class="studio-help-text">Useful when ArchSaga admin activated your listing from a shared team inbox (<code>studio@</code> / <code>info@</code>) or when your practice moves to a new domain.</p>' +
        '  <div class="studio-form-alert is-hidden" id="dashPrimaryEmailAlert" role="alert"></div>' +
        '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '    <button type="button" class="dash-primary-btn" style="min-height:40px;padding:8px 20px;" id="dashSendPrimaryOtpBtn">Send Verification OTP</button>' +
        '    <button type="button" class="dash-soft-btn" id="dashCancelPrimaryEmailBtn">Cancel</button>' +
        '  </div>' +
        '</div>'
      );
    } else if (ec.step === 'otp') {
      primarySubHtml = (
        '<div class="dash-inline-subpanel">' +
        (ec.statusNotice ? '<div class="auth-status-box is-success">' + escHtml(ec.statusNotice) + '</div>' : '') +
        '  <div class="studio-field">' +
        '    <label for="dashPrimaryOtpInput">Enter 6-Digit OTP sent to ' + escHtml(ec.pendingEmail) + '</label>' +
        '    <div class="dash-otp-row">' +
        '      <input type="text" id="dashPrimaryOtpInput" class="dash-otp-input" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="000000" />' +
        '      <button type="button" class="dash-soft-btn" id="dashResendPrimaryOtpBtn"' + (ec.resendSeconds > 0 ? ' disabled' : '') + '>' +
        (ec.resendSeconds > 0 ? ('Resend in ' + ec.resendSeconds + 's') : 'Resend OTP') +
        '      </button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="studio-form-alert is-hidden" id="dashPrimaryEmailAlert" role="alert"></div>' +
        '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '    <button type="button" class="dash-primary-btn" style="min-height:40px;padding:8px 20px;" id="dashVerifyPrimaryOtpBtn">Verify OTP &amp; Switch Email</button>' +
        '    <button type="button" class="dash-soft-btn" id="dashCancelPrimaryEmailBtn">Cancel</button>' +
        '  </div>' +
        '</div>'
      );
    }

    var secondarySubHtml = '';
    if (sc.step === 'form') {
      secondarySubHtml = (
        '<div class="dash-inline-subpanel">' +
        '  <div class="studio-field">' +
        '    <label for="dashSecondaryEmailInput">Secondary / Backup Recovery Email</label>' +
        '    <input type="email" id="dashSecondaryEmailInput" placeholder="founder.personal@gmail.com" value="' + escHtml(sc.pendingEmail || studioState.secondaryEmail) + '" />' +
        '    <span class="studio-help-text">Recommended even if your primary login is Google Verified — ensures recovery if your studio website or team inbox ever stops working.</span>' +
        '  </div>' +
        '  <div class="studio-form-alert is-hidden" id="dashSecondaryEmailAlert" role="alert"></div>' +
        '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '    <button type="button" class="dash-primary-btn" style="min-height:40px;padding:8px 20px;" id="dashSendSecondaryOtpBtn">Send Verification OTP</button>' +
        '    <button type="button" class="dash-soft-btn" id="dashCancelSecondaryEmailBtn">Cancel</button>' +
        '  </div>' +
        '</div>'
      );
    } else if (sc.step === 'otp') {
      secondarySubHtml = (
        '<div class="dash-inline-subpanel">' +
        (sc.statusNotice ? '<div class="auth-status-box is-success">' + escHtml(sc.statusNotice) + '</div>' : '') +
        '  <div class="studio-field">' +
        '    <label for="dashSecondaryOtpInput">Enter 6-Digit OTP sent to ' + escHtml(sc.pendingEmail) + '</label>' +
        '    <div class="dash-otp-row">' +
        '      <input type="text" id="dashSecondaryOtpInput" class="dash-otp-input" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="000000" />' +
        '      <button type="button" class="dash-soft-btn" id="dashResendSecondaryOtpBtn"' + (sc.resendSeconds > 0 ? ' disabled' : '') + '>' +
        (sc.resendSeconds > 0 ? ('Resend in ' + sc.resendSeconds + 's') : 'Resend OTP') +
        '      </button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="studio-form-alert is-hidden" id="dashSecondaryEmailAlert" role="alert"></div>' +
        '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '    <button type="button" class="dash-primary-btn" style="min-height:40px;padding:8px 20px;" id="dashVerifySecondaryOtpBtn">Verify Secondary Email</button>' +
        '    <button type="button" class="dash-soft-btn" id="dashCancelSecondaryEmailBtn">Cancel</button>' +
        '  </div>' +
        '</div>'
      );
    }

    return (
      '<div class="dash-head">' +
      '  <h1>Verification &amp; Credentials</h1>' +
      '  <p>Manage domain checks, primary email ownership, and your backup recovery email (available even with Google Sign-In).</p>' +
      '</div>' +

      '<div class="dash-cards-list">' +
      '  <div class="dash-list-card">' +
      '    <div><h4>Official Website Check</h4><p>' + escHtml(studioState.website) + ' &bull; ' + escHtml(studioState.accountSource) + '</p></div>' +
      '    <span class="dash-status-pill is-verified">Verified</span>' +
      '  </div>' +

      '  <div class="dash-verify-card">' +
      '    <div class="dash-verify-row">' +
      '      <div>' +
      '        <h4>Primary Registered Email</h4>' +
      '        <p>' + escHtml(studioState.email) + ' &bull; Used for login &amp; direct client inquiries</p>' +
      '      </div>' +
      '      <div class="dash-card-actions">' +
      '        <span class="dash-status-pill is-verified">' + (studioState.googleLinked ? 'Verified via Google' : 'OTP Verified') + '</span>' +
      (ec.step === 'idle'
        ? '<button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 14px;font-size:12.5px;" id="dashOpenChangeEmailBtn">Change Email</button>'
        : '') +
      '      </div>' +
      '    </div>' +
      primarySubHtml +
      '  </div>' +

      '  <div class="dash-verify-card">' +
      '    <div class="dash-verify-row">' +
      '      <div>' +
      '        <h4>Secondary / Recovery Email</h4>' +
      '        <p>' + (studioState.secondaryEmailVerified
        ? escHtml(studioState.secondaryEmail) + ' &bull; Active backup if primary domain or team email changes'
        : 'Not added &mdash; required backup even when Google verified, in case your studio domain closes or transfers.') + '</p>' +
      '      </div>' +
      '      <div class="dash-card-actions">' +
      (studioState.secondaryEmailVerified
        ? '<span class="dash-status-pill is-verified">Verified Backup</span>' +
          (sc.step === 'idle'
            ? '<button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 12px;font-size:12px;" id="dashMakeSecondaryPrimaryBtn">Make Primary</button>' +
              '<button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 12px;font-size:12px;" id="dashOpenSecondaryEmailBtn">Change</button>'
            : '')
        : '<span class="dash-status-pill is-urgent">Pending</span>' +
          (sc.step === 'idle'
            ? '<button type="button" class="dash-soft-btn" style="min-height:32px;padding:4px 14px;font-size:12.5px;" id="dashOpenSecondaryEmailBtn">+ Add Secondary Email</button>'
            : '')) +
      '      </div>' +
      '    </div>' +
      secondarySubHtml +
      '  </div>' +

      '  <div class="dash-list-card">' +
      '    <div><h4>Practice License / Registration ID</h4><p>' + escHtml(studioState.licenseId || 'Optional') + '</p></div>' +
      '    <span class="dash-status-pill is-verified">Checked</span>' +
      '  </div>' +
      '</div>' +

      renderFooterActions('Back', 'next:followers', 'Continue to Settings', 'next:settings', savedMsg)
    );
  }

  function generateSixDigitOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function renderDeletedAccountView() {
    return (
      '<div class="dash-deleted-state">' +
      '  <h2>Studio Account Deleted</h2>' +
      '  <p>Your account for <strong>' + escHtml(studioState.name) + '</strong> (' + escHtml(studioState.email) + ') and all portfolio listings have been permanently deleted after OTP verification.</p>' +
      '  <div class="dash-callout-box">' +
      '    <div class="dash-callout-title">Deletion Summary</div>' +
      '    <ul class="dash-callout-grid">' +
      '      <li>Profile Status: <strong>Removed</strong></li>' +
      '      <li>Portfolio Media: <strong>Cleared</strong></li>' +
      '      <li>Lead Notifications: <strong>Stopped</strong></li>' +
      '      <li>Verification Access: <strong>Revoked</strong></li>' +
      '    </ul>' +
      '  </div>' +
      '  <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:6px;">' +
      '    <a href="../archsaga-01.html" class="dash-primary-btn">Return to ArchSaga Home</a>' +
      '    <a href="../registration.html" class="dash-soft-btn">Register a New Practice</a>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderSettings(savedMsg) {
    var df = studioState.deleteFlow;
    if (df.step === 'deleted') {
      return renderDeletedAccountView();
    }

    var dangerHtml = '';
    if (df.step === 'idle') {
      dangerHtml = (
        '<div class="dash-danger-box">' +
        '  <div class="dash-danger-head">' +
        '    <div>' +
        '      <h4>Delete Studio Account</h4>' +
        '      <p>Permanently remove your studio profile, portfolio items, and directory listing. Protected by 6-digit Email OTP verification.</p>' +
        '    </div>' +
        '    <button type="button" class="dash-danger-btn" id="dashStartDeleteBtn">Delete Account</button>' +
        '  </div>' +
        '</div>'
      );
    } else if (df.step === 'confirm') {
      dangerHtml = (
        '<div class="dash-danger-box">' +
        '  <div class="dash-danger-head">' +
        '    <div>' +
        '      <h4>Confirm Permanent Account Deletion</h4>' +
        '      <p>We will send a 6-digit one-time verification code to <strong>' + escHtml(studioState.email) + '</strong>. Once OTP is verified, your studio listing and all projects are permanently deleted.</p>' +
        '    </div>' +
        '  </div>' +
        '  <div class="dash-otp-panel">' +
        '    <div class="dpdp-consent-box">' +
        '      <label class="dpdp-consent-label" for="dashDeleteUnderstandCb">' +
        '        <input type="checkbox" id="dashDeleteUnderstandCb" />' +
        '        <span>I understand this action is permanent and removes <strong>' + escHtml(studioState.name) + '</strong> from ArchSaga.</span>' +
        '      </label>' +
        '    </div>' +
        '    <div class="studio-form-alert is-hidden" id="dashDeleteAlert" role="alert"></div>' +
        '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '      <button type="button" class="dash-danger-solid-btn" id="dashSendDeleteOtpBtn">Send Delete OTP</button>' +
        '      <button type="button" class="dash-soft-btn" id="dashCancelDeleteBtn">Cancel</button>' +
        '    </div>' +
        '  </div>' +
        '</div>'
      );
    } else if (df.step === 'otp') {
      dangerHtml = (
        '<div class="dash-danger-box">' +
        '  <div class="dash-danger-head">' +
        '    <div>' +
        '      <h4>Enter Deletion OTP</h4>' +
        '      <p>Enter the 6-digit code sent to <strong>' + escHtml(studioState.email) + '</strong> to permanently delete your account.</p>' +
        '    </div>' +
        '  </div>' +
        '  <div class="dash-otp-panel">' +
        (df.statusNotice
          ? '<div class="auth-status-box is-success">' + escHtml(df.statusNotice) + '</div>'
          : '') +
        '    <div class="studio-field">' +
        '      <label for="dashDeleteOtpInput">6-Digit Verification OTP</label>' +
        '      <div class="dash-otp-row">' +
        '        <input type="text" id="dashDeleteOtpInput" class="dash-otp-input" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="000000" />' +
        '        <button type="button" class="dash-soft-btn" id="dashResendDeleteOtpBtn"' + (df.resendSeconds > 0 ? ' disabled' : '') + '>' +
        (df.resendSeconds > 0 ? ('Resend in ' + df.resendSeconds + 's') : 'Resend OTP') +
        '        </button>' +
        '      </div>' +
        '    </div>' +
        '    <div class="studio-form-alert is-hidden" id="dashDeleteAlert" role="alert"></div>' +
        '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '      <button type="button" class="dash-danger-solid-btn" id="dashConfirmDeleteOtpBtn">Verify OTP &amp; Delete Account</button>' +
        '      <button type="button" class="dash-soft-btn" id="dashCancelDeleteBtn">Cancel</button>' +
        '    </div>' +
        '  </div>' +
        '</div>'
      );
    }

    return (
      '<div class="dash-head">' +
      '  <h1>Account &amp; Notification Settings</h1>' +
      '  <p>Manage login access, email alerts, and permanent account controls.</p>' +
      '</div>' +

      '<div class="dash-cards-list">' +
      '  <div class="dash-list-card">' +
      '    <div><h4>Sign-In Email</h4><p>' + escHtml(studioState.email) + '</p></div>' +
      '    <span class="dash-status-pill is-verified">' + (studioState.googleLinked ? 'Google Linked' : 'Email OTP') + '</span>' +
      '  </div>' +
      '  <label class="dash-list-card" style="cursor:pointer;">' +
      '    <div><h4>Email Lead Alerts</h4><p>Receive immediate notification when homeowners match with your studio.</p></div>' +
      '    <input type="checkbox" id="dashEmailAlertsToggle" style="width:18px;height:18px;accent-color:var(--accent);"' + (studioState.emailAlerts ? ' checked' : '') + ' />' +
      '  </label>' +
      dangerHtml +
      '</div>' +

      renderFooterActions('Sign Out', 'logout', 'Save Settings', 'save-settings:overview', savedMsg)
    );
  }

  function renderNotifications() {
    var unreadBc = studioState.broadcasts.filter(function (b) { return b.unread; }).length;
    var unreadRev = studioState.reviews.filter(function (r) { return r.unread; }).length;
    var unread = unreadBc + unreadRev;

    var reviewAlertsHtml = studioState.reviews.map(function (r) {
      var statusLabel = r.status === 'Approved'
        ? (r.deleteRequested ? 'Delete Requested' : 'Approved & Live')
        : 'Pending Superadmin Approval';
      return (
        '<article class="dash-notif-card' + (r.unread ? ' is-unread' : '') + '" data-read-rev="' + escHtml(r.id) + '" tabindex="0">' +
        '  <div class="dash-notif-meta">' +
        '    <span>' + (r.unread ? '<span class="dash-notif-dot" aria-hidden="true"></span>' : '') + '<strong>Client Review</strong> &bull; ' + escHtml(statusLabel) + '</span>' +
        '    <span>' + escHtml(r.date) + '</span>' +
        '  </div>' +
        '  <h4>&#9733; ' + Number(r.rating || 5).toFixed(1) + ' from ' + escHtml(r.author) + ' (' + escHtml(r.project) + ')</h4>' +
        '  <p>&ldquo;' + escHtml(r.text) + '&rdquo;</p>' +
        '  <div style="margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
        '    <span style="font-size:12px;color:var(--muted);">Gmail Verified: ' + escHtml(r.gmail) + '</span>' +
        '    <button type="button" class="dash-soft-btn" style="min-height:30px;padding:4px 12px;font-size:12px;" data-open-review-tab="' + escHtml(r.id) + '">View in Client Reviews &rarr;</button>' +
        '  </div>' +
        '</article>'
      );
    }).join('');

    return (
      '<div class="dash-head" style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;">' +
      '  <div>' +
      '    <h1>Notifications &amp; Broadcasts</h1>' +
      '    <p>Client review alerts (' + unreadRev + ' unread) and ArchSaga Admin broadcasts (' + unreadBc + ' unread).</p>' +
      '  </div>' +
      (unread > 0
        ? '  <button type="button" class="dash-soft-btn" id="dashMarkAllReadBtn">Mark all as read (' + unread + ')</button>'
        : '') +
      '</div>' +

      '<div class="dash-cards-list">' +
      '  <div class="dash-callout-title">Client Review Notifications (' + studioState.reviews.length + ')</div>' +
      reviewAlertsHtml +
      '</div>' +

      '<div class="dash-cards-list">' +
      '  <div class="dash-callout-title">Admin Broadcasts (' + studioState.broadcasts.length + ')</div>' +
      studioState.broadcasts.map(function (b) {
        return (
          '<article class="dash-notif-card' + (b.unread ? ' is-unread' : '') + '" data-read-bc="' + escHtml(b.id) + '" tabindex="0">' +
          '  <div class="dash-notif-meta">' +
          '    <span>' + (b.unread ? '<span class="dash-notif-dot" aria-hidden="true"></span>' : '') + '<strong>' + escHtml(b.scope) + '</strong> &bull; ' + escHtml(b.audience) + '</span>' +
          '    <span>' + escHtml(b.date) + '</span>' +
          '  </div>' +
          '  <h4>' + escHtml(b.title) + '</h4>' +
          '  <p>' + escHtml(b.message) + '</p>' +
          '</article>'
        );
      }).join('') +
      '</div>' +

      renderFooterActions('Back to Overview', 'next:overview', 'View Client Reviews', 'next:reviews')
    );
  }

  function bindTabEvents() {
    var backBtn = document.getElementById('dashBackBtn');
    var nextBtn = document.getElementById('dashNextBtn');

    function handleAction(actionStr) {
      if (!actionStr) return;
      if (actionStr === 'dir') {
        window.location.href = '../archsaga-01.html';
        return;
      }
      if (actionStr === 'logout') {
        window.location.href = '../auth.html';
        return;
      }
      if (actionStr.indexOf('next:') === 0) {
        goToTab(actionStr.slice(5));
        return;
      }
      if (actionStr.indexOf('save-profile:') === 0) {
        var nextProfileTab = actionStr.slice(13);
        var profilePayload = {
          name: (document.getElementById('dashStudioName').value || '').trim() || studioState.name,
          owner: (document.getElementById('dashOwnerName').value || '').trim() || studioState.owner,
          category: document.getElementById('dashCategory').value || studioState.category,
          licenseId: (document.getElementById('dashLicenseId').value || '').trim(),
          city: (document.getElementById('dashCity').value || '').trim() || studioState.city,
          country: (document.getElementById('dashCountry').value || '').trim() || studioState.country,
          website: (document.getElementById('dashWebsite').value || '').trim(),
          brief: (document.getElementById('dashStudioBrief').value || '').trim()
        };
        Object.assign(studioState, profilePayload);
        savePersistedState();
        var origBtn = nextBtn.textContent;
        nextBtn.disabled = true;
        nextBtn.textContent = 'Saving...';
        fetch('/api/studio/profile', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profilePayload)
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              if (!r.ok) throw new Error(d.error || 'Unable to save studio profile.');
              return d;
            });
          })
          .then(function () {
            goToTab(nextProfileTab);
          })
          .catch(function (err) {
            var msgEl = document.getElementById('dashSavedMsg');
            if (msgEl) {
              msgEl.hidden = false;
              msgEl.className = 'auth-status-box is-error';
              msgEl.textContent = err.message || 'Unable to save profile right now.';
            }
          })
          .finally(function () {
            nextBtn.disabled = false;
            nextBtn.textContent = origBtn;
          });
        return;
      }
      if (actionStr.indexOf('save-pricing:') === 0) {
        var nextPricingTab = actionStr.slice(13);
        var pricingPayload = {
          feeMode: document.getElementById('dashFeeMode').value || 'open',
          feeRate: (document.getElementById('dashFeeRate').value || '0').trim(),
          currency: studioState.currency || 'INR',
          services: Array.prototype.slice.call(
            document.querySelectorAll('input[name="dashServices"]:checked')
          ).map(function (cb) { return cb.value; })
        };
        studioState.feeMode = pricingPayload.feeMode;
        studioState.feeRate = pricingPayload.feeRate;
        studioState.services = pricingPayload.services;
        savePersistedState();
        var origPricingBtn = nextBtn.textContent;
        nextBtn.disabled = true;
        nextBtn.textContent = 'Saving...';
        fetch('/api/studio/profile', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pricingPayload)
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              if (!r.ok) throw new Error(d.error || 'Unable to save pricing & services.');
              return d;
            });
          })
          .then(function () {
            goToTab(nextPricingTab);
          })
          .catch(function (err) {
            var msgEl = document.getElementById('dashSavedMsg');
            if (msgEl) {
              msgEl.hidden = false;
              msgEl.className = 'auth-status-box is-error';
              msgEl.textContent = err.message || 'Unable to save pricing right now.';
            }
          })
          .finally(function () {
            nextBtn.disabled = false;
            nextBtn.textContent = origPricingBtn;
          });
        return;
      }
      if (actionStr.indexOf('save-settings:') === 0) {
        var alertCb = document.getElementById('dashEmailAlertsToggle');
        if (alertCb) studioState.emailAlerts = alertCb.checked;
        goToTab(actionStr.slice(14));
      }
    }

    if (backBtn) backBtn.addEventListener('click', function () { handleAction(backBtn.getAttribute('data-action')); });
    if (nextBtn) nextBtn.addEventListener('click', function () { handleAction(nextBtn.getAttribute('data-action')); });

    var feeModeEl = document.getElementById('dashFeeMode');
    var feeRateEl = document.getElementById('dashRateFieldWrap');
    var feeRateInp = document.getElementById('dashFeeRate');
    if (feeModeEl && feeRateEl && feeRateInp) {
      feeModeEl.addEventListener('change', function () {
        var ask = feeModeEl.value === 'ask';
        feeRateEl.style.opacity = ask ? '0.45' : '1';
        feeRateInp.disabled = ask;
      });
    }

    var uploadLogoBtn = document.getElementById('dashUploadLogoBtn');
    var logoInput = document.getElementById('dashLogoInput');
    var logoPreview = document.getElementById('dashLogoPreview');
    if (uploadLogoBtn && logoInput && logoPreview) {
      uploadLogoBtn.addEventListener('click', function () { logoInput.click(); });
      logoInput.addEventListener('change', function () {
        var f = logoInput.files && logoInput.files[0];
        if (!f) return;
        var allowed = ['image/png', 'image/jpeg', 'image/webp'];
        if (allowed.indexOf(f.type) === -1) {
          alert('Please upload a PNG, JPG, or WEBP logo image.');
          return;
        }
        if (f.size > 2 * 1024 * 1024) {
          alert('Logo file must be 2 MB or smaller.');
          return;
        }
        var localPreview = URL.createObjectURL(f);
        logoPreview.src = localPreview;
        var origBtnText = uploadLogoBtn.textContent;
        uploadLogoBtn.disabled = true;
        uploadLogoBtn.textContent = 'Uploading...';

        fetch('/api/studio/upload-logo', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': f.type },
          body: f
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              if (!res.ok) throw new Error(data.error || 'Logo upload failed.');
              return data;
            });
          })
          .then(function (data) {
            if (data.logoUrl) {
              studioState.logoUrl = data.logoUrl;
              logoPreview.src = data.logoUrl;
              savePersistedState();
            }
            var statusEl = document.getElementById('dashSavedMsg');
            if (statusEl) {
              statusEl.hidden = false;
              statusEl.className = 'auth-status-box is-success';
              statusEl.textContent = 'Brand logo updated! Your header profile picture and public studio listing now show this logo.';
            }
          })
          .catch(function (err) {
            var statusEl = document.getElementById('dashSavedMsg');
            if (statusEl) {
              statusEl.hidden = false;
              statusEl.className = 'auth-status-box is-error';
              statusEl.textContent = err.message || 'Unable to upload logo right now.';
            }
          })
          .finally(function () {
            uploadLogoBtn.disabled = false;
            uploadLogoBtn.textContent = origBtnText;
          });
      });
    }

    document.querySelectorAll('[data-edit-proj]').forEach(function (editBtn) {
      editBtn.addEventListener('click', function () {
        studioState.editingProjectId = editBtn.getAttribute('data-edit-proj');
        renderActiveTab();
        scrollMainToTop(true);
      });
    });

    var cancelEditProjBtn = document.getElementById('dashCancelEditProjBtn');
    if (cancelEditProjBtn) {
      cancelEditProjBtn.addEventListener('click', function () {
        studioState.editingProjectId = null;
        renderActiveTab();
      });
    }

    var deleteEditingProjBtn = document.getElementById('dashDeleteEditingProjBtn');
    if (deleteEditingProjBtn) {
      deleteEditingProjBtn.addEventListener('click', function () {
        var pid = studioState.editingProjectId;
        if (!pid) return;
        var origText = deleteEditingProjBtn.textContent;
        deleteEditingProjBtn.disabled = true;
        deleteEditingProjBtn.textContent = 'Deleting...';
        var removeLocal = function () {
          var removedTitle = '';
          studioState.projects = studioState.projects.filter(function (item) {
            if (String(item.id) === String(pid)) {
              removedTitle = item.title;
              return false;
            }
            return true;
          });
          studioState.editingProjectId = null;
          renderActiveTab(removedTitle ? ('Deleted "' + removedTitle + '" from portfolio.') : '');
        };
        if (/^\d+$/.test(String(pid))) {
          fetch('/api/studio/projects?id=' + encodeURIComponent(pid), {
            method: 'DELETE',
            credentials: 'same-origin'
          })
            .then(function (r) {
              if (!r.ok) throw new Error('Unable to delete project.');
              removeLocal();
            })
            .catch(function (err) {
              deleteEditingProjBtn.disabled = false;
              deleteEditingProjBtn.textContent = origText;
              if (projAlertEl) {
                projAlertEl.textContent = err.message || 'Unable to delete project.';
                projAlertEl.classList.remove('is-hidden');
              }
            });
        } else {
          removeLocal();
        }
      });
    }

    var coverUploadUrl = '';
    var coverUploadKey = '';
    var projCoverBtn = document.getElementById('newProjCoverBtn');
    var projCoverFile = document.getElementById('newProjCoverFile');
    var projCoverImg = document.getElementById('newProjCoverPreview');
    var projCoverPh = document.getElementById('newProjCoverPlaceholder');
    if (projCoverBtn && projCoverFile) {
      projCoverBtn.addEventListener('click', function () { projCoverFile.click(); });
      projCoverFile.addEventListener('change', function () {
        var f = projCoverFile.files && projCoverFile.files[0];
        if (!f) return;
        coverUploadUrl = URL.createObjectURL(f);
        if (projCoverImg) {
          projCoverImg.src = coverUploadUrl;
          projCoverImg.classList.remove('is-hidden');
        }
        if (projCoverPh) projCoverPh.classList.add('is-hidden');

        var origCoverBtn = projCoverBtn.textContent;
        projCoverBtn.disabled = true;
        projCoverBtn.textContent = 'Uploading...';
        fetch('/api/studio/upload-project-cover', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': f.type || 'image/jpeg' },
          body: f
        })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('Cover upload failed')); })
          .then(function (d) {
            if (d && d.key) coverUploadKey = d.key;
          })
          .catch(function (err) {
            if (projAlertEl) {
              projAlertEl.textContent = err.message || 'Cover upload failed.';
              projAlertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            projCoverBtn.disabled = false;
            projCoverBtn.textContent = origCoverBtn;
          });
      });
    }

    var extraImgToggle = document.getElementById('newProjExtraImagesToggle');
    var extraImgWrap = document.getElementById('newProjExtraImagesWrap');
    var extraImgCard = document.getElementById('extraImagesCard');
    var extraImgFile = document.getElementById('newProjExtraImagesFile');
    var extraImgCountEl = document.getElementById('newProjExtraImagesCount');
    var extraVidToggle = document.getElementById('newProjVideoToggle');
    var extraVidWrap = document.getElementById('newProjVideoWrap');
    var extraVidCard = document.getElementById('extraVideoCard');
    var totalEl = document.getElementById('newProjMediaTotal');

    function updateMediaTotal() {
      var rate = getCountryMediaRate();
      var total = 0;
      if (extraImgToggle && extraImgToggle.checked) total += Number(rate.images10 || 0);
      if (extraVidToggle && extraVidToggle.checked) total += Number(rate.video1 || 0);
      if (totalEl) {
        totalEl.textContent = total > 0 ? (formatMediaFee(total, rate) + ' (' + rate.code + ')') : 'Free (1 Cover Image)';
      }
    }

    if (extraImgToggle && extraImgWrap) {
      extraImgToggle.addEventListener('change', function () {
        extraImgWrap.classList.toggle('is-hidden', !extraImgToggle.checked);
        if (extraImgCard) extraImgCard.classList.toggle('is-selected', extraImgToggle.checked);
        updateMediaTotal();
      });
    }
    if (extraImgFile && extraImgCountEl) {
      extraImgFile.addEventListener('change', function () {
        var cnt = extraImgFile.files ? extraImgFile.files.length : 0;
        extraImgCountEl.textContent = cnt > 10
          ? (cnt + ' selected — max 10 extra images allowed.')
          : (cnt + ' of 10 extra images selected.');
      });
    }
    if (extraVidToggle && extraVidWrap) {
      extraVidToggle.addEventListener('change', function () {
        extraVidWrap.classList.toggle('is-hidden', !extraVidToggle.checked);
        if (extraVidCard) extraVidCard.classList.toggle('is-selected', extraVidToggle.checked);
        updateMediaTotal();
      });
    }

    var addProjBtn = document.getElementById('dashAddProjectBtn');
    var projAlertEl = document.getElementById('dashProjAlert');
    var projPolicyCb = document.getElementById('newProjPolicyCheckbox');
    if (addProjBtn) {
      addProjBtn.addEventListener('click', function () {
        if (projAlertEl) projAlertEl.classList.add('is-hidden');
        var t = (document.getElementById('newProjTitle').value || '').trim();
        var loc = (document.getElementById('newProjLocation').value || '').trim();
        var bld = document.getElementById('newProjBuilder').value;
        if (!t) {
          if (projAlertEl) {
            projAlertEl.textContent = 'Please enter a Project Title before adding.';
            projAlertEl.classList.remove('is-hidden');
          }
          return;
        }
        if (extraImgToggle && extraImgToggle.checked && extraImgFile && extraImgFile.files && extraImgFile.files.length > 10) {
          if (projAlertEl) {
            projAlertEl.textContent = 'Maximum 10 extra images allowed per pack.';
            projAlertEl.classList.remove('is-hidden');
          }
          return;
        }
        if (!projPolicyCb || !projPolicyCb.checked) {
          if (projAlertEl) {
            projAlertEl.textContent = 'Please accept the Project Terms & Policy checkbox before submitting.';
            projAlertEl.classList.remove('is-hidden');
          }
          return;
        }
        var summaryParts = ['1 Cover Image'];
        var extraImgOn = !!(extraImgToggle && extraImgToggle.checked);
        var extraVidOn = !!(extraVidToggle && extraVidToggle.checked);
        if (extraImgOn) summaryParts.push('10 Extra Images');
        if (extraVidOn) summaryParts.push('1 Video');

        var locParts = loc ? loc.split('·') : [];
        var cleanLoc = (locParts[0] || studioState.city || '').trim();
        var cleanArea = locParts[1] ? locParts[1].trim() : '';
        var isEdit = Boolean(studioState.editingProjectId);
        var payload = {
          title: t,
          location: cleanLoc,
          area: cleanArea,
          builder: bld || 'Independent Private Client',
          hasExtraImages: extraImgOn,
          hasVideo: extraVidOn
        };
        if (coverUploadKey) payload.coverKey = coverUploadKey;
        if (isEdit) payload.id = studioState.editingProjectId;

        var origAddText = addProjBtn.textContent;
        addProjBtn.disabled = true;
        addProjBtn.textContent = isEdit ? 'Updating...' : 'Saving...';

        fetch('/api/studio/projects', {
          method: isEdit ? 'PATCH' : 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              if (!r.ok) throw new Error(d.error || 'Unable to save project.');
              return d;
            });
          })
          .then(function (d) {
            var savedProj = d && d.project ? d.project : null;
            if (savedProj) {
              savedProj.mediaSummary = summaryParts.join(' + ');
              if (isEdit) {
                studioState.projects = studioState.projects.map(function (item) {
                  return String(item.id) === String(studioState.editingProjectId) ? savedProj : item;
                });
              } else {
                studioState.projects.unshift(savedProj);
              }
            }
            studioState.editingProjectId = null;
            renderActiveTab((isEdit ? 'Updated "' : 'Project "') + t + '" (' + summaryParts.join(' + ') + ').');
          })
          .catch(function (err) {
            if (projAlertEl) {
              projAlertEl.textContent = err.message || 'Unable to save project.';
              projAlertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            addProjBtn.disabled = false;
            addProjBtn.textContent = origAddText;
          });
      });
    }

    document.querySelectorAll('[data-view-inq]').forEach(function (viewBtn) {
      viewBtn.addEventListener('click', function () {
        var id = viewBtn.getAttribute('data-view-inq');
        var target = studioState.inquiries.filter(function (i) { return i.id === id; })[0];
        if (!target || target.status === 'Blocked') return;
        studioState.activeInquiryId = id;
        renderActiveTab();
        scrollMainToTop(true);
      });
    });

    var closeInqBtn = document.getElementById('dashCloseInqBtn');
    if (closeInqBtn) {
      closeInqBtn.addEventListener('click', function () {
        studioState.activeInquiryId = null;
        renderActiveTab();
      });
    }

    var sendInqReplyBtn = document.getElementById('dashSendInqReplyBtn');
    if (sendInqReplyBtn) {
      sendInqReplyBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashInqAlert');
        if (alertEl) alertEl.classList.add('is-hidden');
        var target = studioState.inquiries.filter(function (i) { return i.id === studioState.activeInquiryId; })[0];
        if (!target || target.status === 'Blocked') {
          studioState.activeInquiryId = null;
          renderActiveTab();
          return;
        }
        if (syncInquiryExpiries() || target.status === 'Blocked') {
          renderActiveTab();
          return;
        }
        var replyText = (document.getElementById('dashInqReplyText').value || '').trim();
        var confirmType = (document.getElementById('dashInqConfirmType').value || 'Confirm Availability & Accept Brief').trim();
        var confirmCheck = document.getElementById('dashInqConfirmCheck');
        if (!replyText) {
          if (alertEl) {
            alertEl.textContent = 'Please write your reply message to confirm the brief with the client.';
            alertEl.classList.remove('is-hidden');
          }
          return;
        }
        if (!confirmCheck || !confirmCheck.checked) {
          if (alertEl) {
            alertEl.textContent = 'Please tick confirmation so the client receives your direct email response.';
            alertEl.classList.remove('is-hidden');
          }
          return;
        }
        var origReplyText = sendInqReplyBtn.textContent;
        sendInqReplyBtn.disabled = true;
        sendInqReplyBtn.textContent = 'Sending Reply...';
        fetch('/api/studio/inquiries/reply', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: target.id,
            replyMessage: replyText,
            confirmationType: confirmType
          })
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
              if (!r.ok) throw new Error(d.error || 'Unable to send reply.');
              return d;
            });
          })
          .then(function (d) {
            target.status = 'Replied';
            target.replyMessage = replyText;
            target.confirmationType = confirmType;
            target.repliedAt = (d && d.repliedAt) || 'Just now';
            renderActiveTab('Confirmation emailed directly to ' + target.clientName + ' (' + target.clientEmail + '). Auto-forwarding cancelled.');
          })
          .catch(function (err) {
            if (alertEl) {
              alertEl.textContent = err.message || 'Unable to send confirmation.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            sendInqReplyBtn.disabled = false;
            sendInqReplyBtn.textContent = origReplyText;
          });
      });
    }

    document.querySelectorAll('[data-jump-tab]').forEach(function (jumpBtn) {
      jumpBtn.addEventListener('click', function () {
        goToTab(jumpBtn.getAttribute('data-jump-tab'));
      });
    });

    /* Verification & Credentials: Primary Email Change Flow */
    var openChangeEmailBtn = document.getElementById('dashOpenChangeEmailBtn');
    if (openChangeEmailBtn) {
      openChangeEmailBtn.addEventListener('click', function () {
        studioState.emailChangeFlow.step = 'form';
        studioState.emailChangeFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var cancelPrimaryEmailBtn = document.getElementById('dashCancelPrimaryEmailBtn');
    if (cancelPrimaryEmailBtn) {
      cancelPrimaryEmailBtn.addEventListener('click', function () {
        studioState.emailChangeFlow.step = 'idle';
        studioState.emailChangeFlow.pendingEmail = '';
        studioState.emailChangeFlow.otpCode = '';
        studioState.emailChangeFlow.resendSeconds = 0;
        studioState.emailChangeFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var sendPrimaryOtpBtn = document.getElementById('dashSendPrimaryOtpBtn');
    if (sendPrimaryOtpBtn) {
      sendPrimaryOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashPrimaryEmailAlert');
        var newEmailInput = document.getElementById('dashNewPrimaryEmail');
        var reasonEl = document.getElementById('dashChangeEmailReason');
        var newWebEl = document.getElementById('dashNewWebsiteInput');
        if (alertEl) alertEl.classList.add('is-hidden');

        var newEmail = newEmailInput ? newEmailInput.value.trim() : '';
        if (!newEmail || newEmail.indexOf('@') === -1 || newEmail.indexOf('.') === -1) {
          if (alertEl) {
            alertEl.textContent = 'Please enter a valid new studio or owner email address.';
            alertEl.classList.remove('is-hidden');
          }
          if (newEmailInput) newEmailInput.focus();
          return;
        }
        if (newEmail.toLowerCase() === studioState.email.toLowerCase()) {
          if (alertEl) {
            alertEl.textContent = 'This is already your primary registered email.';
            alertEl.classList.remove('is-hidden');
          }
          return;
        }
        var reason = reasonEl ? reasonEl.value : studioState.emailChangeFlow.reason;
        var newWebsite = newWebEl ? newWebEl.value.trim() : '';
        sendPrimaryOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            purpose: 'primary_email',
            targetEmail: newEmail,
            reason: reason,
            newWebsite: newWebsite
          })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Failed to send verification OTP.';
                alertEl.classList.remove('is-hidden');
              }
              return;
            }
            studioState.emailChangeFlow.pendingEmail = newEmail;
            studioState.emailChangeFlow.reason = reason;
            studioState.emailChangeFlow.newWebsite = newWebsite;
            studioState.emailChangeFlow.resendSeconds = 30;
            studioState.emailChangeFlow.step = 'otp';
            studioState.emailChangeFlow.statusNotice = 'Verification OTP sent to ' + newEmail + '. Please check your inbox.';
            renderActiveTab();
            var otpEl = document.getElementById('dashPrimaryOtpInput');
            if (otpEl) otpEl.focus();
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while sending OTP.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            sendPrimaryOtpBtn.disabled = false;
          });
      });
    }

    var resendPrimaryOtpBtn = document.getElementById('dashResendPrimaryOtpBtn');
    if (resendPrimaryOtpBtn) {
      resendPrimaryOtpBtn.addEventListener('click', function () {
        if (studioState.emailChangeFlow.resendSeconds > 0) return;
        resendPrimaryOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            purpose: 'primary_email',
            targetEmail: studioState.emailChangeFlow.pendingEmail,
            reason: studioState.emailChangeFlow.reason,
            newWebsite: studioState.emailChangeFlow.newWebsite
          })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok) {
              studioState.emailChangeFlow.resendSeconds = 30;
              studioState.emailChangeFlow.statusNotice = 'Fresh OTP sent to ' + studioState.emailChangeFlow.pendingEmail + '.';
              renderActiveTab();
            }
          })
          .finally(function () {
            resendPrimaryOtpBtn.disabled = false;
          });
      });
    }

    var verifyPrimaryOtpBtn = document.getElementById('dashVerifyPrimaryOtpBtn');
    if (verifyPrimaryOtpBtn) {
      verifyPrimaryOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashPrimaryEmailAlert');
        var otpEl = document.getElementById('dashPrimaryOtpInput');
        if (alertEl) alertEl.classList.add('is-hidden');
        var entered = otpEl ? otpEl.value.replace(/\D/g, '') : '';
        if (entered.length !== 6) {
          if (alertEl) {
            alertEl.textContent = 'Please enter the 6-digit OTP code sent to ' + studioState.emailChangeFlow.pendingEmail + '.';
            alertEl.classList.remove('is-hidden');
          }
          if (otpEl) otpEl.focus();
          return;
        }
        verifyPrimaryOtpBtn.disabled = true;
        fetch('/api/studio/account/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'primary_email', otp: entered })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Incorrect 6-digit OTP.';
                alertEl.classList.remove('is-hidden');
              }
              if (otpEl) otpEl.focus();
              return;
            }
            var switchedEmail = (res.data && res.data.email) || studioState.emailChangeFlow.pendingEmail;
            studioState.email = switchedEmail;
            if (res.data && res.data.website) {
              studioState.website = res.data.website;
            }
            studioState.googleLinked = false;
            studioState.accountSource = (res.data && res.data.accountSource) || ('Owner-Verified Primary Email (' + studioState.emailChangeFlow.reason + ')');
            studioState.emailChangeFlow.step = 'idle';
            studioState.emailChangeFlow.pendingEmail = '';
            studioState.emailChangeFlow.newWebsite = '';
            studioState.emailChangeFlow.otpCode = '';
            studioState.emailChangeFlow.resendSeconds = 0;
            studioState.emailChangeFlow.statusNotice = '';
            renderActiveTab('Primary registered email updated & verified as ' + switchedEmail + '.');
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while verifying OTP.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            verifyPrimaryOtpBtn.disabled = false;
          });
      });
    }

    /* Verification & Credentials: Secondary / Recovery Email Flow */
    var openSecondaryBtn = document.getElementById('dashOpenSecondaryEmailBtn');
    if (openSecondaryBtn) {
      openSecondaryBtn.addEventListener('click', function () {
        studioState.secondaryFlow.step = 'form';
        studioState.secondaryFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var cancelSecondaryBtn = document.getElementById('dashCancelSecondaryEmailBtn');
    if (cancelSecondaryBtn) {
      cancelSecondaryBtn.addEventListener('click', function () {
        studioState.secondaryFlow.step = 'idle';
        studioState.secondaryFlow.pendingEmail = '';
        studioState.secondaryFlow.otpCode = '';
        studioState.secondaryFlow.resendSeconds = 0;
        studioState.secondaryFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var sendSecondaryOtpBtn = document.getElementById('dashSendSecondaryOtpBtn');
    if (sendSecondaryOtpBtn) {
      sendSecondaryOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashSecondaryEmailAlert');
        var secInput = document.getElementById('dashSecondaryEmailInput');
        if (alertEl) alertEl.classList.add('is-hidden');
        var secEmail = secInput ? secInput.value.trim() : '';
        if (!secEmail || secEmail.indexOf('@') === -1 || secEmail.indexOf('.') === -1) {
          if (alertEl) {
            alertEl.textContent = 'Please enter a valid secondary recovery email address.';
            alertEl.classList.remove('is-hidden');
          }
          if (secInput) secInput.focus();
          return;
        }
        if (secEmail.toLowerCase() === studioState.email.toLowerCase()) {
          if (alertEl) {
            alertEl.textContent = 'Secondary recovery email must be different from your primary registered email.';
            alertEl.classList.remove('is-hidden');
          }
          if (secInput) secInput.focus();
          return;
        }
        sendSecondaryOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'secondary_email', targetEmail: secEmail })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Failed to send verification OTP.';
                alertEl.classList.remove('is-hidden');
              }
              return;
            }
            studioState.secondaryFlow.pendingEmail = secEmail;
            studioState.secondaryFlow.resendSeconds = 30;
            studioState.secondaryFlow.step = 'otp';
            studioState.secondaryFlow.statusNotice = 'Backup verification OTP sent to ' + secEmail + '. Please check your inbox.';
            renderActiveTab();
            var otpEl = document.getElementById('dashSecondaryOtpInput');
            if (otpEl) otpEl.focus();
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while sending OTP.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            sendSecondaryOtpBtn.disabled = false;
          });
      });
    }

    var resendSecondaryOtpBtn = document.getElementById('dashResendSecondaryOtpBtn');
    if (resendSecondaryOtpBtn) {
      resendSecondaryOtpBtn.addEventListener('click', function () {
        if (studioState.secondaryFlow.resendSeconds > 0) return;
        resendSecondaryOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'secondary_email', targetEmail: studioState.secondaryFlow.pendingEmail })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok) {
              studioState.secondaryFlow.resendSeconds = 30;
              studioState.secondaryFlow.statusNotice = 'Fresh backup OTP sent to ' + studioState.secondaryFlow.pendingEmail + '.';
              renderActiveTab();
            }
          })
          .finally(function () {
            resendSecondaryOtpBtn.disabled = false;
          });
      });
    }

    var verifySecondaryOtpBtn = document.getElementById('dashVerifySecondaryOtpBtn');
    if (verifySecondaryOtpBtn) {
      verifySecondaryOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashSecondaryEmailAlert');
        var otpEl = document.getElementById('dashSecondaryOtpInput');
        if (alertEl) alertEl.classList.add('is-hidden');
        var entered = otpEl ? otpEl.value.replace(/\D/g, '') : '';
        if (entered.length !== 6) {
          if (alertEl) {
            alertEl.textContent = 'Please enter the 6-digit OTP sent to ' + studioState.secondaryFlow.pendingEmail + '.';
            alertEl.classList.remove('is-hidden');
          }
          if (otpEl) otpEl.focus();
          return;
        }
        verifySecondaryOtpBtn.disabled = true;
        fetch('/api/studio/account/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'secondary_email', otp: entered })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Incorrect 6-digit OTP.';
                alertEl.classList.remove('is-hidden');
              }
              if (otpEl) otpEl.focus();
              return;
            }
            var verifiedBackup = (res.data && res.data.secondaryEmail) || studioState.secondaryFlow.pendingEmail;
            studioState.secondaryEmail = verifiedBackup;
            studioState.secondaryEmailVerified = true;
            studioState.secondaryFlow.step = 'idle';
            studioState.secondaryFlow.pendingEmail = '';
            studioState.secondaryFlow.otpCode = '';
            studioState.secondaryFlow.resendSeconds = 0;
            studioState.secondaryFlow.statusNotice = '';
            renderActiveTab('Secondary recovery email ' + verifiedBackup + ' verified and linked.');
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while verifying OTP.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            verifySecondaryOtpBtn.disabled = false;
          });
      });
    }

    var makeSecondaryPrimaryBtn = document.getElementById('dashMakeSecondaryPrimaryBtn');
    if (makeSecondaryPrimaryBtn) {
      makeSecondaryPrimaryBtn.addEventListener('click', function () {
        if (!studioState.secondaryEmailVerified || !studioState.secondaryEmail) return;
        var oldPrimary = studioState.email;
        studioState.email = studioState.secondaryEmail;
        studioState.secondaryEmail = oldPrimary;
        studioState.googleLinked = false;
        studioState.accountSource = 'Promoted from Verified Secondary Email';
        renderActiveTab('Primary email switched to ' + studioState.email + ' (previous email moved to backup).');
      });
    }

    var startDeleteBtn = document.getElementById('dashStartDeleteBtn');
    if (startDeleteBtn) {
      startDeleteBtn.addEventListener('click', function () {
        studioState.deleteFlow.step = 'confirm';
        studioState.deleteFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var cancelDeleteBtn = document.getElementById('dashCancelDeleteBtn');
    if (cancelDeleteBtn) {
      cancelDeleteBtn.addEventListener('click', function () {
        studioState.deleteFlow.step = 'idle';
        studioState.deleteFlow.otpCode = '';
        studioState.deleteFlow.resendSeconds = 0;
        studioState.deleteFlow.statusNotice = '';
        renderActiveTab();
      });
    }

    var sendDeleteOtpBtn = document.getElementById('dashSendDeleteOtpBtn');
    if (sendDeleteOtpBtn) {
      sendDeleteOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashDeleteAlert');
        var understandCb = document.getElementById('dashDeleteUnderstandCb');
        if (alertEl) alertEl.classList.add('is-hidden');
        if (!understandCb || !understandCb.checked) {
          if (alertEl) {
            alertEl.textContent = 'Please tick confirmation that you understand deletion is permanent.';
            alertEl.classList.remove('is-hidden');
          }
          return;
        }
        sendDeleteOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'delete_account' })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Failed to send deletion OTP.';
                alertEl.classList.remove('is-hidden');
              }
              return;
            }
            studioState.deleteFlow.resendSeconds = 30;
            studioState.deleteFlow.step = 'otp';
            studioState.deleteFlow.statusNotice = 'Deletion OTP sent to ' + studioState.email + '. Please check your inbox.';
            renderActiveTab();
            var otpEl = document.getElementById('dashDeleteOtpInput');
            if (otpEl) otpEl.focus();
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while sending deletion OTP.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            sendDeleteOtpBtn.disabled = false;
          });
      });
    }

    var resendDeleteOtpBtn = document.getElementById('dashResendDeleteOtpBtn');
    if (resendDeleteOtpBtn) {
      resendDeleteOtpBtn.addEventListener('click', function () {
        if (studioState.deleteFlow.resendSeconds > 0) return;
        resendDeleteOtpBtn.disabled = true;
        fetch('/api/studio/account/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'delete_account' })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok) {
              studioState.deleteFlow.resendSeconds = 30;
              studioState.deleteFlow.statusNotice = 'Fresh deletion OTP sent to ' + studioState.email + '.';
              renderActiveTab();
            }
          })
          .finally(function () {
            resendDeleteOtpBtn.disabled = false;
          });
      });
    }

    var confirmDeleteOtpBtn = document.getElementById('dashConfirmDeleteOtpBtn');
    if (confirmDeleteOtpBtn) {
      confirmDeleteOtpBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashDeleteAlert');
        var otpInputEl = document.getElementById('dashDeleteOtpInput');
        if (alertEl) alertEl.classList.add('is-hidden');
        var entered = otpInputEl ? otpInputEl.value.replace(/\D/g, '') : '';
        if (entered.length !== 6) {
          if (alertEl) {
            alertEl.textContent = 'Please enter the 6-digit OTP code.';
            alertEl.classList.remove('is-hidden');
          }
          if (otpInputEl) otpInputEl.focus();
          return;
        }
        confirmDeleteOtpBtn.disabled = true;
        fetch('/api/studio/account/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ purpose: 'delete_account', otp: entered })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Incorrect OTP code.';
                alertEl.classList.remove('is-hidden');
              }
              if (otpInputEl) otpInputEl.focus();
              return;
            }
            studioState.deleteFlow.step = 'deleted';
            studioState.deleteFlow.otpCode = '';
            studioState.deleteFlow.resendSeconds = 0;
            studioState.projects = [];
            studioState.inquiries = [];
            studioState.broadcasts = [];
            studioState.reviews = [];
            studioState.followers = [];
            updateNotifBadge();
            document.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
              btn.disabled = true;
            });
            var notifBtnEl = document.getElementById('dashNotifBtn');
            if (notifBtnEl) notifBtnEl.disabled = true;
            renderActiveTab();
            scrollMainToTop(true);
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while deleting account.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            confirmDeleteOtpBtn.disabled = false;
          });
      });
    }

    document.querySelectorAll('[data-req-del-rev]').forEach(function (reqBtn) {
      reqBtn.addEventListener('click', function () {
        studioState.activeDeleteReviewId = reqBtn.getAttribute('data-req-del-rev');
        renderActiveTab();
      });
    });

    var cancelRevDelBtn = document.getElementById('dashCancelRevDelBtn');
    if (cancelRevDelBtn) {
      cancelRevDelBtn.addEventListener('click', function () {
        studioState.activeDeleteReviewId = null;
        renderActiveTab();
      });
    }

    var sendRevDelBtn = document.getElementById('dashSendRevDelBtn');
    if (sendRevDelBtn) {
      sendRevDelBtn.addEventListener('click', function () {
        var alertEl = document.getElementById('dashRevDelAlert');
        var reasonEl = document.getElementById('dashRevDelReason');
        var noteEl = document.getElementById('dashRevDelNote');
        if (alertEl) alertEl.classList.add('is-hidden');

        var reason = reasonEl ? reasonEl.value : 'Improper content';
        var note = noteEl ? noteEl.value.trim() : '';
        if (!note) {
          if (alertEl) {
            alertEl.textContent = 'Please add a short note explaining why this review should be removed by Superadmin.';
            alertEl.classList.remove('is-hidden');
          }
          if (noteEl) noteEl.focus();
          return;
        }
        var targetId = studioState.activeDeleteReviewId;
        sendRevDelBtn.disabled = true;
        fetch('/api/studio/reviews/request-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ reviewId: targetId, reason: reason, note: note })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (alertEl) {
                alertEl.textContent = (res.data && res.data.error) || 'Failed to submit deletion request.';
                alertEl.classList.remove('is-hidden');
              }
              return;
            }
            studioState.reviews.forEach(function (r) {
              if (r.id === targetId && r.status === 'Approved') {
                r.deleteRequested = true;
                r.deleteReason = reason;
                r.deleteNote = note;
              }
            });
            studioState.activeDeleteReviewId = null;
            renderActiveTab('Deletion request sent to ArchSaga Superadmin moderation desk for review.');
          })
          .catch(function () {
            if (alertEl) {
              alertEl.textContent = 'Network error while sending deletion request.';
              alertEl.classList.remove('is-hidden');
            }
          })
          .finally(function () {
            sendRevDelBtn.disabled = false;
          });
      });
    }

    var markAllBtn = document.getElementById('dashMarkAllReadBtn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        studioState.broadcasts.forEach(function (b) { b.unread = false; });
        studioState.reviews.forEach(function (r) { r.unread = false; });
        updateNotifBadge();
        renderActiveTab();
      });
    }

    document.querySelectorAll('[data-follower-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        studioState.activeFollowerFilter = btn.getAttribute('data-follower-filter') || 'all';
        renderActiveTab();
      });
    });

    document.querySelectorAll('[data-open-review-tab]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-open-review-tab');
        studioState.reviews.forEach(function (r) {
          if (r.id === id) r.unread = false;
        });
        goToTab('reviews');
      });
    });

    document.querySelectorAll('[data-read-rev]').forEach(function (card) {
      var markRevRead = function () {
        var id = card.getAttribute('data-read-rev');
        studioState.reviews.forEach(function (r) {
          if (r.id === id) r.unread = false;
        });
        updateNotifBadge();
        renderActiveTab();
      };
      card.addEventListener('click', markRevRead);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          markRevRead();
        }
      });
    });

    document.querySelectorAll('[data-read-bc]').forEach(function (card) {
      var markRead = function () {
        var id = card.getAttribute('data-read-bc');
        studioState.broadcasts.forEach(function (b) {
          if (b.id === id) b.unread = false;
        });
        updateNotifBadge();
        renderActiveTab();
      };
      card.addEventListener('click', markRead);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          markRead();
        }
      });
    });
  }

  function renderActiveTab(savedMsg) {
    var mount = document.getElementById('dashContentMount');
    if (!mount) return;
    if (studioState.deleteFlow.step === 'deleted') {
      mount.innerHTML = renderDeletedAccountView();
      return;
    }
    var tab = studioState.activeTab;
    if (tab === 'overview') mount.innerHTML = renderOverview();
    else if (tab === 'profile') mount.innerHTML = renderProfile(savedMsg);
    else if (tab === 'pricing') mount.innerHTML = renderPricing(savedMsg);
    else if (tab === 'projects') mount.innerHTML = renderProjects(savedMsg);
    else if (tab === 'inquiries') mount.innerHTML = renderInquiries(savedMsg);
    else if (tab === 'reviews') mount.innerHTML = renderReviews(savedMsg);
    else if (tab === 'followers') mount.innerHTML = renderFollowers(savedMsg);
    else if (tab === 'verification') mount.innerHTML = renderVerification(savedMsg);
    else if (tab === 'settings') mount.innerHTML = renderSettings(savedMsg);
    else if (tab === 'notifications') mount.innerHTML = renderNotifications();
    savePersistedState();
    bindTabEvents();
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadPersistedState();
    var bodyPage = document.body ? document.body.getAttribute('data-dash-page') : '';
    if (bodyPage && TAB_PAGES[bodyPage]) {
      studioState.activeTab = bodyPage;
    } else {
      var currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      Object.keys(TAB_PAGES).forEach(function (key) {
        if (TAB_PAGES[key].toLowerCase() === currentFile) studioState.activeTab = key;
      });
    }
    document.querySelectorAll('[data-dash-tab]').forEach(function (el) {
      el.addEventListener('click', function () {
        savePersistedState();
      });
    });
    var notifBtn = document.getElementById('dashNotifBtn');
    if (notifBtn) {
      notifBtn.addEventListener('click', function () {
        savePersistedState();
      });
    }
    updateStepperUI();
    renderActiveTab();

    setInterval(function () {
      if (studioState.emailChangeFlow.step === 'otp' && studioState.emailChangeFlow.resendSeconds > 0) {
        studioState.emailChangeFlow.resendSeconds -= 1;
        var resendPrimaryEl = document.getElementById('dashResendPrimaryOtpBtn');
        if (resendPrimaryEl) {
          resendPrimaryEl.disabled = studioState.emailChangeFlow.resendSeconds > 0;
          resendPrimaryEl.textContent = studioState.emailChangeFlow.resendSeconds > 0
            ? ('Resend in ' + studioState.emailChangeFlow.resendSeconds + 's')
            : 'Resend OTP';
        }
      }
      if (studioState.secondaryFlow.step === 'otp' && studioState.secondaryFlow.resendSeconds > 0) {
        studioState.secondaryFlow.resendSeconds -= 1;
        var resendSecEl = document.getElementById('dashResendSecondaryOtpBtn');
        if (resendSecEl) {
          resendSecEl.disabled = studioState.secondaryFlow.resendSeconds > 0;
          resendSecEl.textContent = studioState.secondaryFlow.resendSeconds > 0
            ? ('Resend in ' + studioState.secondaryFlow.resendSeconds + 's')
            : 'Resend OTP';
        }
      }
      if (studioState.deleteFlow.step === 'otp' && studioState.deleteFlow.resendSeconds > 0) {
        studioState.deleteFlow.resendSeconds -= 1;
        var resendEl = document.getElementById('dashResendDeleteOtpBtn');
        if (resendEl) {
          resendEl.disabled = studioState.deleteFlow.resendSeconds > 0;
          resendEl.textContent = studioState.deleteFlow.resendSeconds > 0
            ? ('Resend in ' + studioState.deleteFlow.resendSeconds + 's')
            : 'Resend OTP';
        }
      }
      var expiredNow = syncInquiryExpiries();
      if (studioState.activeTab !== 'inquiries') return;
      if (expiredNow) {
        renderActiveTab();
        return;
      }
      document.querySelectorAll('[data-inq-countdown]').forEach(function (el) {
        var id = el.getAttribute('data-inq-countdown');
        var mode = el.getAttribute('data-countdown-mode');
        var item = studioState.inquiries.filter(function (i) { return i.id === id; })[0];
        if (!item || item.status !== 'New') return;
        var sla = formatSlaCountdown(item);
        el.textContent = mode === 'long' ? sla.longText : sla.shortText;
        el.classList.toggle('is-urgent', sla.urgent);
        el.classList.toggle('is-verified', !sla.urgent);
      });
    }, 1000);

    // Sync live theme tokens from Superadmin D1/KV API
    var applyDashTheme = function (theme) {
      if (!theme || typeof theme !== 'object') return;
      var root = document.documentElement;
      if (theme.primary && /^#[0-9A-Fa-f]{6}$/.test(theme.primary)) {
        root.style.setProperty('--brand', theme.primary);
        root.style.setProperty('--accent', theme.primary);
        root.style.setProperty('--dash-sidebar-bg', theme.primary);
        root.style.setProperty('--dash-btn-bg', theme.primary);
      }
      if (theme.bg && /^#[0-9A-Fa-f]{6}$/.test(theme.bg)) {
        root.style.setProperty('--bg', theme.bg);
      }
      if (theme.text && /^#[0-9A-Fa-f]{6}$/.test(theme.text)) {
        root.style.setProperty('--fg', theme.text);
      }
      if (theme.fontFamily) {
        var stack = '"' + theme.fontFamily + '", "Satoshi", sans-serif';
        root.style.setProperty('--sans', stack);
        root.style.setProperty('--body', stack);
        root.style.setProperty('--mono', stack);
      }
    };
    try {
      var cachedTheme = JSON.parse(localStorage.getItem('archsaga_theme_cache_v1') || 'null');
      if (cachedTheme && cachedTheme.primary) applyDashTheme(cachedTheme);
    } catch (e) {}
    fetch('/api/public/theme')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.theme) return;
        applyDashTheme(d.theme);
        try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(d.theme)); } catch (e) {}
      })
      .catch(function () {});

    // Wire real Studio Sign Out buttons across all dashboard pages
    document.querySelectorAll('.dash-sidebar-footer a[href="../auth.html"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        try { sessionStorage.removeItem(DASH_STATE_KEY); } catch (err) {}
        fetch('/api/studio/auth/logout', { method: 'POST', credentials: 'same-origin' })
          .finally(function () {
            window.location.href = '../auth.html';
          });
      });
    });

    // Enforce live Studio session & hydrate real profile from D1
    if (window.location.protocol.indexOf('http') === 0) {
      fetch('/api/studio/auth/session', { credentials: 'same-origin' })
        .then(function (res) {
          if (res.status === 401) {
            window.location.href = '../auth.html';
            return null;
          }
          return res.ok ? res.json() : null;
        })
        .then(function (data) {
          if (!data || !data.authenticated || !data.studio) return;
          var st = data.studio;
          studioState.providerId = st.id;
          if (st.name) studioState.name = st.name;
          if (st.owner) studioState.owner = st.owner;
          if (st.category) studioState.category = st.category;
          if (st.country) studioState.country = st.country;
          if (st.state) studioState.state = st.state;
          if (st.city) studioState.city = st.city;
          if (st.email) studioState.email = st.email;
          if (st.website) studioState.website = st.website;
          if (st.licenseId !== undefined) studioState.licenseId = st.licenseId;
          if (st.brief !== undefined) studioState.brief = st.brief;
          if (Array.isArray(st.services)) studioState.services = st.services;
          if (st.feeMode) studioState.feeMode = st.feeMode;
          if (st.feeRate !== undefined) studioState.feeRate = st.feeRate;
          if (st.logoUrl) studioState.logoUrl = st.logoUrl;
          if (st.secondaryEmail !== undefined) studioState.secondaryEmail = st.secondaryEmail;
          if (st.secondaryEmailVerified !== undefined) studioState.secondaryEmailVerified = Boolean(st.secondaryEmailVerified);
          if (st.accountSource) studioState.accountSource = st.accountSource;
          if (st.totalViews !== undefined) studioState.totalViews = Number(st.totalViews || 0);
          if (st.viewsThisMonth !== undefined) studioState.viewsThisMonth = Number(st.viewsThisMonth || 0);
          studioState.approvalStatus = st.status || 'Pending';
          renderActiveTab();

          fetch('/api/studio/inquiries', { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (inqData) {
              if (!inqData || !Array.isArray(inqData.inquiries)) return;
              studioState.inquiries = inqData.inquiries;
              if (studioState.activeTab === 'inquiries' || studioState.activeTab === 'overview') {
                renderActiveTab();
              }
            })
            .catch(function () {});

          fetch('/api/studio/reviews', { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (revData) {
              if (!revData || !Array.isArray(revData.reviews)) return;
              studioState.reviews = revData.reviews;
              updateNotifBadge();
              if (studioState.activeTab === 'reviews' || studioState.activeTab === 'notifications' || studioState.activeTab === 'overview') {
                renderActiveTab();
              }
            })
            .catch(function () {});

          fetch('/api/studio/followers', { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (folData) {
              if (!folData) return;
              if (Array.isArray(folData.followers)) studioState.followers = folData.followers;
              if (folData.totalViews !== undefined) studioState.totalViews = Number(folData.totalViews || 0);
              if (folData.viewsThisMonth !== undefined) studioState.viewsThisMonth = Number(folData.viewsThisMonth || 0);
              if (studioState.activeTab === 'followers' || studioState.activeTab === 'overview') {
                renderActiveTab();
              }
            })
            .catch(function () {});

          fetch('/api/studio/broadcasts', { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (bcData) {
              if (!bcData || !Array.isArray(bcData.broadcasts)) return;
              studioState.broadcasts = bcData.broadcasts;
              updateNotifBadge();
              if (studioState.activeTab === 'notifications') {
                renderActiveTab();
              }
            })
            .catch(function () {});

          fetch('/api/studio/projects', { credentials: 'same-origin' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (pData) {
              if (!pData) return;
              if (Array.isArray(pData.projects)) {
                studioState.projects = pData.projects.map(function (pr) {
                  var parts = ['1 Cover Image'];
                  if (pr.hasExtraImages) parts.push('10 Extra Images');
                  if (pr.hasVideo) parts.push('1 Video');
                  return {
                    id: pr.id,
                    title: pr.title,
                    location: pr.location || studioState.city,
                    area: pr.area || '',
                    builder: pr.builder || 'Independent Private Client',
                    coverUrl: pr.coverUrl || '',
                    mediaSummary: parts.join(' + '),
                    hasExtraImages: Boolean(pr.hasExtraImages),
                    hasVideo: Boolean(pr.hasVideo)
                  };
                });
              }
              if (Array.isArray(pData.builders) && pData.builders.length) {
                var dynBuilders = ['Independent Private Client'];
                pData.builders.forEach(function (b) {
                  var label = b.city ? (b.name + ' (' + b.city + ')') : b.name;
                  if (dynBuilders.indexOf(label) === -1) dynBuilders.push(label);
                });
                BUILDER_OPTIONS = dynBuilders;
              }
              if (studioState.activeTab === 'projects' || studioState.activeTab === 'overview') {
                renderActiveTab();
              }
            })
            .catch(function () {});
        })
        .catch(function () {});
    }

    // Sync live broadcasts from API when running on production Workers
    fetch('/api/broadcasts')
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.items) || !data.items.length) return;
        studioState.broadcasts = data.items.map(function (b) {
          return {
            id: 'bc-' + b.id,
            title: b.title || 'Admin Broadcast',
            message: b.message || '',
            scope: [b.scope, b.city || b.country].filter(Boolean).join(' · ') || 'Broadcast',
            audience: b.audience || 'All Studios',
            date: b.created_at || 'Recent',
            unread: true
          };
        });
        updateNotifBadge();
        if (studioState.activeTab === 'notifications') renderActiveTab();
      })
      .catch(function () {});
  });
})();
