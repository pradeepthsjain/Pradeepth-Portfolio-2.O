/* "Code, shipped": a small, real-feeling zsh session over the projects.
     ~ ── projects/ ── <one folder per project> ── README.md
       ├─ about.txt  ├─ stack.txt  └─ hire-me.sh
   `cd` into a project "opens" it (direnv line + a glow-style README render),
   `open .` jumps to its card. Every name in the output is clickable and the
   chips under the window suggest the next command (touch friendly).
   The file tree is built from src/data/content.js → projects. */
import { $, wait, reduce, esc, slug } from './utils.js';

const LANG = [[/flutter|dart/i, '🐦 flutter'], [/python/i, '🐍 python'], [/node/i, '⬢ node'], [/windows|c#/i, '⊞ windows']];
const at = s => esc(String(s)).replace(/"/g, '&quot;');

export function initShell({ projects, codeIntro, email }) {
  const body = $('#shBody'), outEl = $('#shOut'), form = $('#shForm'), inp = $('#shIn'), ps = $('#shPs'), arrow = $('#shArrow'), chips = $('#shChips'), title = $('#shTitle');

  /* ---------- the file tree ---------- */
  const stackLine = (codeIntro.find((l, i) => codeIntro[i - 1]?.[1]?.includes('cat stack.txt')) || [, 'flutter  python  node.js  windows'])[1].trim();
  const dirs = {};
  projects.forEach(p => { dirs[slug(p)] = { type: 'dir', project: p, children: { 'README.md': { type: 'file', readme: p } } } });
  const root = {
    type: 'dir', children: {
      projects: { type: 'dir', children: dirs },
      'about.txt': { type: 'file', text: "pradeepth — software developer · 24 · bangalore.\nI take a client's requirement and ship the whole system: ui, backend, hardware hooks, deployment." },
      'stack.txt': { type: 'file', text: stackLine },
      'hire-me.sh': { type: 'exec' },
    },
  };
  let cwd = [], prev = [], ok = true, busy = false;
  const hist = []; let hi = 0;

  const node = path => path.reduce((n, k) => (n && n.type === 'dir' ? n.children[k] : undefined), root);
  const pathStr = p => '~' + p.map(x => '/' + x).join('');
  function resolve(arg = '~') {
    const base = /^[~/]/.test(arg) ? [] : [...cwd];
    for (const seg of arg.replace(/^~\/?|^\//, '').split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') base.pop(); else base.push(seg);
    }
    return base;
  }
  const projOf = p => (p[0] === 'projects' && p[1] && dirs[p[1]] ? dirs[p[1]].project : null);

  /* ---------- output ---------- */
  const scroll = () => { body.scrollTop = body.scrollHeight };
  const print = (html = '', cls = '') => {
    const d = document.createElement('div'); d.className = 'ln' + (cls ? ' ' + cls : ''); d.innerHTML = html;
    outEl.appendChild(d); scroll(); return d;
  };
  const err = msg => { ok = false; print(esc(msg), 'er') };
  const link = (cmd, label, cls = '') => `<a href="#" class="sh-l ${cls}" data-cmd="${at(cmd)}">${esc(label)}</a>`;

  function promptHTML() {
    const p = projOf(cwd);
    let s = `<span class="u">pradeepth@blr</span> <span class="d">${esc(pathStr(cwd))}</span>`;
    if (p) {
      s += ` <span class="g">on ⎇ main</span>`;
      const lang = LANG.find(([re]) => p.stack.some(x => re.test(x)));
      if (lang) s += ` <span class="v">via ${lang[1]}</span>`;
    }
    return s;
  }
  function refresh() {
    ps.innerHTML = promptHTML();
    arrow.classList.toggle('bad', !ok);
    title.textContent = `pradeepth@blr: ${pathStr(cwd)}`;
    renderChips();
  }

  /* ---------- commands ---------- */
  const entries = n => Object.entries(n.children);
  function item(path, name, n) {
    if (n.type === 'dir') return link(`cd ${path}`, name + '/', 'dir');
    if (n.type === 'exec') return link('./hire-me.sh', name + '*', 'exe');
    return link(`cat ${path}`, name, 'file');
  }
  function ls(args) {
    const long = args.some(a => /^-\w*l/.test(a)), all = args.some(a => /^-\w*a/.test(a));
    const target = args.find(a => !a.startsWith('-')), p = target ? resolve(target) : cwd, n = node(p);
    if (!n) return err(`ls: cannot access '${target}': No such file or directory`);
    if (n.type !== 'dir') return print(esc(target));
    const pre = target ? target.replace(/\/?$/, '/') : '';
    const list = entries(n);
    if (!long) return print((all ? '<span class="dim">./  ../  .envrc</span>  ' : '') + list.map(([k, c]) => item(pre + k, k, c)).join('  '), 'cols');
    print(`<span class="dim">total ${list.length}</span>`);
    for (const [k, c] of list) {
      const perm = c.type === 'dir' ? 'drwxr-xr-x' : c.type === 'exec' ? '-rwxr-xr-x' : '-rw-r--r--';
      const pj = c.project, st = pj ? `<span class="st${pj.wip ? ' wip' : ''}">● ${esc(pj.status.toLowerCase())}</span>` : '<span class="st"></span>';
      const note = pj?.term ? `<span class="dim note">${esc(pj.term.line)}</span>` : '';
      print(`<span class="dim perm">${perm} </span>${st} ${item(pre + k, k, c)} ${note}`, 'row');
    }
  }

  async function openProject(p) {
    const here = pathStr(cwd);
    print(`<span class="dim">direnv: loading ${esc(here)}/.envrc</span>`); await wait(reduce ? 0 : 160);
    print(`<span class="dim">direnv: export +STACK +STATUS</span>`); await wait(reduce ? 0 : 200);
    readme(p);
  }
  function readme(p) {
    const s = slug(p), extra = p.term
      ? `${link('open .', '→ open .')} <span class="dim">see it on the page</span>`
      : `${link('./hire-me.sh', '→ ~/hire-me.sh')} <span class="dim">let's talk</span>`;
    print(`<div class="md">
      <div class="md-bar"><span>README.md</span><span>${esc(s)}</span></div>
      <div class="md-h"><span><i>#</i> ${esc(p.title)}</span><span class="st${p.wip ? ' wip' : ''}">${esc(p.code)} · ● ${esc(p.status)}</span></div>
      <p>${esc(p.desc)}</p>
      <div class="md-h2"><i>##</i> Stack</div>
      <div class="md-b">${p.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <div class="md-f">${extra} &nbsp; ${link('cd ..', '→ cd ..')} <span class="dim">back to projects</span></div>
    </div>`, 'mdw');
  }

  async function cd(arg = '~') {
    let p;
    if (arg === '-') p = prev; else p = resolve(arg);
    const n = node(p);
    if (!n) return err(`cd: no such file or directory: ${arg}`);
    if (n.type !== 'dir') return err(`cd: not a directory: ${arg}`);
    const was = projOf(cwd);
    prev = cwd; cwd = p; refresh();
    if (n.project && n.project !== was) await openProject(n.project);
  }

  function cat(arg) {
    if (!arg) return err('cat: missing file operand');
    const n = node(resolve(arg));
    if (!n) return err(`cat: ${arg}: No such file or directory`);
    if (n.type === 'dir') return err(`cat: ${arg}: Is a directory`);
    if (n.readme) return readme(n.readme);
    if (n.type === 'exec') return print(esc(`#!/bin/zsh\necho "available for freelance"\nopen "mailto:${email}"`), 'pre');
    print(esc(n.text), 'pre');
  }

  function open(arg) {
    const n = node(arg && arg !== '.' ? resolve(arg) : cwd), p = n?.project || n?.readme;
    if (!p) return err(arg ? `open: ${arg}: not a project` : 'open: nothing to open here — cd into a project first');
    const card = document.getElementById('pj-' + slug(p));
    print(`<span class="ok">↗</span> opening <b>${esc(p.title)}</b>…`);
    if (card) {
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      card.classList.remove('ping'); void card.offsetWidth; card.classList.add('ping');
      setTimeout(() => card.classList.remove('ping'), 2600);
    }
  }

  async function hire() {
    const steps = ['checking calendar…', 'scoping: requirement → build → ship → support'];
    for (const s of steps) { print(`<span class="dim">→ ${esc(s)}</span>`); await wait(reduce ? 0 : 320) }
    print(`<span class="ok">✓ available for freelance</span>`);
    print(`<span class="dim">→</span> <a class="sh-l" href="mailto:${at(email)}">${esc(email)}</a>`);
  }

  function tree() {
    const lines = ['<span class="d">~</span>'];
    const walk = (n, pre, path) => entries(n).forEach(([k, c], i, arr) => {
      const last = i === arr.length - 1, p = path ? `${path}/${k}` : k;
      lines.push(`<span class="dim">${pre}${last ? '└── ' : '├── '}</span>${item('~/' + p, k, c)}`);
      if (c.type === 'dir') walk(c, pre + (last ? '    ' : '│   '), p);
    });
    walk(root, '', '');
    const files = Object.keys(dirs).length;
    lines.push('', `<span class="dim">${files + 1} directories, ${files + 3} files</span>`);
    print(lines.join('\n'), 'pre');
  }

  const HELP = [['ls', 'list files (try ls -l)'], ['cd projects', 'go into a folder · cd .. to go back'], ['cat about.txt', 'print a file'],
    ['tree', 'everything at once'], ['open .', 'show the current project on the page'], ['./hire-me.sh', 'you know what this does'], ['clear', 'clear the screen']];

  async function exec(raw) {
    const line = raw.trim();
    // echo the command under a frozen copy of the prompt
    print(`<div class="ps1">${promptHTML()}</div><span class="ar${ok ? '' : ' bad'}">❯</span> ${esc(line)}`, 'echo');
    ok = true;
    if (!line) return refresh();
    hist.push(line); hi = hist.length;
    const [cmd, ...args] = line.split(/\s+/);
    switch (cmd) {
      case 'ls': case 'll': case 'la': ls(cmd === 'ls' ? args : ['-l', ...args]); break;
      case 'cd': await cd(args[0]); break;
      case 'cat': case 'less': case 'more': case 'bat': case 'glow': cat(args[0]); break;
      case 'open': case 'xdg-open': case 'code': open(args[0]); break;
      case 'tree': tree(); break;
      case 'pwd': print(esc('/home/pradeepth' + pathStr(cwd).slice(1))); break;
      case 'whoami': print('pradeepth'); break;
      case 'echo': print(esc(args.join(' '))); break;
      case 'date': print(esc(new Date().toString())); break;
      case 'history': print(hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`).join('\n'), 'pre'); break;
      case 'help': case 'man': print(HELP.map(([c, d]) => `${link(c, c.padEnd(14))} <span class="dim">${esc(d)}</span>`).join('\n'), 'pre'); break;
      case 'clear': outEl.innerHTML = ''; break;
      case 'git':
        if (!projOf(cwd)) err('fatal: not a git repository (or any of the parent directories): .git');
        else if (args[0] === 'status') print("On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean", 'pre');
        else print(`<span class="dim">git ${esc(args.join(' '))}: try</span> ${link('git status', 'git status')}`);
        break;
      case 'sudo': err('pradeepth is not in the sudoers file. This incident will be reported.'); break;
      case 'exit': case 'logout': print('<span class="dim">this shell lives on the page 🙂 — press</span> <b>/</b> <span class="dim">for the full terminal.</span>'); break;
      case 'sh': case 'bash': case 'zsh': if (args[0]?.endsWith('hire-me.sh')) await hire(); else err(`${cmd}: nested shells are off in this demo`); break;
      default: {
        if (/(^|\/)hire-me\.sh$/.test(cmd)) { await hire(); break }
        const n = node(resolve(cmd));                       // zsh AUTO_CD: a folder name on its own cds into it
        if (n && n.type === 'dir') { await cd(cmd); break }
        err(`zsh: command not found: ${cmd}`);
        if (n) print(`<span class="dim">did you mean</span> ${link(`cat ${cmd}`, `cat ${cmd}`)}<span class="dim">?</span>`);
      }
    }
    refresh();
  }

  async function run(raw) {
    if (busy) return;
    busy = true;
    try { await exec(raw) } finally { busy = false; scroll() }
  }

  /* type a command out for the visitor (chips, links), then run it */
  async function auto(cmd) {
    if (busy) return;
    busy = true;
    inp.value = '';
    for (const ch of cmd) { inp.value += ch; if (!reduce) await wait(26 + Math.random() * 30) }
    await wait(reduce ? 0 : 140);
    inp.value = ''; busy = false;
    await run(cmd);
  }

  /* ---------- suggestions under the window ---------- */
  function renderChips() {
    const p = projOf(cwd), here = cwd.join('/');
    let list;
    if (p) list = [p.term ? 'open .' : './hire-me.sh', 'cat README.md', 'git status', 'cd ..'];
    else if (here === 'projects') list = ['ls -l', ...Object.keys(dirs).slice(0, 3).map(d => `cd ${d}`), 'cd ..'];
    else list = ['ls', 'cd projects', 'cat about.txt', './hire-me.sh', 'tree'];
    chips.innerHTML = list.map(c => `<button type="button" data-cmd="${at(c)}"><span>$</span> ${esc(c)}</button>`).join('');
  }

  /* ---------- input ---------- */
  form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; run(v) });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) inp.value = hist[--hi] }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || '' }
    else if (e.key === 'Tab') { e.preventDefault(); complete() }
    else if (e.key === 'Escape') inp.blur();
    else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); outEl.innerHTML = '' }
    else if (e.ctrlKey && e.key.toLowerCase() === 'c') { e.preventDefault(); print(`<div class="ps1">${promptHTML()}</div><span class="ar">❯</span> ${esc(inp.value)}^C`, 'echo'); inp.value = '' }
  });
  function complete() {
    const v = inp.value, parts = v.split(/\s+/);
    if (parts.length < 2) {
      const cmds = ['ls', 'cd', 'cat', 'open', 'tree', 'pwd', 'clear', 'help', 'git', './hire-me.sh'].filter(c => c.startsWith(parts[0]));
      if (cmds.length === 1) inp.value = cmds[0] + ' '; else if (cmds.length) print(cmds.join('  '), 'dim');
      return;
    }
    const last = parts.pop(), cut = last.lastIndexOf('/') + 1, dirPart = last.slice(0, cut), stem = last.slice(cut);
    const n = node(resolve(dirPart || '.'));
    if (!n || n.type !== 'dir') return;
    const m = Object.keys(n.children).filter(k => k.startsWith(stem));
    if (!m.length) return;
    if (m.length === 1) {
      const c = n.children[m[0]];
      inp.value = [...parts, dirPart + m[0] + (c.type === 'dir' ? '/' : ' ')].join(' ');
    } else {
      let pre = m[0];                                       // fill the common prefix, then list the options
      for (const k of m) while (!k.startsWith(pre)) pre = pre.slice(0, -1);
      inp.value = [...parts, dirPart + pre].join(' ');
      print(m.map(k => item(dirPart + k, k, n.children[k])).join('  '), 'cols');
    }
  }
  const onCmd = e => {
    const a = e.target.closest('[data-cmd]');
    if (!a) return false;
    e.preventDefault(); auto(a.dataset.cmd); return true;
  };
  body.addEventListener('click', e => {
    if (onCmd(e) || e.target.closest('a')) return;
    if (!getSelection().toString()) inp.focus({ preventScroll: true });   // click anywhere to type
  });
  chips.addEventListener('click', onCmd);
  // scrolled away → let go of the keyboard, so the piano / game / shortcuts further down work again
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && document.activeElement === inp) inp.blur() }).observe(body);

  /* ---------- intro: type the old banner, run ls, hand over ---------- */
  let started = false;
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting || started) return;
    started = true; o.disconnect(); intro();
  }, { threshold: .35 }).observe(body);

  async function intro() {
    busy = true;
    const pre = print('', 'pre intro'), caret = Object.assign(document.createElement('span'), { className: 'caret' });
    for (const [cls, txt] of codeIntro) {
      const sp = document.createElement('span'); if (cls) sp.className = cls; pre.appendChild(sp);
      if (reduce) { sp.textContent = txt; continue }
      for (const ch of txt) { sp.textContent += ch; pre.appendChild(caret); scroll(); await wait(cls === 'p' || cls === '' ? 26 : 7) }
    }
    caret.remove(); busy = false;
    form.classList.add('on'); refresh();
    await wait(reduce ? 0 : 450);
    await auto('ls');
    print('<span class="dim"># your turn — click a name, tap a command below, or type. try</span> ' + link('cd projects', 'cd projects'));
  }
  refresh();
}
