/*
  ArchSaga Superadmin — Shared Layout Component Module
  Renders the Left Sidebar (<aside id="sidebar">) and Top Header (<header id="topBar">)
  from a single source of truth so menu/header updates apply across all pages.
  Designed for pure static HTML / Cloudflare Pages + Workers / D1 / KV integration.
*/

(function (global) {
  'use strict';

  var DEFAULT_CONFIG = {
    brandHref: 'dashboard.html',
    brandLogo: 'assets/images/archsaga.svg',
    brandAlt: 'ArchSaga',
    activeUsersCount: '0',
    activeUsersLabel: 'Active Users',
    hasUnreadNotifications: false,
    user: {
      name: 'Super Admin',
      email: 'info@archsaga.com',
      role: 'Admin',
      avatarClass: 'avatar-blue'
    },
    sidebarItems: [
      { href: 'dashboard.html', tooltip: 'Global Overview', icon: 'fas fa-table-cells' },
      { href: 'studios.html', tooltip: 'Global Studio', icon: 'fas fa-compass-drafting' },
      { href: 'builders.html', tooltip: 'Real Estate Builder', icon: 'fas fa-building' },
      { href: 'interiors.html', tooltip: 'Interior Designer', icon: 'fas fa-couch' },
      { href: 'suppliers.html', tooltip: 'Supplier', icon: 'fas fa-boxes-stacked' },
      { href: 'leads.html', tooltip: 'Lead Center', icon: 'fas fa-bolt' },
      { href: 'reviews.html', tooltip: 'Client Reviews', icon: 'fas fa-star' },
      { href: 'support.html', tooltip: 'Support Desk', icon: 'fas fa-headset' },
      { href: 'broadcast.html', tooltip: 'Broadcast Center', icon: 'fas fa-tower-broadcast' }
    ],
    headerTabs: [
      { href: 'dashboard.html', label: 'Overview', icon: 'fas fa-table-cells' },
      { href: 'studios.html', label: 'Global Studio', icon: 'fas fa-compass-drafting' },
      { href: 'leads.html', label: 'Lead Center', icon: 'fas fa-bolt' },
      { href: 'builders.html', label: 'Builders', icon: 'fas fa-building' }
    ],
    dropdownLinks: [
      { href: 'profile.html', label: 'My Profile', icon: 'fas fa-user' },
      { href: 'connect.html', label: 'Connect', icon: 'fas fa-location-arrow' },
      { href: 'settings.html#sectionGeneral', label: 'General Settings', icon: 'fas fa-gear' },
      { href: 'settings.html#sectionSecurity', label: 'Security Policy', icon: 'fas fa-shield-halved' }
    ]
  };

  function getConfig() {
    var custom = global.ARCHSAGA_LAYOUT_CONFIG || {};
    return {
      brandHref: custom.brandHref || DEFAULT_CONFIG.brandHref,
      brandLogo: custom.brandLogo || DEFAULT_CONFIG.brandLogo,
      brandAlt: custom.brandAlt || DEFAULT_CONFIG.brandAlt,
      activeUsersCount: custom.activeUsersCount != null ? String(custom.activeUsersCount) : DEFAULT_CONFIG.activeUsersCount,
      activeUsersLabel: custom.activeUsersLabel || DEFAULT_CONFIG.activeUsersLabel,
      hasUnreadNotifications: custom.hasUnreadNotifications !== undefined
        ? Boolean(custom.hasUnreadNotifications)
        : DEFAULT_CONFIG.hasUnreadNotifications,
      user: Object.assign({}, DEFAULT_CONFIG.user, custom.user || {}),
      sidebarItems: custom.sidebarItems || DEFAULT_CONFIG.sidebarItems,
      headerTabs: custom.headerTabs || DEFAULT_CONFIG.headerTabs,
      dropdownLinks: custom.dropdownLinks || DEFAULT_CONFIG.dropdownLinks
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentPage() {
    var path = (global.location.pathname || '').split('/').pop() || '';
    path = path.split('?')[0].split('#')[0].toLowerCase();
    if (!path) return 'dashboard.html';
    return path.endsWith('.html') ? path : path + '.html';
  }

  function buildSidebarHtml(cfg, currentPage) {
    var navHtml = cfg.sidebarItems.map(function (item) {
      var activeClass = currentPage === item.href.toLowerCase() ? ' active' : '';
      return '<a href="' + escapeHtml(item.href) + '" class="sidebar-link' + activeClass + '" data-tooltip="' + escapeHtml(item.tooltip) + '"><i class="' + escapeHtml(item.icon) + '"></i></a>';
    }).join('\n        ');

    var notifActive = currentPage === 'notifications.html' ? ' active' : '';
    var notifDot = cfg.hasUnreadNotifications ? '<span class="notif-badge"></span>' : '';

    return [
      '<div class="sidebar-logo">',
      '        <a href="' + escapeHtml(cfg.brandHref) + '" aria-label="ArchSaga Home">',
      '          <img src="' + escapeHtml(cfg.brandLogo) + '" alt="' + escapeHtml(cfg.brandAlt) + '">',
      '        </a>',
      '      </div>',
      '',
      '      <nav class="sidebar-nav">',
      '        ' + navHtml,
      '      </nav>',
      '',
      '      <div class="sidebar-bottom">',
      '        <a href="notifications.html" class="sidebar-link' + notifActive + '" data-tooltip="Notifications">',
      '          <i class="fas fa-bell"></i>',
      notifDot ? '          ' + notifDot : '',
      '        </a>',
      '      </div>'
    ].filter(Boolean).join('\n      ');
  }

  function buildHeaderHtml(cfg, currentPage) {
    var tabsHtml = cfg.headerTabs.map(function (tab) {
      var activeClass = currentPage === tab.href.toLowerCase() ? ' active' : '';
      return [
        '<a href="' + escapeHtml(tab.href) + '" class="top-tab' + activeClass + '">',
        '            <i class="' + escapeHtml(tab.icon) + ' tab-icon"></i> ' + escapeHtml(tab.label),
        '          </a>'
      ].join('\n');
    }).join('\n          ');

    var dropdownHtml = cfg.dropdownLinks.map(function (link) {
      return '<a href="' + escapeHtml(link.href) + '" class="dropdown-item"><i class="' + escapeHtml(link.icon) + '"></i> ' + escapeHtml(link.label) + '</a>';
    }).join('\n              ');

    var avatarCls = escapeHtml(cfg.user.avatarClass || 'avatar-blue');

    return [
      '<button class="mobile-sidebar-toggle" id="mobileMenuBtn" aria-label="Menu">',
      '          <i class="fas fa-bars"></i>',
      '        </button>',
      '',
      '        <div class="top-tabs">',
      '          ' + tabsHtml,
      '        </div>',
      '',
      '        <div class="top-right">',
      '          <div class="active-users-pill" title="Currently active studios and visitors online">',
      '            <span class="active-users-dot"></span>',
      '            <span class="active-users-count" id="headerActiveUsersCount">' + escapeHtml(cfg.activeUsersCount) + '</span>',
      '            <span class="active-users-label">' + escapeHtml(cfg.activeUsersLabel) + '</span>',
      '          </div>',
      '',
      '          <div class="profile-dropdown-container">',
      '            <div class="top-profile ' + avatarCls + '" id="topProfileBtn"></div>',
      '            <div class="profile-dropdown" id="profileDropdown">',
      '              <div class="dropdown-user-info">',
      '                <div class="dropdown-avatar ' + avatarCls + '"></div>',
      '                <div class="dropdown-user-details">',
      '                  <strong id="dropdownUserName">' + escapeHtml(cfg.user.name) + '</strong>',
      '                  <span id="dropdownUserEmail">' + escapeHtml(cfg.user.email) + '</span>',
      '                </div>',
      '              </div>',
      '              <div class="dropdown-badge">',
      '                <span class="role-badge admin">' + escapeHtml(cfg.user.role) + '</span>',
      '              </div>',
      '              <div class="dropdown-divider"></div>',
      '              ' + dropdownHtml,
      '              <div class="dropdown-divider"></div>',
      '              <a href="#" class="dropdown-item logout-btn" id="logoutBtn">',
      '                <i class="fas fa-right-from-bracket"></i> Log Out',
      '              </a>',
      '            </div>',
      '          </div>',
      '        </div>'
    ].join('\n        ');
  }

  function renderLayout() {
    var cfg = getConfig();
    var currentPage = getCurrentPage();

    var sidebarEl = document.getElementById('sidebar');
    if (sidebarEl) {
      sidebarEl.innerHTML = buildSidebarHtml(cfg, currentPage);
    }

    var topBarEl = document.getElementById('topBar') || document.querySelector('header.top-bar');
    if (topBarEl) {
      topBarEl.innerHTML = buildHeaderHtml(cfg, currentPage);
    }
  }

  function buildBoxSkeletonCardHtml() {
    return [
      '<div class="skel-box-card" aria-hidden="true">',
      '  <div class="skel-box-head">',
      '    <span class="skel-block skel-icon"></span>',
      '    <div class="skel-head-lines">',
      '      <span class="skel-block skel-title"></span>',
      '      <span class="skel-block skel-sub"></span>',
      '    </div>',
      '  </div>',
      '  <div class="skel-badges">',
      '    <span class="skel-block skel-pill"></span>',
      '    <span class="skel-block skel-pill wide"></span>',
      '  </div>',
      '  <div class="skel-stats">',
      '    <span class="skel-block skel-stat"></span>',
      '    <span class="skel-block skel-stat"></span>',
      '  </div>',
      '  <div class="skel-actions">',
      '    <span class="skel-block skel-btn"></span>',
      '    <span class="skel-block skel-btn"></span>',
      '  </div>',
      '</div>'
    ].join('');
  }

  function showGridSkeleton(gridEl, count) {
    if (!gridEl) return;
    hideGridSkeleton(gridEl);

    var n = typeof count === 'number' && count > 0 ? count : 4;
    gridEl.classList.add('is-skeleton-host');
    gridEl.setAttribute('aria-busy', 'true');

    var parentSection = gridEl.parentElement;
    if (parentSection) {
      var emptyCard = parentSection.querySelector('.empty-box-card');
      if (emptyCard && !emptyCard.classList.contains('is-hidden')) {
        emptyCard.classList.add('is-hidden');
        emptyCard.setAttribute('data-skel-hid-empty', 'true');
      }
    }

    var fragHtml = '';
    for (var i = 0; i < n; i++) {
      fragHtml += buildBoxSkeletonCardHtml();
    }
    gridEl.insertAdjacentHTML('beforeend', fragHtml);
  }

  function hideGridSkeleton(gridEl) {
    if (!gridEl) return;
    gridEl.querySelectorAll('.skel-box-card').forEach(function (node) {
      node.remove();
    });
    gridEl.classList.remove('is-skeleton-host');
    gridEl.removeAttribute('aria-busy');

    var parentSection = gridEl.parentElement;
    if (parentSection) {
      var emptyCard = parentSection.querySelector('.empty-box-card[data-skel-hid-empty="true"]');
      if (emptyCard) {
        emptyCard.removeAttribute('data-skel-hid-empty');
        var visibleItems = gridEl.querySelectorAll('.catalog-box:not(.is-hidden)');
        if (visibleItems.length === 0) {
          emptyCard.classList.remove('is-hidden');
        }
      }
    }
  }

  function showWidgetSkeleton(cardEl) {
    if (!cardEl || cardEl.querySelector('.skel-widget-overlay')) return;
    cardEl.classList.add('is-skeleton-loading');
    cardEl.setAttribute('aria-busy', 'true');
    var overlay = document.createElement('div');
    overlay.className = 'skel-widget-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="skel-widget-head">' +
      '  <span class="skel-block skel-widget-title"></span>' +
      '  <span class="skel-block skel-widget-circle"></span>' +
      '</div>' +
      '<span class="skel-block skel-widget-kpi"></span>' +
      '<span class="skel-block skel-widget-chart"></span>';
    cardEl.appendChild(overlay);
  }

  function hideWidgetSkeleton(cardEl) {
    if (!cardEl) return;
    var overlay = cardEl.querySelector('.skel-widget-overlay');
    if (overlay) overlay.remove();
    cardEl.classList.remove('is-skeleton-loading');
    cardEl.removeAttribute('aria-busy');
  }

  function showHeaderUsersSkeleton() {
    var pill = document.querySelector('.active-users-pill');
    if (pill) pill.classList.add('is-skeleton-loading');
  }

  function hideHeaderUsersSkeleton() {
    var pill = document.querySelector('.active-users-pill');
    if (pill) pill.classList.remove('is-skeleton-loading');
  }

  function runWithSkeleton(targetEl, taskOrPromise, options) {
    var opts = options || {};
    var isGrid = targetEl && targetEl.classList && targetEl.classList.contains('box-grid-4');

    if (targetEl) {
      if (isGrid) {
        showGridSkeleton(targetEl, opts.count || 4);
      } else {
        showWidgetSkeleton(targetEl);
      }
    }

    var promise;
    try {
      promise = typeof taskOrPromise === 'function' ? taskOrPromise() : taskOrPromise;
    } catch (err) {
      promise = Promise.reject(err);
    }

    return Promise.resolve(promise).finally(function () {
      if (!targetEl) return;
      if (isGrid) {
        hideGridSkeleton(targetEl);
      } else {
        hideWidgetSkeleton(targetEl);
      }
    });
  }

  function bootInitialSkeletons() {
    var custom = global.ARCHSAGA_LAYOUT_CONFIG || {};
    if (custom.disableAutoSkeleton) return;

    var duration = typeof custom.skeletonDurationMs === 'number' ? custom.skeletonDurationMs : 280;
    var activeGrids = Array.prototype.slice.call(
      document.querySelectorAll('.settings-section.active .box-grid-4, .overview-section .box-grid-4')
    );
    var widgets = Array.prototype.slice.call(document.querySelectorAll('.dashboard-grid > .widget-card'));

    if (activeGrids.length === 0 && widgets.length === 0) return;

    showHeaderUsersSkeleton();
    activeGrids.forEach(function (grid) {
      var itemCount = grid.querySelectorAll('.catalog-box').length;
      showGridSkeleton(grid, itemCount > 0 ? Math.min(itemCount, 8) : 4);
    });
    widgets.forEach(showWidgetSkeleton);

    global.setTimeout(function () {
      hideHeaderUsersSkeleton();
      activeGrids.forEach(hideGridSkeleton);
      widgets.forEach(hideWidgetSkeleton);
    }, duration);
  }

  // Client-side Session Guard & bfcache Back-Button Protection
  function enforceAuthSession() {
    if (typeof global.fetch !== 'function' || !global.location) return;
    var page = getCurrentPage();
    if (page === 'index.html' || page === 'login.html') return;

    try {
      var cached = global.sessionStorage && global.sessionStorage.getItem('archsaga_admin_user');
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && global.ArchSagaLayout) global.ArchSagaLayout.setProfile(parsed);
      }
    } catch (e) {}

    global.fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('Unauthenticated');
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.authenticated) throw new Error('Unauthenticated');
        if (data.user && global.ArchSagaLayout) {
          global.ArchSagaLayout.setProfile(data.user);
        }
        try {
          if (global.sessionStorage && data.user) {
            global.sessionStorage.setItem('archsaga_admin_user', JSON.stringify(data.user));
          }
        } catch (e) {}
      })
      .catch(function () {
        try {
          if (global.sessionStorage) global.sessionStorage.removeItem('archsaga_admin_user');
        } catch (e) {}
        var target = 'index.html?redirect=' + encodeURIComponent(global.location.pathname + (global.location.search || ''));
        global.location.replace(target);
      });
  }

  function logoutAdminSession() {
    try {
      if (global.sessionStorage) global.sessionStorage.removeItem('archsaga_admin_user');
    } catch (e) {}
    if (typeof global.fetch !== 'function') {
      if (global.location) global.location.replace('index.html');
      return Promise.resolve();
    }
    return global.fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
      .catch(function () {})
      .finally(function () {
        if (global.location) global.location.replace('index.html');
      });
  }

  function bindLayoutInteractions() {
    var profileBtn = document.getElementById('topProfileBtn');
    var profileContainer = profileBtn ? profileBtn.closest('.profile-dropdown-container') : null;
    if (profileBtn && profileContainer && !profileBtn.getAttribute('data-layout-bound')) {
      profileBtn.setAttribute('data-layout-bound', 'true');
      profileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        profileContainer.classList.toggle('active');
      });
      document.addEventListener('click', function (e) {
        if (!profileContainer.contains(e.target)) {
          profileContainer.classList.remove('active');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          profileContainer.classList.remove('active');
        }
      });
    }

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !logoutBtn.getAttribute('data-layout-bound')) {
      logoutBtn.setAttribute('data-layout-bound', 'true');
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        logoutAdminSession();
      });
    }

    var menuBtn = document.getElementById('mobileMenuBtn');
    if (menuBtn && !menuBtn.getAttribute('data-layout-bound')) {
      menuBtn.setAttribute('data-layout-bound', 'true');
      var overlay = document.querySelector('.sidebar-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);
      }
      menuBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        document.body.classList.toggle('sidebar-open');
      });
      overlay.addEventListener('click', function () {
        document.body.classList.remove('sidebar-open');
      });
    }
  }

  // Synchronous render so page scripts loaded right after layout.js see full DOM
  renderLayout();
  bindLayoutInteractions();
  bootInitialSkeletons();

  // Public API for dynamic Cloudflare KV / D1 hydration
  global.ArchSagaLayout = {
    render: renderLayout,
    getCurrentPage: getCurrentPage,
    enforceAuth: enforceAuthSession,
    logout: logoutAdminSession,
    setActiveUsers: function (count) {
      var el = document.getElementById('headerActiveUsersCount');
      if (el) el.textContent = String(count);
      hideHeaderUsersSkeleton();
    },
    setNotifications: function (hasUnread) {
      var badge = document.querySelector('.sidebar-bottom .notif-badge');
      var link = document.querySelector('.sidebar-bottom .sidebar-link');
      if (!link) return;
      if (hasUnread && !badge) {
        var span = document.createElement('span');
        span.className = 'notif-badge';
        link.appendChild(span);
      } else if (!hasUnread && badge) {
        badge.remove();
      }
    },
    setProfile: function (user) {
      if (!user) return;
      var nameEl = document.getElementById('dropdownUserName');
      var emailEl = document.getElementById('dropdownUserEmail');
      var roleEl = document.querySelector('#profileDropdown .role-badge');
      if (user.name && nameEl) nameEl.textContent = user.name;
      if (user.email && emailEl) emailEl.textContent = user.email;
      if (user.role && roleEl) roleEl.textContent = user.role;
      if (user.avatarUrl) {
        var topBtn = document.getElementById('topProfileBtn');
        var dropAva = document.querySelector('#profileDropdown .dropdown-avatar');
        [topBtn, dropAva].forEach(function (el) {
          if (el) {
            el.style.backgroundImage = 'url(' + user.avatarUrl + ')';
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center';
          }
        });
      }
    }
  };

  global.ArchSagaSkeleton = {
    showGrid: showGridSkeleton,
    hideGrid: hideGridSkeleton,
    showWidget: showWidgetSkeleton,
    hideWidget: hideWidgetSkeleton,
    showHeaderUsers: showHeaderUsersSkeleton,
    hideHeaderUsers: hideHeaderUsersSkeleton,
    runWithSkeleton: runWithSkeleton
  };

  function applyGlobalAdminTheme(theme) {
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
  }

  function syncGlobalAdminTheme() {
    try {
      var cached = JSON.parse(localStorage.getItem('archsaga_theme_cache_v1') || 'null');
      if (cached && cached.primary) applyGlobalAdminTheme(cached);
    } catch (e) {}
    fetch('/api/public/theme')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.theme) return;
        applyGlobalAdminTheme(d.theme);
        try { localStorage.setItem('archsaga_theme_cache_v1', JSON.stringify(d.theme)); } catch (e) {}
      })
      .catch(function () {});
  }

  syncGlobalAdminTheme();
  enforceAuthSession();
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('pageshow', enforceAuthSession);
  }
})(window);
