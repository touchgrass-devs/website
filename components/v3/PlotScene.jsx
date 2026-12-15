'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { C, SCENES, POOL } from './scenes';

// Flat isometric blocks with ink edges drawn in the fragment shader: every face
// knows its distance to its own edges, so silhouettes and inner creases both get
// the same constant-width line under the orthographic camera.
const vert = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vScale;
  varying vec3 vWN;
  varying vec3 vColor;
  void main() {
    vLocal = position;
    vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vWN = normalize(mat3(instanceMatrix) * normal);
    vColor = instanceColor;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
const frag = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uShadeTo;
  uniform vec3 uPaper;
  uniform float uLine;
  uniform float uSketch;
  varying vec3 vLocal;
  varying vec3 vScale;
  varying vec3 vWN;
  varying vec3 vColor;
  void main() {
    if (min(vScale.x, min(vScale.y, vScale.z)) < 0.004) discard;
    vec3 d = (0.5 - abs(vLocal)) * vScale;
    float mn = min(d.x, min(d.y, d.z));
    float mx = max(d.x, max(d.y, d.z));
    float edge = d.x + d.y + d.z - mn - mx;
    float aa = fwidth(edge);
    float ink = 1.0 - smoothstep(uLine - aa, uLine + aa, edge);
    float shade = vWN.y > 0.5 ? 0.0 : (vWN.z > 0.5 ? 0.09 : (vWN.x > 0.5 ? 0.2 : 0.3));
    vec3 col = mix(vColor, uShadeTo, shade);
    col = mix(col, uPaper, uSketch);
    gl_FragColor = vec4(mix(col, uInk, ink), 1.0);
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

const m4 = new THREE.Matrix4();
const col = new THREE.Color();
function writeBlock(mesh, i, s) {
  m4.makeScale(Math.max(s.sx, 0.001), Math.max(s.sy, 0.001), Math.max(s.sz, 0.001));
  m4.setPosition(s.x, s.y + s.sy / 2, s.z);
  mesh.setMatrixAt(i, m4);
  mesh.instanceColor.setXYZ(i, s.r, s.g, s.b);
}
const toState = ([x, y, z, sx, sy, sz, c]) => {
  col.setHex(c);
  return { x, y, z, sx, sy, sz, r: col.r, g: col.g, b: col.b };
};

export default function PlotScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    THREE.ColorManagement.enabled = false; // hex in = hex out, exactly the DESIGN tokens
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
      uInk: { value: new THREE.Color(C.graphite) },
      uShadeTo: { value: new THREE.Color(C.graphite) },
      uPaper: { value: new THREE.Color(C.white) },
      uLine: { value: 0.03 },
      uSketch: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms });

    const lawn = makeMesh(LAWN.length, material);
    LAWN.forEach((blk, i) => writeBlock(lawn, i, toState(blk)));
    rig.add(lawn);

    const blocks = makeMesh(POOL, material);
    const cur = Array.from({ length: POOL }, () => ({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, r: 1, g: 1, b: 1 }));
    rig.add(blocks);

    let dirty = true;
    const view = { fx: 0.72, fy: 0.6, size: 11.5 };
    let worldPerPx = 0.02;

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      const mobile = w < 1024;
      // Desktop: height-driven, plot on the right. Mobile: width-driven, plot in the top band.
      const H = mobile ? (13.5 * h) / w : view.size;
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
      worldPerPx = H / h;
      uniforms.uLine.value = worldPerPx * 1.4;
      dirty = true;
    }
    resize();
    window.addEventListener('resize', resize);

    // Scene changes: blocks fly to their new slots bottom-up; surplus blocks sink into the lawn.
    let active = null;
    const tweens = [];
    function setScene(name) {
      if (name === active || !SCENES[name]) return;
      active = name;
      tweens.forEach((t) => t.kill());
      tweens.length = 0;
      const next = SCENES[name]().map(toState);
      const order = next.map((s, i) => i).sort((a, b) => next[a].y - next[b].y);
      for (let i = 0; i < POOL; i++) {
        const target = next[i] || { ...cur[i], y: 0, sx: 0, sy: 0, sz: 0 };
        const rank = next[i] ? order.indexOf(i) : 0;
        const vars = {
          ...target,
          duration: reduce ? 0 : 0.95,
          delay: reduce ? 0 : next[i] ? 0.12 + rank * 0.014 : 0,
          ease: next[i] ? 'expo.out' : 'power3.in',
          onUpdate: () => (dirty = true),
        };
        tweens.push(gsap.to(cur[i], vars));
      }
    }

    // Each [data-scene] element owns the scene while it crosses the middle of the viewport.
    gsap.registerPlugin(ScrollTrigger);
    const triggers = gsap.utils.toArray('[data-scene]').map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setScene(el.dataset.scene),
      })
    );
    setScene(document.querySelector('[data-scene]')?.dataset.scene || 'hero');

    // Pointer sway: a few degrees around the vertical axis, eased.
    const sway = { target: 0, value: 0 };
    const onMove = (e) => {
      sway.target = ((e.clientX / window.innerWidth) * 2 - 1) * 0.09;
    };
    if (!reduce) window.addEventListener('pointermove', onMove);

    let visible = true;
    const onVis = () => (visible = document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const d = sway.target - sway.value;
      if (Math.abs(d) > 0.0005) {
        sway.value += d * 0.06;
        rig.rotation.y = sway.value;
        dirty = true;
      }
      if (!dirty) return;
      for (let i = 0; i < POOL; i++) writeBlock(blocks, i, cur[i]);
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
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />;
}
