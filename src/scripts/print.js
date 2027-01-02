import { out } from './state.js';

export function print(text, cmd, cls) {
  const el = document.createElement(cmd ? 'button' : 'p');
  el.textContent = text;
  if (cmd) { el.dataset.cmd = cmd; el.className = 'entry'; }
  if (cls) el.className = cls;
  out.append(el);
}
