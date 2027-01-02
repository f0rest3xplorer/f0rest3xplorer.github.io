import { $ } from './state.js';

export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').content = t === 'light' ? '#eff1f5' : '#1e2030';
  $('theme').textContent = t === 'light' ? '☀️' : '🌙';
}

export function initTheme() {
  applyTheme(document.documentElement.dataset.theme || 'dark');
  $('theme').onclick = () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch {}
    applyTheme(next);
  };
}
