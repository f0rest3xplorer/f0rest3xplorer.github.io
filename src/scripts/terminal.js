import { $, posts, dirs, tools, links, user, host, art, base, out, input, homeHTML } from './state.js';
import { print } from './print.js';
import { match } from './search.js';

const aliases = { ll: 'ls', l: 'ls', '?': 'help', h: 'help', c: 'clear', q: 'close' };

let cwd = '';
const history_ = [];
let at = 0;

const promptText = () => `~${cwd ? '/' + cwd : ''} $`;
const setCwd = dir => { cwd = dir; document.querySelector('#form label').textContent = promptText(); };

const resolve = (arg = '') => {
  const parts = /^(~|\/)/.test(arg) ? [] : (cwd ? [cwd] : []);
  for (const seg of arg.replace(/^~/, '').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') parts.pop(); else parts.push(seg);
  }
  return parts.join('/');
};

// Returns '' for the root, a folder name, or null if it is not a folder.
const dirOf = arg => {
  const here = resolve(arg);
  if (here === '' || dirs.includes(here)) return here;
  const root = resolve('~/' + arg);
  return dirs.includes(root) ? root : null;
};

export const find = name => {
  const n = name.replace(/\.md$/, ''), full = resolve(n);
  return posts.find(p => p.id === n) || posts.find(p => p.id === full) || posts.find(p => p.id.split('/').pop() === n);
};

function treeEl(list) {
  const tree = document.createElement('div');
  tree.className = 'tree';
  list.forEach((dir, gi) => {
    const lastDir = gi === list.length - 1;
    const files = posts.filter(p => p.id.startsWith(dir + '/'));
    const cat = document.createElement('button');
    cat.type = 'button'; cat.className = 'entry cat'; cat.dataset.cmd = `ls ${dir}`;
    cat.textContent = `${lastDir ? '└── ' : '├── '}${dir}/`;
    tree.append(cat);
    files.forEach((p, i) => {
      const file = document.createElement('button');
      file.type = 'button'; file.className = 'entry'; file.dataset.cmd = `open ${p.id}`;
      const rail = document.createElement('span');
      rail.className = 'rail'; rail.textContent = lastDir ? '    ' : '│   ';
      file.append(rail, `${i === files.length - 1 ? '└── ' : '├── '}${p.title} `);
      const tags = document.createElement('span');
      tags.className = 'dim'; tags.textContent = dir === 'htb-writeups' && p.tags.length ? `(${p.tags.join(', ')})` : '';
      file.append(tags); tree.append(file);
    });
  });
  return tree;
}

export function initTerminal(show) {
  function run(line) {
    let [cmd, ...rest] = line.trim().split(/\s+/);
    if (cmd && aliases[cmd]) cmd = aliases[cmd];
    const arg = rest.find(a => !a.startsWith('-')) ?? '';
    if (!cmd) return;
    print(`${host} ${promptText()} ${line}`);
    if (cmd === 'help') print('ls [dir]      list folders or posts\ncd <dir>      change folder (cd or cd .. to go back)\nopen <post>   read a post (also: cat)\nclose         close the post window\nlatest [n]    newest posts\nrandom        open a random post\ngrep <words>  search posts\ntree [dir]    show everything\ntag [name]    list tags or tagged posts\ntools         list tool cheat sheets\nman <tool>    how to use a tool\nstats         site stats\nlinks         my links\nwhoami        about me\nhistory       commands you have run\nneofetch      system info\nclear         clear the screen');
    else if (cmd === 'ls') {
      const dir = arg ? dirOf(arg) : cwd;
      if (dir === '') dirs.forEach(d => print(`${d}/`, `ls ${d}`));
      else if (dir) posts.filter(p => p.id.startsWith(dir + '/')).forEach(p => print(`${p.date}  ${p.title}`, `open ${p.id}`));
      else if (find(arg)) print(find(arg).title, `open ${find(arg).id}`);
      else print(`ls: cannot access '${arg}': No such file or directory`);
    } else if (cmd === 'cd') {
      if (!arg || arg === '~') setCwd('');
      else {
        const dir = dirOf(arg);
        if (dir === null) print(find(arg) ? `cd: not a directory: ${arg}` : `cd: no such directory: ${arg}`);
        else setCwd(dir);
      }
    } else if (cmd === 'open' || cmd === 'cat') {
      const p = arg ? find(arg) : null;
      p ? show(p.url) : print(arg ? `${cmd}: ${arg}: no such post. Try ls.` : `Usage: ${cmd} <post>`);
    } else if (cmd === 'read') {
      const p = find(arg);
      if (p) show(p.url).then(() => document.getElementById(rest[1])?.scrollIntoView());
    } else if (cmd === 'tag') {
      if (!arg) print([...new Set(posts.flatMap(p => p.tags))].sort().join('  ') || 'No tags yet.');
      else {
        const found = posts.filter(p => p.tags.some(t => t.toLowerCase() === arg.toLowerCase()));
        if (!found.length) print(`No posts tagged ${arg}.`);
        found.forEach(p => print(`${p.date}  ${p.title}`, `open ${p.id}`));
      }
    } else if (cmd === 'latest') posts.slice(0, Math.max(1, parseInt(arg) || 5)).forEach(p => print(`${p.date}  ${p.title}`, `open ${p.id}`));
    else if (cmd === 'random') { const p = posts[Math.floor(Math.random() * posts.length)]; p ? show(p.url) : print('No posts yet.'); }
    else if (cmd === 'history') history_.length ? history_.forEach((h, i) => print(`${String(i + 1).padStart(3)}  ${h}`)) : print('No commands yet.');
    else if (cmd === 'links') Object.entries(links).forEach(([k, v]) => {
      const el = document.createElement('p'), a = document.createElement('a');
      a.href = v; a.textContent = v; el.append(`${k}: `, a); out.append(el);
    });
    else if (cmd === 'pwd') print(`/home/${user}${cwd ? '/' + cwd : ''}`);
    else if (cmd === 'tree') {
      const dir = arg ? dirOf(arg) : cwd;
      if (dir === null) print(`tree: ${arg}: no such directory`);
      else out.append(treeEl(dir ? [dir] : dirs));
    } else if (cmd === 'grep') {
      const term = line.trim().slice(5);
      if (!term) print('Usage: grep <words>');
      else match(term).then(found => {
        if (!found.length) print('No matches.');
        found.forEach(p => print(p.title, `open ${p.id}`));
        out.scrollTop = out.scrollHeight;
      }).catch(() => print('Could not load search. Try again.'));
    } else if (cmd === 'whoami') print(out.querySelector('h1 + p')?.textContent ?? document.querySelector('header span').textContent);
    else if (cmd === 'clear') out.innerHTML = homeHTML;
    else if (cmd === 'close') show(base);
    else if (cmd === 'stats') {
      const words = posts.reduce((a, p) => a + p.words, 0);
      const oldest = posts[posts.length - 1], newest = posts[0];
      print(`posts: ${posts.length}\nwords written: ${words.toLocaleString()}\nfolders: ${dirs.join(', ')}\noldest: ${oldest?.title} (${oldest?.date})\nnewest: ${newest?.title} (${newest?.date})`);
    }
    else if (cmd === 'neofetch' || cmd === 'fastfetch') print(`${art}\n\n${user}@${host}\nposts: ${posts.length}\nfolders: ${dirs.join(', ')}`);
    else if (cmd === 'sudo') print(/\brm\s+-\w*r/.test(line) ? 'Nice try. This is a static site, and everything is in git anyway.' : `${user} is not in the sudoers file. This incident will be reported.`);
    else if (cmd === 'rm') print('rm: permission denied. It is a static site, nothing to delete.');
    else if (cmd === 'cowsay') {
      const t = line.trim().slice(7) || 'moo';
      print([' ' + '_'.repeat(t.length + 2), `< ${t} >`, ' ' + '-'.repeat(t.length + 2), String.raw`        \   ^__^`, String.raw`         \  (oo)\_______`, '            (__)\\       )\\/\\', '                ||----w |', '                ||     ||'].join('\n'));
    }
    else if (cmd === 'echo') print(line.trim().slice(5));
    else if (cmd === 'date') print(new Date().toString());
    else if (['vim', 'vi', 'nvim', 'nano', 'emacs'].includes(cmd)) print('You are now inside the editor. Type :q to escape. Good luck.');
    else if (cmd === ':q' || cmd === ':q!' || cmd === ':wq') show(base);
    else if (cmd === 'flag') print('HTB{y0u_f0und_th3_3ast3r_egg}');
    else if (cmd === 'exit') print('There is no escape. Close the tab like everyone else.');
    else if (cmd === 'tools') print(Object.keys(tools).join('  '));
    else if (cmd === 'man' || cmd === 'tldr' || Object.hasOwn(tools, cmd.toLowerCase())) {
      const name = (cmd === 'man' || cmd === 'tldr' ? arg : cmd).toLowerCase();
      if (!name) print('Usage: man <tool>. Type tools to see the list.');
      else if (!Object.hasOwn(tools, name)) print(`No entry for ${name}. Type tools to see the list.`);
      else {
        const t = tools[name];
        print([`${name}: ${t.desc}`, t.notes, 'Examples:', ...t.examples.map(([c, n]) => `  $ ${c}\n      ${n}`)].filter(Boolean).join('\n'));
        const seen = new Set();
        print(`See posts that use ${name}:\n`)
        posts.forEach(p => p.toolRefs.filter(r => r.name === name).forEach(r => {
          const link = `read ${p.id} ${r.hash}`;
          if (seen.has(link)) return;
          seen.add(link);
          print(`→ ${p.title}${r.section ? ' › ' + r.section : ''}`, link);
        }));
      }
    }
    else print(`${cmd}: command not found. Type help.`);
    out.scrollTop = out.scrollHeight;
  }

  $('form').onsubmit = e => { e.preventDefault(); run(input.value); history_.push(input.value); at = history_.length; input.value = ''; };
  input.onkeydown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(history_.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history_[at] ?? '';
    } else if (e.key === 'Tab' && input.value && !e.shiftKey) {
      const parts = input.value.split(' '), last = parts.pop();
      const hit = [...dirs, ...posts.map(p => p.id), ...posts.map(p => p.id.split('/').pop()), 'help', 'ls', 'cd', 'cat', 'tree', 'tag', 'latest', 'random', 'history', 'links', 'neofetch', 'grep', 'man', 'tools', 'stats', ...Object.keys(tools), 'open', 'close', 'whoami', 'clear'].find(x => x.startsWith(last));
      if (hit && hit !== last) { e.preventDefault(); input.value = [...parts, hit].join(' '); }
    }
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmd]');
    if (b) b.dataset.cmd.split('&&').forEach(c => run(c.trim()));
  });
}
