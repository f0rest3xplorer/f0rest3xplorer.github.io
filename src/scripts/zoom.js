import { $, reader } from './state.js';

export function initZoom() {
  const zoom = $('zoom');
  const enlarge = e => {
    const img = e.target.closest('img');
    if (!img || img.closest('a')) return;
    const big = zoom.querySelector('img');
    big.src = img.currentSrc || img.src; big.alt = img.alt; zoom.showModal();
  };
  reader.addEventListener('click', enlarge);
  reader.addEventListener('keydown', e => e.key === 'Enter' && enlarge(e));
  zoom.onclick = () => zoom.close();
}
