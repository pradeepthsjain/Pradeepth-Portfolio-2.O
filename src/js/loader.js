/* Loader: aperture opens, f-stop counts f/22 → f/1.4 */
import { $, reduce } from './utils.js';

const stops = ['22', '16', '11', '8', '5.6', '4', '2.8', '2', '1.4'];

export function initLoader(onDone) {
  const loader = $('#loader'), t0 = performance.now();
  function load(t) {
    const p = Math.min((t - t0) / (reduce ? 200 : 1500), 1);
    $('#pct').textContent = Math.round(p * 100);
    $('#lbar').style.transform = `scaleX(${p})`;
    $('#fstop').textContent = 'f/' + stops[Math.min(stops.length - 1, Math.floor(p * stops.length))];
    if (p < 1) return requestAnimationFrame(load);
    const s = performance.now(), max = Math.hypot(innerWidth, innerHeight);
    (function open(n) {
      const q = Math.min((n - s) / 900, 1), e = 1 - Math.pow(1 - q, 4);
      loader.style.setProperty('--r', (e * max) + 'px');
      if (q < 1) requestAnimationFrame(open); else { loader.remove(); onDone && onDone(); }
    })(s);
  }
  requestAnimationFrame(load);
}
