export const $ = id => document.getElementById(id);

const dataEl = $('data');
export const { posts, dirs, base, art, user, host, frames, tools, links } = JSON.parse(dataEl.textContent);

export const out = $('out');
export const input = $('in');
export const view = $('view');
export const reader = $('reader');

export const homeHTML = out.innerHTML;
