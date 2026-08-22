import { api, AuthService, TokenManager } from './api.js';
import { applyLang, currentLang, t } from './i18n.js';

// ─── State ───────────────────────────────────
const state = {
  user: null,
  pendingTwoFactor: null,
  showingBackupCode: false,
  twofaSetupData: null,
};

// ─── Crop recommendation model ───────────────
// URL of the deployed ML model (Flask app). Set VITE_MODEL_URL in
// frontend/.env.production to your Railway model URL; falls back to the
// hosted copy so the app keeps working until you deploy your own.
const MODEL_URL = import.meta.env.VITE_MODEL_URL || 'https://crop-model-production-ef94.up.railway.app/';

function mountModel() {
  const fr = document.getElementById('overview-iframe');
  if (fr && !fr.src) fr.src = modelUrlWithSoil();
  const link = document.getElementById('open-model-link');
  if (link) link.href = MODEL_URL;
}

// Forward ?n&p&k&ph from THIS page's URL onto the cross-origin model iframe,
// so the soil form inside it can read and fill them (e.g. from the SLUSI bookmarklet).
function modelUrlWithSoil() {
  const here = new URLSearchParams(window.location.search);
  const out = new URLSearchParams();
  ['n', 'p', 'k', 'ph'].forEach(key => { if (here.has(key)) out.set(key, here.get(key)); });
  out.set('lang', currentLang());   // tell the embedded model which language to render
  const qs = out.toString();
  return qs ? MODEL_URL + (MODEL_URL.includes('?') ? '&' : '?') + qs : MODEL_URL;
}

// ─── Language (i18n) ─────────────────────────
window.setLang = function (lang) {
  applyLang(lang);
  const sw = document.getElementById('lang-switch'); if (sw) sw.value = lang;
  renderTut();   // tutorial buttons are set in JS
  const fr = document.getElementById('overview-iframe');
  try { fr && fr.contentWindow && fr.contentWindow.postMessage({ type: 'km:lang', lang }, '*'); } catch (_) {}
};

// ─── Iframe helpers ──────────────────────────
window.onIframeLoad = function () {
  const el = document.getElementById('iframe-loading');
  if (el) { el.style.opacity = '0'; setTimeout(() => el.style.display = 'none', 380); }
};
window.reloadIframe = function () {
  const el = document.getElementById('iframe-loading');
  const fr = document.getElementById('overview-iframe');
  if (el) { el.style.display = 'flex'; el.style.opacity = '1'; }
  if (fr) { const s = fr.src || MODEL_URL; fr.src = ''; fr.src = s; }
};

// ─── Init ────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await sleep(750);
  const refresh = TokenManager.getRefreshToken();
  const access  = TokenManager.getAccessToken();
  if (refresh && access) {
    try {
      await AuthService.refreshToken();
      const me = await AuthService.getMe();
      state.user = me.data.user;
      TokenManager.setUser(state.user);
      showDashboard();
    } catch {
      TokenManager.clearTokens();
      showAuth();
    }
  } else {
    showLanding();
  }
  fadeOutLoading();
});

function fadeOutLoading() {
  const el = document.getElementById('loading-screen');
  el.classList.add('out');
  setTimeout(() => el.style.display = 'none', 450);
}
function showLanding() {
  document.getElementById('landing-page').classList.remove('hidden');
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('dashboard').classList.add('hidden');
  initReveal();
}

// ─── Scroll reveal (brutalist pop-in) ────────
let revealInit = false;
function initReveal() {
  if (revealInit) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  revealInit = true;
  document.documentElement.classList.add('anim');

  // [selector, per-item stagger in ms]
  const groups = [
    ['.lp-hero-copy > *', 90],
    ['.lp-hero-visual',    0],
    ['#lp-showcase > *',  70],
    ['.lp-feature-card',  70],
    ['.lp-step',          80],
    ['.lp-team-card',     80],
    ['.lp-tech-strip',     0],
    ['.lp-footer-cta',     0],
  ];

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });

  groups.forEach(([sel, step]) => {
    document.querySelectorAll(sel).forEach((node, i) => {
      node.classList.add('reveal');
      if (step) node.style.transitionDelay = `${i * step}ms`;
      io.observe(node);
    });
  });
}
window.goHome = function () {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('landing-page').classList.remove('hidden');
  initReveal();
};
window.showAuthFromLanding = function (tab = 'login') {
  document.getElementById('landing-page').classList.add('hidden');
  showAuth();
  if (tab === 'register') showTab('register');
};
function showAuth() {
  document.getElementById('auth-page').classList.remove('hidden');
  document.getElementById('landing-page').classList.add('hidden');
  document.getElementById('dashboard').classList.add('hidden');
  showTab('login');
}
function showDashboard(justLoggedIn) {
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  populateDashboard();
  showSection('app');
  mountModel();
  // Show the walkthrough first when the user actively logs in (not on page reload)
  if (justLoggedIn) { greetPending = true; tutorialOnLogin(); }
}

// ─── Game-style step-by-step walkthrough ─────
let tutStep = 0;
let greetPending = false;   // set on login → assistant greets after the tour closes
const TUT_TOTAL = 6;   // welcome + 5 steps
function renderTut() {
  document.querySelectorAll('.tut-step').forEach(s =>
    s.classList.toggle('hidden', Number(s.dataset.step) !== tutStep));
  const dots = document.getElementById('tut-dots');
  if (dots) dots.innerHTML = Array.from({ length: TUT_TOTAL },
    (_, i) => `<span class="tut-dot${i === tutStep ? ' on' : ''}"></span>`).join('');
  const lang = currentLang();
  const back = document.getElementById('tut-back');
  if (back) { back.textContent = t('tut.back', lang); back.style.visibility = tutStep === 0 ? 'hidden' : 'visible'; }
  const next = document.getElementById('tut-next');
  if (next) next.textContent = tutStep === TUT_TOTAL - 1 ? t('tut.start', lang) : t('tut.next', lang);
  const prog = document.getElementById('tut-progress');
  if (prog) prog.style.width = ((tutStep + 1) / TUT_TOTAL * 100) + '%';
}
window.tutNext = function () {
  if (tutStep >= TUT_TOTAL - 1) { window.closeTutorial(); }
  else { tutStep++; renderTut(); }
};
window.tutPrev = function () { if (tutStep > 0) { tutStep--; renderTut(); } };

// "Don't show this again" preference (persists across sign-ins)
function tourHidden() {
  try { return localStorage.getItem('km_hide_tour') === '1'; } catch (_) { return false; }
}

window.showTutorial = function () {
  const cb = document.getElementById('tut-hide');
  if (cb) cb.checked = tourHidden();   // reflect the saved preference when (re)opening
  tutStep = 0; renderTut();
  document.getElementById('tutorial-overlay')?.classList.remove('hidden');
};
window.closeTutorial = function () {
  // Persist the "don't show again" choice however the tour is dismissed (Skip, ✕, or finish)
  const cb = document.getElementById('tut-hide');
  if (cb) { try { localStorage.setItem('km_hide_tour', cb.checked ? '1' : '0'); } catch (_) {} }
  document.getElementById('tutorial-overlay')?.classList.add('hidden');
  // Once the tour is out of the way, pop the assistant out to greet the user.
  if (greetPending) {
    greetPending = false;
    setTimeout(greetOnLogin, 350);
  }
};
// Show the walkthrough on login — unless the user ticked "don't show again", in which
// case we skip straight to the assistant greeting.
function tutorialOnLogin() {
  if (tourHidden()) {
    if (greetPending) { greetPending = false; setTimeout(greetOnLogin, 350); }
    return;
  }
  window.showTutorial();
}
document.addEventListener('keydown', (e) => {
  if (document.getElementById('tutorial-overlay')?.classList.contains('hidden')) return;
  if (e.key === 'Escape') window.closeTutorial();
  else if (e.key === 'ArrowRight') window.tutNext();
  else if (e.key === 'ArrowLeft') window.tutPrev();
});

// ─── Tab switching ───────────────────────────
window.showTab = function (tab) {
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('tab-cursor').classList.toggle('right', tab === 'register');
  el('form-login').classList.toggle('hidden', tab !== 'login');
  el('form-register').classList.toggle('hidden', tab !== 'register');
  el('form-2fa').classList.add('hidden');
  el('auth-tabs').classList.remove('hidden');
};

// ─── LOGIN ───────────────────────────────────
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();
  const email    = val('lg-email');
  const password = val('lg-password');
  let ok = true;
  if (!email)              { setErr('lg-email',    'Email is required'); ok = false; }
  else if (!validEmail(email)) { setErr('lg-email', 'Invalid email'); ok = false; }
  if (!password)           { setErr('lg-password', 'Password is required'); ok = false; }
  if (!ok) return;

  const btn = el('login-btn');
  setLoading(btn, true);
  try {
    const res = await AuthService.login({ email, password });
    if (res.requiresTwoFactor) {
      state.pendingTwoFactor = { userId: res.data.userId, email: res.data.email };
      show2FAForm();
      toast('Enter your 6-digit authenticator code', 'info');
    } else {
      state.user = res.data.user;
      toast('Signed in successfully', 'success');
      setTimeout(() => showDashboard(true), 450);
    }
  } catch (err) {
    if (err.status === 401) setErr('lg-password', err.message);
    else if (err.status === 423) toast(err.message, 'error');
    else toast(err.message || 'Sign in failed', 'error');
  } finally { setLoading(btn, false); }
});

// ─── REGISTER ────────────────────────────────
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();
  const firstName       = val('rg-firstname');
  const lastName        = val('rg-lastname');
  const email           = val('rg-email');
  const password        = val('rg-password');
  const confirmPassword = val('rg-confirm');
  const terms           = document.getElementById('rg-terms').checked;

  let ok = true;
  if (!firstName) { setErr('rg-firstname', 'Required'); ok = false; }
  if (!lastName)  { setErr('rg-lastname',  'Required'); ok = false; }
  if (!email)     { setErr('rg-email',     'Email is required'); ok = false; }
  else if (!validEmail(email)) { setErr('rg-email', 'Invalid email'); ok = false; }
  if (!password)  { setErr('rg-password',  'Password is required'); ok = false; }
  else if (password.length < 8) { setErr('rg-password', 'Min 8 characters'); ok = false; }
  if (password !== confirmPassword) { setErr('rg-confirm', 'Passwords do not match'); ok = false; }
  if (!terms) { toast('Please accept the Terms of Service', 'warning'); ok = false; }
  if (!ok) return;

  const btn = el('register-btn');
  setLoading(btn, true);
  try {
    const res = await AuthService.register({ firstName, lastName, email, password, confirmPassword });
    state.user = res.data.user;
    toast('Account created — welcome to Sonzal', 'success');
    setTimeout(() => showDashboard(true), 450);
  } catch (err) {
    if (err.status === 409) setErr('rg-email', 'An account with this email already exists');
    else if (err.errors) {
      const map = { firstName:'rg-firstname', lastName:'rg-lastname', email:'rg-email', password:'rg-password', confirmPassword:'rg-confirm' };
      err.errors.forEach(e => { if (map[e.field]) setErr(map[e.field], e.message); });
    } else toast(err.message || 'Registration failed', 'error');
  } finally { setLoading(btn, false); }
});

// password strength
document.getElementById('rg-password').addEventListener('input', function () {
  const sc = pwStrength(this.value);
  const colors = ['', '#f87171', '#fbbf24', '#60a5fa', '#22c55e'];
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const fill  = el('pw-fill');
  const label = el('pw-label');
  fill.style.width      = `${sc * 25}%`;
  fill.style.background = colors[sc] || 'var(--border)';
  label.textContent     = labels[sc] || '—';
  label.style.color     = colors[sc] || 'var(--t4)';
});

// ─── 2FA LOGIN ───────────────────────────────
function show2FAForm() {
  el('auth-tabs').classList.add('hidden');
  el('form-login').classList.add('hidden');
  el('form-register').classList.add('hidden');
  el('form-2fa').classList.remove('hidden');
  initOTP(['otp-1','otp-2','otp-3','otp-4','otp-5','otp-6'], 'twofa-error', () => verifyTwoFactor());
}

window.verifyTwoFactor = async function () {
  const token = getOTP(['otp-1','otp-2','otp-3','otp-4','otp-5','otp-6']);
  if (token.length !== 6) { document.getElementById('twofa-error').textContent = 'Enter all 6 digits'; return; }
  document.getElementById('twofa-error').textContent = '';
  const btn = el('verify-2fa-btn');
  setLoading(btn, true);
  try {
    const res = await AuthService.verifyTwoFactor({ userId: state.pendingTwoFactor.userId, token, isBackupCode: false });
    state.user = res.data.user;
    toast('Verified — welcome back', 'success');
    setTimeout(() => showDashboard(true), 450);
  } catch (err) {
    document.getElementById('twofa-error').textContent = err.message || 'Invalid code';
  } finally { setLoading(btn, false); }
};

window.verifyBackupCode = async function () {
  const code = val('backup-code');
  if (!code) { document.getElementById('backup-error').textContent = 'Enter a backup code'; return; }
  document.getElementById('backup-error').textContent = '';
  try {
    const res = await AuthService.verifyTwoFactor({ userId: state.pendingTwoFactor.userId, token: code, isBackupCode: true });
    state.user = res.data.user;
    toast('Verified with backup code', 'success');
    setTimeout(() => showDashboard(true), 450);
  } catch (err) {
    document.getElementById('backup-error').textContent = err.message || 'Invalid backup code';
  }
};

window.toggleBackupCode = function () {
  state.showingBackupCode = !state.showingBackupCode;
  el('twofa-otp-section').classList.toggle('hidden', state.showingBackupCode);
  el('twofa-backup-section').classList.toggle('hidden', !state.showingBackupCode);
};

window.cancelTwoFactor = function () { state.pendingTwoFactor = null; showAuth(); };

// ─── DASHBOARD NAV ───────────────────────────
const sectionLabels = {
  app:      'Crop Recommendation',
  profile:  'Profile',
  security: 'Security',
  history:  'My Recommendations',
  experts:  'Talk to Experts',
  market:   'Seed Market',
};

window.showSection = function (section) {
  ['app', 'profile', 'security', 'history', 'experts', 'market'].forEach(s => {
    el(`section-${s}`)?.classList.toggle('hidden', s !== section);
    el(`nav-${s}`)?.classList.toggle('active', s === section);
  });
  // update breadcrumb
  const bc = el('bc-current');
  if (bc) bc.textContent = sectionLabels[section] || section;
  if (section === 'history') loadHistory();
  if (section === 'experts') renderExperts();
  if (section === 'market')  renderMarket();
};

// ─── Saved recommendations (history) ─────────
function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// The model iframe posts {type:'km:save-recommendation', data} when the user taps Save
window.addEventListener('message', (e) => {
  const fr = document.getElementById('overview-iframe');
  if (!fr || e.source !== fr.contentWindow) return;
  const msg = e.data;
  if (!msg || !msg.type) return;
  if (msg.type === 'km:save-recommendation') saveRecommendation(msg.data);
  else if (msg.type === 'km:open-history') window.showSection('history');
});

async function saveRecommendation(payload) {
  const token = TokenManager.getAccessToken();
  if (!token) { toast('Please sign in to save recommendations', 'warning'); return; }
  toast('Saving to My Crops…', 'info');               // instant feedback
  try {
    await Promise.race([
      api.post('/recommendations', payload, token),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Save timed out — check the server')), 10000)),
    ]);
    toast('Saved ✓ — open My Crops to view it', 'success');
    // refresh the list if the history tab is already open
    if (!el('section-history')?.classList.contains('hidden')) loadHistory();
  } catch (err) {
    toast(err.message || 'Could not save — is the server running?', 'error');
  }
}

async function loadHistory() {
  const list = el('history-list');
  if (!list) return;
  list.innerHTML = '<div class="hist-empty">Loading…</div>';
  try {
    const res = await api.get('/recommendations', TokenManager.getAccessToken());
    renderHistory(res.data.recommendations || []);
  } catch (err) {
    list.innerHTML = `<div class="hist-empty">Couldn't load history. ${escHtml(err.message || '')}</div>`;
  }
}

let histRecs = [];                  // last-loaded recommendations (for export)
const histSelected = new Set();     // selected recommendation ids (for bulk delete)

function renderHistory(recs) {
  const list = el('history-list');
  if (!list) return;
  histRecs = recs || [];
  histSelected.clear();
  const toolbar = el('hist-toolbar');
  if (!recs.length) {
    if (toolbar) toolbar.hidden = true;
    list.innerHTML = '<div class="hist-empty">No saved recommendations yet. Get a crop recommendation, then tap <b>Save Recommendation</b>.</div>';
    return;
  }
  if (toolbar) toolbar.hidden = false;
  const cell = (label, v) => `<span class="hist-cell"><em>${label}</em>${v != null ? v : '—'}</span>`;
  list.innerHTML = recs.map(r => {
    const i = r.inputs || {};
    const when = new Date(r.createdAt).toLocaleString();
    const conf = (r.confidence != null) ? ` · ${r.confidence}%` : '';
    return `<div class="hist-card" id="hist-card-${r._id}">
      <div class="hist-top">
        <label class="hist-check"><input type="checkbox" onchange="histToggle('${r._id}', this.checked)" aria-label="Select ${escHtml(r.crop)}"></label>
        <div class="hist-meta">
          <div class="hist-crop">${escHtml(r.crop)}${conf}</div>
          <div class="hist-when">${escHtml(when)}${r.place ? ' · ' + escHtml(r.place) : ''}</div>
        </div>
        <button class="hist-del" title="Delete" onclick="deleteRecommendation('${r._id}')">✕</button>
      </div>
      <div class="hist-grid">
        ${cell('N', i.nitrogen)}${cell('P', i.phosphorus)}${cell('K', i.potassium)}${cell('pH', i.ph)}
        ${cell('Temp °C', i.temperature)}${cell('Humidity %', i.humidity)}${cell('Rain cm', i.rainfall)}
      </div>
    </div>`;
  }).join('');
  updateHistSelUI();
}

function updateHistSelUI() {
  const n = histSelected.size;
  const total = histRecs.length;
  const count = el('hist-selcount');
  if (count) count.textContent = n ? `${n} selected` : '';
  const del = el('hist-bulkdel');
  if (del) {
    del.disabled = n === 0;
    del.textContent = n ? `Delete selected (${n})` : 'Delete selected';
  }
  const all = el('hist-selall');
  if (all) { all.checked = n > 0 && n === total; all.indeterminate = n > 0 && n < total; }
}

window.histToggle = function (id, checked) {
  if (checked) histSelected.add(id); else histSelected.delete(id);
  el('hist-card-' + id)?.classList.toggle('selected', checked);
  updateHistSelUI();
};

window.histToggleAll = function (checked) {
  histSelected.clear();
  document.querySelectorAll('#history-list .hist-check input').forEach((cb) => { cb.checked = checked; });
  if (checked) histRecs.forEach((r) => histSelected.add(r._id));
  document.querySelectorAll('#history-list .hist-card').forEach((c) => c.classList.toggle('selected', checked));
  updateHistSelUI();
};

window.deleteRecommendation = async function (id) {
  const rec = histRecs.find((r) => r._id === id);
  const name = rec && rec.crop ? rec.crop : 'this recommendation';
  if (!confirm(`Delete the ${name} recommendation? This cannot be undone.`)) return;
  try {
    await api.request('DELETE', '/recommendations/' + id, null, TokenManager.getAccessToken());
    toast('Recommendation deleted', 'success');
    loadHistory();
  } catch (err) { toast(err.message || 'Could not delete', 'error'); }
};

window.bulkDeleteHistory = async function () {
  const ids = [...histSelected];
  if (!ids.length) return;
  if (!confirm(`Delete ${ids.length} selected recommendation${ids.length > 1 ? 's' : ''}? This cannot be undone.`)) return;
  const token = TokenManager.getAccessToken();
  const del = el('hist-bulkdel');
  if (del) { del.disabled = true; del.textContent = 'Deleting…'; }
  const results = await Promise.allSettled(
    ids.map((id) => api.request('DELETE', '/recommendations/' + id, null, token))
  );
  const failed = results.filter((r) => r.status === 'rejected').length;
  if (failed) toast(`${ids.length - failed} deleted, ${failed} failed`, failed === ids.length ? 'error' : 'warning');
  else toast(`Deleted ${ids.length} recommendation${ids.length > 1 ? 's' : ''}`, 'success');
  loadHistory();
};

// ── Export saved recommendations as CSV or Excel ──
const HIST_COLS = [
  ['Crop', (r) => r.crop],
  ['Confidence %', (r) => (r.confidence != null ? r.confidence : '')],
  ['Date', (r) => new Date(r.createdAt).toLocaleString()],
  ['Place', (r) => r.place || ''],
  ['N', (r) => r.inputs?.nitrogen],
  ['P', (r) => r.inputs?.phosphorus],
  ['K', (r) => r.inputs?.potassium],
  ['pH', (r) => r.inputs?.ph],
  ['Temp °C', (r) => r.inputs?.temperature],
  ['Humidity %', (r) => r.inputs?.humidity],
  ['Rain cm', (r) => r.inputs?.rainfall],
];

window.exportHistory = function (fmt) {
  // Export the selected rows, or everything if nothing is selected.
  const rows = histSelected.size ? histRecs.filter((r) => histSelected.has(r._id)) : histRecs;
  if (!rows.length) { toast('Nothing to export', 'warning'); return; }
  const headers = HIST_COLS.map((c) => c[0]);
  const cellVal = (r, c) => { const v = c[1](r); return v == null ? '' : String(v); };
  const stamp = new Date().toISOString().slice(0, 10);

  if (fmt === 'xls') {
    const esc = (s) => escHtml(s);
    const head = '<tr>' + headers.map((h) => `<th>${esc(h)}</th>`).join('') + '</tr>';
    const body = rows.map((r) => '<tr>' + HIST_COLS.map((c) => `<td>${esc(cellVal(r, c))}</td>`).join('') + '</tr>').join('');
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head>` +
      `<body><table border="1">${head}${body}</table></body></html>`;
    downloadBlob(html, `sonzal-recommendations-${stamp}.xls`, 'application/vnd.ms-excel');
  } else {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const csv = [headers.map(q).join(','), ...rows.map((r) => HIST_COLS.map((c) => q(cellVal(r, c))).join(','))].join('\r\n');
    downloadBlob('﻿' + csv, `sonzal-recommendations-${stamp}.csv`, 'text/csv;charset=utf-8');
  }
  toast(`Exported ${rows.length} row${rows.length > 1 ? 's' : ''}`, 'success');
};

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ─── Assistant chatbot (RAG /chat + /faqs on the model server) ───
const CHAT_BASE = MODEL_URL;   // Flask serves /chat and /faqs
let chatInited = false;

window.toggleChat = function () {
  const p = el('chat-panel');
  const nowHidden = p.classList.toggle('hidden');
  el('chat-fab')?.classList.toggle('hidden', !nowHidden);   // hide the button while open
  if (!nowHidden) { initChat(); setTimeout(() => el('chat-text')?.focus(), 50); }
};

const CHAT_AVATAR = `<div class="chat-mini-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V11"/><path d="M12 11C12 7 9 5 4 5c0 4 3 6 8 6z"/><path d="M12 9c0-3 3-5 7-5 0 3-3 5-7 5z"/></svg></div>`;

function chatChips(qs) {
  const box = el('chat-faqs');
  if (!box) return;
  const top = (qs || []).slice(0, 3);            // fewer, less cluttered suggestions
  box.innerHTML = top.length
    ? `<span class="chat-faqs-label">${escHtml(t('chat.suggested', currentLang()))}</span>` + top.map(q =>
        `<button class="chat-chip" onclick="askChat(this.textContent)">${escHtml(q)}</button>`).join('')
    : '';
}

// ── Type-ahead: recommend questions as the user types ──
const CHAT_FALLBACK_QS = [
  "How do I get a crop recommendation?", "How does the map auto-fill work?",
  "Can I enter the values manually?", "What is Nitrogen (N)?", "What is Phosphorus (P)?",
  "What is Potassium (K)?", "What is pH?", "What is rainfall in cm/year?",
  "Which crops can it recommend?", "What does the confidence score mean?",
  "How accurate is the model?", "Can I save my recommendation?",
  "Where do I see my saved recommendations?", "What's the best crop for a cold climate?",
  "How do I enable two-factor authentication (2FA)?", "Is my data private?",
];
let chatAllQs = [];
let acIndex = -1;
let acSetup = false;

function chatACMatches(query) {
  const q = (query || '').trim().toLowerCase();
  if (q.length < 2) return [];
  const pool = chatAllQs.length ? chatAllQs : CHAT_FALLBACK_QS;
  const starts = [], contains = [];
  for (const item of pool) {
    const l = item.toLowerCase();
    if (l.startsWith(q)) starts.push(item);
    else if (l.includes(q)) contains.push(item);
  }
  return [...starts, ...contains].slice(0, 5);
}
function renderAC(matches) {
  const box = el('chat-ac');
  if (!box) return;
  acIndex = -1;
  if (!matches.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.innerHTML = matches.map(m =>
    `<button type="button" class="chat-ac-item" role="option" onmousedown="event.preventDefault()" onclick="askChat(this.textContent)">${escHtml(m)}</button>`
  ).join('');
  box.classList.remove('hidden');
}
function hideAC() { const b = el('chat-ac'); if (b) { b.classList.add('hidden'); b.innerHTML = ''; } acIndex = -1; }
function setupChatAutocomplete() {
  if (acSetup) return;
  const input = el('chat-text');
  if (!input) return;
  acSetup = true;
  input.addEventListener('input', () => renderAC(chatACMatches(input.value)));
  input.addEventListener('keydown', (e) => {
    const box = el('chat-ac');
    if (!box || box.classList.contains('hidden')) return;
    const items = [...box.querySelectorAll('.chat-ac-item')];
    if (!items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); acIndex = (acIndex + 1) % items.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); acIndex = (acIndex - 1 + items.length) % items.length; }
    else if (e.key === 'Enter' && acIndex >= 0) { e.preventDefault(); items[acIndex].click(); return; }
    else if (e.key === 'Escape') { hideAC(); return; }
    else return;
    items.forEach((it, i) => it.classList.toggle('active', i === acIndex));
  });
  input.addEventListener('blur', () => setTimeout(hideAC, 120));
}
function addChatMsg(who, text) {
  const body = el('chat-body');
  const div = document.createElement('div');
  div.className = 'chat-msg ' + who;
  div.innerHTML = (who === 'bot' ? CHAT_AVATAR : '') + `<div class="chat-bubble">${escHtml(text)}</div>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  return div;
}
function addTyping() {
  const body = el('chat-body');
  const div = document.createElement('div');
  div.className = 'chat-msg bot';
  div.innerHTML = CHAT_AVATAR + `<div class="chat-bubble chat-typing"><span></span><span></span><span></span></div>`;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  return div;
}
async function initChat(greeting) {
  if (chatInited) return;
  chatInited = true;
  addChatMsg('bot', greeting || "Hi! I'm the Sonzal assistant. Ask me about crops, your soil values, or how to use the app — or tap a question below.");
  setupChatAutocomplete();
  try {
    const r = await fetch(CHAT_BASE + 'faqs').then(x => x.json());
    chatChips(r.faqs || []);
    if (Array.isArray(r.all) && r.all.length) chatAllQs = r.all;   // full pool for type-ahead
  } catch (_) { /* offline → fall back to built-in question list */ }
}

// Open the chat panel (no-op if already open), mirroring toggleChat's open path
function openChat() {
  const p = el('chat-panel');
  if (!p || !p.classList.contains('hidden')) return;
  p.classList.remove('hidden');
  el('chat-fab')?.classList.add('hidden');
}

// On login (new or returning user) the assistant pops out and greets them by name.
function greetOnLogin() {
  const u = state.user || TokenManager.getUser();
  const name = (u && u.firstName) ? u.firstName : '';
  const greeting = (t('chat.greet', currentLang()) || "Hi {name}! 👋 How are you doing? How can I help you today?")
    .replace('{name}', name).replace(/\s+([!?،])/g, '$1');   // tidy spacing when there's no name
  openChat();
  initChat(greeting);
  setTimeout(() => el('chat-text')?.focus(), 60);
}
window.askChat = function (q) { const t = el('chat-text'); if (t) t.value = q; window.sendChat(); };
window.sendChat = function (e) {
  if (e) e.preventDefault();
  const input = el('chat-text');
  const q = (input?.value || '').trim();
  if (!q) return false;
  addChatMsg('user', q);
  input.value = '';
  hideAC();
  const typing = addTyping();
  fetch(CHAT_BASE + 'chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: q }),
  })
    .then(r => r.json())
    .then(d => {
      typing.remove();
      addChatMsg('bot', d.answer || "Sorry, I couldn't find an answer.");
      if (d.related && d.related.length) chatChips(d.related);
    })
    .catch(() => { typing.remove(); addChatMsg('bot', "I can't reach the assistant right now — make sure the model server is running."); });
  return false;
};

// ─── USER DROPDOWN ───────────────────────────
document.addEventListener('click', (e) => {
  const pill = document.getElementById('topnav-user-pill');
  if (!pill) return;
  if (pill.contains(e.target)) {
    pill.classList.toggle('open');
  } else {
    pill.classList.remove('open');
  }
});

// ─── POPULATE DASHBOARD ──────────────────────
function populateDashboard() {
  const u = state.user || TokenManager.getUser();
  if (!u) return;

  const initials = `${u.firstName?.[0]||''}${u.lastName?.[0]||''}`.toUpperCase();
  setText('topnav-avatar', initials);
  setText('topnav-name', u.firstName);
  setText('dropdown-name', `${u.firstName} ${u.lastName}`);
  setText('dropdown-email', u.email);

  el('pf-firstname').value = u.firstName || '';
  el('pf-lastname').value  = u.lastName  || '';
  el('pf-email').value     = u.email     || '';

  if (u.twoFactorEnabled) {
    const pill = el('2fa-status-pill');
    if (pill) { pill.textContent = 'Enabled'; pill.classList.add('enabled'); }
    el('2fa-setup-section')?.classList.add('hidden');
    el('2fa-enabled-section')?.classList.remove('hidden');
  }
}

// ─── PROFILE FORM ────────────────────────────
document.getElementById('profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const firstName = val('pf-firstname');
  const lastName  = val('pf-lastname');
  const btn = el('save-profile-btn');
  setLoading(btn, true);
  try {
    const { api } = await import('./api.js');
    const res = await api.put('/user/profile', { firstName, lastName }, TokenManager.getAccessToken());
    state.user = res.data.user;
    TokenManager.setUser(state.user);
    populateDashboard();
    toast('Profile updated', 'success');
  } catch (err) {
    toast(err.message || 'Update failed', 'error');
  } finally { setLoading(btn, false); }
});

// ─── CHANGE PASSWORD ─────────────────────────
document.getElementById('change-password-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const currentPassword    = val('cp-current');
  const newPassword        = val('cp-new');
  const confirmNewPassword = val('cp-confirm');
  if (!currentPassword || !newPassword || !confirmNewPassword) { toast('Fill in all fields', 'warning'); return; }
  if (newPassword !== confirmNewPassword) { toast('New passwords do not match', 'warning'); return; }
  if (newPassword.length < 8) { toast('Password must be at least 8 characters', 'warning'); return; }
  const btn = el('change-password-btn');
  setLoading(btn, true);
  try {
    await AuthService.changePassword({ currentPassword, newPassword, confirmNewPassword });
    document.getElementById('change-password-form').reset();
    toast('Password updated. Please sign in again.', 'success');
    setTimeout(handleLogout, 2000);
  } catch (err) {
    toast(err.message || 'Failed to update password', 'error');
  } finally { setLoading(btn, false); }
});

// ─── 2FA SETUP ───────────────────────────────
window.initTwoFactorSetup = async function () {
  const btn = el('setup-2fa-btn');
  setLoading(btn, true);
  try {
    const res = await AuthService.setupTwoFactor();
    state.twofaSetupData = res.data;
    el('2fa-qr-img').src = res.data.qrCode;
    el('2fa-secret-key').textContent = res.data.secret;
    const grid = el('backup-codes-grid');
    grid.innerHTML = res.data.backupCodes.map(c => `<div class="backup-code-item">${c}</div>`).join('');
    el('2fa-setup-section').classList.add('hidden');
    el('2fa-qr-section').classList.remove('hidden');
    initOTP(['confirm-otp-1','confirm-otp-2','confirm-otp-3','confirm-otp-4','confirm-otp-5','confirm-otp-6'], 'confirm-2fa-error', null);
    toast('Scan the QR code with your authenticator app', 'info');
  } catch (err) {
    toast(err.message || 'Failed to start 2FA setup', 'error');
  } finally { setLoading(btn, false); }
};

window.confirmTwoFactorSetup = async function () {
  const token = getOTP(['confirm-otp-1','confirm-otp-2','confirm-otp-3','confirm-otp-4','confirm-otp-5','confirm-otp-6']);
  if (token.length !== 6) { el('confirm-2fa-error').textContent = 'Enter the full 6-digit code'; return; }
  el('confirm-2fa-error').textContent = '';
  try {
    await AuthService.enableTwoFactor(token);
    state.user.twoFactorEnabled = true;
    TokenManager.setUser(state.user);
    const pill = el('2fa-status-pill');
    if (pill) { pill.textContent = 'Enabled'; pill.classList.add('enabled'); }
    el('2fa-qr-section').classList.add('hidden');
    el('2fa-enabled-section').classList.remove('hidden');
    toast('2FA enabled. Your account is now more secure.', 'success');
  } catch (err) {
    el('confirm-2fa-error').textContent = err.message || 'Invalid code';
  }
};

window.cancel2FASetup = function () {
  el('2fa-qr-section').classList.add('hidden');
  el('2fa-setup-section').classList.remove('hidden');
};

window.copySecret = function () {
  navigator.clipboard.writeText(el('2fa-secret-key').textContent)
    .then(() => toast('Secret key copied', 'success'))
    .catch(() => toast('Copy failed', 'error'));
};

// ─── LOGOUT ──────────────────────────────────
window.handleLogout = async function () {
  try { await AuthService.logout(); } catch { TokenManager.clearTokens(); }
  state.user = null;
  // Reset the assistant so the next login re-greets with a fresh conversation
  chatInited = false;
  const body = el('chat-body'); if (body) body.innerHTML = '';
  el('chat-panel')?.classList.add('hidden');
  el('chat-fab')?.classList.remove('hidden');
  toast('You have been signed out', 'info');
  setTimeout(showLanding, 350);
};

// ─── PASSWORD TOGGLE ─────────────────────────
window.togglePw = function (id, btn) {
  const inp = document.getElementById(id);
  const isText = inp.type === 'text';
  inp.type = isText ? 'password' : 'text';
  const icon = btn.querySelector('.eye-icon');
  if (icon) icon.innerHTML = isText
    ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
    : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
};

window.showForgotInfo = function (e) {
  e.preventDefault();
  toast('Password reset is available via POST /api/auth/forgot-password', 'info');
};

// ─── OTP helpers ─────────────────────────────
function initOTP(ids, errId, onDone) {
  ids.forEach((id, i) => {
    const inp = document.getElementById(id);
    if (!inp) return;
    inp.value = ''; inp.className = 'otp-box';
    inp.oninput = (e) => {
      const v = e.target.value.replace(/\D/g,'');
      e.target.value = v;
      if (v) { inp.classList.add('filled'); if (i<ids.length-1) document.getElementById(ids[i+1])?.focus(); }
      else inp.classList.remove('filled');
      if (errId) document.getElementById(errId).textContent = '';
      if (i===ids.length-1 && v && onDone) { const full = getOTP(ids); if (full.length===6) onDone(); }
    };
    inp.onkeydown = (e) => { if (e.key==='Backspace' && !e.target.value && i>0) document.getElementById(ids[i-1])?.focus(); };
    inp.onpaste = (e) => {
      e.preventDefault();
      const paste = (e.clipboardData||window.clipboardData).getData('text').replace(/\D/g,'').slice(0,6);
      paste.split('').forEach((c,j) => { const b=document.getElementById(ids[j]); if(b){b.value=c;b.classList.add('filled');} });
      document.getElementById(ids[Math.min(paste.length,ids.length-1)])?.focus();
      if (paste.length===6 && onDone) onDone();
    };
  });
  document.getElementById(ids[0])?.focus();
}
function getOTP(ids) { return ids.map(id => document.getElementById(id)?.value||'').join(''); }

// ─── Toast ───────────────────────────────────
window.toast = function (msg, type='info') {
  const icons = { success:'✓', error:'✕', warning:'!', info:'i' };
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-ico">${icons[type]||'i'}</span><span class="toast-msg">${msg}</span><button class="toast-close" onclick="this.closest('.toast').remove()">×</button>`;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 4200);
};

// ─── Helpers ─────────────────────────────────
function el(id) { return document.getElementById(id); }
function val(id) { return (document.getElementById(id)?.value||'').trim(); }
function setText(id, txt) { const e=document.getElementById(id); if(e) e.textContent=txt; }
function setErr(fieldId, msg) {
  const inp=document.getElementById(fieldId); if(inp) inp.classList.add('error');
  const err=document.getElementById(`${fieldId}-error`); if(err) err.textContent=msg;
}
function clearErrors() {
  document.querySelectorAll('.field-error').forEach(e=>e.textContent='');
  document.querySelectorAll('.field-input.error').forEach(e=>e.classList.remove('error'));
}
function setLoading(btn, on) {
  if (!btn) return;
  btn.querySelector('.btn-text')?.classList.toggle('hidden', on);
  btn.querySelector('.btn-spin')?.classList.toggle('hidden', !on);
  btn.disabled = on;
}
function validEmail(e) { return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(e); }
function pwStrength(p) {
  let s=0;
  if(p.length>=8) s++;
  if(/[A-Z]/.test(p)) s++;
  if(/[0-9]/.test(p)) s++;
  if(/[@$!%*?&^#~]/.test(p)) s++;
  return s;
}
function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }

// Apply the saved language on startup (English by default) + sync the switcher
applyLang(currentLang());
(function () { const sw = document.getElementById('lang-switch'); if (sw) sw.value = currentLang(); })();

// ─── Crop showcase slider (Apple-style carousel) ─────────────
(function initCropSlider() {
  const slider = document.getElementById('crop-slider');
  const track  = document.getElementById('slider-track');
  if (!slider || !track) return;

  const slides = Array.from(track.children);
  const dotsWrap = document.getElementById('slider-dots');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  if (slides.length <= 1) { prevBtn?.remove(); nextBtn?.remove(); return; }

  let index = 0;
  let timer = null;
  const DELAY = 1000;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // build dot indicators
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.className = 'slider-dot' + (i === 0 ? ' on' : '');
    d.type = 'button';
    d.setAttribute('aria-label', `Show crop ${i + 1}`);
    d.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap?.appendChild(d);
    return d;
  });

  function render() {
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('on', i === index));
  }
  function goTo(i) { index = (i + slides.length) % slides.length; render(); }
  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function start() { if (!reduce) timer = setInterval(next, DELAY); }
  function stop()  { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { stop(); start(); }

  nextBtn?.addEventListener('click', () => { next(); restart(); });
  prevBtn?.addEventListener('click', () => { prev(); restart(); });
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);

  // swipe on touch devices
  let x0 = null;
  slider.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    x0 = null; restart();
  }, { passive: true });

  render();
  start();
})();

// ─── Hero video: parallax + fade on scroll, 1.5× speed, sticky nav ──
(function initHeroVideoScroll() {
  const hero  = document.getElementById('lp-hero');
  const bg    = document.getElementById('lp-hero-bg');
  const cue   = document.getElementById('lp-scrollcue');
  const video = document.getElementById('lp-hero-video');
  const nav   = document.getElementById('lp-nav');
  const prog  = document.getElementById('lp-progress');
  const toTop = document.getElementById('to-top');

  // play the hero clip at 1.25× (browsers occasionally reset rate, so re-apply).
  // The file is a palindrome (forward+reverse) so the loop ping-pongs seamlessly.
  const RATE = 1.25;
  if (video) {
    const setRate = () => { try { video.playbackRate = RATE; } catch (_) {} };
    setRate();
    video.addEventListener('loadedmetadata', setRate);
    video.addEventListener('play', setRate);
  }

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;

  function update() {
    const y = window.scrollY || window.pageYOffset || 0;

    if (hero && bg) {
      const h = hero.offsetHeight || window.innerHeight;
      const p = Math.min(1, y / (h * 0.9));      // 0 at top → 1 once the hero is mostly scrolled past
      bg.style.opacity = String(1 - p);
      if (!reduce) bg.style.transform = `translateY(${y * 0.25}px) scale(${1 + p * 0.08})`;
      if (cue) cue.style.opacity = String(Math.max(0, 0.92 - p * 2.2));
      if (nav) nav.classList.toggle('lp-nav--solid', y > h * 0.55);
      // save battery: stop the clip once it's fully hidden
      if (video) { if (p >= 1) { if (!video.paused) video.pause(); } else if (video.paused) { video.play().catch(() => {}); } }
    }

    // page-wide scroll progress (top → bottom)
    if (prog) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }
    // reveal the back-to-top button once we've scrolled down a bit
    if (toTop) toTop.classList.toggle('show', y > 480);
    ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

// ─── Back-to-top (scroll-up) ──────────────────────────────────
window.scrollToTop = function () {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
};

// ─── Fullscreen toggle for the embedded map / crop tool ───────
window.toggleIframeFullscreen = function () {
  const box = document.querySelector('.iframe-body');
  if (!box) return;
  const on = document.fullscreenElement || document.webkitFullscreenElement;
  try {
    if (!on) {
      (box.requestFullscreen || box.webkitRequestFullscreen || (() => {})).call(box);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
    }
  } catch (_) {}
};
function updateFsBtn() {
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
  const btn = document.getElementById('iframe-fs');
  if (!btn) return;
  btn.querySelector('.fs-open')?.classList.toggle('hidden', on);
  btn.querySelector('.fs-close')?.classList.toggle('hidden', !on);
  const txt = btn.querySelector('.fs-text');
  if (txt) txt.textContent = on ? 'Exit' : 'Fullscreen';
}
document.addEventListener('fullscreenchange', updateFsBtn);
document.addEventListener('webkitfullscreenchange', updateFsBtn);

// ─── Talk to Experts ──────────────────────────────────────────
const EXPERTS = [
  { id: 'rk', name: 'Dr. Ravi Kumar',   role: 'Soil & Fertilizer Scientist', init: 'RK',
    tags: ['Fertilizers', 'Soil health', 'NPK balancing'],
    bio: 'PhD in soil science. Advises on fertilizer schedules and correcting nutrient deficiencies for higher yield.' },
  { id: 'an', name: 'Aarti Nair',       role: 'Agronomist · Yield Specialist', init: 'AN',
    tags: ['Yield', 'Crop planning', 'Irrigation'],
    bio: '12 years helping smallholder farms lift yields through better spacing, water and crop rotation.' },
  { id: 'sm', name: 'Suresh Mehta',     role: 'Plant Pathologist', init: 'SM',
    tags: ['Pests', 'Disease', 'Organic care'],
    bio: 'Diagnoses crop disease from symptoms and recommends low-cost, organic-first treatment plans.' },
  { id: 'pd', name: 'Priya Deshmukh',   role: 'Horticulture Expert', init: 'PD',
    tags: ['Fruits', 'Orchards', 'Post-harvest'],
    bio: 'Specialist in mango, banana and grape orchards — flowering, fruiting and post-harvest handling.' },
];
let _expertSel = null;

function renderExperts() {
  const grid = el('experts-grid');
  if (!grid) return;
  grid.innerHTML = EXPERTS.map(e => `
    <div class="expert-card">
      <div class="expert-top">
        <div class="expert-avatar">${e.init}</div>
        <span class="expert-online"><span class="chat-dot"></span> Available</span>
      </div>
      <div class="expert-name">${escHtml(e.name)}</div>
      <div class="expert-role">${escHtml(e.role)}</div>
      <p class="expert-bio">${escHtml(e.bio)}</p>
      <div class="expert-tags">${e.tags.map(t => `<span>${escHtml(t)}</span>`).join('')}</div>
      <button class="btn-primary w-auto" type="button" onclick="askExpert('${e.id}')">Ask a question</button>
    </div>`).join('');
}
window.askExpert = function (id) {
  const e = EXPERTS.find(x => x.id === id); if (!e) return;
  _expertSel = e;
  el('em-avatar').textContent = e.init;
  el('em-name').textContent = e.name;
  el('em-role').textContent = e.role;
  el('em-question').value = '';
  el('expert-modal')?.classList.remove('hidden');
  setTimeout(() => el('em-question')?.focus(), 50);
};
window.closeExpertModal = function () { el('expert-modal')?.classList.add('hidden'); };
window.submitExpertQuestion = function (ev) {
  ev.preventDefault();
  const q = (el('em-question')?.value || '').trim();
  if (!q || !_expertSel) return false;
  // demo: store the question locally; a backend can pick these up later
  try {
    const key = 'km_expert_questions';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    list.push({ expert: _expertSel.id, name: _expertSel.name, q, at: Date.now() });
    localStorage.setItem(key, JSON.stringify(list));
  } catch (_) {}
  closeExpertModal();
  toast(`Sent to ${_expertSel.name.split(' ').slice(-1)[0]} — they'll reply by email soon ✓`, 'success');
  return false;
};

// ─── Seed Market (mini marketplace, localStorage-backed demo) ──
const SEED_KEY = 'km_seed_listings';
const SEED_SEED = [   // a few starter listings so the market isn't empty
  { id: 's1', name: 'Basmati Rice (Pusa-1121)', crop: 'rice',   price: 135, qty: 200, seller: 'Harpreet S.', mine: false },
  { id: 's2', name: 'Hybrid Maize DKC-9108',    crop: 'maize',  price: 90,  qty: 500, seller: 'Lakshmi R.', mine: false },
  { id: 's3', name: 'BT Cotton (Bollgard-II)',   crop: 'cotton', price: 760, qty: 60,  seller: 'Vivek P.',   mine: false },
  { id: 's4', name: 'Alphonso Mango grafts',     crop: 'mango',  price: 220, qty: 40,  seller: 'Priya D.',   mine: false },
];
function loadListings() {
  try { return JSON.parse(localStorage.getItem(SEED_KEY) || 'null') || SEED_SEED.slice(); }
  catch (_) { return SEED_SEED.slice(); }
}
function saveListings(list) { try { localStorage.setItem(SEED_KEY, JSON.stringify(list)); } catch (_) {} }

function renderMarket() {
  const grid = el('market-grid');
  if (!grid) return;
  const list = loadListings();
  if (!list.length) { grid.innerHTML = `<div class="market-empty">No seed listed yet — be the first to sell.</div>`; return; }
  grid.innerHTML = list.map(s => {
    const stock = Number(s.qty);
    const reserved = inCartQty(s.id);            // already sitting in the cart
    const left = Math.max(0, stock - reserved);  // what a buyer can still add
    const soldOut = left <= 0;
    const avail = s.mine
      ? `${stock} kg listed`
      : (soldOut ? `<span class="seed-out">Out of stock</span>` : `${left} kg available${reserved ? ` · ${reserved} in cart` : ''}`);
    let action;
    if (s.mine) {
      action = `<button class="btn-ghost w-auto seed-btn" type="button" onclick="removeSeed('${s.id}')">Remove listing</button>`;
    } else if (soldOut) {
      action = `<button class="btn-ghost w-auto seed-btn" type="button" disabled>Sold out</button>`;
    } else {
      action = `<div class="qty-step">
                 <button type="button" aria-label="less" onclick="stepQty('${s.id}',-1)">−</button>
                 <input type="number" id="qty-${s.id}" class="qty-in" min="1" max="${left}" value="1" aria-label="kg">
                 <button type="button" aria-label="more" onclick="stepQty('${s.id}',1)">+</button>
               </div>
               <button class="btn-primary w-auto seed-btn" type="button" onclick="addToCart('${s.id}')">Add to cart</button>`;
    }
    return `
    <div class="seed-card${soldOut && !s.mine ? ' seed-card--out' : ''}">
      <div class="seed-thumb" style="background-image:url('/images/${s.crop || 'rice'}.jpg')">
        ${s.mine ? '<span class="seed-mine">Your listing</span>' : ''}
      </div>
      <div class="seed-info">
        <div class="seed-name">${escHtml(s.name)}</div>
        <div class="seed-seller">by ${escHtml(s.seller)} · ${avail}</div>
        <div class="seed-price-row"><span class="seed-price">₹${Number(s.price)}<small>/kg</small></span></div>
        <div class="seed-foot">${action}</div>
      </div>
    </div>`;
  }).join('');
  updateCartBadge();
}
window.stepQty = function (id, d) {
  const inp = el(`qty-${id}`); if (!inp) return;
  const max = Number(inp.max) || 9999;
  inp.value = Math.max(1, Math.min(max, (Number(inp.value) || 1) + d));
};
window.toggleSellForm = function () {
  const f = el('sell-form'); if (!f) return;
  f.classList.toggle('hidden');
  if (!f.classList.contains('hidden')) setTimeout(() => el('seed-name')?.focus(), 50);
};
window.addSeedListing = function (ev) {
  ev.preventDefault();
  const name = (el('seed-name')?.value || '').trim();
  const price = Number(el('seed-price')?.value);
  const qty = Number(el('seed-qty')?.value);
  const crop = el('seed-crop')?.value || 'rice';
  if (!name || !(price > 0) || !(qty > 0)) return false;
  const list = loadListings();
  const seller = (state.user && (state.user.firstName || state.user.email)) ? (state.user.firstName || 'You') : 'You';
  list.unshift({ id: 'u' + Date.now(), name, crop, price, qty, seller, mine: true });
  saveListings(list);
  el('sell-form')?.reset();
  toggleSellForm();
  renderMarket();
  toast('Your seed is now listed for sale ✓', 'success');
  return false;
};
window.removeSeed = function (id) {
  saveListings(loadListings().filter(s => s.id !== id));
  renderMarket();
  toast('Listing removed', 'info');
};
// ─── Cart + checkout ──────────────────────────────────────────
const CART_KEY = 'km_cart';
function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (_) { return []; } }
function setCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (_) {} updateCartBadge(); }
function cartCount() { return getCart().reduce((n, i) => n + Number(i.qty), 0); }      // total kg
function cartItems() { return getCart().length; }                                       // distinct products
function cartTotal() { return getCart().reduce((t, i) => t + Number(i.qty) * Number(i.price), 0); }
function inCartQty(id) { const it = getCart().find(i => i.id === id); return it ? Number(it.qty) : 0; }
function stockOf(id) { const s = loadListings().find(x => x.id === id); return s ? Number(s.qty) : 0; }
function updateCartBadge() {
  const b = el('cart-count'); if (!b) return;
  const n = cartItems();                       // common-sense: badge = number of items, not kg
  b.textContent = n;
  b.style.display = n > 0 ? '' : 'none';
}
window.addToCart = function (id) {
  const s = loadListings().find(x => x.id === id); if (!s) return;
  const stock = Number(s.qty);
  const already = inCartQty(id);
  const room = stock - already;                // can't reserve more than what's available
  if (room <= 0) { toast(`That's all the stock — only ${stock} kg available`, 'warning'); return; }
  let qty = Math.max(1, Number(el(`qty-${id}`)?.value) || 1);
  const clamped = qty > room;
  if (clamped) qty = room;
  const cart = getCart();
  const ex = cart.find(i => i.id === id);
  if (ex) ex.qty += qty;
  else cart.push({ id, name: s.name, crop: s.crop, price: Number(s.price), qty });
  setCart(cart);
  renderMarket();                              // refresh the "available" figure live
  toast(clamped
    ? `Only ${room} kg left — added ${qty} kg of ${s.name} ✓`
    : `Added ${qty} kg of ${s.name} to cart ✓`, clamped ? 'info' : 'success');
};
window.openCart = function () { renderCart(); el('cart-modal')?.classList.remove('hidden'); };
window.closeCart = function () { el('cart-modal')?.classList.add('hidden'); };
window.removeFromCart = function (id) { setCart(getCart().filter(i => i.id !== id)); renderCart(); renderMarket(); };
window.changeCartQty = function (id, d) {
  const cart = getCart();
  const it = cart.find(i => i.id === id); if (!it) return;
  it.qty = Math.max(1, Math.min(stockOf(id) || 9999, it.qty + d));  // cap at the listing's real stock
  setCart(cart); renderCart(); renderMarket();
};
function renderCart() {
  const box = el('cart-items'); if (!box) return;
  const cart = getCart();
  if (!cart.length) {
    box.innerHTML = `<div class="cart-empty">Your cart is empty. Add some seed from the market.</div>`;
    el('checkout-form')?.classList.add('hidden');
  } else {
    el('checkout-form')?.classList.remove('hidden');
    box.innerHTML = cart.map(i => `
      <div class="cart-row">
        <div class="cart-thumb" style="background-image:url('/images/${i.crop || 'rice'}.jpg')"></div>
        <div class="cart-meta">
          <div class="cart-name">${escHtml(i.name)}</div>
          <div class="cart-unit">₹${Number(i.price)}/kg</div>
        </div>
        <div class="qty-step sm">
          <button type="button" onclick="changeCartQty('${i.id}',-1)">−</button>
          <span class="qty-val">${Number(i.qty)}</span>
          <button type="button" onclick="changeCartQty('${i.id}',1)">+</button>
        </div>
        <div class="cart-sub">₹${Number(i.qty) * Number(i.price)}</div>
        <button class="cart-rm" type="button" onclick="removeFromCart('${i.id}')" aria-label="Remove">✕</button>
      </div>`).join('');
  }
  const tot = el('cart-total'); if (tot) tot.textContent = `₹${cartTotal()}`;
}
window.placeOrder = function (ev) {
  ev.preventDefault();
  if (!getCart().length) { toast('Your cart is empty', 'warning'); return false; }
  const name = (el('ck-name')?.value || '').trim();
  const addr = (el('ck-addr')?.value || '').trim();
  if (!name || !addr) return false;
  const cart = getCart();
  const kg = cartCount(), total = cartTotal();
  // deduct the bought quantity from each listing's stock, then drop sold-out ones
  const listings = loadListings();
  cart.forEach(item => {
    const s = listings.find(x => x.id === item.id);
    if (s) s.qty = Math.max(0, Number(s.qty) - Number(item.qty));
  });
  saveListings(listings.filter(s => s.mine || Number(s.qty) > 0));
  setCart([]);
  el('checkout-form')?.reset();
  closeCart();
  renderMarket();
  toast(`Order placed — ${kg} kg for ₹${total}. The sellers will arrange delivery ✓`, 'success');
  return false;
};
