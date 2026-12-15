// "The Plot": every scene is a list of axis-aligned blocks standing on a 6x6 lawn.
// Block: [x, yBottom, z, sx, sy, sz, color]. The lawn's top face is y = 0.

export const C = {
  graphite: 0x151515,
  charcoal: 0x303030,
  white: 0xffffff,
  plaster: 0xf7f7f7,
  violet: 0x8e44ec,
  blue: 0x59b5f8,
  green: 0x3bbb96,
  lavender: 0xe8c7ff,
  sky: 0xc3eefe,
  peach: 0xfcdac4,
  mint: 0xd4f2e9,
};

const b = (x, y, z, sx, sy, sz, c) => [x, y, z, sx, sy, sz, c];

// One of the four developers. `face` is the side the visor sits on: 'z' or 'x'.
function dev(x, z, body, face = 'z', y = 0) {
  const visor = face === 'z' ? b(x, y + 1.0, z + 0.25, 0.3, 0.09, 0.02, C.graphite) : b(x + 0.25, y + 1.0, z, 0.02, 0.09, 0.3, C.graphite);
  return [b(x, y, z, 0.56, 0.72, 0.56, body), b(x, y + 0.72, z, 0.48, 0.46, 0.48, C.white), visor];
}

// Small clumps of grass; the brand mark, present in every scene.
function tuft(x, z, h = 0.42) {
  return [b(x, 0, z, 0.09, h, 0.09, C.green), b(x + 0.12, 0, z + 0.05, 0.09, h * 0.7, 0.09, C.green), b(x - 0.06, 0, z + 0.14, 0.09, h * 0.82, 0.09, C.green)];
}
const tufts = () => [...tuft(-2.6, 2.4), ...tuft(2.5, -2.6), ...tuft(2.4, 2.2, 0.26)];

// Voxel art on a vertical plane facing +z. rows top→bottom; chars map to colours.
function voxels(rows, { x0, y0, z, s, map, depth = s }) {
  const out = [];
  const w = rows[0].length;
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (!map[ch]) return;
      out.push(b(x0 + (c - (w - 1) / 2) * s, y0 + (rows.length - 1 - r) * s, z, s, s, depth, map[ch]));
    });
  });
  return out;
}

const hero = () => [
  // workbench + laptop
  b(0, 0, 0, 1.5, 0.62, 0.9, C.white),
  b(0, 0.62, 0.12, 0.7, 0.05, 0.44, C.graphite),
  b(0, 0.67, -0.1, 0.7, 0.42, 0.04, C.graphite),
  b(0, 0.72, -0.07, 0.56, 0.3, 0.02, C.mint),
  ...dev(-1.5, -0.3, C.lavender, 'x'),
  ...dev(-0.2, -1.5, C.sky, 'z'),
  ...dev(1.45, 0.35, C.peach, 'z'),
  ...dev(0.1, 1.45, C.mint, 'z'),
  ...tufts(),
];

// Services: one violet voice, pastels in support.
const web = () => [
  b(0, 0, -1.2, 4.4, 3.0, 0.16, C.white), // window
  b(0, 2.66, -1.1, 4.4, 0.34, 0.2, C.graphite), // title bar
  b(-1.9, 2.75, -0.99, 0.12, 0.12, 0.02, C.white),
  b(-1.65, 2.75, -0.99, 0.12, 0.12, 0.02, C.white),
  b(-0.6, 1.45, -1.04, 2.6, 0.9, 0.16, C.violet), // hero band
  b(0.95, 1.95, -1.06, 0.7, 0.1, 0.1, C.graphite),
  b(0.95, 1.7, -1.06, 0.7, 0.1, 0.1, C.graphite),
  b(-1.45, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender), // cards
  b(-0.05, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender),
  b(1.35, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender),
  ...dev(1.7, 1.2, C.peach, 'x'),
  b(0.6, 0, 1.0, 0.7, 0.7, 0.7, C.white), // spare block, a component in hand
  ...tufts(),
];

const apps = () => {
  const heights = [0.7, 1.2, 0.9, 1.7, 1.4, 2.2];
  return [
    b(0.2, 0, 0, 4.2, 0.14, 3.4, C.white), // screen lying on the lawn
    b(-1.6, 0.14, 0, 0.6, 0.06, 3.4, C.graphite), // sidebar
    ...heights.map((h, i) => b(-0.75 + i * 0.5, 0.14, -0.8, 0.32, h, 0.32, i === 5 ? C.violet : C.lavender)),
    b(0.5, 0.14, 0.75, 2.4, 0.06, 1.2, C.plaster),
    b(-0.3, 0.2, 0.75, 0.6, 0.36, 0.6, C.violet), // KPI tiles
    b(0.5, 0.2, 0.75, 0.6, 0.2, 0.6, C.sky),
    b(1.3, 0.2, 0.75, 0.6, 0.5, 0.6, C.peach),
    ...dev(2.4, -1.6, C.lavender, 'z'),
    ...tufts(),
  ];
};

const ai = () => [
  ...voxels(
    ['...V...', '...V...', '..VVV..', 'VVVWVVV', '..VVV..', '...V...', '...V...'],
    { x0: 0, y0: 1.1, z: -0.4, s: 0.38, map: { V: C.violet, W: C.white } }
  ),
  b(-1.9, 2.9, -0.4, 0.24, 0.24, 0.24, C.lavender), // stray sparks
  b(1.8, 3.3, -0.2, 0.18, 0.18, 0.18, C.violet),
  b(1.6, 0.9, 0.3, 0.22, 0.22, 0.22, C.lavender),
  // documents feeding the assistant
  b(-1.6, 0, 1.2, 1.0, 0.1, 1.3, C.white),
  b(-1.6, 0.1, 1.2, 1.0, 0.1, 1.3, C.plaster),
  b(-1.6, 0.2, 1.2, 1.0, 0.1, 1.3, C.white),
  b(-1.6, 0.3, 1.2, 1.0, 0.1, 1.3, C.lavender),
  b(0, 0, -0.4, 0.9, 0.9, 0.9, C.white), // plinth
  ...dev(1.3, 1.4, C.mint, 'z'),
  ...tufts(),
];

const support = () => [
  ...voxels(
    ['VVVVVVV', 'VWWWWWV', 'VWWWWGV', 'VGWWGWV', 'VWGGWWV', '.VWWWV.', '..VVV..'],
    { x0: -0.4, y0: 0.2, z: -1.1, s: 0.4, map: { V: C.violet, W: C.white, G: C.graphite } }
  ),
  b(-0.4, 0, -1.1, 1.0, 0.2, 0.6, C.graphite), // stand
  // a toolbox, ready for the next fix
  b(1.6, 0, 0.6, 1.1, 0.55, 0.6, C.lavender),
  b(1.6, 0.55, 0.6, 0.5, 0.12, 0.12, C.graphite),
  ...dev(0.6, 1.5, C.sky, 'x'),
  ...dev(2.2, -1.2, C.peach, 'z'),
  ...tufts(),
];

export const SCENES = { hero, web, apps, ai, support };

// Max number of blocks any scene needs; the instanced pool is sized from this.
export const POOL = Math.max(...Object.values(SCENES).map((f) => f().length)) + 8;
