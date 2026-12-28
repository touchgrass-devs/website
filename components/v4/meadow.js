import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { raw } from './kit';
import { clamp, dice, lerp, smooth } from './shapes';

/* The meadow at the foot of the page, in five sheets:
   sun and hills, two rows of far grass (drawn once, swayed by CSS), then the lettering, then the
   dandelions, then the near grass. Every near blade is a small spring that bends in the wind and is
   pushed aside by the cursor; the graphics card draws them all in one go. */

const INK = '#2b2119';
const [FAR, MID, NEAR] = [['#b3bf9c', '#a9b896'], ['#5d8a75', '#6b957e'], ['#2c6759', '#24564b', '#38735f']];

const tone = (css) => raw(parseInt(css.slice(1), 16));

const VERT = `
uniform vec2 uSize;
attribute vec2 aRoot;   // foot of the blade
attribute vec3 aForm;   // length, half width, bow
attribute vec3 aTone;
attribute vec2 aLive;   // bend, growth
varying vec3 vTone;
varying float vHalf;
varying float vSide;
void main() {
  float len = aForm.x * aLive.y;
  // The blade keeps its length as it bends: the root stays upright and the tip goes furthest.
  float m = aLive.x * 0.45 + aForm.z * 0.2;
  float e = aLive.x * 1.25 + aForm.z;
  vec2 mid = vec2(sin(m), -cos(m)) * len * 0.55;
  vec2 tip = mid + vec2(sin(e), -cos(e)) * len * 0.5;
  float v = position.y;
  vec2 c = 2.0 * v * (1.0 - v) * mid + v * v * tip;
  vec2 d = normalize(mix(mid, tip - mid, v) + vec2(0.0, -0.001));
  vHalf = aForm.y * (1.0 - v) * (1.0 + 0.9 * v) * min(1.0, aLive.y * 3.0) + 0.55;
  vSide = position.x * vHalf;
  vec2 p = aRoot + c + vec2(-d.y, d.x) * vSide;
  vTone = aTone;
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
}`;
const FRAG = `
uniform vec3 uInk;
varying vec3 vTone;
varying float vHalf;
varying float vSide;
void main() {
  float edge = vHalf - abs(vSide);
  vec3 c = mix(vTone, uInk, vSide > 0.0 ? 0.16 : 0.0);
  gl_FragColor = vec4(mix(uInk, c, smoothstep(0.75, 1.35, edge)), 1.0);
}`;
const SOIL = `
uniform vec2 uSize;
void main() { gl_Position = vec4(position.x / uSize.x * 2.0 - 1.0, 1.0 - position.y / uSize.y * 2.0, 0.0, 1.0); }`;

// Near rows of grass on the graphics card: one strip of eight steps, repeated for every blade.
function createBlades(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0, 0);
  const [scene, camera] = [new THREE.Scene(), new THREE.Camera()];
  const uSize = { value: new THREE.Vector2(1, 1) };
  const flat = { depthTest: false, depthWrite: false, side: THREE.DoubleSide };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uSize, uInk: { value: tone(INK) } }, ...flat });
  let made = [];
  const clear = () => {
    made.forEach((m) => { scene.remove(m); m.geometry.dispose(); if (m.material !== mat) m.material.dispose(); });
    made = [];
  };
  const put = (geometry, material) => {
    const m = new THREE.Mesh(geometry, material);
    m.frustumCulled = false;
    m.renderOrder = made.length;
    scene.add(m);
    made.push(m);
  };
  return {
    size(w, h, dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      uSize.value.set(w, h);
    },
    plant(rows, w, h) {
      clear();
      rows.forEach((r) => {
        const ground = [];
        for (let x = 0; x < w; x += 24) {
          const [a, b] = [r.roll(x) - 1, r.roll(x + 24) - 1];
          ground.push(x, a, 0, x + 24, b, 0, x, h, 0, x + 24, b, 0, x + 24, h, 0, x, h, 0);
        }
        const soil = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ground, 3));
        put(soil, new THREE.ShaderMaterial({ vertexShader: SOIL, fragmentShader: 'uniform vec3 uTone; void main() { gl_FragColor = vec4(uTone, 1.0); }', uniforms: { uSize, uTone: { value: tone(r.soil) } }, ...flat }));

        const g = new THREE.InstancedBufferGeometry();
        const strip = [];
        const index = [];
        for (let i = 0; i <= 8; i += 1) strip.push(-1, i / 8, 0, 1, i / 8, 0);
        for (let i = 0; i < 16; i += 2) index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
        g.setAttribute('position', new THREE.Float32BufferAttribute(strip, 3));
        g.setIndex(index);
        const of = (f, n) => new THREE.InstancedBufferAttribute(new Float32Array(r.blades.flatMap(f)), n);
        g.setAttribute('aRoot', of((b) => [b.x, r.roll(b.x) + 1], 2));
        g.setAttribute('aForm', of((b) => [b.h, b.w, b.bow], 3));
        g.setAttribute('aTone', of((b) => tone(b.tone).toArray(), 3));
        r.live = of(() => [0, 0], 2).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('aLive', r.live);
        g.instanceCount = r.blades.length;
        put(g, mat);
      });
    },
    draw: () => renderer.render(scene, camera),
    dispose() { clear(); mat.dispose(); renderer.dispose(); },
  };
}

export function createMeadow(root) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [scenery, ...sheets] = root.querySelectorAll('canvas');
  const [farA, farB, heads, near] = sheets;
  const cf = heads.getContext('2d');
  let grass = null;
  try {
    grass = createBlades(near);
  } catch {
    // No WebGL: the near grass is drawn once with the dandelions and stays still.
  }
  const letters = [...root.querySelectorAll('.foot-name b')];
  let [w, h, dpr] = [0, 0, 1];
  let far = [];
  let rows = [];
  let clocks = [];
  let seeds = [];
  const grow = { v: reduce ? 1 : 0 };
  const cursor = { x: -999, y: -999, vx: 0 };

  // ---- Sun and hills, drawn once
  const hill = (base, amp, seed) => (x) => base + Math.sin((x / w) * 4.2 + seed) * amp + Math.sin((x / w) * 9.7 + seed * 2.3) * amp * 0.35;
  const drawScenery = () => {
    const c = scenery.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineWidth = 1;
    c.strokeStyle = INK;
    const r = Math.min(w * 0.105, h * 0.27);
    const [sx, sy] = [w * 0.76, h * 0.34];
    c.save();
    c.beginPath();
    c.arc(sx, sy, r, 0, Math.PI * 2);
    c.fillStyle = '#d98a6c';
    c.fill();
    c.clip();
    c.strokeStyle = '#a13d22';
    // Ruled closer together towards the foot, so the disc reads as round.
    for (let y = sy - r, i = 0; y < sy + r; i += 1) {
      c.beginPath();
      c.moveTo(sx - r, y);
      c.lineTo(sx + r, y);
      c.stroke();
      y += lerp(11, 3, clamp((y - sy + r) / (2 * r)));
    }
    c.restore();
    c.beginPath();
    c.arc(sx, sy, r, 0, Math.PI * 2);
    c.lineWidth = 1.5;
    c.stroke();
    // Its circle is struck from a centre line, like everything else on the page.
    c.lineWidth = 0.8;
    c.setLineDash([12, 4, 2, 4]);
    c.beginPath();
    c.moveTo(sx - r * 1.35, sy);
    c.lineTo(sx + r * 1.35, sy);
    c.moveTo(sx, sy - r * 1.3);
    c.lineTo(sx, sy + r * 1.3);
    c.stroke();
    c.setLineDash([]);
    [[h * 0.5, h * 0.075, 0.6, '#d9cfae', 0.3], [h * 0.62, h * 0.06, 3.4, '#bfc3a0', 0.42]].forEach(([base, amp, seed, fill, tone]) => {
      const y = hill(base, amp, seed);
      const trace = (off) => {
        c.beginPath();
        for (let x = -4; x <= w + 4; x += 8) c.lineTo(x, y(x) + off + off * 0.35 * Math.sin((x / w) * 6 + seed));
      };
      trace(0);
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.fillStyle = fill;
      c.fill();
      trace(0);
      c.globalAlpha = 1;
      c.lineWidth = 1.4;
      c.stroke();
      c.lineWidth = 0.8;
      c.globalAlpha = tone;
      for (let off = 6, gap = 6; off < h * 0.4; off += gap, gap *= 1.09) {
        trace(off);
        c.stroke();
      }
      c.globalAlpha = 1;
    });
  };

  // ---- Planting
  const plant = () => {
    const rnd = dice(77);
    const unit = clamp(w / 1440) * 0.45 + 0.55;
    const tallness = Math.min(1, Math.max(0.36, h / 630)) ** 1.25; // short beside small lettering
    const row = (y, tall, gap, tones, push, soil, line) => {
      const n = Math.ceil(w / (gap * unit)) + 2;
      const roll = (x) => h * y + Math.sin((x / w) * 7 + y * 40) * h * 0.012;
      return {
        y: h * y, roll, push, soil, line,
        blades: Array.from({ length: n }, (_, i) => ({
          x: (i + rnd() * 1.1 - 0.5) * gap * unit,
          h: tall * tallness * (0.55 + rnd() * 0.75),
          w: (2.2 + rnd() * 2.4) * unit * (0.7 + push * 0.5),
          bow: (rnd() - 0.5) * 0.7,
          tone: tones[Math.floor(rnd() * tones.length)],
          late: rnd() * 0.35,
          a: 0, v: 0,
        })),
      };
    };
    far = [
      row(0.68, 34, 9, FAR, 0.35, '#b0bc99', 0.3),
      row(0.76, 46, 10, FAR, 0.6, '#a5b592', 0.4),
    ];
    rows = [
      row(0.885, 58, 9, MID, 0.85, '#5d8a75', 0.85),
      row(0.95, 72, 10, NEAR, 1, '#2c6759', 1),
      row(1.04, 88, 12, NEAR, 1.15, '#24443e', 1),
    ];
    clocks = [[0.045, 168, 15], [0.09, 118, 11], [0.35, 132, 12], [0.605, 196, 16], [0.645, 140, 12], [0.965, 176, 14]].map(([x, tall, r]) => ({
      x: w * x, y: h * 0.98, h: tall * tallness, r: r * unit * 0.9, a: 0, v: 0, full: 1,
    }));
    seeds = [];
  };

  const wind = (x, t) => 0.1 * Math.sin(t * 0.9 - x * 0.0042) + 0.055 * Math.sin(t * 1.9 - x * 0.011) + 0.05;
  // One spring step. Blades near the cursor are pushed away from it and dragged along by it.
  const spring = (b, t, dt, tipY, push) => {
    let to = wind(b.x, t) * (0.6 + push * 0.5);
    const d = b.x - cursor.x;
    const reach = 130;
    if (Math.abs(d) < reach && cursor.y > tipY - 50) {
      const near = (1 - Math.abs(d) / reach) ** 1.4;
      to += near * push * ((d < 0 ? -1 : 1) * 0.95 + Math.max(-0.7, Math.min(0.7, cursor.vx * 0.0011)));
    }
    b.v += ((to - b.a) * 85 - b.v * 8.5) * dt;
    b.a += b.v * dt;
  };

  // The same blade in 2D, for the far rows, which are only drawn once.
  const still = (c, r) => {
    c.lineWidth = 0.9;
    c.strokeStyle = `rgb(43 33 25 / ${r.line})`;
    c.fillStyle = r.soil;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 24; x += 24) c.lineTo(x, r.roll(x) - 1);
    c.lineTo(w, h);
    c.fill();
    r.blades.forEach((b) => {
      const y = r.roll(b.x);
      const a = wind(b.x, 0);
      const [m, e] = [a * 0.45 + b.bow * 0.2, a * 1.25 + b.bow];
      const [mx, my] = [b.x + Math.sin(m) * b.h * 0.55, y - Math.cos(m) * b.h * 0.55];
      c.beginPath();
      c.moveTo(b.x - b.w, y);
      c.quadraticCurveTo(mx - b.w * 0.95, my, mx + Math.sin(e) * b.h * 0.5, my - Math.cos(e) * b.h * 0.5);
      c.quadraticCurveTo(mx + b.w * 0.95, my, b.x + b.w, y);
      c.fillStyle = b.tone;
      c.fill();
      c.stroke();
    });
  };

  const puff = (c, x, y, r, full) => {
    c.beginPath();
    c.arc(x, y, r * 1.05, 0, Math.PI * 2);
    c.fillStyle = '#efe6d1';
    c.globalAlpha = 0.92 * full;
    c.fill();
    c.globalAlpha = 1;
    c.beginPath();
    for (let i = 0; i < 18; i += 1) {
      if (i / 18 >= full) break;
      const a = i * 2.4;
      const q = r * (0.72 + 0.28 * ((i * 7) % 5) / 4);
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      c.moveTo(x + Math.cos(a - 0.22) * q * 1.12, y + Math.sin(a - 0.22) * q * 1.12);
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      c.lineTo(x + Math.cos(a + 0.22) * q * 1.12, y + Math.sin(a + 0.22) * q * 1.12);
    }
    c.stroke();
    c.beginPath();
    c.arc(x, y, r * 0.2, 0, Math.PI * 2);
    c.fillStyle = '#a13d22';
    c.fill();
  };

  const draw = (t, dt) => {
    cf.setTransform(dpr, 0, 0, dpr, 0, 0);
    cf.clearRect(0, 0, w, h);
    cf.strokeStyle = INK;
    cf.lineJoin = 'round';
    const up = (x, late) => smooth(clamp(grow.v * 1.9 - late - Math.abs(x / w - 0.5) * 0.9));
    clocks.forEach((k) => {
      if (dt) spring(k, t, dt, k.y - k.h, 0.7);
      const g = up(k.x, 0.3);
      if (g < 0.05) return;
      const [mx, my] = [k.x + Math.sin(k.a * 0.4) * k.h * 0.5 * g, k.y - k.h * 0.5 * g];
      const [tx, ty] = [mx + Math.sin(k.a) * k.h * 0.5 * g, my - Math.cos(k.a) * k.h * 0.5 * g];
      cf.lineWidth = 1.6;
      cf.beginPath();
      cf.moveTo(k.x, k.y);
      cf.quadraticCurveTo(mx, my, tx, ty);
      cf.stroke();
      cf.lineWidth = 0.9;
      puff(cf, tx, ty, k.r * g, k.full);
      // Brushed hard enough, a clock lets its seeds go, then slowly grows new ones.
      if (dt && k.full > 0.9 && Math.abs(k.v) > 2.4) {
        k.full = 0;
        for (let s = 0; s < 12; s += 1) seeds.push({ x: tx, y: ty, vx: k.v * 22 + (s - 6) * 9, vy: -30 - (s % 4) * 16, a: s, age: 0 });
      }
      k.full = Math.min(1, k.full + dt * 0.16);
    });
    if (grass) {
      rows.forEach((r) => {
        r.blades.forEach((b, i) => {
          if (dt) spring(b, t, dt, r.y - b.h, r.push);
          else b.a = wind(b.x, 0);
          r.live.setXY(i, b.a, up(b.x, b.late));
        });
        r.live.needsUpdate = true;
      });
      grass.draw();
    }
    seeds = seeds.filter((s) => s.age < 7 && s.x < w + 40 && s.x > -40);
    seeds.forEach((s) => {
      s.age += dt;
      s.vx += (34 + Math.sin(t + s.a) * 16 - s.vx) * dt * 0.9;
      s.vy += (-9 + Math.sin(t * 1.4 + s.a * 2) * 13 - s.vy) * dt * 0.9;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      cf.globalAlpha = clamp((7 - s.age) / 2);
      cf.save();
      cf.translate(s.x, s.y);
      cf.rotate(Math.sin(t * 1.2 + s.a) * 0.4);
      cf.beginPath();
      cf.moveTo(0, 9);
      cf.lineTo(0, 0);
      for (let i = -2; i <= 2; i += 1) {
        cf.moveTo(0, 0);
        cf.lineTo(i * 3, -6 + Math.abs(i));
      }
      cf.stroke();
      cf.restore();
      cf.globalAlpha = 1;
    });
  };

  const resize = () => {
    const r = root.getBoundingClientRect();
    if (!r.width || (r.width === w && r.height === h)) return;
    [w, h] = [r.width, r.height];
    dpr = Math.min(window.devicePixelRatio, 1.75);
    [scenery, farA, farB, heads].forEach((c) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
    plant();
    drawScenery();
    [farA, farB].forEach((el, i) => {
      const c = el.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      still(c, far[i]);
      el.style.transformOrigin = `50% ${far[i].y}px`; // sways from its roots
    });
    grass?.size(w, h, dpr);
    grass?.plant(rows, w, h);
    draw(0, 0);
    if (!grass) rows.forEach((r) => still(near.getContext('2d'), r));
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  if (reduce) return { dispose() { ro.disconnect(); grass?.dispose(); } };

  let clock = 0;
  let seen = false;
  const tick = (time, delta) => {
    if (!seen || document.hidden) return;
    const dt = Math.min(0.033, delta / 1000);
    clock += dt;
    cursor.vx *= Math.exp(-dt * 7);
    draw(clock, dt);
  };
  gsap.ticker.add(tick);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; root.toggleAttribute('data-wind', seen); });
  io.observe(root);

  const foot = root.parentElement;
  let stamp = 0;
  const move = (e) => {
    const r = root.getBoundingClientRect();
    const [x, now] = [e.clientX - r.left, performance.now()];
    if (now - stamp < 120) cursor.vx = lerp(cursor.vx, ((x - cursor.x) / Math.max(8, now - stamp)) * 1000, 0.4);
    stamp = now;
    cursor.x = x;
    cursor.y = e.clientY - r.top;
  };
  const leave = () => { cursor.x = cursor.y = -999; cursor.vx = 0; };
  foot.addEventListener('pointermove', move, { passive: true });
  foot.addEventListener('pointerleave', leave);
  foot.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && leave());

  gsap.registerPlugin(ScrollTrigger);
  const tl = gsap
    .timeline({ scrollTrigger: { trigger: root, start: 'top 72%', once: true } })
    .to(grow, { v: 1, duration: 2.6, ease: 'power1.out' }, 0)
    .from(letters, { yPercent: 118, rotation: (i) => (i % 2 ? 7 : -7), duration: 1.5, ease: 'expo.out', stagger: { each: 0.06, from: 'center' }, clearProps: 'transform' }, 0.25);

  return {
    dispose() {
      tl.scrollTrigger?.kill();
      tl.kill();
      io.disconnect();
      ro.disconnect();
      grass?.dispose();
      gsap.ticker.remove(tick);
      foot.removeEventListener('pointermove', move);
      foot.removeEventListener('pointerleave', leave);
    },
  };
}
