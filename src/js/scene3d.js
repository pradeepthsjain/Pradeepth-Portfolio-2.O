/* Hero 3D: a point-cloud "subject" in the viewfinder that morphs between the
   five lenses — laptop → camera → drone → ridge → piano. Everything is
   procedural (no model files). Loaded lazily from main.js, so three.js never
   blocks the first paint, and the page works the same if WebGL is missing.
   Click / tap the hero to switch subject, drag to spin. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, Group, Color,
} from 'three';
import { $, reduce } from './utils.js';
import { R, rr, seg, boxEdge, boxFace, ring, tube, build } from './pointkit.js';

const SUBJECTS = [
  ['LAPTOP', 'CODE'], ['CAMERA', 'LENS'], ['DRONE', 'MOTION'], ['RIDGE', 'TRAILS'], ['PIANO', 'KEYS'],
];

/* ---------- the five subjects (roughly fit a 3.6-unit sphere) ---------- */
function laptop(n) {
  const tilt = -.32, hy = -.55, hz = -.75;          // screen hinges at the back of the base
  const onScreen = (x, y) => [x, hy + Math.cos(tilt) * y, hz + Math.sin(tilt) * y];
  const code = () => {                                 // indented "lines of code" on the display
    const row = R() * 11 | 0, indent = [0, 1, 1, 2, 2, 1, 0, 1, 2, 1, 0][row] * .22;
    const len = [1.1, .8, 1.3, .6, 1.0, .9, .5, 1.2, .7, 1.0, .4][row];
    return onScreen(-.95 + indent + R() * len, 1.38 - row * .115);
  };
  const bezel = () => {
    const k = R() * 4 | 0, t = rr(-1, 1);
    return k < 2 ? onScreen(t * 1.2, k ? 1.55 : 0) : onScreen(k === 2 ? -1.2 : 1.2, (t + 1) * .775);
  };
  const keys = () => { const c = R() * 14 | 0, r = R() * 5 | 0; return [-.98 + c * .15 + rr(-.04, .04), hy + .045, -.55 + r * .15 + rr(-.03, .03)] };
  return build(n, [
    [3.2, code], [1.6, bezel], [1.2, boxEdge(0, hy, 0, 2.4, .08, 1.5)], [1.4, keys],
    [.6, boxEdge(0, hy + .045, .48, .7, 0, .34)],     // trackpad
  ]);
}
function camera(n) {
  return build(n, [
    [2.2, boxEdge(0, 0, 0, 2.3, 1.4, .9)], [1.2, boxFace(0, 0, 0, 2.3, 1.4, .9)],
    [1.0, boxEdge(-.1, .85, 0, .8, .32, .7)],          // viewfinder hump
    [1.2, ring(.1, -.05, .45, .62, 'z', .01)], [1.0, ring(.1, -.05, .8, .58, 'z', .01)],
    [.9, ring(.1, -.05, 1.1, .52, 'z', .01)], [1.4, tube(.1, -.05, .78, .6, .66)],
    [.7, ring(.1, -.05, 1.12, .3, 'z', .02)], [.5, ring(.1, -.05, 1.12, .14, 'z', .02)],
    [.4, tube(.8, .78, 0, .13, .14, 'y')],              // shutter button
    [.3, boxEdge(-.85, .5, .46, .3, .2, 0)],            // flash window
  ]);
}
function drone(n) {
  const arms = [[1, 1], [1, -1], [-1, 1], [-1, -1]], parts = [
    [1.6, boxEdge(0, 0, 0, .55, .2, .85)], [.8, boxFace(0, 0, 0, .55, .2, .85)],
    [.4, boxEdge(0, -.02, .5, .22, .18, .14)],          // FPV cam
  ];
  arms.forEach(([x, z]) => {
    const tip = [x * 1.05, 0, z * 1.05];
    parts.push([.9, seg([x * .18, 0, z * .3], tip)]);
    parts.push([.4, tube(tip[0], .07, tip[2], .1, .14, 'y')]);
    parts.push([1.0, ring(tip[0], .17, tip[2], .55, 'y', .015)]);
    parts.push([.6, ring(tip[0], .17, tip[2], .52, 'y', .06)]);   // blur of the spinning prop
  });
  parts.push([.6, seg([-.06, .1, -.42], [-.25, .75, -.7])]);     // antenna
  return build(n, parts);
}
function ridge(n) {
  const h = (x, z) => {                                    // two peaks + a saddle, like a ghat ridge
    const a = 1.25 * Math.exp(-((x - .35) ** 2 + (z + .1) ** 2) / .5);
    const b = .8 * Math.exp(-((x + .85) ** 2 + (z - .35) ** 2) / .38);
    return a + b + .06 * Math.sin(x * 5) * Math.cos(z * 4) - .55;
  };
  const contour = () => {                                  // topo lines: snap random points to height bands
    for (let k = 0; k < 120; k++) {
      const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4), y = h(x, z), f = ((y + .55) / .13) % 1;
      if (y > -.48 && f < .08) return [x, y, z];      // skip the flat valley floor
    }
    const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4); return [x, h(x, z), z];
  };
  const surface = () => { const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4); return [x, h(x, z), z] };
  const trail = () => {                                    // the path up to the summit
    const t = R(), x = -1.6 + t * 1.95, z = 1.1 - t * 1.2 + .15 * Math.sin(t * 9);
    return [x, h(x, z) + .02, z];
  };
  return build(n, [[5, contour], [.9, surface], [.9, trail]]);
}
function piano(n) {
  const keyY = -.1, white = () => {
    const i = R() * 22 | 0, x = -1.65 + i * .15 + .075;
    return R() < .6 ? [x + rr(-.06, .06), keyY, rr(.35, .95)] : [x - .075, keyY, rr(.35, .95)];
  };
  const black = () => {
    let i; do { i = R() * 21 | 0 } while (i % 7 === 2 || i % 7 === 6);   // no black key after E or B
    const x = -1.65 + (i + 1) * .15;
    return [x + rr(-.04, .04), keyY + .08, rr(.35, .7)];
  };
  return build(n, [
    [3, white], [1.4, black], [2.2, boxEdge(0, .55, -.25, 3.5, 1.9, .55)],   // upright body
    [.8, boxEdge(0, keyY - .05, .55, 3.5, .1, .9)],                          // key bed
    [.7, boxEdge(0, 1.05, .05, 1.2, .5, .02)],                               // music stand
    [.5, seg([-1.6, keyY - .1, .9], [-1.6, -1.2, .9])], [.5, seg([1.6, keyY - .1, .9], [1.6, -1.2, .9])],
    [.4, boxEdge(.1, -1.15, .3, .5, .06, .2)],                               // pedals
  ]);
}
const SHAPES = [laptop, camera, drone, ridge, piano];

/* ---------- shader: per-point staggered morph with a little turbulence ---------- */
const vert = /* glsl */`
  attribute vec3 aTo; attribute float aR;
  uniform float uP, uTime, uSize, uPR;
  varying float vR, vDepth;
  void main(){
    float p = clamp((uP - aR * .35) / .65, 0., 1.); p = p * p * (3. - 2. * p);
    vec3 pos = mix(position, aTo, p);
    float s = sin(p * 3.14159);
    pos += s * .45 * vec3(sin(aR * 91. + uTime), cos(aR * 57. + uTime * 1.3), sin(aR * 33. - uTime));
    pos += .012 * vec3(sin(uTime * 1.4 + aR * 40.), cos(uTime * 1.1 + aR * 30.), sin(uTime + aR * 20.));
    vec4 mv = modelViewMatrix * vec4(pos, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * (.7 + aR * .8) / -mv.z;
    vR = aR; vDepth = clamp((-mv.z - 4.) / 3., 0., 1.);
  }`;
const frag = /* glsl */`
  uniform vec3 uCream, uAmber; uniform float uAlpha;
  varying float vR, vDepth;
  void main(){
    float r = length(gl_PointCoord - .5); if (r > .5) discard;
    float a = smoothstep(.5, .05, r) * (.9 - .6 * vDepth) * uAlpha;
    gl_FragColor = vec4(mix(uCream, uAmber, step(.88, vR)), a);
  }`;

export function initHero3D() {
  const hero = $('.hero'), label = $('#subj');
  const canvas = document.createElement('canvas');
  canvas.id = 'hero3d'; canvas.setAttribute('aria-hidden', 'true');

  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' }) }
  catch { return }                                    // no WebGL: the hero simply stays 2D
  hero.prepend(canvas);

  const small = matchMedia('(max-width:700px)').matches;
  const N = small ? 3600 : 7000;
  const scene = new Scene(), cam = new PerspectiveCamera(35, 1, .1, 50), group = new Group();
  scene.add(group);

  const shapes = SHAPES.map(f => f(N));               // pre-built once (a few ms)
  const geo = new BufferGeometry(), rand = new Float32Array(N);
  for (let i = 0; i < N; i++) rand[i] = R();
  geo.setAttribute('position', new BufferAttribute(shapes[0].slice(), 3));
  geo.setAttribute('aTo', new BufferAttribute(shapes[0].slice(), 3));
  geo.setAttribute('aR', new BufferAttribute(rand, 1));
  const css = getComputedStyle(document.documentElement);
  const col = (v, f) => new Color((css.getPropertyValue(v) || f).trim());
  const mat = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: {
      uP: { value: 0 }, uTime: { value: 0 }, uSize: { value: small ? 34 : 40 }, uPR: { value: 1 }, uAlpha: { value: 0 },
      uCream: { value: col('--paper', '#ece6da') }, uAmber: { value: col('--amber', '#ffb547') },
    },
  });
  group.add(new Points(geo, mat));

  /* sizing: keep the subject inside the viewfinder on any aspect ratio */
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight, pr = Math.min(devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    mat.uniforms.uPR.value = pr;
    cam.aspect = w / h; cam.position.z = w / h < .8 ? 12 : 7.4; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  /* morphing */
  let cur = 0, morphing = false, mStart = 0;
  const DUR = 1700;
  const setLabel = i => { if (label) label.textContent = `◇ ${String(i + 1).padStart(2, '0')}/05 · ${SUBJECTS[i][0]}` };
  setLabel(0);
  function next() {
    if (morphing) return;
    cur = (cur + 1) % SHAPES.length; setLabel(cur);
    geo.attributes.aTo.array.set(shapes[cur]); geo.attributes.aTo.needsUpdate = true;
    if (reduce) { finish(); return }
    morphing = true; mStart = performance.now();
  }
  function finish() {
    geo.attributes.position.array.set(shapes[cur]); geo.attributes.position.needsUpdate = true;
    mat.uniforms.uP.value = 0; morphing = false;
  }

  /* interaction: mouse parallax, drag to spin, click/tap to switch */
  let tx = 0, ty = 0, spin = 0, drag = null, moved = 0, lastSwitch = performance.now();
  hero.style.touchAction = 'pan-y';
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientY - r.top) / r.height - .5) * .35; ty = ((e.clientX - r.left) / r.width - .5) * .6;
    if (drag !== null) { const dx = e.clientX - drag; drag = e.clientX; spin += dx * .008; moved += Math.abs(dx) }
  });
  hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) { drag = e.clientX; moved = 0 } });
  addEventListener('pointerup', () => { drag = null });
  hero.addEventListener('click', e => {
    if (e.target.closest('a,button') || moved > 6) return;
    next(); lastSwitch = performance.now();
  });

  /* only render while the hero is on screen and the tab is visible */
  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop) }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(loop) });

  let rx = 0, ry = 0, auto = 0, last = performance.now(), born = last;
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(now - last, 50) / 1000; last = now;
    if (!reduce) {
      auto += dt * .18; mat.uniforms.uTime.value = now / 1000;
      if (now - lastSwitch > 6500 && drag === null) { next(); lastSwitch = now }   // auto-advance
    }
    if (morphing) { const p = (now - mStart) / DUR; mat.uniforms.uP.value = Math.min(p, 1); if (p >= 1) finish() }
    rx += (tx - rx) * .05; ry += (ty + spin + auto - ry) * .05;
    group.rotation.set(.32 + rx, -.5 + ry, 0);
    mat.uniforms.uAlpha.value = Math.min((now - born) / 1400, 1) * (small ? .6 : .55);   // fade in
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}
