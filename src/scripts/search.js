import { $, base } from './state.js';

let index;
export async function match(query) {
  index ??= await fetch(base + 'search.json').then(r => { if (!r.ok) throw 0; return r.json(); });
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return words.length ? index.filter(p => words.every(w => (p.title + ' ' + p.text).toLowerCase().includes(w))) : [];
}

export function initSearch(show, find) {
  const search = $('search'), zoom = $('zoom'), q = $('q'), hits = $('hits');

  q.oninput = async () => {
    const query = q.value;
    try {
      const found = await match(query);
      if (query !== q.value) return;
      hits.replaceChildren(...found.map(p => {
        const b = document.createElement('button');
        const at = Math.max(0, p.text.toLowerCase().indexOf(query.trim().split(/\s+/)[0].toLowerCase()) - 30);
        b.type = 'button'; b.className = 'entry';
        b.textContent = `${p.title}\n${p.text.slice(at, at + 100).replace(/\s+/g, ' ')}`;
        b.onclick = () => { search.close(); show(find(p.id).url); };
        return b;
      }));
      if (query.trim() && !found.length) hits.textContent = 'No matches. Try a shorter word.';
    } catch { hits.textContent = 'Could not load search. Check your connection and type again.'; }
  };

  const openSearch = () => { if (!search.open && !zoom.open) search.showModal(); q.select(); };
  $('pill').onclick = openSearch;
  $('sclose').onclick = () => search.close();
  $('sform').onsubmit = e => { e.preventDefault(); hits.querySelector('button')?.click(); };
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); openSearch(); } });
}
