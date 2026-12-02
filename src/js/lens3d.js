/* "Five lenses" in 3D. The open card plays its own short point-cloud film:
     01 CODE    code types itself onto a laptop, compiles, ✓
     02 LENS    aperture breathes, shutter + flash, a print develops
     03 MOTION  an FPV drone races a figure-8 through two gates
     04 TRAILS  a hiker climbs the ridge and plants a flag on the summit
     05 KEYS    an arpeggio plays itself, notes float up
   One WebGL canvas moves into whichever card is open; switching cards morphs
   the points from one film into the next. Positions are computed on the CPU
   (3 000 points), so a film is just a function of time t.
   Lazy-loaded from main.js when the section comes near the viewport. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, Group, Color,
} from 'three';
import { $$, reduce } from './utils.js';
import { R, rr, seg, boxEdge, boxFace, ring, tube, build } from './pointkit.js';

export const N = 3000;
const TAU = Math.PI * 2;
const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const sm = v => { v = c01(v); return v * v * (3 - 2 * v) };
export const lerp = (a, b, t) => a + (b - a) * t;
const fade = (t, a, b, f = .3) => c01((t - a) / f) * c01((b - t) / f);   // in at a, out at b
const backOut = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

/* ---------- frame writer: each film calls put() for every point, every frame ---------- */
let P, A, C, k = 0;
export const begin = (p, a, c) => { P = p; A = a; C = c; k = 0 };
const put = (x, y, z, a = 1, c = 0) => {
  if (k >= N) return;
  const j = k * 3; P[j] = x; P[j + 1] = y; P[j + 2] = z; A[k] = a; C[k] = c; k++;
};
const putAll = (arr, a = 1, c = 0) => { for (let i = 0; i < arr.length; i += 3) put(arr[i], arr[i + 1], arr[i + 2], a, c) };
const end = () => { while (k < N) put(0, 0, 0, 0, 0) };
const rect = (n, x0, y0, x1, y1) => {                // n points on a rectangle outline (2D)
  const out = [];
  for (let i = 0; i < n; i++) {
    const e = R() * 4 | 0, u = R();
    out.push(e === 0 ? [lerp(x0, x1, u), y0] : e === 1 ? [lerp(x0, x1, u), y1] : e === 2 ? [x0, lerp(y0, y1, u)] : [x1, lerp(y0, y1, u)]);
  }
  return out;
};

/* =================================================================== 01 CODE */
export function codeFilm() {
  const tilt = -.3, hy = -.6, hz = -.72, ct = Math.cos(tilt), st = Math.sin(tilt);
  const S = (x, y) => [x, hy + ct * y, hz + st * y];          // screen space → world
  const bezel = () => { const e = R() * 4 | 0, t = rr(-1, 1); return e < 2 ? S(t * 1.25, e ? 1.6 : 0) : S(e === 2 ? -1.25 : 1.25, (t + 1) * .8) };
  const keys = () => { const c = R() * 14 | 0, r = R() * 5 | 0; return [-.98 + c * .15 + rr(-.04, .04), hy + .045, -.5 + r * .15 + rr(-.03, .03)] };
  const body = build(1000, [[2, bezel], [1.3, boxEdge(0, hy, .02, 2.5, .08, 1.5)], [1.5, keys], [.35, boxEdge(0, hy + .045, .5, .7, 0, .32)]]);

  // lines of code made of "tokens"; every point knows when it gets typed (order 0..1)
  const ind = [0, 1, 1, 2, 2, 2, 1, 1, 2, 1, 0], len = [1.25, .95, 1.5, .8, 1.15, .6, .95, 1.35, .7, 1.05, .3];
  const lines = []; let total = 0;
  ind.forEach((d, j) => {
    const x0 = -1.05 + d * .2, x1 = x0 + len[j], toks = []; let x = x0;
    while (x < x1 - .03) { const w = Math.min(rr(.08, .34), x1 - x); toks.push([x, x + w, R() < .22]); x += w + .06 }
    lines.push({ y: 1.42 - j * .118, x0, x1, toks, cum: total }); total += len[j];
  });
  const CN = 1250, cx = new Float32Array(CN), cy = new Float32Array(CN), co = new Float32Array(CN), cc = new Uint8Array(CN);
  for (let i = 0; i < CN; i++) {
    const L = lines[R() * lines.length | 0]; let x, tok;
    do { x = rr(L.x0, L.x1); tok = L.toks.find(t => x >= t[0] && x <= t[1]) } while (!tok);
    cx[i] = x; cy[i] = L.y + rr(-.018, .018); co[i] = (L.cum + x - L.x0) / total; cc[i] = tok[2] ? 1 : 0;
  }
  const barO = rect(170, -.9, .26, .9, .38), barF = [...Array(260)].map(() => [rr(-.88, .88), rr(.28, .36)]);
  const chk = [...Array(220)].map(() => {                   // ✓ as a two-stroke polyline, u = draw order
    const u = R(), a = .33;
    return u < a ? [lerp(-.3, -.08, u / a), lerp(.02, -.2, u / a), u] : [lerp(-.08, .34, (u - a) / (1 - a)), lerp(-.2, .26, (u - a) / (1 - a)), u];
  });

  return {
    T: 9.2, still: 8.3, view: [.3, -.4], name: 'BUILD',
    frame(t) {
      putAll(body, .8);
      const g = c01((9.1 - t) / .35), typed = c01(t / 5), compiling = t > 5.2, done = t > 7.6;
      const codeA = (done ? lerp(.45, .1, c01((t - 7.6) / .4)) : compiling ? .45 : 1) * g;
      for (let i = 0; i < CN; i++) {
        const vis = co[i] < typed, fresh = !compiling && typed - co[i] < .03, p = S(cx[i], cy[i]);
        put(p[0], p[1], p[2], vis ? codeA : 0, fresh || cc[i] ? 1 : 0);
      }
      // blinking cursor at the typing position
      let L = lines[lines.length - 1];
      for (const l of lines) if (typed * total < l.cum + (l.x1 - l.x0)) { L = l; break }
      const curX = Math.min(L.x0 + typed * total - L.cum, L.x1) + .04, blink = t < 5.2 && (t * 2.4) % 1 < .55 ? 1 : 0;
      for (let i = 0; i < 40; i++) { const p = S(curX + rr(-.025, .025), L.y + rr(-.04, .04)); put(p[0], p[1], p[2], blink, 1) }
      // compile: progress bar
      const ba = fade(t, 5.15, 9.0, .2) * g, pr = sm((t - 5.25) / 2.2);
      for (const [x, y] of barO) { const p = S(x, y); put(p[0], p[1], p[2], ba * .8) }
      for (const [x, y] of barF) { const p = S(x, y); put(p[0], p[1], p[2], x < -.9 + 1.8 * pr ? ba : 0, 1) }
      // ✓ pops in
      const s = done ? backOut(c01((t - 7.6) / .45)) * 1.5 : 0, drawn = c01((t - 7.6) / .35);
      for (const [x, y, u] of chk) { const p = S(x * s, .95 + y * s); put(p[0], p[1], p[2], u < drawn ? g : 0, 1) }
      end();
    },
  };
}

/* =================================================================== 02 LENS */
function lensFilm() {
  const LX = .1, LY = -.05;
  const body = build(1330, [
    [450, boxEdge(0, 0, 0, 2.3, 1.4, .9)], [260, boxFace(0, 0, 0, 2.3, 1.4, .9)], [140, boxEdge(-.1, .85, 0, .8, .32, .7)],
    [40, tube(.8, .78, 0, .13, .14, 'y')], [40, boxEdge(-.85, .5, .46, .3, .2, 0)], [220, tube(LX, LY, .78, .6, .66)],
    [90, ring(LX, LY, .45, .62, 'z', .01)], [90, ring(LX, LY, 1.1, .52, 'z', .01)],
  ]);
  const dash = [...Array(120)].map((_, i) => [(i % 24) * TAU / 24, R() * .12]);
  const irisU = [...Array(240)].map(() => R()), bladeU = [...Array(120)].map(() => R());
  const flash = [...Array(220)].map(() => { const th = R() * TAU, ph = rr(.1, 1.3); return [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph), rr(.6, 1.4)] });
  const printO = rect(200, -.475, 0, .475, 1.15);
  const printI = [...Array(260)].map(() => {                 // a tiny portrait: head + shoulders
    if (R() < .45) { const a = R() * TAU, r = .14 * Math.sqrt(R()); return [Math.cos(a) * r, .72 + Math.sin(a) * r * 1.15] }
    const a = rr(0, Math.PI), r = .3 * Math.sqrt(R()); return [Math.cos(a) * r, .3 + Math.sin(a) * r * .9];
  });
  const SHUT = 2.6;

  return {
    T: 7.3, still: 5.9, view: [.25, .5], name: 'SHUTTER',
    frame(t) {
      putAll(body, .75);
      const rot = .5 * Math.sin(t * .9);
      for (const [a0, o] of dash) put(LX + Math.cos(a0 + o + rot) * .63, LY + Math.sin(a0 + o + rot) * .63, .9, .9, 1);
      // aperture: breathes, then snaps shut for the shot
      const d = Math.abs(t - SHUT), base = .38 - .06 * Math.sin(t * 1.3);
      const r = d < .25 ? lerp(.04, base, sm(d / .25)) : base, spin = (.42 - r) * 2;
      const V = e => [LX + Math.cos(e * TAU / 6 + spin) * r, LY + Math.sin(e * TAU / 6 + spin) * r];
      irisU.forEach((u, i) => { const e = i % 6, a = V(e), b = V(e + 1); put(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 1.12, .9) });
      bladeU.forEach((u, i) => {
        const e = i % 6, a = V(e), an = e * TAU / 6 + spin + .55, b = [LX + Math.cos(an) * .5, LY + Math.sin(an) * .5];
        put(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 1.11, .5);
      });
      // flash burst
      const f = (t - SHUT - .02) / .8, fa = f > 0 && f < 1 ? 1 - f : 0;
      for (const [x, y, z, s] of flash) put(-.85 + x * f * 2.2 * s, .5 + y * f * 2.2 * s, .46 + z * f * 2.2 * s, fa, 1);
      // the print slides out of the top and develops
      const yb = lerp(-.45, .72, sm((t - 3) / 1.5)), pa = fade(t, 2.9, 7.0, .3), dev = c01((t - 4.6) / 1.3) * .9;
      for (const [x, y] of printO) { const Y = yb + y; put(.65 + x, Y, -.25, Y > .71 ? pa : 0) }
      for (const [x, y] of printI) { const Y = yb + y; put(.65 + x, Y, -.25, Y > .71 ? pa * dev : 0, 1) }
      end();
    },
  };
}

/* ================================================================= 03 MOTION */
function fpvFilm() {
  const ground = [...Array(520)].map(() => {
    const onX = R() < .5, g = (rr(-5.5, 5.5) | 0) * .4;
    return onX ? [g, -.85, rr(-1.7, 1.7)] : [rr(-2.2, 2.2), -.85, Math.max(-1.6, Math.min(1.6, g))];
  }).flat();
  const gate = gx => build(300, [[120, () => { const [x, y] = rect(1, -.5, -.5, .5, .5)[0]; return [gx + x, -.05 + y, 0] }],
    [120, () => { const [x, y] = rect(1, -.42, -.42, .42, .42)[0]; return [gx + x, -.05 + y, 0] }],
    [30, seg([gx - .5, -.55, 0], [gx - .5, -.85, 0])], [30, seg([gx + .5, -.55, 0], [gx + .5, -.85, 0])]]);
  const gates = [gate(1.6), gate(-1.6)];
  const tips = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [x * .75, 0, z * .75]);
  const drone = build(420, [
    [140, boxEdge(0, 0, 0, .55, .2, .85)], [40, boxEdge(0, 0, .5, .22, .18, .14)], [20, seg([-.06, .1, -.42], [-.2, .6, -.7])],
    ...tips.flatMap(tp => [[40, seg([tp[0] * .2, 0, tp[2] * .33], tp)], [15, tube(tp[0], .06, tp[2], .09, .12, 'y')]]),
  ]);
  const propU = [...Array(200)].map(() => rr(-.42, .42)), ringA = [...Array(120)].map(() => R() * TAU);
  const path = s => [1.6 * Math.sin(s), .15 * Math.sin(s * 3) - .05, 1.1 * Math.sin(2 * s)];
  const T = 8, SC = .32;

  return {
    T, still: 1.4, view: [.55, 0], name: 'FPV RUN',
    frame(t) {
      for (let i = 0; i < ground.length; i += 3) put(ground[i], ground[i + 1], ground[i + 2], .32);
      const s = TAU * t / T, [px, py, pz] = path(s);
      gates.forEach((g, gi) => { const near = Math.hypot(px - (gi ? -1.6 : 1.6), pz) < .7; putAll(g, near ? 1 : .7, near ? 1 : 0) });
      // heading + bank from the path's derivatives
      const dx = 1.6 * Math.cos(s), dz = 2.2 * Math.cos(2 * s), ax = -1.6 * Math.sin(s), az = -4.4 * Math.sin(2 * s);
      const yaw = Math.atan2(dx, dz), roll = Math.max(-.8, Math.min(.8, -(dx * az - dz * ax) / (dx * dx + dz * dz) * .5)), pitch = .22;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const W = (x, y, z, a, c) => {
        x *= SC; y *= SC; z *= SC;
        let x1 = x * cr - y * sr, y1 = x * sr + y * cr;                 // roll (around forward)
        const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;             // nose down
        put(px + x1 * cy + z2 * sy, py + y2, pz - x1 * sy + z2 * cy, a, c);   // yaw
      };
      for (let i = 0; i < drone.length; i += 3) W(drone[i], drone[i + 1], drone[i + 2], 1, 0);
      tips.forEach((tp, p) => {
        const th = t * 45 + p * 1.3;
        for (let i = 0; i < 50; i++) { const u = propU[p * 50 + i]; W(tp[0] + Math.cos(th) * u, .12, tp[2] + Math.sin(th) * u, .9, 1) }
        for (let i = 0; i < 30; i++) { const a = ringA[p * 30 + i]; W(tp[0] + Math.cos(a) * .42, .12, tp[2] + Math.sin(a) * .42, .22, 0) }
      });
      for (let i = 0; i < 340; i++) {                                   // light trail
        const q = path(s - (i / 340) * 1.5);
        put(q[0] + rr(-.01, .01), q[1] + rr(-.01, .01), q[2], (1 - i / 340) * .8, 1);
      }
      end();
    },
  };
}

/* ================================================================= 04 TRAILS */
function trailFilm() {
  const h = (x, z) => 1.25 * Math.exp(-((x - .35) ** 2 + (z + .1) ** 2) / .5) + .8 * Math.exp(-((x + .85) ** 2 + (z - .35) ** 2) / .38)
    + .06 * Math.sin(x * 5) * Math.cos(z * 4) - .55;
  const contour = () => {
    for (let i = 0; i < 120; i++) {
      const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4), y = h(x, z), f = ((y + .55) / .13) % 1;
      if (y > -.48 && f < .08) return [x, y, z];
    }
    const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4); return [x, h(x, z), z];
  };
  const mountain = build(1750, [[6, contour], [1, () => { const x = rr(-1.8, 1.8), z = rr(-1.4, 1.4); return [x, h(x, z), z] }]]);
  const path = u => { const x = -1.6 + u * 1.95, z = 1.1 - u * 1.2 + .15 * Math.sin(u * 9); return [x, h(x, z), z] };
  const trailU = [...Array(260)].map(() => R());

  // hiker: every point belongs to a body part, placed along it each frame
  const parts = [[40, 'head'], [30, 'torso'], [36, 'pack'], [18, 'thL'], [18, 'shL'], [18, 'thR'], [18, 'shR'],
    [12, 'uaL'], [12, 'faL'], [12, 'uaR'], [12, 'faR'], [24, 'pole']];
  const hk = parts.flatMap(([n, part]) => [...Array(n)].map(() => {
    const a = R() * TAU, b = Math.acos(rr(-1, 1));
    return { part, u: R(), sph: [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], box: boxEdge(0, .3, -.06, .1, .13, .06)() };
  }));
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const limb = (o, len, ang) => add(o, [0, -len * Math.cos(ang), len * Math.sin(ang)]);
  const flagG = [...Array(120)].map(() => [R(), R()]);
  const WALK = 7.2, summit = path(1);

  return {
    T: 10.5, still: 8.6, view: [.55, .3], name: 'SUMMIT',
    frame(t) {
      putAll(mountain, .62);
      const g = c01((10.4 - t) / .4), u = c01(t / WALK), at = t > WALK;
      for (const tu of trailU) { const q = path(tu); put(q[0], q[1] + .015, q[2], tu < u ? .95 * g + .4 * (1 - g) : .4, tu < u ? g : 0) }
      // joints in local space (x right, y up, z forward)
      const ph = u * 70, a = at ? 0 : .5 * Math.sin(ph), J = {};
      for (const sd of [-1, 1]) {
        const ang = sd * a, hip = [sd * .035, .22, 0], knee = limb(hip, .11, ang), foot = limb(knee, .11, ang * .6 - .15);
        const sh = [sd * .06, .35, .03], c = at ? Math.PI - .4 : -sd * a * .8;
        const el = add(limb(sh, .08, c), [at ? sd * .02 : 0, 0, 0]), hand = add(limb(el, .08, c + .5), [at ? sd * .03 : 0, 0, 0]);
        Object.assign(J, { [sd < 0 ? 'L' : 'R']: { hip, knee, foot, sh, el, hand } });
      }
      const q = path(u), q2 = path(Math.min(u + .01, 1)), q1 = path(Math.max(u - .01, 0));
      const yaw = Math.atan2(q2[0] - q1[0], q2[2] - q1[2]), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const W = (p, al, c = 0) => put(q[0] + p[0] * cy + p[2] * sy, q[1] + p[1], q[2] - p[0] * sy + p[2] * cy, al, c);
      const L3 = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s)];
      for (const p of hk) {
        const { L, R: Rt } = J;
        switch (p.part) {
          case 'head': W(add([0, .425, .04], p.sph.map(v => v * .04)), g); break;
          case 'torso': W(L3([0, .22, 0], [0, .37, .03], p.u), g); break;
          case 'pack': W(p.box, g * .9, 1); break;
          case 'thL': W(L3(L.hip, L.knee, p.u), g); break;
          case 'shL': W(L3(L.knee, L.foot, p.u), g); break;
          case 'thR': W(L3(Rt.hip, Rt.knee, p.u), g); break;
          case 'shR': W(L3(Rt.knee, Rt.foot, p.u), g); break;
          case 'uaL': W(L3(L.sh, L.el, p.u), g); break;
          case 'faL': W(L3(L.el, L.hand, p.u), g); break;
          case 'uaR': W(L3(Rt.sh, Rt.el, p.u), g); break;
          case 'faR': W(L3(Rt.el, Rt.hand, p.u), g); break;
          case 'pole': W(L3(Rt.hand, [.08, 0, Rt.hand[2] + .1], p.u), at ? 0 : g * .8, 1); break;
        }
      }
      // flag on the summit
      const fh = .5 * sm((t - WALK - .1) / .5), fa = c01((t - WALK - .5) / .3) * g, bx = summit[0] + .12, bz = summit[2] - .06;
      for (let i = 0; i < 30; i++) put(bx, summit[1] + (i / 30) * fh, bz, t > WALK ? g : 0);
      for (const [fu, fv] of flagG) put(bx + fu * .26, summit[1] + fh - fv * .15, bz + Math.sin(fu * 7 - t * 8) * .035 * fu, fa, 1);
      end();
    },
  };
}

/* =================================================================== 05 KEYS */
function keysFilm() {
  const WK = 15, kx = i => -1.54 + i * .22 + .11;
  const blacks = [...Array(14).keys()].filter(i => [0, 1, 3, 4, 5].includes(i % 7));
  const white = [...Array(WK * 70)].map((_, i) => {
    const key = i / 70 | 0;
    const [x, z] = i % 70 < 50 ? rect(1, -.1, -.45, .1, .45)[0] : [rr(-.09, .09), rr(-.44, .44)];
    return [key, x, z, i % 70 < 50 ? 1 : .45];
  });
  const black = blacks.flatMap((wi, bi) => [...Array(45)].map(() => [bi, ...boxEdge(kx(wi) + .11, .06, -.18, .13, .1, .55)()]));
  const frame = build(430, [[200, boxEdge(0, -.09, 0, 3.5, .12, 1.0)], [150, boxEdge(0, .16, -.62, 3.5, .32, .12)],
    [40, boxEdge(-1.71, .03, 0, .08, .2, 1.0)], [40, boxEdge(1.71, .03, 0, .08, .2, 1.0)]]);
  const arp = [0, 2, 4, 7, 9, 11, 14, 11, 9, 7, 4, 2, 3, 5, 7, 10, 12, 10, 7, 5];
  const notes = arp.map((w, j) => [w, .3 + j * .25, .22]).concat([0, 2, 4, 7].map(w => [w, 5.6, .9]));
  const glyph = [...Array(55)].map((_, i) => {
    if (i < 28) { const a = R() * TAU, r = Math.sqrt(R()), x = .07 * r * Math.cos(a), y = .05 * r * Math.sin(a); return [x * .92 + y * .39, -x * .39 + y * .92] }
    if (i < 43) return [.065, rr(.02, .3)];
    const u = R(); return [.065 + .09 * u, .3 - .12 * u - .03 * Math.sin(Math.PI * u)];
  });
  const SLOTS = 11;

  return {
    T: 8, still: 6.1, view: [.65, -.3], name: 'ARPEGGIO',
    frame(t) {
      putAll(frame, .7);
      const press = new Float32Array(WK);
      for (const [w, s, d] of notes) if (t >= s && t < s + d) press[w] = 1;
      for (const [key, x, z, a] of white) put(kx(key) + x, -press[key] * .05, z, a, press[key]);
      for (const [bi, x, y, z] of black) put(x, y, z, .9);
      // music notes rise from each key press (a small pool of glyphs, reused)
      const slot = Array(SLOTS).fill(null);
      notes.forEach(([w, s], j) => { if (t >= s && t - s < 2.6) slot[j % SLOTS] = [w, t - s, j] });
      for (let sI = 0; sI < SLOTS; sI++) {
        const n = slot[sI];
        for (const [gx, gy] of glyph) {
          if (!n) { put(0, 0, 0, 0); continue }
          const [w, age, j] = n, x = kx(w) + .1 * Math.sin(age * 2.2 + j);
          put(x + gx * 1.3, .15 + age * .5 + gy * 1.3, -.35 - age * .12, c01(age / .15) * (1 - age / 2.6), j % 3 === 0 ? 1 : 0);
        }
      }
      end();
    },
  };
}

/* ---------- shader ---------- */
export const vert = /* glsl */`
  attribute float aA, aC, aR;
  uniform float uSize, uPR, uD;
  varying float vA, vC, vDepth;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPR * (.7 + aR * .8) / -mv.z;
    vA = aA; vC = aC; vDepth = clamp((-mv.z - uD + 1.5) / 3.5, 0., 1.);
  }`;
export const frag = /* glsl */`
  uniform vec3 uCream, uAmber; uniform float uAlpha;
  varying float vA, vC, vDepth;
  void main(){
    float r = length(gl_PointCoord - .5); if (r > .5 || vA < .01) discard;
    gl_FragColor = vec4(mix(uCream, uAmber, vC), smoothstep(.5, .05, r) * vA * (.95 - .55 * vDepth) * uAlpha);
  }`;

export function initLens3D() {
  const disc = document.querySelector('.disc'), cards = $$('.dc');
  if (!disc || !cards.length) return;

  const wrap = document.createElement('div');
  wrap.className = 'l3d'; wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = '<canvas></canvas><span class="vt mono"></span><span class="vbar"><i></i></span>';
  const canvas = wrap.querySelector('canvas'), vt = wrap.querySelector('.vt'), vbar = wrap.querySelector('.vbar i');
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' }) }
  catch { return }                                             // no WebGL: the cards keep their 2D art

  const films = [codeFilm(), lensFilm(), fpvFilm(), trailFilm(), keysFilm()];
  const scene = new Scene(), cam = new PerspectiveCamera(35, 1, .1, 60), group = new Group();
  scene.add(group);

  const geo = new BufferGeometry(), rnd = new Float32Array(N), noise = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { rnd[i] = R(); noise[i * 3] = rr(-1, 1); noise[i * 3 + 1] = rr(-1, 1); noise[i * 3 + 2] = rr(-1, 1) }
  const pos = new Float32Array(N * 3), al = new Float32Array(N), co = new Float32Array(N);
  for (let i = 0; i < N * 3; i++) pos[i] = rr(-3, 3);             // first card assembles out of a loose cloud
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aA', new BufferAttribute(al, 1));
  geo.setAttribute('aC', new BufferAttribute(co, 1));
  geo.setAttribute('aR', new BufferAttribute(rnd, 1));
  const css = getComputedStyle(document.documentElement);
  const col = (v, f) => new Color((css.getPropertyValue(v) || f).trim());
  const mat = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: {
      uSize: { value: 36 }, uPR: { value: 1 }, uD: { value: 10 }, uAlpha: { value: .9 },
      uCream: { value: col('--paper', '#ece6da') }, uAmber: { value: col('--amber', '#ffb547') },
    },
  });
  const points = new Points(geo, mat); points.frustumCulled = false;
  group.add(points);

  // live frame (what the film wants) and snapshot (what was on screen when we switched)
  const L = new Float32Array(N * 3), LA = new Float32Array(N), LC = new Float32Array(N);
  const S = pos.slice(), SA = new Float32Array(N), SC = new Float32Array(N);

  /* sizing: subject sits right of the copy on desktop, above it on phones */
  function size() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    const pr = Math.min(devicePixelRatio || 1, 1.75), narrow = innerWidth <= 820, asp = w / h;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); mat.uniforms.uPR.value = pr;
    const d = narrow ? Math.max(8.4, 6.6 / asp) : Math.max(7.4, 8.6 / asp), fx = narrow ? .5 : .6, fy = narrow ? .37 : .7;
    cam.aspect = asp; cam.position.z = d; mat.uniforms.uD.value = d;
    cam.setViewOffset(w, h, -(fx - .5) * w, (.5 - fy) * h, w, h); cam.updateProjectionMatrix();
    if (reduce) draw(performance.now());
  }
  new ResizeObserver(size).observe(wrap);

  let cur = -1, start = 0, visible = false, raf = 0, rx = .4, ry = 0, mx = 0, my = 0, lastSec = -1;
  function show(i) {
    if (i === cur || i < 0) return;
    // each film assembles out of fresh, invisible dust, so the previous card's
    // shape never flashes up inside the new card
    for (let j = 0; j < N * 3; j++) S[j] = rr(-3, 3);
    SA.fill(0); SC.fill(0);
    cur = i; start = performance.now(); lastSec = -1;
    [rx, ry] = films[i].view;                                  // start at the new film's own angle
    const card = cards[i]; card.insertBefore(wrap, card.querySelector('.art')?.nextSibling || card.firstChild);
    size(); kick();
  }

  function draw(now) {
    const f = films[cur], el = (now - start) / 1000, t = reduce ? f.still : el % f.T;
    begin(L, LA, LC); f.frame(t);
    const m = reduce ? 1 : el / 1.1;
    if (m < 1) {
      for (let i = 0; i < N; i++) {
        const p = sm((m - rnd[i] * .35) / .65), s = Math.sin(p * Math.PI) * .55, j = i * 3;
        pos[j] = lerp(S[j], L[j], p) + noise[j] * s; pos[j + 1] = lerp(S[j + 1], L[j + 1], p) + noise[j + 1] * s; pos[j + 2] = lerp(S[j + 2], L[j + 2], p) + noise[j + 2] * s;
        al[i] = lerp(SA[i], LA[i], p); co[i] = lerp(SC[i], LC[i], p);
      }
    } else { pos.set(L); al.set(LA); co.set(LC) }
    geo.attributes.position.needsUpdate = geo.attributes.aA.needsUpdate = geo.attributes.aC.needsUpdate = true;
    // camera: per-film angle, a slow sway, a little mouse parallax
    const [vx, vy] = f.view, sway = reduce ? 0 : .14 * Math.sin(now / 4000);
    rx += (vx + my - rx) * .06; ry += (vy + sway + mx - ry) * .06;
    if (reduce) { rx = vx; ry = vy }
    group.rotation.set(rx, ry, 0);
    renderer.render(scene, cam);
    // video-player chrome
    const sec = reduce ? -2 : t | 0;
    if (sec !== lastSec) {
      lastSec = sec;
      vt.textContent = reduce ? `◼ STILL · ${f.name}` : `▶ ${f.name}  00:${String(sec).padStart(2, '0')} / 00:${String(Math.ceil(f.T)).padStart(2, '0')}`;
    }
    vbar.style.transform = `scaleX(${reduce ? 1 : t / f.T})`;
  }
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden || cur < 0) return;
    draw(now);
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop) };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick() }).observe(disc);
  document.addEventListener('visibilitychange', kick);
  disc.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = disc.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - .5) * .3; my = ((e.clientY - r.top) / r.height - .5) * .18;
  });
  disc.addEventListener('pointerleave', () => { mx = my = 0 });

  // follow the accordion (initLenses toggles .open on hover / tap)
  const sync = () => show(cards.findIndex(c => c.classList.contains('open')));
  cards.forEach(c => new MutationObserver(sync).observe(c, { attributes: true, attributeFilter: ['class'] }));
  sync();
}
