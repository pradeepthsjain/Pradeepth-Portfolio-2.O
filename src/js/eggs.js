/* =========================================================
   EASTER EGGS (5 secrets, saved in localStorage 'pd-eggs')
   konami · dcut · chord · coffee · pilot
   ========================================================= */
import { $, beep, readLS, writeLS, inField } from './utils.js';
import { termOpen } from './terminal.js';

export const EGGS = {
  konami: ['Konami code', 'A drone took off. ↑↑↓↓←→←→BA never gets old.'],
  dcut:   ["Director's cut", 'You pressed REC five times — welcome to the black & white edit.'],
  chord:  ['Perfect chord', 'C · E · G · C — you found the secret on the piano.'],
  coffee: ['Barista mode', 'sudo make coffee — the most important command.'],
  pilot:  ['Ace pilot', '15 gates in Gate Run. You can fly.'],
};

function loadFound() { try { const v = JSON.parse(readLS('pd-eggs') || '[]'); return Array.isArray(v) ? v : [] } catch (_) { return [] } }
let found = loadFound();
export const foundEggs = () => found;

let toastTimer;
export function toast(title, msg) {
  $('#toastT').textContent = title; $('#toastM').textContent = msg; $('#toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 4200);
}

/* unlock a secret + show a toast */
export function egg(id) {
  if (found.includes(id)) return;
  found.push(id); writeLS('pd-eggs', JSON.stringify(found)); $('#eggCount').textContent = found.length;
  [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => beep(f, .12), i * 90));
  toast(`SECRET ${found.length}/5 · ${EGGS[id][0].toUpperCase()}`, EGGS[id][1]);
  if (found.length === 5) setTimeout(() => toast('ALL SECRETS FOUND', "You're thorough. Type 'hire' in the terminal — I like people like you."), 4600);
}

/* 3) Play C4 E4 G4 C5 on the piano → falling notes (called by the piano on every key) */
let chordSeq = [];
export function trackChord(m) {
  chordSeq.push(m); chordSeq = chordSeq.slice(-4);
  if (chordSeq.join() === '60,64,67,72') {
    chordSeq = []; egg('chord');
    for (let i = 0; i < 40; i++) setTimeout(() => {
      const n = document.createElement('div'); n.className = 'notefall';
      n.textContent = ['♪', '♫', '♩', '♬'][i % 4]; n.style.left = Math.random() * 100 + 'vw'; n.style.animationDuration = (2 + Math.random() * 2) + 's';
      document.body.appendChild(n); setTimeout(() => n.remove(), 4200);
    }, i * 60);
  }
}

export function initEggs() {
  $('#eggCount').textContent = found.length;

  // 1) Konami code → FPV drone flies across the page
  const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kp = 0;
  addEventListener('keydown', e => {
    if (termOpen() || inField()) return;
    kp = (e.key === KON[kp] || e.key.toLowerCase() === KON[kp]) ? kp + 1 : (e.key === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; flyDrone(); egg('konami') }
  });

  // 2) Click REC 5 times → Director's cut (B&W, letterbox, flicker)
  let recClicks = 0, recTimer;
  const rec = $('#recBtn');
  rec.style.cursor = 'pointer';
  rec.addEventListener('click', () => {
    recClicks++; clearTimeout(recTimer); recTimer = setTimeout(() => recClicks = 0, 1500); beep(400 + recClicks * 80, .05);
    if (recClicks >= 5) { recClicks = 0; directorsCut() }
  });
}

function directorsCut() {
  const on = document.documentElement.classList.toggle('dcut');
  if (on) { egg('dcut'); setTimeout(() => document.documentElement.classList.remove('dcut'), 15000) }
}

function flyDrone() {
  const d = document.createElement('div'); d.className = 'drone-fly';
  d.innerHTML = `<svg viewBox="0 0 120 60"><g stroke="#ece6da" stroke-width="4" stroke-linecap="round"><line x1="14" y1="28" x2="106" y2="28"/></g>
    <rect x="42" y="20" width="36" height="18" rx="4" fill="#1d1d1a" stroke="#ece6da" stroke-width="1.5"/><rect x="66" y="23" width="8" height="8" fill="#ff3b1f"/>
    <g fill="rgba(236,230,218,.6)"><ellipse cx="14" cy="22" rx="16" ry="3"><animate attributeName="rx" values="16;3;16" dur=".08s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="106" cy="22" rx="16" ry="3"><animate attributeName="rx" values="3;16;3" dur=".08s" repeatCount="indefinite"/></ellipse></g></svg>`;
  document.body.appendChild(d);
  const W = innerWidth, H = innerHeight;
  const path = [[-140, H * .7, 10], [W * .2, H * .3, -14], [W * .45, H * .65, 18], [W * .6, H * .2, -25], [W * .75, H * .55, 360], [W * .9, H * .25, -10], [W + 160, H * .4, 0]];
  const anim = d.animate(path.map(([x, y, r]) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg)` })), { duration: 3600, easing: 'ease-in-out' });
  const tr = setInterval(() => {
    const r = d.getBoundingClientRect(), s = document.createElement('div'); s.className = 'trail';
    s.style.left = (r.left + 20) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
  }, 35);
  for (let i = 0; i < 6; i++) setTimeout(() => beep(180 + Math.random() * 40, .25), i * 500);
  anim.onfinish = () => { clearInterval(tr); d.remove() };
}
