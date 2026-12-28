import * as THREE from 'three';
import { arcPts, box, cyl, tube } from './kit';
import { X90, clamp, lerp, plate, rod, smooth } from './shapes';

/* The FAQ: six small objects on a turntable. The one that answers the open question comes to the front. */
export function turntable({ add, group, lines, profile }) {
  const root = group();
  const [R, N] = [2.05, 6];
  add(root, cyl(3.5, 0.2), [0, 0.1, 0], { mode: 1, r: 3.5, sil: [3.5, 3.5, 0.2], wash: 'stone', amt: 0.7, w: 1.4 });
  const table = group(root);
  add(table, cyl(3.3, 0.16), [0, 0.29, 0], { mode: 1, r: 3.3, sil: [3.3, 3.3, 0.16], wash: 'wood', amt: 0.6, w: 1.5 });
  const ticks = [];
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    const q = i % 12 ? 3.12 : 2.98;
    ticks.push(Math.sin(a) * 3.22, 0.375, Math.cos(a) * 3.22, Math.sin(a) * q, 0.375, Math.cos(a) * q);
  }
  lines(table, ticks, 1);
  add(table, cyl(0.5, 0.5, 0.36), [0, 0.6, 0], { mode: 1, r: 0.45, sil: [0.5, 0.36, 0.5], wash: 'brick', amt: 0.85 });
  add(table, new THREE.SphereGeometry(0.2, 28, 18), [0, 0.98, 0], { mode: 2, r: 0.2, ball: 0.2, wash: 'wood', amt: 0.9 });

  const O = { w: 1.2 };
  const drum = (g, r, h, at, o = {}) => add(g, cyl(r, h, o.r2 ?? r), at, { ...O, mode: 1, r, sil: [r, o.r2 ?? r, h], over: 0, ...o });
  const things = [];
  const thing = (build) => {
    const i = things.length;
    const a = (i / N) * Math.PI * 2;
    const spot = group(table);
    spot.position.set(Math.sin(a) * R, 0.37, Math.cos(a) * R);
    const g = group(spot);
    drum(g, 0.56, 0.12, [0, 0.06, 0], { wash: 'stone', amt: 0.8 });
    const inner = group(g);
    inner.position.y = 0.12;
    things.push({ g, move: build(inner) });
  };

  // 0 Cost: coins, stacked by milestone
  thing((g) => {
    const stacks = [[-0.3, 0.12, 3], [0.06, -0.16, 5], [0.34, 0.16, 7]].map(([x, z, n]) => {
      const s = group(g);
      s.position.set(x, 0, z);
      for (let i = 0; i < n; i += 1) drum(s, 0.19, 0.095, [(i % 3) * 0.012, 0.05 + i * 0.105, 0], { wash: 'wood', amt: 0.95, w: 1 });
      return s;
    });
    return (f) => stacks.forEach((s, i) => { s.scale.y = lerp(0.35, 1.25, smooth(clamp(f * 2 - i * 0.4))); });
  });
  // 1 Time: an hourglass, turned over as it arrives
  thing((g) => {
    const h = group(g);
    h.position.y = 0.62;
    [-0.56, 0.56].forEach((y) => drum(h, 0.42, 0.08, [0, y, 0], { wash: 'wood', amt: 0.9 }));
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      drum(h, 0.035, 1.05, [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35], { wash: 'wood', amt: 0.9, w: 0.9 });
    });
    const glass = [];
    for (let i = 0; i <= 28; i += 1) {
      const y = -0.52 + (i / 28) * 1.04;
      glass.push([0.045 + 0.24 * Math.sin(Math.min(1, Math.abs(y) / 0.52) * Math.PI * 0.72) ** 0.8, y]);
    }
    profile(h, glass, 1.4);
    const sand = [-1, 1].map((s) => {
      const c = group(h);
      c.position.y = s < 0 ? -0.5 : 0.02;
      add(c, new THREE.ConeGeometry(0.22, 0.36, 36).rotateX(s < 0 ? 0 : Math.PI), [0, 0.18, 0], { ...O, mode: 3, wash: 'brick', amt: 0.95, w: 1, over: 0 });
      return c;
    });
    return (f, t) => {
      h.rotation.z = Math.PI * smooth(f);
      const run = (t * 0.06) % 1;
      sand[0].scale.setScalar(lerp(1, lerp(1, 0.35, run), f));
      sand[1].scale.setScalar(lerp(0.4, lerp(0.35, 1, run), f));
    };
  });
  // 2 Ownership: the key
  thing((g) => {
    const k = group(g);
    k.position.y = 0.06;
    const B = { ...O, mode: 3, wash: 'wood', amt: 0.95, over: 0 };
    add(k, tube(0.17, 0.33, 0.12), [0, 1.0, 0], { ...B, rot: X90, w: 1.4 });
    add(k, cyl(0.1, 0.1), [0, 0.64, 0], { ...B, w: 1 });
    add(k, box(0.12, 0.66, 0.12), [0, 0.33, 0], { ...B, w: 1.3 });
    [[0.05, 0.3], [0.22, 0.2]].forEach(([y, w]) => add(k, box(w, 0.11, 0.1), [w / 2 + 0.04, y + 0.05, 0], { ...B, w: 1.1 }));
    return (f) => { k.rotation.y = Math.PI * 2 * smooth(f); k.position.y = 0.06 + 0.2 * f; };
  });
  // 3 Your site and ours: a dovetail closing
  thing((g) => {
    const tail = (d) => [[0, 0], [0, 0.28], [d, 0.2], [d, 0.56], [0, 0.48], [0, 0.76]];
    const a = group(g);
    add(a, plate([[-0.62, 0], ...tail(0.22), [-0.62, 0.76]], 0.44), [0, 0, 0], { ...O, wash: 'copper', amt: 0.85, over: 0.04, w: 1.4 });
    const b = group(g);
    add(b, plate([[0.62, 0], ...tail(0.22), [0.62, 0.76]], 0.44), [0, 0, 0], { ...O, wash: 'brick', amt: 0.85, over: 0.04, w: 1.4 });
    return (f) => { a.position.x = -0.3 * (1 - smooth(f)); b.position.x = 0.3 * (1 - smooth(f)); b.position.y = 0.22 * (1 - smooth(f)); };
  });
  // 4 After launch: the oil can
  thing((g) => {
    const c = group(g);
    drum(c, 0.42, 0.24, [0, 0.12, 0], { wash: 'copper', amt: 0.85 });
    drum(c, 0.42, 0.36, [0, 0.42, 0], { r2: 0.13, wash: 'copper', amt: 0.85 });
    drum(c, 0.13, 0.1, [0, 0.65, 0], { wash: 'wood', amt: 0.95 });
    add(c, ...rod([0, 0.68, 0], [0.62, 1.16, 0], 0.035, true), { ...O, mode: 3, wash: 'wood', amt: 0.95, over: 0, w: 1.1 });
    lines(c, arcPts(0.24, Math.PI * 0.42, Math.PI * 1.5, 30), 2.6).position.set(-0.42, 0.42, 0);
    const drops = [0, 1].map(() => {
      const d = group(g);
      add(d, new THREE.SphereGeometry(0.06, 16, 12), [0, 0, 0], { ...O, mode: 3, ball: 0.06, wash: 'brick', amt: 1, w: 1 });
      return d;
    });
    return (f, t) => {
      c.rotation.z = -0.42 * smooth(f);
      c.position.set(-0.12 * f, 0.18 * f, 0);
      drops.forEach((d, i) => {
        const p = (t * 0.5 + i * 0.5) % 1;
        d.visible = f > 0.9;
        d.position.set(0.93, lerp(0.86, 0.02, p * p), 0);
      });
    };
  });
  // 5 To start: a few lines on a sheet
  thing((g) => {
    add(g, box(0.86, 1.06, 0.03), [-0.08, 0.55, -0.1], { ...O, rot: [-0.18, 0.12, 0], over: 0.04, w: 1.4 });
    const pts = [];
    [0.86, 0.7, 0.54, 0.38].forEach((y, i) => {
      const w = [0.6, 0.52, 0.6, 0.3][i];
      for (let j = 0; j < 12; j += 1) pts.push(-0.4 + (j / 12) * w, y, -0.05 - (y - 0.55) * 0.18 - (j / 12) * w * 0.12, -0.4 + ((j + 1) / 12) * w, y, -0.05 - (y - 0.55) * 0.18 - ((j + 1) / 12) * w * 0.12);
    });
    const text = lines(g, pts, 2);
    const pen = group(g);
    add(pen, new THREE.CylinderGeometry(0.055, 0.055, 0.8, 6), [0, 0.56, 0], { ...O, mode: 3, wash: 'brick', amt: 0.95, over: 0 });
    add(pen, new THREE.ConeGeometry(0.055, 0.16, 6).rotateX(Math.PI), [0, 0.08, 0], { ...O, mode: 3, wash: 'wood', amt: 0.95, over: 0, w: 0.9 });
    pen.rotation.set(0.5, 0, -0.5);
    return (f) => {
      const n = Math.max(1, Math.round(smooth(f) * 48));
      text.geometry.instanceCount = n;
      const i = (n - 1) * 6 + 3;
      pen.position.set(pts[i], pts[i + 1], pts[i + 2] + 0.03);
    };
  });

  return {
    root,
    update({ act, t }) {
      const q = act.faq || 0;
      const turn = (q / N) * Math.PI * 2;
      table.rotation.y = -turn;
      things.forEach(({ g, move }, i) => {
        const off = Math.cos(((i - q) / N) * Math.PI * 2);
        const f = smooth(clamp((off - 0.5) * 2));
        g.rotation.y = turn - 0.12;
        g.scale.setScalar(lerp(1.0, 2.0, f));
        g.position.y = 0.12 * f;
        move(f, t);
      });
    },
  };
}
