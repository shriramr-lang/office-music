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
  panel(clk, CLOCK_AT[0], CLOCK_AT[1] + .15, 41, 10, 10, "S", { alpha: true });
  LIVE.push({ tex: clk, every: 15000, draw: (x, w) => {
    x.clearRect(0, 0, w, w); x.beginPath(); x.arc(100, 100, 94, 0, 7); x.fillStyle = "#ffffff"; x.fill(); x.lineWidth = 8; x.strokeStyle = "#2b2b2e"; x.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.fillStyle = "#2b2b2e"; x.fillRect(100 + Math.sin(a) * 78 - 3, 100 - Math.cos(a) * 78 - 3, 6, 6); }
    const d = new Date(), hA = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, mA = d.getMinutes() / 60 * Math.PI * 2;
    x.lineCap = "round"; x.lineWidth = 9; x.beginPath(); x.moveTo(100, 100); x.lineTo(100 + Math.sin(hA) * 46, 100 - Math.cos(hA) * 46); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(100, 100); x.lineTo(100 + Math.sin(mA) * 70, 100 - Math.cos(mA) * 70); x.stroke();
  } });
  EGG3.clock = [CLOCK_AT[0], CLOCK_AT[1] + .3, 41, 10, 10, "x"];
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
    panel(NAZAR_TEX, x, y, 21.6, 7.6, 8.2, face, { alpha: true });
    const [x2, y2] = L(7, .05); panel(NAZAR_TEX, x2, y2, 21.6, 7.6, 8.2, d.f, { alpha: true });
    EGG3.nazar = [x, y, 20.8, 7.5, 7.5, face === "N" || face === "S" ? "x" : "y"];
  }
}
const EGG3 = {};
let REC_DESK = null;
// the nazar battu we sent founders for the business insurance campaign (plumhq.com/nazar)
const NAZAR_IMG = "data:image/png;base64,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";
const NAZAR_TEX = canvasTex(240, 260, () => {});
{ const im = new Image(); im.onload = () => { NAZAR_TEX.userData.x.drawImage(im, 0, 0, 240, 260); NAZAR_TEX.needsUpdate = true; }; im.src = NAZAR_IMG; }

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
