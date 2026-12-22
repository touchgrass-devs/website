import * as THREE from 'three';
import { arcPts, box, createKit, cyl, dashes, doorWall, gear, half, shell, slab, tube } from './kit';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.min(1, Math.max(0, x));
const X90 = [Math.PI / 2, 0, 0]; // lays a cylinder along z
const Z90 = [0, 0, Math.PI / 2]; // lays a cylinder along x
const rectHole = (x, y, w, h) => {
  const p = new THREE.Path();
  p.moveTo(x - w / 2, y);
  p.lineTo(x + w / 2, y);
  p.lineTo(x + w / 2, y + h);
  p.lineTo(x - w / 2, y + h);
  p.closePath();
  return p;
};
const plate = (pts, t) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2);
};
const halfDisc = (r, t) => new THREE.CylinderGeometry(r, r, t, 48, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);

const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Clean blades that bend over towards the tip.
const tuft = (add, g, rnd, n = 9, size = 1) => {
  for (let b = 0; b < n; b += 1) {
    const h = (0.6 + rnd() * 0.75) * size;
    const w = 0.042;
    const tip = (rnd() - 0.5) * 0.55 * h;
    add(g, plate([[-w, 0], [w, 0], [w * 0.9 + tip * 0.12, h * 0.4], [w * 0.55 + tip * 0.45, h * 0.75], [tip, h], [-w * 0.55 + tip * 0.45, h * 0.75], [-w * 0.9 + tip * 0.12, h * 0.4]], 0.02), [(rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.45], { rot: [0, rnd() * 0.9 - 0.1, 0], mode: 3, wash: 'copper', amt: 0.65 + rnd() * 0.35, w: 0.9, over: 0 });
  }
};
// A square bar between two points.
const UP = new THREE.Vector3(0, 1, 0);
const rod = (a, b, w = 0.08, round = false) => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const d = q.clone().sub(p);
  const len = d.length();
  const g = round ? cyl(w, len) : box(w, len, w);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  return [g, p.add(q).multiplyScalar(0.5).toArray()];
};

/* The machine: a desk computer with a planter on top. Hero, and again under Support. */
function computer({ add, group, lines }) {
  const root = group();
  const C = { clip: 'low' };
  add(root, box(3.7, 0.3, 2.9), [0, 0.15, -0.4], { ...C, wash: 'stone', amt: 0.5 });
  const y0 = 0.31;
  add(root, box(4.2, 0.16, 3.4), [0, y0 + 0.08, -0.4], { ...C, w: 1 });
  add(root, slab(4.2, 3.5, 0.18, [rectHole(0, 1.0, 3.2, 2.1), rectHole(0.95, 0.42, 1.3, 0.13)]), [0, y0 + 0.16, 1.21], { ...C, w: 1.5 });
  add(root, box(4.2, 3.5, 0.16), [0, y0 + 1.91, -2.02], C);
  add(root, box(0.16, 3.5, 3.06), [-2.02, y0 + 1.91, -0.41], C);
  const disc = new THREE.Path();
  disc.absarc(0, 1.75, 0.92, 0, Math.PI * 2, true);
  add(root, slab(3.06, 3.5, 0.16, [disc]), [2.02, y0 + 0.16, -0.41], { ...C, rot: [0, Math.PI / 2, 0], w: 1.5 });
  add(root, box(4.4, 0.18, 3.6), [0, y0 + 3.76, -0.4], { ...C, wash: 'stone', amt: 0.5, w: 1.5 });
  // Inside, seen while the walls rise
  add(root, cyl(1.0, 1.5, 0.35), [0, 2.4, -0.1], { ...C, rot: [-Math.PI / 2, 0, 0], wash: 'copper', amt: 0.4 });
  add(root, box(3.2, 0.08, 2.4), [0, 0.6, -0.5], { ...C, wash: 'copper', amt: 0.7 });
  [[-1, -0.9], [-0.2, -0.9], [0.8, -0.7], [-0.8, 0.2], [0.4, 0.25]].forEach(([x, z]) => add(root, box(0.5, 0.2, 0.4), [x, 0.74, z], { ...C, w: 0.8, over: 0.04 }));
  // Screen, prompt, knob
  add(root, box(3.3, 2.2, 0.06), [0, y0 + 2.21, 0.95], { ...C, wash: 'copper', amt: 0.85, w: 1 });
  const sy = y0 + 2.2;
  lines(root, [-0.95, sy + 0.55, 1.0, -0.25, sy, 1.0, -0.25, sy, 1.0, -0.95, sy - 0.55, 1.0], 5, 'low');
  const cursor = group(root);
  add(cursor, box(0.85, 0.13, 0.03), [0.45, sy - 0.5, 1.0], { ...C, wash: 'none', w: 1.6, over: 0 });
  add(root, cyl(0.13, 0.12), [-1.6, y0 + 0.65, 1.34], { ...C, rot: X90, wash: 'brick', amt: 0.8, w: 1 });
  add(root, cyl(0.13, 0.12), [-1.2, y0 + 0.65, 1.34], { ...C, rot: X90, w: 1 });
  // Fan in the side wall
  const fan = group(root);
  fan.position.set(2.0, y0 + 1.91, -0.41);
  const F = { ...C, part: 'fan', w: 1, over: 0, mode: 3 };
  add(fan, cyl(0.2, 0.18), [0, 0, 0], { ...F, rot: Z90, wash: 'wood', amt: 0.8 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    add(fan, box(0.04, 0.62, 0.34), [0, Math.cos(a) * 0.52, Math.sin(a) * 0.52], { ...F, rot: [a, 0.5, 0], wash: 'copper', amt: 0.6 });
  }
  // Keyboard and mouse
  const kb = group(root);
  kb.position.set(-0.25, 0, 2.75);
  add(kb, box(4.1, 0.2, 1.5), [0, 0.1, 0], { ...C, wash: 'stone', amt: 0.5, w: 1.5 });
  const red = [];
  const isRed = (r, c) => (r === 3 && c >= 10 && c <= 12) || (r === 2 && c === 11);
  for (let r = 0; r < 4; r += 1)
    for (let c = 0; c < 13; c += 1) {
      if (r === 3 && c > 3 && c < 9) continue;
      const at = [-1.8 + c * 0.3, 0.26, -0.5 + r * 0.33];
      if (isRed(r, c)) {
        const g = group(kb);
        add(g, box(0.24, 0.16, 0.26), at, { ...C, wash: 'brick', amt: 0.9, w: 0.9, over: 0 });
        red.push(g);
      } else add(kb, box(0.24, 0.12, 0.26), at, { ...C, w: 0.8, over: 0 });
    }
  add(kb, box(1.44, 0.12, 0.26), [0, 0.26, 0.49], { ...C, w: 0.8, over: 0 });
  add(root, box(0.55, 0.2, 0.8), [2.5, 0.1, 2.85], { ...C, w: 1.2 });
  lines(root, [2.225, 0.205, 2.72, 2.775, 0.205, 2.72, 2.5, 0.205, 2.72, 2.5, 0.205, 2.45], 0.8, 'low');

  // Planter: clean blades, swaying in tufts
  const planter = group(root);
  planter.position.set(0, y0 + 3.86, -0.4);
  add(planter, box(3.3, 0.3, 2.3), [0, 0.15, 0], { wash: 'wood', amt: 0.55 });
  const tufts = [];
  const rnd = dice(7);
  for (let i = 0; i < 12; i += 1) {
    const g = group(planter);
    g.position.set(-1.35 + (i % 4) * 0.9 + (rnd() - 0.5) * 0.3, 0.3, -0.72 + Math.floor(i / 4) * 0.72);
    tuft(add, g, rnd);
    tufts.push(g);
  }
  let turn = 0;
  return {
    root,
    planter,
    update({ t, dt, act, grow, wind }) {
      cursor.visible = t % 1.2 < 0.75;
      turn += dt * (0.5 + (act.fan || 0) * 9);
      fan.rotation.x = turn;
      red.forEach((g, i) => { g.position.y = -0.07 * Math.max(0, Math.sin(t * 1.6 - i * 0.75)) ** 12; });
      planter.scale.y = 1;
      tufts.forEach((g, i) => {
        const s = clamp(grow * 1.8 - (i % 5) * 0.16);
        g.scale.setScalar(Math.max(0.001, s));
        g.rotation.z = wind + Math.sin(t * 0.9 + i * 0.8) * 0.045;
      });
    },
  };
}

/* The page, taken apart: frame, grid, blocks, controls. */
function page({ add, group, lines }) {
  const root = group();
  const [W, H, B] = [7.2, 5, 0.45];
  const back = group(root);
  add(back, box(W, H, 0.1), [0, B + H / 2, 0], { w: 1.5 });
  add(back, box(W, 0.5, 0.06), [0, B + H - 0.25, 0.08], { wash: 'copper', amt: 0.65, w: 1.1 });
  [0, 1, 2].forEach((i) => add(back, cyl(0.1, 0.06), [-W / 2 + 0.35 + i * 0.32, B + H - 0.25, 0.13], { rot: X90, wash: i ? 'none' : 'brick', amt: 0.9, w: 1 }));
  add(back, box(3.6, 0.24, 0.04), [0.4, B + H - 0.25, 0.12], { w: 0.9, over: 0.06 });

  const grid = group(root);
  const [gw, gh, gy] = [6.6, 4.1, B + 0.2];
  const gl = [-gw / 2 - 0.15, gy, 0, gw / 2 + 0.15, gy, 0, -gw / 2 - 0.15, gy + gh, 0, gw / 2 + 0.15, gy + gh, 0];
  for (let i = 0; i <= 12; i += 1) gl.push(-gw / 2 + (i * gw) / 12, gy - 0.15, 0, -gw / 2 + (i * gw) / 12, gy + gh + 0.15, 0);
  lines(grid, gl, 0.8);

  const blocks = group(root);
  const top = gy + gh;
  // A: brand header
  const logo = group(blocks);
  logo.position.set(-3.0, top - 0.25, 0);
  add(logo, cyl(0.24, 0.14), [0, 0, 0], { rot: X90, wash: 'brick', amt: 0.85, part: 'brand', w: 1.2 });
  add(blocks, box(1.1, 0.16, 0.1), [-2.0, top - 0.25, 0], { part: 'brand', w: 1, over: 0.05 });
  [0, 1, 2].forEach((i) => add(blocks, box(0.6, 0.1, 0.08), [1.35 + i * 0.8, top - 0.25, 0], { part: 'brand', w: 0.9, over: 0.05 }));
  // C: landing block with a picture of a sun over hills
  const ly = gy + 1.45;
  add(blocks, slab(3.3, 2.0, 0.16, [rectHole(0, 0.14, 3.02, 1.72)]), [1.6, ly, 0], { part: 'landing', w: 1.4 });
  add(blocks, box(3.1, 1.8, 0.04), [1.6, ly + 1.0, -0.06], { wash: 'none', part: 'landing', w: 0.8, over: 0 });
  const sun = group(blocks);
  add(sun, cyl(0.46, 0.05), [1.95, 0, -0.01], { rot: X90, wash: 'wood', amt: 0.95, part: 'landing', w: 1.1 });
  add(blocks, plate([[-1.5, 0], [1.5, 0], [1.5, 0.4], [0.75, 0.75], [0.1, 0.35], [-0.6, 0.95], [-1.5, 0.3]], 0.05), [1.6, ly + 0.14, 0.05], { wash: 'copper', amt: 0.75, part: 'landing', w: 1.1, over: 0 });
  [[2.7, 1.7], [2.2, 1.35]].forEach(([w, y]) => add(blocks, box(w, 0.24, 0.12), [-3.25 + w / 2, ly + y, 0], { wash: 'stone', amt: 0.6, part: 'landing', w: 1.2, over: 0.08 }));
  [2.5, 2.3, 1.6].forEach((w, i) => add(blocks, box(w, 0.07, 0.06), [-3.25 + w / 2, ly + 1.0 - i * 0.17, 0], { part: 'landing', w: 0.8, over: 0 }));
  // D: cards, turned over one by one
  const cards = [-2.2, 0, 2.2].map((x, i) => {
    const g = group(blocks);
    g.position.set(x, gy + 0.62, 0);
    add(g, box(2.0, 1.15, 0.12), [0, 0, 0], { wash: ['rose', 'stone', 'copper'][i], amt: 0.45, part: 'cards', w: 1.3 });
    [-1, 1].forEach((s) => {
      add(g, cyl(0.2, 0.05), [-0.65, 0.2, s * 0.08], { rot: X90, wash: 'none', part: 'cards', w: 1 });
      add(g, box(0.95, 0.09, 0.04), [0.22, 0.27, s * 0.08], { part: 'cards', w: 0.8, over: 0 });
      add(g, box(1.6, 0.06, 0.04), [0, -0.2, s * 0.08], { part: 'cards', w: 0.8, over: 0 });
    });
    return g;
  });
  // B: the live parts float in front
  const live = group(root);
  const btn = group(live);
  add(btn, box(1.5, 0.46, 0.2), [-2.5, ly + 0.22, 0], { wash: 'brick', amt: 0.9, part: 'button', w: 1.5 });
  add(btn, box(0.8, 0.07, 0.02), [-2.5, ly + 0.22, 0.12], { part: 'button', w: 0.8, over: 0 });
  const arrow = group(live);
  add(arrow, plate([[0, 0], [0, -0.78], [0.19, -0.6], [0.32, -0.9], [0.46, -0.84], [0.33, -0.55], [0.58, -0.55]], 0.08), [-2.2, ly + 0.18, 0.4], { part: 'button', w: 1.5, over: 0 });
  add(live, box(0.5, 0.36, 0.1), [-1.05, ly + 0.22, 0], { wash: 'copper', amt: 0.8, part: 'button', w: 1.2, over: 0 });
  add(live, halfDisc(0.18, 0.1).rotateZ(Math.PI / 2), [-1.3, ly + 0.22, 0], { wash: 'copper', amt: 0.8, part: 'button', w: 1.2 });
  add(live, halfDisc(0.18, 0.1).rotateZ(-Math.PI / 2), [-0.8, ly + 0.22, 0], { wash: 'copper', amt: 0.8, part: 'button', w: 1.2 });
  const knob = group(live);
  add(knob, cyl(0.13, 0.08), [-1.28, ly + 0.22, 0.08], { rot: X90, part: 'button', w: 1.1 });

  const tie = group(root);
  const pts = [];
  [[-W / 2, B], [W / 2, B], [W / 2, B + H], [-W / 2, B + H]].forEach(([x, y], i) => {
    const gx = (i === 0 || i === 3 ? -1 : 1) * (gw / 2);
    const g2 = i < 2 ? gy : gy + gh;
    pts.push(...dashes([x, y, 0], [gx, g2, 0.55]), ...dashes([gx, g2, 0.55], [gx, g2, 1]));
  });
  lines(tie, pts, 0.8);

  return {
    root,
    update({ k, act }) {
      const e = k * 1.6;
      back.position.z = -e;
      grid.position.z = lerp(0.14, -0.1, k);
      blocks.position.z = 0.24 + e * 0.8;
      live.position.set(0, 0.42 * k, 0.36 + e * 1.35);
      tie.visible = k > 0.03;
      tie.position.z = -e;
      tie.scale.z = 0.24 + e * 1.8;
      const b = act.button || 0;
      btn.position.z = -0.12 * b;
      arrow.position.set(-0.12 * b, 0.1 * b, -0.18 * b);
      knob.position.x = 0.46 * b;
      sun.position.y = ly + 0.72 + 0.62 * (act.landing || 0);
      logo.rotation.y = (act.brand || 0) * Math.PI * 2;
      logo.position.z = 0.3 * (act.brand || 0);
      cards.forEach((g, i) => { g.rotation.y = Math.PI * clamp((act.cards || 0) * 1.6 - i * 0.3); });
    },
  };
}

/* The control desk: dials above, switches on the slope, a door and three drawers below. */
function desk({ add, group, lines }) {
  const root = group();
  const [W, D] = [5.6, 2.4];
  add(root, box(W - 0.4, 0.2, D - 0.3), [0, 0.1, 0], { wash: 'stone', amt: 0.6 });
  [-W / 2 + 0.08, 0, W / 2 - 0.08].forEach((x) => add(root, box(0.16, 2.2, D), [x, 1.3, 0], { wash: 'wood', amt: 0.35 }));
  add(root, box(W, 2.2, 0.1), [0, 1.3, -D / 2 + 0.05], { wash: 'wood', amt: 0.35 });
  add(root, box(W, 0.12, D), [0, 0.26, 0], { wash: 'wood', amt: 0.35 });
  add(root, box(W + 0.3, 0.14, D + 0.2), [0, 2.47, 0], { wash: 'wood', amt: 0.5, w: 1.5 });

  // B: a door of your own, and you behind it
  add(root, doorWall(2.64, 2.08, 0.12, 1.3, 1.75), [-1.36, 0.32, D / 2 - 0.08], { part: 'portal', w: 1.3 });
  const door = group(root);
  door.position.set(-2.0, 0.33, D / 2 - 0.02);
  const ds = new THREE.Shape();
  ds.moveTo(0, 0);
  ds.lineTo(1.28, 0);
  ds.lineTo(1.28, 1.1);
  ds.absarc(0.64, 1.1, 0.64, 0, Math.PI, false);
  ds.closePath();
  add(door, new THREE.ExtrudeGeometry(ds, { depth: 0.08, bevelEnabled: false, curveSegments: 28 }), [0, 0, 0], { wash: 'copper', amt: 0.75, part: 'portal', w: 1.4, over: 0 });
  add(door, box(0.84, 0.7, 0.04), [0.64, 0.5, 0.1], { wash: 'copper', amt: 0.4, part: 'portal', w: 0.9, over: 0.05 });
  add(door, new THREE.SphereGeometry(0.07, 18, 12), [1.1, 0.98, 0.14], { mode: 2, r: 0.07, ball: 0.07, wash: 'wood', amt: 0.9, part: 'portal', w: 1 });
  add(root, new THREE.SphereGeometry(0.24, 32, 20), [-1.36, 1.33, 0.35], { mode: 2, r: 0.24, ball: 0.24, wash: 'brick', amt: 0.7, part: 'portal', w: 1.2 });
  add(root, half(0.44, 48), [-1.36, 0.6, 0.35], { mode: 2, r: 0.44, dome: 0.44, wash: 'brick', amt: 0.7, part: 'portal', w: 1.2 });

  // D: drawers of records
  const drawers = [0, 1, 2].map((i) => {
    const g = group(root);
    g.position.set(1.36, 0.36 + i * 0.69, 0.1);
    const O = { part: 'drawers', w: 1.1, over: 0.06 };
    add(g, box(2.5, 0.63, 0.1), [0, 0.32, D / 2 - 0.12], { ...O, w: 1.4, over: 0.08 });
    add(g, box(0.7, 0.2, 0.04), [0, 0.36, D / 2 - 0.05], { ...O, wash: 'wood', amt: 0.6, w: 0.9, over: 0 });
    add(g, box(2.36, 0.05, 1.9), [0, 0.05, 0.12], O);
    [-1.18, 1.18].forEach((x) => add(g, box(0.05, 0.42, 1.9), [x, 0.23, 0.12], { ...O, w: 0.9, over: 0 }));
    for (let c = 0; c < 4; c += 1) for (let z = 0; z < 2; z += 1) add(g, cyl(0.23, 0.42), [-0.84 + c * 0.56, 0.29, 0.72 - z * 0.55], { ...O, mode: 1, r: 0.23, sil: [0.23, 0.23, 0.42], wash: 'copper', amt: 0.7, over: 0 });
    return g;
  });

  // C: the switchboard, on a slope
  add(root, plate([[-1.0, 0], [0.95, 0], [0.95, 0.16], [-1.0, 0.95]], W - 0.3), [0, 2.54, 0.1], { rot: [0, -Math.PI / 2, 0], part: 'admin', w: 1.4 });
  const slope = group(root);
  const tilt = Math.atan2(0.79, 1.95);
  slope.position.set(0, 2.54 + 0.555, 0.1 - 0.025);
  slope.rotation.x = tilt;
  const A = { part: 'admin', w: 0.9, over: 0 };
  const sliders = [0, 1, 2, 3].map((i) => {
    add(slope, box(0.06, 0.03, 1.3), [-2.2 + i * 0.42, 0.02, 0], { ...A, wash: 'stone', amt: 0.9 });
    const g = group(slope);
    add(g, box(0.28, 0.16, 0.2), [-2.2 + i * 0.42, 0.1, 0], { ...A, wash: i === 1 ? 'brick' : 'wood', amt: 0.85, w: 1.1 });
    return g;
  });
  const knobs = [0, 1].map((i) => {
    const g = group(slope);
    g.position.set(-0.05 + i * 0.85, 0.02, 0.05);
    add(g, cyl(0.3, 0.16), [0, 0.08, 0], { ...A, mode: 1, r: 0.3, w: 1.2 });
    add(g, box(0.05, 0.03, 0.28), [0, 0.175, -0.13], { ...A, wash: 'brick', amt: 1 });
    return g;
  });
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) add(slope, box(0.28, 0.12, 0.28), [1.6 + c * 0.42, 0.07, -0.42 + r * 0.42], { ...A, wash: (r + c) % 3 ? 'none' : 'copper', amt: 0.8 });

  // A: the dashboard
  const dash = group(root);
  dash.position.set(0, 3.2, -0.95);
  add(dash, box(W, 2.5, 0.3), [0, 1.25, 0], { part: 'charts', w: 1.6 });
  add(dash, box(2.5, 1.95, 0.04), [-1.35, 1.25, 0.17], { part: 'charts', w: 1, over: 0.08 });
  add(dash, box(2.5, 1.95, 0.04), [1.35, 1.25, 0.17], { part: 'charts', w: 1, over: 0.08 });
  const bars = [0.55, 0.95, 0.75, 1.3, 1.6].map((h, i) => {
    const g = group(dash);
    g.position.y = 0.42;
    add(g, box(0.3, h, 0.16), [-2.2 + i * 0.43, h / 2, 0.27], { wash: i === 4 ? 'brick' : 'copper', amt: 0.8, part: 'charts', w: 1.1, over: 0.05 });
    return g;
  });
  const [cx, cy] = [1.35, 0.72];
  const dial = lines(dash, arcPts(0.98, 0, Math.PI, 60), 1.6);
  dial.position.set(cx, cy, 0.2);
  const tk = [-1.08, 0, 0, 1.08, 0, 0];
  for (let i = 0; i <= 20; i += 1) {
    const a = (i / 20) * Math.PI;
    const q = i % 5 ? 0.88 : 0.76;
    tk.push(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0, Math.cos(a) * q, Math.sin(a) * q, 0);
  }
  lines(dash, tk, 1).position.set(cx, cy, 0.2);
  const needle = group(dash);
  needle.position.set(cx, cy, 0.26);
  add(needle, plate([[-0.05, -0.12], [0.05, -0.12], [0.012, 0.8], [-0.012, 0.8]], 0.03), [0, 0, 0], { wash: 'brick', amt: 1, part: 'charts', w: 1.1, over: 0 });
  add(dash, cyl(0.11, 0.1), [cx, cy, 0.28], { rot: X90, wash: 'wood', amt: 0.8, part: 'charts', w: 1 });

  return {
    root,
    update({ k, act, t }) {
      const d = act.drawers || 0;
      [0.95, 0.5, 0.12].forEach((z, i) => { drawers[i].position.z = 0.1 + (z + (1.05 - i * 0.3 - z) * d) * k; });
      door.rotation.y = -(0.75 + 1.1 * (act.portal || 0)) * k;
      const a = act.admin || 0;
      sliders.forEach((g, i) => { g.position.z = lerp([0.35, -0.3, 0.1, -0.45][i], [-0.4, 0.4, -0.45, 0.35][i], a); });
      knobs.forEach((g, i) => { g.rotation.y = (i ? 0.7 : -0.5) + a * (i ? -2.4 : 2.6); });
      const c = act.charts || 0;
      bars.forEach((g, i) => { g.scale.y = lerp(1, [1.9, 1.35, 1.95, 0.75, 1.02][i], c) * lerp(0.06, 1, clamp(k * 1.5 - i * 0.1)); });
      needle.rotation.z = lerp(1.35, 0.45, k) - c * 1.45 + Math.sin(t * 1.1) * 0.03;
    },
  };
}

/* The engine: a globe that opens on the works inside. */
function engine({ add, group, lines }) {
  const root = group();
  const c = [0, 3.15, 0];
  const R = 2.35;
  add(root, shell(R - 0.15, R), c, { clip: 'low', mode: 2, r: R, wash: 'copper', amt: 0.5, w: 1.5 });
  add(root, shell(R - 0.15, R).rotateX(Math.PI), c, { clip: 'low', mode: 2, r: R, wash: 'copper', amt: 0.5, w: 1.5 });
  const mer = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const p = arcPts(R + 0.006, -Math.PI / 2, Math.PI / 2, 40);
    for (let j = 0; j < p.length; j += 3) mer.push(p[j] * Math.cos(a), p[j + 1], p[j] * Math.sin(a));
  }
  lines(root, mer, 0.8, 'low').position.set(...c);
  // Stand
  add(root, cyl(1.5, 0.2), [0, 0.1, 0], { mode: 1, r: 1.5, sil: [1.5, 1.5, 0.2], wash: 'wood', amt: 0.6, w: 1.4 });
  add(root, cyl(1.15, 0.16), [0, 0.28, 0], { mode: 1, r: 1.15, sil: [1.15, 1.15, 0.16], wash: 'wood', amt: 0.6 });
  add(root, cyl(0.42, 0.5, 0.75), [0, 0.6, 0], { mode: 1, r: 0.6, sil: [0.42, 0.75, 0.5], wash: 'wood', amt: 0.6 });

  const inner = group(root);
  // A: the core, with its rings
  add(inner, new THREE.SphereGeometry(0.46, 48, 32), [0.1, 3.35, 0], { mode: 2, r: 0.46, ball: 0.46, wash: 'brick', amt: 0.85, part: 'm1', w: 1.5 });
  const rings = [0.72, 0.9, 1.08].map((r, i) => {
    const g = group(inner);
    g.position.set(0.1, 3.35, 0);
    add(g, tube(r - 0.03, r + 0.03, 0.06), [0, 0, 0], { mode: 3, r, wash: 'wood', amt: 0.85, part: 'm1', w: 0.9 });
    add(g, new THREE.SphereGeometry(0.075, 20, 14), [r, 0, 0], { mode: 2, r: 0.075, ball: 0.075, wash: 'copper', amt: 0.9, part: 'm1', w: 0.9 });
    g.rotation.set(0.35 + i * 0.5, i * 0.9, 0.2 + i * 0.35);
    return g;
  });
  // B: the library
  add(inner, box(2.9, 0.07, 0.7), [0, 1.78, -0.42], { part: 'm2', w: 1.2, over: 0.05 });
  const books = [];
  for (let i = 0; i < 17; i += 1) {
    const h = 0.4 + ((i * 7) % 5) * 0.035;
    const g = i % 6 === 2 ? group(inner) : inner;
    if (g !== inner) books.push(g);
    add(g, box(0.13, h, 0.42), [-1.28 + i * 0.16, 1.82 + h / 2, -0.38], { wash: ['brick', 'copper', 'wood', 'stone'][(i * 3) % 4], amt: 0.8, part: 'm2', w: 0.8, over: 0 });
  }
  // C: the gear train
  const gears = [[0.56, 16, -1.42, 3.5, 1], [0.35, 10, -1.22, 2.66, -1.6], [0.44, 12, 1.5, 3.05, 1.2]].map(([r, n, x, y, s]) => {
    const g = group(inner);
    g.position.set(x, y, -0.12);
    g.userData.s = s;
    add(g, gear(r, n, 0.14), [0, 0, 0], { wash: 'wood', amt: 0.75, part: 'm3', over: 0, w: 1.1 });
    return g;
  });
  // D: lines out to the tools you already use
  const tools = [-1, 1].map((s) => {
    const g = group(root);
    const P = { part: 'm4', wash: 'copper', amt: 0.8 };
    add(g, cyl(0.24, 0.1), [s * 2.42, 3.15, -0.35], { ...P, rot: Z90, w: 1.1 });
    add(g, cyl(0.09, 1.1), [s * 3.0, 3.15, -0.35], { ...P, rot: Z90, w: 1 });
    const el = new THREE.TorusGeometry(0.35, 0.09, 16, 24, Math.PI / 2);
    add(g, s > 0 ? el : el.rotateZ(Math.PI / 2), [s * 3.55, 2.8, -0.35], { ...P, w: 1 });
    add(g, cyl(0.09, 1.55), [s * 3.9, 2.02, -0.35], { ...P, mode: 1, r: 0.09, sil: [0.09, 0.09, 1.55], w: 1 });
    add(g, cyl(0.2, 0.16), [s * 3.9, 1.2, -0.35], { ...P, mode: 1, r: 0.2, sil: [0.2, 0.2, 0.16], wash: 'brick', w: 1 });
    add(g, box(1.0, 1.1, 0.9), [s * 3.9, 0.56, -0.35], { part: 'm4', w: 1.4 });
    add(g, box(0.6, 0.35, 0.04), [s * 3.9, 0.7, 0.12], { part: 'm4', wash: 'wood', amt: 0.8, w: 0.9, over: 0.04 });
    return g;
  });
  const pulses = [-1, 1].map((s) => {
    const g = group(root);
    g.userData.s = s;
    add(g, new THREE.SphereGeometry(0.17, 24, 16), [0, 0, 0], { mode: 2, r: 0.17, ball: 0.17, wash: 'brick', amt: 1, part: 'm4', w: 1.1 });
    return g;
  });
  return {
    root,
    update({ k, act, t, dt }) {
      const v = act.m1 || 0;
      rings.forEach((g, i) => {
        g.rotation.y += dt * (0.24 - i * 0.05) * (1 + v * 7);
        g.rotation.x += dt * 0.06 * (i % 2 ? -1 : 1) * (1 + v * 7);
      });
      gears.forEach((g) => { g.rotation.z += dt * 0.16 * g.userData.s * (1 + (act.m3 || 0) * 9); });
      books.forEach((g, i) => { g.position.set(0, 0.16 * clamp((act.m2 || 0) * 1.5 - i * 0.25), 0.42 * clamp((act.m2 || 0) * 1.5 - i * 0.25)); });
      inner.visible = k > 0.02;
      tools.forEach((g, i) => { g.position.x = (i ? -1 : 1) * (1 - clamp(k * 1.3)) * 1.6; g.visible = k > 0.05; });
      const run = act.m4 || 0;
      pulses.forEach((g) => {
        g.visible = run > 0.02;
        const p = (t * 0.55) % 1;
        const x = Math.min(p / 0.45, 1);
        const y = clamp((p - 0.45) / 0.45);
        g.position.set(g.userData.s * lerp(2.5, 3.9, x), lerp(3.15, 1.4, y), -0.35);
        g.scale.setScalar(Math.max(0.001, run));
      });
    },
  };
}

/* Upkeep: what gets fitted round the computer once it's in service. */
function upkeep({ add, group, lines }) {
  const root = group();
  // C: scaffold, ladder, and the bug it was put up for
  const S = { wash: 'wood', amt: 0.75, part: 'scaffold', w: 0.9 };
  [-2.55, -3.5].forEach((x) => [-2.0, -0.4, 1.2].forEach((z) => add(root, box(0.08, 4.5, 0.08), [x, 2.25, z], { ...S, over: 0 })));
  [1.5, 3.1].forEach((y) => {
    add(root, box(1.2, 0.07, 3.6), [-3.03, y, -0.4], { ...S, over: 0.1 });
    add(root, box(0.05, 0.05, 3.6), [-3.52, y + 0.6, -0.4], { ...S, over: 0.1 });
  });
  [-0.15, 0.15].forEach((o) => add(root, box(0.05, 3.5, 0.05), [-3.0 + o, 1.72, 1.55], { ...S, over: 0 }));
  for (let i = 0; i < 9; i += 1) add(root, box(0.3, 0.035, 0.035), [-3.0, 0.4 + i * 0.34, 1.55], { ...S, over: 0, w: 0.7 });
  const bug = group(root);
  const K = { part: 'scaffold', wash: 'brick', amt: 1 };
  add(bug, half(0.24, 32).scale(1, 0.8, 1.35), [0, 0.05, 0], { ...K, mode: 2, r: 0.24, w: 1.3 });
  add(bug, new THREE.SphereGeometry(0.12, 20, 14), [0, 0.11, 0.36], { ...K, mode: 2, r: 0.12, ball: 0.12, w: 1 });
  const legs = [0, 0.245, -0.3, 0, 0.25, 0.3];
  [-0.2, 0, 0.2].forEach((z) => [-1, 1].forEach((s) => legs.push(s * 0.2, 0.1, z, s * 0.36, 0.14, z * 1.3, s * 0.36, 0.14, z * 1.3, s * 0.44, 0, z * 1.6)));
  [-1, 1].forEach((s) => legs.push(s * 0.05, 0.18, 0.44, s * 0.14, 0.3, 0.6));
  lines(bug, legs, 1.3);
  // B: a new module, lowered into place
  const mod = group(root);
  const N = { wash: 'wood', amt: 0.65, part: 'module' };
  add(mod, box(2.1, 0.85, 2.2), [-0.75, 0.55, -0.4], { ...N, w: 1.5 });
  add(mod, box(1.3, 0.07, 0.05), [-0.75, 0.75, 0.71], { ...N, w: 0.9, over: 0 });
  add(mod, box(1.3, 0.07, 0.05), [-0.75, 0.55, 0.71], { ...N, w: 0.9, over: 0 });
  [-1.5, 0].forEach((x) => [-1.1, 0.3].forEach((z) => add(mod, cyl(0.09, 0.16), [x, 0.05, z], { ...N, wash: 'copper', mode: 1, r: 0.09, w: 0.9 })));
  const tie = group(root);
  tie.position.y = 4.2;
  const p = [];
  [[-1.8, 0.7], [0.3, 0.7], [0.3, -1.5], [-1.8, -1.5]].forEach(([x, z]) => p.push(...dashes([x, 0, z], [x, 1, z], 0.09)));
  lines(tie, p, 0.9);
  // D: a dish that listens
  const mast = group(root);
  mast.position.set(1.45, 4.16, -1.0);
  const Q = { part: 'dish', w: 1.1 };
  add(mast, box(0.6, 0.12, 0.6), [0, 0.06, 0], { ...Q, over: 0.06 });
  add(mast, cyl(0.05, 0.9), [0, 0.55, 0], { ...Q, mode: 1, r: 0.05, sil: [0.05, 0.05, 0.9], wash: 'wood', amt: 0.7, w: 0.9 });
  const dish = group(mast);
  dish.position.y = 1.05;
  const bowl = shell(0.64, 0.7).rotateX(Math.PI);
  add(dish, bowl, [0, 0.62, 0], { ...Q, mode: 2, r: 0.7, wash: 'copper', amt: 0.75, w: 1.3 });
  add(dish, cyl(0.02, 0.62), [0, 0.35, 0], { ...Q, w: 0.8 });
  add(dish, new THREE.SphereGeometry(0.09, 20, 14), [0, 0.7, 0], { ...Q, mode: 2, r: 0.09, ball: 0.09, wash: 'brick', amt: 1, w: 1 });
  return {
    root,
    update({ k, act, t }) {
      const gap = lerp(2.2, 0.95, k) * (1 - (act.module || 0));
      mod.position.y = 4.16 + gap;
      tie.visible = gap > 0.05;
      tie.scale.y = Math.max(0.001, gap + 0.1);
      dish.rotation.set(0.75, Math.sin(t * 0.35) * 0.35 + (act.dish || 0) * Math.PI * 2, 0, 'YXZ');
      // It wanders the plank; when it's caught it bolts off the end.
      const a = act.scaffold || 0;
      const run = clamp(a * 1.25);
      bug.position.set(-3.28, 3.14, lerp(0.35 + Math.sin(t * 0.4) * 0.35, 1.75, run));
      bug.rotation.y = Math.cos(t * 0.4) < 0 && run < 0.02 ? Math.PI : 0;
      bug.scale.setScalar(Math.max(0.001, 1 - clamp((run - 0.75) * 4)));
    },
  };
}

/* Logged off: a lawn, a deck chair, and one telephone that rings straight through to us. */
function lawn({ add, group, lines }) {
  const root = group();
  add(root, cyl(3.9, 0.16), [0, 0.08, 0], { mode: 1, r: 3.9, sil: [3.9, 3.9, 0.16], wash: 'copper', amt: 0.55, w: 1.5 });
  const rnd = dice(23);
  const tufts = [];
  for (let i = 0; i < 15; i += 1) {
    const a = (i / 15) * Math.PI * 2 + 0.2;
    const r = 3.15 + rnd() * 0.4;
    const g = group(root);
    g.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r);
    tuft(add, g, rnd, 6, 0.62);
    tufts.push(g);
  }
  // B: chair and parasol
  const chair = group(root);
  chair.position.set(0.3, 0.16, 0.2);
  chair.rotation.y = Math.PI + 0.35;
  const P = { part: 'chair', w: 1.1, over: 0.06, wash: 'wood', amt: 0.7 };
  [-0.8, 0.8].forEach((z) => {
    add(chair, ...rod([1.55, 0, z], [-1.35, 2.55, z], 0.11), P);
    add(chair, ...rod([-1.05, 0, z * 0.9], [1.6, 1.3, z * 0.9], 0.11), P);
  });
  [[1.55, 0.06], [-1.35, 2.55], [1.6, 1.3], [-1.05, 0.06]].forEach(([x, y]) => add(chair, box(0.1, 0.1, 1.75), [x, y, 0], P));
  const sag = [];
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    sag.push([u * -1.33 + v * 0.1 + w * 1.58, u * 2.6 + v * -0.45 + w * 1.36]);
  }
  const band = [...sag, ...sag.map(([x, y]) => [x + 0.02, y - 0.05]).reverse()];
  for (let i = 0; i < 5; i += 1) add(chair, plate(band, 0.27), [0, 0, -0.54 + i * 0.27], { part: 'chair', mode: 3, wash: i % 2 ? 'none' : 'brick', amt: 0.85, w: 1, over: 0 });
  const shade = group(root);
  shade.position.set(1.5, 0.16, -0.9);
  shade.rotation.z = 0.1;
  add(shade, cyl(0.055, 4.9), [0, 2.45, 0], { part: 'chair', mode: 1, r: 0.055, sil: [0.055, 0.055, 4.9], wash: 'wood', amt: 0.7, w: 1 });
  const top = group(shade);
  top.position.y = 4.9;
  for (let i = 0; i < 10; i += 1) {
    const [a, b] = [(i / 10) * Math.PI * 2, ((i + 1) / 10) * Math.PI * 2];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.1, 0, Math.cos(b) * 2.15, -0.85, Math.sin(b) * 2.15, Math.cos(a) * 2.15, -0.85, Math.sin(a) * 2.15], 3));
    g.computeVertexNormals();
    add(top, g, [0, 0, 0], { part: 'chair', mode: 3, wash: i % 2 ? 'none' : 'brick', amt: 0.85, w: 1.3, over: 0 });
  }
  add(top, new THREE.SphereGeometry(0.09, 18, 12), [0, 0.18, 0], { part: 'chair', mode: 2, r: 0.09, ball: 0.09, wash: 'wood', amt: 0.9, w: 1 });
  // A: the telephone on its table
  const T = { part: 'phone', w: 1.1 };
  const tb = group(root);
  tb.position.set(-2.0, 0.16, 1.5);
  add(tb, cyl(0.5, 0.08), [0, 0.04, 0], { ...T, mode: 1, r: 0.5, sil: [0.5, 0.5, 0.08], wash: 'wood', amt: 0.6 });
  add(tb, cyl(0.06, 1.1), [0, 0.6, 0], { ...T, mode: 1, r: 0.06, sil: [0.06, 0.06, 1.1], wash: 'wood', amt: 0.6 });
  add(tb, cyl(0.85, 0.09), [0, 1.18, 0], { ...T, mode: 1, r: 0.85, sil: [0.85, 0.85, 0.09], wash: 'wood', amt: 0.6, w: 1.4 });
  const ph = group(tb);
  ph.position.y = 1.23;
  add(ph, plate([[-0.42, 0], [0.42, 0], [0.42, 0.14], [0.12, 0.56], [-0.42, 0.56]], 0.9), [0, 0, 0], { ...T, rot: [0, -Math.PI / 2, 0], wash: 'brick', amt: 0.85, w: 1.4, over: 0 });
  const dial = group(ph);
  dial.position.set(0, 0.34, 0.28);
  dial.rotation.x = -0.95;
  add(dial, cyl(0.24, 0.06), [0, 0, 0.02], { ...T, rot: X90, mode: 3, w: 1 });
  add(dial, cyl(0.08, 0.05), [0, 0, 0.06], { ...T, rot: X90, mode: 3, wash: 'wood', amt: 0.9, w: 0.9 });
  const hand = group(ph);
  hand.position.set(0, 0.72, -0.12);
  add(hand, box(1.1, 0.12, 0.16), [0, 0.05, 0], { ...T, wash: 'brick', amt: 0.85, over: 0, w: 1.2 });
  [-0.5, 0.5].forEach((x) => add(hand, cyl(0.17, 0.17), [x, -0.06, 0], { ...T, mode: 1, r: 0.17, sil: [0.17, 0.17, 0.17], wash: 'brick', amt: 0.85 }));
  return {
    root,
    update({ k, act, t, wind }) {
      const open = clamp(k * 1.5 - 0.3);
      top.scale.set(lerp(0.12, 1, open), lerp(2.1, 1, open), lerp(0.12, 1, open));
      const c = act.chair || 0;
      top.rotation.y = c * 1.257;
      shade.rotation.z = 0.1 + c * 0.08;
      chair.rotation.z = c * 0.07;
      const p = act.phone || 0;
      hand.position.y = 0.72 + p * 0.55;
      hand.rotation.z = p * 0.35;
      dial.rotation.z = -p * 2.6;
      tufts.forEach((g, i) => { g.rotation.z = wind + Math.sin(t * 0.9 + i * 0.8) * 0.045; });
    },
  };
}

/* Discover: a theodolite taking the measure of an empty site. */
function survey({ add, group, lines }) {
  const root = group();
  const S = { part: 's1', w: 1.2 };
  const site = [[-2.9, 1.9], [2.6, 2.3], [2.9, -1.9], [-2.5, -2.4]];
  const pts = [];
  site.forEach(([x, z], i) => {
    const [x2, z2] = site[(i + 1) % 4];
    pts.push(...dashes([x, 0.02, z], [x2, 0.02, z2], 0.2));
    add(root, ...rod([x, 0, z], [x, 1.35, z], 0.07), { ...S, wash: 'wood', amt: 0.7, over: 0 });
    add(root, plate([[0, 0], [0.62, 0.2], [0, 0.42]], 0.03), [x + 0.04, 0.92, z], { ...S, mode: 3, wash: 'brick', amt: 0.85, over: 0 });
  });
  lines(root, pts, 1.1);
  [90, 210, 330].forEach((d) => {
    const a = (d * Math.PI) / 180;
    add(root, ...rod([Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25], [Math.cos(a) * 0.16, 2.75, Math.sin(a) * 0.16], 0.13), { ...S, wash: 'wood', amt: 0.7, over: 0.05 });
  });
  add(root, cyl(0.45, 0.14), [0, 2.82, 0], { ...S, mode: 1, r: 0.45, sil: [0.45, 0.45, 0.14] });
  const head = group(root);
  head.position.y = 2.9;
  add(head, box(0.62, 0.1, 0.5), [0, 0.06, 0], S);
  [-0.27, 0.27].forEach((x) => add(head, box(0.09, 1.0, 0.36), [x, 0.6, 0], { ...S, wash: 'copper', amt: 0.6 }));
  add(head, tube(0.38, 0.5, 0.07), [0.4, 0.95, 0], { ...S, mode: 3, rot: Z90, wash: 'wood', amt: 0.85 });
  const scope = group(head);
  scope.position.y = 0.95;
  add(scope, cyl(0.17, 1.9), [0, 0, 0.1], { ...S, mode: 3, rot: X90, wash: 'copper', amt: 0.85, w: 1.4 });
  add(scope, cyl(0.24, 0.42), [0, 0, 1.1], { ...S, mode: 3, rot: X90, wash: 'wood', amt: 0.85, w: 1.3 });
  add(scope, cyl(0.12, 0.3), [0, 0, -0.95], { ...S, mode: 3, rot: X90, wash: 'wood', amt: 0.85 });
  return {
    root,
    update({ k, act, t }) {
      head.rotation.y = lerp(-2.8, -0.8, k) + (act.s1 || 0) * Math.PI * 2 + Math.sin(t * 0.3) * 0.08;
      scope.rotation.x = -0.08 - 0.22 * Math.sin((act.s1 || 0) * Math.PI);
    },
  };
}

/* Design: a drawing board, with the page appearing under the pencil. */
function board({ add, group, lines }) {
  const root = group();
  const D = { part: 's2', w: 1.2 };
  [-1.7, 1.7].forEach((x) => {
    add(root, ...rod([x, 0, 1.25], [x, 2.5, -0.65], 0.13), { ...D, wash: 'wood', amt: 0.7 });
    add(root, ...rod([x, 0, -1.25], [x, 1.75, 0.6], 0.13), { ...D, wash: 'wood', amt: 0.7 });
  });
  add(root, box(3.4, 0.11, 0.11), [0, 0.95, -0.22], { ...D, wash: 'wood', amt: 0.7 });
  const top = group(root);
  top.position.set(0, 2.35, 0);
  top.rotation.x = 0.62;
  add(top, box(5, 0.16, 3.3), [0, 0, 0], { ...D, wash: 'wood', amt: 0.5, w: 1.5 });
  add(top, box(4.2, 0.02, 2.75), [0, 0.095, 0], { ...D, w: 1, over: 0 });
  const y = 0.125;
  const box2 = (x, z, w, h) => [[x, z], [x + w, z], [x + w, z + h], [x, z + h], [x, z]];
  const strokes = [
    box2(-1.8, -1.15, 3.6, 2.3), [[-1.8, -0.85], [1.8, -0.85]],
    [[-1.55, -0.5], [-0.2, -0.5]], [[-1.55, -0.3], [-0.5, -0.3]], [[-1.55, -0.1], [-0.8, -0.1]],
    box2(0.15, -0.65, 1.4, 0.85),
    box2(-1.55, 0.4, 0.92, 0.55), box2(-0.46, 0.4, 0.92, 0.55), box2(0.63, 0.4, 0.92, 0.55),
    Array.from({ length: 25 }, (_, i) => [0.85 + Math.cos(Math.PI - (i / 24) * Math.PI) * 0.3, 0.2 - Math.sin((i / 24) * Math.PI) * 0.3]),
  ];
  const seg = [];
  strokes.forEach((st) => {
    for (let i = 1; i < st.length; i += 1) {
      const [a, b] = [st[i - 1], st[i]];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1));
      for (let j = 0; j < n; j += 1) seg.push(lerp(a[0], b[0], j / n), y, lerp(a[1], b[1], j / n), lerp(a[0], b[0], (j + 1) / n), y, lerp(a[1], b[1], (j + 1) / n));
    }
  });
  const count = seg.length / 6;
  const drawing = lines(top, seg, 1.9);
  const tee = group(top);
  add(tee, box(4.9, 0.05, 0.22), [0.1, 0.14, 0], { ...D, wash: 'copper', amt: 0.55 });
  add(tee, box(0.24, 0.12, 0.95), [-2.55, 0.12, 0], { ...D, wash: 'copper', amt: 0.75 });
  const pencil = group(top);
  add(pencil, new THREE.CylinderGeometry(0.075, 0.075, 1.25, 6), [0, 0.86, 0], { ...D, mode: 3, wash: 'brick', amt: 0.9, over: 0 });
  add(pencil, new THREE.ConeGeometry(0.075, 0.24, 6).rotateX(Math.PI), [0, 0.12, 0], { ...D, mode: 3, wash: 'wood', amt: 0.8, over: 0, w: 1 });
  pencil.rotation.set(0.1, 0, -0.55);
  return {
    root,
    update({ k, act }) {
      const a = act.s2 || 0;
      // On hover the page is drawn again from the first line.
      const p = a > 0.001 && a < 0.999 ? a : clamp(k * 1.25 - 0.2);
      const n = Math.max(1, Math.round(p * count));
      drawing.geometry.instanceCount = n;
      const i = (n - 1) * 6 + 3;
      pencil.position.set(seg[i], y, seg[i + 2]);
      tee.position.z = lerp(1.35, seg[i + 2] + 0.16, 0.85);
    },
  };
}

/* Build: a tower crane setting the last piece into the page. */
function crane({ add, group, lines }) {
  const root = group();
  const C = { part: 's3', w: 1.1 };
  const [mx, mz, mh] = [-2.3, -0.7, 5.2];
  add(root, box(1.3, 0.24, 1.3), [mx, 0.12, mz], { ...C, wash: 'stone', amt: 0.7 });
  const e = 0.27;
  [[-e, -e], [e, -e], [e, e], [-e, e]].forEach(([x, z]) => add(root, box(0.07, mh, 0.07), [mx + x, mh / 2 + 0.2, mz + z], { ...C, wash: 'wood', amt: 0.75, over: 0, w: 0.9 }));
  const lat = [];
  for (let i = 0; i < 9; i += 1) {
    const [y0, y1] = [0.35 + i * 0.55, 0.9 + i * 0.55];
    const s = i % 2 ? 1 : -1;
    lat.push(mx - e * s, y0, mz + e, mx + e * s, y1, mz + e, mx + e, y0, mz + e * s, mx + e, y1, mz - e * s, mx - e, y1, mz + e, mx + e, y1, mz + e, mx + e, y1, mz + e, mx + e, y1, mz - e);
  }
  lines(root, lat, 1);
  const jib = group(root);
  jib.position.set(mx, mh + 0.2, mz);
  add(jib, box(0.8, 0.7, 0.8), [0, 0.2, 0], { ...C, wash: 'brick', amt: 0.85, w: 1.3 });
  [[0.1, 0], [0.1, 0.42]].forEach(([y, z]) => add(jib, box(5.6, 0.07, 0.07), [2.5, y, z - 0.2], { ...C, wash: 'wood', amt: 0.75, over: 0 }));
  add(jib, box(5.4, 0.07, 0.07), [2.4, 0.55, 0], { ...C, wash: 'wood', amt: 0.75, over: 0 });
  add(jib, box(1.5, 0.1, 0.5), [-1.1, 0.1, 0], { ...C, wash: 'wood', amt: 0.75 });
  add(jib, box(0.6, 0.8, 0.6), [-1.6, -0.3, 0], { ...C, wash: 'stone', amt: 0.8 });
  const web = [];
  for (let i = 0; i < 12; i += 1) {
    const x = 0.4 + i * 0.4;
    web.push(x, 0.1, 0.22, x + 0.2, 0.55, 0, x + 0.2, 0.55, 0, x + 0.4, 0.1, 0.22);
  }
  web.push(0, 1.3, 0, 4.6, 0.55, 0, 0, 1.3, 0, -1.6, 0.15, 0, 0, 0.55, 0, 0, 1.3, 0);
  lines(jib, web, 1);
  // The page going up
  const pg = group(root);
  pg.position.set(0.95, 0, 0.35);
  add(pg, slab(3.9, 3.0, 0.22, [rectHole(0, 0.16, 3.58, 2.3)]), [0, 0.1, 0], { ...C, w: 1.5 });
  add(pg, box(3.6, 0.26, 0.05), [0, 2.82, 0.12], { ...C, wash: 'copper', amt: 0.7, over: 0 });
  const cells = [[-1.2, 0.72, 'copper'], [0, 0.72, 'stone'], [1.2, 0.72, 'copper'], [-1.2, 1.88, 'brick'], [0, 1.88, 'stone'], [1.2, 1.88, 'brick']];
  const tiles = cells.map(([x, y0, wash]) => {
    const g = group(pg);
    add(g, box(1.12, 1.08, 0.3), [x, y0 + 0.08, 0], { ...C, wash, amt: 0.75, over: 0.05, w: 1.2 });
    return g;
  });
  const cable = lines(root, [2.15, 0, 0.35, 2.15, 1, 0.35], 1.2);
  const jibY = mh + 0.3;
  return {
    root,
    update({ k, act, t }) {
      tiles.forEach((g, i) => {
        if (i === 5) return;
        const s = clamp(k * 2.2 - i * 0.24);
        g.visible = s > 0.01;
        g.position.z = (1 - s) * 1.6;
      });
      const d = act.s3 || 0;
      const lift = lerp(1.55 + Math.sin(t * 0.8) * 0.05, 0, d);
      tiles[5].position.y = lift;
      const y0 = 2.5 + lift;
      cable.position.y = y0;
      cable.scale.y = Math.max(0.01, jibY - y0);
    },
  };
}

/* Launch: the rocket every engineer draws at least once. */
function rocket({ add, group, lines, profile }) {
  const root = group();
  const R = { part: 's4', w: 1.2 };
  add(root, cyl(1.9, 0.2), [0, 0.1, 0], { ...R, mode: 1, r: 1.9, sil: [1.9, 1.9, 0.2], wash: 'stone', amt: 0.7, w: 1.4 });
  add(root, cyl(1.4, 0.16), [0, 0.28, 0], { ...R, mode: 1, r: 1.4, sil: [1.4, 1.4, 0.16], wash: 'stone', amt: 0.7 });
  const ship = group(root);
  const shape = [];
  for (let i = 0; i <= 26; i += 1) {
    const u = i / 26;
    shape.push([0.86 * Math.sin(Math.PI * (0.18 + u * 0.82)) ** 0.8 * (u > 0.999 ? 0 : 1), 0.75 + u * 4.5]);
  }
  add(ship, new THREE.LatheGeometry(shape.map(([r, y]) => new THREE.Vector2(r, y)), 72), [0, 0, 0], { ...R, mode: 1, r: 0.86, w: 1.5, over: 0 });
  profile(ship, shape, 1.6);
  const at = (y) => shape.reduce((m, p) => (Math.abs(p[1] - y) < Math.abs(m[1] - y) ? p : m))[0];
  [[1.55, 0.2, 'brick'], [3.95, 0.14, 'brick']].forEach(([y, h, wash]) => add(ship, new THREE.CylinderGeometry(at(y + h / 2) + 0.03, at(y - h / 2) + 0.03, h, 64, 1, true), [0, y, 0], { ...R, mode: 1, r: 0.86, wash, amt: 0.9, w: 1.1 }));
  const nose = shape.filter(([, y]) => y > 4.35).map(([r, y]) => [r + 0.02, y]);
  add(ship, new THREE.LatheGeometry(nose.map(([r, y]) => new THREE.Vector2(r, y)), 48), [0, 0, 0], { ...R, mode: 1, r: 0.6, wash: 'brick', amt: 0.9, w: 1.2 });
  add(ship, tube(0.27, 0.38, 0.12), [0, 3.05, 0.84], { ...R, mode: 3, rot: X90, wash: 'wood', amt: 0.9, w: 1.2 });
  add(ship, cyl(0.27, 0.06), [0, 3.05, 0.84], { ...R, mode: 3, rot: X90, wash: 'copper', amt: 0.9, w: 1 });
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    const g = plate([[0.6, 1.9], [1.45, 1.0], [1.45, 0.38], [0.55, 0.95]], 0.09).rotateY(-a);
    add(ship, g, [0, 0, 0], { ...R, wash: 'copper', amt: 0.8, w: 1.3, over: 0 });
  }
  add(ship, cyl(0.5, 0.24, 0.4), [0, 0.68, 0], { ...R, mode: 1, r: 0.45, sil: [0.5, 0.4, 0.24], wash: 'wood', amt: 0.8 });
  const fire = group(ship);
  fire.position.y = 0.56;
  [[0.42, 1.35, 'brick'], [0.24, 0.85, 'wood']].forEach(([r, h, wash], i) => add(fire, new THREE.ConeGeometry(r, h, 40).rotateX(Math.PI), [0, -h / 2, i * 0.22], { ...R, mode: 3, wash, amt: 1, w: 1.3 }));
  // Gantry
  const tower = group(root);
  [[-2.25, 0.3], [-1.75, 0.3], [-1.75, -0.2], [-2.25, -0.2]].forEach(([x, z]) => add(tower, box(0.07, 4.4, 0.07), [x, 2.2, z], { ...R, wash: 'wood', amt: 0.75, over: 0, w: 0.9 }));
  const lat = [];
  for (let i = 0; i < 8; i += 1) {
    const [y0, y1] = [0.1 + i * 0.54, 0.64 + i * 0.54];
    lat.push(i % 2 ? -2.25 : -1.75, y0, 0.33, i % 2 ? -1.75 : -2.25, y1, 0.33, -2.25, y1, 0.33, -1.75, y1, 0.33);
  }
  lines(tower, lat, 1);
  const arm = group(tower);
  arm.position.set(-1.75, 3.3, 0.05);
  add(arm, box(1.0, 0.1, 0.3), [0.5, 0, 0], { ...R, wash: 'wood', amt: 0.8 });
  return {
    root,
    update({ k, act, t }) {
      const a = act.s4 || 0;
      arm.rotation.y = lerp(0, 1.5, clamp(a * 3));
      ship.position.y = 1.25 * clamp(a * 1.3 - 0.2) ** 2 + lerp(-0.12, 0, k);
      fire.visible = a > 0.05;
      fire.scale.set(1, Math.max(0.01, a * (0.92 + Math.sin(t * 5) * 0.08)), 1);
    },
  };
}

/* Four instruments for four ground rules, standing on one long bench. */
function instruments({ add, group, lines }) {
  const bench = (root) => lines(root, [-9, 0, 0, 9, 0, 0], 1.5);

  const caliper = group();
  bench(caliper);
  const A = { part: 'g1', w: 1.2 };
  add(caliper, box(4.9, 0.42, 0.14), [0, 3.35, 0], { ...A, w: 1.5 });
  const tk = [];
  for (let i = 0; i <= 44; i += 1) tk.push(-2.2 + i * 0.1, 3.16, 0.08, -2.2 + i * 0.1, 3.16 + (i % 10 ? (i % 5 ? 0.1 : 0.15) : 0.24), 0.08);
  lines(caliper, tk, 0.8);
  add(caliper, plate([[0, 0], [0.62, 0], [0.62, -0.55], [0.16, -2.0], [0, -2.0]].map(([x, y]) => [x - 1.95, y]), 0.16), [0, 3.16, 0], { ...A, wash: 'copper', amt: 0.75, w: 1.4, over: 0 });
  add(caliper, box(0.5, 0.8, 0.2), [-2.2, 3.4, 0], { ...A, wash: 'copper', amt: 0.75, over: 0.05 });
  const jaw = group(caliper);
  add(jaw, plate([[0, 0], [-0.62, 0], [-0.62, -0.55], [-0.16, -2.0], [0, -2.0]].map(([x, y]) => [x + 0.8, y]), 0.16), [0, 3.16, 0], { ...A, wash: 'copper', amt: 0.75, w: 1.4, over: 0 });
  add(jaw, box(1.3, 0.66, 0.24), [0.75, 3.38, 0], { ...A, wash: 'copper', amt: 0.55, over: 0.05 });
  add(jaw, cyl(0.12, 0.2), [0.9, 3.8, 0], { ...A, mode: 1, r: 0.12, sil: [0.12, 0.12, 0.2], wash: 'wood', amt: 0.9 });
  const cy = 1.72;
  add(caliper, new THREE.SphereGeometry(0.76, 56, 36), [-1.03, cy, 0], { ...A, mode: 2, r: 0.76, ball: 0.76, wash: 'brick', amt: 0.8, w: 1.5 });
  add(caliper, cyl(0.55, 0.62, 0.36), [-1.03, 0.68, 0], { ...A, mode: 1, r: 0.45, sil: [0.55, 0.36, 0.62], wash: 'wood', amt: 0.7 });
  add(caliper, cyl(0.85, 0.36), [-1.03, 0.18, 0], { ...A, mode: 1, r: 0.85, sil: [0.85, 0.85, 0.36], wash: 'wood', amt: 0.7 });

  const watch = group();
  bench(watch);
  const B = { part: 'g2', w: 1.2 };
  add(watch, box(2.0, 0.3, 1.1), [0, 0.15, 0], { ...B, wash: 'wood', amt: 0.7, w: 1.4 });
  const wy = 2.05;
  add(watch, cyl(1.72, 0.42), [0, wy, 0], { ...B, mode: 3, rot: X90, wash: 'wood', amt: 0.75, w: 1.6 });
  add(watch, tube(1.45, 1.72, 0.12), [0, wy, 0.24], { ...B, mode: 3, rot: X90, wash: 'wood', amt: 0.9, w: 1.2 });
  add(watch, cyl(1.45, 0.04), [0, wy, 0.21], { ...B, mode: 3, rot: X90, w: 1 });
  const wt = [];
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const q = i % 5 ? 1.27 : 1.1;
    wt.push(Math.sin(a) * 1.37, wy + Math.cos(a) * 1.37, 0.25, Math.sin(a) * q, wy + Math.cos(a) * q, 0.25);
  }
  lines(watch, wt, 1.1);
  add(watch, cyl(0.2, 0.34), [0, wy + 1.88, 0], { ...B, mode: 1, r: 0.2, sil: [0.2, 0.2, 0.34], wash: 'wood', amt: 0.9 });
  const crown = group(watch);
  add(crown, cyl(0.3, 0.26), [0, wy + 2.16, 0], { ...B, mode: 1, r: 0.3, sil: [0.3, 0.3, 0.26], wash: 'brick', amt: 0.9 });
  const hand = group(watch);
  hand.position.set(0, wy, 0.3);
  add(hand, plate([[-0.06, -0.3], [0.06, -0.3], [0.015, 1.25], [-0.015, 1.25]], 0.03), [0, 0, 0], { ...B, mode: 3, wash: 'brick', amt: 1, over: 0 });
  add(watch, cyl(0.12, 0.08), [0, wy, 0.34], { ...B, mode: 3, rot: X90, wash: 'wood', amt: 1 });

  const scales = group();
  bench(scales);
  const C = { part: 'g3', w: 1.2 };
  add(scales, box(2.0, 0.24, 1.3), [0, 0.12, 0], { ...C, wash: 'wood', amt: 0.7, w: 1.4 });
  add(scales, cyl(0.11, 3.5), [0, 1.98, 0], { ...C, mode: 1, r: 0.11, sil: [0.11, 0.11, 3.5], wash: 'wood', amt: 0.85 });
  add(scales, new THREE.SphereGeometry(0.17, 24, 16), [0, 3.95, 0.1], { ...C, mode: 2, r: 0.17, ball: 0.17, wash: 'brick', amt: 0.9 });
  const beam = group(scales);
  beam.position.y = 3.6;
  add(beam, plate([[-2.05, -0.03], [0, -0.13], [2.05, -0.03], [2.05, 0.05], [0, 0.2], [-2.05, 0.05]], 0.12), [0, 0, 0], { ...C, wash: 'copper', amt: 0.8, w: 1.4, over: 0 });
  const pans = [-1, 1].map((s) => {
    const g = group(scales);
    lines(g, [0, 0, 0, -0.72, -1.65, 0, 0, 0, 0, 0.72, -1.65, 0, 0, 0, 0, 0, -1.65, 0.7], 0.9);
    add(g, cyl(0.6, 0.12, 0.78), [0, -1.7, 0], { ...C, mode: 1, r: 0.7, sil: [0.6, 0.78, 0.12], wash: 'copper', amt: 0.8 });
    if (s < 0) add(g, box(0.62, 0.62, 0.62), [0, -1.33, 0], { ...C, wash: 'brick', amt: 0.85, over: 0.05 });
    else [0, 1, 2, 3].forEach((i) => add(g, cyl(0.34, 0.11), [(i % 2) * 0.05, -1.58 + i * 0.125, 0], { ...C, mode: 1, r: 0.34, sil: [0.34, 0.34, 0.11], wash: 'wood', amt: 0.95, w: 1 }));
    return g;
  });

  const level = group();
  bench(level);
  const E = { part: 'g4', w: 1.2 };
  add(level, box(0.9, 1.0, 0.9), [-1.5, 0.5, 0], { ...E, wash: 'stone', amt: 0.7 });
  add(level, box(0.9, 1.0, 0.9), [1.5, 0.5, 0], { ...E, wash: 'stone', amt: 0.7 });
  const bar = group(level);
  bar.position.set(-1.95, 1.0, 0);
  add(bar, box(4.9, 1.0, 0.62), [1.95, 0.5, 0], { ...E, wash: 'wood', amt: 0.7, w: 1.6 });
  add(bar, box(1.75, 0.5, 0.04), [1.95, 0.6, 0.32], { ...E, over: 0.05 });
  add(bar, box(1.3, 0.26, 0.06), [1.95, 0.6, 0.35], { ...E, wash: 'copper', amt: 0.8, over: 0 });
  lines(bar, [1.68, 0.44, 0.4, 1.68, 0.76, 0.4, 2.22, 0.44, 0.4, 2.22, 0.76, 0.4], 1.3);
  [0.35, 3.55].forEach((x) => add(bar, cyl(0.28, 0.05), [x, 0.5, 0.32], { ...E, mode: 3, rot: X90, w: 1.1 }));
  const bubble = group(bar);
  add(bubble, new THREE.SphereGeometry(0.105, 24, 16).scale(1.7, 1, 0.6), [1.95, 0.62, 0.42], { ...E, mode: 3, wash: 'none', w: 1.1 });
  const br = [];
  for (let i = 0; i < 32; i += 1) {
    const [a, b] = [(i / 32) * Math.PI * 2, ((i + 1) / 32) * Math.PI * 2];
    br.push(1.95 + Math.cos(a) * 0.18, 0.62 + Math.sin(a) * 0.105, 0.5, 1.95 + Math.cos(b) * 0.18, 0.62 + Math.sin(b) * 0.105, 0.5);
  }
  lines(bubble, br, 1.2);

  return {
    caliper: { root: caliper, update({ k, act }) { jaw.position.x = lerp(lerp(1.5, 0.75, k), -1.07, act.g1 || 0); } },
    watch: {
      root: watch,
      update({ k, act, t }) {
        const a = act.g2 || 0;
        hand.rotation.z = -(lerp(0, 0.9, k) + t * 0.105 + a * Math.PI * 4);
        crown.position.y = -0.1 * Math.sin(clamp(a * 2) * Math.PI);
      },
    },
    scales: {
      root: scales,
      update({ k, act, t }) {
        const r = lerp(0.2, 0, act.g3 || 0) * k + Math.sin(t * 0.7) * 0.006;
        beam.rotation.z = r;
        pans.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * 2.0 * Math.cos(r), 3.6 + s * 2.0 * Math.sin(r), 0); });
      },
    },
    level: {
      root: level,
      update({ k, act }) {
        const a = lerp(0.12 * k, 0, act.g4 || 0);
        bar.rotation.z = a;
        bubble.position.x = a * 3.6;
      },
    },
  };
}

/* The post box: your letter goes in as the form is filled. */
function postbox({ add, group, lines }) {
  const root = group();
  const P = { part: 'post', w: 1.3 };
  add(root, box(0.4, 2.0, 0.4), [0, 1.0, -0.4], { ...P, wash: 'wood', amt: 0.75 });
  add(root, box(1.5, 0.14, 2.6), [0, 2.05, -0.3], { ...P, wash: 'wood', amt: 0.75 });
  const s = new THREE.Shape();
  s.moveTo(-1.05, 0);
  s.lineTo(1.05, 0);
  s.lineTo(1.05, 0.95);
  s.absarc(0, 0.95, 1.05, 0, Math.PI, false);
  s.lineTo(-1.05, 0);
  add(root, new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 36 }), [0, 2.12, -1.9], { ...P, wash: 'copper', amt: 0.85 });
  const pts = [[1.05, 0], [1.05, 0.95]];
  for (let i = 1; i <= 30; i += 1) pts.push([Math.cos((i / 30) * Math.PI) * 1.05, 0.95 + Math.sin((i / 30) * Math.PI) * 1.05]);
  pts.push([-1.05, 0]);
  const inner = [[-0.95, 0.1], [-0.95, 0.95]];
  for (let i = 1; i <= 30; i += 1) inner.push([-Math.cos((i / 30) * Math.PI) * 0.95, 0.95 + Math.sin((i / 30) * Math.PI) * 0.95]);
  inner.push([0.95, 0.1], [-0.95, 0.1]);
  const body = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? body.lineTo(x, y) : body.moveTo(x, y)));
  body.closePath();
  const cut = new THREE.Path();
  inner.forEach(([x, y], i) => (i ? cut.lineTo(x, y) : cut.moveTo(x, y)));
  body.holes = [cut];
  add(root, new THREE.ExtrudeGeometry(body, { depth: 2.8, bevelEnabled: false }), [0, 2.12, -1.8], { ...P, wash: 'copper', amt: 0.85, w: 1.6 });
  const door = group(root);
  door.position.set(0, 2.14, 1.02);
  add(door, new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 36 }), [0, 0, 0], { ...P, wash: 'copper', amt: 0.85, w: 1.5 });
  add(door, box(0.5, 0.12, 0.1), [0, 1.5, 0.13], { ...P, wash: 'wood', amt: 1, over: 0 });
  const flag = group(root);
  flag.position.set(1.12, 2.9, -0.2);
  add(flag, box(0.06, 1.3, 0.12), [0, 0.6, 0], { ...P, wash: 'brick', amt: 1, over: 0 });
  add(flag, box(0.06, 0.45, 0.75), [0, 1.05, -0.36], { ...P, wash: 'brick', amt: 1, over: 0.05 });
  const letter = group(root);
  add(letter, box(1.5, 0.95, 0.07), [0, 0, 0], { ...P, wash: 'none', w: 1.5, over: 0.05 });
  lines(letter, [-0.75, 0.47, 0.045, 0, -0.08, 0.045, 0, -0.08, 0.045, 0.75, 0.47, 0.045, -0.75, -0.47, 0.045, -0.2, 0.06, 0.045, 0.75, -0.47, 0.045, 0.2, 0.06, 0.045], 1.2);
  add(letter, cyl(0.13, 0.04), [0, -0.05, 0.05], { ...P, mode: 3, rot: X90, wash: 'brick', amt: 1, w: 1 });
  const rnd = dice(41);
  const tufts = [];
  for (let i = 0; i < 6; i += 1) {
    const g = group(root);
    const a = (i / 6) * Math.PI * 2;
    g.position.set(Math.cos(a) * 0.7, 0, -0.4 + Math.sin(a) * 0.6);
    tuft(add, g, rnd, 7, 0.75);
    tufts.push(g);
  }
  return {
    root,
    update({ k, act, t, wind }) {
      const fill = act.fill || 0;
      const sent = act.sent || 0;
      door.rotation.x = lerp(1.75, 0, clamp(sent * 2 - 1)) * clamp(k * 1.4);
      letter.position.set(0, 2.75 + (1 - fill) * 0.25 + Math.sin(t * 0.8) * 0.03 * (1 - sent), lerp(lerp(3.9, 1.7, fill), -0.4, clamp(sent * 2)));
      letter.rotation.y = 0.18 * (1 - fill);
      flag.rotation.x = lerp(1.5, 0, clamp(sent * 2 - 1));
      flag.rotation.x -= (act.post || 0) * 0.35 * (1 - sent);
      tufts.forEach((g, i) => { g.rotation.z = wind + Math.sin(t * 0.9 + i) * 0.045; });
    },
  };
}

export function buildModels() {
  const kit = createKit();
  const m = {
    computer: computer(kit), lawn: lawn(kit), page: page(kit), desk: desk(kit), engine: engine(kit), upkeep: upkeep(kit),
    survey: survey(kit), board: board(kit), crane: crane(kit), rocket: rocket(kit), ...instruments(kit), postbox: postbox(kit),
  };
  kit.merge();
  return {
    ...kit,
    m,
    sets: {
      hero: ['computer'], manifesto: ['lawn'], web: ['page'], apps: ['desk'], ai: ['engine'], support: ['computer', 'upkeep'],
      s1: ['survey'], s2: ['board'], s3: ['crane'], s4: ['rocket'], g1: ['caliper'], g2: ['watch'], g3: ['scales'], g4: ['level'], contact: ['postbox'],
    },
  };
}
