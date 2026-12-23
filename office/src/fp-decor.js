/* ---------- Decor: big plants, pictures, wreaths, garlands, baubles, rugs and lamps ----------
   Everything here goes into the same merged meshes as the rest of the office, so it costs a few
   triangles and almost no draw calls. Plants and lamps block your way, like the furniture does,
   and only go where there's still plenty of room to walk round them. */
const _up = new T3.Vector3(0, 1, 0), _dir = new T3.Vector3(), _qd = new T3.Quaternion();
// a rod from a to b (world x, y, z)
function seg3(a, b, r, col, n = 4) {
  const A = new T3.Vector3(a[0], a[2], a[1]), B = new T3.Vector3(b[0], b[2], b[1]);
  _dir.subVectors(B, A); const L = _dir.length(); if (L < .01) return; _dir.normalize();
  _qd.setFromUnitVectors(_up, _dir);
  pour(LIT, CYL(1, 1, n, true), col, new T3.Matrix4().compose(A.add(B).multiplyScalar(.5), _qd, new T3.Vector3(r, L, r)));
}
// a shape at a world spot: sizes and turns are in three.js axes (x, up, y)
const pourAt = (geo, col, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => pour(LIT, geo, col, TR(x, z, y, sx, sy, sz, rx, ry, rz));

/* ---------- Posters for the walls ---------- */
const POSTERS = [
  (x, w, h) => { x.fillStyle = "#2f7f57"; x.fillRect(0, 0, w, h); x.fillStyle = "#3f9a68"; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(w / 2, 70 + k * 55); x.lineTo(w / 2 - 50 - k * 22, 140 + k * 55); x.lineTo(w / 2 + 50 + k * 22, 140 + k * 55); x.fill(); } x.fillStyle = "#ffd95c"; x.beginPath(); x.arc(w / 2, 62, 12, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = `400 38px ${FONT}`; x.textAlign = "center"; x.fillText("Happy holidays", w / 2, h - 40); },
  (x, w, h) => { x.fillStyle = "#f3e6d4"; x.fillRect(0, 0, w, h); const c = ["#ee6f6a", "#5b6ee1", "#e2a23b", "#2f7f57", "#7a2433"]; for (let k = 0; k < 9; k++) { x.fillStyle = c[k % 5]; x.beginPath(); x.arc(50 + (k % 3) * 100, 70 + Math.floor(k / 3) * 90, 30 + (k * 7) % 14, 0, 7); x.fill(); } x.fillStyle = "#2b2b2d"; x.font = `400 30px ${FONT}`; x.textAlign = "center"; x.fillText("Humanising", w / 2, h - 64); x.fillText("workplaces", w / 2, h - 28); },
  (x, w, h) => { x.fillStyle = "#2b2b2d"; x.fillRect(0, 0, w, h); const c = ["#ee6f6a", "#ffd95c", "#7cc7f2", "#7bd389", "#f6a6c9"], r = mulberry(9); for (let k = 0; k < 60; k++) { x.fillStyle = c[k % 5]; x.save(); x.translate(r() * w, r() * h * .6); x.rotate(r() * 3); x.fillRect(-5, -2, 10, 4); x.restore(); } x.fillStyle = "#fff"; x.font = `400 44px ${FONT}`; x.textAlign = "center"; x.fillText("Hello", w / 2, h - 96); x.fillStyle = "#ffd95c"; x.font = `400 72px ${FONT}`; x.fillText("2027", w / 2, h - 28); },
  (x, w, h) => { x.fillStyle = "#f6dfe8"; x.fillRect(0, 0, w, h); x.fillStyle = "#7a2433"; x.beginPath(); x.arc(w / 2, 150, 90, 0, 7); x.fill(); x.fillStyle = "#ee6f6a"; x.beginPath(); x.arc(w / 2 + 30, 120, 40, 0, 7); x.fill(); x.fillStyle = "#2f7f57"; x.beginPath(); x.ellipse(w / 2 + 20, 52, 26, 12, -.5, 0, 7); x.fill(); x.fillStyle = "#2b2b2d"; x.font = `400 36px ${FONT}`; x.textAlign = "center"; x.fillText("Be well", w / 2, h - 40); },
  (x, w, h) => { x.fillStyle = "#a6d8f6"; x.fillRect(0, 0, w, h); x.strokeStyle = "#fff"; x.lineWidth = 8; x.lineCap = "round"; x.translate(w / 2, 160); for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 100); x.moveTo(0, 60); x.lineTo(24, 84); x.moveTo(0, 60); x.lineTo(-24, 84); x.stroke(); } x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#2b3a6b"; x.font = `400 34px ${FONT}`; x.textAlign = "center"; x.fillText("Let it snow", w / 2, h - 36); },
  (x, w, h) => { x.fillStyle = "#fffbe9"; x.fillRect(0, 0, w, h); x.fillStyle = "#c98a5a"; x.fillRect(100, 120, 100, 110); x.beginPath(); x.arc(200, 175, 30, -1.4, 1.4); x.lineWidth = 12; x.strokeStyle = "#c98a5a"; x.stroke(); x.strokeStyle = "#9a9a9e"; x.lineWidth = 5; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(125 + k * 25, 100); x.bezierCurveTo(115 + k * 25, 80, 140 + k * 25, 70, 128 + k * 25, 50); x.stroke(); } x.fillStyle = "#2b2b2d"; x.font = `400 36px ${FONT}`; x.textAlign = "center"; x.fillText("Take a break", w / 2, h - 40); },
];
const POSTER_TEX = POSTERS.map(d => canvasTex(300, 400, d));
let posterN = 0;
function poster(x, y, z, face, s = 1) {
  const w = 15 * s, h = 20 * s, [fx, fy] = FACE[face];
  // a dark frame just behind the picture
  const fw = (w + 1.6) / 2, fh = (h + 1.6) / 2;
  if (fx) box3(x - fx * .5, y - fw, z - fh, x - fx * .05, y + fw, z + fh, "#2b2b2e", { ink: false });
  else box3(x - fw, y - fy * .5, z - fh, x + fw, y - fy * .05, z + fh, "#2b2b2e", { ink: false });
  panel(POSTER_TEX[posterN++ % POSTER_TEX.length], x + fx * .05, y + fy * .05, z, w, h, face);
}

/* ---------- Putting it all in ---------- */
function buildDecor3() {
  const r = mulberry(77);
  // places to keep clear: where people are, where you stand to talk or look, doors and the places in Go to
  const avoid = [...NPCS.map(m => [m.x, m.y]), ...NPCS.filter(m => m.stand).map(m => m.stand), ...CROWD.map(m => [m.x, m.y]), ...EGGS.map(e => e.stand), ...THINGS.map(t => t.stand),
    ...PLACES.map(p => [p[1], p[2]]), ...ROOMS.filter(q => q.kind !== "solid").map(q => { const d = doorOf(q); return [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2]; }), [ME.x, ME.y]];
  const clearOf = (x, y, d = 16) => avoid.every(([ax, ay]) => Math.hypot(ax - x, ay - y) >= d);
  const KINDS = ["palm", "fiddle", "snake", "fern", "agave", "pothos"], POTS = ["#ffffff", "#c98a5a", "#2b2b2e", "#e2a23b", "#ee6f6a", "#f3e6c8"];
  const bigPlant = (x, y) => { plant3(x, y, KINDS[Math.floor(r() * KINDS.length)], POTS[Math.floor(r() * POTS.length)], 1.45 + r() * .35); blockRect(x - 4.5, y - 4.5, x + 4.5, y + 4.5); avoid.push([x, y]); };
  // big plants beside the columns, out of the way
  for (const [px, py] of PILLARS) {
    let n = 0;
    for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]].sort(() => r() - .5)) {
      const x = px + dx * 10, y = py + dy * 10;
      if (n < 2 && canStand(x, y, 5) && canStand(x + dx * 16, y + dy * 16, 4) && clearOf(x, y)) { bigPlant(x, y); n++; }
    }
  }
  // and along the outside walls, wherever there's room to walk past
  for (const f of FLOORS) for (let i = 0; i < f.length; i++) {
    const a = f[i], b = f[(i + 1) % f.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 40) continue;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; let nx = -uy, ny = ux;
    if (!onFloor((a[0] + b[0]) / 2 + nx * 3, (a[1] + b[1]) / 2 + ny * 3)) { nx = -nx; ny = -ny; }
    for (let s2 = 26; s2 < L - 20; s2 += 52) {
      const x = a[0] + ux * s2 + nx * 7, y = a[1] + uy * s2 + ny * 7;
      if (canStand(x, y, 4.5) && canStand(x + nx * 22, y + ny * 22, 6) && clearOf(x, y, 18)) bigPlant(x, y);
    }
  }
  // the collab corners: a rug, a lamp or two, and plants in the corners
  for (const z of ZONES.filter(z => z.collab)) {
    const [x0, y0, x1, y1] = z.rects[0], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    rug(cx, cy, (x1 - x0) * .38, (y1 - y0) * .36, ["#ee6f6a", "#ffd95c", "#f6f1e7"]);
    for (const [x, y] of [[x0 + 7, y0 + 7], [x1 - 7, y0 + 7], [x0 + 7, y1 - 7], [x1 - 7, y1 - 7]]) {
      if (!canStand(x, y, 4) || !clearOf(x, y, 14)) continue;
      if (r() < .5) lamp(x, y); else bigPlant(x, y);
    }
  }
  // reception: a rug and a banner
  { const [x0, y0, x1, y1] = RECEPTION; rug((x0 + x1) / 2 + 10, (y0 + y1) / 2 + 6, (x1 - x0) * .28, (y1 - y0) * .22, ["#7a2433", "#f3e6c8", "#ee6f6a"]); }
  { const t = signTex("Happy holidays, and a happy 2027!", { size: 44, fg: "#ffffff", bg: "#c8323a" }), h = 5, w = h * signAspect(t), x = RX0 + 66, y = RY0 + 40, z = CEIL - 16;
    const m = panel(t, x, y, z, w, h, "E"); const m2 = m.clone(); m2.rotation.y = -Math.PI / 2; m2.position.x -= .1; scene3.add(m2);
    line(LIT, [x, y - w / 2 + 1, z + h / 2], [x, y - w / 2 + 1, CEIL]); line(LIT, [x, y + w / 2 - 1, z + h / 2], [x, y + w / 2 - 1, CEIL]); }
  // pictures on the solid rooms, either side of their names, and on the outside walls with no windows
  for (const q of ROOMS.filter(q => q.kind === "solid")) {
    const W = q.x1 - q.x0, H = q.y1 - q.y0, cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2;
    const sides = [["N", cx, q.y0 - .1, W, true], ["S", cx, q.y1 + .1, W, false], ["W", q.x0 - .1, cy, H, false], ["E", q.x1 + .1, cy, H, false]];
    for (const [f, x, y, len, plain] of sides) {
      const [fx, fy] = FACE[f], at = plain ? [0] : len >= 70 ? [-.3, .3] : [];
      for (const k of at) { const px = x + (fy ? k * len : 0), py = y + (fx ? k * len : 0); if (onFloor(px + fx * 6, py + fy * 6) && free(px + fx * 6, py + fy * 6)) poster(px, py, 32, f); }
    }
  }
  for (const f of FLOORS) for (let i = 0; i < f.length; i++) {
    const a = f[i], b = f[(i + 1) % f.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const windows = windowWall(a, b);
    if (windows || L < 60 || (Math.abs(dx) > .01 && Math.abs(dy) > .01)) continue;
    let nx = -dy / L, ny = dx / L; if (!onFloor((a[0] + b[0]) / 2 + nx * 3, (a[1] + b[1]) / 2 + ny * 3)) { nx = -nx; ny = -ny; }
    const face = nx > .5 ? "E" : nx < -.5 ? "W" : ny > .5 ? "S" : "N";
    for (let s2 = 50; s2 < L - 40; s2 += 110) { const x = a[0] + dx / L * s2 + nx * .2, y = a[1] + dy / L * s2 + ny * .2; if (onFloor(x + nx * 8, y + ny * 8) && clearOf(x + nx * 6, y + ny * 6, 12) && Math.hypot(x - PRINT[0], y - (PRINT[1] + PRINT[2]) / 2) > 30 && Math.hypot(x - RX0, y - (RY0 + 50)) > 30) poster(x, y, 32, face, 1.15); }
  }
  // wreaths over the meeting room doors, and garlands with lights round the rooms
  for (const q of ROOMS.filter(q => q.kind !== "solid")) {
    const d = doorOf(q), zc = (PART_HI + CEIL) / 2, dcx = (d.x0 + d.x1) / 2, dcy = (d.y0 + d.y1) / 2;
    // the wreath hangs beside the room's name over the door, not on top of it; on a short wall there's no room for one
    const off = Math.max((d.side === "N" || d.side === "S" ? d.x1 - d.x0 : d.y1 - d.y0) / 2, q.name.length * 1.45) + 7;
    const at = { N: [dcx + off, q.y0 - 1, "N"], S: [dcx + off, q.y1 + 1, "S"], W: [q.x0 - 1, dcy + off, "W"], E: [q.x1 + 1, dcy + off, "E"] }[d.side];
    const room = d.side === "N" || d.side === "S" ? at[0] < q.x1 - 6 : at[1] < q.y1 - 6;
    const at2 = { N: [dcx - off, q.y0 - 1], S: [dcx - off, q.y1 + 1], W: [q.x0 - 1, dcy - off], E: [q.x1 + 1, dcy - off] }[d.side];
    const room2 = d.side === "N" || d.side === "S" ? at2[0] > q.x0 + 6 : at2[1] > q.y0 + 6;
    if (room) wreath(at[0], at[1], zc, at[2]); else if (room2) wreath(at2[0], at2[1], zc, d.side);
    garland(q, d);
  }
  // baubles hanging from the ceiling over the open floor
  for (let y = 60; y < WY; y += 124) for (let x = 60 + (Math.floor(y / 124) % 2) * 62; x < WX; x += 124) {
    if (!onFloor(x, y) || ROOMS.some(q => x > q.x0 - 6 && x < q.x1 + 6 && y > q.y0 - 6 && y < q.y1 + 6)) continue;
    if (ZONES.some(z => z.labelAt && Math.hypot(z.labelAt[0] - x, z.labelAt[1] - y) < 26)) continue;
    if (SIGN_SPOTS.some(([sx, sy, rr]) => Math.hypot(sx - x, sy - y) < rr + 4)) continue;
    const z = CEIL - 5 - r() * 4, col = ["#d63a3a", "#e2a23b", "#5b6ee1", "#ffffff", "#2f7f57", "#f6a6c9"][Math.floor(r() * 6)];
    line(LIT, [x, y, CEIL], [x, y, z + 2.4]);
    cyl3(x, y, z + 2, z + 2.9, .7, "#e2a23b", { n: 6 });
    pourAt(SPH(10, 8), col, x, y, z, 2.6);
    if (r() < .25) { const x2 = x + 8, z2 = z + 4; line(LIT, [x2, y, CEIL], [x2, y, z2 + 1.6]); pourAt(SPH(8, 6), ["#ffd95c", "#ee6f6a", "#7cc7f2"][Math.floor(r() * 3)], x2, y, z2, 1.7); }
  }
}
// an oval rug in rings
function rug(x, y, rx, ry, cols) {
  cyl3(x, y, .14, .6, rx, cols[0], { n: 28, ry: ry / rx });
  cyl3(x, y, .6, .72, rx * .78, cols[1], { n: 28, ry: ry / rx });
  cyl3(x, y, .72, .84, rx * .5, cols[2], { n: 28, ry: ry / rx });
}
// a floor lamp with a warm shade
function lamp(x, y) {
  cyl3(x, y, 0, .8, 2.6, "#2b2b2e", { n: 10 });
  cyl3(x, y, .8, 30, .35, "#2b2b2e", { n: 6 });
  cyl3(x, y, 29, 36, 4.6, "#ffe6b0", { r2: 3, n: 14, flat: true });
  blockRect(x - 3, y - 3, x + 3, y + 3);
}
// a wreath on the wall over a door, facing out
function wreath(x, y, z, face) {
  const ry = face === "E" || face === "W" ? Math.PI / 2 : 0;
  pourAt(TOR(.36, 6, 18), "#2f7f57", x, y, z, 4.4, 4.4, 4.4, 0, ry);
  pourAt(TOR(.3, 5, 16), "#3f9a68", x, y, z, 3.6, 3.6, 3.6, 0, ry);
  const [fx, fy] = FACE[face], ux = fy ? 1 : 0, uy = fx ? 1 : 0;
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; pourAt(SPH(6, 4), "#d63a3a", x + ux * Math.cos(a) * 4.2 + fx * 1.4, y + uy * Math.cos(a) * 4.2 + fy * 1.4, z + Math.sin(a) * 4.2, .65); }
  for (const s of [-1, 1]) pourAt(SPH(8, 5), "#c8323a", x + ux * s * 1.5 + fx * 1.5, y + uy * s * 1.5 + fy * 1.5, z - 4.2, 1.6, 1, 1);
  pourAt(SPH(6, 5), "#c8323a", x + fx * 1.8, y + fy * 1.8, z - 4.2, .9);
}
// swags of greenery with lights along the top of a room's walls, outside, leaving the door clear
function garland(q, d) {
  const top = PART_HI + 3, sag = 2.6, sw = 14;
  const run = (x0, y0, x1, y1, ox, oy, skip) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / sw)), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    for (let k = 0; k < n; k++) {
      const s0 = k * L / n, s1 = (k + 1) * L / n, mid = (s0 + s1) / 2;
      if (skip && mid > skip[0] - 6 && mid < skip[1] + 6) continue;
      let prev = null;
      for (let j = 0; j <= 6; j++) {
        const s = s0 + (s1 - s0) * j / 6, z = top - Math.sin(j / 6 * Math.PI) * sag;
        const p = [x0 + ux * s + ox, y0 + uy * s + oy, z];
        if (prev) seg3(prev, p, .85, j % 2 ? "#2f7f57" : "#3f9a68");
        if (j % 2 === 1) BULB_PTS.push([p[0] + ox * .6, p[1] + oy * .6, z - 1]);
        prev = p;
      }
    }
  };
  const o = 1.1;
  run(q.x0, q.y0, q.x1, q.y0, 0, -o, d.side === "N" ? [d.x0 - q.x0, d.x1 - q.x0] : null);
  run(q.x0, q.y1, q.x1, q.y1, 0, o, d.side === "S" ? [d.x0 - q.x0, d.x1 - q.x0] : null);
  run(q.x0, q.y0, q.x0, q.y1, -o, 0, d.side === "W" ? [d.y0 - q.y0, d.y1 - q.y0] : null);
  run(q.x1, q.y0, q.x1, q.y1, o, 0, d.side === "E" ? [d.y0 - q.y0, d.y1 - q.y0] : null);
}
