/* ---------- The world: Plum's office, from the meeting-spaces floor plan ----------
   Everything is placed in the floor plan's own pixels and scaled by PS, which puts the plan's desk
   rows at the size of the furniture. x runs right along the plan, y down it, z up. */
const PS = 1.2, PX0 = 60, PY0 = 55;
const pw = (x, y) => [(x - PX0) * PS, (y - PY0) * PS];
const prect = (x0, y0, x1, y1) => { const [a, b] = pw(x0, y0), [c, d] = pw(x1, y1); return [a, b, c, d]; };
const WX = 972, WY = 804;

// the two floors; Office 1 has a light well cut from its right side and the pantry up top
const OFFICE1 = [[298, 107], [628, 107], [628, 55], [870, 55], [870, 298], [743, 298], [743, 628], [870, 628], [870, 725], [298, 725]].map(p => pw(...p));
const OFFICE2 = [[62, 107], [298, 107], [298, 555], [62, 555]].map(p => pw(...p));
const FLOORS = [OFFICE1, OFFICE2];
// the marble at reception and in the pantry; the rest is carpet
const RECEPTION = prect(298, 627, 373, 725), PANTRY = prect(628, 55, 870, 107);

// meeting rooms from the plan's key: number, name, rectangle and the side the door is on
const ROOMS = [
  [34, "Fig", 62, 130, 115, 187, "E"], [33, "Berry", 62, 187, 115, 224, "E"],
  [28, "Watermelon", 245, 323, 298, 400, "W"], [29, "Papaya", 245, 400, 298, 446, "W"], [30, "Acorn", 245, 461, 298, 501, "W"],
  [32, "Cashew", 152, 503, 190, 555, "N"], [31, "Olive", 190, 503, 226, 555, "N"],
  [17, "Chamomile", 298, 516, 337, 570, "E"], [16, "Chia A", 337, 540, 363, 570, "N"], [15, "Chia B", 363, 540, 390, 570, "N"],
  [13, "Almond", 298, 570, 352, 627, "S"], [14, "Walnut", 352, 570, 390, 627, "S"], [18, "Avocado", 373, 663, 411, 723, "N"],
  [10, "Sesame C", 413, 538, 452, 566, "W"], [11, "Sesame B", 413, 566, 452, 592, "W"], [12, "Sesame A", 413, 592, 452, 619, "W"],
  [4, "Orange", 413, 330, 465, 382, "N"], [6, "Kale", 465, 330, 498, 382, "N"], [3, "Jackfruit", 498, 330, 551, 414, "N"],
  [7, "Sesame D", 413, 382, 446, 414, "W"], [5, "Spinach", 446, 382, 498, 414, "S"],
  [2, "Blueberry", 413, 437, 461, 510, "N"], [1, "Pumpkin", 461, 437, 615, 510, "N"], [8, "Flax G", 615, 437, 643, 467, "E"], [9, "Flax F", 615, 467, 643, 495, "E"],
  [19, "Flax A", 462, 642, 490, 676, "N"], [20, "Flax B", 490, 642, 518, 676, "N"], [21, "Flax C", 518, 642, 546, 676, "N"], [22, "Flax D", 546, 642, 573, 676, "N"], [23, "Flax E", 573, 642, 601, 676, "N"],
  [24, "Brocolli", 551, 676, 601, 723, "E"],
  [25, "Sesame E", 743, 263, 770, 298, "N"], [26, "Sesame F", 770, 263, 797, 298, "N"], [27, "Sesame G", 797, 263, 825, 298, "N"],
].map(([n, name, a, b, c, d, door]) => { const [x0, y0, x1, y1] = prect(a, b, c, d); return { n, name, x0, y0, x1, y1, door }; });

// the grey bars on the plan are rows of desks, back to back
const BARS = [
  // Office 2
  [130, 107, 141, 195], [158, 107, 175, 195], [200, 107, 218, 182], [248, 145, 266, 182], [280, 107, 297, 142],
  [62, 270, 115, 290], [141, 270, 224, 290], [62, 312, 115, 330], [141, 312, 224, 330], [62, 352, 115, 370], [141, 352, 224, 370],
  [62, 393, 115, 411], [141, 393, 224, 411], [62, 433, 115, 451], [141, 433, 224, 451], [62, 475, 115, 487], [141, 475, 224, 485],
  [244, 200, 297, 212], [244, 230, 297, 250], [244, 270, 297, 290], [244, 303, 297, 322],
  // Office 1, the column down the left
  [300, 188, 381, 199], [300, 225, 381, 246], [300, 270, 381, 290], [300, 318, 381, 338], [300, 364, 381, 385], [300, 410, 381, 431], [300, 457, 381, 478],
  // the middle
  [413, 230, 422, 305], [450, 230, 470, 305], [493, 230, 515, 305], [438, 160, 461, 207], [484, 107, 505, 178], [530, 107, 552, 178], [578, 107, 600, 178],
  // the right
  [630, 128, 708, 140], [630, 171, 708, 193], [630, 218, 708, 240], [630, 265, 708, 287], [645, 312, 708, 334], [645, 360, 708, 380], [645, 452, 708, 474],
  [725, 132, 738, 243], [763, 143, 786, 243], [809, 148, 832, 243],
  [600, 528, 622, 620], [646, 528, 668, 620], [693, 500, 708, 620],
  [664, 648, 685, 723], [709, 648, 730, 723], [758, 648, 779, 723], [806, 648, 827, 723],
];
// desks along each bar: pairs facing each other across the bar, 32 wide
const DESKS = [];
BARS.forEach(([a, b, c, d], bi) => {
  const [x0, y0, x1, y1] = prect(a, b, c, d), horiz = x1 - x0 >= y1 - y0;
  const len = horiz ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(len / 32)), w = len / n, mid = horiz ? (y0 + y1) / 2 : (x0 + x1) / 2;
  for (let i = 0; i < n; i++) {
    const along = (horiz ? x0 : y0) + w * (i + .5);
    const pair = horiz ? [[along, mid - 7, "S"], [along, mid + 7, "N"]] : [[mid - 7, along, "E"], [mid + 7, along, "W"]];
    pair.forEach(([x, y, f], k) => DESKS.push({ x, y, f, w: Math.min(32, w - 1), bar: bi, i, back: k === 0, L: deskSpace(x, y, f) }));
  }
});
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
  // the wall between the two offices, open only at the passage
  const [dx] = pw(298, 0), [, p0] = pw(0, 155), [, p1] = pw(0, 185), [, top] = pw(0, 107), [, bot] = pw(0, 555);
  blockRect(dx - 2, top, dx + 1, p0); blockRect(dx - 2, p1, dx + 1, bot);
  // room walls, with a door
  for (const r of ROOMS) {
    const t = 2;
    blockRect(r.x0 - 1, r.y0 - 1, r.x1 + 1, r.y0 + t); blockRect(r.x0 - 1, r.y1 - t, r.x1 + 1, r.y1 + 1);
    blockRect(r.x0 - 1, r.y0 - 1, r.x0 + t, r.y1 + 1); blockRect(r.x1 - t, r.y0 - 1, r.x1 + 1, r.y1 + 1);
    const d = doorOf(r);
    clearRect(d.x0, d.y0, d.x1, d.y1);
    r.table && blockRect(...r.table.box);
  }
  for (const d of DESKS) { const a = d.L(-d.w / 2, -7), b = d.L(d.w / 2, 7); blockRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); }
  for (const f of FURNITURE) if (f.block) blockRect(...f.block);
}
// the gap in a room's wall, as a rectangle that crosses the wall
function doorOf(r) {
  const w = 12, cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  if (r.door === "N") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y0 - 4, y1: r.y0 + 4, side: "N" };
  if (r.door === "S") return { x0: cx - w / 2, x1: cx + w / 2, y0: r.y1 - 4, y1: r.y1 + 4, side: "S" };
  if (r.door === "W") return { x0: r.x0 - 4, x1: r.x0 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "W" };
  return { x0: r.x1 - 4, x1: r.x1 + 4, y0: cy - w / 2, y1: cy + w / 2, side: "E" };
}
const free = (x, y) => { const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL); return gx >= 0 && gy >= 0 && gx < GW && gy < GH && !blocked[gy * GW + gx]; };
const canStand = (x, y, r = 2.6) => free(x - r, y - r) && free(x + r, y - r) && free(x - r, y + r) && free(x + r, y + r);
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
  while (heap.length && n++ < 60000) {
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
  let pts = cells.map(i => [(i % GW) * CELL + CELL / 2, Math.floor(i / GW) * CELL + CELL / 2]);
  pts[pts.length - 1] = blocked[Math.floor(ty / CELL) * GW + Math.floor(tx / CELL)] ? pts[pts.length - 1] : [tx, ty];
  // string-pull: skip ahead to the furthest point in a clear straight line
  const out = [[sx, sy]];
  let k = 0;
  while (k < pts.length - 1) { let j = pts.length - 1; while (j > k + 1 && !clearLine(out[out.length - 1], pts[j])) j--; out.push(pts[j]); k = j; }
  return out.slice(1);
}
function nearestFree(x, y) {
  const gx0 = Math.floor(x / CELL), gy0 = Math.floor(y / CELL);
  for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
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
