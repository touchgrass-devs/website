'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { C, SCENES, SCENE_LOOK, POOL } from './scenes';

// Hex in = hex out, exactly the DESIGN tokens. Must run before any THREE.Color is created.
THREE.ColorManagement.enabled = false;

// Flat isometric blocks with ink edges drawn in the fragment shader: every face
// knows its distance to its own edges, so silhouettes and inner creases both get
// the same constant-width line under the orthographic camera.
const vert = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vScale;
  varying vec3 vWN;
  varying vec3 vColor;
  varying float vSeed;
  uniform float uSeedBase;
  void main() {
    vLocal = position;
    vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vWN = normalize(mat3(instanceMatrix) * normal);
    vColor = instanceColor;
    vSeed = uSeedBase + float(gl_InstanceID) * 0.618;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
// Hand-drawn look: wobbly ink of varying weight that "boils" a few times a second,
// a second loose stroke on some edges, pencil hatching on shaded faces, a fill that
// stops short of the line in places, and paper grain.
const frag = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uShadeTo;
  uniform vec3 uPaper;
  uniform float uLine;
  uniform float uPx;
  uniform float uSketch;
  uniform float uBoil;
  varying vec3 vLocal;
  varying vec3 vScale;
  varying vec3 vWN;
  varying vec3 vColor;
  varying float vSeed;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    if (min(vScale.x, min(vScale.y, vScale.z)) < 0.004) discard;
    vec3 P = vLocal * vScale;
    vec3 d = (0.5 - abs(vLocal)) * vScale;
    vec2 uv = (d.y <= d.x && d.y <= d.z) ? P.xz : ((d.x <= d.z) ? P.zy : P.xy);
    float mn = min(d.x, min(d.y, d.z));
    float mx = max(d.x, max(d.y, d.z));
    float edge = d.x + d.y + d.z - mn - mx;
    float aa = fwidth(edge);
    float along = uv.x + uv.y;
    float boil = uBoil + vSeed * 3.7;

    float w = uLine * (0.8 + 0.4 * vnoise(vec2(along * 2.0, boil)));
    float ink = 1.0 - smoothstep(w - aa, w + aa, edge);
    float off = uLine * (2.4 + 1.6 * vnoise(vec2(along * 1.3 + 5.0, boil + 3.0)));
    float seg = smoothstep(0.62, 0.72, vnoise(vec2(along * 0.8, vSeed * 7.0 + floor(uBoil * 0.25))));
    float ink2 = (1.0 - smoothstep(uLine * 0.4, uLine * 0.4 + aa * 1.5, abs(edge - off))) * seg * 0.35;

    float shade = vWN.y > 0.5 ? 0.0 : (vWN.z > 0.5 ? 0.09 : (vWN.x > 0.5 ? 0.2 : 0.3));
    float sp = 10.0 - shade * 12.0;
    float hv = (uv.x * 0.8 + uv.y * 0.6 + (vnoise(uv * 4.0 + boil) - 0.5) * 0.04) / (uPx * sp);
    float hpx = abs(fract(hv) - 0.5) * sp;
    float patchy = smoothstep(0.25, 0.65, vnoise(uv * 1.3 + vSeed * 11.0));
    float hatch = (1.0 - smoothstep(0.2, 0.8, hpx)) * step(0.01, shade) * patchy * (0.08 + shade * 0.55);

    vec3 col = mix(vColor, uShadeTo, shade * 0.85);
    float wash = smoothstep(uLine * 1.0, uLine * 3.2, edge + (vnoise(uv * 2.2 + vSeed) - 0.5) * uLine * 4.0);
    col = mix(mix(col, uPaper, 0.5), col, wash);
    float grain = vnoise(gl_FragCoord.xy * 0.7) * 0.6 + hash(gl_FragCoord.xy) * 0.4;
    col = mix(col, uShadeTo, grain * 0.06);
    col = mix(col, uPaper, uSketch);
    col = mix(col, uInk, hatch * (1.0 - uSketch * 0.4));
    gl_FragColor = vec4(mix(col, uInk, max(ink, ink2)), 1.0);
  }
`;

const LAWN = [
  [0, -1.0, 0, 6.6, 0.86, 6.6, C.white],
  [0, -0.14, 0, 6.6, 0.14, 6.6, C.mint],
];

function makeMesh(count, material) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  mesh.frustumCulled = false;
  return mesh;
}

// Always-on idle motion, layered over the tweened state at write time.
function idle(s, t) {
  let { x, y, sx, sy, sz } = s;
  const p = s.phase;
  switch (s.role) {
    case 'bob':
      y += Math.sin(t * 1.6 + p * 1.7) * 0.015;
      break;
    case 'grass':
      sy *= 1 + 0.07 * Math.sin(t * 1.6 + s.x * 2.1 + s.z * 1.3);
      break;
    case 'bar':
      sy *= 1 + 0.06 * Math.sin(t * 0.9 + p * 1.1);
      break;
    case 'float':
      y += Math.sin(t * 1.1 + p) * 0.04;
      break;
    case 'swing':
      x += Math.sin(t * 1.1) * 0.06;
      break;
    case 'flag':
      sy *= 1 + 0.05 * Math.sin(t * 3);
      break;
    case 'zz': {
      const k = (t * 0.22 + p) % 1;
      y += k * 0.9;
      x += k * 0.25;
      const f = Math.sin(k * Math.PI);
      sx *= f; sy *= f; sz *= f;
      break;
    }
    case 'drip': {
      const k = (t * 0.6 + p) % 1;
      y -= k * 0.5;
      sx *= 1 - k; sy *= 1 - k; sz *= 1 - k;
      break;
    }
    default:
  }
  return { x, y, sx, sy, sz };
}

const m4 = new THREE.Matrix4();
const col = new THREE.Color();
function writeBlock(mesh, i, s, t) {
  const v = s.role && t !== null ? idle(s, t) : s;
  m4.makeScale(Math.max(v.sx, 0.001), Math.max(v.sy, 0.001), Math.max(v.sz, 0.001));
  m4.setPosition(v.x, v.y + v.sy / 2, s.z);
  mesh.setMatrixAt(i, m4);
  mesh.instanceColor.setXYZ(i, s.r, s.g, s.b);
}
const toState = ([x, y, z, sx, sy, sz, c, role = null, phase = 0]) => {
  col.setHex(c);
  return { x, y, z, sx, sy, sz, r: col.r, g: col.g, b: col.b, role, phase };
};

const INK = { light: new THREE.Color(C.graphite), dark: new THREE.Color(0xf2efe8) };
const PAPER = { light: new THREE.Color(C.white), dark: new THREE.Color(C.graphite) };

export default function PlotScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const rig = new THREE.Group(); // pointer sway rotates the plot, camera stays true-isometric
    scene.add(rig);

    const uniforms = {
      uInk: { value: INK.light.clone() },
      uShadeTo: { value: new THREE.Color(C.graphite) },
      uPaper: { value: PAPER.light.clone() },
      uLine: { value: 0.03 },
      uPx: { value: 0.02 },
      uSketch: { value: 0 },
      uBoil: { value: 0 },
    };
    const mat = (seed) => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...uniforms, uSeedBase: { value: seed } } });
    const lawnMat = mat(40);
    const blockMat = mat(0);

    const lawn = makeMesh(LAWN.length, lawnMat);
    LAWN.forEach((blk, i) => writeBlock(lawn, i, toState(blk), null));
    rig.add(lawn);

    const blocks = makeMesh(POOL, blockMat);
    const cur = Array.from({ length: POOL }, () => ({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, r: 1, g: 1, b: 1, role: null, phase: 0 }));
    rig.add(blocks);

    let dirty = true;
    const view = { fx: 0.72, fy: 0.6, size: 11.5 };

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      const mobile = w < 1024;
      // Desktop: height-driven, plot on the right. Mobile: width-driven, plot in the top band.
      const H = mobile ? (15 * h) / w : view.size;
      const W = (H * w) / h;
      const fx = mobile ? 0.5 : view.fx;
      const fy = mobile ? 0.26 : view.fy;
      camera.left = -fx * W;
      camera.right = (1 - fx) * W;
      camera.top = fy * H;
      camera.bottom = -(1 - fy) * H;
      camera.position.set(30, 30, 30);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      uniforms.uPx.value = H / h;
      uniforms.uLine.value = (H / h) * 1.5;
      dirty = true;
    }
    resize();
    window.addEventListener('resize', resize);

    // Scene changes: blocks fly to their new slots bottom-up; surplus blocks sink into the lawn.
    let active = null;
    const tweens = [];
    const look = { sketch: 0, dark: 0 };
    function setScene(name) {
      if (name === active || !SCENES[name]) return;
      active = name;
      tweens.forEach((t) => t.kill());
      tweens.length = 0;
      const next = SCENES[name]().map(toState);
      const order = next.map((s, i) => i).sort((a, b) => next[a].y - next[b].y);
      for (let i = 0; i < POOL; i++) {
        const target = next[i] || { ...cur[i], y: 0, sx: 0, sy: 0, sz: 0, role: null };
        const rank = next[i] ? order.indexOf(i) : 0;
        cur[i].role = target.role;
        cur[i].phase = target.phase;
        const { role, phase, ...vals } = target;
        tweens.push(
          gsap.to(cur[i], {
            ...vals,
            duration: reduce ? 0 : 0.95,
            delay: reduce ? 0 : next[i] ? 0.12 + rank * 0.014 : 0,
            ease: next[i] ? 'expo.out' : 'power3.in',
            onUpdate: () => (dirty = true),
          })
        );
      }
      tweens.push(gsap.to(canvas, { opacity: name === 'off' ? 0 : 1, duration: reduce ? 0 : 0.5, ease: 'power2.out' }));
      tweens.push(gsap.to(look, { sketch: SCENE_LOOK[name]?.sketch || 0, duration: reduce ? 0 : 0.9, ease: 'power2.inOut', onUpdate: () => (dirty = true) }));
    }

    // Each [data-scene] element owns the scene while it crosses the middle of the viewport;
    // [data-theme="dark"] regions switch the plot to chalk on charcoal.
    gsap.registerPlugin(ScrollTrigger);
    const triggers = gsap.utils.toArray('[data-scene]').map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setScene(el.dataset.scene),
      })
    );
    gsap.utils.toArray('[data-theme="dark"]').forEach((el) =>
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) =>
            gsap.to(look, { dark: self.isActive ? 1 : 0, duration: reduce ? 0 : 0.6, ease: 'power2.inOut', onUpdate: () => (dirty = true) }),
        })
      )
    );
    setScene(document.querySelector('[data-scene]')?.dataset.scene || 'hero');

    // Pointer sway: a few degrees around the vertical axis, eased.
    const sway = { target: 0, value: 0 };
    const onMove = (e) => {
      sway.target = ((e.clientX / window.innerWidth) * 2 - 1) * 0.05;
    };
    if (!reduce) window.addEventListener('pointermove', onMove);

    let visible = true;
    const onVis = () => (visible = document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    let raf;
    let frame = 0;
    const t0 = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      frame++;
      // Idle life runs at ~30fps; the ink "boils" (redraws its wobble) 2.5 times a second.
      if (!reduce && frame % 2 === 0) dirty = true;
      const d = sway.target - sway.value;
      if (Math.abs(d) > 0.0005) {
        sway.value += d * 0.06;
        rig.rotation.y = sway.value;
        dirty = true;
      }
      if (!dirty) return;
      const t = reduce ? null : (performance.now() - t0) / 1000;
      uniforms.uBoil.value = t === null ? 0 : Math.floor(t * 2.5);
      uniforms.uSketch.value = look.sketch;
      uniforms.uInk.value.lerpColors(INK.light, INK.dark, look.dark);
      uniforms.uPaper.value.lerpColors(PAPER.light, PAPER.dark, look.dark);
      for (let i = 0; i < POOL; i++) writeBlock(blocks, i, cur[i], t);
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor.needsUpdate = true;
      renderer.render(scene, camera);
      dirty = false;
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      tweens.forEach((t) => t.kill());
      triggers.forEach((t) => t.kill());
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      lawn.geometry.dispose();
      blocks.geometry.dispose();
      lawnMat.dispose();
      blockMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />;
}
