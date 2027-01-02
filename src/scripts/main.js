import { $, frames, base, view, input, reader } from './state.js';
import { initTheme } from './theme.js';
import { addExtras } from './reader.js';
import { initZoom } from './zoom.js';
import { show, address, initRouter } from './router.js';
import { initSearch } from './search.js';
import { initTerminal, find } from './terminal.js';

// ASCII art animation
if (frames?.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let f = 0;
  setInterval(() => {
    const el = $('art');
    if (el) el.textContent = frames[f = (f + 1) % frames.length];
  }, 250);
}

initTheme();
initZoom();
initSearch(show, find);
initTerminal(show);
initRouter();

addExtras();
address();

$('close').onclick = () => show(base);

$('share').onclick = async () => {
  const btn = $('share');
  const title = document.title;
  const url = location.href;
  if (navigator.share) {
    try { await navigator.share({ title, url }); } catch {}
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    btn.textContent = 'copied';
  } catch {
    btn.textContent = 'copy failed';
  }
  setTimeout(() => btn.textContent = 'share', 1500);
};

document.addEventListener('keydown', e => {
  if (!e.altKey) return;
  const act = {
    KeyH: () => input.focus(),
    KeyL: () => !view.hidden && reader.focus(),
    KeyQ: () => show(base),
    KeyF: () => !view.hidden && document.body.classList.toggle('full'),
  }[e.code];
  if (act) { e.preventDefault(); act(); }
});

if (matchMedia('(pointer: fine)').matches && view.hidden) input.focus();
