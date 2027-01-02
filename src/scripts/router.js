import { $, base, view, reader } from './state.js';
import { addExtras } from './reader.js';
import { print } from './print.js';

export function address() {
  $('addr').textContent = '~' + location.pathname;
}

let current = location.pathname;

export async function show(url, push = true) {
  if (url === base) {
    view.hidden = true;
    document.body.classList.remove('full');
  } else {
    view.hidden = false;
    reader.classList.add('loading');
    try {
      const res = await fetch(url);
      if (!res.ok) throw 0;
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      reader.innerHTML = doc.getElementById('reader').innerHTML;
      document.title = doc.title;
      reader.scrollTop = 0; reader.focus();
      addExtras();
    } catch {
      reader.classList.remove('loading');
      return print(`Could not load ${url}. Check your connection and try again.`);
    }
    reader.classList.remove('loading');
  }
  if (push) history.pushState(null, '', url);
  current = url;
  address();
}

export function initRouter() {
  addEventListener('popstate', () => location.pathname !== current && show(location.pathname, false));
}
