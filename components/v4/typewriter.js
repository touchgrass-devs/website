import * as THREE from 'three';
import { box, cyl, gear } from './kit';
import { X90, Z90, clamp, dice, lerp, plate, rod, smooth, tuft } from './shapes';

/* The hero: a typewriter that types out a website, standing in the grass. */

// The sheet leaves the platen straight, then curls back towards its top edge.
const [SHEET_W, SHEET_L, LEAN, CURL] = [3.5, 3.9, 0.16, 2.7];
const sheetAt = (() => {
  const n = 160;
  const pts = [[0, 0, LEAN]];
  for (let i = 1; i <= n; i += 1) {
    const v = (i / n) * SHEET_L;
    const a = LEAN + 1.15 * clamp((v - CURL) / (SHEET_L - CURL)) ** 1.6;
    const [y, z] = pts[i - 1];
    pts.push([y + (Math.cos(a) * SHEET_L) / n, z - (Math.sin(a) * SHEET_L) / n, a]);
  }
  return (v) => pts[Math.round(clamp(v / SHEET_L) * n)];
})();
// A patch of the sheet, `off` in front of it.
const patch = (u0, u1, v0, v1, off, back) => {
  const n = Math.max(1, Math.ceil((v1 - v0) / 0.12));
  const pos = [];
  const nor = [];
  const at = (u, v) => {
    const [y, z, a] = sheetAt(v);
    return [u, y + Math.sin(a) * off, z + Math.cos(a) * off, Math.sin(a), Math.cos(a)];
  };
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n];
    const q = [at(u0, a), at(u1, a), at(u1, b), at(u0, b)];
    (back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]).forEach((k) => {
      pos.push(q[k][0], q[k][1], q[k][2]);
      nor.push(0, (back ? -1 : 1) * q[k][3], (back ? -1 : 1) * q[k][4]);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
};

export function typewriter({ add, group, lines }) {
  const root = group();
  const C = { clip: 'low' };

  // ---- Frame
  [-2.3, 2.3].forEach((x) => [-1.95, 1.95].forEach((z) => add(root, cyl(0.24, 0.24), [x, 0.12, z], { ...C, mode: 1, r: 0.24, wash: 'slate', amt: 0.9, w: 1 })));
  add(root, box(5.5, 0.26, 4.8), [0, 0.37, 0], { ...C, wash: 'copper', amt: 0.9, w: 1.5 });
  add(root, box(4.9, 0.06, 4.4), [0, 0.53, 0], { ...C, wash: 'slate', amt: 0.6, w: 0.8, over: 0 });
  const port = new THREE.Path();
  port.absarc(-0.85, 1.42, 0.62, 0, Math.PI * 2, true);
  const side = [[2.35, 0.5], [2.35, 0.98], [0.86, 1.66], [0.5, 2.36], [-1.75, 2.6], [-2.3, 2.25], [-2.3, 0.5]];
  [-2.56, 2.56].forEach((x) => add(root, plate(side, 0.2, [port.clone()]), [x, 0, 0], { ...C, rot: [0, -Math.PI / 2, 0], wash: 'copper', amt: 0.9, w: 1.6, over: 0.1 }));
  [2.66, 2.68].forEach((x, i) => lines(root, ringPts(i ? 0.72 : 0.67, x, 1.42, -0.85), 0.9, 'low'));
  add(root, box(4.92, 1.75, 0.12), [0, 1.38, -2.2], { ...C, wash: 'copper', amt: 0.9 });
  add(root, box(5.0, 0.46, 0.14), [0, 0.74, 2.3], { ...C, wash: 'copper', amt: 0.9, w: 1.4 });
  add(root, box(1.5, 0.24, 0.04), [0, 0.74, 2.4], { ...C, wash: 'wood', amt: 0.9, w: 1, over: 0.04 });
  lines(root, [-0.42, 0.81, 2.43, -0.3, 0.74, 2.43, -0.3, 0.74, 2.43, -0.42, 0.67, 2.43, -0.18, 0.67, 2.43, 0.12, 0.67, 2.43], 1.8, 'low');

  // Works, seen through the ports
  const works = [[0.56, 16, -0.98, 1.36, 1], [0.3, 9, -0.2, 1.78, -1.78]].map(([r, n, z, y, s]) => {
    const g = group(root);
    g.position.set(2.32, y, z);
    g.userData.s = s;
    add(g, gear(r, n, 0.12).rotateY(Math.PI / 2), [0, 0, 0], { ...C, mode: 3, wash: 'wood', amt: 0.9, w: 1, over: 0 });
    return g;
  });

  // ---- Keyboard: four rows on stems, rising to the back
  const bed = (z) => 0.92 + (2.0 - z) * 0.46;
  add(root, box(4.88, 0.05, 1.75), [0, bed(1.4) - 0.06, 1.4], { ...C, rot: [0.43, 0, 0], wash: 'slate', amt: 0.75, w: 0.9, over: 0 });
  const key = (parent, x, y, z, red) => {
    add(parent, cyl(0.03, 0.3), [x, y - 0.17, z], { ...C, mode: 3, wash: 'slate', amt: 1, w: 0.8, over: 0 });
    add(parent, cyl(0.165, 0.07), [x, y, z], { ...C, mode: 3, wash: red ? 'brick' : 'none', amt: 1, w: 1.1, over: 0 });
    add(parent, cyl(0.115, 0.012), [x, y + 0.04, z], { ...C, mode: 3, wash: red ? 'brick' : 'none', amt: 0.75, w: 0.7, over: 0 });
  };
  const keys = [];
  const live = { '1,3': 1, '1,4': 1, '1,5': 1, '1,6': 1, '0,2': 0, '2,7': 0, '3,4': 0, '0,8': 0, '2,1': 0, '3,8': 0 };
  for (let r = 0; r < 4; r += 1)
    for (let c = 0; c < 10; c += 1) {
      const z = 1.78 - r * 0.36;
      const at = [-2.02 + c * 0.43 + (r % 2) * 0.17, bed(z) + 0.24, z];
      const red = live[`${r},${c}`];
      if (red === undefined) key(root, ...at);
      else {
        const g = group(root);
        key(g, ...at, red);
        keys.push(g);
      }
    }
  const bar = group(root);
  add(bar, box(2.5, 0.09, 0.2), [0, bed(2.1) + 0.2, 2.1], { ...C, wash: 'stone', amt: 0.8, w: 1.1, over: 0.03 });

  // ---- Front plate, cut away over the type basket
  const front = new THREE.Shape();
  front.moveTo(-2.45, 0);
  front.lineTo(2.45, 0);
  front.lineTo(2.45, 0.62);
  front.lineTo(1.35, 0.62);
  front.absarc(0, 1.95, 1.895, -0.778, -Math.PI + 0.778, true);
  front.lineTo(-2.45, 0.62);
  front.closePath();
  add(root, new THREE.ExtrudeGeometry(front, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }), [0, 1.66, 0.52], { ...C, wash: 'copper', amt: 0.9, w: 1.5, over: 0.06 });

  // ---- Type basket: nineteen bars resting in a fan
  add(root, cyl(1.24, 0.06), [0, 1.8, -0.22], { ...C, mode: 3, wash: 'slate', amt: 0.85, w: 1 });
  add(root, cyl(0.3, 0.22), [0, 1.9, -0.26], { ...C, mode: 1, r: 0.3, wash: 'wood', amt: 0.85, w: 1 });
  const bars = [];
  for (let i = 0; i < 19; i += 1) {
    const a = (Math.PI * (i + 1)) / 20;
    const [x, z] = [Math.cos(a), Math.sin(a)];
    const S = { ...C, mode: 3, wash: 'stone', amt: 0.9, w: 0.9, over: 0 };
    if (i % 3) {
      // Only every third bar strikes; the others belong to the frame.
      const rot = [0, Math.atan2(x, z), 0];
      add(root, box(0.035, 0.05, 0.84), [x * 0.72, 2.0, -0.26 + z * 0.72], { ...S, rot });
      add(root, box(0.09, 0.15, 0.1), [x * 1.16, 2.03, -0.26 + z * 1.16], { ...S, rot });
      continue;
    }
    const hinge = group(root);
    hinge.position.set(x * 0.3, 2.0, -0.26 + z * 0.3);
    hinge.rotation.y = Math.atan2(x, z);
    const g = group(hinge);
    add(g, box(0.035, 0.05, 0.84), [0, 0, 0.42], S);
    add(g, box(0.09, 0.15, 0.1), [0, 0.03, 0.86], S);
    bars.push(g);
  }

  // ---- Ribbon
  const spools = [-1.85, 1.85].map((x) => {
    add(root, box(1.25, 0.08, 1.9), [x, 2.4, -0.62], { ...C, wash: 'copper', amt: 0.9, w: 1.2, over: 0.05 });
    const g = group(root);
    g.position.set(x, 2.44, -0.36);
    add(g, cyl(0.5, 0.2), [0, 0.13, 0], { ...C, mode: 1, r: 0.5, sil: [0.5, 0.5, 0.2], wash: 'brick', amt: 0.95, w: 1 });
    add(g, cyl(0.56, 0.04), [0, 0.25, 0], { ...C, mode: 3, wash: 'wood', amt: 0.95, w: 1.2 });
    [0, 1, 2].forEach((i) => add(g, box(0.07, 0.03, 0.8), [0, 0.28, 0], { ...C, rot: [0, (i * Math.PI) / 3, 0], mode: 3, wash: 'stone', amt: 1, w: 0.8, over: 0 }));
    add(g, cyl(0.09, 0.14), [0, 0.32, 0], { ...C, mode: 3, wash: 'slate', amt: 1, w: 0.9 });
    return g;
  });
  [-1, 1].forEach((s) => add(root, ...rod([s * 1.38, 2.6, -0.24], [s * 0.2, 2.86, -0.5], 0.06), { ...C, mode: 3, wash: 'brick', amt: 0.95, w: 0.9, over: 0 }));
  add(root, box(0.44, 0.3, 0.05), [0, 2.82, -0.5], { ...C, wash: 'wood', amt: 0.9, w: 1, over: 0.03 });

  // ---- Carriage
  add(root, box(5.1, 0.16, 0.5), [0, 2.6, -1.1], { ...C, wash: 'slate', amt: 0.9, w: 1.2 });
  const car = group(root);
  const [py, pz, pr] = [3.1, -1.05, 0.37];
  add(car, box(5.3, 0.1, 0.72), [0, 2.74, pz], { ...C, wash: 'stone', amt: 0.8, w: 1.2 });
  [-2.62, 2.62].forEach((x) => add(car, plate([[-0.52, -0.42], [0.46, -0.42], [0.46, 0.06], [0.18, 0.44], [-0.36, 0.44], [-0.52, 0.2]], 0.12), [x, py, pz], { ...C, rot: [0, -Math.PI / 2, 0], wash: 'copper', amt: 0.9, w: 1.3, over: 0.05 }));
  add(car, cyl(pr, 5.1), [0, py, pz], { ...C, rot: Z90, mode: 3, wash: 'slate', amt: 0.95, w: 1.3 });
  lines(car, [1, -1].flatMap((s) => [-2.55, py + s * pr * 0.878, pz - s * pr * 0.479, 2.55, py + s * pr * 0.878, pz - s * pr * 0.479]), 1.3, 'low');
  const roll = group(car);
  roll.position.set(0, py, pz);
  [-2.98, 2.98].forEach((x) => {
    add(roll, new THREE.CylinderGeometry(0.3, 0.3, 0.34, 12), [x, 0, 0], { ...C, rot: Z90, mode: 3, wash: 'slate', amt: 0.95, w: 1.1, over: 0 });
    add(roll, cyl(0.12, 0.1), [x + Math.sign(x) * 0.2, 0, 0], { ...C, rot: Z90, mode: 3, wash: 'wood', amt: 1, w: 0.9 });
  });
  add(car, box(4.5, 1.15, 0.05), [0, 3.32, -1.66], { ...C, rot: [-0.3, 0, 0], wash: 'copper', amt: 0.9, w: 1.3, over: 0.06 });
  add(car, ...rod([-2.55, 3.5, pz + 0.34], [2.55, 3.5, pz + 0.34], 0.03, true), { ...C, mode: 3, wash: 'stone', amt: 1, w: 1, over: 0 });
  [-0.95, 0.95].forEach((x) => add(car, cyl(0.09, 0.26), [x, 3.5, pz + 0.34], { ...C, rot: Z90, mode: 3, wash: 'slate', amt: 1, w: 0.9 }));
  const lever = group(car);
  lever.position.set(-2.76, 3.3, pz + 0.2);
  add(lever, ...rod([0, 0, 0], [-0.55, 0.28, 0.75], 0.07), { ...C, mode: 3, wash: 'stone', amt: 1, w: 1, over: 0 });
  add(lever, new THREE.SphereGeometry(0.12, 20, 14), [-0.55, 0.3, 0.78], { ...C, mode: 3, ball: 0.12, wash: 'brick', amt: 1, w: 1 });

  // ---- The sheet, with a website on it. It rises out of the platen, hidden below the clip.
  const sheet = group(car);
  const P = { clip: 'page', mode: 3, over: 0 };
  const hw = SHEET_W / 2;
  add(sheet, patch(-hw, hw, 0, SHEET_L, 0), [0, 0, 0], { ...P, w: 1.5 });
  add(sheet, patch(-hw, hw, 0, SHEET_L, -0.02, true), [0, 0, 0], { ...P, wash: 'stone', amt: 0.7, w: 1.5 });
  const top = SHEET_L;
  const block = (u, d, w, h, wash, amt = 0.9, lw = 1.1, off = 0.025) => add(sheet, patch(u, u + w, top - d - h, top - d, off), [0, 0, 0], { ...P, wash, amt, w: lw });
  const ink = [];
  const line = (pts, off = 0.035) => {
    for (let i = 1; i < pts.length; i += 1) {
      const [[u0, d0], [u1, d1]] = [pts[i - 1], pts[i]];
      const n = Math.max(1, Math.ceil(Math.abs(d1 - d0) / 0.15));
      for (let j = 0; j < n; j += 1)
        [j / n, (j + 1) / n].forEach((k) => {
          const [y, z, a] = sheetAt(top - lerp(d0, d1, k));
          ink.push(lerp(u0, u1, k), y + Math.sin(a) * off, z + Math.cos(a) * off);
        });
    }
  };
  line([[-hw, 0.46], [hw, 0.46]]);
  block(-1.52, 0.17, 0.17, 0.17, 'brick');
  line([[-1.24, 0.26], [-0.7, 0.26]]);
  [0.3, 0.72, 1.14].forEach((u) => line([[u, 0.26], [u + 0.3, 0.26]]));
  block(-1.52, 0.72, 1.5, 0.17, 'slate');
  block(-1.52, 0.99, 1.15, 0.17, 'slate');
  [[1.36, 1.32], [1.52, 1.16], [1.68, 0.8]].forEach(([d, w]) => line([[-1.52, d], [-1.52 + w, d]]));
  block(-1.52, 1.88, 0.66, 0.25, 'brick');
  block(0.2, 0.72, 1.32, 1.4, 'none', 1);
  block(0.62, 0.94, 0.44, 0.4, 'wood', 0.9, 1.1, 0.045);
  const hills = [[0.2, 1.72], [0.52, 1.4], [0.82, 1.66], [1.14, 1.3], [1.52, 1.62]];
  for (let i = 1; i < hills.length; i += 1) {
    const [[u0, d0], [u1, d1]] = [hills[i - 1], hills[i]];
    block(u0, Math.max(d0, d1), u1 - u0, 2.12 - Math.max(d0, d1), 'copper', 0.85, 0.01, 0.045);
  }
  line(hills, 0.06);
  [-1.52, -0.46, 0.6].forEach((u, i) => {
    block(u, 2.42, 0.92, 0.86, ['rose', 'stone', 'copper'][i], 0.6);
    line([[u + 0.12, 2.94], [u + 0.72, 2.94]]);
    line([[u + 0.12, 3.08], [u + 0.56, 3.08]]);
    block(u + 0.12, 2.54, 0.2, 0.2, 'none', 1, 0.9, 0.045);
  });
  lines(sheet, ink, 1.4, 'page');

  // ---- Grass round its feet
  const rnd = dice(19);
  const tufts = [];
  for (let i = 0; i < 13; i += 1) {
    const a = [0.1, 0.5, 0.95, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4, 4.9, 5.4, 5.85][i];
    const r = 3.55 + (rnd() - 0.5) * 0.5;
    const g = group(root);
    g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    tuft(add, g, rnd, 8, 0.85 + rnd() * 0.35);
    tufts.push(g);
  }

  // ---- Typing
  const pick = dice(5);
  const strikes = [];
  let carX = 0.8;
  let goal = 0.8;
  let feed = 0;
  let row = 0;
  let next = 0;
  let left = 0;
  const strike = (t) => {
    strikes.push({ key: Math.floor(pick() * keys.length), bar: Math.floor(pick() * bars.length), t });
    if (strikes.length > 6) strikes.shift();
    goal -= 0.12;
    if (goal < -0.8) {
      goal = 0.8;
      row = row >= 3 ? 0 : row + 1;
    }
  };
  const pulse = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(x * Math.PI));
  let now = 0;
  return {
    root,
    type: () => strike(now), // a key pressed on the visitor's own keyboard
    get awake() { return strikes.some((s) => now - s.t < 0.35) || Math.abs(goal - carX) > 0.01; },
    update({ t, dt, grow, wind }) {
      now = t;
      const writing = grow > 0.01 && grow < 0.99;
      if (dt && t > next && (writing || grow >= 0.99)) {
        if (!writing && !left) {
          left = 5 + Math.floor(pick() * 5);
          next = t + 3.6;
        } else {
          strike(t);
          left = Math.max(0, left - 1);
          next = t + (writing ? 0.12 : left ? 0.17 + pick() * 0.12 : 3.6);
        }
      }
      keys.forEach((g) => { g.position.y = 0; });
      bars.forEach((g) => { g.rotation.x = 0; });
      strikes.forEach((s) => {
        const p = pulse((t - s.t) / 0.3);
        keys[s.key].position.y = Math.min(keys[s.key].position.y, -0.13 * p);
        bars[s.bar].rotation.x = Math.min(bars[s.bar].rotation.x, -1.95 * p);
      });
      carX = lerp(carX, goal, 1 - Math.exp(-dt * (goal > carX ? 5 : 16)));
      feed = lerp(feed, row * 0.14, 1 - Math.exp(-dt * 6));
      car.position.x = carX;
      roll.rotation.x = -feed * 3 - grow * 9;
      lever.rotation.y = -0.5 * clamp((goal - carX) * 1.2);
      spools.forEach((g) => { g.rotation.y = carX * 1.6; });
      works.forEach((g) => { g.rotation.x = carX * 2 * g.userData.s; });
      const out = smooth(clamp(grow)) * SHEET_L - SHEET_L + 0.02 + feed - 0.42 * smooth(clamp(grow));
      sheet.visible = grow > 0.01;
      sheet.position.set(0, 3.02 + out * Math.cos(LEAN), pz + 0.42 - out * Math.sin(LEAN));
      tufts.forEach((g, i) => {
        g.scale.setScalar(Math.max(0.001, smooth(clamp(grow * 2 - (i % 6) * 0.16))));
        g.rotation.z = wind + Math.sin(t * 0.9 + i * 0.8) * 0.045;
      });
    },
  };
}

// A circle in the plane x = const.
function ringPts(r, x, cy, cz) {
  const out = [];
  for (let i = 0; i < 60; i += 1) {
    const [a, b] = [(i / 60) * Math.PI * 2, ((i + 1) / 60) * Math.PI * 2];
    out.push(x, cy + Math.sin(a) * r, cz + Math.cos(a) * r, x, cy + Math.sin(b) * r, cz + Math.cos(b) * r);
  }
  return out;
}
