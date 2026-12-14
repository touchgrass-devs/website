'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// One persistent WebGL particle field behind the whole page. Every particle
// carries a target position for each chapter (5 shapes) and the shader blends
// between them as the page scrolls, with a staggered scatter mid-transition.
//   0 Hero        the ">_" mark from our logo, extruded into a cloud
//   1 Manifesto   the mark lets go: a wide, slow-drifting starfield
//   2 Services    four orbiting clusters, one per service
//   3 Process     a twisting ribbon in four segments, one per step
//   4 Expertise   four stacked, spinning layers of the stack
//   5 Philosophy  a meadow of swaying grass blades (the "touch grass" chapter)
//   6 FAQ+Contact a vortex portal
// A share of particles stays ambient dust in every chapter.

const CHAPTERS = 7;
const PALETTE = [
  ['#8052ff', 0.42], // electric iris
  ['#b9a2ff', 0.16], // iris light
  ['#ffb829', 0.15], // saffron spark
  ['#1fb894', 0.15], // verdant, lifted for black
  ['#f4f2ff', 0.12], // bone
];

const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const randDir = () => {
  const z = rand(-1, 1);
  const t = rand(0, Math.PI * 2);
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(t), r * Math.sin(t), z];
};

function pickColor() {
  let r = Math.random();
  for (const [hex, w] of PALETTE) {
    if ((r -= w) <= 0) return new THREE.Color(hex);
  }
  return new THREE.Color(PALETTE[0][0]);
}

// Rasterise the ">_" mark into a mask and return filled pixel coords.
function sampleGlyph() {
  const W = 360;
  const H = 260;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 34;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.lineTo(150, 130);
  ctx.lineTo(40, 220);
  ctx.stroke();
  ctx.fillRect(190, 196, 140, 34);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4] > 128) pts.push([x, y]);
    }
  }
  return { pts, W, H };
}

function buildGeometry(count) {
  const P = Array.from({ length: CHAPTERS }, () => new Float32Array(count * 3));
  const dir = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  const group = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);

  const glyph = sampleGlyph();
  const glyphScale = 4.6 / glyph.W;
  const ambientShare = 0.14;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const ambient = i < count * ambientShare;
    const d = randDir();
    dir.set(d, i3);
    const filled = Math.random() < 0.22;
    meta.set([Math.random(), rand(0.55, 1.6) * (filled ? 0.7 : 1), rand(0, Math.PI * 2), filled ? 1 : 0], i * 4);
    const c = pickColor();
    col.set([c.r, c.g, c.b], i3);

    if (ambient) {
      for (let k = 0; k < CHAPTERS; k++) {
        P[k].set([rand(-9, 9), rand(-5, 5), rand(-6, 2)], i3);
      }
      group.set([9, 0, 0], i3);
      continue;
    }

    // 0 · ">_" glyph
    const g = glyph.pts[(Math.random() * glyph.pts.length) | 0];
    const gx = (g[0] - glyph.W / 2) * glyphScale + rand(-0.03, 0.03);
    const gy = -(g[1] - glyph.H / 2) * glyphScale + rand(-0.03, 0.03);
    P[0].set([gx + gauss() * 0.05, gy + gauss() * 0.05, gauss() * 0.3], i3);
    const isCursor = g[0] > 180 ? 1 : 0;

    // 1 · four service clusters on a ring
    const gi = i % 4;
    const ang = (gi / 4) * Math.PI * 2;
    const cx = Math.cos(ang) * 1.85;
    const cz = Math.sin(ang) * 1.85;
    let lx;
    let ly;
    let lz;
    if (gi === 0) {
      [lx, ly, lz] = randDir().map((v) => v * 0.72);
    } else if (gi === 1) {
      const face = (Math.random() * 6) | 0;
      const s = 0.58;
      const q = () => Math.round(rand(-1, 1) * 5) / 5 * s;
      const sign = face % 2 ? s : -s;
      [lx, ly, lz] = face < 2 ? [sign, q(), q()] : face < 4 ? [q(), sign, q()] : [q(), q(), sign];
    } else if (gi === 2) {
      [lx, ly, lz] = [gauss() * 0.34, gauss() * 0.34, gauss() * 0.34];
    } else {
      const u = rand(0, Math.PI * 2);
      const v = rand(0, Math.PI * 2);
      lx = (0.6 + 0.16 * Math.cos(v)) * Math.cos(u);
      ly = (0.6 + 0.16 * Math.cos(v)) * Math.sin(u);
      lz = 0.16 * Math.sin(v);
    }
    P[2].set([cx + lx, ly, cz + lz], i3);

    // 1 · open starfield, wide and shallow
    P[1].set([rand(-7.5, 7.5), rand(-3.9, 3.9), rand(-5, 0.8)], i3);

    // 3 · process ribbon: a helix along x, split into 4 segments (one per step),
    // a knot of particles at the centre of each segment
    {
      const s01 = (gi + Math.random()) / 4;
      const node = Math.random() < 0.3;
      const sc = node ? (gi + 0.5) / 4 : s01;
      const a = sc * Math.PI * 2 * 1.5;
      const hx = (sc - 0.5) * 5.2;
      const R = 0.7;
      if (node) {
        const nd = randDir();
        P[3].set([hx + nd[0] * 0.2, Math.sin(a) * R + nd[1] * 0.2, Math.cos(a) * R + nd[2] * 0.2], i3);
      } else {
        const band = rand(-0.12, 0.12);
        P[3].set([hx + gauss() * 0.02, Math.sin(a) * (R + band), Math.cos(a) * (R + band)], i3);
      }
    }

    // 2 · four stacked layers, each a set of concentric rings
    const layer = i % 4;
    const ring = 1 + ((Math.random() * 6) | 0);
    const rr = (ring / 6) * 2.0;
    const ta = rand(0, Math.PI * 2);
    P[4].set([Math.cos(ta) * rr, 1.35 - layer * 0.9 + rand(-0.02, 0.02), Math.sin(ta) * rr], i3);

    // 3 · meadow: blades on a jittered grid, particles along each blade
    const bx = rand(-5.2, 5.2);
    const bz = rand(-3.5, 1.6);
    const h = rand(0.45, 1.25) * (1 - Math.abs(bx) / 9);
    const t = Math.pow(Math.random(), 0.8);
    const lean = rand(-0.25, 0.25);
    P[5].set([bx + lean * t * t, -1.7 + t * h, bz], i3);

    // 4 · portal: bright rim plus an inner vortex disc
    if (Math.random() < 0.55) {
      const u = rand(0, Math.PI * 2);
      const v = rand(0, Math.PI * 2);
      const R = 1.9 + gauss() * 0.04;
      P[6].set([(R + 0.1 * Math.cos(v)) * Math.cos(u), (R + 0.1 * Math.cos(v)) * Math.sin(u), 0.1 * Math.sin(v)], i3);
    } else {
      const u = rand(0, Math.PI * 2);
      const r = Math.pow(Math.random(), 0.6) * 1.75;
      P[6].set([Math.cos(u) * r, Math.sin(u) * r, gauss() * 0.06 - (1.75 - r) * 0.4], i3);
    }

    group.set([gi, t, isCursor], i3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P[0], 3));
  P.forEach((arr, k) => geo.setAttribute(`aP${k}`, new THREE.BufferAttribute(arr, 3)));
  geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));
  geo.setAttribute('aGroup', new THREE.BufferAttribute(group, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  return geo;
}

const vertexShader = /* glsl */ `
  attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3;
  attribute vec3 aP4; attribute vec3 aP5; attribute vec3 aP6;
  attribute vec3 aDir; attribute vec4 aMeta; attribute vec3 aGroup; attribute vec3 aColor;
  uniform float uProgress, uTime, uIntro, uFocus, uSize, uPixelRatio, uAlpha;
  uniform vec2 uMouse, uTilt;
  uniform vec3 uOffsets[7];
  uniform float uScales[7];
  uniform vec3 uGrass;
  varying vec3 vColor; varying float vAlpha; varying float vRot; varying float vFill;

  mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
  mat3 rotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }

  float k; float fs;
  float wt(float i){ return (1.-fs)*step(abs(i-k),.5) + fs*step(abs(i-k-1.),.5); }

  void main(){
    float d = aMeta.x;
    k = min(floor(uProgress), 6.0);
    float f = uProgress >= 6.0 ? 0.0 : uProgress - k;
    fs = smoothstep(d * 0.45, d * 0.45 + 0.55, f);
    float w0 = wt(0.), w1 = wt(1.), w2 = wt(2.), w3 = wt(3.), w4 = wt(4.), w5 = wt(5.), w6 = wt(6.);

    mat3 tilt = rotX(uTilt.y) * rotY(uTilt.x);
    float g = aGroup.x;

    vec3 p0 = tilt * rotY(sin(uTime * 0.25) * 0.22) * aP0;
    vec3 p1 = aP1;
    p1.y += sin(uTime * 0.18 + aDir.x * 6.0) * 0.12;
    p1.x += cos(uTime * 0.12 + aDir.y * 6.0) * 0.12;
    vec3 p2 = tilt * rotX(0.38) * rotY(uTime * 0.09) * aP2;
    vec3 p3 = tilt * rotY(-0.35) * rotX(uTime * 0.22) * aP3;
    vec3 p4 = tilt * rotX(0.5) * rotY(uTime * (0.1 + g * 0.035) * (mod(g, 2.) < .5 ? 1. : -1.)) * aP4;
    vec3 p5 = aP5;
    float sway = aGroup.y * aGroup.y;
    p5.x += (sin(uTime * 1.1 + aP5.x * 0.7 + aP5.z * 0.45) * 0.16 + sin(uTime * 2.3 + aP5.x * 1.9) * 0.04) * sway;
    float rr = length(aP6.xy);
    vec3 p6 = tilt * rotZ(uTime * (0.08 + 0.35 / (rr + 0.6))) * aP6;

    vec3 pos = (p0 * uScales[0] + uOffsets[0]) * w0
             + (p1 * uScales[1] + uOffsets[1]) * w1
             + (p2 * uScales[2] + uOffsets[2]) * w2
             + (p3 * uScales[3] + uOffsets[3]) * w3
             + (p4 * uScales[4] + uOffsets[4]) * w4
             + (p5 * uScales[5] + uOffsets[5]) * w5
             + (p6 * uScales[6] + uOffsets[6]) * w6;

    float scatter = sin(fs * 3.14159);
    pos += aDir * scatter * (0.8 + d * 1.1);
    pos += aDir * 0.035 * sin(uTime * 0.9 + d * 6.283);

    float intro = smoothstep(d * 0.5, d * 0.5 + 0.5, uIntro);
    pos = mix(aDir * 9.0 + vec3(0., 0., -3.), pos, intro);

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vec2 dm = world.xy - uMouse;
    float dd = length(dm);
    world.xy += (dm / max(dd, 1e-3)) * smoothstep(1.3, 0.0, dd) * 0.42;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    // Services (2) and Process (3) both light the group that matches uFocus.
    float focusable = w2 + w3;
    float isFocus = focusable * step(abs(g - uFocus), 0.5);
    float dimmed = focusable - isFocus;
    float ambient = step(4.5, g);
    gl_PointSize = aMeta.y * uSize * uPixelRatio / -mv.z * (1.0 + isFocus * 0.55 - dimmed * 0.2 - ambient * 0.2 + w1 * 0.1);

    vec3 c = mix(aColor, uGrass, w5 * (0.35 + aGroup.y * 0.5) * (1.0 - ambient));
    vColor = mix(c, vec3(1.0), isFocus * 0.12);
    float blink = aGroup.z * w0 * step(0.5, fract(uTime * 0.85));
    vAlpha = uAlpha * (1.0 - ambient * 0.5) * (1.0 - dimmed * 0.6) * (1.0 - blink * 0.85) * (1.0 - w1 * 0.1) * (0.25 + 0.75 * intro);
    vRot = aMeta.z + uTime * 0.25 * (d - 0.5);
    vFill = aMeta.w;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor; varying float vAlpha; varying float vRot; varying float vFill;
  float sdTri(vec2 p, float r){
    const float k = 1.7320508;
    p.x = abs(p.x) - r; p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
  }
  void main(){
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float c = cos(vRot), s = sin(vRot);
    uv = mat2(c, -s, s, c) * uv;
    float d = sdTri(uv, 0.62);
    float outline = 1.0 - smoothstep(0.07, 0.16, abs(d));
    float fill = 1.0 - smoothstep(-0.02, 0.08, d);
    float a = mix(outline, fill, vFill) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export default function ParticleField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    gsap.registerPlugin(ScrollTrigger);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;
    const count = small ? 9000 : 18000;

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const uniforms = {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uIntro: { value: reduce ? 1 : 0 },
      uFocus: { value: 0 },
      uSize: { value: 54 },
      uPixelRatio: { value: dpr },
      uAlpha: { value: 1 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uTilt: { value: new THREE.Vector2(0, 0) },
      uOffsets: { value: Array.from({ length: CHAPTERS }, () => new THREE.Vector3()) },
      uScales: { value: new Array(CHAPTERS).fill(1) },
      uGrass: { value: new THREE.Color('#2bd49a') },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const points = new THREE.Points(buildGeometry(count), material);
    points.frustumCulled = false;
    scene.add(points);

    // Where each chapter's shape sits, per viewport. Desktop zig-zags the
    // shape opposite the copy; narrow screens centre it behind the text, dimmer.
    let halfW = 1;
    let halfH = 1;
    const layout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfH = Math.tan(THREE.MathUtils.degToRad(17.5)) * 10;
      halfW = halfH * camera.aspect;
      const o = uniforms.uOffsets.value;
      const s = uniforms.uScales.value;
      // Chapter order: 0 mark, 1 starfield, 2 services, 3 process, 4 stack, 5 meadow, 6 portal
      const fitW = (span) => Math.min(1, (halfW * span) / 2.4);
      if (w >= 1024) {
        const side = halfW * 0.46;
        o[0].set(side, -0.05, 0);
        o[1].set(0, 0, 0);
        o[2].set(-side, 0, 0);
        o[3].set(side, 0, 0);
        o[4].set(-side, 0, 0);
        o[6].set(side, 0, 0);
        const fit = fitW(0.85);
        [0, 2, 4, 6].forEach((k) => (s[k] = fit));
        s[1] = Math.max(1, halfW / 7.5);
        s[2] = fit * 0.86;
        s[3] = Math.min(1, (halfW * 0.78) / 3.2);
        s[5] = Math.max(1, (halfW * 2) / 10);
        o[5].set(0, -halfH + 1.7 * s[5] - 0.15, 0);
        uniforms.uAlpha.value = 1;
      } else {
        const up = halfH * 0.32;
        [0, 2, 3, 4, 6].forEach((k) => o[k].set(0, up, 0));
        o[1].set(0, 0, 0);
        const fit = Math.min(0.85, fitW(0.9));
        [0, 2, 4, 6].forEach((k) => (s[k] = fit));
        s[1] = 1;
        s[3] = Math.min(0.85, (halfW * 0.8) / 3.2);
        s[5] = Math.max(0.6, (halfW * 2) / 9);
        o[5].set(0, -halfH + 1.7 * s[5] - 0.15, 0);
        uniforms.uAlpha.value = 0.4;
      }
    };
    layout();
    window.addEventListener('resize', layout);

    // Scroll → chapter progress. Each boundary morphs while the next
    // section's top travels from 85% to 30% of the viewport.
    const sections = Array.from(document.querySelectorAll('[data-chapter]'));
    const partial = new Array(Math.max(sections.length - 1, 0)).fill(0);
    const triggers = sections.slice(1).map((sec, i) =>
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 85%',
        end: 'top 30%',
        onUpdate: (self) => {
          partial[i] = self.progress;
        },
        onRefresh: (self) => {
          partial[i] = self.progress;
        },
      })
    );
    const services = Array.from(document.querySelectorAll('[data-focus-index]'));
    const focusTriggers = services.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        end: 'bottom 60%',
        onToggle: (self) => {
          if (self.isActive) uniforms.uFocus.value = Number(el.dataset.focusIndex);
        },
      })
    );

    let lastChapter = -1;
    let progress = 0;
    const mouse = new THREE.Vector2(99, 99);
    const tilt = new THREE.Vector2();
    const tiltTarget = new THREE.Vector2();
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.set(nx * halfW, ny * halfH);
      tiltTarget.set(nx * 0.25, -ny * 0.15);
    };
    const onLeave = () => mouse.set(99, 99);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const target = partial.reduce((a, b) => a + b, 0);
      progress = reduce ? target : progress + (target - progress) * (1 - Math.exp(-dt * 6));
      uniforms.uProgress.value = progress;
      if (!reduce) {
        uniforms.uTime.value += dt;
        if (uniforms.uIntro.value < 1) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.4);
        tilt.lerp(tiltTarget, 1 - Math.exp(-dt * 3));
        uniforms.uTilt.value.copy(tilt);
        uniforms.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 8));
      }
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
      triggers.forEach((t) => t.kill());
      focusTriggers.forEach((t) => t.kill());
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      points.geometry.dispose();
      material.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 [&>canvas]:h-full [&>canvas]:w-full" />;
}
