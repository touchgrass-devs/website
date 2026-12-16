// "The Plot": every scene is a list of axis-aligned blocks standing on a 6x6 lawn.
// Block: [x, yBottom, z, sx, sy, sz, color, role?, phase?]. The lawn's top face is y = 0.
// Roles drive the always-on idle motion in PlotScene: bob, grass, float, zz, drip, flag.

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

const b = (x, y, z, sx, sy, sz, c, role, phase = 0) => [x, y, z, sx, sy, sz, c, role, phase];

// One of the four developers. `face` is the side the visor sits on: 'z' or 'x'. Heads idle-bob.
function dev(x, z, body, face = 'z', id = 0, y = 0) {
  const visor =
    face === 'z'
      ? b(x, y + 1.0, z + 0.25, 0.3, 0.09, 0.02, C.graphite, 'bob', id)
      : b(x + 0.25, y + 1.0, z, 0.02, 0.09, 0.3, C.graphite, 'bob', id);
  return [b(x, y, z, 0.56, 0.72, 0.56, body), b(x, y + 0.72, z, 0.48, 0.46, 0.48, C.white, 'bob', id), visor];
}

// Small clumps of grass; the brand mark, present in every scene, always swaying.
function tuft(x, z, h = 0.42) {
  return [
    b(x, 0, z, 0.09, h, 0.09, C.green, 'grass'),
    b(x + 0.12, 0, z + 0.05, 0.09, h * 0.7, 0.09, C.green, 'grass'),
    b(x - 0.06, 0, z + 0.14, 0.09, h * 0.82, 0.09, C.green, 'grass'),
  ];
}
const tufts = () => [...tuft(-2.6, 2.4), ...tuft(2.5, -2.6), ...tuft(2.4, 2.2, 0.32)];

// Voxel art on a vertical plane facing +z. rows top→bottom; chars map to colours.
function voxels(rows, { x0, y0, z, s, map, depth = s, role }) {
  const out = [];
  const w = rows[0].length;
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (!map[ch]) return;
      out.push(b(x0 + (c - (w - 1) / 2) * s, y0 + (rows.length - 1 - r) * s, z, s, s, depth, map[ch], role, 0));
    });
  });
  return out;
}

const laptop = (x, y, z, screen = C.mint) => [
  b(x, y, z + 0.12, 0.7, 0.05, 0.44, C.graphite),
  b(x, y + 0.05, z - 0.1, 0.7, 0.42, 0.04, C.graphite),
  b(x, y + 0.1, z - 0.07, 0.56, 0.3, 0.02, screen),
];

const hero = () => [
  b(0, 0, 0, 1.5, 0.62, 0.9, C.white),
  ...laptop(0, 0.62, 0),
  ...dev(-1.5, -0.3, C.lavender, 'x', 0),
  ...dev(-0.2, -1.5, C.sky, 'z', 1),
  ...dev(1.45, 0.35, C.peach, 'z', 2),
  ...dev(0.1, 1.45, C.mint, 'z', 3),
  ...tufts(),
];

// Manifesto: two at work, one logged off on the lawn, one watering the grass.
const manifesto = () => [
  b(-1.2, 0, -1.0, 1.6, 0.62, 0.9, C.white),
  ...laptop(-1.55, 0.62, -1.0, C.lavender),
  ...laptop(-0.85, 0.62, -1.0, C.sky),
  ...dev(-1.4, 0.1, C.lavender, 'z', 0),
  ...dev(-0.5, 0.25, C.sky, 'z', 1),
  // lying on the grass, face up
  b(0.9, 0, 1.3, 1.0, 0.42, 0.56, C.peach),
  b(1.66, 0, 1.3, 0.46, 0.44, 0.46, C.white),
  b(1.7, 0.44, 1.3, 0.09, 0.02, 0.3, C.graphite),
  b(1.85, 0.7, 1.1, 0.12, 0.12, 0.04, C.graphite, 'zz', 0),
  b(1.85, 0.7, 1.1, 0.16, 0.16, 0.04, C.graphite, 'zz', 0.5),
  // watering
  ...dev(1.4, -1.4, C.mint, 'x', 3),
  b(1.95, 0.55, -1.4, 0.36, 0.3, 0.3, C.sky),
  b(2.2, 0.75, -1.4, 0.3, 0.06, 0.06, C.sky),
  b(2.4, 0.5, -1.4, 0.05, 0.05, 0.05, C.blue, 'drip', 0),
  b(2.4, 0.5, -1.4, 0.05, 0.05, 0.05, C.blue, 'drip', 0.5),
  ...tuft(2.4, -1.1, 0.5),
  ...tuft(2.55, -1.6, 0.36),
  ...tufts(),
];

// Services: one violet voice, pastels in support.
const web = () => [
  b(0, 0, -1.2, 4.4, 3.0, 0.16, C.white),
  b(0, 2.66, -1.1, 4.4, 0.34, 0.2, C.graphite),
  b(-1.9, 2.75, -0.99, 0.12, 0.12, 0.02, C.white),
  b(-1.65, 2.75, -0.99, 0.12, 0.12, 0.02, C.white),
  b(-0.6, 1.45, -1.04, 2.6, 0.9, 0.16, C.violet),
  b(0.95, 1.95, -1.06, 0.7, 0.1, 0.1, C.graphite),
  b(0.95, 1.7, -1.06, 0.7, 0.1, 0.1, C.graphite),
  b(-1.45, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender),
  b(-0.05, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender),
  b(1.35, 0.3, -1.02, 1.1, 0.8, 0.2, C.lavender),
  ...dev(1.7, 1.2, C.peach, 'x', 2),
  b(0.6, 0.9, 1.0, 0.5, 0.5, 0.5, C.violet, 'float', 1), // the component being placed
  ...tufts(),
];

const apps = () => {
  const heights = [0.7, 1.2, 0.9, 1.7, 1.4, 2.2];
  return [
    b(0.2, 0, 0, 4.2, 0.14, 3.4, C.white),
    b(-1.6, 0.14, 0, 0.6, 0.06, 3.4, C.graphite),
    ...heights.map((h, i) => b(-0.75 + i * 0.5, 0.14, -0.8, 0.32, h, 0.32, i === 5 ? C.violet : C.lavender, 'bar', i)),
    b(0.5, 0.14, 0.75, 2.4, 0.06, 1.2, C.plaster),
    b(-0.3, 0.2, 0.75, 0.6, 0.36, 0.6, C.violet),
    b(0.5, 0.2, 0.75, 0.6, 0.2, 0.6, C.sky),
    b(1.3, 0.2, 0.75, 0.6, 0.5, 0.6, C.peach),
    ...dev(2.4, -1.6, C.lavender, 'z', 0),
    ...tufts(),
  ];
};

const ai = () => [
  ...voxels(['...V...', '...V...', '..VVV..', 'VVVWVVV', '..VVV..', '...V...', '...V...'], {
    x0: 0, y0: 1.1, z: -0.4, s: 0.38, map: { V: C.violet, W: C.white }, role: 'float',
  }),
  b(-1.9, 2.9, -0.4, 0.24, 0.24, 0.24, C.lavender, 'float', 2),
  b(1.8, 3.3, -0.2, 0.18, 0.18, 0.18, C.violet, 'float', 4),
  b(1.6, 0.9, 0.3, 0.22, 0.22, 0.22, C.lavender, 'float', 5),
  b(-1.6, 0, 1.2, 1.0, 0.1, 1.3, C.white),
  b(-1.6, 0.1, 1.2, 1.0, 0.1, 1.3, C.plaster),
  b(-1.6, 0.2, 1.2, 1.0, 0.1, 1.3, C.white),
  b(-1.6, 0.3, 1.2, 1.0, 0.1, 1.3, C.lavender),
  b(0, 0, -0.4, 0.9, 0.9, 0.9, C.white),
  ...dev(1.3, 1.4, C.mint, 'z', 3),
  ...tufts(),
];

const support = () => [
  ...voxels(['VVVVVVV', 'VWWWWWV', 'VWWWWGV', 'VGWWGWV', 'VWGGWWV', '.VWWWV.', '..VVV..'], {
    x0: -0.4, y0: 0.2, z: -1.1, s: 0.4, map: { V: C.violet, W: C.white, G: C.graphite },
  }),
  b(-0.4, 0, -1.1, 1.0, 0.2, 0.6, C.graphite),
  b(1.6, 0, 0.6, 1.1, 0.55, 0.6, C.lavender),
  b(1.6, 0.55, 0.6, 0.5, 0.12, 0.12, C.graphite),
  ...dev(0.6, 1.5, C.sky, 'x', 1),
  ...dev(2.2, -1.2, C.peach, 'z', 2),
  ...tufts(),
];

// Process (charcoal band, blue voice). One product goes from survey → sketch → build → launch.
const product = () => [
  b(-0.2, 0, -0.6, 3.0, 0.3, 2.2, C.white),
  b(-1.1, 0.3, -1.1, 1.0, 1.9, 1.0, C.sky),
  b(0.1, 0.3, -1.1, 1.2, 1.2, 1.0, C.white),
  b(0.95, 0.3, -0.9, 0.6, 0.7, 0.6, C.blue),
  b(-0.1, 1.5, -1.1, 1.2, 0.16, 1.0, C.graphite),
  b(-1.1, 2.2, -1.1, 1.0, 0.08, 1.0, C.blue),
];

const discover = () => {
  const tiles = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) tiles.push(b(-1.65 + i * 0.85, 0, -1.4 + j * 0.85, 0.75, 0.04, 0.75, C.plaster));
  return [
    ...tiles,
    ...voxels(['.BBB.', 'B...B', 'B...B', 'B...B', '.BBB.'], { x0: 0.2, y0: 1.2, z: -0.2, s: 0.3, map: { B: C.blue }, role: 'float' }),
    b(1.05, 0.75, -0.2, 0.3, 0.3, 0.3, C.graphite, 'float', 0),
    b(1.3, 0.45, -0.2, 0.3, 0.3, 0.3, C.graphite, 'float', 0),
    ...dev(-1.9, 1.7, C.sky, 'z', 1),
    ...dev(-0.9, 2.0, C.peach, 'x', 2),
    ...tufts(),
  ];
};

const design = () => [
  ...product(),
  b(1.4, 1.6, 0.7, 1.6, 0.16, 0.16, C.blue, 'float', 0), // pencil
  b(0.55, 1.6, 0.7, 0.1, 0.1, 0.1, C.graphite, 'float', 0),
  ...dev(1.8, 1.6, C.lavender, 'z', 0),
  ...tufts(),
];

const build = () => [
  ...product(),
  b(2.0, 0, -1.8, 0.16, 3.2, 0.16, C.graphite), // crane
  b(1.2, 3.2, -1.8, 1.9, 0.14, 0.14, C.graphite),
  b(0.45, 2.55, -1.8, 0.04, 0.65, 0.04, C.graphite),
  b(0.45, 2.15, -1.8, 0.4, 0.4, 0.4, C.blue, 'swing', 0),
  ...dev(1.5, 1.2, C.mint, 'z', 3),
  b(1.5, 1.18, 1.2, 0.36, 0.36, 0.36, C.sky, 'bob', 3),
  ...dev(-1.8, 1.6, C.peach, 'x', 2),
  ...tufts(),
];

const launch = () => [
  ...product(),
  b(-1.1, 2.28, -1.1, 0.06, 1.3, 0.06, C.graphite),
  b(-0.75, 3.05, -1.1, 0.64, 0.42, 0.04, C.blue, 'flag', 0),
  ...[C.lavender, C.sky, C.peach, C.mint, C.blue, C.white].map((c, i) =>
    b(-1.8 + i * 0.75, 2.6 + (i % 3) * 0.5, 0.2 + (i % 2) * 0.6, 0.14, 0.14, 0.14, c, 'float', i * 0.9)
  ),
  ...dev(0.6, 1.4, C.lavender, 'z', 0),
  ...dev(1.5, 0.9, C.sky, 'z', 1),
  ...dev(-0.6, 1.8, C.peach, 'z', 2),
  ...dev(2.2, -0.4, C.mint, 'x', 3),
  ...tufts(),
];

// Stack: four disciplines as an exploded layer cake, each layer breathing on its own.
const stack = () => {
  const layers = [
    [C.mint, 0.3], // tools & delivery at the base
    [C.peach, 1.35], // AI
    [C.sky, 2.4], // backend & cloud
    [C.lavender, 3.45], // frontend on top
  ];
  return [
    ...layers.flatMap(([c, y], i) => [
      b(-0.3, y, -0.3, 3.0, 0.3, 3.0, c, 'float', i * 0.8),
      b(-1.4 + i * 0.5, y + 0.3, -1.2, 0.5, 0.35, 0.5, C.white, 'float', i * 0.8),
      b(0.6 - i * 0.3, y + 0.3, 0.4, 0.7, 0.2, 0.4, i === 3 ? C.violet : C.graphite, 'float', i * 0.8),
    ]),
    b(-0.3, 0, -0.3, 0.2, 3.5, 0.2, C.graphite), // the spine that holds it together
    ...dev(2.0, 1.6, C.sky, 'z', 1),
    ...tufts(),
  ];
};

export const SCENES = { hero, manifesto, web, apps, ai, support, discover, design, build, launch, stack, off: () => [] };

// Per-scene look: sketch 1 = ink only (fills become paper), used while the product is still a drawing.
export const SCENE_LOOK = { discover: { sketch: 0.7 }, design: { sketch: 1 } };

export const POOL = Math.max(...Object.values(SCENES).map((f) => f().length)) + 8;
