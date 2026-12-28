import * as THREE from 'three';
import { gsap } from 'gsap';
import { raw } from './kit';
import { CALLOUTS } from './callouts';
import { createModels } from './models';
import { clamp, lerp, smooth } from './shapes';

const DEG = Math.PI / 180;

// One pose per plate. az/el turn the drawing; low and z are section planes; k opens the object, 0 to 1.
const BASE = { az: 32, el: 25, low: 99, z: 99, k: 1, cx: 0, cy: 2.3, cz: 0.3, ring: 1, w: 11.4, h: 8.6, sun: -46, sunEl: 42 };
const POSES = {
  hero: { ...BASE, az: 30, el: 23, low: 6, cy: 2.98, cz: 0.1, ring: 0.84, w: 9.6, h: 8.8 },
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
  faq: { ...BASE, az: 0, el: 19, cy: 1.35, cz: 0.4, ring: 0, w: 7.3, h: 5.3, sun: -48, sunEl: 40 },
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
  faq: { ...POSES.faq, az: -120, el: 70 },
  contact: { ...POSES.contact, az: 30, el: 8, k: 0 },
};
// Where the camera goes when a part is hovered: round to that part, and closer.
const VIEWS = {
  web: {
    brand: { az: -14, el: 9, cx: 0, cy: 3.3, cz: 1.2, w: 8.6, h: 6.9 },
    button: { az: -44, el: 17, cx: 0, cy: 2.8, w: 8.2, h: 6.6 },
    landing: { az: -12, el: 10, cx: 0.3, cy: 3.3, w: 8.4, h: 6.8 },
    cards: { az: -40, el: 21, cy: 2.1, cz: 0.8, w: 8.4, h: 6.8 },
  },
  apps: {
    charts: { az: 42, el: 17, cx: 0.2, cy: 3.8, w: 8.0, h: 7.2 },
    portal: { az: 10, el: 17, cx: -0.5, cy: 2.65, cz: 1.2, w: 8.0, h: 7.7 },
    admin: { az: 24, el: 32, cy: 3.4, cz: 1.0, w: 7.8, h: 7.0 },
    drawers: { az: 52, el: 26, cx: 0.8, cy: 2.5, cz: 1.2, w: 8.6, h: 8.1 },
  },
  ai: {
    m1: { az: -6, el: 10, cy: 3.3, w: 8.4, h: 6.1 },
    m2: { az: 6, el: 15, cy: 2.3, w: 6.6, h: 4.8 },
    m3: { az: 24, el: 11, cy: 3.1, w: 8.0, h: 5.8 },
    m4: { az: 4, el: 20, cy: 2.3, w: 10.0, h: 6.9 },
  },
  support: {
    fan: { az: 58, el: 16, cx: 1.2, cy: 3.0, w: 9.2, h: 8.2 },
    module: { az: 22, el: 20, cx: -0.4, cy: 4.6, w: 8.4, h: 7.0 },
    scaffold: { az: -8, el: 20, cx: -1.9, cy: 3.5, w: 7.8, h: 7.0 },
    dish: { az: 20, el: 12, cx: 0.5, cy: 4.2, w: 9.0, h: 7.5 },
  },
  manifesto: {
    phone: { az: 4, el: 15, cx: -1.6, cy: 2.0, cz: 1.2, w: 5.8, h: 3.9 },
    chair: { az: 42, el: 17, cx: 0.7, cy: 2.8, w: 7.8, h: 5.2 },
  },
  s1: { s1: { az: 46, el: 32, cy: 1.4, w: 8.4, h: 6.0 } },
  s2: { s2: { az: -12, el: 40, cy: 2.2, w: 6.4, h: 4.6 } },
  s3: { s3: { az: 12, el: 18, cx: 0.2, w: 9.4, h: 7.8 } },
  s4: { s4: { az: 40, el: 10, cx: -0.1, cy: 4.1, w: 8.8, h: 8.8 } },
  g1: { g1: { az: 30, el: 13, cx: -0.5, w: 5.2, h: 4.9 } },
  g2: { g2: { el: 5, w: 5.3, h: 5.0 } },
  g3: { g3: { az: 30, el: 14 } },
  g4: { g4: { az: 6, el: 13, w: 5.7, h: 5.0 } },
};
// How long a hover takes to play, in seconds. Anything not listed takes 1.6.
const PLAY = { s1: 3.4, s2: 5, s3: 4.2, s4: 3.8, g1: 2.2, g2: 2.4, g3: 2.6, g4: 2.2, phone: 1.8, chair: 1.8 };
// The process drawings make themselves once, at their own pace, however fast the page scrolls.
const MAKE = { s1: 3.2, s2: 5.2, s3: 3.6, s4: 3.2 };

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
const SETTLES = /^(s2|g1|g4)$/; // and these hold still again once a hover has played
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
  renderer.shadowMap.autoUpdate = false;
  renderer.setScissorTest(true);
  const b = createModels();
  b.need('hero');
  if (window.innerWidth < 700) b.sun.shadow.mapSize.set(768, 768);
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
  let quality = 1; // drops only on a device that can't keep up
  let idleGap = 1 / 31;
  let [gw, gh] = [0, 0];
  const resize = () => {
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    const full = Math.min(window.devicePixelRatio, 2);
    dpr = Math.max(Math.min(full, 1.25), full * quality);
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
  const heat = Object.fromEntries(['post', ...Object.values(VIEWS).flatMap(Object.keys)].map((k) => [k, { v: 0 }]));
  const drive = (name, v, duration = 1) => gsap.to(act, { [name]: v, duration: reduce ? 0 : duration, ease: 'power2.inOut', overwrite: 'auto' });
  const act = {}; // the same part's movement, a little slower than its colour
  const setHot = (part, on) => {
    if (!heat[part]) return;
    gsap.to(heat[part], { v: on ? 1 : 0, duration: on ? 0.6 : 0.9, ease: 'power2.inOut', overwrite: true });
    if (part === 's2') {
      // Drawn once from start to end, even if the pointer leaves halfway.
      if (on && !reduce && !act.s2) gsap.to(act, { s2: 1, duration: PLAY.s2, ease: 'none', onComplete: () => { act.s2 = 0; } });
      return;
    }
    const long = PLAY[part] || 1.6;
    const from = act[part];
    const span = reduce ? 0 : on ? Math.max(0.5, long * (1 - from)) : Math.max(0.5, Math.min(1.9, long) * from);
    gsap.to(act, { [part]: on ? 1 : 0, duration: span, ease: on && long === 1.6 ? 'power3.inOut' : 'power1.inOut', overwrite: 'auto' });
  };
  Object.keys(heat).concat('fill', 'sent', 'faq').forEach((k) => { act[k] = 0; });

  // Opening: the plan, then the machine rises through the section plane while the page tilts up. Last, the grass.
  const intro = { t: reduce ? 1 : 0, rise: reduce ? 1 : 0, grow: reduce ? 1 : 0 };
  const introTl = gsap.timeline({ delay: 0.35, paused: true }); // played once the first drawing is on the page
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

  // The visitor's own keyboard works the typewriter while it is on screen.
  const onKey = (e) => {
    if (reduce || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) return;
    if (e.target.closest?.('input, textarea, select') || window.scrollY > vh * 0.8 || intro.grow < 1) return;
    b.m.typewriter.type();
  };
  window.addEventListener('keydown', onKey);

  slots.forEach((s) => { s.parts = Object.keys(VIEWS[s.id] || {}); });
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
  const aim = (p, s, w, h, r) => {
    const ppu = Math.min(r.width / p.w, r.height / p.h);
    camera.left = -w / 2 / ppu;
    camera.right = w / 2 / ppu;
    camera.top = h / 2 / ppu;
    camera.bottom = -h / 2 / ppu;
    camera.updateProjectionMatrix();
    const az = (p.az + s.turn.az) * DEG;
    const el = Math.max(0, Math.min(88, p.el + s.turn.el)) * DEG;
    focus.set(p.cx, p.cy * lerp(0.15, 1, smooth(clamp((90 - el / DEG) / 60))), p.cz);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(40).add(focus);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    return ppu;
  };
  const view = {};
  let printed = null;
  const draw = (s, r, t, dt) => {
    const own = POSES[s.id];
    // How far the page has turned into place, and how far the object has opened.
    let turned = smooth(s.enter);
    if (s.id === 'hero') {
      mix(FROM.hero, own, intro.t);
      pose.low = lerp(FROM.hero.low, own.low, intro.rise);
      turned = 1;
    } else {
      // Each object starts flat and closed, and opens as its plate scrolls into place.
      if (MAKE[s.id]) turned = smooth(clamp((s.enter * MAKE[s.id]) / 1.8));
      mix(FROM[s.id], own, turned);
      if (MAKE[s.id]) pose.k = s.enter;
    }
    // A hovered part pulls the camera towards it.
    Object.assign(view, pose);
    let moving = 0;
    let away = 0; // how far the camera has left the drawn angle
    s.parts.forEach((part) => {
      const a = part === 's2' ? smooth(clamp(Math.min(act.s2 * 7, (1 - act.s2) * 9))) : Math.min(1, act[part] * (PLAY[part] > 2 ? 2 : 1));
      if (!a) return;
      away = Math.max(away, a);
      moving = Math.max(moving, clamp(a * (1 - a) * 8));
      Object.entries(VIEWS[s.id][part]).forEach(([k, to]) => { view[k] += (to - own[k]) * smooth(a) * turned; });
    });
    const lit = s.parts.reduce((m, p) => (WHOLE.test(p) ? m : Math.max(m, heat[p].v)), 0);
    const { planes, cut, shared } = b;
    const set = b.sets[s.id];
    Object.entries(b.m).forEach(([name, m]) => { m.root.visible = set.includes(name); });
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
    Object.keys(b.hot).forEach((k) => { b.hot[k].value = WHOLE.test(k) ? 0 : heat[k].v; });

    // While a drawing turns its shade is a flat wash; the ruling is cut once it settles.
    shared.uCalm.value = Math.max(moving, s.id === 'hero' ? 0 : 1 - smooth(clamp((turned - 0.88) / 0.12)));
    shared.uFocus.value = lit;
    const sa = pose.sun * DEG;
    const se = pose.sunEl * DEG;
    shared.uSun.value.set(Math.sin(sa) * Math.cos(se), Math.sin(se), Math.cos(sa) * Math.cos(se));
    b.sun.target.position.set(0, 2, 0);
    b.sun.position.copy(shared.uSun.value).multiplyScalar(22).add(b.sun.target.position);

    // Orthographic: a drawing has no vanishing point.
    const pad = Math.min(80, vw * 0.04);
    const w = r.width + pad * 2;
    const h = r.height + pad * 2;
    const ppu = aim(view, s, w, h, r);
    // Outlines of turned solids stay square to the camera, whatever their parent is doing.
    set.forEach((name) => {
      b.m[name].root.updateMatrixWorld();
      const { yaw, face } = b.m[name];
      yaw.forEach((o) => {
        o.parent.getWorldQuaternion(q).invert();
        dir.copy(camera.position).sub(focus).applyQuaternion(q);
        o.rotation.y = Math.atan2(dir.x, dir.z);
      });
      face.forEach((o) => { o.parent.getWorldQuaternion(q).invert(); o.quaternion.copy(q.multiply(camera.quaternion)); });
    });
    shared.uSpace.value = 4.6 / ppu;
    const thin = clamp(ppu / 62);
    Object.values(b.lineMats).forEach((m) => {
      m.resolution.set(w, h);
      m.linewidth = lerp(0.7, 1, thin);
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
    renderer.setScissor(0, 0, pw, ph);
    // Shadows are cast again for a new plate, and otherwise on every second drawing.
    s.odd = !s.odd;
    renderer.shadowMap.needsUpdate = printed !== s || s.odd;
    printed = s;
    renderer.render(b.scene, camera);
    s.ctx.globalCompositeOperation = 'copy';
    s.ctx.drawImage(glass, 0, gh - ph, pw, ph, 0, 0, pw, ph);

    if (s.read === undefined) s.read = s.el.parentElement.querySelector('[data-angle]');
    const show = clamp((s.enter - 0.82) / 0.18);
    // The ink on top only changes when the drawn angle does.
    const ink = [...Object.values(pose), s.turn.az, s.turn.el, r.width, r.height, show, away].join();
    if (ink === s.ink) return;
    s.ink = ink;
    // Letters and dimension lines live in the plate's own SVG, so they scroll with the paper.
    // They keep the drawn angle, so a letter never slides out from under the pointer.
    aim(pose, s, w, h, r);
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
      line.style.opacity = dot.style.opacity = 1 - away;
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
      g.style.opacity = show * (1 - away);
    });
    if (s.read) s.read.textContent = `${Math.round((((pose.az + s.turn.az) % 360) + 360) % 360)}°`;
  };

  const q = new THREE.Quaternion();
  const dir = new THREE.Vector3();
  // Only plates near the window are measured every frame.
  const io = new IntersectionObserver((es) => es.forEach((e) => { slots.find((s) => s.el === e.target).near = e.isIntersecting; }), { rootMargin: '70% 70%' });
  slots.forEach((s) => { s.near = true; io.observe(s.el); });
  // If frames keep coming late while drawing, print a little coarser, then let idle grass rest more.
  let late = 0;
  let drew = false;
  const pace = (gap) => {
    if (!drew || intro.grow < 1 || gap > 0.25) return;
    late = Math.max(0, late + (gap > 1 / 40 ? 1 : -1.5));
    if (late < 50) return;
    late = 0;
    if (dpr > 1.25) {
      quality *= 0.8;
      resize();
    } else idleGap = 1 / 20;
  };
  let last = 0;
  const tick = (time) => {
    if (document.hidden) return;
    if (last && introTl.paused()) introTl.play();
    pace(time - last);
    const step = Math.min(0.05, time - last);
    last = time;
    let made = false; // at most one new model a frame
    if (!reduce) clock += step;
    const ease = 1 - Math.exp(-step * 10);
    let due = null; // turning, answering a hover, or typing
    let idle = null; // only small movements
    slots.forEach((s) => {
      if (!s.near) return;
      if (!s.ready) {
        if (made || (intro.t < 1 && s.id !== 'hero' && window.scrollY < 80)) return;
        made = b.need(s.id);
        s.ready = !made;
        return;
      }
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80 || r.right < -80 || r.left > vw + 80 || !r.width) return;
      const to = goal(s, r);
      if (reduce || s.id === 'hero') s.enter = to;
      else if (MAKE[s.id]) {
        if (to > 0.45) s.made = true;
        if (s.made) s.enter = Math.min(1, s.enter + step / MAKE[s.id]);
      } else if (Math.abs(to - s.enter) < 0.0008) s.enter = to;
      else s.enter += Math.max(-step, Math.min(step, (to - s.enter) * ease));
      const sig = `${s.enter}|${s.turn.az}|${s.turn.el}|${r.width}|${r.height}|${dpr}|${s.id === 'hero' ? `${intro.rise}${intro.grow}` : ''}|${s.parts.map((p) => act[p]).join()}|${s.id === 'faq' ? act.faq : s.id === 'contact' ? act.fill + act.sent : ''}`;
      const wait = time - s.last;
      if (sig !== s.sig || s.parts.some((p) => act[p] > 0.01 && !SETTLES.test(p)) || (s.id === 'hero' && b.m.typewriter.awake)) {
        if (wait > 1 / 64 && (!due || s.last < due[0].last)) due = [s, r, sig];
      } else if (!reduce && !STILL.test(s.id) && wait > idleGap && (!idle || s.last < idle[0].last)) idle = [s, r, sig];
    });
    // One drawing a frame, the one that has waited longest, so two never cost the page a frame.
    // Idle ones give way while another is moving, but not for long.
    drew = !!due;
    const next = due && !(idle && time - idle[0].last > 1 / 10) ? due : idle || due;
    if (next) {
      const [s, r, sig] = next;
      const dt = Math.min(0.05, time - s.last);
      s.last = time;
      s.sig = sig;
      draw(s, r, clock, reduce ? 0 : dt);
    } else if (!due && !made && cold.length && intro.grow === 1) {
      // Nothing to do: make the next plate while it is still off screen, then draw it once.
      const s = cold[0];
      if (b.need(s.id)) return;
      cold.shift();
      s.ready = true;
      const r = s.el.getBoundingClientRect();
      if (!s.last && r.width) {
        const at = s.enter;
        s.enter = 1;
        draw(s, r, clock, 0);
        s.enter = at;
      }
    }
  };
  const cold = slots.filter((s) => s.id !== 'hero');
  const raf = requestAnimationFrame(() => gsap.ticker.add(tick));

  return {
    setHot,
    drive,
    introTl,
    dispose() {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      io.disconnect();
      introTl.kill();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      offDrag.forEach((f) => f());
      b.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
      renderer.dispose();
    },
  };
}
