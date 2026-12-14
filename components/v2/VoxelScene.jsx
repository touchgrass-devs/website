'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// One fixed WebGL scene behind the page: ~150 soft, clay-like rounded voxels.
// Every section and subsection names a sculpture (data-shape="…"); when the
// active one changes, the voxels lift off and re-stack into the new form from
// the ground up. Voxels a shape doesn't need drift around it as satellites.
// A liquid fill (wavy, emissive) rises inside the sculpture; its level and
// colour are part of each shape's meaning. Scroll position moves the whole
// sculpture between per-chapter anchors, so it travels while it rebuilds.

const COUNT = 150;

// ---------- sculptures ----------
let seed = 7;
const srand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function mask(rows, depth = 2) {
  const out = [];
  const H = rows.length;
  rows.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      if (ch === '#') for (let z = 0; z < depth; z++) out.push([c, H - 1 - r, z]);
    })
  );
  return out;
}

const TEAL = '#19c2a8';
const IRIS = '#8052ff';
const SAFFRON = '#ffb829';
const GRASS = '#2bd49a';

const RAW = {
  hero: {
    // the ">_" mark
    v: mask(['##.......', '.##......', '..##.....', '...##....', '..##.....', '.##......', '##.......', '.........', '....#####'], 2),
    fill: 0.3,
    color: TEAL,
    rot: [0.32, -0.55],
  },
  manifesto: {
    // four columns, four developers
    v: (() => {
      const out = [];
      [3, 6, 4, 7].forEach((h, i) => {
        for (let y = 0; y < h; y++) for (let x = 0; x < 2; x++) for (let z = 0; z < 2; z++) out.push([i * 2.6 + x, y, z]);
      });
      return out;
    })(),
    fill: 0.35,
    color: TEAL,
    rot: [0.3, -0.7],
  },
  'services-0': {
    // browser window
    v: mask(
      ['###########', '#.#.#.#####', '###########', '#.........#', '#.###.###.#', '#.###.....#', '#.....###.#', '#.........#', '###########'],
      1
    ),
    fill: 0.22,
    color: TEAL,
    rot: [0.22, -0.45],
  },
  'services-1': {
    // dashboard bars
    v: (() => {
      const out = [];
      [2, 4, 3, 6, 5, 7].forEach((h, i) => {
        for (let y = 0; y < h; y++) for (let z = 0; z < 2; z++) out.push([i * 1.15, y, z]);
      });
      for (let x = 0; x < 7; x++) for (let z = 0; z < 3; z++) out.push([x * 0.98 - 0.4, -1, z - 0.5]);
      return out;
    })(),
    fill: 0.4,
    color: TEAL,
    rot: [0.35, -0.6],
  },
  'services-2': {
    // spark
    v: mask(
      ['.....#.....', '.....#.....', '....###....', '....###....', '..#######..', '###########', '..#######..', '....###....', '....###....', '.....#.....', '.....#.....'],
      2
    ),
    fill: 0.45,
    color: IRIS,
    rot: [0.3, -0.5],
  },
  'services-3': {
    // shield
    v: mask(['#########', '#########', '#########', '#########', '.#######.', '.#######.', '..#####..', '...###...', '....#....'], 2),
    fill: 0.5,
    color: TEAL,
    rot: [0.28, -0.5],
  },
  'process-0': {
    // magnifier
    v: mask(
      ['..####....', '.#....#...', '#......#..', '#......#..', '#......#..', '.#....#...', '..####....', '......##..', '.......##.', '........##'],
      2
    ),
    fill: 0.2,
    color: TEAL,
    rot: [0.3, -0.5],
  },
  'process-1': {
    // pointer
    v: mask(['#.......', '##......', '###.....', '####....', '#####...', '######..', '###.....', '#.##....', '...##...'], 2),
    fill: 0.3,
    color: IRIS,
    rot: [0.3, -0.45],
  },
  'process-2': {
    // brick wall, staggered courses
    v: (() => {
      const out = [];
      for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (let z = 0; z < 2; z++) out.push([x + (y % 2 ? 0.5 : 0), y, z]);
      return out.filter((p) => !(p[1] === 5 && p[0] > 4.4));
    })(),
    fill: 0.45,
    color: TEAL,
    rot: [0.32, -0.65],
  },
  'process-3': {
    // launch arrow
    v: mask(['....#....', '...###...', '..#####..', '.#######.', '###.#.###', '...###...', '...###...', '...###...', '...###...'], 2),
    fill: 0.3,
    color: SAFFRON,
    rot: [0.28, -0.5],
  },
  ground: {
    // a patch of ground with grass growing out of it
    v: (() => {
      seed = 11;
      const out = [];
      for (let x = 0; x < 8; x++) for (let z = 0; z < 4; z++) out.push([x, 0, z]);
      const taken = new Set();
      for (let n = 0; n < 16; n++) {
        const x = Math.floor(srand() * 8);
        const z = Math.floor(srand() * 4);
        if (taken.has(`${x},${z}`)) continue;
        taken.add(`${x},${z}`);
        const h = 1 + Math.floor(srand() * 3.2);
        for (let y = 1; y <= h; y++) out.push([x, y, z]);
      }
      return out;
    })(),
    fill: 0.42,
    color: GRASS,
    rot: [0.42, -0.6],
  },
  portal: {
    // a standing ring
    v: (() => {
      const out = [];
      const R = 4.4;
      const n = 30;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        for (let z = 0; z < 2; z++) out.push([Math.cos(a) * R, Math.sin(a) * R, z]);
      }
      return out;
    })(),
    fill: 0.5,
    color: IRIS,
    rot: [0.15, -0.5],
  },
};

// Stack: four slabs; each subsection raises the fill one layer.
const stackV = (() => {
  const out = [];
  for (let l = 0; l < 4; l++) for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) out.push([x, l * 1.55, z]);
  return out;
})();
[0, 1, 2, 3].forEach((i) => {
  RAW[`stack-${i}`] = { v: stackV, fill: 0.14 + i * 0.25, color: TEAL, rot: [0.45, -0.78] };
});

function prepare(raw) {
  const v = raw.v.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  v.forEach((p) => p.forEach((c, k) => ((min[k] = Math.min(min[k], c)), (max[k] = Math.max(max[k], c)))));
  const ctr = min.map((m, k) => (m + max[k]) / 2);
  const pts = v.slice(0, COUNT).map((p) => new THREE.Vector3(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]));
  const h = max[1] - min[1] + 1;
  const dim = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) + 1;
  return {
    pts,
    norm: 9 / Math.max(dim, 7.5),
    fillY: -h / 2 + raw.fill * h,
    color: new THREE.Color(raw.color),
    rot: raw.rot,
  };
}

// ---------- scene ----------
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function VoxelScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SHAPES = Object.fromEntries(Object.entries(RAW).map(([k, r]) => [k, prepare(r)]));

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    camera.position.set(0, 0, 30);

    const key = new THREE.DirectionalLight('#fff4ec', 1.6);
    key.position.set(6, 9, 8);
    const rim = new THREE.DirectionalLight(IRIS, 3.2);
    rim.position.set(-8, 3, -6);
    const under = new THREE.DirectionalLight(SAFFRON, 0.35);
    under.position.set(2, -8, 4);
    scene.add(key, rim, under);

    const uniforms = {
      uFill: { value: -10 },
      uFillColor: { value: new THREE.Color(TEAL) },
      uTime: { value: 0 },
    };
    const material = new THREE.MeshPhysicalMaterial({
      color: '#efe4e0',
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
      sheen: 0.6,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color('#ffd9cf'),
      envMapIntensity: 0.75,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = (instanceMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nuniform float uFill;\nuniform vec3 uFillColor;\nuniform float uTime;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float wave = sin(vLocal.x * 0.9 + vLocal.z * 0.6 + uTime * 1.3) * 0.28 + sin(vLocal.x * 2.1 - uTime * 1.9) * 0.1;
          float liquid = smoothstep(uFill + wave + 0.06, uFill + wave - 0.06, vLocal.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, uFillColor, liquid);`
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uFillColor * liquid * 0.32;');
    };

    const geometry = new RoundedBoxGeometry(0.9, 0.9, 0.9, 5, 0.22);
    const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    // Per-instance state.
    const S = Array.from({ length: COUNT }, (_, i) => {
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      return {
        cur: new THREE.Vector3().copy(dir).multiplyScalar(30),
        from: new THREE.Vector3().copy(dir).multiplyScalar(30),
        curScale: 0,
        fromScale: 0,
        start: 0,
        delay: 0,
        lift: 0,
        axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
        spin: (Math.random() - 0.5) * 2,
        // satellite orbit
        orbitR: 6 + Math.random() * 3.5,
        satScale: i % 3 === 0 ? 0.32 + Math.random() * 0.18 : 0,
        orbitY: (Math.random() - 0.5) * 9,
        orbitA: Math.random() * Math.PI * 2,
        orbitV: (0.04 + Math.random() * 0.06) * (Math.random() < 0.5 ? -1 : 1),
        target: null, // Vector3 or null (satellite)
      };
    });

    let shape = SHAPES.hero;
    let time = 0;
    const assign = (next, now, instant) => {
      shape = next;
      S.forEach((s, i) => {
        s.from.copy(s.cur);
        s.fromScale = s.curScale;
        s.start = now;
        s.delay = instant ? 0 : (i / COUNT) * 0.45 + Math.random() * 0.08;
        s.lift = instant ? 0 : 0.8 + Math.random() * 1.8;
        s.target = i < next.pts.length ? next.pts[i] : null;
      });
    };
    assign(shape, 0, reduce);

    const satPos = (s, t, out) => {
      const a = s.orbitA + t * s.orbitV;
      return out.set(Math.cos(a) * s.orbitR, s.orbitY + Math.sin(t * 0.5 + s.orbitA) * 0.4, Math.sin(a) * s.orbitR * 0.6);
    };

    // ---- anchors per chapter (where the sculpture sits on screen) ----
    let halfW = 1;
    let halfH = 1;
    const anchors = [];
    const layout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 30;
      halfW = halfH * camera.aspect;
      anchors.length = 0;
      if (w >= 1024) {
        const s = Math.min(1, (halfW * 0.8) / 9) * 0.95;
        // hero centre-right → manifesto left → services left → process right → stack left → ground right → faq/contact right
        [
          [0.38, 0.02, 0.95],
          [-0.5, -0.05, 0.72],
          [-0.46, 0, 0.88],
          [0.46, 0, 0.88],
          [-0.46, 0, 0.88],
          [0.58, -0.22, 0.7],
          [0.48, 0, 0.85],
        ].forEach(([x, y, k]) => anchors.push({ x: halfW * x, y: halfH * y, s: s * k }));
      } else {
        const s = Math.min(0.5, (halfW * 0.85) / 9);
        for (let i = 0; i < 7; i++) anchors.push({ x: halfW * (i === 0 ? 0 : 0.28), y: halfH * (i === 0 ? 0.36 : 0.52), s: s * (i === 0 ? 1.15 : 0.75) });
      }
    };
    layout();
    window.addEventListener('resize', layout);

    // Continuous chapter progress (drives the travel between anchors).
    const sections = Array.from(document.querySelectorAll('[data-chapter]'));
    const partial = new Array(Math.max(sections.length - 1, 0)).fill(0);
    const triggers = sections.slice(1).map((sec, i) =>
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 90%',
        end: 'top 20%',
        onUpdate: (self) => (partial[i] = self.progress),
        onRefresh: (self) => (partial[i] = self.progress),
      })
    );

    // Active sculpture = the innermost [data-shape] element crossing the middle of the viewport.
    const live = new Set();
    let activeKey = 'hero';
    const pick = () => {
      const arr = [...live];
      const best = arr.find((el) => !arr.some((o) => o !== el && el.contains(o)));
      const k = best?.dataset.shape;
      if (k && k !== activeKey && SHAPES[k]) {
        activeKey = k;
        assign(SHAPES[k], time, reduce);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
        pick();
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    document.querySelectorAll('[data-shape]').forEach((el) => io.observe(el));

    // Pointer tilt.
    const tiltT = new THREE.Vector2();
    const tilt = new THREE.Vector2();
    const onMove = (e) => tiltT.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener('pointermove', onMove, { passive: true });

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const qT = new THREE.Quaternion();
    const e = new THREE.Euler();
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const gpos = new THREE.Vector3();
    let gScale = anchors[0].s * shape.norm;
    let progress = 0;
    let rotX = shape.rot[0];
    let rotY = shape.rot[1];
    let lastChapter = -1;
    const fillCol = new THREE.Color();

    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      time += dt;
      const k = (r) => 1 - Math.exp(-dt * r);

      // travel between chapter anchors
      const target = partial.reduce((a, b) => a + b, 0);
      progress = reduce ? target : progress + (target - progress) * k(5);
      const c0 = Math.min(Math.floor(progress), anchors.length - 1);
      const c1 = Math.min(c0 + 1, anchors.length - 1);
      const f = easeInOut(Math.min(1, progress - c0));
      const A = anchors[c0];
      const B = anchors[c1];
      gpos.set(A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, 0);
      const sTarget = (A.s + (B.s - A.s) * f) * shape.norm;
      gScale += (sTarget - gScale) * k(reduce ? 60 : 3.5);
      group.position.copy(gpos);
      group.position.y += reduce ? 0 : Math.sin(time * 0.6) * 0.25;
      group.scale.setScalar(gScale);

      rotX += (shape.rot[0] - rotX) * k(2.5);
      rotY += (shape.rot[1] - rotY) * k(2.5);
      if (!reduce) tilt.lerp(tiltT, k(3));
      group.rotation.set(rotX + tilt.y * 0.12, rotY + tilt.x * 0.25 + (reduce ? 0 : Math.sin(time * 0.25) * 0.12), 0);

      uniforms.uTime.value = time;
      uniforms.uFill.value += (shape.fillY - uniforms.uFill.value) * k(2.2);
      fillCol.copy(shape.color);
      uniforms.uFillColor.value.lerp(fillCol, k(3));

      // voxels
      for (let i = 0; i < COUNT; i++) {
        const s = S[i];
        const raw = Math.min(1, Math.max(0, (time - s.start - s.delay) / 0.95));
        const p = reduce ? 1 : easeInOut(raw);
        const sat = !s.target;
        if (sat) satPos(s, time, tgt);
        else tgt.copy(s.target);
        pos.lerpVectors(s.from, tgt, p);
        const arc = Math.sin(Math.PI * p);
        pos.y += arc * s.lift;
        const goalScale = sat ? s.satScale : 1;
        const sc = s.fromScale + (goalScale - s.fromScale) * p;
        s.cur.copy(pos);
        s.curScale = sc;
        // settled voxels sit square; satellites tumble slowly; in-flight voxels tumble
        if (sat) e.set(time * 0.3 * s.spin, time * 0.4 * s.spin, 0);
        else e.set(0, 0, 0);
        qT.setFromEuler(e);
        q.setFromAxisAngle(s.axis, arc * 1.6 * s.spin).multiply(qT);
        // squash on landing
        const land = raw > 0.85 && raw < 1 ? Math.sin(((raw - 0.85) / 0.15) * Math.PI) * 0.08 : 0;
        scl.set(sc * (1 + land), sc * (1 - land), sc * (1 + land));
        m.compose(pos, q, scl);
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;

      const chapter = Math.round(progress);
      if (chapter !== lastChapter) {
        lastChapter = chapter;
        window.dispatchEvent(new CustomEvent('chapterchange', { detail: chapter }));
      }
      renderer.render(scene, camera);
    };
    tick();

    const onVis = () => {
      visible = document.visibilityState === 'visible';
      clock.getDelta();
    };
    document.addEventListener('visibilitychange', onVis);
    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      triggers.forEach((t) => t.kill());
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      geometry.dispose();
      material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 [&>canvas]:h-full [&>canvas]:w-full" />;
}
