document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('logout');
  if (!btn) return;
  const hasUser = !!localStorage.getItem('wsve_user');
  if (hasUser) {
    btn.textContent = 'Logout';
    btn.href = '#';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('wsve_user');
      localStorage.removeItem('wsve_pending_plan');
      localStorage.removeItem('wsve_pending_migration_plan');
      localStorage.removeItem('wsve_current_payment');
      btn.textContent = 'Login';
      btn.href = '/login.html';
      location.href = '/index.html';
    });
  } else {
    btn.textContent = 'Login';
    btn.href = '/login.html';
  }
});

const __qs = new URLSearchParams(location.search);
const __base = __qs.get('api_base');
if (__base) { try { localStorage.setItem('wsve_api_base', __base); } catch {} }
const savedBase = localStorage.getItem('wsve_api_base') || '';
const isLocal = location.origin.startsWith('http://localhost');
window.WSVE_API_BASE = isLocal ? '' : (savedBase || 'https://express-js-on-vercel-kj6d9rlcv-vonleichesteins-projects.vercel.app');
function apiFetch(path, init) {
  const b = window.WSVE_API_BASE || '';
  const url = (b ? b.replace(/\/$/, '') : '') + path;
  const opts = Object.assign({ mode: b ? 'cors' : 'same-origin' }, init || {});
  return fetch(url, opts);
}
