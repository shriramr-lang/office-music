/* ---------- The world: Plum's office, from the February 2026 layout ----------
   Everything is placed in the layout's own page coordinates and scaled by PS. The office is the north
   wing (pantry, cabins, Rollover and Fresh BDR desks) above the main floor (reception, the meeting-room
   block, the board room, the pantry and each team's area). Desks are suggested, not counted: a few
   pods per team, enough to read as that team's area. x runs right along the plan, y down it, z up. */
const PS = 1.2, PX0 = 387, PY0 = 35;
const pw = (x, y) => [(x - PX0) * PS, (y - PY0) * PS];
const prect = (x0, y0, x1, y1) => { const [a, b] = pw(x0, y0), [c, d] = pw(x1, y1); return [a, b, c, d]; };
const WX = 724, WY = 987;

// the floor: one outline, the north wing on top of the main floor, the core (lifts, stairs, AHU) cut out
const FLOOR = [[490, 35], [990, 35], [990, 640], [965, 640], [965, 857], [797, 857], [797, 717], [490, 717], [490, 857], [387, 857], [387, 550], [437, 550], [437, 440], [450, 440], [450, 415], [387, 415], [387, 300], [490, 300]].map(p => pw(...p));
const FLOORS = [FLOOR];
const RECEPTION = prect(387, 302, 450, 395), PANTRY = prect(690, 550, 770, 605), NPANTRY = prect(490, 38, 565, 77), NRECEPTION = prect(490, 215, 547, 300);
// the main walkways: a clear carpet runner from reception to every part of the floor, kept free of desks and columns
const WALKWAYS = [[452, 398, 985, 410], [472, 410, 488, 700], [488, 612, 985, 622], [770, 410, 788, 612], [549, 220, 985, 236], [593, 236, 608, 398], [452, 300, 470, 410], [400, 344, 452, 356]]
  .map(r => { const [a, b, c, d] = prect(...r); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; });
const onWalkway = (x0, y0, x1, y1, pad = 0) => WALKWAYS.some(([a, b, c, d]) => x1 > a - pad && x0 < c + pad && y1 > b - pad && y0 < d + pad);

/* Rooms: glass with concrete pillars, a door on one side. kind: meet (table and chairs), booth (a
   phone booth), cabin (a desk), odc (a team room with desks), solid (a closed room you can't enter). */
const ROOMS = [
  // north wing
  ["Server room", 490, 100, 547, 140, "E", "solid"], ["Manager cabin", 490, 140, 547, 175, "E", "cabin"], ["4P meeting room", 490, 175, 547, 215, "E", "meet"],
  ["4P meeting room", 549, 240, 592, 298, "N", "meet"], ["6P meeting room", 610, 240, 662, 298, "N", "meet"], ["10P meeting room", 662, 240, 745, 298, "N", "meet"],
  ["4P meeting room", 857, 40, 900, 88, "S", "meet"], ["HR cabin", 900, 40, 985, 88, "S", "cabin"],
  // main floor, by reception
  ["2P meeting room", 387, 395, 450, 415, "N", "meet"], ["6P meeting room", 488, 305, 540, 355, "E", "meet"], ["2P meeting room", 488, 355, 540, 395, "E", "meet"],
  // the meeting-room block below the long passage
  ["Phone booth", 490, 412, 517, 445, "S", "booth"], ["Phone booth", 517, 412, 543, 445, "S", "booth"], ["Phone booth", 543, 412, 570, 445, "S", "booth"],
  ["Store room", 570, 412, 600, 445, "S", "solid"], ["4P meeting room", 600, 412, 652, 455, "S", "meet"],
  ["10P ODC 02", 490, 448, 597, 500, "W", "odc"], ["11P ODC 01", 490, 500, 597, 555, "W", "odc"],
  ["18P board room", 600, 460, 667, 610, "E", "meet"],
  ["Standing booth", 667, 412, 700, 445, "S", "booth"], ["4P meeting room", 700, 412, 765, 450, "S", "meet"],
  ["2P meeting room", 667, 455, 715, 500, "W", "meet"], ["2P meeting room", 715, 455, 767, 500, "E", "meet"], ["8P meeting room", 667, 500, 767, 548, "E", "meet"],
  // the column of standing booths and the meeting room on the left
  ["Standing booth", 437, 445, 470, 474, "E", "booth"], ["Standing booth", 437, 474, 470, 503, "E", "booth"], ["Standing booth", 437, 503, 470, 532, "E", "booth"], ["Standing booth", 437, 532, 470, 561, "E", "booth"],
  ["4P meeting room", 387, 552, 437, 600, "E", "meet"],
  // engineering's booths
  ["Standing booth", 797, 720, 830, 752, "E", "booth"], ["Standing booth", 797, 752, 830, 784, "E", "booth"],
].map(([name, a, b, c, d, door, kind], i) => { const [x0, y0, x1, y1] = prect(a, b, c, d); return { n: i + 1, name, seats: name, x0, y0, x1, y1, door, kind }; });
// what everyone at Plum actually calls each room, from the meeting spaces map (the cabins and ODCs keep their names)
[[2, "Olive"], [3, "Acorn"], [4, "Papaya"], [5, "Watermelon"], [6, "Berry"], [8, "Avocado"], [9, "Almond"], [10, "Walnut"],
 [11, "Sesame A"], [12, "Sesame B"], [13, "Sesame C"], [15, "Blueberry"], [18, "Pumpkin"], [19, "Sesame D"], [20, "Orange"],
 [21, "Spinach"], [22, "Kale"], [23, "Jackfruit"], [24, "Flax A"], [25, "Flax B"], [26, "Flax C"], [27, "Flax D"], [28, "Broccoli"],
 [29, "Sesame E"], [30, "Sesame F"]].forEach(([i, nm]) => { ROOMS[i].name = nm; });

// each team's area, coloured as on the layout, with a few pods of desks to suggest it
const ZONES = [
  { name: "CS", col: "#e8457d", rects: [[560, 40, 845, 95]], pods: [[620, 66], [720, 66], [800, 66]] },
  { name: "Sales", col: "#6b4fe0", rects: [[600, 105, 770, 215]], pods: [[640, 140], [715, 185]] },
  { name: "Plum Business", col: "#3fb950", rects: [[755, 232, 875, 298]], pods: [[815, 265]] },
  { name: "Sales", col: "#6b4fe0", rects: [[885, 100, 988, 210], [775, 105, 835, 215]], pods: [[935, 125], [935, 185]] },
  { name: "Collab", col: "#c7b04a", rects: [[838, 105, 884, 200]], pods: [], collab: true },
  { name: "Sales", col: "#6b4fe0", rects: [[895, 226, 988, 268]], pods: [[935, 247]] },
  { name: "Abhishek & Jose", col: "#3fb950", rects: [[938, 270, 988, 298]], pods: [], small: true },
  { name: "CS", col: "#e8457d", rects: [[592, 305, 893, 395], [790, 415, 868, 600]], pods: [[650, 350], [745, 350], [840, 350], [828, 470], [828, 555]] },
  { name: "Collab / deep work", col: "#9aa0a6", rects: [[895, 305, 988, 395]], pods: [], collab: true },
  { name: "Insurance Partnerships", col: "#3fb950", rects: [[885, 418, 985, 452]], pods: [[935, 436]] },
  { name: "Account managers", col: "#2ea043", rects: [[885, 455, 985, 563]], pods: [[915, 485], [955, 535]] },
  { name: "Marketing", col: "#2b2b2e", rects: [[885, 565, 985, 600], [905, 640, 962, 700]], pods: [[935, 582], [935, 670]] },
  { name: "Plum Personal", col: "#d22b2b", rects: [[490, 560, 597, 700]], pods: [[520, 595], [565, 660]] },
  { name: "Account managers", col: "#2ea043", rects: [[389, 617, 462, 855]], pods: [[425, 670], [425, 760], [425, 830]] },
  { name: "Health & Wellness", col: "#2bb7da", rects: [[755, 625, 902, 700]], pods: [[790, 662], [865, 662]] },
  { name: "Engineering, Product & Design", col: "#f29b17", rects: [[685, 625, 750, 700], [840, 717, 962, 855]], pods: [[717, 662], [900, 760], [900, 830]] },
].map(z => ({ ...z, rects: z.rects.map(r => prect(...r)) }));
// big concrete columns, where the layout has them
const PILLARS = [[600, 80], [782, 80], [961, 78], [600, 253], [782, 253], [961, 255], [600, 452], [775, 444], [957, 446], [412, 630], [594, 630], [776, 630], [412, 811], [955, 810]].map(p => pw(...p));
// a pillar that lands inside a room is left out, so it never stands in the middle of a table
for (let i = PILLARS.length - 1; i >= 0; i--) { const p = PILLARS[i]; if (ROOMS.some(o => p[0] > o.x0 + 1 && p[0] < o.x1 - 1 && p[1] > o.y0 + 1 && p[1] < o.y1 - 1)) PILLARS.splice(i, 1); }

// desks: pods of four, two each side of a low divider
const DESKS = [];
ZONES.forEach((z, zi) => z.pods.slice(0, z.name === "CS" || z.name === "Engineering, Product & Design" ? 3 : 2).forEach(([a, b], pi) => {
  let [cx, cy] = pw(a, b);
  // keep pods clear of the columns: slide along the row, away from the column
  for (const [px, py] of PILLARS) if (Math.abs(px - cx) < 40 && Math.abs(py - cy) < 22) cx = px + (cx >= px ? 40 : -40);
  for (const [u, f, back] of [[0, "S", true], [0, "N", false]]) {
    const y = f === "S" ? cy - 7 : cy + 7;
    DESKS.push({ x: cx + u, y, f, w: 27, bar: zi, i: pi, back, zone: z, L: deskSpace(cx + u, y, f) });
  }
}));
// the north wing's Abhishek & Jose share a pair of desks
{ const [cx, cy] = pw(963, 287); for (const u of [-14, 14]) DESKS.push({ x: cx + u, y: cy - 7, f: "S", w: 27, bar: 5, i: 0, back: true, zone: ZONES.find(z => z.name === "Abhishek & Jose"), L: deskSpace(cx + u, cy - 7, "S") }); }
DESKS.forEach((d, i) => { d.id = i; const [px, py] = d.L(0, -15); d.px = px; d.py = py; d.seed = 9001 + i * 37; });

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
    if (r.kind === "solid") { blockRect(r.x0, r.y0, r.x1, r.y1); continue; }
    const d = doorOf(r);
    clearRect(d.x0, d.y0, d.x1, d.y1);
    r.table && blockRect(...r.table.box);
  }
  for (const d of DESKS) { const a = d.L(-d.w / 2, -7), b = d.L(d.w / 2, 7); blockRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); }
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
  const w = Math.min(12, (r.door === "N" || r.door === "S" ? r.x1 - r.x0 : r.y1 - r.y0) - 6), cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  if (r.door === "N") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y0 - 4, y1: r.y0 + 4, side: "N" };
  if (r.door === "S") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y1 - 4, y1: r.y1 + 4, side: "S" };
  if (r.door === "W") return { x0: r.x0 - 4, x1: r.x0 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "W" };
  return { x0: r.x1 - 4, x1: r.x1 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "E" };
}
const free = (x, y) => { const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL); return gx >= 0 && gy >= 0 && gx < GW && gy < GH && !blocked[gy * GW + gx]; };
const canStand = (x, y, r = 2.2) => free(x - r, y - r) && free(x + r, y - r) && free(x - r, y + r) && free(x + r, y + r);
// shortest walk on the grid (A*, eight ways), then straightened where the way is clear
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
      const ng = gS[i] + (dx && dy ? 1.414 : 1);
      if (ng < gS[j]) { gS[j] = ng; from[j] = i; push(ng + hh(j), j); }
    }
  }
  if (!done[t]) return null;
  const cells = []; for (let i = t; i >= 0; i = from[i]) { cells.push(i); if (i === s) break; }
  cells.reverse();
  const pts = cells.map(i => [(i % GW) * CELL + CELL / 2, Math.floor(i / GW) * CELL + CELL / 2]);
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
