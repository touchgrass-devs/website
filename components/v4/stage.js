import * as THREE from 'three';
import { gsap } from 'gsap';
import { raw } from './kit';
import { buildModels } from './models';

const DEG = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);

// One pose per plate. az/el turn the drawing; low and z are section planes; k opens the object, 0 to 1.
const BASE = { az: 32, el: 25, low: 99, z: 99, k: 1, cx: 0, cy: 2.3, cz: 0.3, ring: 1, w: 11.4, h: 8.6, sun: -46, sunEl: 42 };
const POSES = {
  hero: { ...BASE, low: 6, cy: 2.45, cz: 0.6, w: 11 },
  web: { ...BASE, az: -30, el: 15, cy: 2.85, cz: 0.4, ring: 0.8, w: 9.6, h: 7.8, sun: -34, sunEl: 36 },
  manifesto: { ...BASE, az: 24, el: 19, cy: 2.45, cz: 0.1, ring: 0.9, w: 9.4, h: 6.3, sun: -44 },
  apps: { ...BASE, az: 31, el: 23, cy: 2.75, cz: 0.5, ring: 0.84, w: 9.6, h: 8.6, sun: -36 },
  ai: { ...BASE, az: 13, el: 13, z: 0.02, cy: 2.75, w: 10.2, h: 7.4, sun: -8, sunEl: 34 },
  support: { ...BASE, az: 33, el: 22, cx: -0.3, cy: 3.0, ring: 0.94, w: 11, h: 9.2, sun: -40 },
  s1: { ...BASE, az: 28, el: 20, cy: 1.75, cz: 0, ring: 0.86, w: 9, h: 6.4 },
  s2: { ...BASE, az: -26, el: 27, cy: 1.75, cz: 0, ring: 0.76, w: 8, h: 5.8, sun: -52 },
  s3: { ...BASE, az: 25, el: 16, cx: -0.1, cy: 3.0, cz: 0, ring: 0.86, w: 9, h: 7.6 },
  s4: { ...BASE, az: 28, el: 14, cx: -0.3, cy: 3.0, cz: 0, ring: 0.7, w: 7.6, h: 7.4 },
  g1: { ...BASE, az: 16, el: 9, cx: 0, cy: 2.3, cz: 0, ring: 0, w: 5.7, h: 5.4 },
  g2: { ...BASE, az: 24, el: 9, cy: 2.3, cz: 0, ring: 0, w: 5.7, h: 5.4 },
  g3: { ...BASE, az: 16, el: 9, cy: 2.3, cz: 0, ring: 0, w: 5.7, h: 5.4 },
  g4: { ...BASE, az: 22, el: 9, cx: 0.4, cy: 1.9, cz: 0, ring: 0, w: 6.1, h: 5.4 },
  contact: { ...BASE, az: -32, el: 17, cy: 2.3, cz: 0.9, ring: 0.8, w: 8.4, h: 6.8, sun: -62, sunEl: 40 },
};
// Where each drawing starts before it turns into place: flat and closed.
const FROM = {
  hero: { ...POSES.hero, az: 0, el: 88, low: 0.42 },
  web: { ...POSES.web, az: 0, el: 0, k: 0 },
  apps: { ...POSES.apps, az: 0, el: 0, k: 0 },
  ai: { ...POSES.ai, az: -70, el: 24, z: 2.6, k: 0 },
  support: { ...POSES.support, az: 100, el: 12, k: 0 },
  manifesto: { ...POSES.manifesto, az: -40, el: 40, k: 0 },
  s1: { ...POSES.s1, az: 0, el: 88, k: 0 },
  s2: { ...POSES.s2, az: 0, el: 60, k: 0 },
  s3: { ...POSES.s3, az: -30, el: 6, k: 0 },
  s4: { ...POSES.s4, az: -40, el: 4, k: 0 },
  g1: { ...POSES.g1, az: -24, k: 0 },
  g2: { ...POSES.g2, az: -30, k: 0 },
  g3: { ...POSES.g3, az: -24, k: 0 },
  g4: { ...POSES.g4, az: -24, k: 0 },
  contact: { ...POSES.contact, az: 30, el: 8, k: 0 },
};

// Callouts: anchor on the object, then where the letter sits relative to it (in px at a 640px-wide plate).
export const CALLOUTS = {
  manifesto: [
    { part: 'phone', at: [-2.0, 2.0, 1.5], to: [-90, -80] },
    { part: 'chair', at: [1.6, 2.6, 0.2], to: [190, 10] },
  ],
  web: [
    { part: 'brand', at: [-1.6, 4.52, 1.6], to: [44, -52] },
    { part: 'button', at: [-3.0, 2.72, 2.6], to: [-130, 50] },
    { part: 'landing', at: [2.9, 3.6, 1.6], to: [90, -60] },
    { part: 'cards', at: [2.9, 1.1, 1.6], to: [80, 50] },
  ],
  apps: [
    { part: 'charts', at: [2.3, 5.2, -0.8], to: [100, -20] },
    { part: 'portal', at: [-1.75, 1.2, 1.9], to: [-150, 40] },
    { part: 'admin', at: [-2.5, 2.9, 0.6], to: [-80, -50] },
    { part: 'drawers', at: [2.5, 0.8, 2.0], to: [80, 40] },
  ],
  ai: [
    { part: 'm1', at: [0.1, 3.4, 0.4], to: [150, -170] },
    { part: 'm2', at: [0.8, 2.0, 0], to: [110, 120] },
    { part: 'm3', at: [-1.45, 3.5, 0], to: [-150, -110] },
    { part: 'm4', at: [-3.9, 2.4, -0.3], to: [-30, -90] },
  ],
  support: [
    { part: 'fan', at: [2.1, 2.3, -0.4], to: [120, -20] },
    { part: 'module', at: [0.2, 5.7, 0.6], to: [-150, -40] },
    { part: 'scaffold', at: [-3.28, 3.35, 0.35], to: [-70, -90] },
    { part: 'dish', at: [1.6, 5.8, -0.9], to: [90, -30] },
  ],
};
// Measured lines, along an edge of the object and pushed off it by `off` px.
const DIMS = {
  web: [
    { a: [-3.6, 5.45, -1.6], b: [3.6, 5.45, -1.6], off: [0, -34] },
    { a: [-3.6, 0.45, -1.6], b: [-3.6, 5.45, -1.6], off: [-38, 0] },
  ],
};

const LIGHT = { paper: 0xe8ddc3, ink: 0x2b2119, rose: 0xcf8570 };
const NIGHT = { paper: 0x24443e, ink: 0xeadfc4, rose: 0xc4674a };

// Nothing moves in these until they are hovered.
const STILL = /^(s2|s4|g1|g4)$/;
// These parts are a whole object, so a hover moves them and leaves their colours alone.
const WHOLE = /^(s\d|g\d|chair|phone|post)$/;

export function createStage() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // One renderer draws off the page. Each finished drawing is copied into its own plate's canvas,
  // so drawings are part of the paper and can't slip against it while the page scrolls.
  const glass = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: glass, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0, 0);
  const b = buildModels();
  if (window.innerWidth < 700) b.sun.shadow.mapSize.set(1024, 1024);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const focus = new THREE.Vector3();
  const v = new THREE.Vector3();

  const slots = [...document.querySelectorAll('[data-slot]')].map((el) => ({
    el,
    id: el.dataset.slot,
    night: el.dataset.night !== undefined,
    letters: [...el.querySelectorAll('[data-letter]')],
    dims: [...el.querySelectorAll('[data-dim]')],
    canvas: el.querySelector('canvas'),
    ctx: el.querySelector('canvas').getContext('2d'),
    sideways: el.dataset.axis === 'x',
    turn: { az: 0, el: 0 },
    enter: 0,
    last: 0,
    sig: '',
  }));
  const themes = [LIGHT, NIGHT].map((t) => ({ paper: raw(t.paper), ink: raw(t.ink), rose: raw(t.rose) }));

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let [gw, gh] = [0, 0];
  const resize = () => {
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio, 2);
  };
  resize();
  window.addEventListener('resize', resize);

  // Grass leans away from the cursor. The light stays still: moving it made every ruled line crawl.
  const pointer = { x: 0 };
  const leanX = gsap.quickTo(pointer, 'x', { duration: 1.4, ease: 'power3.out' });
  const onMove = (e) => {
    if (e.pointerType === 'mouse') leanX((e.clientX / vw - 0.5) * 44);
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  // Drag to turn, then it settles back to the drawn angle.
  const offDrag = slots.map((s) => {
    let from = null;
    const down = (e) => {
      if (e.target.closest('button, a, [data-letter]')) return;
      from = { x: e.clientX, y: e.clientY, az: s.turn.az, el: s.turn.el };
      gsap.killTweensOf(s.turn);
      s.el.setPointerCapture(e.pointerId);
      s.el.dataset.turning = '';
    };
    const move = (e) => {
      if (!from) return;
      s.turn.az = from.az - (e.clientX - from.x) * 0.35;
      s.turn.el = Math.max(-14, Math.min(40, from.el + (e.clientY - from.y) * 0.2));
    };
    const up = () => {
      if (!from) return;
      from = null;
      delete s.el.dataset.turning;
      gsap.to(s.turn, { az: Math.round(s.turn.az / 360) * 360, el: 0, duration: reduce ? 0 : 1.6, ease: 'expo.inOut', onComplete: () => { s.turn.az = 0; } });
    };
    s.el.addEventListener('pointerdown', down);
    s.el.addEventListener('pointermove', move);
    s.el.addEventListener('pointerup', up);
    s.el.addEventListener('pointercancel', up);
    return () => {
      s.el.removeEventListener('pointerdown', down);
      s.el.removeEventListener('pointermove', move);
      s.el.removeEventListener('pointerup', up);
      s.el.removeEventListener('pointercancel', up);
    };
  });

  // Hovering a line of the key colours its part.
  const heat = Object.fromEntries(Object.keys(b.hot).map((k) => [k, { v: 0 }]));
  const drive = (name, v, duration = 1) => gsap.to(act, { [name]: v, duration: reduce ? 0 : duration, ease: 'power2.inOut', overwrite: 'auto' });
  const act = {}; // the same part's movement, a little slower than its colour
  let busyUntil = 0;
  const busy = () => performance.now() < busyUntil;
  const setHot = (part, on) => {
    if (!heat[part]) return;
    busyUntil = performance.now() + 1300;
    gsap.to(heat[part], { v: on ? 1 : 0, duration: on ? 0.35 : 0.6, ease: 'power2.out', overwrite: true });
    gsap.to(act, { [part]: on ? 1 : 0, duration: on ? 1.2 : 0.9, ease: on ? 'expo.out' : 'power2.inOut', overwrite: 'auto' });
  };
  Object.keys(heat).concat('fill', 'sent').forEach((k) => { act[k] = 0; });

  // Opening: the plan, then the machine rises through the section plane while the page tilts up. Last, the grass.
  const intro = { t: reduce ? 1 : 0, rise: reduce ? 1 : 0, grow: reduce ? 1 : 0 };
  const introTl = gsap.timeline({ delay: 0.35 });
  if (!reduce) {
    introTl
      .to(intro, { t: 1, duration: 2.6, ease: 'expo.inOut' }, 0.5)
      .to(intro, { rise: 1, duration: 2.6, ease: 'power2.inOut' }, 0.9)
      .to(intro, { grow: 1, duration: 1.8, ease: 'power2.out' }, 3.0);
  }

  const pose = {};
  const mix = (a, c, t) => Object.keys(c).forEach((k) => { pose[k] = lerp(a[k], c[k], t); });

  const project = (p, w, h, pad) => {
    v.set(...p).project(camera);
    return [((v.x + 1) / 2) * (w + pad * 2) - pad, ((1 - v.y) / 2) * (h + pad * 2) - pad];
  };

  let clock = 0;
  const goal = (s, r) => {
    if (s.id === 'hero') return intro.t;
    if (reduce) return 1;
    const mid = r.top + r.height / 2;
    const startAt = vh + r.height * 0.3;
    const endAt = Math.max(vh * 0.68, vh * 0.3 + r.height * 0.5);
    const y = clamp((startAt - mid) / (startAt - endAt));
    return s.sideways ? Math.min(y, clamp((vw * 1.05 - (r.left + r.width / 2)) / (vw * 0.42))) : y;
  };
  const draw = (s, r, t, dt) => {
    const own = POSES[s.id];
    if (s.id === 'hero') {
      mix(FROM.hero, own, intro.t);
      pose.low = lerp(FROM.hero.low, own.low, intro.rise);
    } else {
      // Each object starts flat and closed, and opens as its plate scrolls into place.
      mix(FROM[s.id], own, smooth(s.enter));
    }
    const { planes, cut, shared } = b;
    const set = b.sets[s.id];
    Object.entries(b.m).forEach(([name, m]) => { m.root.visible = set.includes(name); });
    const hero = s.id === 'hero';
    b.m.computer.planter.visible = hero && pose.low > 4.4;
    const state = { k: pose.k, act, t, dt, grow: intro.grow, wind: -pointer.x * 0.009 };
    set.forEach((name) => b.m[name].update(state));

    b.ground.visible = pose.ring > 0;
    b.ground.scale.set(pose.ring || 1, 1, pose.ring || 1);

    planes.low.constant = cut.lowY.value = pose.low;
    planes.z.constant = cut.z.value = pose.z;

    const theme = themes[s.night ? 1 : 0];
    shared.uPaper.value.copy(theme.paper);
    shared.uInk.value.copy(theme.ink);
    shared.uRose.value.copy(theme.rose);
    shared.uDark.value = s.night ? 1 : 0;
    Object.keys(heat).forEach((k) => { b.hot[k].value = WHOLE.test(k) ? 0 : heat[k].v; });

    // While a drawing turns its shade is a flat wash; the ruling is cut once it settles.
    shared.uCalm.value = 1 - smooth(clamp((s.enter - 0.8) / 0.2));
    const sa = pose.sun * DEG;
    const se = pose.sunEl * DEG;
    shared.uSun.value.set(Math.sin(sa) * Math.cos(se), Math.sin(se), Math.cos(sa) * Math.cos(se));
    b.sun.target.position.set(0, 2, 0);
    b.sun.position.copy(shared.uSun.value).multiplyScalar(22).add(b.sun.target.position);

    // Orthographic: a drawing has no vanishing point.
    const pad = Math.min(80, vw * 0.04);
    const w = r.width + pad * 2;
    const h = r.height + pad * 2;
    const ppu = Math.min(r.width / pose.w, r.height / pose.h);
    camera.left = -w / 2 / ppu;
    camera.right = w / 2 / ppu;
    camera.top = h / 2 / ppu;
    camera.bottom = -h / 2 / ppu;
    camera.updateProjectionMatrix();
    const az = (pose.az + s.turn.az) * DEG;
    const el = Math.max(0, Math.min(88, pose.el + s.turn.el)) * DEG;
    focus.set(pose.cx, pose.cy * lerp(0.15, 1, smooth(clamp((90 - el / DEG) / 60))), pose.cz);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(40).add(focus);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    b.yaw.forEach((o) => { o.rotation.y = az; });
    b.face.forEach((o) => { o.parent.getWorldQuaternion(q).invert(); o.quaternion.copy(q.multiply(camera.quaternion)); });
    shared.uSpace.value = 4.6 / ppu;
    const thin = clamp(ppu / 62);
    Object.values(b.lineMats).forEach((m) => {
      m.resolution.set(w, h);
      m.linewidth = m.userData.w * lerp(0.7, 1, thin);
    });

    const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (pw > gw || ph > gh) {
      [gw, gh] = [Math.max(pw, gw), Math.max(ph, gh)];
      renderer.setSize(gw, gh, false);
    }
    if (s.canvas.width !== pw || s.canvas.height !== ph) {
      s.canvas.width = pw;
      s.canvas.height = ph;
      Object.assign(s.canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w}px`, height: `${h}px` });
    }
    renderer.setViewport(0, 0, pw, ph);
    renderer.render(b.scene, camera);
    s.ctx.globalCompositeOperation = 'copy';
    s.ctx.drawImage(glass, 0, gh - ph, pw, ph, 0, 0, pw, ph);

    // Letters and dimension lines live in the plate's own SVG, so they scroll with the paper.
    const show = clamp((s.enter - 0.82) / 0.18);
    const k = Math.min(1, r.width / 640) * (r.width < 480 ? 1.15 : 1);
    (CALLOUTS[s.id] || []).forEach((c, i) => {
      const g = s.letters[i];
      if (!g) return;
      const [ax, ay] = project(c.at, r.width, r.height, pad);
      const lx = Math.max(16, Math.min(r.width - 16, ax + c.to[0] * k));
      const ly = Math.max(16, Math.min(r.height - 16, ay + c.to[1] * k));
      const len = Math.hypot(lx - ax, ly - ay) || 1;
      const [line, dot, mark] = g.children;
      line.setAttribute('x1', ax);
      line.setAttribute('y1', ay);
      line.setAttribute('x2', lerp(ax, lx - ((lx - ax) / len) * 15, show));
      line.setAttribute('y2', lerp(ay, ly - ((ly - ay) / len) * 15, show));
      dot.setAttribute('cx', ax);
      dot.setAttribute('cy', ay);
      mark.setAttribute('transform', `translate(${lx} ${ly})`);
      g.style.opacity = show;
    });
    (DIMS[s.id] || []).forEach((d, i) => {
      const g = s.dims[i];
      if (!g) return;
      const A = project(d.a, r.width, r.height, pad);
      const B = project(d.b, r.width, r.height, pad);
      const off = [d.off[0] * Math.max(0.55, k), d.off[1] * Math.max(0.7, k)];
      const [x1, y1, x2, y2] = [A[0] + off[0], A[1] + off[1], B[0] + off[0], B[1] + off[1]];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [ux, uy] = [((x2 - x1) / len) * 9, ((y2 - y1) / len) * 9];
      const o = Math.hypot(...off);
      const [ox, oy] = [(off[0] / o) * 8, (off[1] / o) * 8];
      const tick = (x, y) => `M${x - 5} ${y + 5}l10 -10`;
      const ext = (P, x, y) => `M${P[0] + ox} ${P[1] + oy}L${x + ox} ${y + oy}`;
      g.children[0].setAttribute('d', `M${x1 - ux} ${y1 - uy}L${x2 + ux} ${y2 + uy}${tick(x1, y1)}${tick(x2, y2)}${ext(A, x1, y1)}${ext(B, x2, y2)}`);
      const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      g.children[1].setAttribute('transform', `translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${deg})`);
      g.style.opacity = show;
    });
    if (s.read === undefined) s.read = s.el.parentElement.querySelector('[data-angle]');
    if (s.read) s.read.textContent = `${Math.round((((pose.az + s.turn.az) % 360) + 360) % 360)}°`;
  };

  const q = new THREE.Quaternion();
  let last = 0;
  const tick = (time) => {
    if (document.hidden) return;
    const step = Math.min(0.05, time - last);
    last = time;
    clock += step;
    const ease = 1 - Math.exp(-step * 10);
    let drew = 0;
    let idle = null;
    const print = (s, r) => {
      const dt = Math.min(0.05, time - s.last);
      s.last = time;
      draw(s, r, clock, reduce ? 0 : dt);
    };
    slots.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80 || r.right < -80 || r.left > vw + 80 || !r.width) return;
      const to = goal(s, r);
      s.enter = s.id === 'hero' || Math.abs(to - s.enter) < 0.0008 ? to : lerp(s.enter, to, ease);
      const sig = `${s.enter}|${s.turn.az}|${s.turn.el}|${r.width}|${r.height}|${dpr}|${s.id === 'hero' ? `${intro.rise}${intro.grow}` : ''}`;
      // Full rate while it turns or answers a hover.
      if (sig !== s.sig || busy()) {
        s.sig = sig;
        drew += 1;
        print(s, r);
      } else if (!STILL.test(s.id) && time - s.last > 1 / 31 && (!idle || s.last < idle[0].last)) idle = [s, r];
    });
    // Small idle movements take turns, one drawing a frame, and wait while another is turning.
    if (idle && (!drew || time - idle[0].last > 1 / 12)) print(...idle);
  };
  const raf = requestAnimationFrame(() => gsap.ticker.add(tick));

  return {
    setHot,
    drive,
    introTl,
    dispose() {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      introTl.kill();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      offDrag.forEach((f) => f());
      b.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
      renderer.dispose();
    },
  };
}
