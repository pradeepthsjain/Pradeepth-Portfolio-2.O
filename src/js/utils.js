/* Shared helpers: DOM, timing, motion preference, audio, storage */
export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export const asset = p => import.meta.env.BASE_URL + p.replace(/^\//, '');

/* ---------- Audio ---------- */
let ac;
export const AC = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
export function beep(f, d) {
  try {
    const a = AC(), o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(.06, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d);
  } catch (_) {}
}

/* ---------- localStorage (always guarded) ---------- */
export function readLS(key) { try { return localStorage.getItem(key) } catch (_) { return null } }
export function writeLS(key, v) { try { localStorage.setItem(key, v) } catch (_) {} }

/* project folder name, shared by the project cards (#pj-<slug>) and the Code-section shell */
export const slug = p => p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* true while the visitor is typing in a text field (the page's key shortcuts stand down) */
export const inField = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
