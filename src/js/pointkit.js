/* Point-cloud sampling helpers shared by the hero (scene3d.js) and the lens cards (lens3d.js) */
/* every helper returns a function that yields one random point */
export const R = Math.random, rr = (a, b) => a + R() * (b - a);
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const seg = (a, b) => () => lerp3(a, b, R());
export function boxEdge(cx, cy, cz, w, h, d) {           // a point on one of the 12 edges
  return () => {
    const s = [R() < .5 ? -1 : 1, R() < .5 ? -1 : 1], t = rr(-1, 1), k = R() * 3 | 0;
    const v = k === 0 ? [t, s[0], s[1]] : k === 1 ? [s[0], t, s[1]] : [s[0], s[1], t];
    return [cx + v[0] * w / 2, cy + v[1] * h / 2, cz + v[2] * d / 2];
  };
}
export function boxFace(cx, cy, cz, w, h, d) {           // a point on the surface, area-weighted
  const a = [h * d, w * d, w * h], sum = a[0] + a[1] + a[2];
  return () => {
    const u = rr(-.5, .5), v = rr(-.5, .5), s = R() < .5 ? -.5 : .5, p = R() * sum;
    const q = p < a[0] ? [s, u, v] : p < a[0] + a[1] ? [u, s, v] : [u, v, s];
    return [cx + q[0] * w, cy + q[1] * h, cz + q[2] * d];
  };
}
export function ring(cx, cy, cz, r, axis = 'z', jitter = 0) {
  return () => {
    const t = R() * Math.PI * 2, rad = r + rr(-jitter, jitter), c = Math.cos(t) * rad, s = Math.sin(t) * rad;
    return axis === 'z' ? [cx + c, cy + s, cz] : axis === 'y' ? [cx + c, cy, cz + s] : [cx, cy + c, cz + s];
  };
}
export function tube(cx, cy, cz, r, len, axis = 'z') {    // cylinder wall
  return () => {
    const t = R() * Math.PI * 2, l = rr(-len / 2, len / 2), c = Math.cos(t) * r, s = Math.sin(t) * r;
    return axis === 'z' ? [cx + c, cy + s, cz + l] : [cx + c, cy + l, cz + s];
  };
}
/* weighted mix of parts → Float32Array of n points */
export function build(n, parts) {
  const total = parts.reduce((s, p) => s + p[0], 0), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = R() * total, j = 0;
    while (x > parts[j][0]) x -= parts[j++][0];
    out.set(parts[j][1](), i * 3);
  }
  return out;
}

