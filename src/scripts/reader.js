import { reader } from './state.js';

export function addCopy() {
  reader.querySelectorAll('pre').forEach(pre => {
    const box = document.createElement('div'), b = document.createElement('button');
    box.className = 'code'; b.type = 'button'; b.textContent = 'Copy';
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, ''));
        b.textContent = 'Copied';
      } catch { b.textContent = 'Copy failed'; }
      setTimeout(() => b.textContent = 'Copy', 1500);
    };
    pre.replaceWith(box); box.append(b, pre);
  });
}

export async function renderDiagrams() {
  const blocks = [...reader.querySelectorAll('pre[data-language="mermaid"]')];
  if (!blocks.length) return;
  const boxes = blocks.map(pre => {
    const box = document.createElement('div');
    box.className = 'mermaid';
    box.textContent = pre.textContent;
    pre.replaceWith(box);
    return box;
  });
  try {
    await (document.fonts?.ready ?? Promise.resolve());
    await new Promise(r => requestAnimationFrame(r));
    const url = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.esm.min.mjs';
    const { default: mermaid } = await import(/* @vite-ignore */ url);
    mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: {
      background: '#24273a', primaryColor: '#363a4f', primaryTextColor: '#cad3f5', primaryBorderColor: '#c6a0f6',
      lineColor: '#8bd5ca', secondaryColor: '#494d64', tertiaryColor: '#1e2030', fontFamily: 'JetBrains Mono, monospace' } });
    await mermaid.run({ nodes: boxes });
  } catch { boxes.forEach(b => b.classList.add('failed')); }
}

export function addCallouts() {
  reader.querySelectorAll('blockquote').forEach(box => {
    const first = box.querySelector('p')?.firstChild;
    const found = first?.nodeType === 3 && first.textContent.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
    if (!found) return;
    const type = found[1].toLowerCase();
    first.textContent = first.textContent.slice(found[0].length);
    const label = document.createElement('strong');
    label.className = 'callout-label';
    label.textContent = type.toUpperCase();
    box.classList.add('callout', type);
    box.prepend(label);
  });
}

export function addExtras() {
  addCallouts();
  renderDiagrams();
  addCopy();
  reader.onscroll = null;
  reader.querySelectorAll('img').forEach(img => { if (!img.closest('a')) img.tabIndex = 0; });
  const heads = [...reader.querySelectorAll('h2[id], h3[id]')];
  if (heads.length < 2) return;
  const toc = document.createElement('details');
  toc.className = 'toc'; toc.open = matchMedia('(min-width:751px)').matches;
  toc.innerHTML = '<summary>Contents</summary>';
  heads.forEach(h => {
    const a = document.createElement('a');
    a.textContent = h.textContent; a.href = '#' + h.id; a.className = h.tagName;
    a.onclick = e => { e.preventDefault(); h.scrollIntoView(); window.history.replaceState(null, '', a.hash); };
    toc.append(a);
  });
  heads[0].before(toc);
  const links = [...toc.querySelectorAll('a')];
  let queued = false;
  const mark = () => {
    queued = false;
    const edge = reader.getBoundingClientRect().top + 24;
    let cur = -1;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= edge) cur = i; });
    if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 4) cur = heads.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle('on', i === cur);
      if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  reader.onscroll = queue;
  queue();
}
