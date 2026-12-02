/* GitHub contribution heatmap — live, with demo fallback */
import { $ } from './utils.js';

export async function initHeatmap(user) {
  const grid = $('#ghGrid'), tip = $('#ghTip'), status = $('#ghStatus');
  const demo = !user || user === 'your-github-username';
  if (!demo) { $('#ghLink').href = `https://github.com/${user}`; $('#ghLink').textContent = `@${user} ↗`; }
  let days;
  try {
    if (demo) throw 'demo';
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`);
    if (!r.ok) throw r.status;
    days = (await r.json()).contributions;
    status.textContent = `Live from GitHub · updated ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`;
  } catch (e) {
    // demo data so the design is visible until a username is set
    days = []; const end = new Date();
    for (let i = 364; i >= 0; i--) {
      const d = new Date(end); d.setDate(d.getDate() - i);
      const wk = d.getDay() % 6 ? 1 : .35, c = Math.random() < .25 * wk ? 0 : Math.floor(Math.pow(Math.random(), 2) * 14 * wk);
      days.push({ date: d.toISOString().slice(0, 10), count: c, level: c === 0 ? 0 : c < 3 ? 1 : c < 6 ? 2 : c < 10 ? 3 : 4 });
    }
    status.innerHTML = demo
      ? '<span class="gh-note">Demo data — set githubUser in src/data/content.js</span>'
      : '<span class="gh-note">Couldn\'t reach GitHub — showing sample</span>';
  }
  // pad so first column starts on Sunday
  const first = new Date(days[0].date + 'T00:00:00').getDay();
  grid.innerHTML = '<i style="visibility:hidden"></i>'.repeat(first) +
    days.map(d => `<i data-l="${d.level}" data-c="${d.count}" data-d="${d.date}"></i>`).join('');
  // months row
  const months = $('#ghMonths'); let lastM = -1, html = '';
  const monthAt = col => new Date(days[Math.min(days.length - 1, Math.max(0, col * 7 - first))].date + 'T00:00:00').getMonth();
  for (let col = 0; col * 7 - first < days.length; col++) {
    const m = monthAt(col);
    // label a month only if it spans ≥3 columns, so a sliver at the edge doesn't collide with the next label ("NovDec")
    const show = m !== lastM && col * 7 - first + 7 <= days.length && monthAt(col + 2) === m;
    html += `<span>${show ? new Date(2000, m, 1).toLocaleString('en', { month: 'short' }) : ''}</span>`;
    lastM = m;
  }
  months.innerHTML = html;
  // stats
  const total = days.reduce((s, d) => s + d.count, 0); let best = days[0], run = 0, longest = 0;
  days.forEach(d => { if (d.count > best.count) best = d; run = d.count ? run + 1 : 0; longest = Math.max(longest, run) });
  // develop-in animation: cells light diagonally, like an image developing
  const cells = [...grid.children];
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    cells.forEach((c, i) => c.style.transitionDelay = (Math.floor(i / 7) * 14 + (i % 7) * 30) + 'ms');
    grid.classList.add('lit');
    const count = (el, n, suf = '') => { const s = performance.now(); (function f(t) { const p = Math.min((t - s) / 1400, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN') + suf; if (p < 1) requestAnimationFrame(f) })(s) };
    count($('#ghTotal'), total); count($('#ghStreak'), longest, 'd'); count($('#ghBest'), best.count);
  }, { threshold: .3 }).observe(grid);
  // tooltip
  grid.addEventListener('mousemove', e => {
    const c = e.target.closest('i[data-d]');
    if (!c) { tip.style.opacity = 0; return }
    const n = +c.dataset.c, dt = new Date(c.dataset.d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    tip.textContent = `${n || 'No'} contribution${n === 1 ? '' : 's'} · ${dt}`; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.style.opacity = 1;
  });
  grid.addEventListener('mouseleave', () => tip.style.opacity = 0);
}
