/* ---------- Finding your way: the route to your goal, on the maps and on the floor ----------
   Whatever your quest wants next, the way there is worked out every moment: a dashed line on the
   small map and the big map, and a trail of glowing dots on the carpet in front of you. */
const ROUTE = { pts: null, at: 0, key: "" };
// the trail only shows for an errand someone's sent you on, not for the tree as a whole
function routeGoal() { const q = trackedQuest(); return q && q.id !== "main" ? questGoal() : null; }
function updateRoute(now) {
  const g = routeGoal();
  if (!g) { ROUTE.pts = null; return; }
  const key = `${Math.round(g.x)},${Math.round(g.y)}`;
  if (key === ROUTE.key && now - ROUTE.at < 450) return;
  ROUTE.key = key; ROUTE.at = now;
  // stop a little short of a person, where you'd stand to talk
  let tx = g.x, ty = g.y;
  if (g.m) { const d = Math.hypot(ME.x - g.x, ME.y - g.y) || 1; tx = g.x + (ME.x - g.x) / d * 14; ty = g.y + (ME.y - g.y) / d * 14; }
  const p = Math.hypot(ME.x - g.x, ME.y - g.y) < 30 ? null : findPath(ME.x, ME.y, tx, ty);
  ROUTE.pts = p && p.length ? [[ME.x, ME.y], ...p] : null;
}
// points every so often along the route, starting where you are
function routeDots(every, max) {
  const out = [], P = ROUTE.pts; if (!P) return out;
  let carry = every * .6;
  for (let i = 1; i < P.length && out.length < max; i++) {
    const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay);
    let d = carry; while (d < L && out.length < max) { out.push([ax + (bx - ax) * d / L, ay + (by - ay) * d / L]); d += every; }
    carry = d - L;
  }
  return out;
}

/* ---------- The trail on the floor ---------- */
const TRAIL_N = 40;
const TRAIL = (() => {
  const tex = canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,214,120,.95)"); g.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
  const pts = new T3.Points(geo, new T3.PointsMaterial({ map: tex, size: 4.6, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false }));
  pts.frustumCulled = false; pts.renderOrder = 3; scene3.add(pts); return pts;
})();
function updateTrail(now) {
  const dots = dlg.open ? [] : routeDots(9, TRAIL_N), pos = TRAIL.geometry.attributes.position, t = now / 1000;
  for (let i = 0; i < TRAIL_N; i++) {
    const p = dots[i];
    // a gentle wave runs along the trail, away from you, so it reads as "this way"
    if (p) pos.setXYZ(i, p[0], .9 + Math.max(0, Math.sin(t * 5 - i * .6)) * .9, p[1]); else pos.setXYZ(i, 0, -50, 0);
  }
  pos.needsUpdate = true;
  TRAIL.geometry.setDrawRange(0, dots.length);
}

/* ---------- Drawing a map: shared by the small map and the big one ---------- */
// one label per team, on its biggest bay; short names when the map is small
const SHORT_NAME = { "Engineering, Product & Design": "Engineering", "Account managers": "Accounts", "Insurance Partnerships": "Partnerships",
  "Founders' Office": "Founders", "Health & Wellness": "Health", "Collab / deep work": "Deep work", "Plum Business": "Business", "Plum Personal": "Personal" };
const LABEL_ZONES = (() => {
  const area = z => z.rects.reduce((a, [x0, y0, x1, y1]) => a + (x1 - x0) * (y1 - y0), 0), best = {};
  for (const z of ZONES) if (z.labelAt && !z.small && (!best[z.name] || area(z) > area(best[z.name]))) best[z.name] = z;
  return Object.values(best);
})();
function paintFloorPlan(c, s, big, compact) {
  c.fillStyle = "#ffffff"; c.strokeStyle = "#3a3a3c"; c.lineWidth = 1.8 / s;
  for (const f of FLOORS) { c.beginPath(); f.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.stroke(); }
  for (const z of ZONES) { c.fillStyle = hexA(z.col, big ? .22 : .35); for (const [x0, y0, x1, y1] of z.rects) c.fillRect(x0, y0, x1 - x0, y1 - y0); }
  c.fillStyle = "#f3dfbf"; for (const [x0, y0, x1, y1] of [RECEPTION, PANTRY, NPANTRY, NRECEPTION]) c.fillRect(x0, y0, x1 - x0, y1 - y0);
  // the walkways, so the way through reads at a glance
  c.fillStyle = "#e8cfa9"; for (const [x0, y0, x1, y1] of WALKWAYS) c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (const r of ROOMS) { c.fillStyle = r.kind === "solid" ? "#d6d3cd" : "#eef0f1"; c.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
  c.strokeStyle = "#6b6b6e"; c.lineWidth = 1 / s; for (const r of ROOMS) c.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
  if (!big) return;
  // names: rooms small and grey, areas larger in their colour
  c.textAlign = "center"; c.textBaseline = "middle";
  if (!compact) { c.font = `400 ${10 / s}px ${FONT}`; c.fillStyle = "#8a8a8e";
    for (const r of ROOMS) if (r.kind !== "booth" && r.x1 - r.x0 > 40 && r.y1 - r.y0 > 24) c.fillText(r.name, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2); }
  c.font = `500 ${(compact ? 11 : 14) / s}px ${FONT}`;
  for (const z of LABEL_ZONES) { if (compact && /^Collab/.test(z.name)) continue; c.fillStyle = mixHex(z.col, "#000000", .4); c.fillText(compact ? SHORT_NAME[z.name] || z.name : z.name, z.labelAt[0], z.labelAt[1] - 14); }
  c.fillStyle = "#8a5a2b";
  for (const [n, [x0, y0, x1, y1]] of [["Reception", RECEPTION], ["Pantry", PANTRY]]) c.fillText(n, (x0 + x1) / 2, (y0 + y1) / 2);
}
function paintRoute(c, s, big, now) {
  const P = ROUTE.pts, g = routeGoal();
  if (P) {
    c.save(); c.strokeStyle = "#ee6f6a"; c.lineWidth = (big ? 4 : 2.6) / s; c.lineCap = c.lineJoin = "round";
    c.setLineDash([(big ? 7 : 5) / s, (big ? 6 : 4) / s]); c.lineDashOffset = -now / 60 / s;
    c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
  }
  if (g) paintGoal(c, s, big, now, g);
}
// where you're going: a big yellow pin with its name, and rings that pulse out from it
function paintGoal(c, s, big, now, g) {
  const u = 1 / s, R = (big ? 9 : 6.5) * u;
  for (const k of [0, .5]) { const p = (now / 1100 + k) % 1; c.strokeStyle = `rgba(214,84,90,${.9 * (1 - p)})`; c.lineWidth = (big ? 3 : 2.2) * u; c.beginPath(); c.arc(g.x, g.y, R * .6 + p * (big ? 30 : 22) * u, 0, 7); c.stroke(); }
  const H = R * 2.6, bob = Math.sin(now / 260) * 1.5 * u, tx = g.x, ty = g.y - H + bob;
  c.save(); c.lineWidth = 1.6 * u; c.strokeStyle = "#2b2b2d"; c.fillStyle = "#ffd95c";
  c.beginPath(); c.moveTo(g.x, g.y + bob * 0); c.lineTo(tx - R * .75, ty + R * .55); c.arc(tx, ty, R, Math.PI * .8, Math.PI * .2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#d6545a"; c.beginPath(); c.arc(tx, ty, R * .42, 0, 7); c.fill();
  if (g.label) {
    c.font = `400 ${(big ? 13 : 10.5) * u}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
    const w = c.measureText(g.label).width + 10 * u, h = (big ? 19 : 15) * u, ly = ty - R - h / 2 - 3 * u;
    c.fillStyle = "#2b2b2d"; c.fillRect(tx - w / 2, ly - h / 2, w, h); c.fillStyle = "#ffffff"; c.fillText(g.label, tx, ly + .5 * u);
  }
  c.restore();
}
function paintYou(c, s, big) {
  const R = big ? 40 : 60;
  c.fillStyle = "rgba(238,111,106,.22)"; c.beginPath(); c.moveTo(ME.x, ME.y); c.arc(ME.x, ME.y, R, P1.yaw - .6, P1.yaw + .6); c.closePath(); c.fill();
  // you're an arrow, pointing the way you face
  const r = (big ? 8 : 5.5) / s;
  c.save(); c.translate(ME.x, ME.y); c.rotate(P1.yaw);
  c.fillStyle = "#ee6f6a"; c.strokeStyle = "#ffffff"; c.lineWidth = 1.6 / s;
  c.beginPath(); c.moveTo(r * 1.3, 0); c.lineTo(-r * .8, r * .85); c.lineTo(-r * .35, 0); c.lineTo(-r * .8, -r * .85); c.closePath(); c.fill(); c.stroke(); c.restore();
}

/* ---------- The big map ---------- */
let bigEl = null;
function closeBigMap() { if (bigEl) { bigEl.remove(); bigEl = null; } }
function openBigMap(why) {
  closePopups(); closeDlg(); releaseLook();
  const q = trackedQuest(), task = q && curStep(q) ? taskText(q) : "";
  bigEl = document.createElement("div"); bigEl.className = "bigmap"; bigEl.setAttribute("role", "dialog"); bigEl.setAttribute("aria-label", "Map of the office");
  bigEl.innerHTML = `<div class="bh"><span>${why ? "New quest" : "Map"}</span><button class="cx" aria-label="Close map">×</button></div>
    ${q ? `<div class="bt"><b>${q.title}</b><em>${task}</em></div>` : ""}
    <div class="bc"><canvas></canvas></div>
    <div class="bl"><span><i class="you"></i>You</span><span><i class="goal"></i>Where to go next</span><span><i class="lead"></i>A leader</span><span><i class="star"></i>Has an errand</span><span><i class="walk"></i>Walkway</span></div>
    <div class="acts"><button type="button" class="btn" id="bigGo">${why ? "Show me the way" : "Back to the office"}</button><small>Tap anywhere on the map to walk there.</small></div>`;
  $("poplayer").appendChild(bigEl);
  bigEl.querySelector(".cx").onclick = closeBigMap;
  bigEl.querySelector("#bigGo").onclick = closeBigMap;
  bigEl.addEventListener("click", e => e.stopPropagation());
  const cv = bigEl.querySelector("canvas");
  cv.addEventListener("click", e => {
    const r = cv.getBoundingClientRect(), t = cv._t; if (!t) return;
    const x = ((e.clientX - r.left) * cv.width / r.width - t.ox) / t.s, y = ((e.clientY - r.top) * cv.height / r.height - t.oy) / t.s;
    if (onFloor(x, y)) { closeBigMap(); walkTo(x, y); }
  });
  drawBigMap(performance.now());
}
function drawBigMap(now) {
  if (!bigEl) return;
  const cv = bigEl.querySelector("canvas"), box = cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  const W = Math.round(box.width * dpr), H = Math.round(box.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext("2d"), s = Math.min(W / WX, H / WY) * .97, ox = (W - WX * s) / 2, oy = (H - WY * s) / 2;
  cv._t = { s, ox, oy };
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.setTransform(s, 0, 0, s, ox, oy);
  const compact = box.width < 600;
  paintFloorPlan(c, s / dpr, true, compact);
  // the leaders, by name
  c.textAlign = "center"; c.textBaseline = "top"; c.font = `400 ${(compact ? 10 : 12) * dpr / s}px ${FONT}`;
  for (const m of NPCS) {
    const errand = offerFrom(m), r = (errand ? 5 : 4) * dpr / s;
    c.fillStyle = errand ? "#e2a23b" : "#5b6ee1"; c.strokeStyle = "#ffffff"; c.lineWidth = 1.4 * dpr / s;
    c.beginPath(); c.arc(m.x, m.y, r, 0, 7); c.fill(); c.stroke();
    const l = LEADERS.find(l => l.name === m.name);
    c.fillStyle = "#2b2b2d"; c.fillText((l && l.nick) || m.name.split(" ")[0], m.x, m.y + r + 1.5 * dpr / s);
  }
  if (TREE_AT) { c.font = `400 ${16 * dpr / s}px ${FONT}`; c.textBaseline = "middle"; c.fillText("🎄", TREE_AT[0], TREE_AT[1]); }
  paintPrinter(c, s / dpr, true);
  paintRoute(c, s / dpr, true, now);
  paintYou(c, s / dpr, true);
}

/* ---------- The small map in the corner ---------- */
let miniBase2 = null, miniGoalKey = null, miniFlashT = 0;
// the printer, which people kept looking for
function paintPrinter(c, s, big) {
  const th = THINGS.find(t => t.id === "copier"); if (!th) return;
  const u = 1 / s, [x, y] = th.pos; c.save(); c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `400 ${(big ? 15 : 11) * u}px ${FONT}`; c.fillText("🖨️", x, y);
  if (big) { c.font = `400 ${11 * u}px ${FONT}`; c.fillStyle = "#2b2b2d"; c.fillText("Printer", x, y + 14 * u); }
  c.restore();
}
function drawMini2(now) {
  const w = mini.width, h = mini.height, s = Math.min(w / WX, h / WY) * .94, ox = (w - WX * s) / 2, oy = (h - WY * s) / 2;
  if (!miniBase2) {
    miniBase2 = document.createElement("canvas"); miniBase2.width = w; miniBase2.height = h;
    const b = miniBase2.getContext("2d"); b.setTransform(s, 0, 0, s, ox, oy); paintFloorPlan(b, s, false);
  }
  mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, w, h); mctx.drawImage(miniBase2, 0, 0);
  mctx.setTransform(s, 0, 0, s, ox, oy); mini._t = { s, ox, oy };
  for (const m of NPCS) { const e = offerFrom(m); mctx.fillStyle = e ? "#e2a23b" : "#5b6ee1"; mctx.beginPath(); mctx.arc(m.x, m.y, (e ? 3.8 : 2.8) / s, 0, 7); mctx.fill(); }
  paintPrinter(mctx, s, false);
  paintRoute(mctx, s, false, now);
  paintYou(mctx, s, false);
  // a new place to go: the small map glows for a few seconds so you look at it
  const g = routeGoal(), tq = g && trackedQuest(), key = g ? curStep(tq) : null;
  if (g && key !== miniGoalKey) { mini.parentElement.classList.remove("flash"); void mini.offsetWidth; mini.parentElement.classList.add("flash"); clearTimeout(miniFlashT); miniFlashT = setTimeout(() => mini.parentElement.classList.remove("flash"), 4500); }
  miniGoalKey = key;
}
function updateMaps(now) { updateRoute(now); updateTrail(now); drawMini2(now); drawBigMap(now); }
