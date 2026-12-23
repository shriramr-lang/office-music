/* ---------- Drawing the office: floors, walls, glass rooms, desks and the festive bits ---------- */
const CARPET = "#e7e4de", CARPET_DARK = "#d9d6cf", MARBLE = "#f5eee2", GLASS_TINT = "rgba(206,228,240,.22)", FRAME = "#2b2b2e";
// text painted flat on a wall: along +x on a north wall, along -y on a west wall (so it reads left to right)
function textOnY(y, x0, z, fn) { const [ex, ey] = iso(x0, y, z); g.save(); g.transform(K, K / 2, 0, K, ex, ey); fn(); g.restore(); }
function textOnX(x, y0, z, fn) { const [ex, ey] = iso(x, y0, z); g.save(); g.transform(K, -K / 2, 0, K, ex, ey); fn(); g.restore(); }
const at = (dx, dy, fn) => { g.save(); g.translate((dx - dy) * K, (dx + dy) * K / 2); fn(); g.restore(); };   // draw something made for another spot, moved

// the floor: carpet, each team's area tinted in its colour with its name on the floor, marble at
// reception and in the pantries
function drawFloors(view) {
  for (const f of FLOORS) poly(g, f.map(([x, y]) => iso(x, y)), CARPET, INK_LINE, .5);
  for (const z of ZONES) for (const [x0, y0, x1, y1] of z.rects) { poly(g, floorRect(x0, y0, x1, y1), hexA(z.col, .1), null); dashRect(x0, y0, x1, y1, hexA(z.col, .55)); }
  for (const [x0, y0, x1, y1] of [RECEPTION, PANTRY, NPANTRY, NRECEPTION]) {
    poly(g, floorRect(x0, y0, x1, y1), MARBLE, INK_LINE, .35);
    for (let x = x0 + 16; x < x1; x += 16) seg(g, iso(x, y0), iso(x, y1), "rgba(200,180,150,.45)", .25);
    for (let y = y0 + 16; y < y1; y += 16) seg(g, iso(x0, y), iso(x1, y), "rgba(200,180,150,.45)", .25);
  }
  // room floors a touch cooler than the passage
  for (const r of ROOMS) poly(g, floorRect(r.x0, r.y0, r.x1, r.y1), r.kind === "solid" ? "#d6d3cd" : "#e3e6e8", null);
  // names on the floor: each team's area, big; each room, small
  for (const z of ZONES) if (!z.small && z.labelAt) { const [x0, , x1] = z.labelRect || z.rects[0]; floorText(z.name, ...z.labelAt, Math.min(9, (x1 - x0 - 6) / (z.name.length * .62)), z.col); }
  for (const r of ROOMS) if (r.x1 - r.x0 > 38) floorText(r.name, (r.x0 + r.x1) / 2, r.y1 - 6, 3.4, "#6b6b6e");
  floorText("Reception", (RECEPTION[0] + RECEPTION[2]) / 2 + 14, RECEPTION[3] - 10, 6, "#b07a4a");
  floorText("Pantry", (PANTRY[0] + PANTRY[2]) / 2, PANTRY[3] - 6, 6, "#b07a4a");
}
function dashRect(x0, y0, x1, y1, col) { g.save(); g.setLineDash([2, 1.6]); poly(g, floorRect(x0, y0, x1, y1), null, col, .5); g.restore(); }
// text lying on the floor, running along x
function floorText(s, x, y, size, col) {
  const [ex, ey] = iso(x, y, .1); g.save(); g.transform(K, K / 2, -K, K / 2, ex, ey);
  g.fillStyle = col; g.font = `400 ${size}px Passenger Sans, Figtree, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.globalAlpha = .85; g.fillText(s.toUpperCase(), 0, 0); g.restore();
}
/* Outer walls stand on the back edges only (the far side and the left), so you can see in.
   Windows run along them with snow coming down outside. */
const WALLS = [];
function wallsFromFloor(pts) {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if (a[1] === b[1] && b[0] > a[0]) WALLS.push({ axis: "y", at: a[1], from: a[0], to: b[0] });   // a north edge, the floor below it
    if (a[0] === b[0] && b[1] < a[1]) WALLS.push({ axis: "x", at: a[0], from: b[1], to: a[1] });   // a west edge, the floor to its right
  }
}
FLOORS.forEach(wallsFromFloor);
const WIN_H = [16, 46];
function drawWalls(now) {
  for (const w of WALLS) {
    if (w.skip) continue;
    const H = WH;
    if (w.axis === "y") {
      box(g, w.from, w.at - 3, 0, w.to, w.at, H, { top: "#ffffff", left: PAL.wallShade, right: "#ffffff" }, .45);
      // only the far side of the building has windows; the other walls back onto the lifts, stairs and next door
      if (w.at < 1) for (let x = w.from + 10; x + 30 < w.to; x += 44) windowY(w.at, x, x + 30, now);
      lightsY(w.at, w.from, w.to, now);
    } else {
      box(g, w.at - 3, w.from, 0, w.at, w.to, H, { top: "#ffffff", left: "#ffffff", right: PAL.wallShade }, .45);
      lightsX(w.at, w.from, w.to, now);
    }
  }
}
// a window: sky, the city through it, and snow drifting down
function windowY(y, x0, x1, now) {
  const [z0, z1] = WIN_H, pts = quadY(y + .05, x0, x1, z0, z1);
  poly(g, pts, "#cfe3f1", FRAME, .5);
  g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
  for (let k = 0; k < 4; k++) { const bx = x0 + 3 + k * 7, h = 8 + ((k * 37 + x0) % 9); poly(g, quadY(y + .06, bx, bx + 5.5, z0, z0 + h), "#b4c9db", null); }
  snowIn(x0, x1, z0, z1, now, (u, z) => iso(u, y + .07, z));
  g.restore();
  seg(g, iso((x0 + x1) / 2, y + .08, z0), iso((x0 + x1) / 2, y + .08, z1), FRAME, .4);
}
function windowX(x, y0, y1, now) {
  const [z0, z1] = WIN_H, pts = quadX(x + .05, y0, y1, z0, z1);
  poly(g, pts, "#cfe3f1", FRAME, .5);
  g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
  for (let k = 0; k < 4; k++) { const by = y0 + 3 + k * 7, h = 8 + ((k * 29 + y0) % 9); poly(g, quadX(x + .06, by, by + 5.5, z0, z0 + h), "#b4c9db", null); }
  snowIn(y0, y1, z0, z1, now, (u, z) => iso(x + .07, u, z));
  g.restore();
  seg(g, iso(x + .08, (y0 + y1) / 2, z0), iso(x + .08, (y0 + y1) / 2, z1), FRAME, .4);
}
function snowIn(u0, u1, z0, z1, now, P) {
  if (reduceMotion) now = 0;
  g.fillStyle = "#ffffff";
  for (let k = 0; k < 16; k++) {
    const s = (k * 9301 + u0 * 49297) % 233280 / 233280, sp = 2.5 + s * 3, u = u0 + ((s * 97 + k * 3.7) % 1) * (u1 - u0) + Math.sin(now / 900 + k) * 1.2;
    const z = z1 - (((now / 1000) * sp + s * (z1 - z0)) % (z1 - z0));
    const [px, py] = P(u, z); g.beginPath(); g.arc(px, py, .55, 0, 7); g.fill();
  }
}
// fairy lights strung along the top of the walls, twinkling
const BULBS = ["#ee6f6a", "#ffd95c", "#7cc7f2", "#7bd389", "#f6a6c9"];
function lightsY(y, x0, x1, now) {
  const z = WH - 5, sag = 2.2;
  let prev = null;
  for (let x = x0 + 4; x <= x1 - 4; x += 4) {
    const k = ((x - x0) / 12) % 1, pz = z - Math.sin(k * Math.PI) * sag, p = iso(x, y + .2, pz);
    if (prev) seg(g, prev, p, "#3a5a3a", .35); prev = p;
    const i = Math.round(x / 4), on = reduceMotion || (Math.floor(now / 600) + i) % 3 !== 0;
    g.beginPath(); g.arc(p[0], p[1] + .8, .85, 0, 7); g.fillStyle = on ? BULBS[i % 5] : shade(BULBS[i % 5], .6); g.fill();
  }
}
function lightsX(x, y0, y1, now) {
  const z = WH - 5, sag = 2.2;
  let prev = null;
  for (let y = y0 + 4; y <= y1 - 4; y += 4) {
    const k = ((y - y0) / 12) % 1, pz = z - Math.sin(k * Math.PI) * sag, p = iso(x + .2, y, pz);
    if (prev) seg(g, prev, p, "#3a5a3a", .35); prev = p;
    const i = Math.round(y / 4), on = reduceMotion || (Math.floor(now / 600) + i) % 3 !== 0;
    g.beginPath(); g.arc(p[0], p[1] + .8, .85, 0, 7); g.fillStyle = on ? BULBS[i % 5] : shade(BULBS[i % 5], .6); g.fill();
  }
}

/* ---------- Things drawn in depth order ----------
   Each item has a depth (x + y of its front), a screen box for skipping what's off screen, and draw(). */
const ITEMS = [];
function addItem(depth, wx0, wy0, wx1, wy1, h, draw, anim = false) {
  const pts = [iso(wx0, wy0, 0), iso(wx1, wy0, 0), iso(wx1, wy1, 0), iso(wx0, wy1, 0), iso(wx0, wy0, h), iso(wx1, wy1, h), iso(wx1, wy0, h), iso(wx0, wy1, h)];
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  ITEMS.push({ depth, w: [Math.min(wx0, wx1), Math.min(wy0, wy1), Math.max(wx0, wx1), Math.max(wy0, wy1)], box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], draw, anim });
}

// glass rooms: black-framed glass with a frosted band of little shapes, a name sign by the door
const GH_ROOM = 34;
function glassRun(axis, at, from, to, door) {
  // split into short pieces so people inside and out sort against each piece
  const parts = [];
  let a = from;
  const cuts = door ? [[door[0], door[1]]] : [];
  while (a < to) { const b = Math.min(to, a + 10); parts.push([a, b]); a = b; }
  return parts.map(([a, b], k) => {
    const segs = []; let s = a;
    for (const [d0, d1] of cuts) { if (d1 <= s || d0 >= b) continue; if (d0 > s) segs.push([s, d0]); s = Math.max(s, d1); }
    if (s < b) segs.push([s, b]);
    return { a, b, segs, post: k === 0 || (k % 4 === 0 && parts.length - k > 2), last: k === parts.length - 1 };
  });
}
function paneY(y, x0, x1, h, frosted) {
  poly(g, quadY(y, x0, x1, 0, h), GLASS_TINT, null);
  if (frosted) { poly(g, quadY(y, x0, x1, 9, 15), "rgba(255,255,255,.55)", null); for (let x = x0 + 1.2; x < x1 - .6; x += 2.4) { const p = iso(x, y, 12 + ((x * 7) % 3 - 1)); g.fillStyle = "rgba(120,130,140,.35)"; g.fillRect(p[0] - .35, p[1] - .35, .7, .7); } }
  seg(g, iso(x0, y, h), iso(x1, y, h), FRAME, .7); seg(g, iso(x0, y, 0), iso(x1, y, 0), FRAME, .7);
}
function paneX(x, y0, y1, h, frosted) {
  poly(g, quadX(x, y0, y1, 0, h), GLASS_TINT, null);
  if (frosted) { poly(g, quadX(x, y0, y1, 9, 15), "rgba(255,255,255,.55)", null); for (let y = y0 + 1.2; y < y1 - .6; y += 2.4) { const p = iso(x, y, 12 + ((y * 7) % 3 - 1)); g.fillStyle = "rgba(120,130,140,.35)"; g.fillRect(p[0] - .35, p[1] - .35, .7, .7); } }
  seg(g, iso(x, y0, h), iso(x, y1, h), FRAME, .7); seg(g, iso(x, y0, 0), iso(x, y1, 0), FRAME, .7);
}
// meeting-room partitions: a white wall with a thin dark top edge
function wallY(y, x0, x1, h) { box(g, x0, y - .7, 0, x1, y + .7, h, { top: "#3a3a3c", left: "#f6f4f0", right: "#ffffff" }, .4); }
function wallX(x, y0, y1, h) { box(g, x - .7, y0, 0, x + .7, y1, h, { top: "#3a3a3c", left: "#ffffff", right: "#ece9e3" }, .4); }
// the glass meets at concrete posts, as in the office
const CONCRETE = { top: "#d9d6d0", left: "#c4c0b8", right: "#b3afa7" };
const post = (x, y, h) => box(g, x - 1.6, y - 1.6, 0, x + 1.6, y + 1.6, h + .5, CONCRETE, .4);
// a full-height column from the layout
function pillar(x, y) { box(g, x - 4.5, y - 4.5, 0, x + 4.5, y + 4.5, WH, CONCRETE, .45); seg(g, iso(x + 4.5, y + 4.5, 2), iso(x + 4.5, y + 4.5, WH - 2), "rgba(255,255,255,.35)", .5); }
function addRoom(r) {
  if (r.kind === "solid") {
    // a closed room: plain walls, its name on the front
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    addItem(cx + cy, r.x0, r.y0, r.x1, r.y1, GH_ROOM, () => {
      box(g, r.x0, r.y0, 0, r.x1, r.y1, GH_ROOM, { top: "#e9e6e0", left: "#f3f1ec", right: "#dedad3" }, .45);
      [[r.x0, r.y1], [r.x1, r.y1], [r.x1, r.y0]].forEach(([x, y]) => post(x, y, GH_ROOM));
      textOnY(r.y1 + .1, r.x0 + 3, 20, () => { g.fillStyle = "#6b6b6e"; g.font = "400 3.2px Passenger Sans, Figtree, sans-serif"; g.fillText(r.name.toUpperCase(), 0, 0); });
    });
    return;
  }
  const d = doorOf(r), h = GH_ROOM;
  const doorY = d.side === "N" || d.side === "S" ? [d.x0, d.x1] : null, doorX = d.side === "W" || d.side === "E" ? [d.y0, d.y1] : null;
  // plain white partitions: full height at the back (north and west), cut down low at the front so you
  // can see in, with a concrete post at each back corner and the door as a gap
  const HB = 28, HF = 7;
  for (const p of glassRun("y", r.y0, r.x0, r.x1, d.side === "N" ? doorY : null)) addItem(p.a + r.y0 - .5, p.a, r.y0, p.b, r.y0, HB, () => p.segs.forEach(([a, b]) => wallY(r.y0, a, b, HB)));
  for (const p of glassRun("x", r.x0, r.y0, r.y1, d.side === "W" ? doorX : null)) addItem(r.x0 + p.a - .5, r.x0, p.a, r.x0, p.b, HB, () => p.segs.forEach(([a, b]) => wallX(r.x0, a, b, HB)));
  for (const p of glassRun("y", r.y1, r.x0, r.x1, d.side === "S" ? doorY : null)) addItem(p.b + r.y1 + .5, p.a, r.y1, p.b, r.y1, HF, () => p.segs.forEach(([a, b]) => wallY(r.y1, a, b, HF)));
  for (const p of glassRun("x", r.x1, r.y0, r.y1, d.side === "E" ? doorX : null)) addItem(r.x1 + p.b + .5, r.x1, p.a, r.x1, p.b, HF, () => p.segs.forEach(([a, b]) => wallX(r.x1, a, b, HF)));
  addItem(r.x0 + r.y0, r.x0, r.y0, r.x0, r.y0, HB, () => post(r.x0, r.y0, HB));
  addItem(r.x1 + r.y0 - .4, r.x1, r.y0, r.x1, r.y0, HB, () => post(r.x1, r.y0, HB));
  addItem(r.x0 + r.y1 - .4, r.x0, r.y1, r.x0, r.y1, HB, () => post(r.x0, r.y1, HB));
  // a table and chairs inside, sized to the room
  const w = r.x1 - r.x0, dd = r.y1 - r.y0, cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  if (r.kind === "odc") {
    r.tables = []; r.chairs = [];
    for (const top of [true, false]) {
      const y0 = top ? r.y0 + 3 : r.y1 - 13, y1 = y0 + 10, x0 = r.x0 + 14, x1 = r.x1 - 6;
      const t = { box: [x0, y0, x1, y1], top: "#ffffff" }; r.tables.push(t);
      for (const k of [.3, .7]) r.chairs.push([x0 + (x1 - x0) * k + (top ? 0 : 8), top ? y1 + 6 : y0 - 6, top ? "N" : "S", "#3a3a3c"]);
    }
    r.table = r.tables[0];
  } else if (r.kind === "booth" || Math.min(w, dd) < 34) {
    // a booth: a small round table and one chair
    r.table = { box: [cx - 4, cy - 4, cx + 4, cy + 4], round: true, top: "#ffffff" };
    addItem(cx + cy, cx - 5, cy - 5, cx + 5, cy + 5, 16, () => { ellipseFloor(g, cx, cy, 2.5, 0, null); seg(g, iso(cx, cy, 0), iso(cx, cy, 15), INK_LINE, .7); ellipseFloor(g, cx, cy, 4.5, 15, "#ffffff"); });
    const [x, y] = w >= dd ? [cx - 8, cy] : [cx, cy - 8];
    r.chairs = [[x, y, w >= dd ? "x" : "y", PAL.coral]];
    addItem(x + y, x - 4, y - 4, x + 4, y + 4, 14, () => chairSimple(g, x, y, PAL.coral, w >= dd ? "x" : "y"));
  } else {
    // a table sized to the room's seats (2P, 4P ... 18P), with a chair or two a side rather than a crowd
    const cap = +(r.seats.match(/(\d+)P/) || [0, 0])[1] || 4, chairs = r.kind === "cabin" ? 2 : cap >= 18 ? 8 : Math.max(2, Math.round(cap / 2)), perSide = Math.ceil(chairs / 2);
    const along = w >= dd, len = perSide * 13 + 6, dep = 12;
    const tw = Math.min(w - 16, along ? len : dep), td = Math.min(dd - 16, along ? dep : len), x0 = cx - tw / 2, y0 = cy - td / 2;
    r.table = { box: [x0, y0, x0 + tw, y0 + td] };
    const top = r.kind === "cabin" ? "#c98a5a" : r.seats.startsWith("18P") ? "#a8724f" : "#ffffff";
    r.table.top = top; r.chairs = [];
    addItem(cx + cy, x0, y0, x0 + tw, y0 + td, 16, () => {
      [[x0 + 2, y0 + 2], [x0 + tw - 2, y0 + 2], [x0 + 2, y0 + td - 2], [x0 + tw - 2, y0 + td - 2]].forEach(([x, y]) => seg(g, iso(x, y, 0), iso(x, y, 14.5), INK_LINE, .6));
      box(g, x0, y0, 14.5, x0 + tw, y0 + td, 16, { top, left: PAL.wallShade, right: PAL.wallShade });
      if (r.kind === "cabin") lbox(g, (u, v, z = 0) => [cx + u, y0 + 2 + v, z], -5, 0, 16, 5, 1, 23, { top: "#2b2b2e", left: "#1d1d20", right: "#242428" });
      else if (r.n % 2) plant(g, cx, cy, 16, .4, "succulent", "white");
    });
    const span = along ? tw : td, gap = span / perSide;
    for (let k = 0; k < perSide; k++) {
      const u = (along ? x0 : y0) + gap * (k + .5);
      const pts = along ? [[u, y0 - 5, "y"], [u, y0 + td + 5, "y"]] : [[x0 - 5, u, "x"], [x0 + tw + 5, u, "x"]];
      // a cabin has its own chair behind the desk and one for a visitor
      // an odd count leaves the last place on the far side empty
      if (r.kind !== "cabin" && chairs % 2 && k === perSide - 1) pts.pop();
      (r.kind === "cabin" ? pts.slice(0, 2) : pts).forEach(([x, y, f]) => r.chairs.push([x, y, f, r.kind === "cabin" ? "#3a3a3c" : r.n % 2 ? "#3a3a3c" : PAL.coral]));
      (r.kind === "cabin" ? pts.slice(0, 2) : pts).forEach(([x, y, f]) => addItem(x + y, x - 4, y - 4, x + 4, y + 4, 14, () => chairSimple(g, x, y, r.kind === "cabin" ? "#3a3a3c" : r.n % 2 ? "#3a3a3c" : PAL.coral, f)));
    }
  }
}
function roomLabel(r, p) {
  g.save(); g.fillStyle = "#ee6f6a"; g.font = "400 2.4px Passenger Sans, Figtree, sans-serif"; g.textAlign = "center";
  g.fillText(r.name, p[0], p[1] + .8); g.restore();
}

// a desk: legs, a white top, a divider between the pair, a big monitor and a black mesh chair
const DIVIDER = ["#ece6c9", "#d9dcd6", "#e8e2cf"];
function drawDesk(d, person, now) {
  const L = d.L, hw = d.w / 2, r = mulberry(d.seed);
  const chair = () => {
    const [cx, cy] = L(0, -15);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + .3; seg(g, iso(cx, cy, 2), iso(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, .5), INK_LINE, .5); }
    seg(g, iso(cx, cy, 2), iso(cx, cy, 9), INK_LINE, .8);
    lbox(g, L, -4, -19, 9, 4, -11, 10.6, { top: "#3a3a3c", left: "#2b2b2e", right: "#2b2b2e" });
  };
  const backrest = () => lbox(g, L, -4, -20.5, 10, 4, -19.5, person ? 19 : 22, { top: "#3a3a3c", left: "#2f2f33", right: "#26262a" });
  const top = () => {
    [[-hw + 1, -6], [hw - 1, -6], [-hw + 1, 6], [hw - 1, 6]].forEach(([u, v]) => { const [x, y] = L(u, v); seg(g, iso(x, y, 0), iso(x, y, 14), INK_LINE, .55); });
    lbox(g, L, -hw, -7, 14, hw, 7, 15.4, { top: "#ffffff", left: PAL.wallShade, right: PAL.wallShade });
    if (d.back) lbox(g, L, -hw, 6.4, 15.4, hw, 7.6, 25, { top: "#ffffff", left: DIVIDER[d.bar % 3], right: shade(DIVIDER[d.bar % 3], .92) }, .35);
    // the monitor on its stand, facing the chair
    const mw = 6.5;
    lbox(g, L, -1, 3, 15.4, 1, 4, 18.5, { top: "#3a3a3c", left: "#2b2b2e", right: "#2b2b2e" }, .3);
    lbox(g, L, -mw, 2.4, 18, mw, 3.2, 27, { top: "#2b2b2e", left: "#1d1d20", right: "#242428" }, .35);
    const glow = person ? "#3d5a8a" : "#2f3b55";
    poly(g, [iso(...L(-mw + .6, 2.3, 18.6)), iso(...L(mw - .6, 2.3, 18.6)), iso(...L(mw - .6, 2.3, 26.4)), iso(...L(-mw + .6, 2.3, 26.4))], glow, null);
    // a few things people keep on their desks: a money plant, a bottle, sticky notes
    const pick3 = Math.floor(r() * 5);
    if (pick3 === 0) { const [x, y] = L(hw - 5, 4); plant(g, x, y, 15.4, .35, "pothos", "white"); }
    else if (pick3 === 1) { const [x, y] = L(hw - 4, 3.5); cylinder(g, x, y, 15.4, 22, 1.1, "#3a3a3c", .3); }
    else if (pick3 === 2) { const [x, y] = L(-hw + 4, 3); mug(x, y, 15.4, PAL.coral); }
    if (d.back && r() < .5) { const u = -hw + 3 + r() * (hw * 2 - 8); poly(g, [iso(...L(u, 6.3, 21)), iso(...L(u + 2.4, 6.3, 21)), iso(...L(u + 2.4, 6.3, 23.4)), iso(...L(u, 6.3, 23.4))], [PAL.yellow, "#f6a6c9", "#a6d8f6"][Math.floor(r() * 3)], null); }
    if (!person) { const [x, y] = L(-2, -2); poly(g, floorRect(x - 2, y - 1.5, x + 2, y + 1.5, 15.45), "#eeeeec", INK_LINE, .3); }
  };
  if (!person) { const behind = d.f === "S" || d.f === "E"; if (behind) { backrest(); chair(); top(); } else { top(); chair(); backrest(); } return; }
  const F = person.F, anchor = iso(person.seat.x, person.seat.y, 0);
  const lower = () => crayon(anchor, c => drawLower(c, F)), upper = () => { crayon(anchor, c => drawUpper(c, F)); drawHeld(F); };
  shadowAt(...L(0, -15), 6);
  if (d.f === "S" || d.f === "E") { backrest(); chair(); lower(); top(); upper(); }
  else { top(); lower(); chair(); upper(); backrest(); }
}

/* Furniture and decorations at fixed spots: each has a footprint (to walk round) and a draw. */
const FURNITURE = [];
let FK = {};   // what the next piece of furniture is, for the 3D office
function furn(x0, y0, x1, y1, h, draw, opts = {}) {
  const f = { x0, y0, x1, y1, h, draw, block: opts.walkable ? null : [x0, y0, x1, y1], ...FK, ...opts };
  FURNITURE.push(f);
  addItem(opts.depth != null ? opts.depth : x1 + y1 - 4, x0, y0, x1, y1, h, draw);
  return f;
}
// reception: the curved desk with its garland, the red Plum sign on the wall, the tree, presents
const [RX0, RY0, RX1, RY1] = RECEPTION;
function buildReception() {
  const dx0 = RX0 + 34, dy0 = RY0 + 18;
  FK = { kind: "recdesk" };
  furn(dx0, dy0, dx0 + 14, dy0 + 34, 20, () => {
    box(g, dx0, dy0, 0, dx0 + 14, dy0 + 34, 18, { top: "#ffffff", left: "#e9e5dd", right: "#8a5a3c" });
    poly(g, quadX(dx0 + 14.05, dy0 + 3, dy0 + 31, 2, 16), "#6e4429", INK_LINE, .35);
    box(g, dx0 - 1, dy0 - 1, 18, dx0 + 15, dy0 + 35, 19.5, { top: "#f3efe8", left: "#e9e5dd", right: "#e0dbd2" });
    // garland and a bell along the front
    for (let y = dy0 + 1; y < dy0 + 34; y += 1.6) { const p = iso(dx0 + 14.2, y, 17.4 - Math.sin((y - dy0) / 34 * Math.PI * 3) * .8); g.beginPath(); g.arc(p[0], p[1], .9, 0, 7); g.fillStyle = (y | 0) % 3 ? "#2f7f57" : "#3f9a68"; g.fill(); }
    const b = iso(dx0 + 14.3, dy0 + 17, 10); g.fillStyle = "#e2a23b"; g.beginPath(); g.arc(b[0], b[1], 1.6, 0, 7); g.fill(); g.fillStyle = "#d63a3a"; g.fillRect(b[0] - 1.6, b[1] - 3, 3.2, 1);
    // a monitor and the sanitiser on top
    lbox(g, (u, v, z = 0) => [dx0 + 7 + v, dy0 + 10 + u, z], -4, -1, 19.5, 4, 0, 26, { top: "#2b2b2e", left: "#1d1d20", right: "#242428" });
    cylinder(g, dx0 + 10, dy0 + 28, 19.5, 23, .9, "#f4f1d6", .3);
  });
  // the Plum sign on the back wall, and the wreath above the corridor
  addItem(RX0 + RY0 - 30, RX0, RY0, RX0, RY1, WH, () => {
    const y0 = RY0 + 30, y1 = RY0 + 70;
    poly(g, quadX(RX0 + .1, y0, y1, 6, 44), "#f3ead9", INK_LINE, .35);
    textOnX(RX0 + .2, y1 - 5, 30, () => { g.fillStyle = "#e4252b"; g.font = "700 13px Figtree, sans-serif"; g.fillText("plum", 0, 0); });
  });
  christmasTree(RX0 + 14, RY0 + 14, 1.25);
  FK = { kind: "present" };
  // presents round the tree
  [[RX0 + 36, RY0 + 8, "#e2a23b", 4], [RX0 + 8, RY0 + 36, "#ee6f6a", 3.4], [RX0 + 32, RY0 + 30, "#5b6ee1", 3]].forEach(([x, y, col, s]) => { FK = { kind: "present", col }; furn(x - s, y - s, x + s, y + s, s * 1.6, () => present(x, y, s, col)); });
  FK = { kind: "cabinet" };
  furn(RX0 + 3, RY1 - 30, RX0 + 12, RY1 - 6, 10, () => { box(g, RX0 + 3, RY1 - 30, 0, RX0 + 12, RY1 - 6, 8, { top: "#c98a5a", left: "#b67a4c", right: "#a56b40" }); poly(g, floorRect(RX0 + 5, RY1 - 26, RX0 + 10, RY1 - 18, 8.05), "#f3e6c8", INK_LINE, .3); });
}
function present(x, y, s, col) {
  box(g, x - s, y - s, 0, x + s, y + s, s * 1.4, { top: shade(col, 1.12), left: col, right: shade(col, .85) }, .4);
  seg(g, iso(x, y - s, s * 1.4 + .02), iso(x, y + s, s * 1.4 + .02), "#ffffff", .8);
  seg(g, iso(x - s, y, s * 1.4 + .02), iso(x + s, y, s * 1.4 + .02), "#ffffff", .8);
  const t = iso(x, y, s * 1.4); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(t[0] - 1, t[1] - .6, 1.1, .6, -.4, 0, 7); g.ellipse(t[0] + 1, t[1] - .6, 1.1, .6, .4, 0, 7); g.fill();
}
// a Christmas tree: tiers of green, baubles, a little garland and a gold star
function christmasTree(x, y, s) {
  FK = { kind: "tree", s };
  furn(x - 8 * s, y - 8 * s, x + 8 * s, y + 8 * s, 52 * s, now => {
    box(g, x - 2.5 * s, y - 2.5 * s, 0, x + 2.5 * s, y + 2.5 * s, 4 * s, { top: "#c0392b", left: "#a83226", right: "#8f2a20" });
    const base = iso(x, y, 4 * s), tiers = [[0, 11, 16], [11, 9, 14], [20, 7, 12], [29, 5, 10], [37, 3, 8]];
    for (const [z0, r, hh] of tiers) {
      const b = iso(x, y, (4 + z0) * s), top = iso(x, y, (4 + z0 + hh) * s);
      g.beginPath(); g.moveTo(b[0] - r * s * 1.25, b[1]); g.quadraticCurveTo(b[0], b[1] + r * s * .45, b[0] + r * s * 1.25, b[1]); g.lineTo(top[0], top[1]); g.closePath();
      g.fillStyle = "#2f7f57"; g.fill(); g.strokeStyle = INK_LINE; g.lineWidth = .35; g.stroke();
      g.beginPath(); g.moveTo(b[0], b[1] + r * s * .2); g.lineTo(top[0], top[1]); g.lineTo(b[0] + r * s * 1.25, b[1]); g.fillStyle = "#3f9a68"; g.fill();
    }
    const rr = mulberry(31), t = (typeof now === "number" ? now : performance.now()) / 1000;
    for (let k = 0; k < 18; k++) {
      const z = 6 + rr() * 36, maxr = 11 * (1 - (z - 4) / 46) * 1.2, a = rr() * 2 - 1, p = iso(x, y, z * s);
      const px = p[0] + a * maxr * s, py = p[1] + (1 - Math.abs(a)) * 1.6 * s;
      g.beginPath(); g.arc(px, py, 1.15 * s, 0, 7); g.fillStyle = ["#d63a3a", "#e2a23b", "#ffffff", "#5b6ee1"][k % 4]; g.fill();
      if (k % 3 === 0 && !reduceMotion && (Math.floor(t * 2) + k) % 4 === 0) { g.beginPath(); g.arc(px, py, 2 * s, 0, 7); g.fillStyle = "rgba(255,240,180,.35)"; g.fill(); }
    }
    const st = iso(x, y, 47 * s); starShape(st[0], st[1] - 1.5 * s, 3.2 * s, "#f2c230");
  });
}
function starShape(cx, cy, r, col) {
  g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK_LINE; g.lineWidth = .3; g.stroke();
}
// the pantry: plum-coloured cabinets on the back wall, the coffee machine, the water cooler, a long
// wooden table with white stools, and the snack shelf
const [PX0w, PY0w, PX1w, PY1w] = PANTRY;
const MAROON = "#7a2433";
function buildPantry() {
  const cx0 = PX0w + 4, cx1 = PX0w + 62;
  // a full-height kitchen wall behind the counter, so it doesn't read as part of the meeting room behind
  addItem(PX0w + PY0w, PX0w, PY0w + .3, PX1w - 2, PY0w + .3, 30, () => { wallY(PY0w + .3, PX0w, PX1w - 2, 30); post(PX0w, PY0w + .3, 30); post(PX1w - 2, PY0w + .3, 30); });
  FK = { kind: "counter", col: MAROON };
  furn(cx0, PY0w + 1, cx1, PY0w + 12, 30, () => {
    box(g, cx0, PY0w + 1, 0, cx1, PY0w + 12, 22, { top: "#f6f2ea", left: MAROON, right: shade(MAROON, .85) });
    for (let x = cx0 + 12; x < cx1; x += 12) seg(g, iso(x, PY0w + 12.05, 1), iso(x, PY0w + 12.05, 21), shade(MAROON, .7), .35);
    // cups stacked on the counter, the coffee machine and the snack boxes
    for (let k = 0; k < 4; k++) cylinder(g, cx0 + 3 + k * 3, PY0w + 5, 22, 25, 1.2, "#ffffff", .3);
    drawEspresso(g, cx0 + 16, PY0w + 2.5);
    SNACK_BOXES.forEach(([, , k], i) => at(cx0 + 32 + i * 5.5 - 4, PY0w + 1.5, () => drawSnack(g, 0, 22, PAL[k], i)));
  }, { depth: cx0 + PY0w + 8 });
  // the water cooler at the end of the counter
  FK = { kind: "cooler" };
  furn(cx1 + 4, PY0w + 3, cx1 + 12, PY0w + 11, 38, () => at(cx1 + 4 - 92, PY0w + 1, () => drawCooler(g)), { depth: cx1 + PY0w + 8 });
  // the oval table with its stools, as in the photo
  const tx = PX0w + 12, ty = PY0w + 34, tw = 66, td = 14;
  const mid = tx + tw / 2 + ty + td / 2;
  FK = { kind: "ovaltable" };
  furn(tx, ty, tx + tw, ty + td, 22, () => {
    box(g, tx + 8, ty + 4, 0, tx + tw - 8, ty + td - 4, 20, { top: "#ffffff", left: "#f3f1ec", right: "#e6e3dc" }, .35);
    const pts = [];
    for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI * 2, x = tx + tw / 2 + Math.cos(a) * tw / 2, y = ty + td / 2 + Math.sin(a) * td / 2; pts.push(iso(x, y, 21)); }
    poly(g, pts, "#b8784a", INK_LINE, .4);
    cylinder(g, tx + tw * .7, ty + td / 2, 21, 26, 1, "#9a9a9c", .3);
  }, { depth: mid });
  FK = { kind: "stool" };
  for (let k = 0; k < 3; k++) [[tx + 13 + k * 20, ty - 6, -200], [tx + 13 + k * 20, ty + td + 6, 200]].forEach(([x, y, dd]) => furn(x - 3, y - 3, x + 3, y + 3, 14, () => stoolWhite(x, y), { depth: mid + dd + x * .01 }));
}
function stoolWhite(x, y) {
  [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => seg(g, iso(x + a, y + b, 0), iso(x + a * .7, y + b * .7, 12), "#ffffff", 1.1));
  cylinder(g, x, y, 12, 13.6, 3, "#e2a23b", .35);
}
// the north wing: a small pantry with a high table, and its own front desk
function buildNorth() {
  const [x0, y0, x1, y1] = NPANTRY;
  FK = { kind: "counter", col: "#e9b97a" };
  furn(x0 + 4, y0 + 1, x0 + 50, y0 + 11, 30, () => {
    box(g, x0 + 4, y0 + 1, 0, x0 + 50, y0 + 11, 22, { top: "#f6f2ea", left: "#e9b97a", right: "#d9a564" });
    for (let k = 0; k < 3; k++) cylinder(g, x0 + 8 + k * 3, y0 + 5, 22, 25, 1.2, "#ffffff", .3);
    box(g, x0 + 24, y0 + 2, 22, x0 + 32, y0 + 8, 32, { top: "#3a3a3c", left: "#2b2b2e", right: "#242428" }, .35);
  }, { depth: x0 + y0 + 6 });
  const hx = x0 + 62, hy = y0 + 26;
  FK = { kind: "hightable" };
  furn(hx - 9, hy - 5, hx + 9, hy + 5, 22, () => { box(g, hx - 1, hy - 1, 0, hx + 1, hy + 1, 20, { top: "#3a3a3c", left: "#2b2b2e", right: "#2b2b2e" }, .3); box(g, hx - 9, hy - 5, 20, hx + 9, hy + 5, 21.5, { top: "#c98a5a", left: "#b67a4c", right: "#a56b40" }); });
  FK = { kind: "stool" };
  [[hx - 6, hy - 9], [hx + 6, hy - 9], [hx - 6, hy + 9], [hx + 6, hy + 9]].forEach(([x, y]) => furn(x - 3, y - 3, x + 3, y + 3, 14, () => stoolWhite(x, y)));
  const [a, b, c, d] = NRECEPTION;
  FK = { kind: "recdesk" };
  furn(a + 30, b + 30, a + 40, b + 62, 20, () => { box(g, a + 30, b + 30, 0, a + 40, b + 62, 18, { top: "#ffffff", left: "#e9e5dd", right: "#bfe3ef" }); box(g, a + 29, b + 29, 18, a + 41, b + 63, 19.5, { top: "#f3efe8", left: "#e9e5dd", right: "#e0dbd2" }); });
  christmasTree(a + 12, d - 14, .7);
}
// the columns from the layout, and beanbags
function buildDecor() {
  for (const [x, y] of PILLARS) addItem(x + y + 4, x - 5, y - 5, x + 5, y + 5, WH, () => pillar(x, y));
  // beanbags in the collab corners
  [[955, 325, "#e0483e"], [972, 366, PAL.cobalt], [874, 166, PAL.yellow], [888, 198, "#2f7f57"]].forEach(([a, b, col]) => { const [x, y] = pw(a, b); FK = { kind: "beanbag", col }; furn(x - 5, y - 5, x + 5, y + 5, 10, () => beanbag(x, y, col, false)); });
}
// plants dotted round, all in the agave style
function buildPlants() {
  const spots = [[400, 302, "palm"], [482, 300, "snake"], [984, 300, "fern"], [982, 398, "agave"], [980, 614, "snake"], [460, 620, "palm"], [398, 845, "fern"], [966, 848, "agave"], [902, 80, "snake"], [984, 236, "pothos"], [620, 240, "fiddle"], [984, 80, "palm"]];
  spots.forEach(([a, b, kind], i) => { const [x, y] = pw(a, b); if (!canPlace(x, y)) return; FK = { kind: "plant", plant: kind, pot: ["#ffffff", PAL.mint, PAL.coralLight, PAL.yellow, PAL.sky][i % 5] }; furn(x - 4, y - 4, x + 4, y + 4, 26, () => plant(g, x, y, 0, 1, kind, ["white", "mint", "pink", "yellow", "sky"][i % 5])); });
}
const canPlace = (x, y) => onFloor(x - 5, y - 5) && onFloor(x + 5, y + 5) && !ROOMS.some(r => x > r.x0 - 6 && x < r.x1 + 6 && y > r.y0 - 6 && y < r.y1 + 6) && !DESKS.some(d => Math.hypot(d.x - x, d.y - y) < 20) && !DESK_RUNS.some(R => x > R.x0 - 6 && x < R.x1 + 6 && y > R.y0 - 6 && y < R.y1 + 6) && !onWalkway(x - 5, y - 5, x + 5, y + 5);
