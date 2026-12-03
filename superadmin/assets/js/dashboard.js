/*
  Admin Dashboard — ArchSaga
  Dashboard Charts & Interactivity
  Compatible with Chart.js v2.8.0
*/

(function () {
  'use strict';

  // =============================================
  // SIDEBAR ACTIVE STATE
  // =============================================
  var sidebarLinks = document.querySelectorAll('.sidebar-link[data-tooltip]');
  sidebarLinks.forEach(function(link) {
    link.addEventListener('click', function (e) {
      if (this.getAttribute('href') === '#') {
        e.preventDefault();
      }
      sidebarLinks.forEach(function(l) { l.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  // =============================================
  // TOP TABS
  // =============================================
  var topTabs = document.querySelectorAll('.top-tab');
  topTabs.forEach(function(tab) {
    tab.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href && href !== '#') {
        return;
      }
      e.preventDefault();
      topTabs.forEach(function(t) { t.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  // =============================================
  // ANIMATED COUNTERS
  // =============================================
  function animateCounter(el, target, duration) {
    duration = duration || 1500;
    var startTime = performance.now();
    var format = el.getAttribute('data-format') || 'number';

    function update(currentTime) {
      var elapsed = currentTime - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(target * eased);

      if (format === 'currency') {
        el.textContent = '₹' + current.toLocaleString('en-IN');
      } else {
        el.textContent = current.toLocaleString('en-IN');
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }
    requestAnimationFrame(update);
  }

  // Run counters on page load
  document.querySelectorAll('[data-counter]').forEach(function(el) {
    var target = parseInt(el.getAttribute('data-counter'), 10);
    var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
    setTimeout(function() { animateCounter(el, target, 1500); }, delay);
  });

  // =============================================
  // CHART.JS v2.8 — SHARED DEFAULTS
  // =============================================
  Chart.defaults.global.defaultFontFamily = "'Inter', -apple-system, sans-serif";
  Chart.defaults.global.defaultFontSize = 11;
  Chart.defaults.global.defaultFontColor = '#a1a1aa';
  Chart.defaults.global.tooltips.backgroundColor = '#000';
  Chart.defaults.global.tooltips.cornerRadius = 8;
  Chart.defaults.global.tooltips.xPadding = 12;
  Chart.defaults.global.tooltips.yPadding = 10;
  Chart.defaults.global.tooltips.titleFontSize = 12;
  Chart.defaults.global.tooltips.bodyFontSize = 12;
  Chart.defaults.global.tooltips.displayColors = false;

  var rootStyles = getComputedStyle(document.documentElement);
  var primaryColor = rootStyles.getPropertyValue('--dash-primary').trim() || '#E96E28';
  var secondaryColor = rootStyles.getPropertyValue('--dash-secondary').trim() || '#1a1a1a';

  // =============================================
  // 1) GLOBAL VISITORS BAR CHART
  // =============================================
  var chartDataOverride = window.ARCHSAGA_DASHBOARD_CHARTS || {};
  var activityEl = document.getElementById('activityChart');
  if (activityEl) {
    var activityData = Array.isArray(chartDataOverride.visitors) ? chartDataOverride.visitors : [0, 0, 0, 0, 0, 0, 0];
    var barColors = activityData.map(function(val, i) {
      return i === 3 ? primaryColor : '#e5e5e5';
    });

    new Chart(activityEl.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Visitors',
          data: activityData,
          backgroundColor: barColors,
          hoverBackgroundColor: primaryColor,
          barPercentage: 0.55,
          categoryPercentage: 0.7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: false },
        tooltips: {
          callbacks: {
            label: function(tooltipItem) {
              return tooltipItem.yLabel.toLocaleString('en-IN') + ' visitors';
            }
          }
        },
        scales: {
          xAxes: [{
            gridLines: { display: false, drawBorder: false },
            ticks: {
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontColor: '#a1a1aa',
              fontStyle: '500'
            }
          }],
          yAxes: [{
            display: false,
            ticks: { beginAtZero: true }
          }]
        }
      }
    });
  }

  // =============================================
  // 2) COMPARISON LINE CHART (2024 vs 2025)
  // =============================================
  var comparisonEl = document.getElementById('comparisonChart');
  if (comparisonEl) {
    var ctx2 = comparisonEl.getContext('2d');

    // Gradient fill for 2025 line
    var gradient2025 = ctx2.createLinearGradient(0, 0, 0, 200);
    gradient2025.addColorStop(0, 'rgba(233, 110, 40, 0.16)');
    gradient2025.addColorStop(1, 'rgba(233, 110, 40, 0)');

    new Chart(ctx2, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Current',
            data: Array.isArray(chartDataOverride.leadsCurrent) ? chartDataOverride.leadsCurrent : [0, 0, 0, 0, 0, 0, 0],
            borderColor: primaryColor,
            backgroundColor: gradient2025,
            borderWidth: 2.5,
            fill: true,
            lineTension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: primaryColor,
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
          },
          {
            label: 'Previous',
            data: Array.isArray(chartDataOverride.leadsPrevious) ? chartDataOverride.leadsPrevious : [0, 0, 0, 0, 0, 0, 0],
            borderColor: secondaryColor,
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [5, 5],
            fill: false,
            lineTension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#000',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: false },
        tooltips: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function(tooltipItem, data) {
              var label = data.datasets[tooltipItem.datasetIndex].label;
              return label + ': ' + tooltipItem.yLabel.toLocaleString('en-IN') + ' leads';
            }
          }
        },
        hover: { mode: 'index', intersect: false },
        scales: {
          xAxes: [{
            gridLines: { display: false, drawBorder: false },
            ticks: {
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontColor: '#a1a1aa',
              fontStyle: '500'
            }
          }],
          yAxes: [{
            gridLines: {
              color: 'rgba(0,0,0,0.04)',
              drawBorder: false,
              zeroLineColor: 'rgba(0,0,0,0.04)'
            },
            ticks: {
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontColor: '#a1a1aa',
              fontStyle: '500',
              callback: function(value) {
                return value;
              }
            }
          }]
        }
      }
    });
  }

  // =============================================
  // 3) ACTIVE LEADS TREND LINE CHART
  // =============================================
  var growthEl = document.getElementById('growthChart');
  if (growthEl) {
    var ctx3 = growthEl.getContext('2d');

    var gradientGrowth = ctx3.createLinearGradient(0, 0, 0, 180);
    gradientGrowth.addColorStop(0, 'rgba(0,0,0,0.05)');
    gradientGrowth.addColorStop(1, 'rgba(0,0,0,0)');

    new Chart(ctx3, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Active Leads',
          data: Array.isArray(chartDataOverride.activeLeadsTrend) ? chartDataOverride.activeLeadsTrend : [0, 0, 0, 0, 0, 0, 0],
          borderColor: '#000',
          backgroundColor: gradientGrowth,
          borderWidth: 2,
          fill: true,
          lineTension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#000',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: primaryColor,
          pointHoverBorderColor: secondaryColor,
          pointHoverBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: false },
        tooltips: {
          callbacks: {
            label: function(tooltipItem) {
              return tooltipItem.yLabel + ' active leads';
            }
          }
        },
        scales: {
          xAxes: [{
            gridLines: { display: false, drawBorder: false },
            ticks: {
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontColor: '#a1a1aa',
              fontStyle: '500'
            }
          }],
          yAxes: [{
            gridLines: {
              color: 'rgba(0,0,0,0.04)',
              drawBorder: false,
              zeroLineColor: 'rgba(0,0,0,0.04)'
            },
            ticks: {
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontColor: '#a1a1aa',
              fontStyle: '500',
              callback: function(value) {
                return value;
              }
            }
          }]
        }
      }
    });
  }

  // =============================================
  // PROGRESS BAR ANIMATION
  // =============================================
  function animateProgressBars() {
    document.querySelectorAll('.inv-progress-fill').forEach(function(bar) {
      var target = bar.getAttribute('data-width') || '0%';
      setTimeout(function() {
        bar.style.width = target;
      }, 600);
    });
  }
  animateProgressBars();

  // =============================================
  // WIDGET HOVER EFFECT
  // =============================================
  document.querySelectorAll('.widget-card').forEach(function(card) {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-2px)';
    });
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });

  // =============================================
  // FEATURED CARD CLOSE
  // =============================================
  var closeBtn = document.querySelector('.featured-card .close-btn');
  if (closeBtn && closeBtn.tagName === 'BUTTON') {
    closeBtn.addEventListener('click', function() {
      var card = this.closest('.featured-card');
      card.style.transition = 'all 0.3s ease';
      card.style.transform = 'scale(0.95)';
      card.style.opacity = '0';
      setTimeout(function() {
        card.style.display = 'none';
        var grid = document.querySelector('.dashboard-grid');
        if (grid) {
          grid.style.gridTemplateColumns = '1fr 1.4fr';
        }
      }, 300);
    });
  }

  // =============================================
  // DATE RANGE
  // =============================================
  var today = new Date();
  var dateStartEl = document.getElementById('dateStart');
  var dateEndEl = document.getElementById('dateEnd');

  if (dateStartEl) {
    var start = new Date(today);
    start.setDate(start.getDate() - 7);
    dateStartEl.textContent = formatDate(start);
  }
  if (dateEndEl) {
    dateEndEl.textContent = formatDate(today);
  }

  function formatDate(date) {
    return date.getDate() + '.' + (date.getMonth() + 1) + '.' + date.getFullYear();
  }

  // =============================================
  // PROFILE DROPDOWN TOGGLE
  // =============================================
  var profileContainer = document.querySelector('.profile-dropdown-container');
  var profileBtn = document.getElementById('topProfileBtn');
  
  if (profileContainer && profileBtn) {
    profileBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      profileContainer.classList.toggle('active');
    });
    
    document.addEventListener('click', function (e) {
      if (!profileContainer.contains(e.target)) {
        profileContainer.classList.remove('active');
      }
    });
  }

  function showDashToast(message) {
    var existing = document.querySelector('.save-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'save-toast';
    toast.innerHTML = '<i class="fas fa-check-circle lime-check"></i> ' + message;
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 280);
    }, 2600);
  }

  // Logout
  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      showDashToast('Logging out...');
      if (window.ArchSagaLayout && typeof window.ArchSagaLayout.logout === 'function') {
        window.ArchSagaLayout.logout();
      } else {
        setTimeout(function () { window.location.href = 'index.html'; }, 600);
      }
    });
  }

  // =============================================
  // MOBILE MENU TOGGLE
  // =============================================
  var menuBtn = document.getElementById('mobileMenuBtn');
  if (menuBtn) {
    // Create overlay dynamically if it doesn't exist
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

  // =============================================
  // LIVE CLOUDFLARE D1 + KV BOOTSTRAP COUNTERS
  // =============================================
  function hydrateDashboardFromBackend() {
    if (typeof fetch !== 'function') return;
    fetch('/api/bootstrap', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.overview) return;
        var ov = data.overview;

        var featuredStats = document.querySelectorAll('.featured-stat-big .fs-value');
        if (featuredStats[0]) animateCounter(featuredStats[0], Number(ov.approvedProviders || 0), 700);
        if (featuredStats[1]) animateCounter(featuredStats[1], Number(ov.pendingProviders || 0), 700);

        var bottomStats = document.querySelectorAll('.featured-bottom-stats .fb-value');
        if (bottomStats[0]) animateCounter(bottomStats[0], Number(ov.totalProviders || 0), 700);
        if (bottomStats[1]) animateCounter(bottomStats[1], Number(ov.totalLeads || 0), 700);

        var weeklyEl = document.querySelector('.featured-bottom-stats .fb-stat.black .fb-sub');
        if (weeklyEl) animateCounter(weeklyEl, Number(data.activeUsers || 0), 700);

        var activityNum = document.querySelector('.activity-card .widget-big-number');
        if (activityNum) animateCounter(activityNum, Number(data.activeUsers || 0), 700);

        var compNum = document.querySelector('.comparison-card .widget-big-number');
        if (compNum) animateCounter(compNum, Number(ov.totalLeads || 0), 700);

        var growthNum = document.querySelector('.growth-card .widget-big-number');
        if (growthNum) animateCounter(growthNum, Number(ov.totalLeads || 0), 700);

        var awaitingEl = document.querySelector('.growth-card .fz-14.text-tertiary');
        if (awaitingEl) awaitingEl.textContent = Number(ov.awaitingVerifyLeads || 0) + ' Awaiting Verification';

        var growthMetaStrong = document.querySelectorAll('.growth-card .growth-meta-item strong');
        if (growthMetaStrong[0]) growthMetaStrong[0].textContent = String(Number(ov.approvedProviders || 0));
        if (growthMetaStrong[1]) growthMetaStrong[1].textContent = String(Number(ov.pendingProviders || 0));

        var totalFirms = Number(ov.architects || 0) + Number(ov.interiors || 0) + Number(ov.suppliers || 0) + Number(ov.builders || 0);
        var invPctEl = document.querySelector('.investment-card .widget-big-number');
        if (invPctEl) {
          var pct = ov.totalProviders > 0 ? Math.round((Number(ov.approvedProviders || 0) / ov.totalProviders) * 100) : 0;
          invPctEl.innerHTML = pct + '<span>%</span>';
        }

        var mixValues = [Number(ov.architects || 0), Number(ov.interiors || 0), Number(ov.suppliers || 0), Number(ov.builders || 0)];
        document.querySelectorAll('.investment-card .inv-progress-item').forEach(function (row, idx) {
          var count = mixValues[idx] || 0;
          var fill = row.querySelector('.inv-progress-fill');
          var valEl = row.querySelector('.inv-progress-value');
          var barPct = totalFirms > 0 ? Math.max(8, Math.round((count / totalFirms) * 100)) : 0;
          if (fill) fill.style.width = barPct + '%';
          if (valEl) valEl.textContent = String(count);
        });
      })
      .catch(function () {});
  }

  hydrateDashboardFromBackend();

})();
