/* Code section: typing terminal intro, project cards (rendered from content), 3D tilt + glow */
import { $, $$ } from './utils.js';

const delay = i => ['', ' d1', ' d2'][i % 3];

export function renderProjects(list) {
  $('#projects').innerHTML = list.map((p, i) => `
    <article class="pj rv${delay(i)}">
      <div class="row mono"><span>${p.code}</span><span class="status${p.wip ? ' wip' : ''}"><b></b>${p.status}</span></div>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div>
    </article>`).join('');
}

export function initTyping(lines) {
  const pre = $('#termtxt');
  const caret = Object.assign(document.createElement('span'), { className: 'caret' });
  let typed = false;
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting && !typed) { typed = true; o.disconnect(); type() }
  }, { threshold: .4 }).observe(pre);
  async function type() {
    pre.innerHTML = '';
    for (const [cls, txt] of lines) {
      const sp = document.createElement('span'); if (cls) sp.className = cls; pre.appendChild(sp);
      for (const ch of txt) { sp.textContent += ch; pre.appendChild(caret); await new Promise(r => setTimeout(r, cls === 'p' || cls === '' ? 28 : 8)); }
    }
  }
}

export function initTilt() {
  $$('.pj').forEach(c => {
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg)`;
    });
    c.addEventListener('mouseleave', () => c.style.transform = '');
  });
}
