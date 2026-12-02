/* Reveal-on-scroll (.rv) + "Four lenses" accordion */
import { $$ } from './utils.js';

export function initReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
}

export function initLenses() {
  const cards = $$('.dc');
  const open = d => { cards.forEach(x => x.classList.remove('open')); d.classList.add('open') };
  cards.forEach(d => {
    d.addEventListener('mouseenter', () => open(d));
    d.addEventListener('click', () => open(d));   // touch
  });
}
