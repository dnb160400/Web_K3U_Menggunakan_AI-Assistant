/* ============================================================
   SiK3U — app.js
   Main application logic: login, navigation, charts, modals
   ============================================================ */

'use strict';

/* ── STATE ── */
let currentUser = { name: 'Admin User', role: 'Admin', email: 'admin@k3u.com' };
let isDark = false;
let chartInsiden = null, chartKategori = null, chartInspeksi = null;
let chartLimbah = null, chartMonitoring = null, chartTrendInsiden = null, chartApdDivisi = null;
let sidebarOpen = false;

/* ── ROLE CONFIG ── */
const ROLES = {
  'Admin':       { color: 'bg-danger',  avatar: 'AU', email: 'admin@k3u.com' },
  'HSE Officer': { color: 'bg-warning text-dark', avatar: 'SR', email: 'hse@k3u.com' },
  'Supervisor':  { color: 'bg-success', avatar: 'RS', email: 'spv@k3u.com' },
  'Employee':    { color: 'bg-info',    avatar: 'EK', email: 'karyawan@k3u.com' }
};

/* ── PAGE BREADCRUMBS ── */
const PAGE_INFO = {
  dashboard: 'Dashboard',
  profil:    'Profil Perusahaan',
  karyawan:  'Data Karyawan',
  apd:       'Manajemen APD',
  pelatihan: 'Pelatihan K3',
  insiden:   'Pelaporan Insiden',
  hira:      'HIRA',
  inspeksi:  'Inspeksi K3',
  emergency: 'Emergency Response',
  limbah:    'Pengelolaan Limbah',
  monitoring:'Monitoring Lingkungan',
  dokumen:   'Dokumen K3',
  audit:     'Audit K3',
  laporan:   'Laporan & Analitik',
  pengguna:  'Manajemen Pengguna'
};

/* ============================================================
   LOGIN
   ============================================================ */
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  if (!user || !pass) return showToast('Isi email dan password!', 'warning');
  doLogin('Admin');
});

function quickLogin(role) {
  doLogin(role);
}

function doLogin(role) {
  const info = ROLES[role] || ROLES['Admin'];
  currentUser = { name: role === 'Admin' ? 'Admin User' : (role === 'HSE Officer' ? 'Siti Rahayu' : role === 'Supervisor' ? 'Rudi Santoso' : 'Karyawan'), role, email: info.email };

  const loginPage = document.getElementById('loginPage');
  const mainApp   = document.getElementById('mainApp');

  loginPage.style.opacity = '0';
  loginPage.style.transform = 'scale(0.97)';
  loginPage.style.transition = '0.4s ease';

  setTimeout(() => {
    loginPage.classList.add('d-none');
    mainApp.classList.remove('d-none');
    mainApp.style.opacity = '0';
    setTimeout(() => {
      mainApp.style.transition = '0.4s ease';
      mainApp.style.opacity = '1';
    }, 30);
    updateUserUI();
    showPage('dashboard');
    initAllCharts();
    showToast(`Selamat datang, ${currentUser.name}!`, 'success');
  }, 400);
}

function logout() {
  const mainApp   = document.getElementById('mainApp');
  const loginPage = document.getElementById('loginPage');
  mainApp.style.opacity = '0';
  mainApp.style.transition = '0.3s ease';
  setTimeout(() => {
    mainApp.classList.add('d-none');
    loginPage.classList.remove('d-none');
    loginPage.style.opacity = '1';
    loginPage.style.transform = 'scale(1)';
    loginPage.style.transition = '0.3s ease';
    destroyCharts();
  }, 300);
}

function updateUserUI() {
  const info = ROLES[currentUser.role] || ROLES['Admin'];
  const initials = info.avatar;
  document.getElementById('sidebarAvatar').textContent = initials;
  document.getElementById('sidebarName').textContent   = currentUser.name;
  document.getElementById('sidebarRole').innerHTML     = `<span class="badge ${info.color}">${currentUser.role}</span>`;
  document.getElementById('topbarAvatar').textContent  = initials;
  document.getElementById('topbarName').textContent    = currentUser.name;
  document.getElementById('topbarRole').textContent    = currentUser.role;
}

function togglePass() {
  const inp  = document.getElementById('loginPass');
  const icon = document.getElementById('eyeIcon');
  if (inp.type === 'password') {
    inp.type = 'text';
    icon.className = 'bi bi-eye-slash';
  } else {
    inp.type = 'password';
    icon.className = 'bi bi-eye';
  }
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page-section').forEach(p => p.classList.add('d-none'));
  // Show target
  const target = document.getElementById('page-' + pageId);
  if (target) target.classList.remove('d-none');

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('onclick')?.includes(`'${pageId}'`)) {
      item.classList.add('active');
    }
  });

  // Breadcrumb
  const bc = document.getElementById('breadcrumb');
  if (bc) {
    bc.innerHTML = `
      <li class="breadcrumb-item"><a href="#">SiK3U</a></li>
      <li class="breadcrumb-item active">${PAGE_INFO[pageId] || pageId}</li>`;
  }

  // Init page-specific charts
  requestAnimationFrame(() => initPageCharts(pageId));

  // Close sidebar on mobile
  if (window.innerWidth < 992 && sidebarOpen) toggleSidebar();

  // Scroll to top
  document.getElementById('mainContent')?.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   SIDEBAR
   ============================================================ */
function toggleSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');

  if (window.innerWidth >= 992) {
    document.body.classList.toggle('sidebar-collapsed');
  } else {
    sidebarOpen = !sidebarOpen;
    sidebar.classList.toggle('open', sidebarOpen);
    overlay?.classList.toggle('show', sidebarOpen);
  }
}

/* ============================================================
   DARK MODE
   ============================================================ */
function toggleDark() {
  isDark = !isDark;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const icon = document.getElementById('darkIcon');
  if (icon) icon.className = isDark ? 'bi bi-sun' : 'bi bi-moon-stars';
  // Redraw charts for dark mode
  destroyCharts();
  initAllCharts();
  const page = document.querySelector('.page-section:not(.d-none)');
  if (page) {
    const pid = page.id.replace('page-', '');
    initPageCharts(pid);
  }
}

/* ============================================================
   NOTIFICATIONS & USER MENU
   ============================================================ */
function toggleNotif() {
  const dd = document.getElementById('notifDropdown');
  dd?.classList.toggle('d-none');
  document.getElementById('userMenu')?.classList.add('d-none');
}

function toggleUserMenu() {
  const menu = document.getElementById('userMenu');
  menu?.classList.toggle('d-none');
  document.getElementById('notifDropdown')?.classList.add('d-none');
}

document.addEventListener('click', function(e) {
  if (!e.target.closest('.notif-btn')) {
    document.getElementById('notifDropdown')?.classList.add('d-none');
  }
  if (!e.target.closest('.topbar-user')) {
    document.getElementById('userMenu')?.classList.add('d-none');
  }
});

/* ============================================================
   MODALS
   ============================================================ */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const modal = new bootstrap.Modal(el);
  modal.show();
}

/* ============================================================
   TABLE FILTER
   ============================================================ */
function filterTable(input, tableId) {
  const q     = input.value.toLowerCase();
  const rows  = document.querySelectorAll(`#${tableId} tbody tr`);
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

/* ============================================================
   HIRA RISK CALCULATOR
   ============================================================ */
function calcRisk() {
  const k = parseInt(document.getElementById('hiraKemungkinan')?.value) || 0;
  const s = parseInt(document.getElementById('hiraKeparahan')?.value)   || 0;
  const el = document.getElementById('riskResult');
  if (!el) return;

  if (!k || !s) {
    el.innerHTML = '<span class="text-muted">Isi kemungkinan & keparahan</span>';
    el.style.borderColor = 'var(--border)';
    return;
  }

  const score = k * s;
  let level, cls, border;
  if      (score >= 17) { level = 'EKSTREM';  cls = 'text-white'; border = '#c82333'; el.style.background = '#c82333'; }
  else if (score >= 10) { level = 'TINGGI';   cls = 'text-white'; border = '#dc3545'; el.style.background = '#dc3545'; }
  else if (score >= 5)  { level = 'SEDANG';   cls = 'text-dark';  border = '#ffc107'; el.style.background = '#fff3cd'; }
  else                  { level = 'RENDAH';   cls = 'text-dark';  border = '#198754'; el.style.background = '#d4edda'; }

  el.style.borderColor = border;
  el.innerHTML = `<span class="${cls} fw-bold">${score} — Risiko ${level}</span>`;
}

/* ============================================================
   CHECKLIST BUILDER (Inspeksi)
   ============================================================ */
function addChecklistItem() {
  const builder = document.querySelector('.checklist-builder');
  if (!builder) return;
  const div = document.createElement('div');
  div.className = 'checklist-item d-flex gap-2 mb-2';
  div.innerHTML = `
    <input type="text" class="form-control form-control-sm" placeholder="Item inspeksi...">
    <button class="btn btn-sm btn-outline-danger" onclick="this.closest('.checklist-item').remove()">
      <i class="bi bi-x"></i>
    </button>`;
  builder.insertBefore(div, builder.lastElementChild);
  div.querySelector('input').focus();
}

/* ============================================================
   DOCUMENT CATEGORY FILTER
   ============================================================ */
function filterDocs(type) {
  showToast(`Filter: ${type}`, 'info');
}

/* ============================================================
   CHART SWITCH (Dashboard)
   ============================================================ */
function switchChart(type) {
  document.querySelectorAll('.active-chart-btn').forEach(b => b.classList.remove('active-chart-btn'));
  event.target.classList.add('active-chart-btn');

  if (chartInsiden) {
    chartInsiden.config.type = type;
    chartInsiden.update();
  }
}

/* ============================================================
   CHARTS — INIT ALL
   ============================================================ */
const LABELS_MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

function chartDefaults() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    textColor:    dark ? '#8A9BB0' : '#6B7B8D',
    gridColor:    dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
    tooltipBg:    dark ? '#1A2535' : '#fff',
    tooltipText:  dark ? '#E2EAF4' : '#1A2B3C',
  };
}

function destroyCharts() {
  [chartInsiden, chartKategori, chartInspeksi, chartLimbah,
   chartMonitoring, chartTrendInsiden, chartApdDivisi].forEach(c => { if (c) c.destroy(); });
  chartInsiden = chartKategori = chartInspeksi = null;
  chartLimbah = chartMonitoring = chartTrendInsiden = chartApdDivisi = null;
}

function initAllCharts() {
  initDashboardCharts();
}

function initPageCharts(pageId) {
  switch (pageId) {
    case 'dashboard': initDashboardCharts(); break;
    case 'limbah':    initLimbahChart();     break;
    case 'monitoring': initMonitoringChart(); break;
    case 'laporan':   initLaporanCharts();   break;
  }
}

/* === DASHBOARD CHARTS === */
function initDashboardCharts() {
  const d = chartDefaults();

  // Bar/Line — Kecelakaan Bulanan
  const c1 = document.getElementById('chartInsiden');
  if (c1 && !chartInsiden) {
    chartInsiden = new Chart(c1, {
      type: 'bar',
      data: {
        labels: LABELS_MONTHS,
        datasets: [{
          label: 'Insiden',
          data: [3,2,4,1,3,2,1,2,1,2,0,2],
          backgroundColor: 'rgba(240,120,0,0.8)',
          borderColor: 'rgba(240,120,0,1)',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }, {
          label: 'Hampir Celaka',
          data: [5,4,6,3,5,4,3,4,3,3,2,3],
          backgroundColor: 'rgba(13,43,78,0.7)',
          borderColor: 'rgba(13,43,78,1)',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 } } },
          tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText, borderColor: '#ddd', borderWidth: 1 }
        },
        scales: {
          x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
          y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } }, beginAtZero: true }
        }
      }
    });
  }

  // Doughnut — Kategori Insiden
  const c2 = document.getElementById('chartKategori');
  if (c2 && !chartKategori) {
    chartKategori = new Chart(c2, {
      type: 'doughnut',
      data: {
        labels: ['Fisik','Kimia','Ergonomi','Psikososial','Lainnya'],
        datasets: [{
          data: [35,20,25,12,8],
          backgroundColor: ['#0D2B4E','#F07800','#198754','#0dcaf0','#6c757d'],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 }, padding: 12 } },
          tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText }
        },
        cutout: '60%'
      }
    });
  }

  // Line — Inspeksi K3
  const c3 = document.getElementById('chartInspeksi');
  if (c3 && !chartInspeksi) {
    chartInspeksi = new Chart(c3, {
      type: 'line',
      data: {
        labels: LABELS_MONTHS,
        datasets: [{
          label: 'Terlaksana',
          data: [2,2,3,2,3,2,2,3,2,3,2,2],
          borderColor: '#198754',
          backgroundColor: 'rgba(25,135,84,0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointBackgroundColor: '#198754',
          pointRadius: 4,
        }, {
          label: 'Dijadwalkan',
          data: [2,2,3,3,3,3,3,3,3,3,3,3],
          borderColor: '#0D2B4E',
          backgroundColor: 'rgba(13,43,78,0.05)',
          fill: false,
          tension: 0.4,
          borderWidth: 2,
          borderDash: [4,4],
          pointBackgroundColor: '#0D2B4E',
          pointRadius: 3,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 } } },
          tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText }
        },
        scales: {
          x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
          y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } }, beginAtZero: true }
        }
      }
    });
  }
}

/* === LIMBAH CHART === */
function initLimbahChart() {
  const d  = chartDefaults();
  const c = document.getElementById('chartLimbah');
  if (!c || chartLimbah) return;
  chartLimbah = new Chart(c, {
    type: 'bar',
    data: {
      labels: LABELS_MONTHS,
      datasets: [{
        label: 'Dihasilkan (Ton)',
        data: [2.1,1.8,2.4,2.0,2.3,1.9,2.5,2.2,2.3,2.1,2.4,2.0],
        backgroundColor: 'rgba(220,53,69,0.8)',
        borderRadius: 5,
        borderSkipped: false,
      }, {
        label: 'Diangkut (Ton)',
        data: [1.8,1.7,2.1,1.8,2.0,1.7,2.2,2.0,2.1,1.9,2.2,1.8],
        backgroundColor: 'rgba(25,135,84,0.8)',
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'top', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 } } },
        tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText }
      },
      scales: {
        x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
        y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } }, beginAtZero: true }
      }
    }
  });
}

/* === MONITORING CHART === */
function initMonitoringChart() {
  const d  = chartDefaults();
  const c = document.getElementById('chartMonitoring');
  if (!c || chartMonitoring) return;
  chartMonitoring = new Chart(c, {
    type: 'line',
    data: {
      labels: ['Jun','Jul','Agu','Sep','Okt','Nov'],
      datasets: [{
        label: 'Kebisingan (dB)',
        data: [78,80,82,81,83,82],
        borderColor: '#ffc107',
        backgroundColor: 'rgba(255,193,7,0.1)',
        fill: false, tension: 0.4, borderWidth: 2, pointRadius: 4
      }, {
        label: 'Suhu (°C)',
        data: [29,30,31,32,31,32],
        borderColor: '#dc3545',
        backgroundColor: 'rgba(220,53,69,0.1)',
        fill: false, tension: 0.4, borderWidth: 2, pointRadius: 4
      }, {
        label: 'AQI',
        data: [38,42,40,44,41,42],
        borderColor: '#198754',
        backgroundColor: 'rgba(25,135,84,0.1)',
        fill: false, tension: 0.4, borderWidth: 2, pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'top', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 } } },
        tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText }
      },
      scales: {
        x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
        y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } }
      }
    }
  });
}

/* === LAPORAN CHARTS === */
function initLaporanCharts() {
  const d  = chartDefaults();

  const c1 = document.getElementById('chartTrendInsiden');
  if (c1 && !chartTrendInsiden) {
    chartTrendInsiden = new Chart(c1, {
      type: 'line',
      data: {
        labels: LABELS_MONTHS,
        datasets: [{
          label: 'Insiden 2024',
          data: [3,2,4,1,3,2,1,2,1,2,0,2],
          borderColor: '#F07800',
          backgroundColor: 'rgba(240,120,0,0.08)',
          fill: true, tension: 0.4, borderWidth: 3, pointRadius: 5, pointBackgroundColor: '#F07800'
        }, {
          label: 'Insiden 2023',
          data: [4,3,5,3,4,3,3,3,2,3,2,3],
          borderColor: '#0D2B4E',
          backgroundColor: 'rgba(13,43,78,0.05)',
          fill: false, tension: 0.4, borderWidth: 2, borderDash: [5,4], pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top', labels: { color: d.textColor, boxWidth: 12, font: { size: 11 } } },
          tooltip: { backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText }
        },
        scales: {
          x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
          y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } }, beginAtZero: true }
        }
      }
    });
  }

  const c2 = document.getElementById('chartApdDivisi');
  if (c2 && !chartApdDivisi) {
    chartApdDivisi = new Chart(c2, {
      type: 'bar',
      data: {
        labels: ['Produksi','Gudang','Workshop','Kantor','K3','Lapangan'],
        datasets: [{
          label: 'Kepatuhan APD (%)',
          data: [96,91,94,88,99,92],
          backgroundColor: ['#0D2B4E','#163D6E','#F07800','#1a5fa8','#198754','#fd7e14'],
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: d.tooltipBg, bodyColor: d.tooltipText, titleColor: d.tooltipText,
            callbacks: { label: ctx => ` ${ctx.raw}%` }
          }
        },
        scales: {
          x: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 } } },
          y: { grid: { color: d.gridColor }, ticks: { color: d.textColor, font: { size: 11 }, callback: v => v + '%' }, min: 80, max: 100 }
        }
      }
    });
  }
}

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(msg, type = 'info') {
  const colors = {
    success: '#198754', danger: '#dc3545', warning: '#fd7e14', info: '#0D2B4E'
  };
  const icons = {
    success: 'bi-check-circle-fill', danger: 'bi-x-circle-fill',
    warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill'
  };

  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = 'position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;display:flex;flex-direction:column;gap:8px;';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.style.cssText = `
    display:flex;align-items:center;gap:10px;
    background:${colors[type] || colors.info};color:#fff;
    padding:12px 18px;border-radius:10px;font-size:0.83rem;font-weight:500;
    box-shadow:0 8px 24px rgba(0,0,0,0.2);
    animation:slideIn 0.3s ease;max-width:320px;`;
  toast.innerHTML = `<i class="bi ${icons[type] || icons.info}" style="font-size:1.1rem;flex-shrink:0"></i>${msg}`;

  const style = document.createElement('style');
  style.textContent = '@keyframes slideIn{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:translateX(0)}}@keyframes slideOut{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(30px)}}';
  if (!document.getElementById('toastStyle')) { style.id = 'toastStyle'; document.head.appendChild(style); }

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* ============================================================
   INIT ON LOAD
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Create sidebar overlay
  if (!document.getElementById('sidebarOverlay')) {
    const ov = document.createElement('div');
    ov.className = 'sidebar-overlay';
    ov.id = 'sidebarOverlay';
    ov.onclick = () => toggleSidebar();
    document.body.appendChild(ov);
  }

  // Keyboard shortcut: Ctrl+D = toggle dark
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === 'd') { e.preventDefault(); toggleDark(); }
  });
});