import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

// Raw hex in, raw hex out: the stage renders without colour conversion.
export const raw = (hex) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);

const WASH = { none: 0xe8ddc3, stone: 0xd9c9a3, copper: 0x5f9c8b, wood: 0xd3a04a, brick: 0xc4674a, rose: 0xcf8570, slate: 0x54483c };

const vert = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
#include <clipping_planes_pars_vertex>
attribute vec3 aLocal; attribute vec2 aMode; attribute vec4 aWash;
varying vec3 vWP; varying vec3 vN; varying vec3 vL; varying vec2 vMode; varying vec4 vWash;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <clipping_planes_vertex>
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  #include <shadowmap_vertex>
  vWP = worldPosition.xyz;
  vL = aLocal;
  vMode = aMode;
  vWash = aWash;
  vN = normalize(mat3(modelMatrix) * normal);
}`;

// Tone is carried by ruled lines whose weight follows the light, as on an engraved plate.
const frag = /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <clipping_planes_pars_fragment>
uniform vec3 uInk, uPaper, uRose, uHotCol, uSun;
uniform float uCalm, uFocus, uHot, uSpace, uCutY, uCutZ, uDark;
varying vec3 vWP; varying vec3 vN; varying vec3 vL; varying vec2 vMode; varying vec4 vWash;
float rule(float c, float k) {
  float aa = fwidth(c);
  float d = abs(fract(c / uSpace) - 0.5) * uSpace;
  float w = k * uSpace * 0.5;
  return k < 0.02 ? 0.0 : smoothstep(-aa * 0.7, aa * 0.7, w - d);
}
void main() {
  #include <clipping_planes_fragment>
  if (!gl_FrontFacing) {
    // Looking into a cut solid: masonry in section, in rose, as the old draughtsmen coloured it.
    gl_FragColor = vec4(uRose, 1.0);
    return;
  }
  vec3 n = normalize(vN);
  float sh = getShadowMask();
  float lit = max(dot(n, uSun), 0.0) * sh;
  float tone = smoothstep(0.42, 1.0, 1.0 - lit);
  vec3 a = abs(n);
  float c = vWP.y;
  if (vMode.x > 1.5) c = asin(clamp(vL.y / vMode.y, -1.0, 1.0)) * vMode.y;
  else if (vMode.x > 0.5 && a.y < 0.7) c = atan(vL.x, vL.z) * vMode.y;
  else if (a.y > 0.7) c = vWP.x;
  float lines = rule(c, tone * 0.5);
  bool plain = vMode.x > 2.5; // too slim to rule: shaded with a flat wash instead
  float ink = plain ? 0.0 : mix(lines * 0.82, tone * 0.34, uCalm);
  // While one part is in focus, the rest of the drawing loses its colour and fades towards the paper.
  float back = uFocus * (1.0 - uHot);
  vec3 col = mix(uPaper, vWash.rgb, min(1.0, vWash.a * mix(1.0, 1.25, uDark)) * (1.0 - back * 0.86));
  col = mix(col, uHotCol, uHot * 0.1);
  tone *= 1.0 - back * 0.45;
  ink *= 1.0 - back * 0.5;
  col = mix(col, uInk, tone * (plain ? 0.38 : 0.07));
  col = mix(col, uInk, ink);
  float e = max(1.0 - smoothstep(1.0, 2.0, abs(vWP.y - uCutY) / max(fwidth(vWP.y), 1e-5)),
                1.0 - smoothstep(1.0, 2.0, abs(vWP.z - uCutZ) / max(fwidth(vWP.z), 1e-5)));
  col = mix(col, uInk, e);
  gl_FragColor = vec4(col, 1.0);
}`;

const groundFrag = /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <clipping_planes_pars_fragment>
uniform vec3 uInk; uniform float uSpace;
varying vec3 vWP; varying vec3 vN; varying vec3 vL;
void main() {
  float sh = 1.0 - getShadowMask();
  float c = (vWP.x + vWP.z) * 0.7071;
  float aa = fwidth(c);
  float d = abs(fract(c / uSpace) - 0.5) * uSpace;
  float l = smoothstep(-aa * 0.7, aa * 0.7, uSpace * 0.17 - d);
  float a = sh * (l * 0.75 + 0.06);
  if (a < 0.01) discard;
  gl_FragColor = vec4(uInk, a);
}`;

export const flip = (g) => {
  const i = g.index.array;
  for (let k = 0; k < i.length; k += 3) [i[k], i[k + 2]] = [i[k + 2], i[k]];
  const n = g.attributes.normal.array;
  for (let k = 0; k < n.length; k += 1) n[k] = -n[k];
  return g;
};
export const ring = (r0, r1, y, up) => {
  const g = new THREE.RingGeometry(r0, r1, 72).rotateX(-Math.PI / 2).translate(0, y, 0);
  return up ? g : flip(g);
};
export const tube = (r0, r1, h) =>
  mergeGeometries([
    new THREE.CylinderGeometry(r1, r1, h, 72, 1, true),
    flip(new THREE.CylinderGeometry(r0, r0, h, 72, 1, true)),
    ring(r0, r1, h / 2, true),
    ring(r0, r1, -h / 2, false),
  ]);
export const half = (r, seg = 72) => new THREE.SphereGeometry(r, seg, 28, 0, Math.PI * 2, 0, Math.PI / 2);
export const shell = (r0, r1) => mergeGeometries([half(r1), flip(half(r0)), ring(r0, r1, 0, false)]);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (r, h, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 40);

// An arched opening standing on the wall's foot (y0) or a sill.
export const arch = (x, w, y0, h) => {
  const p = new THREE.Path();
  const r = w / 2;
  p.moveTo(x - r, y0);
  p.lineTo(x + r, y0);
  p.lineTo(x + r, y0 + h - r);
  p.absarc(x, y0 + h - r, r, 0, Math.PI, false);
  p.lineTo(x - r, y0);
  return p;
};
export const slab = (w, h, t, holes = []) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  s.holes = holes;
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -t / 2);
};
// A doorway that reaches the floor has to be part of the outline, not a hole.
export const doorWall = (w, h, t, dw, dh, cx = 0) => {
  const r = dw / 2;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(cx - r, 0);
  s.lineTo(cx - r, dh - r);
  s.absarc(cx, dh - r, r, Math.PI, 0, true);
  s.lineTo(cx + r, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -t / 2);
};
export const gear = (r, teeth, t) => {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const q = i % 4 < 2 ? r : r * 0.84;
    if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    else s.moveTo(q, 0);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, r * 0.45, 0, Math.PI * 2, true);
  s.holes = [h];
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -t / 2);
};

// Straight edges run a little past every corner. Curves stay exact.
const OVER = 0.13;
// The same edges as THREE.EdgesGeometry, about ten times faster: points and edges are keyed by number, not by string.
const SHARP = Math.cos((28 * Math.PI) / 180);
const sharpEdges = (geom) => {
  const p = geom.attributes.position.array;
  const ix = geom.index?.array;
  const n = ix ? ix.length : p.length / 3;
  const ids = new Map();
  const id = (i) => {
    const key = ((Math.round(p[i] * 1e4) + 1e5) * 200003 + Math.round(p[i + 1] * 1e4) + 1e5) * 200003 + Math.round(p[i + 2] * 1e4) + 1e5;
    let v = ids.get(key);
    if (v === undefined) ids.set(key, (v = ids.size));
    return v;
  };
  const open = new Map(); // edge -> [from, to, normal], or null once its other side is found
  const out = [];
  const put = (a, b) => out.push(p[a], p[a + 1], p[a + 2], p[b], p[b + 1], p[b + 2]);
  const at = [0, 0, 0];
  const v = [0, 0, 0];
  for (let i = 0; i < n; i += 3) {
    for (let j = 0; j < 3; j += 1) {
      at[j] = (ix ? ix[i + j] : i + j) * 3;
      v[j] = id(at[j]);
    }
    if (v[0] === v[1] || v[1] === v[2] || v[2] === v[0]) continue;
    const [a, b, c] = at;
    const [ux, uy, uz] = [p[c] - p[b], p[c + 1] - p[b + 1], p[c + 2] - p[b + 2]];
    const [wx, wy, wz] = [p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]];
    let [nx, ny, nz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx];
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= l; ny /= l; nz /= l;
    for (let j = 0; j < 3; j += 1) {
      const k = (j + 1) % 3;
      const back = v[k] * 1e6 + v[j];
      const other = open.get(back);
      if (other) {
        if (nx * other[2] + ny * other[3] + nz * other[4] <= SHARP) put(at[j], at[k]);
        open.set(back, null);
      } else {
        const key = v[j] * 1e6 + v[k];
        if (!open.has(key)) open.set(key, [at[j], at[k], nx, ny, nz]);
      }
    }
  }
  open.forEach((e) => e && put(e[0], e[1]));
  return out;
};
const edges = (geom, over) => {
  const p = sharpEdges(geom);
  const out = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i < p.length; i += 6) {
    a.fromArray(p, i);
    b.fromArray(p, i + 3);
    d.subVectors(b, a);
    const len = d.length();
    if (len > 0.28 && over) {
      d.multiplyScalar(Math.min(over, len * 0.2) / len);
      a.sub(d);
      b.add(d);
    }
    out.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }
  return out;
};
// Keys, coins and bolts repeat, so the edges and faces of a shape are worked out once and reused
// for every later one with exactly the same points.
const known = new Map();
const shape = (geom, over) => {
  const p = geom.attributes.position.array;
  const ix = geom.index?.array;
  const key = `${geom.type}${p.length}|${ix?.length}|${p[0]}|${p[1]}|${p[2]}|${over}`;
  const same = (a, b) => a === b || (a.length === b.length && a.every((x, i) => x === b[i]));
  const list = known.get(key) ?? [];
  const hit = list.find((k) => same(k.p, p) && (!ix || same(k.ix, ix)) && same(k.n, geom.attributes.normal.array));
  if (hit) return hit;
  const made = { p, ix, n: geom.attributes.normal.array, e: edges(geom, over), flat: ix ? geom.toNonIndexed() : geom };
  known.set(key, [...list, made]);
  return made;
};
// Line work, with a width for every segment so one draw call can carry thin and thick lines.
export const segs = (pos, w) => {
  const g = new LineSegmentsGeometry().setPositions(pos);
  const widths = typeof w === 'number' ? new Float32Array(pos.length / 6).fill(w) : new Float32Array(w);
  g.setAttribute('instanceWidth', new THREE.InstancedBufferAttribute(widths, 1));
  return g;
};
export const arcPts = (r, from, to, n) => {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const a = from + ((to - from) * i) / n;
    const b = from + ((to - from) * (i + 1)) / n;
    out.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0);
  }
  return out;
};

export function createKit() {
  const scene = new THREE.Scene();
  const planes = {
    low: new THREE.Plane(new THREE.Vector3(0, -1, 0), 99),
    z: new THREE.Plane(new THREE.Vector3(0, 0, -1), 99),
    page: new THREE.Plane(new THREE.Vector3(0, 1, 0), -3.16),
  };
  // Always two planes, so every drawing shares one shader and none has to wait for its own.
  const far = new THREE.Plane(new THREE.Vector3(0, -1, 0), 999);
  const clips = { low: [planes.low, planes.z], page: [planes.page, far], none: [far, far] };
  const shared = {
    uInk: { value: raw(0x2b2119) },
    uPaper: { value: raw(0xe8ddc3) },
    uRose: { value: raw(WASH.rose) },
    uHotCol: { value: raw(WASH.brick) },
    uSun: { value: new THREE.Vector3(0, 1, 0) },
    uSpace: { value: 0.08 },
    uDark: { value: 0 },
    uCalm: { value: 0 },
    uFocus: { value: 0 },
  };
  const cut = { lowY: { value: 99 }, z: { value: 99 }, off: { value: 999 } };

  const lineMats = {};
  const lineMat = (clip) => {
    if (!lineMats[clip]) {
      const m = new LineMaterial({ linewidth: 1, worldUnits: false, clipping: true, clippingPlanes: clips[clip] });
      m.vertexShader = m.vertexShader
        .replace('uniform float linewidth;', 'uniform float linewidth;\n\t\tattribute float instanceWidth;')
        .replace('offset *= linewidth;', 'offset *= linewidth * instanceWidth;');
      m.color = shared.uInk.value;
      lineMats[clip] = m;
    }
    return lineMats[clip];
  };
  const hot = {}; // name -> uHot uniform shared by every mesh of that part
  const faceMats = {};
  const faceMat = (clip, part) => {
    const key = `${clip}|${part || ''}`;
    if (faceMats[key]) return faceMats[key];
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      lights: true,
      clipping: true,
      clippingPlanes: clips[clip],
      clipShadows: true,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1.5,
      polygonOffsetUnits: 2,
    });
    if (part && !hot[part]) hot[part] = { value: 0 };
    Object.assign(m.uniforms, shared, {
      uHot: part ? hot[part] : { value: 0 },
      uCutY: clip === 'low' ? cut.lowY : cut.off,
      uCutZ: clip === 'low' ? cut.z : cut.off,
    });
    faceMats[key] = m;
    return m;
  };

  const yaw = []; // silhouettes that follow the camera's turn
  const face = []; // silhouettes that always face the camera
  // Solids are collected per group, then merged by material so a plate costs few draw calls.
  const pending = new Map();
  const add = (parent, geom, pos, o = {}) => {
    const clip = o.clip ?? 'none';
    const w = o.w ?? 1.3;
    if (!pending.has(parent)) pending.set(parent, { faces: {}, lines: {} });
    const { faces, lines } = pending.get(parent);
    const at = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), new THREE.Vector3(1, 1, 1));

    const v = new THREE.Vector3();
    const { e, flat } = shape(geom, o.over ?? OVER);
    const l = (lines[clip] ??= { pts: [], widths: [] });
    for (let i = 0; i < e.length; i += 3) {
      v.fromArray(e, i).applyMatrix4(at);
      l.pts.push(v.x, v.y, v.z);
      if (i % 6 === 0) l.widths.push(w);
    }

    const g = flat.clone();
    g.deleteAttribute('uv');
    const n = g.attributes.position.count;
    const c = raw(WASH[o.wash ?? 'none']);
    const fill = (vals) => {
      const arr = new Float32Array(n * vals.length);
      for (let i = 0; i < arr.length; i += 1) arr[i] = vals[i % vals.length];
      return new THREE.BufferAttribute(arr, vals.length);
    };
    g.setAttribute('aLocal', g.attributes.position.clone());
    g.setAttribute('aMode', fill([o.mode ?? 0, o.r ?? 1]));
    g.setAttribute('aWash', fill([c.r, c.g, c.b, o.amt ?? 0]));
    g.applyMatrix4(at);
    (faces[`${clip}|${o.part || ''}`] ??= []).push(g);

    const outline = (pts, list) => {
      const s = new LineSegments2(segs(pts, w), lineMat(clip));
      s.position.set(...pos);
      parent.add(s);
      list.push(s);
    };
    if (o.sil) {
      const [r1, r2, h] = o.sil;
      outline([r1, -h / 2, 0, r2, h / 2, 0, -r1, -h / 2, 0, -r2, h / 2, 0], yaw);
    }
    if (o.dome || o.ball) outline(arcPts(o.dome || o.ball, 0, o.ball ? Math.PI * 2 : Math.PI, 72), face);
  };
  const merge = () => {
    pending.forEach(({ faces, lines }, parent) => {
      Object.entries(faces).forEach(([key, list]) => {
        const [clip, part] = key.split('|');
        const mesh = new THREE.Mesh(mergeGeometries(list), faceMat(clip, part));
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
      });
      Object.entries(lines).forEach(([clip, { pts, widths }]) => {
        if (pts.length) parent.add(new LineSegments2(segs(pts, widths), lineMat(clip)));
      });
    });
    pending.clear();
  };
  const group = (parent = scene) => {
    const g = new THREE.Group();
    parent.add(g);
    return g;
  };

  // ---- Ground: a graduated circle, its axes, and the cast shadow
  const ground = group();
  const gm = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: groundFrag,
    uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
    lights: true,
    transparent: true,
    depthWrite: false,
  });
  Object.assign(gm.uniforms, { uInk: shared.uInk, uSpace: shared.uSpace });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 96).rotateX(-Math.PI / 2), gm);
  floor.position.y = -0.03; // clear of the base's underside, which shows in section
  floor.receiveShadow = true;
  ground.add(floor);
  const flat = (pts, w) => {
    const l = new LineSegments2(segs(pts, w), lineMat('none'));
    l.rotation.x = -Math.PI / 2;
    ground.add(l);
    return l;
  };
  flat(arcPts(5, 0, Math.PI * 2, 160), 1.3);
  const ticks = [];
  for (let i = 0; i < 180; i += 1) {
    const a = (i / 180) * Math.PI * 2;
    const q = i % 15 === 0 ? 5.36 : i % 5 === 0 ? 5.24 : 5.14;
    ticks.push(Math.cos(a) * 5, Math.sin(a) * 5, 0, Math.cos(a) * q, Math.sin(a) * q, 0);
  }
  flat(ticks, 0.8);
  const axes = [];
  for (let i = -20; i < 20; i += 1) {
    // dash, gap, dot: the draughtsman's centre line
    const s = i * 0.29;
    [[s, s + 0.17], [s + 0.215, s + 0.235]].forEach(([p, q]) => axes.push(p, 0, 0, q, 0, 0, 0, p, 0, 0, q, 0));
  }
  flat(axes, 0.8);

  // ---- Sun
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 50 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // An outline that turns with the camera: the left and right profile of a turned solid.
  const profile = (parent, pts, w = 1.3) => {
    const out = [];
    for (let i = 1; i < pts.length; i += 1) {
      const [r0, y0] = pts[i - 1];
      const [r1, y1] = pts[i];
      out.push(r0, y0, 0, r1, y1, 0, -r0, y0, 0, -r1, y1, 0);
    }
    const l = new LineSegments2(segs(out, w), lineMat('none'));
    parent.add(l);
    yaw.push(l);
  };
  // Loose line work: a list of segments drawn as one object.
  const lines = (parent, pts, w = 1.3, clip = 'none') => {
    const l = new LineSegments2(segs(pts, w), lineMat(clip));
    parent.add(l);
    return l;
  };
  return { ground, scene, shared, cut, planes, lineMats, hot, yaw, face, add, group, merge, lines, profile, sun };
}

// Dashes between two points, for projection lines.
export const dashes = (a, b, step = 0.16) => {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
  const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
  const out = [];
  for (let i = 0; i < n; i += 1) out.push(...at(i / n), ...at((i + 0.55) / n));
  return out;
};
