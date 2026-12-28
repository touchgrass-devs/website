import * as THREE from 'three';
import { box, cyl } from './kit';

// Small helpers shared by the drawn objects.
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => x * x * (3 - 2 * x);
// Item i of a staggered move: p runs 0 to 1 for the whole set, each item takes `len` of it.
export const step = (p, i, n, len = 0.5) => smooth(clamp((p - (i / Math.max(1, n - 1)) * (1 - len)) / len));
export const X90 = [Math.PI / 2, 0, 0]; // lays a cylinder along z
export const Z90 = [0, 0, Math.PI / 2]; // lays a cylinder along x

export const rectHole = (x, y, w, h) => {
  const p = new THREE.Path();
  p.moveTo(x - w / 2, y);
  p.lineTo(x + w / 2, y);
  p.lineTo(x + w / 2, y + h);
  p.lineTo(x - w / 2, y + h);
  p.closePath();
  return p;
};
export const plate = (pts, t, holes = []) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  s.holes = holes;
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, -t / 2);
};
export const halfDisc = (r, t) => new THREE.CylinderGeometry(r, r, t, 48, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);

export const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Clean blades that bend over towards the tip.
export const tuft = (add, g, rnd, n = 9, size = 1, clip = 'none') => {
  for (let b = 0; b < n; b += 1) {
    const h = (0.6 + rnd() * 0.75) * size;
    const w = 0.042;
    const tip = (rnd() - 0.5) * 0.55 * h;
    add(g, plate([[-w, 0], [w, 0], [w * 0.9 + tip * 0.12, h * 0.4], [w * 0.55 + tip * 0.45, h * 0.75], [tip, h], [-w * 0.55 + tip * 0.45, h * 0.75], [-w * 0.9 + tip * 0.12, h * 0.4]], 0.02), [(rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.45], { clip, rot: [0, rnd() * 0.9 - 0.1, 0], mode: 3, wash: 'copper', amt: 0.65 + rnd() * 0.35, w: 0.9, over: 0 });
  }
};
// A bar between two points, square or round.
const UP = new THREE.Vector3(0, 1, 0);
export const rod = (a, b, w = 0.08, round = false) => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const d = q.clone().sub(p);
  const len = d.length();
  const g = round ? cyl(w, len) : box(w, len, w);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  return [g, p.add(q).multiplyScalar(0.5).toArray()];
};
