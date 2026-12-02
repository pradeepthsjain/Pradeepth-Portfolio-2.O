/* Trails: GPS-style elevation profile — trace the trail with mouse or finger, pick a trek, totals */
import { $, $$, reduce } from './utils.js';

const W = 600, H = 300, PL = 54, PR = 18, PT = 70, PB = 34;   // svg viewBox + plot padding
const N = 80;                                                // samples per generated profile
const fmt = n => Math.round(n).toLocaleString('en-IN');

/* deterministic PRNG so a trek always gets the same generated profile */
function rng(seed) {
  let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 };
}
/* real profile if given, otherwise a believable climb: gentle approach, steep middle, summit push, a few false summits */
function profileOf(t) {
  if (Array.isArray(t.profile) && t.profile.length > 1) return t.profile;
  const r = rng(t.name), gain = t.summit - t.start;
  const waves = [...Array(4)].map((_, i) => ({ f: 2 + i * 2.3 + r() * 2, p: r() * 6.28, a: (.55 / (i + 1)) * (.6 + r() * .8) }));
  return [...Array(N)].map((_, i) => {
    const x = i / (N - 1), base = .5 - .5 * Math.cos(Math.PI * Math.pow(x, .85));
    const wob = waves.reduce((s, w) => s + Math.sin(x * w.f * Math.PI + w.p) * w.a, 0) * Math.sin(Math.PI * x) * gain * .09;
    return Math.round(Math.min(t.summit, Math.max(t.start, t.start + gain * base + wob)));
  });
}

export function initTrails(treks) {
  if (!treks || !treks.length) { $('#trails').remove(); return; }
  const svg = $('#elev'), wrap = $('#elevWrap'), line = $('#eline'), area = $('#earea'), mk = $('#emk'), mkV = mk.querySelector('line');
  const peak = $('#epeak'), ro = $('#ero');
  const yMax = Math.ceil(Math.max(...treks.map(t => t.summit)) / 500) * 500 + 250;
  const X = (i, n) => PL + (W - PL - PR) * i / (n - 1), Y = e => PT + (H - PT - PB) * (1 - e / yMax);

  /* totals */
  const highest = treks.reduce((a, t) => t.summit > a.summit ? t : a);
  $('#tstats').innerHTML = [
    [treks.length, 'Treks logged'],
    [fmt(highest.summit) + '<small>m</small>', 'Highest summit'],
    [fmt(treks.reduce((s, t) => s + t.km, 0)) + '<small>km</small>', 'On foot'],
    [fmt(treks.reduce((s, t) => s + (t.summit - t.start), 0)) + '<small>m</small>', 'Climbed'],
  ].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');

  /* trek list */
  $('#treks').innerHTML = treks.map((t, i) => `
    <button type="button" class="trek" role="tab" data-i="${i}" aria-selected="false">
      <span class="i">${String(i + 1).padStart(2, '0')}</span>
      <span class="nm">${t.name}<small>${t.note || t.region}</small></span>
      <span class="al">${fmt(t.summit)} m</span><span class="km">${t.km} km</span>
    </button>`).join('');

  /* topographic contour background (static) */
  const tr = rng('topo'); let topo = '';
  for (let k = 1; k <= 9; k++) {
    const cx = W * .74, cy = H * .3, rad = 22 * k, pts = [];
    for (let a = 0; a <= 48; a++) { const th = a / 48 * Math.PI * 2, n = 1 + .16 * Math.sin(th * 3 + k * .7) + .09 * Math.sin(th * 5 + tr() * .4);
      pts.push(`${(cx + Math.cos(th) * rad * 1.5 * n).toFixed(1)},${(cy + Math.sin(th) * rad * n).toFixed(1)}`); }
    topo += `<path d="M${pts.join('L')}Z"/>`;
  }
  $('#topo').innerHTML = topo;

  let cur = 0, prof = [], walkRaf = 0;

  function grid(t) {
    let g = '';
    for (let e = 0; e <= yMax; e += 500) {
      const y = Y(e).toFixed(1);
      g += `<line x1="${PL}" x2="${W - PR}" y1="${y}" y2="${y}"/><text x="${PL - 8}" y="${+y + 3}" text-anchor="end">${e ? fmt(e) : '0'}</text>`;
    }
    [0, .5, 1].forEach(f => g += `<text x="${X(f, 2)}" y="${H - 12}" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}">${(t.km * f).toFixed(1)} KM</text>`);
    g += `<text x="${PL - 8}" y="${PT - 18}" text-anchor="end">M</text>`;
    $('#egrid').innerHTML = g;
  }

  function setMarker(i) {
    i = Math.max(0, Math.min(prof.length - 1, i));
    const n = prof.length, x = X(i, n), y = Y(prof[i]);
    mk.setAttribute('transform', `translate(${x},0)`);
    mk.querySelector('circle').setAttribute('cy', y);
    mkV.setAttribute('y1', PT - 10); mkV.setAttribute('y2', H - PB);
    const t = treks[cur], stepM = t.km * 1000 / (n - 1);
    const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
    const grade = Math.round((b - a) / (stepM * (Math.min(n - 1, i + 1) - Math.max(0, i - 1))) * 100) || 0;
    $('#eAlt').textContent = (i === n - 1 ? '▲ ' : '') + fmt(prof[i]) + ' M';
    $('#eKm').textContent = (t.km * i / (n - 1)).toFixed(1) + ' / ' + t.km + ' KM';
    $('#eGrade').textContent = (grade > 0 ? '+' : '') + grade + '% GRADE';
    // keep the readout fully inside the frame
    const ww = wrap.clientWidth, rw = ro.offsetWidth, px = x / W * ww;
    ro.style.left = Math.min(ww - rw / 2 - 8, Math.max(rw / 2 + 8, px)) + 'px';
  }

  function walk(ms) {   // the hiker walks the trail once after it's drawn
    cancelAnimationFrame(walkRaf);
    if (reduce) return setMarker(prof.length - 1);
    const s = performance.now();
    (function f(now) {
      const p = Math.min((now - s) / ms, 1), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setMarker(Math.round(e * (prof.length - 1)));
      if (p < 1) walkRaf = requestAnimationFrame(f);
    })(s);
  }

  function select(i, draw = true) {
    cur = i; const t = treks[i]; prof = profileOf(t); const n = prof.length;
    $$('#treks .trek').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i) });
    $('#eIdx').textContent = `TREK ${String(i + 1).padStart(2, '0')}/${String(treks.length).padStart(2, '0')}`;
    $("#eRegion").textContent = " · " + t.region.toUpperCase();
    $('#eYear').textContent = t.year || '';
    grid(t);
    const pts = prof.map((e, k) => `${X(k, n).toFixed(1)},${Y(e).toFixed(1)}`);
    line.setAttribute('d', 'M' + pts.join('L'));
    area.setAttribute('d', `M${X(0, n)},${H - PB}L${pts.join('L')}L${X(n - 1, n)},${H - PB}Z`);
    const top = prof.indexOf(Math.max(...prof));
    peak.setAttribute('transform', `translate(${X(top, n)},${Y(prof[top]) - 8})`);
    const label = peak.querySelector('text'), nearEnd = top / (n - 1) > .75, nearStart = top / (n - 1) < .25;
    label.textContent = `${t.name.toUpperCase()} · ${fmt(t.summit)} M`;
    label.setAttribute('text-anchor', nearEnd ? 'end' : nearStart ? 'start' : 'middle');
    label.setAttribute('x', nearEnd ? 6 : nearStart ? -6 : 0);
    if (!draw || reduce) { line.style.strokeDasharray = ''; return setMarker(n - 1); }
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1300, easing: 'cubic-bezier(.7,0,.2,1)' });
    area.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 500, fill: 'backwards' });
    peak.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 900, fill: 'backwards' });
    walk(1600);
  }

  $('#treks').addEventListener('click', e => { const b = e.target.closest('.trek'); if (b && +b.dataset.i !== cur) select(+b.dataset.i) });

  /* trace the trail: mouse hover, or tap/drag on touch (vertical swipes still scroll — touch-action: pan-y) */
  const trace = e => {
    cancelAnimationFrame(walkRaf);
    const r = svg.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W;
    setMarker(Math.round((sx - PL) / (W - PL - PR) * (prof.length - 1)));
    wrap.classList.add('tracing');
  };
  wrap.addEventListener('pointermove', trace);
  wrap.addEventListener('pointerdown', trace);
  wrap.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { wrap.classList.remove('tracing'); setMarker(prof.length - 1) } });

  /* draw the first trek when the section comes into view */
  select(0, false);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); select(cur) } }, { threshold: .35 }).observe(wrap);
}
