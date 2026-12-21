function rng(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const inRange = (lo, hi, pcs) => { const out = []; for (let n = lo; n <= hi; n++) if (pcs.includes(n % 12)) out.push(n); return out; };
const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
/* ---------- Drawing helpers: thin architectural lines, flat fills ---------- */
const INK_LINE = "#3a3a3c", HAIR = 0.42;
function poly(c, pts, fill, stroke = INK_LINE, lw = HAIR) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); }
}
function seg(c, a, b, col = INK_LINE, lw = HAIR) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.stroke(); }
// visible faces of an axis-aligned box: the side toward you-left (+y), the side toward you-right (+x), the top
function box(c, x0, y0, z0, x1, y1, z1, f, lw) {
  poly(c, [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)], f.left || f.top, INK_LINE, lw);
  poly(c, [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)], f.right || f.top, INK_LINE, lw);
  poly(c, [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], f.top, INK_LINE, lw);
}
const quadX = (x, y0, y1, z0, z1) => [iso(x, y0, z0), iso(x, y1, z0), iso(x, y1, z1), iso(x, y0, z1)];   // on a wall facing +x
const quadY = (y, x0, x1, z0, z1) => [iso(x0, y, z0), iso(x1, y, z0), iso(x1, y, z1), iso(x0, y, z1)];   // on a wall facing +y
const floorRect = (x0, y0, x1, y1, z = 0) => [iso(x0, y0, z), iso(x1, y0, z), iso(x1, y1, z), iso(x0, y1, z)];
// draw in a wall's own flat coordinates: u along the wall, v downward
function onWallY(c, x0, z1, fn) { const [ex, ey] = iso(x0, 0, z1); c.save(); c.transform(K, K / 2, 0, K, ex, ey); fn(); c.restore(); }
function onWallX(c, y0, z1, fn) { const [ex, ey] = iso(0, y0, z1); c.save(); c.transform(-K, K / 2, 0, K, ex, ey); fn(); c.restore(); }
function ellipseFloor(c, cx, cy, r, z, fill, stroke = INK_LINE) {
  const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; pts.push(iso(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z)); }
  poly(c, pts, fill, stroke);
}
function bitmap(c, x, y, rows, col, outline) {
  const on = (i, j) => rows[j] && (rows[j][i] === "#" || rows[j][i] === "1");
  if (outline) {
    c.fillStyle = outline;
    rows.forEach((row, j) => [...row].forEach((_, i) => {
      if (on(i, j)) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!on(i + dx, j + dy)) c.fillRect(x + i + dx, y + j + dy, 1, 1);
    }));
  }
  c.fillStyle = col;
  rows.forEach((row, j) => [...row].forEach((_, i) => { if (on(i, j)) c.fillRect(x + i, y + j, 1, 1); }));
}
function shade(hex, f) {
  if (!hex || hex[0] !== "#") return hex;
  let h = hex.slice(1); if (h.length === 3) h = h.split("").map(c => c + c).join("");
  const n = parseInt(h, 16);
  const ch = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return "#" + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => ch(v).toString(16).padStart(2, "0")).join("");
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }

/* ---------- Palette: white walls, pale wood, and a few flat accents ---------- */
// pastel flat, after the second reference: sunny floor, powder-blue cushions, pink tile grid, sage kitchen
const PAL = {
  wall: "#ffffff", wallShade: "#f3f3f1", floor: "#fdeaa0", plank: "#f5d679", tile: "#ffffff", cobalt: "#e86f7d", coral: "#ee6f6a",
  coralLight: "#f6c9cf", yellow: "#ffd95c", mint: "#d9ece4", mintDark: "#b9dccd", sky: "#d6ebf7", grey: "#d8d8d6", dot: "#b9b9b6",
  leaf: "#5aa67a", leafDark: "#2f7f57", screen: "#2f3b55", ecg: "#9fe3c8", pink: "#cfe2f3", paper: "#ffffff",
};
let T = { outline: INK_LINE };
const POT_COLS = { white: "#ffffff", mint: PAL.mint, pink: PAL.coralLight, yellow: PAL.yellow, sky: PAL.sky };
// a faceted leaf: base, two shoulders and a tip, like the agave's
function facet(c, b, ang, len, wid, fill, at = .45) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy * wid, ny = dx * wid, m = [b[0] + dx * len * at, b[1] + dy * len * at];
  poly(c, [b, [m[0] + nx, m[1] + ny], [b[0] + dx * len, b[1] + dy * len], [m[0] - nx, m[1] - ny]], fill, INK_LINE, .3);
}
function pot(c, x, y, z, s, kind) {
  const col = POT_COLS[kind], h = 7 * s;
  box(c, x - 3 * s, y - 3 * s, z, x + 3 * s, y + 3 * s, z + h, { top: col, left: col, right: col === "#ffffff" ? PAL.wallShade : shade(col, .9) });
  return iso(x, y, z + h);
}
const GREEN = k => k % 2 ? PAL.leaf : PAL.leafDark;
const PLANTS = {
  agave(c, [px, py], s) {
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * .32, len = (9 + (k % 3) * 3.5) * s;
      const tip = [px + Math.cos(a) * len, py + Math.sin(a) * len];
      const l = [px + Math.cos(a - .5) * len * .45, py + Math.sin(a - .5) * len * .45], r = [px + Math.cos(a + .5) * len * .45, py + Math.sin(a + .5) * len * .45];
      poly(c, [[px, py], l, tip, r], GREEN(k), INK_LINE, .3);
    }
  },
  // tall narrow blades standing almost straight up
  snake(c, [px, py], s) {
    [-.2, .16, -.08, .26, -.3, .05].forEach((a, k) => facet(c, [px + (k - 2.5) * .9 * s, py], -Math.PI / 2 + a, (16 + (k % 3) * 4) * s, 1.5 * s, GREEN(k), .3));
  },
  // broad leaves held out on stems
  broadleaf(c, [px, py], s) {
    [-1.25, -.75, -.25, .25, .75, 1.25].forEach((a, k) => {
      const ang = -Math.PI / 2 + a * .42, len = (8 + (k % 2) * 3) * s, end = [px + Math.cos(ang) * len, py + Math.sin(ang) * len];
      seg(c, [px, py], end, PAL.leafDark, .4);
      facet(c, end, ang, 9 * s, 3.4 * s, GREEN(k), .5);
    });
  },
  // a thin trunk with leaves up its top half
  fiddle(c, [px, py], s) {
    const top = [px, py - 22 * s];
    seg(c, [px, py], top, "#7a5236", 1);
    for (let k = 0; k < 9; k++) {
      const t = .45 + k / 9 * .55, at = [px, py + (top[1] - py) * t], side = k % 2 ? 1 : -1;
      facet(c, at, -Math.PI / 2 + side * (.95 - t * .45), 6.5 * s, 2.4 * s, GREEN(k));
    }
    facet(c, top, -Math.PI / 2, 6 * s, 2.2 * s, PAL.leaf);
  },
  // long fronds bowing outwards and down at the ends
  palm(c, [px, py], s) {
    [-1.15, -.7, -.25, .25, .7, 1.15, 0].forEach((a, k) => {
      const ang = -Math.PI / 2 + a, len = (12 + (k % 3) * 3) * s, dx = Math.cos(ang), dy = Math.sin(ang);
      const mid = [px + dx * len * .55, py + dy * len * .55 - 2.5 * s], tip = [px + dx * len, py + dy * len * .45 + 1.5 * s];
      poly(c, [[px, py], [mid[0] - dy * 1.8 * s, mid[1] + dx * 1.8 * s], tip, [mid[0] + dy * 1.8 * s, mid[1] - dx * 1.8 * s]], GREEN(k), INK_LINE, .3);
    });
  },
  // a low dome of small leaves
  fern(c, [px, py], s) {
    for (let k = 0; k < 13; k++) { const ang = Math.PI * (1.05 + k / 12 * .9); facet(c, [px, py - 1.2 * s], ang, (7 + (k % 3) * 1.6) * s, 1.8 * s, GREEN(k)); }
  },
  // trailing: leaves fanned out and tipping down over the rim of the pot
  pothos(c, [px, py], s) {
    [-2.5, -2.05, -1.6, -1.1, -.65].forEach((a, k) => facet(c, [px, py], a, (5.5 + (k % 2)) * s, 2.2 * s, GREEN(k), .5));
    [[-1, .5], [1, .5], [-1, .95], [1, .95]].forEach(([d, a], k) => facet(c, [px + d * 2.4 * s, py], d > 0 ? a : Math.PI - a, 5 * s, 1.9 * s, GREEN(k + 1), .5));
  },
  // a block cactus with one arm, built like the boxes in the office
  cactus(c, p, s, x, y, z) {
    const g = { top: PAL.leaf, left: PAL.leaf, right: PAL.leafDark }, h = 7 * s;
    box(c, x - 1.6 * s, y - 1.6 * s, z + h, x + 1.6 * s, y + 1.6 * s, z + h + 13 * s, g, .3);
    box(c, x + 1.6 * s, y - .8 * s, z + h + 5 * s, x + 3.2 * s, y + .8 * s, z + h + 6.4 * s, g, .3);
    box(c, x + 2.2 * s, y - .8 * s, z + h + 6.4 * s, x + 3.2 * s, y + .8 * s, z + h + 10 * s, g, .3);
  },
  // a flat rosette of short pointed leaves
  succulent(c, [px, py], s) {
    for (let k = 0; k < 9; k++) facet(c, [px, py], Math.PI * (1.05 + k / 8 * .9), (5 + (k % 2) * 1.5) * s, 1.9 * s, GREEN(k));
    for (let k = 0; k < 5; k++) facet(c, [px, py - .6 * s], Math.PI * (1.2 + k / 4 * .6), 3.4 * s, 1.5 * s, GREEN(k + 1));
  },
};
// every plant names its kind and pot, so each one in the office is different
function plant(c, x, y, z = 0, size = 1, kind = "agave", potKind = "white") {
  ellipseFloor(c, x, y, 3.2 * size, z, "#ffffff");
  PLANTS[kind](c, pot(c, x, y, z, size, potKind), size, x, y, z);
}
function lowWall(c, pts, h = 6, t = 3) {
  // cut wall: a white slab of height h along a run of plan points
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
    box(c, x0 - (x0 === x1 ? 0 : 0), y0, 0, x1 + (x0 === x1 ? t : 0), y1 + (y0 === y1 ? t : 0), h, { top: "#ffffff", left: PAL.wallShade, right: PAL.wallShade });
  }
}
// glass partition: a low white base with a pale glass panel above
function glassWallY(c, y, x0, x1, gap) {
  const runs = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  runs.forEach(([a, b]) => {
    box(c, a, y, 0, b, y + 2, 16, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade });
    poly(c, [iso(a, y + 1, 16), iso(b, y + 1, 16), iso(b, y + 1, WH - 6), iso(a, y + 1, WH - 6)], hexA("#cfe6f5", .35));
    for (let x = a + 12; x < b; x += 12) seg(c, iso(x, y + 1, 16), iso(x, y + 1, WH - 6), INK_LINE, .3);
  });
}
function glassWallX(c, x, y0, y1, gap) {
  const runs = gap ? [[y0, gap[0]], [gap[1], y1]] : [[y0, y1]];
  runs.forEach(([a, b]) => {
    box(c, x, a, 0, x + 2, b, 16, { top: "#ffffff", left: PAL.wallShade, right: "#ffffff" });
    poly(c, [iso(x + 1, a, 16), iso(x + 1, b, 16), iso(x + 1, b, WH - 6), iso(x + 1, a, WH - 6)], hexA("#cfe6f5", .35));
    for (let y = a + 12; y < b; y += 12) seg(c, iso(x + 1, y, 16), iso(x + 1, y, WH - 6), INK_LINE, .3);
  });
}
// a full-height plastered partition along x
function solidWallX(c, x, y0, y1) { box(c, x, y0, 0, x + 2, y1, WH - 6, { top: "#ffffff", left: PAL.wallShade, right: "#ffffff" }); }
// the washroom door, seen from inside on the face of its wall: a frame, two panels, a lever and a sign
function washroomDoor(c, x, y0, y1, h) {
  poly(c, quadX(x + .03, y0 - 1, y1 + 1, 0, h + 1), "#ffffff", INK_LINE, .4);
  poly(c, quadX(x + .06, y0, y1, 0, h), PAL.mint, INK_LINE, .4);
  poly(c, quadX(x + .08, y0 + 1.6, y1 - 1.6, h * .55, h - 2), null, shade(PAL.mint, .8), .35);
  poly(c, quadX(x + .08, y0 + 1.6, y1 - 1.6, 2.5, h * .48), null, shade(PAL.mint, .8), .35);
  seg(c, iso(x + .1, y1 - 1.8, h * .5), iso(x + .1, y1 - 4.4, h * .5), "#3a3a3c", 1.1);
  const [sx, sy] = iso(x + .1, (y0 + y1) / 2, h * .82); c.beginPath(); c.ellipse(sx, sy, 2.2, 2.2, 0, 0, 7); c.fillStyle = "#ffffff"; c.fill(); c.strokeStyle = INK_LINE; c.lineWidth = .3; c.stroke();
  c.fillStyle = "#3a3a3c"; c.font = "400 2.2px Passenger Sans, Figtree, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("WC", sx, sy + .1);
}
function windowOnX(c, y0, y1, z0, z1) {
  poly(c, quadX(.2, y0, y1, z0, z1), PAL.sky); poly(c, quadX(.3, y0 + 2, y1 - 2, z0 + 2, z1 - 2), null);
  seg(c, iso(.3, (y0 + y1) / 2, z0 + 2), iso(.3, (y0 + y1) / 2, z1 - 2)); seg(c, iso(.3, y0 + 2, (z0 + z1) / 2), iso(.3, y1 - 2, (z0 + z1) / 2));
}
function windowOnY(c, x0, x1, z0, z1) {
  poly(c, quadY(.2, x0, x1, z0, z1), PAL.sky); poly(c, quadY(.3, x0 + 2, x1 - 2, z0 + 2, z1 - 2), null);
  seg(c, iso((x0 + x1) / 2, .3, z0 + 2), iso((x0 + x1) / 2, .3, z1 - 2));
}
function chairSimple(c, x, y, col, facing = "y") {
  // a small dining chair; facing is where the sitter looks
  const back = { y: [0, -1], "-y": [0, 1], x: [-1, 0], "-x": [1, 0] }[facing];
  const legs = [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]];
  legs.forEach(([dx, dy]) => seg(c, iso(x + dx, y + dy, 0), iso(x + dx, y + dy, 8), INK_LINE, .45));
  const drawBack = () => { const bx = x + back[0] * 3, by = y + back[1] * 3, wx = back[0] ? .6 : 3.2, wy = back[1] ? .6 : 3.2; box(c, bx - wx, by - wy, 8, bx + wx, by + wy, 17, { top: col, left: col, right: shade(col, .9) }); };
  if (facing === "y" || facing === "x") drawBack();
  box(c, x - 3.2, y - 3.2, 8, x + 3.2, y + 3.2, 9.4, { top: col, left: shade(col, .9), right: shade(col, .85) });
  if (facing === "-y" || facing === "-x") drawBack();
}

function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Per-frame drawing ---------- */
let glow = 0, hoverDesk = -1, dragDesk = -1;
/* ---------- People: crayon figures with patterned clothes ----------
   Each person is a small skeleton in their own space (x forward, y across, z up), posed from the
   sound they just made, then turned to face their desk or room and drawn flat with crayon grain. */
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const vlen = a => Math.hypot(a[0], a[1], a[2]), vnorm = a => v3.mul(a, 1 / (vlen(a) || 1));
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
// two-bone limb: the hand stops where the arm can reach, and the elbow bends toward the pole
function reach(root, target, l1, l2, pole) {
  const d = v3.sub(target, root), D = Math.max(.5, Math.min(vlen(d), l1 + l2 - .1)), dir = vnorm(d);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))));
  const side = vnorm(v3.sub(pole, v3.mul(dir, v3.dot(pole, dir))));
  return [v3.add(root, v3.add(v3.mul(dir, Math.cos(a) * l1), v3.mul(side, Math.sin(a) * l1))), v3.add(root, v3.mul(dir, D))];
}

const SKINS = ["#f1c8a5", "#e0a77f", "#c68a5c", "#a46a3f", "#7a4b2a", "#f6d3b3"];
const HAIRS = ["#1f1b19", "#3b2618", "#7a3f2a", "#c26a2a", "#9c9c9c", "#1f1b19"];
const TOPS = ["#2b2b2e", "#2c3a66", "#d94f3d", "#e2a23b", "#2f7f57", "#6a4fb3", "#e85a9a", "#3a8fd6"];
const PANTS = ["#e85a9a", "#4c6fc2", "#2b2b2e", "#e2a23b", "#2f7f57", "#c0392b", "#8a8f9c"];
const SHOE_COLS = ["#2b2b2e", "#5a3a28", "#ffffff", "#ee6f6a"];
// bold crayon colours: a plain jumper and trousers that never match, after the first crayon style
// everyone's face, after the team's own sketches: skin, hair, glasses and beards
const LOOK_FOR = {
  Trayi: { skin: "#f6c48f", hair: "#1f1b19", hairStyle: "wavy", glasses: { col: "#1f1b19" } },
  Ruhani: { skin: "#f6c795", hair: "#161414", hairStyle: "straight", glasses: { col: "#161414", big: true } },
  Krtin: { skin: "#efbb84", hair: "#1f1b19", hairStyle: "short", glasses: { col: "#1f1b19" }, beard: "scruff" },
  Tavish: { skin: "#f7c898", hair: "#161414", hairStyle: "messy" },
  Rhea: { skin: "#eaaf6b", hair: "#161414", hairStyle: "pony" },
  Shriram: { skin: "#d19753", hair: "#2a1d14", hairStyle: "bald", beard: "full", brows: true },
  Shreyas: { skin: "#e6ad6c", hair: "#3a2a1c", hairStyle: "bald", beard: "goatee" },
  Akanksha: { skin: "#fed8ab", hair: "#1f1b19", hairStyle: "sidePony", glasses: { col: "#7a7a7e", shape: "round" } },
  Asawari: { skin: "#fed8aa", hair: "#1f1b19", streak: "#9a4a22", hairStyle: "straight", glasses: { col: "#f28d9b", big: true } },
  Avani: { skin: "#fed8ab", hair: "#161414", hairStyle: "curly", glasses: { col: "#7a7a7e" } },
  Ashmita: { skin: "#fed8aa", hair: "#3a2418", ends: "#94431c", hairStyle: "curlyLong" },
  Sathvik: { skin: "#fed8ac", hair: "#1f1b19", hairStyle: "spiky", beard: "stubble" },
  Ganapathi: { skin: "#f7c794", hair: "#3a2418", hairStyle: "short", glasses: { col: "#1f1b19" } },
};
function lookFor(m) {
  if (m.look) return m.look;
  const r = rng(m.seed + 7), top = pick(TOPS, r);
  return m.look = {
    skin: pick(SKINS, r), hair: pick(HAIRS, r), hairStyle: pick(["short", "messy", "straight", "curly", "pony"], r),
    top, pattern: "plain", pants: pick(PANTS.filter(c => c !== top), r), pantsDots: false, shoes: pick(SHOE_COLS, r),
    ...LOOK_FOR[m.name],
  };
}

// first-order lag toward a target, measured in seconds
function follow(an, key, target, t, tau) {
  const last = an[key + "T"], a = last == null ? 1 : 1 - Math.exp(-Math.max(0, Math.min(.1, t - last)) / tau);
  an[key + "T"] = t; return an[key] = an[key] == null ? target : an[key] + (target - an[key]) * a;
}
function followV(an, key, target, t, tau) {
  const last = an[key + "T"], a = last == null ? 1 : 1 - Math.exp(-Math.max(0, Math.min(.1, t - last)) / tau);
  an[key + "T"] = t; return an[key] = an[key] ? v3.mix(an[key], target, a) : target;
}
/* Pose: joints in the person's own space. T holds the clock (t), seconds since their last sound (hit)
   and how close the next one is (soon, 0..1), so a hand can start moving just before the sound. */
function pose(m, seat, T) {
  const v = m.variant % 2, standing = !seat.seated, place = seat.place, an = m.an || (m.an = { mx: 0, my: 0, tx: 0, ty: 0, n: -1 });
  const t = T.t, hit = T.hit, soon = T.soon, idle = (m.seed % 97) / 13;
  const strike = Math.max(soon * soon, hit < .06 ? 1 : 0), back = hit < .06 ? 1 : Math.max(0, 1 - smooth((hit - .06) / .32));
  let lean = standing ? .05 : .12, nod = 0, turn = 0, tilt = 0, mouth = "smile";
  const low = place === "beanbag";
  const hip = standing ? [0, Math.sin(t * .7 + idle) * .25, 19.6] : [0, 0, low ? 5.5 : 11.6];
  let R = null, L = null;            // hand targets in person space: R on the -y side, L on +y
  let headR = null, headL = null;    // hand targets given relative to the head, resolved after the torso
  const props = [];
  const deskZ = 16.5;
  const ownDesk = !standing && place === "desk";
  // the role decides the action; a desk-bound copy of a room role gets a simple desk version
  const stayAct = A.night && place === "desk" && NIGHT_PLAN[m.name] && NIGHT_PLAN[m.name].stay ? NIGHT_PLAN[m.name].act : null;
  const act = stayAct || (place === "desk" ? ({ coffee: "sip", copier: "typing", flush: "scroll", glass: A.mode === "ambient" && !A.night ? "sip" : "glassDesk" }[m.role] || m.role) : place);
  if (act === "typing") {
    const side = m.hits % 2 ? 1 : -1, tap = Math.max(soon, Math.exp(-hit * 18));
    R = [11.2 + Math.sin(t * .9 + idle) * .3, -2.6 + Math.sin(t * .6) * .4, deskZ + .3 - (side < 0 ? tap * .45 : 0)];
    L = [11.2 + Math.sin(t * .8 + 2) * .3, 2.6 + Math.sin(t * .5 + 1) * .4, deskZ + .3 - (side > 0 ? tap * .45 : 0)];
    lean = .2; nod = .04 + Math.sin(t * 1.3 + idle) * .02;
  } else if (act === "clicking") {
    if (an.n !== m.hits && m.hits % 3 === 0) { an.n = m.hits; an.tx = (Math.random() - .5) * 1.6; an.ty = (Math.random() - .5) * 1.2; }
    an.mx += (an.tx - an.mx) * .08; an.my += (an.ty - an.my) * .08;
    const press = Math.max(soon, Math.exp(-hit * 22));
    R = [10.6 + an.mx, -7.4 + an.my, deskZ + .55 - press * .35];
    L = [10.4, 3.2, deskZ - .1];
    props.push({ kind: "mouse", at: [11.2 + an.mx, -7.4 + an.my, 15.6], down: press > .5 });
    lean = .16; nod = .05 + press * .02; turn = -.08;
  } else if (act === "cough") {
    // squaring up a stack of paper: lift it a little, then knock its edge on the desk with each thud
    const down = Math.max(strike, back), tip = Math.sin(t * 1.3 + idle) * .25;
    const z = deskZ + 1.2 + (1 - down) * 2.2;
    R = [10.8 + tip, -2.5, z]; L = [10.8 - tip, 2.5, z];
    props.push({ kind: "stack", lift: (1 - down) * 2.2 }, { kind: "pile", at: [11.5, 8.5, 15.6] });
    lean = .17 + down * .03; nod = .12;
  } else if (act === "stamp") {
    if (v === 0) {
      const down = Math.max(strike, back);
      R = v3.mix([9.4, -2.6, 22], [11.4, -2, deskZ + 1.4], down);
      props.push({ kind: "stamp", hand: "R" });
      lean = .14 + down * .08; nod = .1;
    } else {
      const down = Math.max(strike, back * .9);
      R = v3.mix([11, -3.2, deskZ + 2.6], [11, -3.2, deskZ + 1.7], down);
      props.push({ kind: "stapler", at: [11.2, -3.2, 15.6], down });
      lean = .16; nod = .08;
    }
    L = [10.8, 3.2, deskZ - .1];
    props.push({ kind: "papers", at: [11.5, -1, 15.6] });
  } else if (act === "glassDesk") {
    const tap = Math.max(strike, back);
    L = [10.6, 2.4, deskZ + .4];
    R = v3.mix([10.2, -1.6, deskZ + 3.2], [10.8, .9, deskZ + 2.6], tap);
    props.push({ kind: "glass", hand: "L", sit: true }, { kind: "pen", hand: "R" });
    nod = .06;
  } else if (act === "phone" || act === "meeting") {
    headR = { up: 1, at: [.2, -2.4, -.4] };
    R = place === "meeting" ? [6.4, -2.6, 16.6] : [10.4, -3, deskZ - .1];
    const talk = hit < .7 ? Math.sin(Math.PI * hit / .7) : 0;
    L = place === "meeting" ? [6.6 + talk * .8, 2.6, 16.6 + talk * 1.6] : [10.4, 3, deskZ - .1];
    tilt = -.22; nod = .04 + Math.sin(t * 2.2 + idle) * .03;
    mouth = hit < .5 && Math.sin(t * 22) > 0 ? "open" : "smile";
    props.push({ kind: "handset", hand: "R" });
  } else if (act === "sip") {
    // a sip every few seconds: lift, hold at the lips, put it down
    const ph = (t + idle) % 4.5, up = smooth(ph / .5) * smooth((1.9 - ph) / .5);
    L = [11.2, 2.6, deskZ + .3];
    R = [10.2, -5, deskZ + .2];
    if (up > .02) headR = { up, at: [2.2, -.4, -1.5] };
    props.push({ kind: "cup", hand: "R" });
    mouth = up > .7 ? "sip" : "smile";
  } else if (act === "scroll") {
    R = [7, -1.2, 15.5]; L = [7, 1.2, 15.5]; nod = .35;
    props.push({ kind: "mobile" });
  } else if (act === "kitchen") {
    // standing at the machine (forward is toward it, +across is to his left), watching the cup fill
    if (v === 0) {
      // right hand on the portafilter handle, giving it a small firm push on each beat; left hand on the counter
      const push = Math.max(strike, back);
      R = [4 + push * .35, -1.2, 28.6 - push * .35];
      L = [5, 2.6, 22.5];
      lean = .1 + push * .02; nod = .16 + Math.sin(t * .9 + idle) * .02;
    } else {
      // swirling a milk jug under the steam wand with the left hand, right hand on the counter
      const w = t * 4;
      L = [7.6 + Math.cos(w) * .3, 5.8 + Math.sin(w) * .3, 26 + back * .3];
      R = [5, -2.4, 22.5];
      props.push({ kind: "jug", hand: "L" });
      nod = .14; turn = .12;
    }
  } else if (act === "copier") {
    const press = Math.max(strike, back);
    R = v3.mix([6.8, -3.6, 23.2], [7.6, -3.6, 21], press);
    L = [7.8, 2.6, 20.6 + Math.sin(t * 1.1) * .1];
    lean = .22; nod = .12;
  } else if (act === "cooler" && A.mode === "ambient" && !A.night) {
    // filling a glass at the cooler, then drinking from it now and then
    const fill = Math.max(soon, hit < 2.1 ? 1 - smooth((hit - 1.7) / .4) : 0);
    const ph = (t + idle) % 7, up = (1 - fill) * smooth((ph - 3) / .5) * smooth((4.8 - ph) / .5);
    R = v3.mix([4.4, -2, 22.6], [5.6, -.2, 24.8], fill);
    L = [3.2, 2.6, 18.5];
    if (up > .02) headR = { up, at: [2.2, -.4, -1.5] };
    props.push({ kind: "glass", hand: "R" });
    mouth = up > .7 ? "sip" : "smile";
    lean = -.02; nod = .08 - up * .1; turn = .06;
  } else if (act === "cooler") {
    // leaning on the cooler, tapping a glass with a pen in time
    const tap = Math.max(strike, back);
    L = [5, 1.6, 25.4];
    R = v3.mix([4.6, -2.2, 27.4], [5.2, .2, 27.4], tap);
    props.push({ kind: "glass", hand: "L" }, { kind: "pen", hand: "R" });
    lean = -.04; nod = .06 + tap * .03; turn = .06;
  } else if (act === "washroom") {
    const w = t * 8;
    R = [8.2, -1.1 + Math.sin(w) * .55, 23.6 + Math.cos(w) * .3];
    L = [8.2, 1.1 - Math.sin(w) * .55, 23.6 - Math.cos(w) * .3];
    const look = Math.max(soon, back);
    lean = .2; nod = .25 - look * .15; turn = look * .5;
  } else if (act === "stand") {
    // standing about: arms loose, a slow sway, now and then a look round
    R = [1.4, -4.4, 12.5 + Math.sin(t * .9 + idle) * .3]; L = [1.4, 4.4, 12.5 + Math.sin(t * .9 + idle + 1) * .3];
    nod = Math.sin(t * .7 + idle) * .03; turn = Math.sin(t * .35 + idle) * .25;
  } else if (act === "wave") {
    const w = Math.sin(t * 11);
    R = [3.2, -6.4 + w * 1.2, 34.5]; L = [1.4, 4.4, 12.5]; nod = -.06; turn = -.1;
  } else if (act === "explain") {
    // talking you through it: one hand opens out, then the other
    const w = t * 2.6 + idle;
    R = [6.4 + Math.sin(w) * 1.2, -4.6, 22 + Math.sin(w * 1.3) * 1.6]; L = [6 + Math.cos(w * .8) * 1.2, 4.4, 21 + Math.cos(w) * 1.4];
    nod = .02 + Math.sin(t * 4) * .03;
  } else if (act === "walk") {
    const sw = Math.sin(t * 9);
    R = [sw * 1.6, -3.6, 13]; L = [-sw * 1.6, 3.6, 13]; lean = .06;
  } else if (act === "zip") {
    // zipping up a bag held in front, then hoisting it
    const pull = Math.max(strike, back);
    L = [5, 1.6, 15.5]; R = [5 - pull * .3, -1 - pull * 2.4, 16 + pull * .4];
    props.push({ kind: "bag", hand: "L" }); nod = .3;
  } else if (act === "marker") {
    // writing on a sticky note stuck to the glass
    const w = t * 3;
    R = [4.4, -1 + Math.sin(w) * .5, 27.5 + Math.cos(w * 1.3) * .4 - back * .8]; L = [4.4, 1.6, 27.4];
    props.push({ kind: "note", hand: "L" }, { kind: "markerPen", hand: "R" }); nod = -.05;
  } else if (act === "pen") {
    const click = Math.max(strike, back);
    R = [8, -1.6, 16.6 - click * .4]; L = [7.6, 2.4, 16.1];
    props.push({ kind: "penStick", hand: "R" }); lean = .02; nod = .1;
  } else if (act === "lamp") {
    const reach = follow(an, "lamp", soon > 0 || hit < .9 ? 1 : 0, t, .12);
    R = v3.mix([10.4, -3, deskZ - .1], [12.4, -9, 21.5], reach); L = [10.6, 3, deskZ - .1]; turn = -.15 * reach;
    props.push({ kind: "deskLamp", at: [13.6, -10.4, 15.6] });
  } else if (act === "floorlamp") {
    const reach = follow(an, "fl", soon > 0 || hit < .9 ? 1 : 0, t, .12);
    R = v3.mix([2, -3.4, 14], [4.6, -1.6, 30.5], reach); L = [3.6, 2, 22.5];
    props.push({ kind: "book", hand: "L" }); nod = -.05;
  } else if (act === "vend") {
    const press = Math.max(strike, back);
    R = [5.6 + press * .4, -1.4, 24 - press * .3]; L = [1.4, 3.4, 13]; nod = .12;
  } else if (act === "stir") {
    const w = t * 6;
    R = [6.4 + Math.cos(w) * .4, -.6 + Math.sin(w) * .4, 21.2]; L = [6.2, 2.2, 20.5];
    props.push({ kind: "teaMug", hand: "R" }); nod = .18;
  } else if (act === "shred") {
    const feed = Math.max(strike, back);
    R = [5, -1, 14.2 + (1 - feed) * 2.6]; L = [3.4, 2.4, 15];
    props.push({ kind: "sheet", hand: "R" }); nod = .3;
  } else if (act === "magazine") {
    const flip = Math.max(strike, back);
    R = [6.4, -1.8 + flip * 1.4, 15.6 + flip]; L = [6.4, 1.8, 15.6];
    props.push({ kind: "magazine", flip }); nod = .3; lean = -.04;
  } else if (act === "beanbag") {
    // sunk into the beanbag, typing on a laptop resting on the knees
    const side = m.hits % 2 ? 1 : -1, tap = Math.max(soon, Math.exp(-hit * 18));
    R = [6.6, -1.5, 10.3 - (side < 0 ? tap * .4 : 0)]; L = [6.6, 1.5, 10.3 - (side > 0 ? tap * .4 : 0)];
    lean = .3; nod = .28 + Math.sin(t * 1.1 + idle) * .03;
    props.push({ kind: "lapLaptop", z: 9.6, x0: 4, x1: 9 });
  } else if (act === "couch") {
    // on the sofa with the laptop on the lap, clicking the trackpad
    const press = Math.max(soon, Math.exp(-hit * 22));
    R = [5.6, -.8, 13.9 - press * .3]; L = [7.2, 2.2, 13.9];
    lean = .02; nod = .26;
    props.push({ kind: "lapLaptop", z: 13.1, x0: 3.6, x1: 8.6 });
  } else if (act === "queue") {
    R = [5.2, -1, 25.6]; L = [5.2, 1, 25.6]; nod = .38;
    props.push({ kind: "mobile" });
  } else {
    R = [10.4, -3, deskZ - .1]; L = [10.4, 3, deskZ - .1];
  }

  if (T.talk) { mouth = Math.sin(t * 19 + idle) > -.2 ? "open" : "smile"; nod += Math.sin(t * 5) * .03; }
  // at night everyone stretches now and then: arms up over the head, leaning back, a big yawn
  if (A.night) {
    const ph = ((t + idle * 2.3) % 11) / 11, st = ph < .3 ? Math.sin(Math.PI * ph / .3) : 0, k = smooth(st);
    if (k > .01) {
      const top = hip[2] + 12.4 + 7.5;
      R = v3.mix(R, [.6, -2.4, top], k); L = v3.mix(L, [.6, 2.4, top], k);
      lean -= .2 * k; nod -= .3 * k; headR = headL = null;
      if (st > .45) mouth = "open";
    }
  }
  // torso and head; breathing lifts the chest a little
  const breath = Math.sin(t * 1.7 + idle) * .1, torso = 12.4;
  const neck = v3.add(hip, [Math.sin(lean) * torso, 0, Math.cos(lean) * torso + breath]);
  const ha = lean + nod;
  const head = v3.add(neck, [Math.sin(ha) * 2.8 * Math.cos(turn), Math.sin(turn) * 1.2 + tilt * 2.4, Math.cos(ha) * 2.8]);
  const shR = v3.add(neck, [-.4, -3.8, -1.3]), shL = v3.add(neck, [-.4, 3.8, -1.3]);
  const fromHead = (h, rest) => v3.mix(rest, v3.add(head, h.at), smooth(h.up));
  if (headR) R = fromHead(headR, R); if (headL) L = fromHead(headL, L);
  // hands follow their targets through a short lag, so nothing ever jumps from one frame to the next
  R = followV(an, "R", R, t, .035); L = followV(an, "L", L, t, .035);
  // elbows hang down and out; as a hand rises to the face its elbow swings out to the side
  const poleR = v3.mix([-.3, -.6, -1], [.1, -1, -.7], headR ? smooth(headR.up) : 0), poleL = v3.mix([-.3, .6, -1], [.15, .8, -1], headL ? smooth(headL.up) : 0);
  const [elR, hR] = reach(shR, R, 7, 6.6, poleR), [elL, hL] = reach(shL, L, 7, 6.6, poleL);
  const hipR = v3.add(hip, [0, -2.2, 0]), hipL = v3.add(hip, [0, 2.2, 0]);
  let knR, knL, anR, anL;
  if (standing) {
    knR = v3.add(hipR, [.5, -.2, -9.2]); knL = v3.add(hipL, [.5, .2, -9.2]);
    anR = [hipR[0] + .1, hipR[1] - .3, 1.1]; anL = [hipL[0] + .1, hipL[1] + .3, 1.1];
  } else if (low) {
    knR = v3.add(hipR, [5.6, -.8, 3.2]); knL = v3.add(hipL, [5.6, .8, 3.2]);
    anR = v3.add(knR, [3.4, 0, -7.4]); anL = v3.add(knL, [3.4, 0, -7.4]);
  } else {
    knR = v3.add(hipR, [8.2, -.4, .6]); knL = v3.add(hipL, [8.2, .4, .6]);
    anR = v3.add(knR, [1.2, 0, -10.6]); anL = v3.add(knL, [1.2, 0, -10.6]);
  }
  let toeR = v3.add(anR, [2.6, 0, 0]), toeL = v3.add(anL, [2.6, 0, 0]);
  if (act === "queue") toeR = v3.add(toeR, [0, 0, 1.2 * Math.max(strike, back)]);   // tapping a foot while waiting
  if (act === "walk") { const sw = Math.sin(t * 9) * 2.2; knR = v3.add(knR, [sw, 0, 0]); anR = v3.add(anR, [sw * 1.4, 0, Math.max(0, sw) * .5]); knL = v3.add(knL, [-sw, 0, 0]); anL = v3.add(anL, [-sw * 1.4, 0, Math.max(0, -sw) * .5]); toeR = v3.add(anR, [2.6, 0, 0]); toeL = v3.add(anL, [2.6, 0, 0]); }
  return { hip, neck, head, shR, shL, elR, elL, hR, hL, hipR, hipL, knR, knL, anR, anL, toeR, toeL, mouth, props, act };
}

/* drawing: turn the pose to face the seat's way, project, and draw in two passes around the desk */
function worldOf(seat) {
  const [fx, fy] = FACE[seat.f];
  return p => [seat.x + p[0] * fx - p[1] * fy, seat.y + p[0] * fy + p[1] * fx, p[2]];
}
let grain = null;
function grainPattern() {
  if (grain) return grain;
  const gc = document.createElement("canvas"); gc.width = gc.height = 96; const x = gc.getContext("2d"), r = mulberry(11);
  for (let i = 0; i < 1100; i++) {
    const px = r() * 96, py = r() * 96, l = 2 + r() * 4;
    x.strokeStyle = r() < .55 ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.3)"; x.lineWidth = 1;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 1.5, py + l); x.stroke();
  }
  return grain = g.createPattern(gc, "repeat");
}
// crayon pass: draw into a small layer, rub grain into whatever was drawn, then lay it on the office
const LAYER_W = 70, LAYER_H = 84, layer = document.createElement("canvas");
layer.width = LAYER_W * SC; layer.height = LAYER_H * SC;
const lctx = layer.getContext("2d");
function crayon(anchor, fn) {
  const ox = Math.round(anchor[0] - LAYER_W / 2), oy = Math.round(anchor[1] - LAYER_H + 18);
  lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
  lctx.setTransform(SC, 0, 0, SC, -ox * SC, -oy * SC);
  fn(lctx);
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.globalCompositeOperation = "source-atop"; lctx.fillStyle = grainPattern(); lctx.fillRect(0, 0, layer.width, layer.height);
  lctx.globalCompositeOperation = "source-over";
  g.drawImage(layer, ox, oy, LAYER_W, LAYER_H);
}
function strokeLine(c, pts, w, col, cap = "round") {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = "round"; c.stroke();
}
function hull2(p) {
  p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const U = K;   // screen units per world unit
function figure(m, seat, P) {
  const W = worldOf(seat), S = {}, Wd = {};
  for (const k of ["hip", "neck", "head", "shR", "shL", "elR", "elL", "hR", "hL", "hipR", "hipL", "knR", "knL", "anR", "anL", "toeR", "toeL"]) { Wd[k] = W(P[k]); S[k] = iso(...Wd[k]); }
  const [fx, fy] = FACE[seat.f];
  const faceShows = fx + fy > 0;                                    // facing toward you, so the face shows
  const dir = (fx - fy) >= 0 ? 1 : -1;                              // which way they face on screen
  const farR = Wd.shR[0] + Wd.shR[1] < Wd.shL[0] + Wd.shL[1];        // the right side is the far side
  return { S, Wd, W, faceShows, dir, far: farR ? "R" : "L", near: farR ? "L" : "R", look: lookFor(m), P };
}
function drawLower(c, F) {
  const { S, look, far, near } = F;
  [[far, .82], [near, 1]].forEach(([s, k]) => {
    const col = shade(look.pants, k);
    strokeLine(c, [S["hip" + s], S["kn" + s], S["an" + s]], 2.8 * U, col, "butt");
    if (look.pantsDots) { c.fillStyle = shade(look.pants, .62); for (let i = 1; i < 5; i++) { const p = mix2(S["kn" + s], S["an" + s], i / 5); c.fillRect(p[0] + (i % 2 ? -.5 : .4), p[1], .55, .55); } }
    strokeLine(c, [S["an" + s], S["toe" + s]], 1.5 * U, k < 1 ? shade(look.shoes, .85) : look.shoes);
  });
}
/* ---------- Heads: hair, glasses and beards, after the face sheet ----------
   Every look is drawn in four passes so it layers with the body:
   behind (before the body), over (after the body and neck, before the head), head (the head, hair and face),
   front (last, for hair that falls in front of the shoulders).
   H = { hx, hy, r, d, front, mouth, eyes }: head centre and radius, the way they face on screen (±1),
   whether the face shows, and the mouth shape. */
const HEADS = (() => {
  const ell = (c, x, y, rx, ry, col, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, 7); c.fillStyle = col; c.fill(); };
  const dot = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, Math.max(.01, r), 0, 7); c.fillStyle = col; c.fill(); };
  const line = (c, pts, w, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); };
  const poly = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); };
  const clipHead = (c, H) => { c.save(); c.beginPath(); c.arc(H.hx, H.hy, H.r, 0, 7); c.clip(); };
  // curls: an ellipse with a scalloped edge; "from" and "to" limit the scallops to part of the edge
  function curls(c, x, y, rx, ry, br, col, n = 14, from = 0, to = 6.283) {
    ell(c, x, y, rx, ry, col);
    for (let i = 0; i < n; i++) { const a = from + (i + .5) / n * (to - from); dot(c, x + Math.cos(a) * rx, y + Math.sin(a) * ry, br * (.8 + .4 * ((i * 7) % 5) / 4), col); }
  }
  // a lock of hair: a tapering stroke along a curve through three points
  function lock(c, a, b, e, w0, w1, col) {
    for (let t = 0; t <= 1.001; t += .04) {
      const u = 1 - t, x = u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * e[1];
      dot(c, x, y, w0 + (w1 - w0) * t, col);
    }
  }
  // a long fall of hair with a straight, blunt end
  function fall(c, x0, x1, y0, y1, col) {
    const w = Math.abs(x1 - x0), rr = Math.min(w / 2, (y1 - y0) / 3);
    c.beginPath(); c.roundRect(Math.min(x0, x1), y0, w, y1 - y0, [rr, rr, rr * .2, rr * .2]); c.fillStyle = col; c.fill();
  }
  function streaks(c, H, look, xs, y0, y1) {
    if (!look.streak) return;
    for (const x of xs) line(c, [[x, y0], [x + H.r * .08, (y0 + y1) / 2], [x - H.r * .04, y1]], H.r * .15, look.streak);
  }
  // the lower part of a curly mass turns a lighter colour at the ends
  function ends(c, look, H, fn) {
    if (!look.ends) return;
    const { hx, hy, r } = H; c.save(); c.beginPath(); c.moveTo(hx - r * 4, hy + r * 5);
    for (let x = -4; x <= 4.01; x += .1) c.lineTo(hx + x * r, hy + r * (1.05 + .22 * Math.sin(x * 4.2) + .1 * Math.sin(x * 9.1)));
    c.lineTo(hx + r * 4, hy + r * 5); c.clip(); fn(look.ends); c.restore();
  }
  const LONG = { straight: 2.35, wavy: 1.8, curlyLong: 2.3 };

  function behind(c, look, H) {
    const { hx, hy, r, d, front } = H, col = look.hair, s = look.hairStyle;
    if (!front) return;
    if (s === "straight") fall(c, hx - r * 1.12 - d * r * .08, hx + r * 1.1 - d * r * .08, hy - r * .4, hy + r * LONG.straight, col);
    else if (s === "wavy") curls(c, hx - d * r * .08, hy + r * .55, r * 1.22, r * 1.28, r * .26, col, 18);
    else if (s === "curlyLong") { const f = k => curls(c, hx - d * r * .08, hy + r * .6, r * 1.62, r * 1.75, r * .4, k, 20); f(col); ends(c, look, H, f); }
    else if (s === "curly") curls(c, hx - d * r * .08, hy - r * .12, r * 1.06, r * .9, r * .16, col, 18);
    else if (s === "pony") lock(c, [hx - d * r * .5, hy - r * .98], [hx - d * r * 1.8, hy - r * 1.3], [hx - d * r * 1.3, hy + r * 2.1], r * .42, r * .12, col);
  }

  // after the body: long hair lies down the back, seen from behind
  function over(c, look, H) {
    const { hx, hy, r, front } = H, col = look.hair, s = look.hairStyle;
    if (front) return;
    if (s === "straight") { fall(c, hx - r * 1.08, hx + r * 1.08, hy - r * .3, hy + r * LONG.straight, col); streaks(c, H, look, [hx - r * .55, hx + r * .1, hx + r * .65], hy + r * .2, hy + r * 2.15); }
    else if (s === "wavy") curls(c, hx, hy + r * .6, r * 1.2, r * 1.28, r * .26, col, 18);
    else if (s === "curlyLong") { const f = k => curls(c, hx, hy + r * .6, r * 1.58, r * 1.75, r * .4, k, 20); f(col); ends(c, look, H, f); }
  }

  function head(c, look, H) {
    const { hx, hy, r, d, front } = H, col = look.hair, s = look.hairStyle;
    dot(c, hx, hy, r, look.skin);
    if (s === "bald") {
      ell(c, hx - d * r * .25, hy - r * .55, r * .34, r * .17, "rgba(255,255,255,.5)", -.4 * d);
      if (front) face(c, look, H);
      else if (look.glasses) temple(c, look, H);
      return;
    }
    if (!front) {
      // from behind: the back of the head down to the nape, or all of it under long hair
      const low = LONG[s] ? r : s === "curly" ? r * .78 : s === "pony" || s === "sidePony" ? r * .75 : r * .62;
      clipHead(c, H); c.fillStyle = col; c.fillRect(hx - r, hy - r, r * 2, r + low); c.restore();
      if (s === "curly") curls(c, hx, hy - r * .1, r * 1.04, r * .9, r * .16, col, 18);
      if (s === "curlyLong") curls(c, hx, hy - r * .1, r * 1.2, r * 1.08, r * .34, col, 16);
      if (s === "wavy") curls(c, hx, hy - r * .12, r * 1.02, r * 1, r * .18, col, 14);
      if (s === "messy") shag(c, H, col);
      if (s === "spiky") spikes(c, H, col);
      if (s === "pony") { dot(c, hx, hy - r * .8, r * .3, col); lock(c, [hx, hy - r * .82], [hx + d * r * .4, hy + r * .5], [hx + d * r * .08, hy + r * 2.2], r * .36, r * .1, col); }
      if (s === "sidePony") lock(c, [hx + d * r * .3, hy + r * .55], [hx + d * r * .9, hy + r * 1.1], [hx + d * r * .7, hy + r * 2.1], r * .32, r * .1, col);
      streaks(c, H, look, [hx - r * .45, hx + r * .3], hy - r * .85, hy + r * .3);
      if (look.glasses && (s === "short" || s === "spiky" || s === "messy")) temple(c, look, H);
      return;
    }
    // from the front: hair over the top and down the back of the head, the face clear
    clipHead(c, H);
    if (LONG[s] || s === "sidePony") {
      ell(c, hx - d * r * .25, hy - r * .68, r * 1.02, r * .5, col);
      c.fillStyle = col; c.fillRect(hx - d * r * 1.05, hy - r * .7, d * r * .5, r * 1.8);
      // a side fringe swept across the forehead
      if (s === "sidePony") { c.beginPath(); c.moveTo(hx - d * r * .55, hy - r * .95); c.quadraticCurveTo(hx + d * r * .15, hy - r * .5, hx + d * r * 1.05, hy - r * .32); c.lineTo(hx + d * r * 1.05, hy - r * 1.05); c.fill(); }
    } else if (s === "pony") {
      ell(c, hx - d * r * .4, hy - r * .66, r * 1, r * .48, col);
      c.fillStyle = col; c.fillRect(hx - d * r * 1.05, hy - r * .7, d * r * .45, r * 1.05);
    } else if (s !== "curly" && s !== "curlyLong") {
      ell(c, hx - d * r * .3, hy - r * .62, r * 1.05, r * .55, col);
      c.fillStyle = col; c.fillRect(hx - d * r * 1.05, hy - r * .7, d * r * .42, r * 1);
    }
    c.restore();
    if (s === "curly") { curls(c, hx - d * r * .15, hy - r * .7, r * 1, r * .4, r * .15, col, 11, 3.3, 6.2); curls(c, hx - d * r * .2, hy - r * .55, r * .92, r * .28, r * .11, col, 8, .4, 2.9); }
    if (s === "curlyLong") { curls(c, hx - d * r * .1, hy - r * .82, r * 1.12, r * .36, r * .3, col, 9, 3.3, 6.2); curls(c, hx - d * r * .1, hy - r * .66, r * .95, r * .24, r * .16, col, 7, .4, 2.9); }
    if (s === "wavy") curls(c, hx - d * r * .2, hy - r * .74, r * .95, r * .36, r * .15, col, 12);
    if (s === "messy") shag(c, H, col);
    if (s === "spiky") spikes(c, H, col);
    if (s === "pony") dot(c, hx - d * r * .55, hy - r * .92, r * .28, col);
    streaks(c, H, look, [hx - d * r * .1], hy - r * 1.02, hy - r * .55);
    face(c, look, H);
  }

  // messy hair: locks swept to one side, a few sticking out
  function shag(c, H, col) {
    const { hx, hy, r, d, front } = H, s = front ? d : 1;
    for (let i = 0; i < 7; i++) {
      const a = -2.9 + i * .38, bx = hx + Math.cos(a) * r * .72, by = hy + Math.sin(a) * r * .72;
      const ex = bx + s * r * (.35 + (i % 3) * .12) + Math.cos(a) * r * .3, ey = by + Math.sin(a) * r * .35 + (i % 2 ? r * .12 : -r * .05);
      lock(c, [bx - Math.cos(a) * r * .2, by - Math.sin(a) * r * .2], [bx + Math.cos(a) * r * .25, by + Math.sin(a) * r * .3], [ex, ey], r * .26, r * .05, col);
    }
    if (front) for (let i = 0; i < 3; i++) lock(c, [hx + d * r * (-.3 + i * .32), hy - r * .7], [hx + d * r * (-.1 + i * .32), hy - r * .45], [hx + d * r * (.05 + i * .34), hy - r * (.22 + (i % 2) * .1)], r * .2, r * .04, col);
  }
  // short spiky hair: short tufts all over the top
  function spikes(c, H, col) {
    const { hx, hy, r } = H;
    for (let i = 0; i < 11; i++) {
      const a = -2.75 + i * .2, k = (i % 3) * .05, lean = i % 2 ? .25 : -.2;
      lock(c, [hx + Math.cos(a) * r * .72, hy + Math.sin(a) * r * .72], [hx + Math.cos(a) * r * (.95 + k), hy + Math.sin(a) * r * (.95 + k)],
        [hx + Math.cos(a + lean) * r * (1.1 + k), hy + Math.sin(a + lean) * r * (1.1 + k)], r * .17, r * .05, col);
    }
  }
  // from behind, glasses show as an arm over the ear
  function temple(c, look, H) {
    const { hx, hy, r, d } = H;
    line(c, [[hx + d * r * 1.0, hy - r * .02], [hx + d * r * .6, hy - r * .1]], Math.max(r * .1, .28), look.glasses.col);
  }

  function face(c, look, H) {
    const { hx, hy, r, d } = H, ink = "#3a2a22", e1 = [hx + d * r * .02, hy - r * .02], e2 = [hx + d * r * .56, hy];
    const mx = hx + d * r * .32, my = hy + r * .55, bc = look.beardCol || look.hair;
    // beards first, so the mouth sits on top
    if (look.beard === "full") {
      clipHead(c, H);
      poly(c, [[hx - d * r * .55, hy + r * .05], [hx - d * r * .2, hy + r * .35], [mx - d * r * .3, my - r * .18], [mx + d * r * .45, my - r * .18], [hx + d * r * 1.1, hy + r * .15], [hx + d * r * 1.1, hy + r * 1.2], [hx - d * r * .6, hy + r * 1.2]], bc);
      c.restore();
      // the beard comes to a point below the chin
      c.beginPath(); c.moveTo(mx - d * r * .5, hy + r * .8); c.quadraticCurveTo(mx - d * r * .1, hy + r * 1.3, mx + d * r * .02, hy + r * 1.3); c.quadraticCurveTo(mx + d * r * .3, hy + r * 1.2, mx + d * r * .55, hy + r * .72); c.fillStyle = bc; c.fill();
      ell(c, mx, my - r * .12, r * .34, r * .12, bc);
    } else if (look.beard === "goatee") {
      ell(c, mx, my - r * .14, r * .3, r * .1, bc);
      line(c, [[mx - r * .26, my - r * .12], [mx - r * .24, my + r * .2]], r * .1, bc); line(c, [[mx + r * .26, my - r * .12], [mx + r * .24, my + r * .2]], r * .1, bc);
      clipHead(c, H); ell(c, mx, my + r * .3, r * .26, r * .16, bc); c.restore();
    } else if (look.beard === "stubble" || look.beard === "scruff") {
      // a soft shadow along the jaw, with a darker moustache and chin for a fuller beard
      clipHead(c, H); c.globalAlpha = look.beard === "scruff" ? .32 : .2;
      poly(c, [[hx - d * r * .45, hy + r * .1], [hx - d * r * .1, hy + r * .4], [hx + d * r * 1.1, hy + r * .3], [hx + d * r * 1.1, hy + r * 1.2], [hx - d * r * .5, hy + r * 1.2]], bc);
      c.globalAlpha = 1; c.restore();
      if (look.beard === "scruff") { ell(c, mx, my - r * .13, r * .26, r * .08, bc); clipHead(c, H); ell(c, mx, my + r * .36, r * .13, r * .14, bc); c.restore(); }
    }
    if (H.eyes !== false) {
      const er = Math.max(.32, r * .12);
      dot(c, ...e1, er, ink); dot(c, ...e2, er, ink);
      if (look.brows) { line(c, [[e1[0] - r * .14, e1[1] - r * .3], [e1[0] + r * .1, e1[1] - r * .34]], r * .1, bc); line(c, [[e2[0] - r * .08, e2[1] - r * .34], [e2[0] + r * .13, e2[1] - r * .3]], r * .1, bc); }
      if (!look.beard || look.beard === "stubble") { c.globalAlpha = .4; ell(c, hx + d * r * .62, hy + r * .32, r * .17, r * .1, "#e8857a"); c.globalAlpha = 1; }
      const mc = look.beard === "full" ? "#7a3a2a" : ink;
      if (H.mouth === "open") ell(c, mx, my, r * .17, r * .16, mc);
      else if (H.mouth === "sip") { c.beginPath(); c.arc(mx, my, r * .1, 0, 7); c.strokeStyle = mc; c.lineWidth = .3; c.stroke(); }
      else line(c, [[mx - r * .14, my], [mx + r * .14, my]], .3, mc);
    }
    if (look.glasses) {
      const g = look.glasses, k = g.big ? 1.2 : 1, lw = Math.max(r * (g.big ? .13 : .1), .28);
      c.strokeStyle = g.col; c.lineWidth = lw; c.lineJoin = "round";
      const lens = (e, w, h) => { c.beginPath(); if (g.shape === "round") c.ellipse(e[0], e[1], w / 2, h / 2, 0, 0, 7); else c.roundRect(e[0] - w / 2, e[1] - h / 2, w, h, r * .08); c.stroke(); };
      const w1 = r * .5 * k, w2 = r * .4 * k, h = r * .4 * k;
      lens(e1, w1, h); lens(e2, w2, h);
      line(c, [[e1[0] + d * w1 / 2, e1[1] - h * .1], [e2[0] - d * w2 / 2, e2[1] - h * .1]], lw, g.col);
      line(c, [[e1[0] - d * w1 / 2, e1[1] - h * .2], [hx - d * r * .62, hy - r * .1]], lw, g.col);
    }
  }

  // hair that falls in front of the shoulders: curtains either side of the face, a side ponytail
  function front(c, look, H) {
    const { hx, hy, r, d, front } = H, col = look.hair, s = look.hairStyle;
    if (!front) return;
    if (s === "straight") {
      fall(c, hx - d * r * 1.1, hx - d * r * .4, hy - r * .4, hy + r * (LONG.straight - .1), col);
      fall(c, hx + d * r * .9, hx + d * r * 1.14, hy - r * .2, hy + r * (LONG.straight - .3), col);
      streaks(c, H, look, [hx - d * r * .72, hx + d * r * 1.02], hy - r * .1, hy + r * 1.9);
    } else if (s === "wavy") {
      curls(c, hx - d * r * .78, hy + r * .5, r * .3, r * 1.1, r * .16, col, 10);
      curls(c, hx + d * r * 1.0, hy + r * .45, r * .16, r * 1.0, r * .13, col, 8);
    } else if (s === "curlyLong") {
      const f = k => { curls(c, hx - d * r * .9, hy + r * .55, r * .4, r * 1.2, r * .24, k, 10); curls(c, hx + d * r * 1.08, hy + r * .5, r * .24, r * 1.08, r * .2, k, 9); };
      f(col); ends(c, look, H, f);
    } else if (s === "sidePony") lock(c, [hx - d * r * .72, hy + r * .3], [hx - d * r * 1.3, hy + r * 1.2], [hx - d * r * .85, hy + r * 2.15], r * .34, r * .1, col);
  }

  return { behind, over, head, front };
})();
function drawUpper(c, F) {
  const { S, look, far, near, faceShows, dir, P } = F;
  const arm = (s, k) => {
    strokeLine(c, [S["sh" + s], S["el" + s], S["h" + s]], 2 * U, shade(look.top, k));
    c.beginPath(); c.arc(S["h" + s][0], S["h" + s][1], .8 * U, 0, 7); c.fillStyle = shade(look.skin, k < 1 ? .9 : 1); c.fill();
  };
  const r = 2.3 * U, [hx, hy] = S.head, H = { hx, hy, r, d: dir, front: faceShows, mouth: P.mouth };
  HEADS.behind(c, look, H);
  arm(far, .84);
  const body = hull2([S["sh" + far], S["sh" + near], mix2(S.hipR, S.shR, -.05), mix2(S.hipL, S.shL, -.05)]);
  const bodyPath = () => { c.beginPath(); body.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  bodyPath(); c.fillStyle = look.top; c.fill(); c.strokeStyle = look.top; c.lineWidth = 2.6 * U; c.lineJoin = "round"; c.stroke();
  if (look.pattern !== "plain") {
    c.save(); bodyPath(); c.lineWidth = 2.6 * U; c.stroke(); c.clip();
    const [nx, ny] = S.neck;
    if (look.pattern === "stripes") for (let k = -2; k < 16; k += 1.6) strokeLine(c, [[nx - 14, ny + k], [nx + 14, ny + k + 2]], .45, look.trim);
    else { c.fillStyle = look.trim; for (let k = 0; k < 16; k += 1.8) for (let i = -10; i < 10; i += 1.8) c.fillRect(nx + i + (k % 3.6 ? .9 : 0), ny + k, .5, .5); }
    c.restore();
  }
  strokeLine(c, [S.neck, mix2(S.neck, S.head, .55)], 1.1 * U, look.skin);
  HEADS.over(c, look, H);
  HEADS.head(c, look, H);
  HEADS.front(c, look, H);
  if (look.hat) festiveHat(c, look.hat, H);
  arm(near, 1);
}
// holiday hats: a Santa hat flopping to the back, or reindeer antlers on a band
function festiveHat(c, kind, H) {
  const { hx, hy, r, d } = H;
  if (kind === "antlers") {
    strokeLine(c, [[hx - r * .9, hy - r * .55], [hx, hy - r * 1.08], [hx + r * .9, hy - r * .55]], r * .22, "#6b4a33");
    for (const s of [-1, 1]) {
      const bx = hx + s * r * .5, by = hy - r * .95;
      strokeLine(c, [[bx, by], [bx + s * r * .35, by - r * .9], [bx + s * r * .2, by - r * 1.5]], r * .2, "#8a5a36");
      strokeLine(c, [[bx + s * r * .3, by - r * .75], [bx + s * r * .8, by - r * 1.05]], r * .17, "#8a5a36");
    }
    return;
  }
  // the hat sits back on the head, its tip falling away from the way they face
  const tip = [hx - d * r * 1.55, hy - r * .55];
  c.beginPath(); c.moveTo(hx - r * .95, hy - r * .5); c.quadraticCurveTo(hx - d * r * .2, hy - r * 2.2, tip[0], tip[1]);
  c.quadraticCurveTo(hx + d * r * .15, hy - r * 1.35, hx + r * .95, hy - r * .55); c.closePath(); c.fillStyle = "#d63a3a"; c.fill();
  c.beginPath(); c.ellipse(hx, hy - r * .55, r * 1.05, r * .34, 0, 0, 7); c.fillStyle = "#ffffff"; c.fill();
  c.beginPath(); c.arc(tip[0], tip[1], r * .32, 0, 7); c.fillStyle = "#ffffff"; c.fill();
}
// things held in the hands, drawn after the figure
function drawHeld(F) {
  const { Wd, W, P } = F;
  for (const pr of P.props) {
    const h = pr.hand ? Wd["h" + pr.hand] : null;
    if (pr.kind === "handset") { const a = iso(...v3.add(h, [0, 0, 1.6])), b = iso(...v3.add(h, [0, 0, -1.8])); seg(g, a, b, INK_LINE, 2); seg(g, a, b, PAL.coral, 1.4); }
    else if (pr.kind === "stamp") { box(g, h[0] - 1.3, h[1] - 1.3, h[2] - 2.6, h[0] + 1.3, h[1] + 1.3, h[2] - 1.6, { top: PAL.coral, left: PAL.coral, right: shade(PAL.coral, .85) }, .35); seg(g, iso(...v3.add(h, [0, 0, -1.6])), iso(...v3.add(h, [0, 0, .6])), INK_LINE, 1.1); }
    else if (pr.kind === "glass") { const b = pr.sit ? [h[0], h[1], 15.6] : v3.add(h, [0, 0, -.6]); cupAt(b, 1.3, 4, hexA("#cfe6f5", .75), true); }
    else if (pr.kind === "pen") { const tip = Wd.hL ? v3.mix(h, v3.add(Wd.hL, [0, 0, pr.hand ? 2.4 : 0]), .55) : h; seg(g, iso(...h), iso(...tip), INK_LINE, .7); }
    else if (pr.kind === "cup") cupAt(v3.add(h, [0, 0, -1]), 1.1, 2.4, "#ffffff");
    else if (pr.kind === "portafilter") { const tip = W(v3.add(F.P.hR, [2.6, .4, -.3])); seg(g, iso(...h), iso(...tip), "#2b2b2e", 1.2); ellipseFloor(g, tip[0], tip[1], 1.1, tip[2], "#9a9a9c"); }
    else if (pr.kind === "jug") cupAt(v3.add(h, [0, 0, -2.2]), 1.2, 2.8, "#e4e4e2");
    else if (pr.kind === "stack") {
      // the papers stand on their bottom edge between the hands
      const a = W(v3.add(v3.mix(P.hR, P.hL, .5), [-.6, -2.1, 0])), b = W(v3.add(v3.mix(P.hR, P.hL, .5), [.6, 2.1, 0]));
      const z0 = 15.7 + pr.lift, x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
      box(g, x0, y0, z0, x1, y1, z0 + 5.6, { top: "#ffffff", left: "#ffffff", right: "#f3f3f1" }, .35);
      for (let k = 1; k < 4; k++) seg(g, iso(x1 + .02, y0, z0 + 5.6 - k * .35), iso(x1 + .02, y1, z0 + 5.6 - k * .35), "#c9c9c6", .25);
    }
    else if (pr.kind === "bag") box(g, h[0] - 1.8, h[1] - 1.8, h[2] - 5, h[0] + 1.8, h[1] + 1.8, h[2] - .4, { top: shade(PAL.cobalt, 1.15), left: PAL.cobalt, right: shade(PAL.cobalt, .82) }, .35);
    else if (pr.kind === "note") { const sq = (y, z, c) => poly(g, quadX(64.4, y - 1.3, y + 1.3, z - 1.3, z + 1.3), c, INK_LINE, .25); sq(37, 31, PAL.coralLight); sq(43.5, 29.5, PAL.mint); sq(h[1], h[2], PAL.yellow); }
    else if (pr.kind === "markerPen") { const tip = W(v3.add(F.P.hR, [1.6, 0, .6])); seg(g, iso(...h), iso(...tip), "#2b2b2e", .9); }
    else if (pr.kind === "penStick") { seg(g, iso(...h), iso(...v3.add(h, [0, 0, 2.4])), PAL.cobalt, .8); }
    else if (pr.kind === "book") box(g, h[0] - 1.4, h[1] - 1.4, h[2] - 3.6, h[0] + 1.4, h[1] + 1.4, h[2] + .2, { top: "#ffffff", left: PAL.coral, right: shade(PAL.coral, .85) }, .3);
    else if (pr.kind === "teaMug") cupAt(v3.add(h, [0, 0, -1.2]), 1.1, 2.3, PAL.mint);
    else if (pr.kind === "sheet") poly(g, [iso(h[0] - 1.8, h[1], h[2]), iso(h[0] + 1.8, h[1], h[2]), iso(h[0] + 1.8, h[1] + .3, h[2] - 4.6), iso(h[0] - 1.8, h[1] + .3, h[2] - 4.6)], "#ffffff", INK_LINE, .3);
    else if (pr.kind === "magazine") {
      poly(g, [[6.2, -2.6, 15.1], [6.2, 2.6, 15.1], [8, 2.6, 18.3], [8, -2.6, 18.3]].map(p => iso(...W(p))), "#ffffff", INK_LINE, .35);
      seg(g, iso(...W([6.2, 0, 15.1])), iso(...W([8, 0, 18.3])), PAL.coral, .5);
      poly(g, [[6.2, -.1, 15.1], [6.2, -2.6 + pr.flip * 2.5, 15.1 + pr.flip * 1.2], [8, -2.6 + pr.flip * 2.5, 18.3 + pr.flip * 1.2], [8, -.1, 18.3]].map(p => iso(...W(p))), PAL.coralLight, INK_LINE, .3);
    }
    else if (pr.kind === "mobile") { const p = iso(...v3.mix(Wd.hR, Wd.hL, .5)); g.fillStyle = "#2b2b2e"; g.fillRect(p[0] - .9, p[1] - 1.6, 1.8, 2.6); g.fillStyle = PAL.sky; g.fillRect(p[0] - .6, p[1] - 1.3, 1.2, 1.9); }
  }
}
function cupAt(b, r, h, fill, see) {
  ellipseFloor(g, b[0], b[1], r, b[2], fill, INK_LINE);
  seg(g, iso(b[0] - r * .7, b[1] + r * .7, b[2]), iso(b[0] - r * .7, b[1] + r * .7, b[2] + h), INK_LINE, .3);
  seg(g, iso(b[0] + r * .7, b[1] - r * .7, b[2]), iso(b[0] + r * .7, b[1] - r * .7, b[2] + h), INK_LINE, .3);
  if (see) { poly(g, [iso(b[0] - r * .7, b[1] + r * .7, b[2]), iso(b[0] + r * .7, b[1] - r * .7, b[2]), iso(b[0] + r * .7, b[1] - r * .7, b[2] + h * .6), iso(b[0] - r * .7, b[1] + r * .7, b[2] + h * .6)], hexA("#7cc7f2", .45), null); }
  ellipseFloor(g, b[0], b[1], r, b[2] + h, see ? hexA("#ffffff", .4) : fill, INK_LINE);
}
function shadowAt(x, y, r) {
  const pts = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; pts.push(iso(x + Math.cos(a) * r, y + Math.sin(a) * r, .05)); }
  poly(g, pts, "rgba(120,90,30,.13)", null);
}
function kitchenTable(x, y) { ellipseFloor(g, x, y, 3.5, 0, null); seg(g, iso(x, y, 0), iso(x, y, 20), INK_LINE, .7); ellipseFloor(g, x, y, 7, 20, "#ffffff"); }
function stool(x, y) { ellipseFloor(g, x, y, 2.4, 0, null); seg(g, iso(x, y, 0), iso(x, y, 12), INK_LINE, .5); cylinder(g, x, y, 10.8, 12, 3, PAL.yellow); }
// a mug: the body, coffee inside, and a handle on the side you can see
function mug(x, y, z, fill) {
  cylinder(g, x, y, z, z + 2.9, 1.6, fill, .4);
  ellipseFloor(g, x, y, 1.2, z + 2.85, "#7a4a2a", null);
  const k = 1.6 / Math.SQRT2, a = iso(x + k, y - k, z + 2.3), b = iso(x + k, y - k, z + .7), o = 1.7;
  g.beginPath(); g.moveTo(...a); g.bezierCurveTo(a[0] + o, a[1] - .2, b[0] + o, b[1] + .2, b[0], b[1]);
  g.strokeStyle = INK_LINE; g.lineWidth = 1.2; g.lineCap = "round"; g.stroke(); g.strokeStyle = fill; g.lineWidth = .55; g.stroke();
}
// an upright cylinder: bottom, the two side edges and a lid, so cups and stools read as solid
function cylinder(c, x, y, z0, z1, r, fill, lw = HAIR) {
  const k = r / Math.SQRT2, l0 = iso(x - k, y + k, z0), r0 = iso(x + k, y - k, z0), l1 = iso(x - k, y + k, z1), r1 = iso(x + k, y - k, z1);
  ellipseFloor(c, x, y, r, z0, fill);
  poly(c, [l0, r0, r1, l1], fill, null);
  seg(c, l0, l1, INK_LINE, lw); seg(c, r0, r1, INK_LINE, lw);
  ellipseFloor(c, x, y, r, z1, fill === "#ffffff" ? "#f3f3f1" : shade(fill, 1.08));
}
// the lounge sofa, seen from the front: short legs, a low frame, a backrest with three back cushions,
// three seat cushions, two rolled arms and one cushion propped in the far corner, drawn back to front
function drawSofa(c) {
  const cor = PAL.coral, f = k => ({ top: shade(cor, k * 1.14), left: shade(cor, k), right: shade(cor, k * .86) }), lw = .4;
  const y0 = 149, y1 = 199, ax = 4;   // the arms are 4 deep at each end
  [[1.2, y0 + 1], [1.2, y1 - 1], [19.8, y0 + 1], [19.8, y1 - 1]].forEach(([x, y]) => box(c, x - .7, y - .7, 0, x + .7, y + .7, 2.4, { top: "#5a3a28", left: "#5a3a28", right: "#3e271b" }, .3));
  // far arm first, then the back, the cushions and finally the near arm
  const arm = (a, b) => {
    box(c, 0, a, 2.4, 20.5, b, 12.4, f(.97), lw);
    cylX(c, 0, 20.5, (a + b) / 2, 12.4, (b - a) / 2, shade(cor, 1.08));
  };
  arm(y0, y0 + ax);
  box(c, 0, y0 + ax, 2.4, 20.5, y1 - ax, 6.4, f(.88), lw);                     // frame under the seat
  box(c, 0, y0 + ax, 6.4, 4.2, y1 - ax, 21, f(1), lw);                          // backrest
  const n = 3, w = (y1 - y0 - 2 * ax) / n;
  // back cushions and seat cushions, puffed up with rounded edges and a little dip in the middle
  for (let k = 0; k < n; k++) softCushion(c, 4.2, y0 + ax + k * w + .2, 9.4, 8.6, y0 + ax + (k + 1) * w - .2, 20.6, cor, 1.08);
  for (let k = 0; k < n; k++) softCushion(c, 4.2, y0 + ax + k * w + .2, 6.4, 20.8, y0 + ax + (k + 1) * w - .2, 10.4, cor, 1.12);
  // throw pillows leaning against the back
  pillow(c, 8.2, y0 + ax + 4.8, 14.6, 4.2, 4.4, PAL.yellow, 1);
  pillow(c, 8.4, y0 + ax + 10.8, 14.2, 3.6, 3.9, "#f6c9cf", -1);
  pillow(c, 8.2, y1 - ax - 4.8, 14.6, 4.2, 4.4, PAL.sky, -1);
  pillow(c, 8.6, y1 - ax - 10.2, 14, 3.4, 3.6, "#ffffff", 1, true);
  arm(y1 - ax, y1);
}
// a quad with its edges bowed outward, so boxes read as stuffed rather than hard
function puff(c, pts, fill, k = .14, lw = .4) {
  const cx = pts.reduce((t, q) => t + q[0], 0) / pts.length, cy = pts.reduce((t, q) => t + q[1], 0) / pts.length;
  c.beginPath(); c.moveTo(...pts[0]);
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(m[0] + (m[0] - cx) * k, m[1] + (m[1] - cy) * k, b[0], b[1]); });
  c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK_LINE; c.lineWidth = lw; c.lineJoin = "round"; c.stroke();
}
// a soft cushion: side, front and top faces each puffed, a seam piping round the top and a gentle dip
function softCushion(c, x0, y0, z0, x1, y1, z1, col, k) {
  puff(c, [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)], shade(col, k * .98), .1);
  puff(c, [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)], shade(col, k * .86), .12);
  puff(c, [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], shade(col, k * 1.1), .1);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  c.beginPath(); c.moveTo(...iso(x0 + (x1 - x0) * .2, my, z1)); c.quadraticCurveTo(...iso(mx, my, z1 - .6), ...iso(x1 - (x1 - x0) * .2, my, z1));
  c.strokeStyle = shade(col, k * .92); c.lineWidth = .3; c.stroke();
  c.beginPath(); const h1 = iso(x0 + (x1 - x0) * .25, y0 + (y1 - y0) * .25, z1 + .05), h2 = iso(x0 + (x1 - x0) * .45, y0 + (y1 - y0) * .3, z1 + .05);
  c.moveTo(...h1); c.lineTo(...h2); c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = .7; c.lineCap = "round"; c.stroke();
}
// a throw pillow leaning back at (x, y): pinched corners, a highlight, optional stripes
function pillow(c, x, y, z, w, h, col, tilt, stripes) {
  const P = (u, v) => iso(x - v * .45, y + u + v * .12 * tilt, z + v);
  const pts = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => P(u, v));
  puff(c, pts, col, .32);
  if (stripes) { c.save(); puff(c, pts, col, .32, 0); c.clip(); [-.4, .2, .8].forEach(t => { c.beginPath(); c.moveTo(...P(-w, h * t)); c.lineTo(...P(w, h * t)); c.strokeStyle = "#d6545a"; c.lineWidth = .5; c.stroke(); }); c.restore(); c.beginPath(); pts.forEach((q, i) => i ? 0 : 0); }
  c.beginPath(); c.ellipse(...P(-w * .3, h * .45), w * .3, .55, -.5, 0, Math.PI * 2); c.fillStyle = "rgba(255,255,255,.45)"; c.fill();
}
// a half-round roll along x on top of an arm: its rounded end shows at the front
function cylX(c, x0, x1, y, z, r, fill) {
  const end = [], N = 10;
  for (let k = 0; k <= N; k++) { const a = Math.PI * k / N; end.push(iso(x1, y - Math.cos(a) * r, z + Math.sin(a) * r * .8)); }
  const top = [iso(x0, y - r, z), ...end.map((_, k) => { const a = Math.PI * k / N; return iso(x0, y - Math.cos(a) * r, z + Math.sin(a) * r * .8); }), iso(x0, y + r, z)];
  poly(c, [iso(x0, y - r, z), iso(x1, y - r, z), ...end, iso(x1, y + r, z), iso(x0, y + r, z), ...top.slice(1, -1).reverse()], fill, INK_LINE, .4);
  poly(c, [iso(x1, y - r, z), ...end, iso(x1, y + r, z)], shade(fill, .9), INK_LINE, .4);
}
// an armchair facing the sofa (towards -x), so you see its back: legs, frame, seat, arms and back
function drawArmchair(c, x, y) {
  const col = PAL.cobalt, f = k => ({ top: shade(col, k * 1.18), left: shade(col, k), right: shade(col, k * .86) }), lw = .4;
  [[x + 1, y + 1], [x + 15, y + 1], [x + 1, y + 15], [x + 15, y + 15]].forEach(([a, b]) => box(c, a - .7, b - .7, 0, a + .7, b + .7, 2.4, { top: "#5a3a28", left: "#5a3a28", right: "#3e271b" }, .3));
  box(c, x, y, 2.4, x + 12, y + 16, 6.4, f(.9), lw);
  box(c, x, y + 3.2, 6.4, x + 12, y + 12.8, 9.8, f(1.1), lw);                  // seat cushion
  [[y, y + 3.2], [y + 12.8, y + 16]].forEach(([a, b]) => { box(c, x, a, 2.4, x + 12, b, 12.4, f(.97), lw); cylX(c, x, x + 12, (a + b) / 2, 12.4, 1.6, shade(col, 1.12)); });
  box(c, x + 12, y, 2.4, x + 16, y + 16, 19.5, f(1), lw);                       // the back, facing you
  seg(c, iso(x + 16.05, y + 1, 17.5), iso(x + 16.05, y + 15, 17.5), shade(col, 1.15), .45);
}
// the parts of the armchair nearer than its sitter: the near arm and the back
function armchairFront(c, x, y) {
  const col = PAL.cobalt, f = k => ({ top: shade(col, k * 1.18), left: shade(col, k), right: shade(col, k * .86) }), lw = .4;
  box(c, x, y + 12.8, 2.4, x + 12, y + 16, 12.4, f(.97), lw); cylX(c, x, x + 12, y + 14.4, 12.4, 1.6, shade(col, 1.12));
  box(c, x + 12, y, 2.4, x + 16, y + 16, 19.5, f(1), lw);
  seg(c, iso(x + 16.05, y + 1, 17.5), iso(x + 16.05, y + 15, 17.5), shade(col, 1.15), .45);
}
// a slouchy beanbag: a soft lump, taller at the back where it props you up, with a dent where you sit
function beanbag(x, y, col, sat) {
  const [cx, cy] = iso(x, y, 0), rx = 9, ry = 4.4, h = sat ? 6.2 : 8.4;
  shadowAt(x, y, 7.5);
  g.beginPath(); g.moveTo(cx - rx, cy);
  g.bezierCurveTo(cx - rx * 1.08, cy - h * .7, cx - rx * .6, cy - h * 1.05, cx - rx * .05, cy - h);
  g.bezierCurveTo(cx + rx * .45, cy - h * 1.35, cx + rx * 1.05, cy - h * 1.2, cx + rx * 1.02, cy - h * .3);
  g.bezierCurveTo(cx + rx * 1.02, cy + ry * .9, cx + rx * .3, cy + ry * 1.2, cx - rx * .1, cy + ry * 1.05);
  g.bezierCurveTo(cx - rx * .6, cy + ry, cx - rx * .98, cy + ry * .55, cx - rx, cy);
  g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK_LINE; g.lineWidth = HAIR; g.lineJoin = "round"; g.stroke();
  // the dip in the seat, a seam over the top and a soft highlight
  g.beginPath(); g.ellipse(cx - rx * .12, cy - h * .62, rx * .5, ry * .55, -.12, 0, Math.PI * 2); g.fillStyle = shade(col, .86); g.fill();
  g.beginPath(); g.moveTo(cx + rx * .35, cy - h * 1.2); g.bezierCurveTo(cx + rx * .2, cy - h * .4, cx + rx * .3, cy + ry * .2, cx + rx * .15, cy + ry * 1.1);
  g.strokeStyle = shade(col, .75); g.lineWidth = .35; g.stroke();
  g.beginPath(); g.moveTo(cx - rx * .75, cy - h * .35); g.quadraticCurveTo(cx - rx * .6, cy - h * .85, cx - rx * .25, cy - h * .95);
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = .7; g.stroke();
}
// a free desk that is clearly someone's: a jacket left over the chair
function speechBubble([hx, hy], now) {
  const x = hx + 4, y = hy - 9 + Math.sin(now / 160) * .4, w = 11, h = 6.5;
  g.beginPath(); g.roundRect ? g.roundRect(x, y - h, w, h, 3) : g.rect(x, y - h, w, h);
  g.moveTo(x + 2, y); g.lineTo(x + .5, y + 2.4); g.lineTo(x + 4.5, y);
  g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = INK_LINE; g.lineWidth = .45; g.stroke();
  g.fillStyle = INK_LINE;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + 3 + k * 2.5, y - h / 2 + (Math.floor(now / 200) % 3 === k ? -.5 : 0), .55, 0, 7); g.fill(); }
}
// room effects: copier light, coffee steam, the flush swirl, a note from the cooler
function bookshelf(x0, y0, x1, y1, h) {
  box(g, x0, y0, 0, x1, y1, h, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade });
  const cols = [PAL.coral, PAL.yellow, PAL.cobalt, PAL.mintDark, PAL.sky, PAL.coralLight], r = mulberry(5);
  [2, 11].forEach(z => { for (let x = x0 + 2; x < x1 - 3;) { const w = 1.4 + r() * 1.8, hh = 5 + r() * 2.5; poly(g, quadY(y1 + .05, x, x + w, z, z + hh), cols[Math.floor(r() * cols.length)], INK_LINE, .25); x += w + .3 + (r() < .15 ? 3 : 0); } });
  plant(g, x1 - 6, (y0 + y1) / 2, h, .5, "cactus", "white");
}
// a low bookcase along a wall: books stand on top and the end shows its spines
function wallShelf(x0, y0, x1, y1, h) {
  box(g, x0, y0, 0, x1, y1, h, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade });
  const cols = [PAL.coral, PAL.yellow, PAL.cobalt, PAL.mintDark, PAL.sky, PAL.coralLight, "#2c3a66"], r = mulberry(9);
  [1.5].forEach(z => { for (let x = x0 + 1; x < x1 - 1.4;) { const w = 1 + r() * 1.2, hh = 4 + r() * 1.6; poly(g, quadY(y1 + .05, x, x + w, z, z + hh), cols[Math.floor(r() * cols.length)], INK_LINE, .22); x += w + .25; } });
  // on top: runs of books standing up, a lamp and a couple of plants
  for (let y = y0 + 3; y < y1 - 4;) {
    if (r() < .22) { y += 6; continue; }
    const n = 3 + Math.floor(r() * 5);
    for (let k = 0; k < n && y < y1 - 4; k++) { const d = 1 + r() * .8, hh = 4 + r() * 2.5, c = cols[Math.floor(r() * cols.length)]; box(g, x0 + 2, y, h, x1 - 2.5, y + d, h + hh, { top: shade(c, 1.1), left: c, right: shade(c, .85) }, .22); y += d + .15; }
    y += 3;
  }
  plant(g, (x0 + x1) / 2, y0 + 20, h, .45, "succulent", "yellow"); plant(g, (x0 + x1) / 2, y1 - 10, h, .55, "snake", "white");
  seg(g, iso((x0 + x1) / 2, y0 + 6, h), iso((x0 + x1) / 2, y0 + 6, h + 13), INK_LINE, .5);
  box(g, (x0 + x1) / 2 - 2.5, y0 + 3.5, h + 11, (x0 + x1) / 2 + 2.5, y0 + 8.5, h + 15, { top: PAL.yellow, left: PAL.yellow, right: shade(PAL.yellow, .85) }, .3);
}
// the washroom sink: a vanity with doors, a counter, a recessed basin and a tap
function drawSink(c) {
  box(c, 211, 0, 0, 221, 8, 18, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade });
  poly(c, quadY(8.05, 212.5, 219.5, 3, 15), null, INK_LINE, .35); seg(c, iso(216, 8.1, 3), iso(216, 8.1, 15), INK_LINE, .35);
  box(c, 210, 0, 18, 222, 9, 21, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade }); ellipseFloor(c, 216, 4.8, 3.4, 21.05, "#ffffff"); ellipseFloor(c, 216, 4.8, 2.5, 21.06, "#dfe7f2", INK_LINE);
  ellipseFloor(c, 216, 4.8, .45, 21.07, "#9a9a9c", null);
  { const tap = [iso(216, 1, 21), iso(216, 1, 25), iso(216, 1.8, 25.6), iso(216, 3, 25.2), iso(216, 3.2, 24.2)];
    c.beginPath(); tap.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.strokeStyle = INK_LINE; c.lineWidth = 1.5; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); c.strokeStyle = "#d8d8d6"; c.lineWidth = .8; c.stroke(); }
}
// the photocopier: a cabinet with two paper drawers, the glass under a hinged lid, a control panel
// angled at the front, and an output tray with a few printed pages on the side
// the water cooler: a cabinet with a recessed tap nook and drip tray, a collar, and a ridged blue bottle
function drawCooler(c) {
  const lw = .4, x = 96, y = 6;
  box(c, 92.4, 2.4, 0, 99.6, 9.6, 1, { top: "#d8d8d6", left: "#c9c9c6", right: "#bdbdba" }, lw);              // plinth
  box(c, 92, 2, 1, 100, 10, 24, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade }, lw);
  // the nook on the front, with two taps and a drip tray
  poly(c, quadY(10.03, 93.4, 98.6, 9.5, 17.5), "#e9edf2", INK_LINE, lw);
  poly(c, quadY(10.03, 93.4, 98.6, 9.5, 10.6), "#c9ccd1", INK_LINE, .3);
  [[94.7, "#5b6ee1"], [97.3, "#d6545a"]].forEach(([tx, col]) => { box(c, tx - .6, 10, 15.6, tx + .6, 11, 17, { top: col, left: col, right: shade(col, .8) }, .3); seg(c, iso(tx, 10.8, 15.6), iso(tx, 10.8, 14.8), INK_LINE, .45); });
  seg(c, iso(92.6, 10.05, 4), iso(99.4, 10.05, 4), PAL.wallShade, .5);
  // collar, then the bottle sitting neck-down in it
  cylinder(c, x, y, 24, 25.6, 3.4, "#f3f3f1", lw);
  cylinder(c, x, y, 25.6, 27, 1.5, hexA("#7cc7f2", .8), lw);
  const r = 3.4, z0 = 27, z1 = 37, k = r / Math.SQRT2, bot = (z) => [iso(x - k, y + k, z), iso(x + k, y - k, z)];
  // body: sides, a rounded shoulder at the bottom and a domed top
  const shoulder = [], dome = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, u = Math.cos(a) * k, v = Math.sin(a) * 1.4; shoulder.push(iso(x - u, y + u, z0 + 1.4 - v)); dome.push(iso(x + u, y - u, z1 + v * .9)); }
  c.beginPath(); [...shoulder, ...dome].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath();
  c.fillStyle = "#b9e0f2"; c.fill(); c.strokeStyle = INK_LINE; c.lineWidth = lw; c.stroke();
  // water inside up to about two thirds, ridges, and a highlight down one side
  const wl = z0 + 7;
  c.beginPath(); [...shoulder, bot(wl)[1], bot(wl)[0]].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = hexA("#5aaedc", .45); c.fill();
  [30, 33.5].forEach(z => { c.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, u = Math.cos(a) * k, v = Math.sin(a) * 1.4; const q = iso(x - u, y + u, z - v); i ? c.lineTo(...q) : c.moveTo(...q); } c.strokeStyle = hexA("#2c6d96", .55); c.lineWidth = .35; c.stroke(); });
  seg(c, iso(x - k * .55, y + k * .55, z0 + 2), iso(x - k * .55, y + k * .55, z1 - .5), "rgba(255,255,255,.75)", .7);
}
// an espresso machine: a coral body on the counter with a grey top for cups, a brewing recess with
// the group head and portafilter, a drip tray, a steam wand on the side and a pressure gauge
function drawEspresso(c, x, y) {
  const lw = .4, cor = PAL.coral, f = k => ({ top: shade(cor, k * 1.15), left: shade(cor, k), right: shade(cor, k * .84) });
  box(c, x, y, 22, x + 12, y + 9, 23, { top: "#3a3a3c", left: "#2b2b2e", right: "#2b2b2e" }, lw);          // feet / base plate
  box(c, x, y, 23, x + 12, y + 3.5, 35, f(1), lw);                                                        // back column
  box(c, x, y + 3.5, 23, x + 12, y + 9, 25, f(.95), lw);                                                  // drip tray housing
  poly(c, floorRect(x + 2, y + 4.5, x + 10, y + 8.4, 25.05), "#9a9a9c", INK_LINE, .3);                     // drip grate
  for (let k = 0; k < 4; k++) seg(c, iso(x + 3 + k * 2, y + 4.8, 25.1), iso(x + 3 + k * 2, y + 8.1, 25.1), "#6b6b6e", .25);
  box(c, x, y + 3.5, 31, x + 12, y + 8, 35, f(1), lw);                                                    // the head, over the recess
  poly(c, floorRect(x + .5, y + .5, x + 11.5, y + 3, 35.05), "#d8d8d6", INK_LINE, .3);                     // cup warmer on top
  cylinder(c, x + 6, y + 6, 29.2, 31, 1.6, "#c9c9c6", .35);                                                // group head
  box(c, x + 5, y + 5.4, 28.4, x + 7, y + 6.6, 29.2, { top: "#2b2b2e", left: "#2b2b2e", right: "#2b2b2e" }, .3);
  seg(c, iso(x + 6, y + 6.6, 28.8), iso(x + 6, y + 12, 28.4), "#2b2b2e", 1.3);                              // portafilter handle, pointing out at you
  poly(c, quadY(y + 8.05, x + 8.5, x + 11, 32, 34), "#ffffff", INK_LINE, .3);                               // gauge
  seg(c, iso(x + 9.75, y + 8.1, 33), iso(x + 10.4, y + 8.1, 33.6), "#d6545a", .35);
  seg(c, iso(x + 12, y + 7.5, 32), iso(x + 13.2, y + 8, 26.6), "#9a9a9c", .7);                              // steam wand
  ellipseFloor(c, x + 2.6, y + 1.8, .9, 35.1, "#ffffff"); ellipseFloor(c, x + 5, y + 1.8, .9, 35.1, "#ffffff");
  cylinder(c, x + 6, y + 6.4, 25.05, 26.9, 1.1, "#ffffff", .35);                                          // a cup under the spout
  ellipseFloor(c, x + 6, y + 6.4, .8, 26.85, "#7a4a2a", null);
}
// the pantry shelf: a cereal box, a jar of nuts, a tin, a jar of makhana and a box of bars
function drawSnack(c, x, z, col, i) {
  const lw = .35, cx = x + 2.5, cy = 2.8;
  if (i === 0 || i === 4) {
    // a carton: coloured box, a white label panel on the front and a little window
    const h = i === 0 ? 7 : 4.6;
    box(c, x + .5, 1.3, z, x + 4.5, 4.3, z + h, { top: shade(col, 1.1), left: col, right: shade(col, .84) }, lw);
    poly(c, quadY(4.32, x + 1, x + 4, z + h * .35, z + h * .8), "#ffffff", INK_LINE, .25);
    poly(c, quadY(4.33, x + 1.6, x + 3.4, z + h * .45, z + h * .65), i === 0 ? PAL.yellow : "#7a4a2a", null);
  } else if (i === 1 || i === 3) {
    // a glass jar with a coloured lid and snacks inside
    const fill = i === 1 ? "#c98d5e" : "#f6efe0";
    cylinder(c, cx, cy, z, z + 4.6, 1.8, "rgba(214,235,247,.75)", lw);
    cylinder(c, cx, cy, z, z + 3.4, 1.55, fill, .2);
    const dots = mulberry(i * 7);
    for (let k = 0; k < 9; k++) { const q = iso(cx + (dots() - .5) * 2.4, cy + 1.3, z + .5 + dots() * 2.6); c.fillStyle = shade(fill, .8); c.beginPath(); c.arc(q[0], q[1], .28, 0, 7); c.fill(); }
    cylinder(c, cx, cy, z + 4.6, z + 5.6, 1.9, col, lw);
  } else {
    // a tin with a paper band round its middle
    cylinder(c, cx, cy, z, z + 5, 1.9, "#d8d8d6", lw);
    const k = 1.9 / Math.SQRT2;
    poly(c, [iso(cx - k, cy + k, z + 1.3), iso(cx + k, cy - k, z + 1.3), iso(cx + k, cy - k, z + 3.7), iso(cx - k, cy + k, z + 3.7)], col, INK_LINE, .25);
    ellipseFloor(c, cx, cy, 1.9, z + 5, "#e8e8e6");
  }
}
function drawCopier(c) {
  const lw = .4, grey = "#e4e4e2";
  [[71, 2], [87, 2], [71, 13], [87, 13]].forEach(([x, y]) => box(c, x - .6, y - .6, 0, x + .6, y + .6, 1.2, { top: "#3a3a3c", left: "#3a3a3c", right: "#2b2b2e" }, .3));   // castors
  box(c, 70, 1, 1.2, 88, 14, 17, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade }, lw);
  [[3, 8], [9.5, 14.5]].forEach(([z0, z1]) => { poly(c, quadY(14.03, 71.5, 86.5, z0, z1), null, INK_LINE, .35); box(c, 76, 14, (z0 + z1) / 2 + .3, 82, 14.6, (z0 + z1) / 2 + 1, { top: grey, left: grey, right: "#c9c9c6" }, .3); });
  box(c, 70, 1, 17, 88, 14, 18.4, { top: "#ffffff", left: grey, right: "#d8d8d6" }, lw);                 // the glass, under the lid
  poly(c, floorRect(71.2, 2.2, 86.8, 10.8, 18.45), PAL.sky, INK_LINE, .35);
  box(c, 70, 1, 18.4, 88, 11, 19.6, { top: "#f3f3f1", left: grey, right: "#d8d8d6" }, lw);               // the lid
  // the control panel, tilted toward whoever stands at the front
  poly(c, [iso(78, 11, 18.4), iso(88, 11, 18.4), iso(88, 14, 17.4), iso(78, 14, 17.4)], "#3a3a3c", INK_LINE, lw);
  poly(c, [iso(79, 11.6, 18.3), iso(83.5, 11.6, 18.3), iso(83.5, 13.3, 17.7), iso(79, 13.3, 17.7)], PAL.sky, null);
  [[85, PAL.coral], [86.8, "#2f7f57"]].forEach(([x, col]) => ellipseFloor(c, x, 12.5, .55, 18, col, null));
  // output tray on the side, with a few warm pages
  poly(c, [iso(88, 3.5, 11), iso(93, 3.5, 12.4), iso(93, 11.5, 12.4), iso(88, 11.5, 11)], grey, INK_LINE, lw);
  [0, .35, .7].forEach(dz => poly(c, [iso(88.4, 4.4, 11.3 + dz), iso(92.2, 4.4, 12.4 + dz), iso(92.2, 10.6, 12.4 + dz), iso(88.4, 10.6, 11.3 + dz)], "#ffffff", INK_LINE, .3));
}
