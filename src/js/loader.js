/* Loader: design artboard — grid sets, pen tool draws the "P" mark,
   anchors + bezier handles appear, swatches fill, then the artboard expands to reveal the site */
import { $, reduce } from './utils.js';

const steps = ['Setting grid', 'Drawing vectors', 'Adjusting curves', 'Picking colours', 'Aligning layout'];

export function initLoader(onDone) {
  const loader = $('#loader'), t0 = performance.now();
  // keep in sync with the .lmob media query in base.css — give mobile users time to read the note
  const mobile = matchMedia('(max-width:768px),(pointer:coarse) and (max-width:1024px)').matches;
  const dur = reduce ? 200 : mobile ? 2800 : 1800;
  const paths = [$('#lpath'), $('#lpath2')], fill = $('#lfill');
  const anchors = [...loader.querySelectorAll('#lanc rect')];
  const swatches = [...loader.querySelectorAll('.sw i')];
  const lens = paths.map(pt => pt.getTotalLength()), total = lens[0] + lens[1];
  paths.forEach((pt, i) => { pt.style.strokeDasharray = lens[i]; pt.style.strokeDashoffset = lens[i]; });

  function load(t) {
    const p = Math.min((t - t0) / dur, 1);
    loader.style.setProperty('--p', p);
    $('#pct').textContent = Math.round(p * 100);
    $('#lstep').textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
    $('#rxm').style.left = (18 + p * (innerWidth - 18)) + 'px';
    $('#rym').style.top = (18 + p * (innerHeight - 18)) + 'px';

    // pen draws the path over 10%–70%, dropping anchors as it goes
    const d = Math.min(Math.max((p - .1) / .6, 0), 1);
    // outer outline first, then the inner counter (the hole in the bowl)
    const drawn = d * total;
    paths[0].style.strokeDashoffset = lens[0] - Math.min(drawn, lens[0]);
    paths[1].style.strokeDashoffset = lens[1] - Math.max(0, drawn - lens[0]);
    const outerN = 7, outerShare = lens[0] / total;
    anchors.forEach((a, i) => {
      const at = i < outerN ? (i / (outerN - 1)) * outerShare : outerShare + ((i - outerN) / (anchors.length - outerN)) * (1 - outerShare);
      a.style.opacity = d > 0 && d >= at - .001 ? 1 : 0;
    });
    $('#lhnd').style.opacity = p > .45 && p < .92 ? 1 : 0;
    $('#lbbox').style.opacity = p > .72 ? 1 : 0;
    swatches.forEach((s, i) => s.classList.toggle('on', p > .55 + i * .08));
    fill.style.opacity = p > .9 ? 1 : 0;
    if (p >= .9) $('#lanc').style.opacity = 0;

    if (p < 1) return requestAnimationFrame(load);
    const s = performance.now(), W = innerWidth / 2 + 2, H = innerHeight / 2 + 2;
    (function open(n) {
      const q = Math.min((n - s) / 900, 1), e = 1 - Math.pow(1 - q, 4);
      // artboard grows from a small square into the full viewport
      const base = Math.min(W, H) * .18;
      loader.style.setProperty('--w', (base + (W - base) * e) * Math.min(1, q * 8) + 'px');
      loader.style.setProperty('--h', (base + (H - base) * e) * Math.min(1, q * 8) + 'px');
      if (q < 1) requestAnimationFrame(open); else { loader.remove(); onDone && onDone(); }
    })(reduce ? s - 900 : s);
  }
  requestAnimationFrame(load);
}
