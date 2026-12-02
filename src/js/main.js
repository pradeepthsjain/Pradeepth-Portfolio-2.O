/* Wires the site together. Order matters:
   1. render content-driven markup (so reveal/tilt/cursor see it)
   2. init sections
   3. keyboard handlers: piano → game → eggs → terminal (terminal last, so Esc
      closing the terminal isn't also seen as "pause" by the game) */
import * as content from '../data/content.js';
import { $ } from './utils.js';
import { initLoader } from './loader.js';
import { initHero, intro } from './hero.js';
import { initCursor } from './cursor.js';
import { initReveal, initLenses } from './reveal.js';
import { initHeatmap } from './heatmap.js';
import { renderProjects, initTilt } from './projects.js';
import { initShell } from './shell.js';
import { initBooth } from './booth.js';
import { renderGallery } from './gallery.js';
import { renderReel, initReel } from './reel.js';
import { initFpv } from './fpv.js';
import { initTrails } from './trails.js';
import { initPiano } from './piano.js';
import { initGame } from './game.js';
import { initEggs } from './eggs.js';
import { initTerminal } from './terminal.js';

function renderContact({ email, socials }) {
  $('#helloLink').href = `mailto:${email}`;
  $('#links').innerHTML = [{ label: 'Email', url: `mailto:${email}` }, ...socials].map(s =>
    `<a href="${s.url}"${/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : ''}>${s.label} ↗</a>`).join('');
}

// 1. content
renderProjects(content.projects);
renderGallery(content.photos);
renderReel(content.reel);
renderContact(content);
$('#yr').textContent = new Date().getFullYear();

// 2. sections
initHero(content.roles, content.heroStack);
initLoader(intro);
initCursor();
initReveal();
initLenses();
initShell(content);
initTilt();
initHeatmap(content.githubUser);
initBooth();
initReel();
initFpv();
initTrails(content.treks);

// 3D hero subject: three.js loads as its own chunk once the browser is idle, so it never delays first paint
const load3D = () => import('./scene3d.js').then(m => m.initHero3D()).catch(() => {});
'requestIdleCallback' in window ? requestIdleCallback(load3D, { timeout: 1500 }) : setTimeout(load3D, 600);
// the five lens cards' 3D films load when that section comes near the viewport
const discIO = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  discIO.disconnect();
  import('./lens3d.js').then(m => m.initLens3D()).catch(() => {});
}, { rootMargin: '400px' });
discIO.observe($('.disc'));

// 3. keyboard-driven features (order matters, see top)
initPiano();
initGame();
initEggs();
initTerminal();

// a note for curious developers
console.log('%c pradeepth %c\n\nHey, fellow developer 👋  Press "/" on the page for a terminal.\nThere are 5 secrets hidden on this site. Type secrets in the terminal to track them.',
  'font:italic 28px serif;background:#ece6da;color:#0b0b0a;padding:4px 10px', 'font:12px monospace;color:#ffb547');
