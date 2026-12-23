/* ---------- First person: the office built in 3D ----------
   The same floor plan, rooms, desks and furniture as before, now as solid geometry you walk through.
   World units stay as they were: x along the plan, y down it, z up. In three.js that is (x, z, y). */
const T3 = THREE;
const EYE = 33, CEIL = 68;   // a higher ceiling than the plan's walls, so it feels open
const view3 = $("view");
const renderer = new T3.WebGLRenderer({ canvas: view3, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.useLegacyLights = true;   // plain, bright lighting; the drawing does the work
const scene3 = new T3.Scene();
const SKY = "#f1ede6";
scene3.background = new T3.Color(SKY);
scene3.fog = new T3.Fog(SKY, 340, 950);
const camera = new T3.PerspectiveCamera(70, 1, .8, 1800);
scene3.add(new T3.HemisphereLight("#fffaf0", "#e6d8c6", 1.02));
const sun = new T3.DirectionalLight("#fff1dc", .6); sun.position.set(.6, 1, .35); scene3.add(sun);
const V = (x, y, z = 0) => new T3.Vector3(x, z, y);

/* A builder: every still thing goes into one mesh (vertex coloured) plus one set of ink lines, so the
   whole office draws in a handful of calls. */
function Builder() { return { p: [], n: [], c: [], l: [] }; }
const LIT = Builder(), FLAT = Builder();
const colOf = (() => { const cache = {}; return hex => cache[hex] || (cache[hex] = new T3.Color(hex)); })();
function tri(B, a, b, c, col, nrm) {
  const k = colOf(col);
  for (const v of [a, b, c]) { B.p.push(v[0], v[2], v[1]); B.n.push(nrm[0], nrm[2], nrm[1]); B.c.push(k.r, k.g, k.b); }
}
// a flat four-cornered face, corners in order round it; the normal is worked out from them
function quad(B, a, b, c, d, col, nrm) {
  if (!nrm) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = Math.hypot(...nrm) || 1; nrm = nrm.map(q => q / L); }
  tri(B, a, b, c, col, nrm); tri(B, a, c, d, col, nrm);
}
const line = (B, a, b) => B.l.push(a[0], a[2], a[1], b[0], b[2], b[1]);
// an upright box; faces can have their own colours, and the outline is drawn in ink unless asked not to
function box3(x0, y0, z0, x1, y1, z1, col, o = {}) {
  const B = o.flat ? FLAT : LIT;
  if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0];
  const top = o.top || col, side = o.side || col;
  quad(B, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], top, [0, 0, 1]);
  if (!o.noBottom) quad(B, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], side, [0, 0, -1]);
  quad(B, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], o.n || side, [0, -1, 0]);
  quad(B, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], o.s || side, [0, 1, 0]);
  quad(B, [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], o.w || side, [-1, 0, 0]);
  quad(B, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], o.e || side, [1, 0, 0]);
  if (o.ink !== false) {
    const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; line(LIT, [...a, z0], [...b, z0]); line(LIT, [...a, z1], [...b, z1]); line(LIT, [...a, z0], [...a, z1]); }
  }
}
// a box in a desk's own space (u across, v from the sitter's edge)
function lbox3(L, u0, v0, z0, u1, v1, z1, col, o) { const [ax, ay] = L(u0, v0), [bx, by] = L(u1, v1); box3(ax, ay, z0, bx, by, z1, col, o); }
// a round thing: a cylinder or, with a smaller top, a cone; rx/ry let it be oval
function cyl3(x, y, z0, z1, r, col, o = {}) {
  const B = o.flat ? FLAT : LIT, n = o.n || 12, r2 = o.r2 != null ? o.r2 : r, ry = o.ry || 1, top = o.top || col;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const slope = (r - r2) / Math.max(.01, z1 - z0), nm = (ca + cb) / 2, ns = (sa + sb) / 2, L = Math.hypot(nm, ns, slope);
    quad(B, [x + ca * r, y + sa * r * ry, z0], [x + cb * r, y + sb * r * ry, z0], [x + cb * r2, y + sb * r2 * ry, z1], [x + ca * r2, y + sa * r2 * ry, z1], col, [nm / L, ns / L, slope / L]);
    if (r2 > 0) tri(B, [x, y, z1], [x + ca * r2, y + sa * r2 * ry, z1], [x + cb * r2, y + sb * r2 * ry, z1], top, [0, 0, 1]);
    if (o.ink) { line(LIT, [x + ca * r2, y + sa * r2 * ry, z1], [x + cb * r2, y + sb * r2 * ry, z1]); if (z0 > .1 || o.inkBase) line(LIT, [x + ca * r, y + sa * r * ry, z0], [x + cb * r, y + sb * r * ry, z0]); }
  }
}
// a leaf: a flat diamond from its base to its tip, seen from both sides
function leaf3(b, t, w, col) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, px = -dy / L * w, py = dx / L * w;
  const m = [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2, (b[2] + t[2]) / 2];
  quad(LIT, b, [m[0] + px, m[1] + py, m[2]], t, [m[0] - px, m[1] - py, m[2]], col, [0, 0, 1]);
}
function ball3(x, y, z, r, col, flat) { cyl3(x, y, z - r * .7, z, r, col, { r2: r * .6, n: 8, flat }); cyl3(x, y, z, z + r * .7, r * .6, col, { r2: 0, n: 8, flat }); cyl3(x, y, z - r * .7, z - r, r, col, { r2: 0, n: 8, flat }); }
function finish(B, mat) {
  const geo = new T3.BufferGeometry();
  geo.setAttribute("position", new T3.Float32BufferAttribute(B.p, 3));
  geo.setAttribute("normal", new T3.Float32BufferAttribute(B.n, 3));
  geo.setAttribute("color", new T3.Float32BufferAttribute(B.c, 3));
  const mesh = new T3.Mesh(geo, mat); mesh.matrixAutoUpdate = false; scene3.add(mesh); return mesh;
}

/* ---------- Pictures on walls and signs: canvas textures on flat panels ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); draw(x, w, h);
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; t.userData = { c, x };
  return t;
}
// a panel facing a direction (N, S, E, W: the way it looks out), centred at (x, y, z)
function panel(tex, x, y, z, w, h, face, o = {}) {
  const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: tex, transparent: !!o.alpha, alphaTest: o.alpha ? .02 : 0, side: o.both ? T3.DoubleSide : T3.FrontSide, fog: true, toneMapped: false }));
  m.position.copy(V(x, y, z));
  m.rotation.y = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[face];
  scene3.add(m); return m;
}
const FONT = "Passenger Sans, Figtree, sans-serif";
const signCache = {};
function signTex(text, o = {}) {
  const key = text + "|" + (o.bg || "") + "|" + (o.fg || "") + "|" + (o.size || "");
  if (signCache[key]) return signCache[key];
  const size = o.size || 44, pad = size * .55;
  const meas = document.createElement("canvas").getContext("2d"); meas.font = `400 ${size}px ${FONT}`;
  const w = Math.ceil(meas.measureText(text).width + pad * 2), h = Math.ceil(size * 1.7);
  return signCache[key] = canvasTex(w, h, (x) => {
    x.fillStyle = o.bg || "#ffffff"; x.fillRect(0, 0, w, h);
    if (o.border) { x.strokeStyle = o.border; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }
    x.fillStyle = o.fg || "#2b2b2d"; x.font = `400 ${size}px ${FONT}`; x.textBaseline = "middle"; x.textAlign = "center";
    x.fillText(text, w / 2, h / 2 + size * .04);
  });
}
const signAspect = t => t.image.width / t.image.height;

/* ---------- The floor, ceiling and outer walls ---------- */
const RUNNER3 = "#d9c2a3", RUNNER_EDGE3 = "#9c7b58", CARPET3 = "#e4e0d8", MARBLE3 = "#f4ede0", ROOMFLOOR = "#e2e5e6", CONCRETE3 = "#c8c4bc", WALL3 = "#fbfaf7", INK3 = "#3a3a3c";
// mix two colours as written (sRGB), t of the way from a to b
const mixHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return "#" + [16, 8, 0].map(k => Math.round((A >> k & 255) * (1 - t) + (B >> k & 255) * t).toString(16).padStart(2, "0")).join(""); };
function floorPoly(pts, z, col, B = LIT, down = false) {
  const tris = T3.ShapeUtils.triangulateShape(pts.map(([x, y]) => new T3.Vector2(x, y)), []);
  for (const [a, b, c] of tris) tri(B, [...pts[a], z], [...pts[b], z], [...pts[c], z], col, [0, 0, down ? -1 : 1]);
}
/* floor layers stand well apart (carpet 0, team tint .1, tape .18, runner .26, marble .32, runner edge .42, room floor .5),
   or they shimmer into each other in the distance */
function buildShell() {
  for (const f of FLOORS) { floorPoly(f, 0, CARPET3); floorPoly(f, CEIL - .06, "#f3efe7", FLAT, true); }   // just under the tops of the walls, so they never show through
  // the wall between the wings, floor to ceiling, with the opening into Collab / deep work left clear
  for (const [a, b] of WING_WALL) box3(a, WING_Y - 1.5, 0, b, WING_Y + 1.5, CEIL, WALL3, { side: "#efece6" });
  // each team's area: a tint of its colour on the carpet, edged with tape
  for (const z of ZONES) {
    const tint = mixHex(CARPET3, z.col, .16), tape = mixHex(CARPET3, z.col, .6);
    for (const [x0, y0, x1, y1] of z.rects) {
      quad(LIT, [x0, y0, .1], [x1, y0, .1], [x1, y1, .1], [x0, y1, .1], tint, [0, 0, 1]);
      for (const [a, b, c, d] of [[x0, y0, x1, y0 + .8], [x0, y1 - .8, x1, y1], [x0, y0, x0 + .8, y1], [x1 - .8, y0, x1, y1]]) quad(LIT, [a, b, .18], [c, b, .18], [c, d, .18], [a, d, .18], tape, [0, 0, 1]);
    }
  }
  // the walkways: a warm runner with a darker border, so the way through the office is easy to read
  for (const [x0, y0, x1, y1] of WALKWAYS) {
    quad(LIT, [x0, y0, .26], [x1, y0, .26], [x1, y1, .26], [x0, y1, .26], RUNNER3, [0, 0, 1]);
    const horiz = x1 - x0 > y1 - y0;
    for (const [a, b, c, d] of horiz ? [[x0, y0, x1, y0 + 1.1], [x0, y1 - 1.1, x1, y1]] : [[x0, y0, x0 + 1.1, y1], [x1 - 1.1, y0, x1, y1]]) quad(LIT, [a, b, .42], [c, b, .42], [c, d, .42], [a, d, .42], RUNNER_EDGE3, [0, 0, 1]);
  }
  // marble at reception and in the pantries, with its joints
  for (const [x0, y0, x1, y1] of [RECEPTION, PANTRY, NPANTRY, NRECEPTION]) {
    quad(LIT, [x0, y0, .32], [x1, y0, .32], [x1, y1, .32], [x0, y1, .32], MARBLE3, [0, 0, 1]);
    for (let x = x0 + 16; x < x1; x += 16) line(LIT, [x, y0, .36], [x, y1, .36]);
    for (let y = y0 + 16; y < y1; y += 16) line(LIT, [x0, y, .36], [x1, y, .36]);
  }
  for (const r of ROOMS) quad(LIT, [r.x0, r.y0, .5], [r.x1, r.y0, .5], [r.x1, r.y1, .5], [r.x0, r.y1, .5], r.kind === "solid" ? "#d6d3cd" : ROOMFLOOR, [0, 0, 1]);
  // ceiling lights: soft panels in a grid
  for (let y = 30; y < WY; y += 64) for (let x = 30; x < WX; x += 64) {
    if (!onFloor(x - 10, y - 6) || !onFloor(x + 10, y + 6)) continue;
    quad(FLAT, [x - 9, y - 5, CEIL - .2], [x + 9, y - 5, CEIL - .2], [x + 9, y + 5, CEIL - .2], [x - 9, y + 5, CEIL - .2], "#fffdf6", [0, 0, -1]);
  }
  // the outer walls; windowWall() says which have windows
  for (const f of FLOORS) for (let i = 0; i < f.length; i++) {
    const a = f[i], b = f[(i + 1) % f.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    let nx = -dy / L, ny = dx / L;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (!onFloor(mx + nx * 3, my + ny * 3)) { nx = -nx; ny = -ny; }   // the normal points into the office
    const windows = windowWall(a, b);
    wallRun(a, b, nx, ny, windows);
  }
}
const WIN_Z = [8, 58];
function wallRun(a, b, nx, ny, windows) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, t = 3;
  const P = (s, z, off = 0) => [a[0] + ux * s - nx * off, a[1] + uy * s - ny * off, z];
  const face = (s0, s1, z0, z1, col = WALL3) => quad(LIT, P(s0, z0), P(s1, z0), P(s1, z1), P(s0, z1), col, [nx, ny, 0]);
  const opens = [];
  if (windows) for (let s = 8; s + 36 < L - 6; s += 43) opens.push([s, s + 36]);
  let s = 0;
  for (const [o0, o1] of opens) { face(s, o0, 0, CEIL); face(o0, o1, 0, WIN_Z[0]); face(o0, o1, WIN_Z[1], CEIL); s = o1; }
  face(s, L, 0, CEIL);
  // a skirting board, and the outline where wall meets floor and ceiling
  quad(LIT, P(0, 0, -.3), P(L, 0, -.3), P(L, 2.2, -.3), P(0, 2.2, -.3), "#dcd7ce", [nx, ny, 0]);
  line(LIT, P(0, .05, -.35), P(L, .05, -.35)); line(LIT, P(0, CEIL - .05), P(L, CEIL - .05));
  for (const [o0, o1] of opens) {
    // the window: frame, sill and a glazing bar, with glass and the city beyond
    for (const [p0, p1] of [[P(o0, WIN_Z[0], -.2), P(o1, WIN_Z[0], -.2)], [P(o0, WIN_Z[1], -.2), P(o1, WIN_Z[1], -.2)], [P(o0, WIN_Z[0], -.2), P(o0, WIN_Z[1], -.2)], [P(o1, WIN_Z[0], -.2), P(o1, WIN_Z[1], -.2)]]) line(LIT, p0, p1);
    const [sx0, sy0] = P(o0, 0, -1.2), [sx1, sy1] = P(o1, 0, -.1);
    box3(Math.min(sx0, sx1), Math.min(sy0, sy1), WIN_Z[0] - 1, Math.max(sx0, sx1), Math.max(sy0, sy1), WIN_Z[0], "#ffffff");
    const [bx0, by0] = P((o0 + o1) / 2 - .4, 0, 0), [bx1, by1] = P((o0 + o1) / 2 + .4, 0, .6);
    box3(Math.min(bx0, bx1), Math.min(by0, by1), WIN_Z[0], Math.max(bx0, bx1), Math.max(by0, by1), WIN_Z[1], "#2b2b2e", { ink: false });
    // the reveal: the wall's thickness round the opening
    face(o0, o1, WIN_Z[0], WIN_Z[0]);
    quad(LIT, P(o0, WIN_Z[1]), P(o1, WIN_Z[1]), P(o1, WIN_Z[1], t), P(o0, WIN_Z[1], t), WALL3, [0, 0, -1]);
    quad(LIT, P(o0, WIN_Z[0]), P(o0, WIN_Z[1]), P(o0, WIN_Z[1], t), P(o0, WIN_Z[0], t), WALL3, [ux, uy, 0]);
    quad(LIT, P(o1, WIN_Z[0]), P(o1, WIN_Z[1]), P(o1, WIN_Z[1], t), P(o1, WIN_Z[0], t), WALL3, [-ux, -uy, 0]);
    GLASS.push([P(o0, WIN_Z[0], t * .6), P(o1, WIN_Z[0], t * .6), P(o1, WIN_Z[1], t * .6), P(o0, WIN_Z[1], t * .6)]);
  }
  // fairy lights strung along the top of the wall
  for (let s2 = 4; s2 < L - 2; s2 += 4) { const k = (s2 / 12) % 1, z = CEIL - 4 - Math.sin(k * Math.PI) * 2.2; BULB_PTS.push(P(s2, z, -.6)); }
}
const GLASS = [], BULB_PTS = [];

/* ---------- Meeting rooms: white partitions, glass above, concrete posts and a door ---------- */
const PART_LO = 9, PART_HI = 52;
function partition(axis, at, from, to, door, inside) {
  // axis "y": a wall along x at y = at; "x": along y at x = at. door: [d0, d1] gap along the wall.
  const segs = []; let s = from;
  if (door) { if (door[0] > from) segs.push([from, door[0]]); s = door[1]; }
  if (s < to) segs.push([s, to]);
  const th = .5, B = (a0, a1, z0, z1, col, o) => axis === "y" ? box3(a0, at - th, z0, a1, at + th, z1, col, o) : box3(at - th, a0, z0, at + th, a1, z1, col, o);
  for (const [a0, a1] of segs) {
    B(a0, a1, 0, PART_LO, "#f8f6f1", { top: "#3a3a3c" });
    // glass above, with black mullions every so often
    const g = axis === "y" ? [[a0, at, PART_LO], [a1, at, PART_LO], [a1, at, PART_HI], [a0, at, PART_HI]] : [[at, a0, PART_LO], [at, a1, PART_LO], [at, a1, PART_HI], [at, a0, PART_HI]];
    GLASS.push(g);
    const n = Math.max(1, Math.round((a1 - a0) / 18));
    for (let k = 1; k < n; k++) { const m = a0 + (a1 - a0) * k / n; B(m - .35, m + .35, PART_LO, PART_HI, "#2b2b2e", { ink: false }); }
    B(a0, a1, PART_HI - .6, PART_HI, "#2b2b2e", { ink: false });
  }
  // the header over everything, door included, up to the ceiling
  B(from, to, PART_HI, CEIL, WALL3, { ink: false });
  if (door) for (const d of door) B(d - .5, d + .5, 0, PART_HI, "#2b2b2e", { ink: false });
}
const ACCENTS = ["#f3d9d4", "#e6e0f1", "#f5e6c6", "#d7eadd", "#f6dfe8"];
function post3(x, y, h = CEIL) { box3(x - 1.6, y - 1.6, 0, x + 1.6, y + 1.6, h, CONCRETE3); }
function buildRoom(r) {
  const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  if (r.kind === "solid") {
    const acc = ACCENTS[ROOMS.indexOf(r) % ACCENTS.length];
    box3(r.x0, r.y0, 0, r.x1, r.y1, CEIL, acc, { top: acc });
    const t = signTex(r.name.toUpperCase(), { size: 30, fg: "#5a5a5e", bg: acc }), h = 3.4;
    panel(t, cx, r.y1 + .15, 30, h * signAspect(t), h, "S"); panel(t, r.x1 + .15, cy, 30, h * signAspect(t), h, "E"); panel(t, r.x0 - .15, cy, 30, h * signAspect(t), h, "W");
    return;
  }
  const d = doorOf(r);
  partition("y", r.y0, r.x0, r.x1, d.side === "N" ? [d.x0 + 2, d.x1 - 2] : null);
  partition("y", r.y1, r.x0, r.x1, d.side === "S" ? [d.x0 + 2, d.x1 - 2] : null);
  partition("x", r.x0, r.y0, r.y1, d.side === "W" ? [d.y0 + 2, d.y1 - 2] : null);
  partition("x", r.x1, r.y0, r.y1, d.side === "E" ? [d.y0 + 2, d.y1 - 2] : null);
  for (const [x, y] of [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]]) post3(x, y);
  // the way in: a frame round the doorway in the same black as the glass walls, the room's name on the header right above it, and a mat outside
  const DOOR = "#2b2b2e", t = signTex(r.name, { size: 30, fg: "#ffffff", bg: "#2b2b2d" }), dw = (d.side === "N" || d.side === "S" ? d.x1 - d.x0 : d.y1 - d.y0);
  // never wider than the doorway and a little either side, so it can't reach the room's corner posts
  const sw = Math.min(5.5 * signAspect(t), dw - 2), h = sw / signAspect(t), mz = PART_HI + 3 + 2.75;
  const ins = .6;   // how far in from the glass line the frame sits
  if (d.side === "N" || d.side === "S") {
    const y = d.side === "N" ? r.y0 : r.y1, out = d.side === "N" ? -1 : 1, a = d.x0 + 2, b2 = d.x1 - 2;
    box3(a - 1.2, y - ins, 0, a + .7, y + ins, PART_HI - 1.5, DOOR); box3(b2 - .7, y - ins, 0, b2 + 1.2, y + ins, PART_HI - 1.5, DOOR); box3(a - 1.2, y - ins, PART_HI - 1.5, b2 + 1.2, y + ins, PART_HI - .05, DOOR);
    panel(t, (a + b2) / 2, y + out * 1.2, mz, sw, h, d.side);
    box3(a, out < 0 ? y - 10 : y + 1.5, 0, b2, out < 0 ? y - 1.5 : y + 10, .62, "#c96a4e", { ink: false });
  } else {
    const x = d.side === "W" ? r.x0 : r.x1, out = d.side === "W" ? -1 : 1, a = d.y0 + 2, b2 = d.y1 - 2;
    box3(x - ins, a - 1.2, 0, x + ins, a + .7, PART_HI - 1.5, DOOR); box3(x - ins, b2 - .7, 0, x + ins, b2 + 1.2, PART_HI - 1.5, DOOR); box3(x - ins, a - 1.2, PART_HI - 1.5, x + ins, b2 + 1.2, PART_HI - .05, DOOR);
    panel(t, x + out * 1.2, (a + b2) / 2, mz, sw, h, d.side);
    box3(out < 0 ? x - 10 : x + 1.5, a, 0, out < 0 ? x - 1.5 : x + 10, b2, .62, "#c96a4e", { ink: false });
  }
  // the table and chairs
  for (const T of r.tables || (r.table ? [r.table] : [])) {
  const [x0, y0, x1, y1] = T.box;
  if (T.round) { cyl3(cx, cy, 0, 15, .6, INK3, { n: 6 }); cyl3(cx, cy, 15, 16, 4.6, T.top, { n: 16, ink: true }); cyl3(cx, cy, 0, .6, 3, INK3, { n: 10 }); }
  else {
    for (const [x, y] of [[x0 + 1.5, y0 + 1.5], [x1 - 1.5, y0 + 1.5], [x0 + 1.5, y1 - 1.5], [x1 - 1.5, y1 - 1.5]]) box3(x - .4, y - .4, 0, x + .4, y + .4, 14.5, INK3, { ink: false });
    box3(x0, y0, 14.5, x1, y1, 16, T.top, { side: shade(T.top, .9) });
    if (r.kind === "cabin") { const L = deskSpace(cx, y0 + 2, "S"); lbox3(L, -5, 0, 16, 5, 1, 23, "#2b2b2e"); }
    else if (r.n % 2 && !r.tables) { cyl3(cx, cy, 16, 18, 1.4, "#ffffff", { n: 8, ink: true }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; leaf3([cx, cy, 18], [cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, 20.5], .8, k % 2 ? "#5aa67a" : "#2f7f57"); } }
  }
  }
  for (const [x, y, f, col] of r.chairs || []) chair3(x, y, f === "x" ? (x < cx ? "E" : "W") : f === "y" ? (y < cy ? "S" : "N") : f, col);
}
// a chair facing a direction: seat, back and a post
function chair3(x, y, face, col) {
  const [fx, fy] = FACE[face];
  box3(x - .5, y - .5, 0, x + .5, y + .5, 8.5, INK3, { ink: false });
  cyl3(x, y, 0, .6, 3.4, INK3, { n: 5 });
  box3(x - 3.6, y - 3.6, 8.5, x + 3.6, y + 3.6, 10, col);
  const bx = x - fx * 3.6, by = y - fy * 3.6;
  if (fx) box3(bx - .6 * fx, by - 3.4, 10, bx, by + 3.4, 19, col); else box3(bx - 3.4, by - .6 * fy, 10, bx + 3.4, by, 19, col);
}

/* ---------- Desks: a white top, a divider, a monitor and a chair ---------- */
/* A desk run: one long white bench, legs along it, and a low divider down the middle of a double run */
function buildRun(R) {
  const ns = R.dir === "NS", len = ns ? R.y1 - R.y0 : R.x1 - R.x0, double = Object.keys(R.sides).length > 1;
  box3(R.x0, R.y0, 14, R.x1, R.y1, 15.4, "#ffffff", { side: "#ecebe7" });
  const legs = Math.max(2, Math.round(len / 40) + 1);
  for (let k = 0; k < legs; k++) {
    const t = .02 + .96 * k / (legs - 1);
    for (const e of [.08, .92]) {
      const x = ns ? R.x0 + (R.x1 - R.x0) * e : R.x0 + len * t, y = ns ? R.y0 + len * t : R.y0 + (R.y1 - R.y0) * e;
      box3(x - .4, y - .4, 0, x + .4, y + .4, 14, INK3, { ink: false });
    }
  }
  const col = DIVIDER[R.i % 3];
  if (double) { if (ns) { const m = (R.x0 + R.x1) / 2; box3(m - .6, R.y0, 15.4, m + .6, R.y1, 21.5, col); } else { const m = (R.y0 + R.y1) / 2; box3(R.x0, m - .6, 15.4, R.x1, m + .6, 21.5, col); } }
  else {
    // a single run has its low screen along the back, away from the chairs
    const side = Object.keys(R.sides)[0];
    if (side === "E") box3(R.x0, R.y0, 15.4, R.x0 + 1, R.y1, 21.5, col); if (side === "W") box3(R.x1 - 1, R.y0, 15.4, R.x1, R.y1, 21.5, col);
    if (side === "S") box3(R.x0, R.y0, 15.4, R.x1, R.y0 + 1, 21.5, col); if (side === "N") box3(R.x0, R.y1 - 1, 15.4, R.x1, R.y1, 21.5, col);
  }
}
function buildDesk(d) {
  const L = d.L, hw = d.w / 2, r = mulberry(d.seed);
  if (!d.run) {
    for (const [u, v] of [[-hw + 1, -6], [hw - 1, -6], [-hw + 1, 6], [hw - 1, 6]]) { const [x, y] = L(u, v); box3(x - .4, y - .4, 0, x + .4, y + .4, 14, INK3, { ink: false }); }
    lbox3(L, -hw, -7, 14, hw, 7, 15.4, "#ffffff", { side: "#ecebe7" });
    if (d.back) lbox3(L, -hw, 6.4, 15.4, hw, 7.6, 25, DIVIDER[d.bar % 3]);
  }
  lbox3(L, -1, 3, 15.4, 1, 4, 18.5, "#3a3a3c", { ink: false });
  lbox3(L, -6.5, 2.4, 18, 6.5, 3.2, 27, "#2b2b2e");
  // the screen's face, glowing a little, toward the chair
  const a = L(-5.9, 2.35), b = L(5.9, 2.35);
  quad(FLAT, [a[0], a[1], 18.6], [b[0], b[1], 18.6], [b[0], b[1], 26.4], [a[0], a[1], 26.4], d.person || d.crowd ? "#4f73b0" : "#33415e");
  // a keyboard, and a few things people keep on their desks
  lbox3(L, -4, -4.5, 15.4, 4, -1.5, 15.9, "#e8e8e6", { ink: false });
  // at most one small thing for every three chairs; the rest of the bench stays clear
  const pick3 = d.run ? (d.item ? Math.floor(r() * 3) : 9) : Math.floor(r() * 5);
  if (pick3 === 0) { const [x, y] = L(hw - 5, 4); cyl3(x, y, 15.4, 18, 1.4, "#ffffff", { n: 8, ink: true }); for (let k = 0; k < 5; k++) { const ang = k * 1.3; leaf3([x, y, 18], [x + Math.cos(ang) * 3, y + Math.sin(ang) * 3, 19 + k % 2], .9, k % 2 ? "#5aa67a" : "#2f7f57"); } }
  else if (pick3 === 1) { const [x, y] = L(hw - 4, 3.5); cyl3(x, y, 15.4, 22, 1.1, "#3a3a3c", { n: 8 }); }
  else if (pick3 === 2) { const [x, y] = L(-hw + 4, 3); cyl3(x, y, 15.4, 18, 1.3, PAL.coral, { n: 8, ink: true }); }
  if (d.back && !d.run && r() < .5) { const u = -hw + 3 + r() * (hw * 2 - 8); lbox3(L, u, 6.25, 21, u + 2.4, 6.35, 23.4, [PAL.yellow, "#f6a6c9", "#a6d8f6"][Math.floor(r() * 3)], { ink: false }); }
  // the chair: pulled out where someone sits, tucked in where nobody does
  const [cx, cy] = L(0, d.person || d.crowd ? Math.max(-14, d.tuck || -14) : Math.max(-11, d.tuck || -11));  // tight spots stay tucked right under
  box3(cx - .5, cy - .5, 0, cx + .5, cy + .5, 9, INK3, { ink: false });
  for (let k = 0; k < 5; k++) { const ang = k * 1.2566 + .3; box3(cx + Math.cos(ang) * 3 - .5, cy + Math.sin(ang) * 3 - .5, 0, cx + Math.cos(ang) * 3 + .5, cy + Math.sin(ang) * 3 + .5, .8, INK3, { ink: false }); }
  lbox3(deskSpace(cx, cy, d.f), -4, -4, 9, 4, 4, 10.6, "#3a3a3c");
  lbox3(deskSpace(cx, cy, d.f), -4, -5.5, 10, 4, -4.5, 22, "#2f2f33");
}

/* ---------- Furniture: each kind from the plan built in 3D ---------- */
const PLANT_SPOTS = [];
function plant3(x, y, kind, potCol, s = 1) {
  PLANT_SPOTS.push([x, y, s]);
  cyl3(x, y, 0, 7 * s, 3.2 * s, potCol, { r2: 3.6 * s, n: 12, ink: true });
  // the soil sits just proud of the rim and inside it, so no two faces share a plane (that flickers as you move)
  cyl3(x, y, 6.4 * s, 7 * s + .15, 3.25 * s, "#5a3a28", { n: 12 });
  const r = mulberry(Math.round(x * 13 + y * 7)), z = 7 * s;
  const tall = kind === "snake" || kind === "fiddle" ? 1 : 0;
  const n = kind === "palm" ? 9 : kind === "fern" ? 14 : kind === "agave" ? 10 : kind === "pothos" ? 12 : kind === "snake" ? 7 : 8;
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, reach = (tall ? 2 : kind === "pothos" ? 7 : 6 + r() * 4) * s, up = (tall ? 16 + r() * 8 : kind === "pothos" ? -2 + r() * 6 : 8 + r() * 10) * s;
    leaf3([x, y, z], [x + Math.cos(a) * reach, y + Math.sin(a) * reach, z + up], (tall ? 1.3 : kind === "fern" ? .9 : 1.6) * s, k % 2 ? "#5aa67a" : "#2f7f57");
  }
}
function tree3(x, y, s) {
  box3(x - 2.5 * s, y - 2.5 * s, 0, x + 2.5 * s, y + 2.5 * s, 4 * s, "#c0392b");
  const tiers = [[0, 11, 16], [11, 9, 14], [20, 7, 12], [29, 5, 10], [37, 3, 8]];
  tiers.forEach(([z0, r, hh], i) => cyl3(x, y, (4 + z0) * s, (4 + z0 + hh) * s, r * 1.25 * s, i % 2 ? "#3f9a68" : "#2f7f57", { r2: 0, n: 14 }));
  // the big tree at reception is the one you fill with ornaments, so it starts bare
  const goal = s >= 1.2;
  const rr = mulberry(31);
  if (!goal) for (let k = 0; k < 26; k++) {
    const z = 6 + rr() * 34, frac = 1 - ((z - 4) % 9) / 16, rad = 11 * 1.25 * (1 - (z - 4) / 46) * frac * .95, a = rr() * Math.PI * 2;
    ball3(x + Math.cos(a) * rad * s, y + Math.sin(a) * rad * s, z * s, 1.1 * s, ["#d63a3a", "#e2a23b", "#ffffff", "#5b6ee1"][k % 4]);
  }
  if (!goal) TREE_STARS.push([x, y, 47 * s, 3.4 * s]);
  for (let k = 0; k < 40; k++) { const z = 6 + k * .95, rad = 11 * 1.25 * (1 - (z - 4) / 46) * .9, a = k * 2.4; BULB_PTS.push([x + Math.cos(a) * rad * s, y + Math.sin(a) * rad * s, z * s]); }
}
const TREE_STARS = [];
function buildFurniture() {
  for (const f of FURNITURE) {
    const { x0, y0, x1, y1 } = f, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    switch (f.kind) {
      case "recdesk": {
        const wood = "#8a5a3c";
        if (!REC_DESK && cx > RECEPTION[0] && cx < RECEPTION[2] && cy > RECEPTION[1] && cy < RECEPTION[3]) REC_DESK = [x0, y0, x1, y1];
        box3(x0, y0, 0, x1, y1, 18, "#ffffff", { e: x1 - x0 < y1 - y0 ? wood : "#ffffff" });
        box3(x0 - 1, y0 - 1, 18, x1 + 1, y1 + 1, 19.5, "#f3efe8");
        if (x1 - x0 < y1 - y0) {
          for (let y = y0 + 1; y < y1; y += 1.4) ball3(x1 + .5, y, 17 - Math.sin((y - y0) / (y1 - y0) * Math.PI * 3) * .8, .8, (Math.round(y * 3) % 3) ? "#2f7f57" : "#3f9a68");
          ball3(x1 + .8, cy, 10, 1.4, "#e2a23b");
        }
        const L = deskSpace(cx, cy, "E"); lbox3(L, -4, -1, 19.5, 4, 0, 26, "#2b2b2e");
        cyl3(cx + 2, y1 - 4, 19.5, 23, .9, "#f4f1d6", { n: 6 });
        break;
      }
      case "present": { const s = (x1 - x0) / 2, h = s * 1.4; box3(x0, y0, 0, x1, y1, h, f.col); box3(cx - .5, y0 - .05, 0, cx + .5, y1 + .05, h + .05, "#ffffff", { ink: false }); box3(x0 - .05, cy - .5, 0, x1 + .05, cy + .5, h + .05, "#ffffff", { ink: false }); ball3(cx, cy, h + .8, .9, "#ffffff"); break; }
      case "cabinet": box3(x0, y0, 0, x1, y1, 8, "#c98a5a"); box3(x0 + 2, y0 + 4, 8, x1 - 2, y0 + 12, 8.6, "#f3e6c8"); break;
      case "tree": tree3(cx, cy, f.s); break;
      case "counter": {
        box3(x0, y0, 0, x1, y1, 21, f.col, { top: "#f6f2ea" }); box3(x0 - .5, y0, 21, x1 + .5, y1 + .8, 22, "#f6f2ea");
        // cabinets on the wall above, and what's on the counter
        box3(x0, y0, 34, x1, y0 + 5, 48, f.col);
        if (f.col === MAROON) {
          for (let k = 0; k < 4; k++) cyl3(x0 + 3 + k * 3, y0 + 5, 22, 25, 1.2, "#ffffff", { n: 8, ink: true });
          box3(x0 + 13, y0 + 1.5, 22, x0 + 20, y0 + 8, 32, "#2b2b2e"); cyl3(x0 + 16.5, y0 + 7, 25, 27, .8, "#ffffff", { n: 6 });
          SNACK_BOXES.forEach(([, , k], i) => box3(x0 + 30 + i * 5.5, y0 + 1.5, 22, x0 + 34.5 + i * 5.5, y0 + 5.5, 28, PAL[k]));
        } else { for (let k = 0; k < 3; k++) cyl3(x0 + 4 + k * 3, y0 + 5, 22, 25, 1.2, "#ffffff", { n: 8, ink: true }); box3(x0 + 20, y0 + 1, 22, x0 + 28, y0 + 7, 32, "#3a3a3c"); }
        break;
      }
      case "cooler": box3(x0 + 1, y0 + 1, 0, x1 - 1, y1 - 1, 26, "#f4f4f2"); cyl3(cx, cy, 26, 37, 3, "#a6d8f6", { r2: 2.2, n: 12, ink: true }); box3(x0 + 2, y1 - 1.2, 16, x0 + 4, y1 - .6, 18, "#4f73b0", { ink: false }); box3(x1 - 4, y1 - 1.2, 16, x1 - 2, y1 - .6, 18, "#d63a3a", { ink: false }); break;
      case "ovaltable": box3(x0 + 8, y0 + 4, 0, x1 - 8, y1 - 4, 20, "#ffffff"); cyl3(cx, cy, 20, 21.5, (x1 - x0) / 2, "#b8784a", { n: 28, ry: (y1 - y0) / (x1 - x0), ink: true }); cyl3(x0 + (x1 - x0) * .7, cy, 21.5, 26, 1, "#9a9a9c", { n: 8 }); break;
      case "stool": for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) box3(cx + a - .3, cy + b - .3, 0, cx + a + .3, cy + b + .3, 12, "#ffffff", { ink: false }); cyl3(cx, cy, 12, 13.6, 3, "#e2a23b", { n: 12, ink: true }); break;
      case "hightable": box3(cx - 1, cy - 1, 0, cx + 1, cy + 1, 20, "#2b2b2e"); box3(x0, y0, 20, x1, y1, 21.5, "#c98a5a"); break;
      case "beanbag": cyl3(cx, cy, 0, 4, 5.4, f.col, { r2: 5, n: 14 }); cyl3(cx, cy, 4, 8, 5, f.col, { r2: 3, n: 14 }); cyl3(cx, cy, 8, 9.5, 3, f.col, { r2: 1, n: 14 }); break;
      case "plant": plant3(cx, cy, f.plant, f.pot); break;
      case "copier": box3(x0, y0, 0, x1, y1, 20, "#e8e7e3", { top: "#d4d2cc" }); box3(x0 + 2, y0 + 2, 20, x1 - 6, y1 - 2, 22, "#bdbab3"); box3(x1 - 5, y0 + 3, 20, x1 - 1, y0 + 8, 21, "#2b2b2e"); box3(x0 - 3, y0 + 3, 12, x0, y1 - 3, 13, "#ffffff"); break;
      case "shelf": {
        box3(x0, y0, 0, x1, y1, 30, "#c98a5a", { w: "#b67a4c" });
        const r = mulberry(8);
        for (const z of [2, 12, 22]) { box3(x0 - .4, y0 + 1, z, x0 + .2, y1 - 1, z + .6, "#a56b40", { ink: false }); let y = y0 + 1.5; while (y < y1 - 3) { const w = 1.2 + r() * 1.4, h = 6 + r() * 3; box3(x0 - .3, y, z + .6, x0 + 5, y + w, z + .6 + h, ["#d63a3a", "#5b6ee1", "#e2a23b", "#2f7f57", "#f6a6c9", "#ffffff"][Math.floor(r() * 6)], { ink: false }); y += w + .3; } }
        break;
      }
    }
  }
  for (const [x, y] of PILLARS) box3(x - 4.5, y - 4.5, 0, x + 4.5, y + 4.5, CEIL, CONCRETE3);
}

/* ---------- The wall pictures and screens, which are Easter eggs too ---------- */
const LIVE = [];   // textures that change: the TV, the clock
function buildWallThings() {
  const B = BOARDROOM, W = TENP;
  // Plum TV on the board room's back wall
  const tv = canvasTex(480, 180, () => {});
  const tvAt = [B.x0 + 40, B.y0 + .9, 21];
  box3(B.x0 + 15, B.y0 + .5, 11, B.x0 + 65, B.y0 + 1.2, 31, "#141019");
  panel(tv, tvAt[0], B.y0 + 1.3, tvAt[2], 48, 18, "S");
  LIVE.push({ tex: tv, every: 120, draw: (x, w, h, now) => {
    x.fillStyle = "#141019"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#ee6f6a"; x.font = `400 28px ${FONT}`; x.fillText("plum tv", 22, 42);
    x.strokeStyle = "#9fe3c8"; x.lineWidth = 3; x.beginPath();
    for (let k = 0; k <= 60; k++) { const beat = (k + Math.floor(now / 140)) % 40, yy = 110 - (beat === 8 ? 40 : beat === 9 ? -30 : beat === 10 ? 16 : 0); k ? x.lineTo(20 + k * 7.4, yy) : x.moveTo(20, yy); }
    x.stroke();
  } });
  EGG3.screen = [tvAt[0], B.y0 + 1.4, tvAt[2], 48, 18, "x"];
  // the whiteboard in the 10P room
  const wb = canvasTex(400, 300, (x, w, h) => {
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h);
    const r = mulberry(4);
    for (let k = 0; k < 5; k++) { const bh = 40 + r() * 140; x.fillStyle = ["#ee6f6a", "#5b6ee1", "#2f7f57"][k % 3]; x.fillRect(40 + k * 62, h - 30 - bh, 40, bh); }
    x.fillStyle = "#2b2b2e"; x.font = "400 44px Caveat, Figtree, cursive"; x.fillText("SOEB 2026", 40, 60);
  });
  const wy = (W.y0 + W.y1) / 2, ww = W.y1 - W.y0 - 28;
  box3(W.x0 + .4, wy - ww / 2 - .6, 9.4, W.x0 + 1, wy + ww / 2 + .6, 30.6, "#2b2b2e");
  panel(wb, W.x0 + 1.1, wy, 20, ww, 20, "E");
  EGG3.whiteboard = [W.x0 + 1.2, wy, 20, ww, 20, "y"];
  // the Plum sign at reception: the logo on a cream panel
  const logo = document.querySelector(".byline img");
  const sign = canvasTex(400, 380, (x, w, h) => { x.fillStyle = "#f3ead9"; x.fillRect(0, 0, w, h); });
  const paintLogo = () => { const { x } = sign.userData, im = logo; if (!im.naturalWidth) return; const s = Math.min(300 / im.naturalWidth, 160 / im.naturalHeight); x.drawImage(im, 200 - im.naturalWidth * s / 2, 190 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); sign.needsUpdate = true; };
  logo.complete ? paintLogo() : logo.addEventListener("load", paintLogo);
  panel(sign, RX0 + .3, RY0 + 50, 26, 40, 38, "E");
  // the Humanise picture, further along the same wall
  // one framed print: a dark frame and a white mount drawn round the picture, so it all lines up
  const FR = 14, MT = 26, pic = canvasTex(394 + 2 * (FR + MT), 315 + 2 * (FR + MT), (x, w, h) => { x.fillStyle = "#2b2b2d"; x.fillRect(0, 0, w, h); x.fillStyle = "#fbf8f1"; x.fillRect(FR, FR, w - 2 * FR, h - 2 * FR); });
  const paintPic = () => { const im = HUMANISE_IMG[0]; if (!im.naturalWidth) return; pic.userData.x.drawImage(im, 83, 0, 394, 315, FR + MT, FR + MT, 394, 315); pic.needsUpdate = true; };
  HUMANISE_IMG[0].complete ? paintPic() : HUMANISE_IMG[0].addEventListener("load", paintPic);
  const py = (PRINT[1] + PRINT[2]) / 2, pwid = PRINT[2] - PRINT[1], phei = pwid * (315 + 2 * (FR + MT)) / (394 + 2 * (FR + MT));
  panel(pic, RX0 + .35, py, 31, pwid, phei, "E");
  EGG3.album = [RX0 + .9, py, 31, pwid, 18, "y"];
  // the clock over the north pantry
  const clk = canvasTex(200, 200, () => {});
  panel(clk, CLOCK_AT[0], .9, 38, 11, 11, "S", { alpha: true });
  LIVE.push({ tex: clk, every: 15000, draw: (x, w) => {
    x.clearRect(0, 0, w, w); x.beginPath(); x.arc(100, 100, 94, 0, 7); x.fillStyle = "#ffffff"; x.fill(); x.lineWidth = 8; x.strokeStyle = "#2b2b2e"; x.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.fillStyle = "#2b2b2e"; x.fillRect(100 + Math.sin(a) * 78 - 3, 100 - Math.cos(a) * 78 - 3, 6, 6); }
    const d = new Date(), hA = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, mA = d.getMinutes() / 60 * Math.PI * 2;
    x.lineCap = "round"; x.lineWidth = 9; x.beginPath(); x.moveTo(100, 100); x.lineTo(100 + Math.sin(hA) * 46, 100 - Math.cos(hA) * 46); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(100, 100); x.lineTo(100 + Math.sin(mA) * 70, 100 - Math.cos(mA) * 70); x.stroke();
  } });
  EGG3.clock = [CLOCK_AT[0], 1, 38, 11, 11, "x"];
  // the snack boxes on the pantry counter, and the bookshelf
  EGG3.snack = [PX0w + 4 + 30 + 12, PY0w + 4, 25, 28, 8, "x"];
  EGG3.shelf = [SHELF[0] - .5, (SHELF[1] + SHELF[3]) / 2, 15, SHELF[3] - SHELF[1], 30, "y"];
  // the out-of-office boards on four empty desks
  BOARD_DESKS.forEach((d, k) => {
    const L = d.L; lbox3(L, -6, 6.1, 16.5, 6, 6.35, 25.5, "#c98d5e");
    [[-3.5, 23, "#ffffff"], [2, 22, "#ffd95c"], [-1, 19, "#a6d8f6"]].forEach(([u, z, c]) => lbox3(L, u, 5.95, z - 3, u + 3, 6.1, z, c, { ink: false }));
    const [x, y] = L(0, 6); EGG3["board" + k] = [x, y, 21, 12, 9, d.f === "N" || d.f === "S" ? "x" : "y"];
  });
  // the parcel for the wrong Plum, on the reception counter
  if (REC_DESK) {
    const [x0, y0, x1, y1] = REC_DESK, px = (x0 + x1) / 2, py = y0 + 5, z0 = 19.5;
    box3(px - 3.5, py - 2.5, z0, px + 3.5, py + 2.5, z0 + 4, "#c8a27a", { top: "#d6b48c" });
    box3(px - .6, py - 2.55, z0, px + .6, py + 2.55, z0 + 4.05, "#a8864f", { ink: false });   // the tape
    const lab = signTex("Plum Skincare: Returns", { size: 26, fg: "#2b2b2d", bg: "#ffffff" }), lw = 5.6, lh = lw / signAspect(lab);
    for (const [f, lx, ly] of [["E", px + 3.55, py], ["W", px - 3.55, py], ["S", px, py + 2.55], ["N", px, py - 2.55]]) panel(lab, lx, ly, z0 + 2.3, f === "N" || f === "S" ? lw : 4.2, lh, f);
    EGG3.parcel = [px, py, z0 + 2, 8, 6, "x"];
    const egg = EGGS.find(e => e.id === "parcel");
    let st = null;
    for (const R of [14, 18, 22, 26]) { for (let a = 0; a < 6.28 && !st; a += .3) { const sx = px + Math.cos(a) * R, sy = py + Math.sin(a) * R; if (canStand(sx, sy)) st = [sx, sy]; } if (st) break; }
    if (st) egg.stand = st;
  }
  // Plum Business's nazar battu, propped up on a desk
  {
    const d = NAZAR_DESK, L = d.L, face = { N: "S", S: "N", E: "W", W: "E" }[d.f];
    // on the front corner of the desk, clear of the monitor
    lbox3(L, 5.2, -.5, 16.5, 8.8, .5, 17.3, "#8a5a3c");
    const [x, y] = L(7, -.1);
    panel(NAZAR_TEX, x, y, 21.6, 7.6, 8.3, face, { alpha: true });
    const [x2, y2] = L(7, .05); panel(NAZAR_TEX, x2, y2, 21.6, 7.6, 8.3, d.f, { alpha: true });
    EGG3.nazar = [x, y, 20.8, 7.5, 7.5, face === "N" || face === "S" ? "x" : "y"];
  }
}
const EGG3 = {};
let REC_DESK = null;
// the nazar battu from our business insurance campaign (plumhq.com/nazar)
const NAZAR_IMG = "data:image/png;base64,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";
const NAZAR_TEX = canvasTex(240, 263, () => {});
{ const im = new Image(); im.onload = () => { NAZAR_TEX.userData.x.drawImage(im, 0, 0, 240, 263); NAZAR_TEX.needsUpdate = true; }; im.src = NAZAR_IMG; }

/* ---------- Hanging signs over each team's area ---------- */
function buildSigns() {
  for (const z of ZONES) {
    if (z.small || !z.labelAt) continue;
    const t = signTex(z.name, { size: 48, fg: "#ffffff", bg: z.col }), h = 5, w = Math.min(h * signAspect(t), (z.labelRect[2] - z.labelRect[0]) * .8);
    const [x, y] = z.labelAt, zz = CEIL - 12;
    const m = panel(t, x, y, zz, w, w / signAspect(t), "S", { both: true });
    line(LIT, [x - w / 2 + 1, y, zz + w / signAspect(t) / 2], [x - w / 2 + 1, y, CEIL]); line(LIT, [x + w / 2 - 1, y, zz + w / signAspect(t) / 2], [x + w / 2 - 1, y, CEIL]);
    // the back of the sign says the same thing
    const m2 = m.clone(); m2.rotation.y = Math.PI; m2.position.z -= .05; scene3.add(m2); m.position.z += .05;
  }
  const rec = signTex("Reception", { size: 48, fg: "#ffffff", bg: "#b07a4a" }), pan = signTex("Pantry", { size: 48, fg: "#ffffff", bg: "#b07a4a" });
  for (const [t, x, y] of [[rec, (RECEPTION[0] + RECEPTION[2]) / 2 + 14, RECEPTION[3] - 18], [pan, (PANTRY[0] + PANTRY[2]) / 2, PANTRY[3] - 10]]) {
    const h = 5, w = h * signAspect(t); const m = panel(t, x, y, CEIL - 12, w, h, "S"); const m2 = m.clone(); m2.rotation.y = Math.PI; m2.position.z -= .05; scene3.add(m2);
    line(LIT, [x - w / 2 + 1, y, CEIL - 9.5], [x - w / 2 + 1, y, CEIL]); line(LIT, [x + w / 2 - 1, y, CEIL - 9.5], [x + w / 2 - 1, y, CEIL]);
  }
}

/* is a hanging sign this wide, centred at x,y, clear of every room, pillar and outside wall? alongX: it spans x */
const SIGN_SPOTS = [];   // hanging signs, so the baubles keep clear of them
function spanClear(x, y, w, alongX) {
  for (let s = -w / 2 - 1.5; s <= w / 2 + 1.51; s += .5) {
    const px = alongX ? x + s : x, py = alongY(alongX) ? y + s : y;
    if (!onFloor(px, py)) return false;
    if (ROOMS.some(r => px > r.x0 - 2.2 && px < r.x1 + 2.2 && py > r.y0 - 2.2 && py < r.y1 + 2.2)) return false;
  }
  return true;
}
const alongY = alongX => !alongX;
/* ---------- Signposts where the walkways meet: which way to each part of the office ---------- */
function wayTex(lines) {
  const size = 40, lh = size * 1.45, pad = 22, meas = document.createElement("canvas").getContext("2d"); meas.font = `400 ${size}px ${FONT}`;
  const w = Math.ceil(Math.max(...lines.map(([, t]) => meas.measureText(t).width)) + size * 1.6 + pad * 2), h = Math.ceil(lines.length * lh + pad * 1.2);
  return canvasTex(w, h, x => {
    x.fillStyle = "#2b2b2d"; x.fillRect(0, 0, w, h);
    x.font = `400 ${size}px ${FONT}`; x.textBaseline = "middle";
    lines.forEach(([k, t], i) => {
      const y = pad * .6 + lh * (i + .5);
      // an arrow drawn by hand, pointing the way (0 is straight ahead, then clockwise in eighths)
      x.save(); x.translate(pad + size * .5, y); x.rotate(k * Math.PI / 4); x.fillStyle = "#ffd27a";
      x.beginPath(); x.moveTo(0, -size * .45); x.lineTo(size * .36, -size * .05); x.lineTo(size * .12, -size * .05); x.lineTo(size * .12, size * .42); x.lineTo(-size * .12, size * .42); x.lineTo(-size * .12, -size * .05); x.lineTo(-size * .36, -size * .05); x.closePath(); x.fill(); x.restore();
      x.fillStyle = "#ffffff"; x.fillText(t, pad + size * 1.4, y);
    });
  });
}
function buildWaySigns() {
  const places = [...ZONES.filter(z => z.labelAt && !z.small).map(z => [z.name, ...z.labelAt]), ["Reception", (RECEPTION[0] + RECEPTION[2]) / 2, (RECEPTION[1] + RECEPTION[3]) / 2], ["Pantry", (PANTRY[0] + PANTRY[2]) / 2, (PANTRY[1] + PANTRY[3]) / 2]];
  // where two walkways cross
  const spots = [];
  for (let i = 0; i < WALKWAYS.length; i++) for (let j = i + 1; j < WALKWAYS.length; j++) {
    const [a0, b0, c0, d0] = WALKWAYS[i], [a1, b1, c1, d1] = WALKWAYS[j], x0 = Math.max(a0, a1), x1 = Math.min(c0, c1), y0 = Math.max(b0, b1), y1 = Math.min(d0, d1);
    if (x1 > x0 - 1 && y1 > y0 - 1) { const x = (x0 + x1) / 2, y = (y0 + y1) / 2; if (!spots.some(p => Math.hypot(p[0] - x, p[1] - y) < 40)) spots.push([x, y]); }
  }
  for (const [jx, jy] of spots) for (const [face, dx, dy] of [["S", 0, -1], ["N", 0, 1], ["E", -1, 0], ["W", 1, 0]]) {
    // the sign hangs just before the crossing, for people walking up to it this way
    const x = jx - dx * 16, y = jy - dy * 16;
    if (!onWalkway(x - .5, y - .5, x + .5, y + .5)) continue;
    // what you'd see looking this way: the nearest few places, each with an arrow relative to you
    const seen = new Set(), lines = [];
    for (const [n, px, py] of places.map(p => [...p, Math.hypot(p[1] - x, p[2] - y)]).sort((a, b) => a[3] - b[3])) {
      if (seen.has(n) || Math.hypot(px - x, py - y) < 30) continue;
      const vx = px - x, vy = py - y, ahead = vx * dx + vy * dy, right = vx * -dy + vy * dx;
      const k = (Math.round(Math.atan2(right, ahead) / (Math.PI / 4)) + 8) % 8;
      if (k === 4) continue;                       // behind you: the sign on the other side says so
      seen.add(n); lines.push([k, n]); if (lines.length >= 3) break;
    }
    if (!lines.length) continue;
    // as wide as its words, but never wider than the walkway it hangs over (the pillars stand at the edges)
    const cross = Math.max(...WALKWAYS.filter(([a, b2, c, d2]) => x >= a && x <= c && y >= b2 && y <= d2).map(([a, b2, c, d2]) => dy ? c - a : d2 - b2), 0);
    let t = wayTex(lines), w = Math.min((3.1 * lines.length + 1.4) * signAspect(t), Math.max(10, cross - 3));
    // shrink it until nothing (a room's glass and header, a pillar, an outside wall) cuts through it; if that can't be done, leave it out
    while (w > 10 && !spanClear(x, y, w, !!dy)) w -= 1;
    if (!spanClear(x, y, w, !!dy)) continue;
    const h = w / signAspect(t), z = CEIL - 9 - h / 2;
    SIGN_SPOTS.push([x, y, w / 2 + 6]);
    panel(t, x, y, z, w, h, face);
    const px = dy ? w / 2 - 1 : 0, py = dx ? w / 2 - 1 : 0;
    line(LIT, [x - px, y - py, z + h / 2], [x - px, y - py, CEIL]); line(LIT, [x + px, y + py, z + h / 2], [x + px, y + py, CEIL]);
  }
}

/* ---------- Outside: a winter evening, the city, and snow ---------- */
let snow = null, bulbs = null;
function buildOutside() {
  const sky = canvasTex(1024, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2b3a6b"); gr.addColorStop(.7, "#6b7fb8"); gr.addColorStop(1, "#c9b7c9"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const r = mulberry(12);
    for (let i = 0; i < 60; i++) { x.fillStyle = "rgba(255,255,255,.8)"; x.fillRect(r() * w, r() * h * .45, 2, 2); }
    let bx = 0;
    while (bx < w) { const bw = 30 + r() * 60, bh = 50 + r() * 140; x.fillStyle = ["#2a2f4a", "#323857", "#262b44"][Math.floor(r() * 3)]; x.fillRect(bx, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h - 6; yy += 12) for (let xx = bx + 5; xx < bx + bw - 6; xx += 10) if (r() < .45) { x.fillStyle = r() < .2 ? "#ffd95c" : "#f6d9a0"; x.fillRect(xx, yy, 4, 5); }
      bx += bw + 2; }
  });
  sky.wrapS = T3.RepeatWrapping;
  const mk = (x, y, w, h, face, rep) => { const t = sky.clone(); t.needsUpdate = true; t.repeat.set(rep, 1); const m = panel(t, x, y, h / 2 - 30, w, h, face); m.material.fog = false; };
  mk(WX / 2, -160, 2200, 420, "S", 3);
  mk(WX + 160, WY / 2, 2400, 420, "W", 3);
  mk(pw(888, 0)[0], SOUTH_GLASS + 160, 900, 420, "N", 1.2);
  // snow falling just outside the windows
  const N = 1600, pos = new Float32Array(N * 3), r = mulberry(5);
  for (let i = 0; i < N; i++) {
    const side = i % 5, north = side < 2, south = side === 4;
    const x = south ? pw(805, 0)[0] - 40 + r() * 280 : north ? r() * (WX + 100) - 50 : WX + 6 + r() * 120;
    const y = south ? SOUTH_GLASS + 6 + r() * 120 : north ? -6 - r() * 120 : r() * (WY + 100) - 50;
    pos[i * 3] = x; pos[i * 3 + 1] = r() * 90 - 20; pos[i * 3 + 2] = y;
  }
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3));
  snow = new T3.Points(geo, new T3.PointsMaterial({ color: "#ffffff", size: 1.1, sizeAttenuation: true, fog: false, map: DOT_TEX, transparent: true, alphaTest: .3, depthWrite: false }));
  scene3.add(snow);
}
function buildBulbs() {
  const N = BULB_PTS.length, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  BULB_PTS.forEach(([x, y, z], i) => { pos[i * 3] = x; pos[i * 3 + 1] = z; pos[i * 3 + 2] = y; });
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("color", new T3.BufferAttribute(col, 3));
  bulbs = new T3.Points(geo, new T3.PointsMaterial({ size: 1, vertexColors: true, sizeAttenuation: true, map: DOT_TEX, transparent: true, alphaTest: .3, depthWrite: false }));
  scene3.add(bulbs);
  // stars on top of the trees
  for (const [x, y, z, s] of TREE_STARS) {
    const t = canvasTex(128, 128, (c) => { c.translate(64, 64); c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 26 : 58; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fillStyle = "#f2c230"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#3a3a3c"; c.stroke(); });
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: t })); sp.position.copy(V(x, y, z)); sp.scale.set(s * 2, s * 2, 1); scene3.add(sp);
  }
}
const DOT_TEX = canvasTex(32, 32, c => { c.beginPath(); c.arc(16, 16, 14, 0, 7); c.fillStyle = "#ffffff"; c.fill(); });
const BULB_COLS = ["#ee6f6a", "#ffd95c", "#7cc7f2", "#7bd389", "#f6a6c9"].map(h => new T3.Color(h));
function twinkle(now) {
  if (!bulbs) return;
  const a = bulbs.geometry.attributes.color, step = Math.floor(now / 600);
  if (twinkle.step === step) return; twinkle.step = step;
  for (let i = 0; i < a.count; i++) { const c = BULB_COLS[i % 5], on = reduceMotion || (step + i) % 3 !== 0, k = on ? 1 : .35; a.setXYZ(i, c.r * k, c.g * k, c.b * k); }
  a.needsUpdate = true;
}
function fallSnow(dt) {
  if (!snow || reduceMotion) return;
  const p = snow.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (4 + (i % 7)); if (y < -20) y += 90; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(y * .1 + i) * dt * .6); }
  p.needsUpdate = true;
}


/* ---------- Put it all together ---------- */
function buildOffice() {
  buildShell();
  ROOMS.forEach(buildRoom);
  DESK_RUNS.forEach(buildRun);
  DESKS.forEach(buildDesk);
  buildFurniture();
  buildWallThings();
  buildSigns();
  buildWaySigns();
  buildDecor3();
  buildOutside();
  const lit = finish(LIT, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }));
  finish(FLAT, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide }));
  const lg = new T3.BufferGeometry(); lg.setAttribute("position", new T3.Float32BufferAttribute(LIT.l, 3));
  const ink = new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: "#4a4a4e", transparent: true, opacity: .55 })); ink.matrixAutoUpdate = false; scene3.add(ink);
  // all the glass in one see-through mesh
  const G = Builder(); for (const [a, b, c, d] of GLASS) quad(G, a, b, c, d, "#cfe3ee");
  const glass = finish(G, new T3.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .22, depthWrite: false, side: T3.DoubleSide }));
  glass.renderOrder = 2;
  buildBulbs();
  return lit;
}
