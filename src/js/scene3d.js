/* Hero 3D: the same point-cloud "film" as the 01 / CODE lens card, on a bigger
   screen. Code types itself onto the laptop, compiles, ✓, loops. The points
   assemble out of a loose cloud on load. Drag to spin; the mouse tilts it.
   Loaded lazily from main.js (three.js never blocks first paint); without
   WebGL the hero simply stays 2D. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, Group, Color,
} from 'three';
import { $, reduce } from './utils.js';
import { R, rr } from './pointkit.js';
import { N, begin, codeFilm, vert, frag, sm, lerp } from './lens3d.js';

export function initHero3D() {
  const hero = $('.hero'), label = $('#subj');
  const canvas = document.createElement('canvas');
  canvas.id = 'hero3d'; canvas.setAttribute('aria-hidden', 'true');

  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' }) }
  catch { return }
  hero.prepend(canvas);

  const small = matchMedia('(max-width:700px)').matches;
  const film = codeFilm();
  const scene = new Scene(), cam = new PerspectiveCamera(35, 1, .1, 60), group = new Group();
  scene.add(group);

  const pos = new Float32Array(N * 3), al = new Float32Array(N), co = new Float32Array(N), rnd = new Float32Array(N), noise = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) rnd[i] = R();
  for (let i = 0; i < N * 3; i++) { pos[i] = rr(-4, 4); noise[i] = rr(-1, 1) }
  const S = pos.slice(), L = new Float32Array(N * 3), LA = new Float32Array(N), LC = new Float32Array(N);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aA', new BufferAttribute(al, 1));
  geo.setAttribute('aC', new BufferAttribute(co, 1));
  geo.setAttribute('aR', new BufferAttribute(rnd, 1));
  const css = getComputedStyle(document.documentElement);
  const col = (v, f) => new Color((css.getPropertyValue(v) || f).trim());
  const mat = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: {
      uSize: { value: small ? 34 : 40 }, uPR: { value: 1 }, uD: { value: 7.4 }, uAlpha: { value: 0 },
      uCream: { value: col('--paper', '#ece6da') }, uAmber: { value: col('--amber', '#ffb547') },
    },
  });
  const points = new Points(geo, mat); points.frustumCulled = false;
  group.add(points);
  group.position.y = -.25;                     // the laptop's visual centre sits a little above its origin

  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight, pr = Math.min(devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    mat.uniforms.uPR.value = pr;
    const d = w / h < .8 ? 11.5 : 7.4;
    cam.aspect = w / h; cam.position.z = d; mat.uniforms.uD.value = d; cam.updateProjectionMatrix();
    if (reduce) draw(performance.now());
  }
  addEventListener('resize', resize);

  /* interaction: mouse parallax + drag to spin (touch drags don't block vertical scrolling) */
  let tx = 0, ty = 0, spin = 0, drag = null;
  hero.style.touchAction = 'pan-y';
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientY - r.top) / r.height - .5) * .3; ty = ((e.clientX - r.left) / r.width - .5) * .6;
    if (drag !== null) { spin += (e.clientX - drag) * .008; drag = e.clientX }
  });
  hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) drag = e.clientX });
  addEventListener('pointerup', () => { drag = null });

  let rx = .3, ry = -.4, lastSec = -1;
  const born = performance.now();
  function draw(now) {
    const el = (now - born) / 1000, t = reduce ? film.still : el % film.T;
    begin(L, LA, LC); film.frame(t);
    const m = reduce ? 1 : el / 1.8;                                  // assemble out of the cloud on load
    if (m < 1) {
      for (let i = 0; i < N; i++) {
        const p = sm((m - rnd[i] * .35) / .65), s = Math.sin(p * Math.PI) * .6, j = i * 3;
        pos[j] = lerp(S[j], L[j], p) + noise[j] * s; pos[j + 1] = lerp(S[j + 1], L[j + 1], p) + noise[j + 1] * s; pos[j + 2] = lerp(S[j + 2], L[j + 2], p) + noise[j + 2] * s;
        al[i] = LA[i] * p; co[i] = LC[i];
      }
    } else { pos.set(L); al.set(LA); co.set(LC) }
    geo.attributes.position.needsUpdate = geo.attributes.aA.needsUpdate = geo.attributes.aC.needsUpdate = true;
    const [vx, vy] = film.view, sway = reduce ? 0 : .22 * Math.sin(now / 4500);
    rx += (vx + tx - rx) * .05; ry += (vy + sway + ty + spin - ry) * .05;
    if (reduce) { rx = vx; ry = vy }
    group.rotation.set(rx, ry, 0);
    mat.uniforms.uAlpha.value = (reduce ? 1 : Math.min(el / 1.2, 1)) * (small ? .6 : .55);
    renderer.render(scene, cam);
    const sec = reduce ? -2 : t | 0;
    if (label && sec !== lastSec) {
      lastSec = sec;
      label.textContent = reduce ? `◼ STILL · ${film.name}` : `▶ ${film.name} 00:${String(sec).padStart(2, '0')} / 00:${String(Math.ceil(film.T)).padStart(2, '0')}`;
    }
  }

  /* only render while the hero is on screen and the tab is visible */
  let visible = true, raf = 0;
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    draw(now);
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop) };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick() }).observe(hero);
  document.addEventListener('visibilitychange', kick);
  resize(); kick();
}
