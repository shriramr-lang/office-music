/* ---------- The world: Plum's office, from the April 2026 layout ----------
   Everything is placed in the layout's own page coordinates and scaled by PS. The north wing (CS, Sales,
   the cabins) sits above the main floor, behind a wall along y = 302 with one opening into Collab / deep
   work. Desks are long straight runs as on the plan; only a few chairs are drawn on each. x runs right
   along the plan, y down it, z up. */
const PS = 1.2, PX0 = 393, PY0 = 75;
const pw = (x, y) => [(x - PX0) * PS, (y - PY0) * PS];
const prect = (x0, y0, x1, y1) => { const [a, b] = pw(x0, y0), [c, d] = pw(x1, y1); return [a, b, c, d]; };
const WX = 716, WY = 933;

const FLOOR = [[558, 75], [989, 75], [989, 622], [971, 622], [971, 852], [805, 852], [805, 793], [840, 793], [840, 715], [494, 715], [494, 849], [393, 849], [393, 546], [442, 546], [442, 432], [454, 432], [454, 411], [393, 411], [393, 294], [488, 294], [488, 302], [558, 302]].map(p => pw(...p));
const FLOORS = [FLOOR];
// outer walls with windows: the north side, the east side, and the far south wall of the Engineering wing
const SOUTH_GLASS = pw(805, 852)[1];
function windowWall(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return (Math.abs(dy) < .01 && a[1] < 1) || (Math.abs(dx) < .01 && a[0] > WX - 2) || (Math.abs(dy) < .01 && Math.abs(a[1] - SOUTH_GLASS) < .5);
}

/* Open areas: no glass walls. open: the sides you walk in from. */
const AREAS = [
  ["North pantry", 558, 78, 624, 111, "pantry"], ["North reception", 559, 233, 609, 302, "reception"], ["North collab", 860, 146, 901, 213, "collab"],
  ["Main reception", 395, 296, 488, 374, "reception"], ["Copier nook", 442, 432, 475, 459, "nook"], ["Main pantry", 694, 548, 776, 602, "pantry"],
  ["Collab / deep work", 912, 302, 988, 392, "collab"], ["Lounge collab", 395, 615, 469, 635, "collab"],
].map(([name, a, b, c, d, kind]) => ({ name, kind, rect: prect(a, b, c, d) }));
const areaRect = n => AREAS.find(a => a.name === n).rect;
const RECEPTION = areaRect("Main reception"), PANTRY = areaRect("Main pantry"), NPANTRY = areaRect("North pantry"), NRECEPTION = areaRect("North reception");

// the main walkways, kept clear of desks, columns and furniture
const WALKWAYS = [[455, 392, 985, 412], [475, 392, 494, 850], [673, 412, 692, 695], [776, 412, 797, 618], [873, 412, 893, 618], [673, 602, 984, 619],
  [609, 234, 915, 250], [609, 112, 623, 250], [609, 130, 988, 138], [577, 338, 596, 392], [841, 697, 858, 838], [841, 697, 970, 715],
  [902, 186, 916, 302], [839, 621, 860, 697], [922, 282, 937, 394], [902, 280, 944, 302], [470, 374, 487, 394], [494, 697, 841, 715]]
  .map(r => prect(...r));
const onWalkway = (x0, y0, x1, y1, pad = 0) => WALKWAYS.some(([a, b, c, d]) => x1 > a - pad && x0 < c + pad && y1 > b - pad && y0 < d + pad);

/* Rooms: glass with concrete pillars and a door. door: side, then where along it (-1 left or top end,
   1 right or bottom end, 0 the middle). kind: meet, booth, cabin, odc, lounge, or solid (closed). */
const ROOMS = [
  ["Server room", "Server room", 559, 131, 600, 164, "E", 0, "solid"],
  ["Cashew", "Manager cabin", 559, 165, 609, 196, "E", 0, "cabin"],
  ["Olive", "4P meeting room", 559, 197, 609, 232, "E", 0, "meet"],
  ["Acorn", "4P meeting room", 609, 250, 648, 302, "N", -1, "meet"],
  ["Shaft", "Shaft", 648, 250, 662, 302, "", 0, "solid"],
  ["Papaya", "6P meeting room", 663, 250, 708, 302, "N", -1, "meet"],
  ["Watermelon", "10P meeting room", 708, 250, 782, 302, "N", 1, "meet"],
  ["Berry", "4P meeting room", 876, 82, 914, 123, "S", -1, "meet"],
  ["Fig", "HR cabin", 914, 82, 967, 123, "S", -1, "cabin"],
  ["Avocado", "2P meeting room", 395, 375, 454, 410, "E", 0, "meet"],
  ["Almond", "6P meeting room", 489, 302, 543, 353, "W", 1, "meet"],
  ["Walnut", "2P meeting room", 489, 354, 543, 391, "W", -1, "meet"],
  ["Recliner area", "Recliner area", 544, 302, 596, 338, "S", 1, "lounge"],
  ["Standing booth", "Standing booth", 544, 338, 576, 365, "E", 0, "booth"],
  ["Standing booth", "Standing booth", 544, 366, 576, 391, "E", 0, "booth"],
  ["Sesame A", "Phone booth", 495, 412, 522, 451, "N", 0, "booth"],
  ["Sesame B", "Phone booth", 522, 412, 548, 451, "N", 0, "booth"],
  ["Sesame C", "Phone booth", 549, 412, 575, 451, "N", 0, "booth"],
  ["Store room", "Store room", 576, 412, 600, 451, "", 0, "solid"],
  ["Blueberry", "4P meeting room", 601, 413, 672, 459, "E", 1, "meet"],
  ["Finance bay", "10P ODC", 495, 452, 599, 504, "W", 1, "odc"],
  ["People Success bay", "11P ODC", 495, 504, 599, 557, "W", -1, "odc"],
  ["Pumpkin", "18P board room", 601, 461, 672, 606, "E", 1, "meet"],
  ["Flax A", "Standing booth", 442, 460, 475, 486, "E", 0, "booth"],
  ["Flax B", "Standing booth", 442, 487, 475, 513, "E", 0, "booth"],
  ["Flax C", "Standing booth", 442, 514, 475, 540, "E", 0, "booth"],
  ["Flax D", "Standing booth", 442, 540, 475, 567, "E", 0, "booth"],
  ["Standing booth", "Standing booth", 442, 567, 475, 594, "E", 0, "booth"],
  ["Broccoli", "4P meeting room", 395, 547, 443, 594, "S", -1, "meet"],
  ["Sesame D", "Standing booth", 694, 413, 724, 442, "W", 0, "booth"],
  ["Orange", "4P meeting room", 725, 413, 775, 462, "N", 1, "meet"],
  ["Spinach", "2P meeting room", 694, 444, 724, 495, "W", -1, "meet"],
  ["Kale", "2P meeting room", 725, 464, 775, 495, "E", 1, "meet"],
  ["Jackfruit", "8P meeting room", 694, 495, 775, 547, "E", -1, "meet"],
  ["Sesame E", "Phone booth", 617, 607, 643, 635, "W", 0, "booth"],
  ["Sesame F", "Phone booth", 644, 607, 672, 635, "E", 0, "booth"],
].map(([name, seats, a, b, c, d, door, dpos, kind], i) => { const [x0, y0, x1, y1] = prect(a, b, c, d); return { n: i + 1, name, seats, x0, y0, x1, y1, door, dpos, kind }; });

// the wall between the two wings, along y = 302, with the opening into Collab / deep work left clear
const WING_WALL = [[558, 912], [944, 989]].map(([a, b]) => [pw(a, 302)[0], pw(b, 302)[0]]), WING_Y = pw(0, 302)[1];
const WING_GAP = [pw(912, 0)[0], pw(944, 0)[0]];

// big concrete columns: only in the north wing on the April plan
const PILLARS = [[655, 114], [655, 265], [812, 114], [812, 265], [969, 114], [969, 265]].map(p => pw(...p));

/* Desk runs, as on the plan. dir NS: long north to south, people on the E and W sides; EW: long east to
   west, people on N and S. sides: which side each team sits on (a pair splits that side down its length).
   n: desks along each side. c: chairs drawn on each side. */
const TEAMK = { CS: "CS", SA: "Sales", AM: "Account managers", PB: "Plum Business", IP: "Insurance Partnerships", MK: "Marketing", PP: "Plum Personal", HW: "Health & Wellness", EPD: "Engineering, Product & Design", FO: "Founders' Office", PSIT: "PS + IT" };
const DESK_RUNS = [
  [[624, 78, 633, 129], { E: "CS" }, 3, 1], [[655, 78, 672, 129], { E: "CS", W: "CS" }, 3, 1], [[694, 78, 711, 129], { E: "CS", W: "CS" }, 3, 1],
  [[733, 78, 750, 129], { E: "CS", W: "CS" }, 3, 1], [[772, 78, 789, 129], { E: "CS", W: "CS" }, 3, 1], [[811, 78, 828, 129], { E: "CS", W: "CS" }, 3, 1],
  [[850, 78, 859, 129], { W: "SA" }, 3, 1],
  [[626, 147, 635, 233], { E: "CS" }, 5, 1], [[656, 147, 674, 233], { E: "CS", W: "CS" }, 5, 1], [[695, 147, 713, 233], { W: "CS", E: "SA" }, 5, 1],
  [[734, 147, 752, 233], { E: "SA", W: "SA" }, 5, 1], [[773, 147, 791, 233], { E: "SA", W: "SA" }, 5, 1], [[812, 147, 830, 233], { E: "SA", W: "SA" }, 5, 1],
  [[849, 150, 857, 215], { W: "SA" }, 4, 1],
  [[782, 250, 791, 302], { E: "SA" }, 3, 1], [[813, 250, 830, 302], { E: "SA", W: "SA" }, 3, 1], [[852, 250, 869, 302], { E: "SA", W: "SA" }, 3, 1], [[891, 250, 900, 302], { W: "SA" }, 3, 1],
  [[903, 139, 988, 148], { N: "SA" }, 5, 1], [[904, 166, 988, 184], { N: "SA", S: "SA" }, 5, 1], [[919, 208, 987, 226], { N: "SA", S: "FO" }, 4, 1],
  [[917, 254, 951, 271], { N: "SA", S: "SA" }, 2, 1], [[950, 293, 985, 302], { N: "FO" }, 2, 1],
  [[597, 302, 607, 392], { E: "AM" }, 6, 2], [[632, 302, 652, 392], { E: "AM", W: "AM" }, 6, 2], [[676, 302, 696, 392], { E: "AM", W: "AM" }, 6, 2],
  [[721, 302, 741, 392], { E: "AM", W: "AM" }, 6, 2], [[766, 302, 786, 392], { E: "AM", W: "AM" }, 6, 2], [[811, 302, 831, 392], { E: "AM", W: "AM" }, 6, 2],
  [[856, 302, 876, 392], { W: "AM", E: ["PB", "AM"] }, 6, 2], [[901, 302, 911, 392], { W: "PB" }, 6, 2],
  [[798, 412, 873, 422], { S: "AM" }, 5, 1], [[798, 447, 873, 467], { N: "AM", S: "AM" }, 5, 1], [[798, 492, 873, 512], { N: "AM", S: "AM" }, 5, 1], [[798, 537, 873, 557], { N: "AM", S: "AM" }, 5, 1],
  [[893, 437, 939, 457], { N: "IP", S: "IP" }, 3, 1], [[893, 482, 984, 502], { N: "IP", S: "AM" }, 6, 2], [[893, 527, 984, 547], { N: "AM", S: "MK" }, 6, 2, { S: 4 }], [[893, 572, 984, 592], { N: "MK", S: "MK" }, 6, 2, { N: 4, S: 4 }],
  [[495, 559, 599, 569], { S: "PSIT" }, 7, 2], [[494, 594, 599, 613], { N: "PP", S: "PP" }, 7, 2], [[494, 639, 599, 658], { N: "PP", S: "PP" }, 7, 2], [[494, 683, 599, 693], { N: "PP" }, 7, 2],
  [[601, 636, 610, 696], { E: "PP" }, 4, 1],
  [[636, 636, 656, 696], { E: "EPD", W: "EPD" }, 4, 1], [[692, 621, 702, 696], { E: "EPD" }, 5, 1], [[728, 621, 747, 696], { E: "EPD", W: "EPD" }, 5, 1],
  [[772, 636, 792, 696], { E: "EPD", W: "EPD" }, 4, 1], [[817, 621, 837, 696], { E: "EPD", W: "EPD" }, 5, 1], [[862, 621, 882, 696], { W: "EPD", E: "HW" }, 5, 1],
  [[907, 621, 927, 696], { E: "HW", W: "HW" }, 5, 1], [[958, 636, 968, 696], { W: "HW" }, 4, 1],
  [[859, 716, 963, 726], { S: "EPD" }, 7, 2], [[859, 751, 963, 770], { N: "EPD", S: "EPD" }, 7, 2], [[859, 796, 948, 816], { N: "EPD", S: "EPD" }, 6, 2], [[859, 841, 963, 851], { N: "EPD" }, 7, 2],
  [[805, 797, 835, 807], { S: "EPD" }, 2, 1], [[805, 841, 849, 851], { N: "EPD" }, 3, 1],
  [[395, 655, 469, 675], { N: "CS", S: "CS" }, 5, 1], [[395, 700, 469, 719], { N: "CS", S: "CS" }, 5, 1], [[395, 746, 469, 766], { N: "CS", S: "CS" }, 5, 1],
  [[395, 791, 469, 801], { N: "CS" }, 5, 1], [[395, 836, 469, 846], { N: "CS" }, 5, 1],
].map(([r, sides, n, c, cs], i) => {
  const [x0, y0, x1, y1] = prect(...r), ns = (r[3] - r[1]) > (r[2] - r[0]);
  for (const k in sides) sides[k] = [].concat(sides[k]).map(t => TEAMK[t]);
  return { i, x0, y0, x1, y1, dir: ns ? "NS" : "EW", sides, n, c, cs: cs || {} };
});
const TEAM_COL = { "CS": "#e8457d", "Sales": "#6b4fe0", "Account managers": "#2ea043", "Plum Business": "#d22b2b", "Insurance Partnerships": "#f0643c", "Marketing": "#2b2b2e",
  "Plum Personal": "#a3262e", "Health & Wellness": "#2bb7da", "Engineering, Product & Design": "#f29b17", "Founders' Office": "#3fb950", "PS + IT": "#b8860b", "Collab": "#c7b04a", "Collab / deep work": "#9aa0a6" };

/* Each team's areas: the half of a run they sit at and the strip where their chairs go. Strips close to
   each other make one bay, with one tint and one sign. */
const CHAIR_GAP = 12;
const runSide = (R, side, a = 0, b = 1) => {
  const ns = R.dir === "NS", mid = ns ? (R.x0 + R.x1) / 2 : (R.y0 + R.y1) / 2, double = Object.keys(R.sides).length > 1;
  const L0 = ns ? R.y0 : R.x0, L1 = ns ? R.y1 : R.x1, s0 = L0 + (L1 - L0) * a, s1 = L0 + (L1 - L0) * b;
  if (side === "E") return [double ? mid : R.x0, s0, R.x1 + CHAIR_GAP, s1];
  if (side === "W") return [R.x0 - CHAIR_GAP, s0, double ? mid : R.x1, s1];
  if (side === "S") return [s0, double ? mid : R.y0, s1, R.y1 + CHAIR_GAP];
  return [s0, R.y0 - CHAIR_GAP, s1, double ? mid : R.y1];
};
const ZONES = [];
{
  const strips = [];
  for (const R of DESK_RUNS) for (const [side, teams] of Object.entries(R.sides)) teams.forEach((t, k) => strips.push({ t, r: runSide(R, side, k / teams.length, (k + 1) / teams.length) }));
  const near = (a, b, g) => a[0] < b[2] + g && b[0] < a[2] + g && a[1] < b[3] + g && b[1] < a[3] + g;
  for (const t of new Set(strips.map(s => s.t))) {
    const mine = strips.filter(s => s.t === t).map(s => s.r), seen = new Set();
    for (let i = 0; i < mine.length; i++) {
      if (seen.has(i)) continue;
      const bay = [i]; seen.add(i);
      for (let q = 0; q < bay.length; q++) for (let j = 0; j < mine.length; j++) if (!seen.has(j) && near(mine[bay[q]], mine[j], 14)) { seen.add(j); bay.push(j); }
      const rects = bay.map(k => mine[k]), area = rects.reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0);
      ZONES.push({ name: t, col: TEAM_COL[t], rects, small: area < 1800 });
    }
  }
  // the open collab corners
  for (const [n, label] of [["North collab", "Collab"], ["Collab / deep work", "Collab / deep work"], ["Lounge collab", "Lounge"]])
    ZONES.push({ name: label, col: TEAM_COL[label] || TEAM_COL.Collab, rects: [areaRect(n)], collab: true, small: label === "Lounge" });
}
const zoneFor = (t, x, y) => ZONES.filter(z => z.name === t).sort((a, b) => Math.min(...a.rects.map(r => Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - y))) - Math.min(...b.rects.map(r => Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - y))))[0];

/* Seats: only the chairs in the plan's last column are drawn, spread along the run and staggered so the
   two sides don't line up. Each seat is a "desk": a monitor and a chair on the bench. */
const DESKS = [];
for (const R of DESK_RUNS) {
  const ns = R.dir === "NS", L0 = ns ? R.y0 : R.x0, L = (ns ? R.y1 : R.x1) - L0, slot = L / R.n;
  const sides = Object.entries(R.sides), double = sides.length > 1;
  sides.forEach(([side, teams], si) => {
    const off = si === 0 ? .25 : .75;
    // the whole of Marketing sits together, so its benches get a chair for each of them
    const C = R.cs[side] || R.c;
    for (let k = 0; k < C; k++) {
      const s = Math.min(R.n - 1, Math.round((k + off) * R.n / C)), u = L0 + slot * (s + .5);
      const team = teams[Math.min(teams.length - 1, Math.floor((s + .5) / R.n * teams.length))];
      const f = { E: "W", W: "E", N: "S", S: "N" }[side];                       // which way the sitter faces
      const edge = side === "E" ? R.x1 : side === "W" ? R.x0 : side === "S" ? R.y1 : R.y0;
      const x = ns ? edge + (side === "E" ? -7 : 7) : u, y = ns ? u : edge + (side === "S" ? -7 : 7);
      // a chair that would stick into a walkway is tucked further under the bench
      const Ld = deskSpace(x, y, f); let tuck = -14;
      while (tuck < -4) { const [cx, cy] = Ld(0, tuck); if (!onWalkway(cx - 4, cy - 4, cx + 4, cy + 4)) break; tuck += 1; }
      DESKS.push({ x, y, f, w: Math.min(slot, 24), run: R, side, back: double, bar: R.i, i: k, tuck, tight: tuck > -10, item: DESKS.length % 3 === 0, zone: zoneFor(team, x, y), team, L: Ld });
    }
  });
}
DESKS.forEach((d, i) => { d.id = i; const [px, py] = d.L(0, Math.min(-11, d.tuck - 1)); d.px = px; d.py = py; d.seed = 9001 + i * 37; });
// two runs back to back across a narrow aisle: where two seats would put people in each other's laps,
// the second seat stays empty with its chair pushed in
DESKS.forEach((d, i) => { if (d.tight) return; for (let j = 0; j < i; j++) { const e = DESKS[j]; if (!e.tight && Math.hypot(d.px - e.px, d.py - e.py) < 16) { d.tight = true; d.tuck = Math.max(d.tuck, -6); break; } } });

/* ---------- Walking: a grid over the floor, blocked by walls and furniture ---------- */
const CELL = 4, GW = Math.ceil(WX / CELL), GH = Math.ceil(WY / CELL);
const blocked = new Uint8Array(GW * GH);
function inPolyXY(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const onFloor = (x, y) => FLOORS.some(f => inPolyXY(x, y, f));
function blockRect(x0, y0, x1, y1) {
  for (let gy = Math.max(0, Math.floor(y0 / CELL)); gy <= Math.min(GH - 1, Math.floor(y1 / CELL)); gy++)
    for (let gx = Math.max(0, Math.floor(x0 / CELL)); gx <= Math.min(GW - 1, Math.floor(x1 / CELL)); gx++) blocked[gy * GW + gx] = 1;
}
function clearRect(x0, y0, x1, y1) {
  for (let gy = Math.max(0, Math.floor(y0 / CELL)); gy <= Math.min(GH - 1, Math.floor(y1 / CELL)); gy++)
    for (let gx = Math.max(0, Math.floor(x0 / CELL)); gx <= Math.min(GW - 1, Math.floor(x1 / CELL)); gx++) if (onFloor(gx * CELL + 2, gy * CELL + 2)) blocked[gy * GW + gx] = 0;
}
function buildGrid() {
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const x = gx * CELL + CELL / 2, y = gy * CELL + CELL / 2;
    // a cell counts as floor only when its whole area is inside, so you can't brush through a wall
    blocked[gy * GW + gx] = [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].every(([a, b]) => onFloor(x + a, y + b)) ? 0 : 1;
  }
  for (const r of ROOMS) {
    const t = 2;
    blockRect(r.x0 - 1, r.y0 - 1, r.x1 + 1, r.y0 + t); blockRect(r.x0 - 1, r.y1 - t, r.x1 + 1, r.y1 + 1);
    blockRect(r.x0 - 1, r.y0 - 1, r.x0 + t, r.y1 + 1); blockRect(r.x1 - t, r.y0 - 1, r.x1 + 1, r.y1 + 1);
    if (r.kind === "solid" || !r.door) { blockRect(r.x0, r.y0, r.x1, r.y1); continue; }
    const d = doorOf(r);
    clearRect(d.x0, d.y0, d.x1, d.y1);
    for (const t of r.tables || (r.table ? [r.table] : [])) blockRect(...t.box);
  }
  // the wall between the wings: solid but for the opening into Collab / deep work
  for (const [a, b] of WING_WALL) blockRect(a - 1, WING_Y - 2, b + 1, WING_Y + 2);
  for (const R of DESK_RUNS) blockRect(R.x0, R.y0, R.x1, R.y1);
  for (const [x, y] of PILLARS) blockRect(x - 5, y - 5, x + 5, y + 5);
  for (const f of FURNITURE) if (f.block) blockRect(...f.block);
  // fill the slivers between furniture you could step into and get stuck in: any open cell without
  // enough open neighbours is closed off, twice over
  for (let pass = 0; pass < 2; pass++) {
    const shut = [];
    for (let gy = 1; gy < GH - 1; gy++) for (let gx = 1; gx < GW - 1; gx++) {
      const i = gy * GW + gx; if (blocked[i]) continue;
      let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!blocked[i + dy * GW + dx]) n++;
      const across = (!blocked[i - 1] && !blocked[i + 1]) || (!blocked[i - GW] && !blocked[i + GW]);
      if (n < 5 && !across) shut.push(i);
    }
    shut.forEach(i => { blocked[i] = 1; });
  }
}
// the gap in a room's wall, as a rectangle that crosses the wall
function doorOf(r) {
  const along = r.door === "N" || r.door === "S", L = along ? r.x1 - r.x0 : r.y1 - r.y0, w = Math.min(18, L - 6);
  // a door at one end sits just in from the corner
  const off = (r.dpos || 0) * Math.max(0, L / 2 - w / 2 - 3);
  const cx = (r.x0 + r.x1) / 2 + (along ? off : 0), cy = (r.y0 + r.y1) / 2 + (along ? 0 : off);
  if (r.door === "N") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y0 - 4, y1: r.y0 + 4, side: "N" };
  if (r.door === "S") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y1 - 4, y1: r.y1 + 4, side: "S" };
  if (r.door === "W") return { x0: r.x0 - 4, x1: r.x0 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "W" };
  return { x0: r.x1 - 4, x1: r.x1 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "E" };
}
const free = (x, y) => { const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL); return gx >= 0 && gy >= 0 && gx < GW && gy < GH && !blocked[gy * GW + gx]; };
const canStand = (x, y, r = 2.2) => free(x - r, y - r) && free(x + r, y - r) && free(x - r, y + r) && free(x + r, y + r);
// shortest walk on the grid (A*, eight ways), then straightened where the way is clear
// how close a grid cell is to something solid: paths keep to the middle of an aisle, not its edge
let HUG = null;
function hug(j) {
  if (!HUG) { HUG = new Uint8Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= GW || b >= GH || blocked[b * GW + a]) n = Math.max(n, 3 - Math.max(Math.abs(dx), Math.abs(dy))); } HUG[y * GW + x] = n; } }
  return HUG[j] * .9;
}
// a cell's middle can sit too close to a wall for you to stand there: find the nearest spot in it that you can
function cellStand(x, y) {
  if (canStand(x, y)) return [x, y];
  for (let r = .5; r <= 3; r += .5) for (let a = 0; a < 8; a++) { const px = x + Math.cos(a * Math.PI / 4) * r, py = y + Math.sin(a * Math.PI / 4) * r; if (canStand(px, py)) return [px, py]; }
  return [x, y];
}
function findPath(sx, sy, tx, ty) {
  const s = Math.floor(sy / CELL) * GW + Math.floor(sx / CELL);
  let t = Math.floor(ty / CELL) * GW + Math.floor(tx / CELL);
  if (blocked[t]) { t = nearestFree(tx, ty); if (t < 0) return null; }
  const gS = new Float32Array(GW * GH).fill(Infinity), from = new Int32Array(GW * GH).fill(-1), done = new Uint8Array(GW * GH);
  const heap = [[0, s]], tgx = t % GW, tgy = Math.floor(t / GW), hh = i => Math.hypot(i % GW - tgx, Math.floor(i / GW) - tgy);
  gS[s] = 0;
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  let n = 0;
  while (heap.length && n++ < 80000) {
    const [, i] = pop();
    if (done[i]) continue; done[i] = 1;
    if (i === t) break;
    const x = i % GW, y = Math.floor(i / GW);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const j = ny * GW + nx; if (blocked[j] || done[j]) continue;
      if (dx && dy && (blocked[y * GW + nx] || blocked[ny * GW + x])) continue;   // no cutting corners
      const ng = gS[i] + (dx && dy ? 1.414 : 1) + hug(j);   // keep off walls and desks where there's room
      if (ng < gS[j]) { gS[j] = ng; from[j] = i; push(ng + hh(j), j); }
    }
  }
  if (!done[t]) return null;
  const cells = []; for (let i = t; i >= 0; i = from[i]) { cells.push(i); if (i === s) break; }
  cells.reverse();
  const pts = cells.map(i => cellStand((i % GW) * CELL + CELL / 2, Math.floor(i / GW) * CELL + CELL / 2));
  pts[pts.length - 1] = blocked[Math.floor(ty / CELL) * GW + Math.floor(tx / CELL)] ? pts[pts.length - 1] : [tx, ty];
  // string-pull: skip ahead to the furthest point in a clear straight line
  const out = [[sx, sy]];
  let k = 0;
  while (k < pts.length - 1) { let j = pts.length - 1; while (j > k + 1 && !clearLine(out[out.length - 1], pts[j])) j--; out.push(pts[j]); k = j; }
  return out.slice(1);
}
function nearestFree(x, y) {
  const gx0 = Math.floor(x / CELL), gy0 = Math.floor(y / CELL);
  for (let r = 1; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const gx = gx0 + dx, gy = gy0 + dy; if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
    if (!blocked[gy * GW + gx]) return gy * GW + gx;
  }
  return -1;
}
function clearLine(a, b) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5);
  for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; if (!canStand(x, y, 2.2)) return false; }
  return true;
}
// the most open spot in a rectangle: free to stand on and as far as possible from desks and columns
function openSpot([x0, y0, x1, y1], avoid) {
  let best = null, bd = -1;
  for (let y = y0 + 8; y <= y1 - 8; y += 4) for (let x = x0 + 8; x <= x1 - 8; x += 4) {
    if (!canStand(x, y, 4)) continue;
    const d = Math.min(...avoid.map(([ax, ay]) => Math.hypot(ax - x, (ay - y) * 1.4)), 60) + (y - y0) / (y1 - y0) * 4;
    if (d > bd) { bd = d; best = [x, y]; }
  }
  return best || [(x0 + x1) / 2, (y0 + y1) / 2];
}
// which area a point is in: a room, reception, a pantry, a team's area, or the passage
function zoneAt(x, y) {
  const r = ROOMS.find(o => x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1);
  if (r) return r.name;
  const inR = ([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1;
  if (inR(RECEPTION) || inR(NRECEPTION)) return "Reception";
  if (inR(PANTRY) || inR(NPANTRY)) return "Pantry";
  const z = ZONES.find(z => z.rects.some(rr => inR([rr[0] - 8, rr[1] - 8, rr[2] + 8, rr[3] + 8])));
  return z ? z.name : "Passage";
}
