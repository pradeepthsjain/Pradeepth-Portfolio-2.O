/* =========================================================
   TERMINAL — press "/" anywhere
   History ↑↓, Tab autocomplete, Esc to close
   ========================================================= */
import { $, esc, beep, reduce } from './utils.js';
import { egg, EGGS, foundEggs } from './eggs.js';
import { flash } from './booth.js';
import { email, socials, projects, treks, terminal as T } from '../data/content.js';

/* other keyboard handlers (piano, game, konami) check this so typing here doesn't trigger them */
export function termOpen() { return document.body.classList.contains('term-open') }

let tout, tin, win, tcaret, measure, hist = [], hi = 0, booted = false, minimised = false, typingT;

function out(html, cls) { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; tout.appendChild(d); tout.scrollTop = tout.scrollHeight }

/* ---------- smooth block caret ---------- */
function moveCaret() {
  const i = tin.selectionStart ?? tin.value.length;
  measure.textContent = tin.value.slice(0, i);
  tcaret.style.transform = `translateX(${measure.offsetWidth - tin.scrollLeft}px)`;
}
function typing() {   // solid while typing, blinks again when idle (like macOS Terminal)
  tcaret.classList.add('typing'); clearTimeout(typingT);
  typingT = setTimeout(() => tcaret.classList.remove('typing'), 600);
}

/* ---------- window: genie-ish move between the window and the nav >_ button ---------- */
const EASE = 'cubic-bezier(.7,0,.2,1)';
function toButton() {
  const b = $('#tbtn').getBoundingClientRect(), w = win.getBoundingClientRect();
  return `translate(${b.left + b.width / 2 - (w.left + w.width / 2)}px,${b.top + b.height / 2 - (w.top + w.height / 2)}px) scale(.05)`;
}
function hideTerm() { document.body.classList.remove('term-open'); $('#term').setAttribute('aria-hidden', 'true'); tin.blur() }

function minimise() {
  if (!termOpen() || minimised) return;
  minimised = true; $('#tbtn').classList.add('has-session'); document.body.classList.add('term-min');
  if (reduce) return hideTerm();
  const a = win.animate([{ transform: 'none', opacity: 1 }, { transform: toButton(), opacity: .15 }], { duration: 480, easing: EASE, fill: 'forwards' });
  a.onfinish = () => { hideTerm(); setTimeout(() => a.cancel(), 320) };   // cancel after the overlay has faded
}
function toggleMax() { win.classList.toggle('max'); setTimeout(moveCaret, 520) }
/* red light: close the window and end the session (output cleared, history kept) */
function closeSession() {
  hideTerm(); minimised = false; $('#tbtn').classList.remove('has-session');
  setTimeout(() => { tout.innerHTML = ''; booted = false; win.classList.remove('max') }, 320);
}

function openTerm() {
  const wasMin = minimised;
  minimised = false; $('#tbtn').classList.remove('has-session'); document.body.classList.remove('term-min');
  document.body.classList.add('term-open'); $('#term').setAttribute('aria-hidden', 'false');
  if (wasMin && !reduce) win.animate([{ transform: toButton(), opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: EASE });
  if (!booted) {
    booted = true;
    out(`<span class="k tlogo">
 ┌─┐┬─┐┌─┐┌┬┐┌─┐┌─┐┌─┐┌┬┐┬ ┬
 ├─┘├┬┘├─┤ ││├┤ ├┤ ├─┘ │ ├─┤
 ┴  ┴└─┴ ┴─┴┘└─┘└─┘┴   ┴ ┴ ┴</span>
<span class="d">pradeepth-os v24.0 · Bangalore · ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
Type <span class="s">help</span> to see what I can do. <span class="d">↑↓ history · Tab autocomplete · Esc close</span>
`);
  }
  setTimeout(() => { if (termOpen()) { tin.focus(); moveCaret() } }, 50);   // not if it was closed again within 50ms
}
const closeTerm = hideTerm;   // Esc, backdrop click, `exit` — hide, keep the session
const go = id => { closeTerm(); setTimeout(() => document.querySelector(id).scrollIntoView({ behavior: 'smooth' }), 250) };

const mail = `<a href="mailto:${email}">${email}</a>`;
const shortUrl = u => { const s = u.replace(/^https?:\/\//, ''); return s.endsWith('/') ? s + '…' : s };

const CMDS = {
  help: () => `<span class="k">Available commands</span>
  <span class="s">whoami</span>      who's behind this site
  <span class="s">about</span>       the short story
  <span class="s">skills</span>      what I work with
  <span class="s">projects</span>    software I've shipped
  <span class="s">quicktake</span>   my photobooth company
  <span class="s">hobbies</span>     what I do off the clock
  <span class="s">treks</span>       trails I've walked
  <span class="s">hire</span>        work with me
  <span class="s">contact</span>     how to reach me
  <span class="s">play</span>        launch Gate Run
  <span class="s">piano</span>       go to the piano
  <span class="s">goto</span> &lt;x&gt;   jump to: about, code, booth, lens, reel, fpv, trails, keys, play, contact
  <span class="s">secrets</span>     easter-egg progress
  <span class="s">ls</span> · <span class="s">cat</span> · <span class="s">date</span> · <span class="s">echo</span> · <span class="s">history</span> · <span class="s">clear</span> · <span class="s">exit</span>
<span class="d">…and a few commands that aren't on this list.</span>`,
  whoami: () => T.whoami,
  about: () => T.about,
  skills: () => T.skills,
  projects: () => projects.filter(p => p.term).map(p =>
    `<span class="s">${p.code.replace('—', '-')}</span> ${p.term.name.padEnd(20)}${p.term.line}${p.wip ? ' <span class="k">[wip]</span>' : ''}`
  ).join('\n') + `\n<span class="d">run 'goto code' to see them</span>`,
  quicktake: () => T.quicktake,
  treks: () => treks.map((k, i) =>
    `<span class="s">${String(i + 1).padStart(2, '0')}</span> ${k.name.padEnd(18)}<span class="k">${(k.summit.toLocaleString('en-IN') + ' m').padStart(8)}</span>  ${(k.km + ' km').padStart(7)}  <span class="d">${k.year || ''}</span>`
  ).join('\n') + `\n<span class="d">highest: ${treks.reduce((a, k) => k.summit > a.summit ? k : a).name} · run 'goto trails' to trace them</span>`,
  hobbies: () => T.hobbies,
  hire: () => `${T.hire}  →  ${mail}`,
  contact: () => [`${'email'.padEnd(10)}${mail}`, ...socials.filter(s => s.terminal).map(s =>
    `${s.label.toLowerCase().padEnd(10)}<a href="${s.url}" target="_blank" rel="noopener">${shortUrl(s.url)}</a>`)].join('\n'),
  play: () => { go('#play'); return 'launching Gate Run… press Space to arm.' },
  piano: () => { go('#keys'); return 'opening the piano lid…' },
  goto: a => {
    const map = { about: '#about', index: '#about', code: '#work', work: '#work', booth: '#booth', quicktake: '#booth', lens: '#lens', photos: '#lens', reel: '#reel', fpv: '#fpv', trails: '#trails', treks: '#trails', trek: '#trails', keys: '#keys', piano: '#keys', play: '#play', game: '#play', contact: '#contact', top: '#top' };
    if (!map[a]) return `<span class="e">goto: unknown section '${esc(a || '')}'</span>`; go(map[a]); return `→ ${a}`
  },
  secrets: () => {
    const found = foundEggs();
    const lines = Object.entries(EGGS).map(([k, [n]]) => found.includes(k) ? `<span class="s">[✓]</span> ${n}` : `<span class="d">[ ] ???</span>`);
    return `${found.length}/5 secrets found\n` + lines.join('\n') + `\n<span class="d">hints: old-school cheat codes · press record like you mean it · the happiest chord · caffeine · fly far</span>`
  },
  ls: () => `<span class="k">projects/</span>  <span class="k">photos/</span>  <span class="k">reels/</span>  <span class="k">trails/</span>  resume.txt  secrets.txt  .coffee`,
  cat: a => a === 'resume.txt' ? CMDS.whoami() + '\n\n' + CMDS.skills()
    : a === 'secrets.txt' ? `<span class="e">cat: secrets.txt: Permission denied</span> <span class="d">(try 'secrets')</span>`
    : a === '.coffee' ? `☕ empty. try: sudo make coffee`
    : `<span class="e">cat: ${esc(a || '')}: No such file</span>`,
  date: () => new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' }) + ' IST',
  echo: (...a) => esc(a.join(' ')),
  history: () => hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n') || '(empty)',
  clear: () => { tout.innerHTML = ''; return null },
  exit: () => { closeTerm(); return null },
  // hidden ones
  sudo: (...a) => {
    const c = a.join(' ');
    if (c === 'make coffee') { egg('coffee'); return `[sudo] password for guest: ********\n<span class="k">brewing</span> ▓▓▓▓▓▓▓▓▓▓ 100%\n☕ one filter coffee, Bangalore style. enjoy.` }
    if (c.startsWith('rm')) { document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 500); return `<span class="e">nice try. this site is backed up on 3 SD cards.</span>` }
    return `<span class="e">guest is not in the sudoers file. This incident will be reported.</span>`
  },
  rm: () => CMDS.sudo('rm'),
  coffee: () => `<span class="d">hmm, you'll need elevated privileges for that.</span>`,
  konami: () => `<span class="d">↑ ↑ ↓ ↓ ← → ← → B A … but not in here.</span>`,
  vim: () => `<span class="d">you're now stuck in vim forever. (just kidding — type exit)</span>`,
  hello: () => 'hey 👋', hi: () => 'hey 👋',
  matrix: () => `<span class="s">wake up, neo…</span>`,
  cheese: () => { closeTerm(); setTimeout(() => { flash(500); beep(1320, .12) }, 300); return null },
};
const VISIBLE = ['help', 'whoami', 'about', 'skills', 'projects', 'quicktake', 'hobbies', 'treks', 'hire', 'contact', 'play', 'piano', 'goto', 'secrets', 'ls', 'cat', 'date', 'echo', 'history', 'clear', 'exit'];

function run(line) {
  out(`<span class="p">guest@pradeepth:~$</span> ${esc(line)}`);
  const [cmd, ...args] = line.trim().split(/\s+/); if (!cmd) return;
  hist.push(line); hi = hist.length;
  const fn = Object.prototype.hasOwnProperty.call(CMDS, cmd.toLowerCase()) ? CMDS[cmd.toLowerCase()] : null;
  if (!fn) return out(`<span class="e">zsh: command not found: ${esc(cmd)}</span> <span class="d">— try 'help'</span>`);
  const r = fn(...args); if (r !== null && r !== undefined) out(r);
  out('');
}

/* register after piano/game/eggs so their keydown handlers see the terminal state first (Esc ordering) */
export function initTerminal() {
  tout = $('#tout'); tin = $('#tin'); win = $('#term .win'); tcaret = $('.tcaret'); measure = $('.tmeasure');
  $('#tform').addEventListener('submit', e => { e.preventDefault(); const v = tin.value; tin.value = ''; moveCaret(); run(v) });
  tin.addEventListener('input', () => { moveCaret(); typing() });
  ['click', 'focus', 'select', 'scroll'].forEach(ev => tin.addEventListener(ev, moveCaret));
  document.addEventListener('selectionchange', () => { if (document.activeElement === tin) moveCaret() });
  tin.addEventListener('keydown', () => { typing(); requestAnimationFrame(moveCaret) });
  tout.addEventListener('click', () => { if (!getSelection().toString()) tin.focus() });   // click anywhere to type
  tin.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) tin.value = hist[--hi] }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || '' }
    else if (e.key === 'Tab') {
      e.preventDefault(); const v = tin.value.trim(), m = VISIBLE.filter(c => c.startsWith(v));
      if (m.length === 1) tin.value = m[0] + ' '; else if (m.length > 1) out(m.join('   '), 'd')
    }
  });
  addEventListener('keydown', e => {
    if (e.key === '/' && !termOpen() && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openTerm() }
    else if (e.key === 'Escape' && termOpen()) closeTerm();
  });
  $('#tbtn').addEventListener('click', openTerm);
  $('#heroTerm').addEventListener('click', openTerm);
  $('#tclose').addEventListener('click', closeSession);
  $('#tmin').addEventListener('click', minimise);
  $('#tmax').addEventListener('click', toggleMax);
  $('#tbar').addEventListener('dblclick', e => { if (!e.target.closest('.lights')) toggleMax() });   // macOS: double-click title bar to zoom
  $('#term').addEventListener('click', e => { if (e.target.id === 'term') closeTerm() });
}
