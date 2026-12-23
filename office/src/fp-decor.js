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
// the poster by the second reception says what everyone's thinking
const TWO_REC_TEX = canvasTex(300, 400, (x, w, h) => {
  x.fillStyle = "#f6dfe8"; x.fillRect(0, 0, w, h);
  x.fillStyle = "#7a2433"; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = '400 190px "GT Alpina", Georgia, serif'; x.fillText("2", w / 2, 205);
  x.fillStyle = "#2b2b2d"; x.font = '400 30px "GT Alpina", Georgia, serif';
  ["For some reason,", "we have", "2 receptions."].forEach((t, i) => x.fillText(t, w / 2, 280 + i * 38));
});
let posterN = 0;
function poster(x, y, z, face, s = 1) {
  if (face === "S" && Math.abs(y - WING_Y) < 4 && x > pw(VALUE_WALL[0] - 12, 0)[0] && x < pw(VALUE_WALL[1] + 12, 0)[0]) { posterN++; return; }   // that's the values wall
  const w = 15 * s, h = 20 * s, [fx, fy] = FACE[face];
  // a dark frame just behind the picture
  const fw = (w + 1.6) / 2, fh = (h + 1.6) / 2;
  if (fx) box3(x - fx * .5, y - fw, z - fh, x - fx * .05, y + fw, z + fh, "#2b2b2e", { ink: false });
  else box3(x - fw, y - fy * .5, z - fh, x + fw, y - fy * .05, z + fh, "#2b2b2e", { ink: false });
  const k = posterN++ % POSTER_TEX.length, nearNRec = Math.hypot(x - (NRECEPTION[0] + NRECEPTION[2]) / 2, y - (NRECEPTION[1] + NRECEPTION[3]) / 2) < 60;
  panel(k === 3 && nearNRec ? TWO_REC_TEX : POSTER_TEX[k], x + fx * .05, y + fy * .05, z, w, h, face);
}

/* ---------- Putting it all in ---------- */
/* ---------- Our six values, as small posters on the wing wall behind Arun (symbols from our values deck) ---------- */
const VALUES = [
  ["Rock-solid reliable", "data:image/jpeg;base64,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"],
  ["Do work that makes you proud", "data:image/jpeg;base64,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"],
  ["Think long but move fast", "data:image/jpeg;base64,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"],
  ["Player, not a spectator", "data:image/jpeg;base64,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"],
  ["Be kind and candid", "data:image/jpeg;base64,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"],
  ["Be a lifelong learner", "data:image/jpeg;base64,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"],
];
const VALUE_WALL = [846, 904];   // page x along the wing wall's south face
function valuePosters() {
  const y = WING_Y + 1.5, [xa] = pw(VALUE_WALL[0], 302), [xb] = pw(VALUE_WALL[1], 302), w = 9, h = 14.4, z = 36;
  VALUES.forEach(([name, src], i) => {
    const x = xa + (xb - xa) * (i + .5) / VALUES.length;
    // flat and simple: the symbol on plum, the value's name underneath
    const tex = canvasTex(200, 320, (c, W, H) => {
      c.fillStyle = "#570e40"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#ffffff"; c.textAlign = "center"; c.font = '400 31px "Passenger Sans", sans-serif';
      const words = name.split(" "), lines = []; let l = "";
      for (const wd of words) { const t = l ? l + " " + wd : wd; if (c.measureText(t).width > 188) { lines.push(l); l = wd; } else l = t; }
      lines.push(l); lines.forEach((t, k) => c.fillText(t, W / 2, 252 + k * 33 - (lines.length - 1) * 16));
    });
    const img = new Image(); img.onload = () => { tex.userData.x.drawImage(img, 30, 14, 140, 140); tex.needsUpdate = true; }; img.src = src;
    const fw = (w + 1) / 2, fh = (h + 1) / 2;
    box3(x - fw, y + .05, z - fh, x + fw, y + .45, z + fh, "#2b2b2e", { ink: false });
    panel(tex, x, y + .5, z, w, h, "S");
  });
}
function buildDecor3() {
  valuePosters();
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
