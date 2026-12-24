/* ---------- Playing: walk and look about, talk to people, find the Easter eggs ---------- */
const UTM = "utm_source=plum_office&utm_medium=game&utm_campaign=holiday_office";
const withUtm = u => u + (u.includes("?") ? "&" : "?") + UTM;
const zoneCol = n => (ZONES.find(z => z.name === n) || {}).col || "#b07a4a";

// a team's spot for fast travel: on the walkway beside its biggest bay, looking into it
function teamSpot(name) {
  const area = z => z.rects.reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0);
  const z = ZONES.filter(z => z.name === name).sort((a, b) => area(b) - area(a))[0];
  const bx = [Math.min(...z.rects.map(r => r[0])), Math.min(...z.rects.map(r => r[1])), Math.max(...z.rects.map(r => r[2])), Math.max(...z.rects.map(r => r[3]))];
  const c = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2];
  let best = null, bd = Infinity;
  for (const [a, b, cc, d] of WALKWAYS) for (let y = b + 4; y <= d - 4; y += 3) for (let x = a + 4; x <= cc - 4; x += 3) {
    if (!canStand(x, y, 4)) continue; const dd = Math.hypot(x - c[0], y - c[1]); if (dd < bd) { bd = dd; best = [x, y]; }
  }
  return best ? [name, best[0], best[1], c] : [name, ...z.labelAt];
}
// places you can jump to from the menu
const PLACES = [
  ["Reception", RX0 + 40, RY0 + 80], ["Pantry", PX0w + 40, PY0w + 30], ["Pumpkin, the board room", BOARDROOM.x0 + 40, BOARDROOM.y0 + 7],
  ...[...new Set(ZONES.filter(z => !z.small).map(z => z.name))].map(teamSpot),
  ["North pantry", NPANTRY[0] + 40, NPANTRY[1] + 30], ["People Success bay", ...(r => [r.x0 - 14, (r.y0 + r.y1) / 2])(ROOMS.find(r => r.name === "People Success bay"))],
];

/* ---------- Everyone into the 3D office ---------- */
NPCS.forEach(m => { m.x = m.seat.x; m.y = m.seat.y; m.seated = m.seat.seated; m.f = m.seated ? m.seat.f : null; });
buildCrowd();
const STATIC = buildOffice();
buildOrnaments();
NPCS.forEach(m => { addPerson(m, m.look); nameTag(m); });
CROWD.forEach(m => addPerson(m, m.look));
// each Easter egg: where it is in 3D, an invisible box to click, and a glint while it's unfound
const HIT_MAT = new T3.MeshBasicMaterial({ visible: false });
const STAR_TEX = canvasTex(64, 64, c => { const g2 = c.createRadialGradient(32, 32, 0, 32, 32, 30); g2.addColorStop(0, "rgba(255,240,170,1)"); g2.addColorStop(.25, "rgba(255,217,92,.9)"); g2.addColorStop(1, "rgba(255,217,92,0)"); c.fillStyle = g2; c.fillRect(0, 0, 64, 64); c.fillStyle = "#fff8dc"; c.fillRect(30, 4, 4, 56); c.fillRect(4, 30, 56, 4); });
EGGS.forEach(e => {
  const [x, y, z, w, h, axis] = EGG3[e.id];
  e.pos = [x, y, z];
  e.hit = new T3.Mesh(new T3.BoxGeometry(axis === "x" ? w : 3, h, axis === "x" ? 3 : w), HIT_MAT);
  e.hit.position.copy(V(x, y, z)); e.hit.userData.egg = e; scene3.add(e.hit);
  e.glint = new T3.Sprite(new T3.SpriteMaterial({ map: STAR_TEX, transparent: true, depthWrite: false }));
  e.glint.position.copy(V(x, y, z + h / 2 + 2)); scene3.add(e.glint); e.h = h;
  // and little sparkles dancing round it, so an unfound egg catches your eye from across the room
  e.sparks = [0, 1, 2, 3].map(i => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: STAR_TEX, transparent: true, depthWrite: false })); s.userData.i = i; scene3.add(s); return s; });
  e.size = Math.max(4, Math.min(w, 14) / 2);
});

/* ---------- You ---------- */
const P1 = { yaw: 0, pitch: -.06, turnTo: null, pitchTo: null };
const SPEED = 50, RUN = 1.9;
let running = false;
let pending = null;
function walkTo(x, y, then) {
  const p = findPath(ME.x, ME.y, x, y);
  running = Math.hypot(x - ME.x, y - ME.y) > 140;
  ME.path = p && p.length ? p : null; pending = then || null; ME.slow = 0; ME.tries = 0;
  if (!ME.path && then && Math.hypot(ME.x - x, ME.y - y) < 24) { pending = null; then(); }
  if (!ME.path && !then) bump();
}
function bump() { const el = $("hint"); el.textContent = "Can't get there"; el.hidden = false; clearTimeout(bump.t); bump.t = setTimeout(() => { el.hidden = true; }, 1000); }
const angTo = (x, y) => Math.atan2(y - ME.y, x - ME.x);
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
// turn to look at something: a person's face or a thing on a wall
function lookAt(x, y, z) { P1.turnTo = angTo(x, y); P1.pitchTo = Math.max(-.5, Math.min(.3, Math.atan2(z - EYE, Math.max(8, Math.hypot(x - ME.x, y - ME.y))))); }
const keys = new Set();
const joy = { f: 0, s: 0 };
const popupOpen = () => !!document.querySelector(".poplayer > [role=dialog]");
function step(dt) {
  // easing round to look at something
  if (P1.turnTo != null) { const d = wrapA(P1.turnTo - P1.yaw); P1.yaw += d * Math.min(1, dt * 7); if (Math.abs(d) < .01) P1.turnTo = null; }
  if (P1.pitchTo != null) { const d = P1.pitchTo - P1.pitch; P1.pitch += d * Math.min(1, dt * 7); if (Math.abs(d) < .005) P1.pitchTo = null; }
  if (dlg.open || popupOpen() || !$("intro").hidden) { ME.moving = false; return; }
  let f = joy.f, s = joy.s, turn = 0;
  if (keys.has("w") || keys.has("ArrowUp")) f += 1;
  if (keys.has("s") || keys.has("ArrowDown")) f -= 1;
  if (keys.has("a")) s -= 1;
  if (keys.has("d")) s += 1;
  if (keys.has("ArrowLeft") || keys.has("q")) turn -= 1;
  if (keys.has("ArrowRight")) turn += 1;
  if (turn) { P1.yaw += turn * 2.1 * dt; P1.turnTo = null; }
  let vx = 0, vy = 0;
  const fx = Math.cos(P1.yaw), fy = Math.sin(P1.yaw);
  if (f || s) { ME.path = null; pending = null; vx = fx * f - fy * s; vy = fy * f + fx * s; }
  else if (ME.path) {
    const [tx, ty] = ME.path[0], dx = tx - ME.x, dy = ty - ME.y, dd = Math.hypot(dx, dy);
    // a turn on the way only needs passing close by; the end of the walk needs reaching
    if (dd < 1.5 || (ME.path.length > 1 && dd < 5)) { ME.path.shift(); if (!ME.path.length) arrive(); return; }
    vx = dx / dd; vy = dy / dd;
    // look the way you're walking
    P1.yaw += wrapA(Math.atan2(vy, vx) - P1.yaw) * Math.min(1, dt * 5);
  }
  const len = Math.hypot(vx, vy);
  if (!len) { ME.moving = false; return; }
  const run = keys.has("Shift") || joy.run || (ME.path && running);
  const sp = SPEED * (run ? RUN : 1) * dt * Math.min(1, len);
  ME.running = !!run;
  vx /= len; vy /= len;
  // on a walk you were sent on, never step past the next turn (that's how you'd clip a corner)
  const go = ME.path ? Math.min(sp, Math.hypot(ME.path[0][0] - ME.x, ME.path[0][1] - ME.y)) : sp;
  const nx = ME.x + vx * go, ny = ME.y + vy * go, x0 = ME.x, y0 = ME.y;
  const ok = (x, y) => canStand(x, y) && !bumpsPerson(x, y);
  if (ok(nx, ny)) { ME.x = nx; ME.y = ny; }
  else if (Math.abs(nx - ME.x) > 1e-3 && ok(nx, ME.y)) ME.x = nx;
  else if (Math.abs(ny - ME.y) > 1e-3 && ok(ME.x, ny)) ME.y = ny;
  // brushing a corner, a column or a person: ease round it instead of stopping dead
  else if ([.5, -.5, 1, -1, 1.5, -1.5].some(da => { const c = Math.cos(da), sn = Math.sin(da), ax = ME.x + (vx * c - vy * sn) * go * .8, ay = ME.y + (vx * sn + vy * c) * go * .8; if (!ok(ax, ay)) return false; ME.x = ax; ME.y = ay; return true; })) {}
  // headway is getting closer to the next turn, not just moving: sidestepping on the spot doesn't count
  if (ME.path) unstick(Math.hypot(ME.path[0][0] - x0, ME.path[0][1] - y0) - Math.hypot(ME.path[0][0] - ME.x, ME.path[0][1] - ME.y), dt);
  ME.moving = true;
}
// people take up room: you can't walk into them (moving away is always fine)
function bumpsPerson(x, y) {
  for (const p of PEOPLE3) { const m = p.m, d = Math.hypot(m.x - x, m.y - y); if (d < 5.5 && d < Math.hypot(m.x - ME.x, m.y - ME.y)) return true; }
  return false;
}
const clearOfPeople = (x, y, r = 16) => PEOPLE3.every(p => Math.hypot(p.m.x - x, p.m.y - y) >= r);
// a walk that stops making headway (a person in the way, a tight corner) finds a fresh way from where you are,
// and if that doesn't help either, takes the last bit straight
// a way to the goal that also steps round the people close by, as if they were furniture for a moment
function pathAround(goal) {
  hug(0);
  const shut = [];
  for (const q of PEOPLE3) { const m = q.m; if (Math.hypot(m.x - ME.x, m.y - ME.y) > 60 || Math.hypot(m.x - goal[0], m.y - goal[1]) < 8) continue;
    for (let gy = Math.floor((m.y - 6) / CELL); gy <= Math.floor((m.y + 6) / CELL); gy++) for (let gx = Math.floor((m.x - 6) / CELL); gx <= Math.floor((m.x + 6) / CELL); gx++) {
      const i = gy * GW + gx; if (gx < 0 || gy < 0 || gx >= GW || gy >= GH || blocked[i]) continue; blocked[i] = 1; shut.push(i); } }
  // never wall yourself in
  const me = Math.floor(ME.y / CELL) * GW + Math.floor(ME.x / CELL);
  let p; try { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = me + dy * GW + dx, k = shut.indexOf(i); if (k >= 0) { blocked[i] = 0; shut.splice(k, 1); } }
    p = findPath(ME.x, ME.y, goal[0], goal[1]); } finally { shut.forEach(i => { blocked[i] = 0; }); }
  return p && p.length ? p : findPath(ME.x, ME.y, goal[0], goal[1]);
}
const sp0 = 50;
function unstick(moved, dt) {
  const goal = ME.path[ME.path.length - 1];
  if (moved > sp0 * dt * .25) { ME.slow = 0; return; }
  ME.slow = (ME.slow || 0) + dt;
  if (ME.slow < .35) return;
  // stuck again in a new spot counts as a fresh try
  if (ME.stuckAt && Math.hypot(ME.x - ME.stuckAt[0], ME.y - ME.stuckAt[1]) > 20) ME.tries = 0;
  ME.slow = 0; ME.tries = (ME.tries || 0) + 1; ME.stuckAt = [ME.x, ME.y];
  if (Math.hypot(goal[0] - ME.x, goal[1] - ME.y) < 14 || ME.tries > 6) { ME.tries = 0; arrive(); return; }
  const p = pathAround(goal);
  if (p && p.length) { ME.path = p; if (ME.tries > 2 && p.length > 1) p.shift(); }
  else { ME.tries = 0; arrive(); }
}
function arrive() { ME.path = null; ME.moving = false; if (pending) { const f = pending; pending = null; f(); } }
let bobT = 0;
function placeCamera(dt) {
  bobT += ME.moving ? dt * 9 : 0;
  const bz = ME.moving && !reduceMotion ? Math.sin(bobT) * .35 : 0, cp = Math.cos(P1.pitch);
  camera.position.set(ME.x, EYE + bz, ME.y);
  camera.lookAt(ME.x + Math.cos(P1.yaw) * cp, EYE + bz + Math.sin(P1.pitch), ME.y + Math.sin(P1.yaw) * cp);
}

/* ---------- Keys ---------- */
const keyOf = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
addEventListener("keydown", e => {
  // a dialog box on screen (restart, postcard) gets the keys first: Esc closes it, nothing moves behind it
  if (modalEl) { if (e.key === "Escape") { e.preventDefault(); closeModal(); } return; }
  if (e.target.closest && e.target.closest("input, textarea")) return;
  const k = keyOf(e);
  if (dlg.open) {
    e.preventDefault();
    if (k === "Escape") closeDlg();
    else if (dlg.mode === "menu") {
      if (k === "ArrowUp" || k === "w") moveSel(-1);
      else if (k === "ArrowDown" || k === "s") moveSel(1);
      else if (k === " " || k === "Enter" || k === "e") choose(dlg.sel);
      else if (/^[1-9]$/.test(k)) choose(+k - 1);
    } else if (k === " " || k === "Enter" || k === "e") dlgNext();
    return;
  }
  // Esc shuts whatever's open; with nothing open, it opens (or closes) the menu
  if (k === "Escape") { if (closePopups()) return; if ($("intro").hidden) setMenu($("menu").hidden); return; }
  // Space or Enter presses an Easter egg's Next button
  if (k === " " || k === "Enter") { const nb = [...document.querySelectorAll('[role=dialog] button.sn, [role=dialog] button.next')].find(b => b.offsetParent); if (nb) { e.preventDefault(); nb.click(); return; } }
  if (popupOpen() || !$("intro").hidden || !$("menu").hidden) return;
  if (["w", "a", "s", "d", "q", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift"].includes(k)) { e.preventDefault(); keys.add(k); }
  else if (k === " " || k === "Enter" || k === "e") { e.preventDefault(); const n = nearest(); if (n) n.use(); }
});
addEventListener("keyup", e => keys.delete(keyOf(e)));
addEventListener("blur", () => keys.clear());

/* ---------- Pointer: drag to look, click or tap to walk or to talk; on touch, a stick to walk ---------- */
const ptrs = new Map();
let joyId = null;
const joyEl = $("joy"), joyKnob = joyEl.querySelector("i");
// on phones the stick is always there, resting in the bottom-left corner, half see-through until you use it
const COARSE = matchMedia("(pointer: coarse)").matches;
const joyHome = () => [Math.max(76, 20 + 56), innerHeight - 56 - Math.max(30, innerHeight * .06)];
function joyRest() {
  if (!COARSE) { joyEl.hidden = true; return; }
  const [hx, hy] = joyHome(); joyEl.hidden = false; joyEl.classList.add("rest"); joyEl.classList.remove("run");
  joyEl.style.left = hx + "px"; joyEl.style.top = hy + "px"; joyKnob.style.transform = "";
}
joyRest(); addEventListener("resize", () => { if (joyId == null) joyRest(); });
/* Mouse look: click the view once and the mouse turns your head, like most first-person games.
   A dot in the middle shows what you're pointing at; click to walk or talk; Esc gives the cursor back. */
const locked = () => document.pointerLockElement === view3;
let lockTried = 0, noLock = false;
// where the page can't lock the mouse (some embeds), clicking works as it always did
document.addEventListener("pointerlockerror", () => { noLock = true; $("lookHint").hidden = true; });
function wantLock() {
  if (noLock || locked() || !view3.requestPointerLock || dlg.open || popupOpen() || !$("intro").hidden || matchMedia("(pointer: coarse)").matches) return false;
  lockTried = performance.now();
  try { const r = view3.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) { return false; }
  return true;
}
// with the mouse locked, the browser keeps the first Esc for itself and just frees the mouse: treat that as Esc too
let selfRelease = false;
document.addEventListener("pointerlockchange", () => {
  document.body.classList.toggle("mlook", locked()); $("lookHint").hidden = locked() || !lockHint();
  if (!locked() && !selfRelease && !dlg.open && !popupOpen() && $("intro").hidden && $("menu").hidden && document.hasFocus()) setMenu(true);
  selfRelease = false;
});
const lockHint = () => !noLock && !matchMedia("(pointer: coarse)").matches && !!view3.requestPointerLock;
document.addEventListener("mousemove", e => {
  if (!locked()) return;
  const k = .0024;
  P1.yaw += e.movementX * k; P1.pitch = Math.max(-.75, Math.min(.6, P1.pitch - e.movementY * k)); P1.turnTo = P1.pitchTo = null;
});
// conversations and popups need the cursor back
function releaseLook() { if (locked()) { selfRelease = true; document.exitPointerLock(); } }
view3.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && e.button === 0) {
    if (locked()) { tapAt(innerWidth / 2, innerHeight / 2); return; }
    if (wantLock()) return;
  }
  try { view3.setPointerCapture(e.pointerId); } catch (err) {}
  const touch = e.pointerType === "touch";
  if (touch && joyId == null && e.clientX < innerWidth * .45 && e.clientY > innerHeight * .4 && !dlg.open) {
    // a touch on the resting stick grabs it where it is; anywhere else nearby, the stick comes to your thumb
    const [hx, hy] = joyHome(), onIt = Math.hypot(e.clientX - hx, e.clientY - hy) < 70, ox = onIt ? hx : e.clientX, oy = onIt ? hy : e.clientY;
    joyId = e.pointerId; Object.assign(joy, { ox, oy, f: 0, s: 0 });
    joyEl.hidden = false; joyEl.classList.remove("rest"); joyEl.style.left = ox + "px"; joyEl.style.top = oy + "px"; joyKnob.style.transform = "";
    if (onIt) view3.dispatchEvent(new PointerEvent("pointermove", { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, pointerType: "touch" }));
    return;
  }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
});
view3.addEventListener("pointermove", e => {
  if (e.pointerId === joyId) {
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const L = Math.hypot(dx, dy), R = 46;
    if (L > R) { dx *= R / L; dy *= R / L; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joy.s = Math.abs(dx) > 6 ? dx / R : 0; joy.f = Math.abs(dy) > 6 ? -dy / R : 0;
    // pushed right to the edge: run
    joy.run = Math.hypot(e.clientX - joy.ox, e.clientY - joy.oy) > R * 1.25; joyEl.classList.toggle("run", joy.run);
    return;
  }
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (Math.hypot(p.x - p.sx, p.y - p.sy) < 6) return;
  const k = e.pointerType === "touch" ? .0065 : .0045;
  const sign = 1;
  P1.yaw += dx * k * sign; P1.pitch = Math.max(-.75, Math.min(.6, P1.pitch - dy * k * sign)); P1.turnTo = P1.pitchTo = null;
});
const endPtr = e => {
  if (e.pointerId === joyId) { joyId = null; joy.f = joy.s = 0; joy.run = false; joyRest(); return; }
  const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (!p || e.type === "pointercancel") return;
  if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 7 && performance.now() - p.t < 600) tapAt(e.clientX, e.clientY);
};
view3.addEventListener("pointerup", endPtr); view3.addEventListener("pointercancel", endPtr);
view3.addEventListener("contextmenu", e => e.preventDefault());

const ray = new T3.Raycaster(), ndc = new T3.Vector2();
// what's under a point on the screen: a person, an Easter egg, the floor, or a wall in the way
function pickAt(cx, cy) {
  const r = view3.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.far = 600;
  let best = null, bd = Infinity;
  for (const p of PEOPLE3) {
    const h = ray.intersectObject(p.hit, false)[0];
    if (h && h.distance < bd) { bd = h.distance; best = { kind: "person", m: p.m, d: h.distance }; }
  }
  const w = ray.intersectObject(STATIC, false)[0];
  // Easter eggs: a generous ball round each one and its sparkle, so you don't have to hit the thing
  // exactly, and the desk or shelf it sits on doesn't get in the way
  for (const e of EGGS) {
    const [x, y, z] = e.pos; _eggSph.center.set(x, z + e.h * .35, y); _eggSph.radius = Math.max(9, e.h * .9, e.size * 1.6);
    const hit = ray.ray.intersectSphere(_eggSph, _tp); if (!hit) continue;
    // standing right up close you can be inside the ball: count that as touching it
    const d = Math.max(.5, _eggSph.center.distanceTo(ray.ray.origin) - _eggSph.radius);
    if ((d < bd || (best && best.kind === "person" && d < bd + 20)) && (!w || d < w.distance + 14)) { bd = d; best = { kind: "egg", e }; }
  }
  // things you can use (the coffee machine, the copier, reception): a generous ball round each, since
  // the thing itself is part of the room's geometry
  for (const t of TARGETS) {
    if (t.kind !== "thing") continue;
    const [x, y, z] = t.pos(); _sph.center.set(x, z, y); const hit = ray.ray.intersectSphere(_sph, _tp);
    if (!hit) continue;
    const d = hit.distanceTo(ray.ray.origin);
    // a thing wins over someone standing just in front of it
    if ((d < bd || (best && best.kind === "person" && d < bd + 25)) && (!w || d < w.distance + 16)) { bd = d; best = { kind: "thing", t, d }; }
  }
  if (w && w.distance < bd - 1) return w.point.y < .6 ? { kind: "floor", x: w.point.x, y: w.point.z } : null;
  return best;
}
const _sph = new T3.Sphere(new T3.Vector3(), 13), _eggSph = new T3.Sphere(new T3.Vector3(), 10), _tp = new T3.Vector3();
let marker = null;
function tapAt(cx, cy) {
  if (!$("intro").hidden) return;
  if (closePopups()) return;
  if (dlg.open) { if (dlg.mode === "talk") dlgNext(); return; }
  const hit = pickAt(cx, cy);
  if (!hit) return;
  if (hit.kind === "floor") { if (onFloor(hit.x, hit.y)) { walkTo(hit.x, hit.y); marker = { x: hit.x, y: hit.y, t: performance.now() }; } return; }
  const t = hit.kind === "person" ? targetOf(hit.m) : hit.kind === "thing" ? hit.t : TARGETS.find(t => t.e === hit.e);
  if (!t) return;
  // people: if you can see them and they're not far, just talk; otherwise walk over first
  if (inReach(t) || (t.kind === "npc" && hit.d < TALK_FAR && canSee(t))) t.use();
  else { const [sx, sy] = t.stand(); walkTo(sx, sy, () => t.use()); }
}

/* ---------- What's in reach: people and Easter eggs ---------- */
const standNear = (x, y) => { if (canStand(x, y)) return [x, y]; const i = nearestFree(x, y); return i >= 0 ? [(i % GW) * CELL + 2, Math.floor(i / GW) * CELL + 2] : [x, y]; };
const personTarget = m => ({ kind: "npc", m, pos: () => [m.x, m.y, m.seated ? 31 : 38], label: `Talk to ${m.leader || m.named ? m.name.split(" ")[0] : "them"}`, use: () => talkTo(m),
  stand: () => m.stand && !m.walker ? m.stand : standNear(m.x - Math.cos(angTo(m.x, m.y)) * 12, m.y - Math.sin(angTo(m.x, m.y)) * 12) });
const TARGETS = [
  ...NPCS.map(personTarget), ...CROWD.map(personTarget),
  ...EGGS.map(e => ({ kind: "egg", e, pos: () => e.pos, label: e.hint, use: () => useEgg(e), stand: () => e.stand })),
  ...THINGS.filter(th => !th.hidden).map(th => ({ kind: "thing", th, pos: () => th.pos, label: th.name, use: () => useThing(th), stand: () => th.stand })),
];
// how far you can talk to someone from: across a desk or two, as long as nothing's in the way
const TALK_NEAR = 60, TALK_FAR = 110;
// what blocks your view at eye height: solid rooms, columns and the outside walls (glass doesn't)
const OCCLUDE = [...WING_WALL.map(([a, b]) => [a, WING_Y - 1.5, b, WING_Y + 1.5]), ...ROOMS.filter(r => r.kind === "solid").map(r => [r.x0, r.y0, r.x1, r.y1]), ...PILLARS.map(([x, y]) => [x - 4.5, y - 4.5, x + 4.5, y + 4.5])];
function canSee(t) {
  const [x, y] = t.pos(), d = Math.hypot(x - ME.x, y - ME.y), n = Math.ceil(d / 3);
  for (let i = 1; i < n; i++) {
    const px = ME.x + (x - ME.x) * i / n, py = ME.y + (y - ME.y) * i / n;
    if (!onFloor(px, py)) return false;
    for (const [x0, y0, x1, y1] of OCCLUDE) if (px > x0 && px < x1 && py > y0 && py < y1) return false;
  }
  return true;
}
const targetOf = m => TARGETS.find(t => t.m === m);
function inReach(t) {
  const [x, y] = t.pos(), [sx, sy] = t.stand();
  return Math.hypot(x - ME.x, y - ME.y) < (t.kind === "npc" ? 26 : 30) || Math.hypot(sx - ME.x, sy - ME.y) < 14;
}
// the nearest thing in reach that you're more or less looking at
function nearest() {
  let best = null, bs = Infinity;
  for (const t of TARGETS) {
    const [x, y] = t.pos(), d = Math.hypot(x - ME.x, y - ME.y);
    const off = Math.abs(wrapA(angTo(x, y) - P1.yaw));
    const close = inReach(t);
    // people further off count if they're near the middle of the view and in sight
    if (!close && !(t.kind === "npc" && d < TALK_NEAR && off < .32)) continue;
    if (off > 1 && d > 8) continue;
    const score = d * .4 * (1 + off * 4) - (t.m && t.m.leader ? 8 : 0) - (t.m && questWants(t.m) ? 10 : 0);
    if (score < bs && (close || canSee(t))) { bs = score; best = t; }
  }
  return best;
}
function useEgg(e) { closeDlg(); lookAt(...e.pos); e.open(); foundEgg(e); }

/* ---------- Talking: a dialogue box, then a menu with a ▶ to pick from ---------- */
const dlg = { open: false, m: null, lines: [], i: 0, shown: 0, mode: "talk", sel: 0, opts: [], asked: new Set() };
const talkTyping = () => dlg.open && dlg.mode === "talk" && dlg.shown < (dlg.lines[dlg.i] || "").length;
const hasMenu = m => !m.crowd && (m.ask.length || m.cta || offerFrom(m));
const AGAIN = ["Hey, you're back! What else can I tell you?", "Oh hi again! Ask me anything.", "Back for more? Go on then, ask away.", "Hello again! What's on your mind?"];
function talkTo(m) {
  closePopups(); keys.clear(); ME.path = null;
  const qt = m.crowd ? { lines: [], after: [] } : questTalk(m), first = !m.crowd && !QS.met.has(firstOf(m));
  // on a first meeting, their story; after that, a quick hello and straight to questions
  const lines = qt.lines.length ? [...qt.lines, ...(first ? m.lines : [])] : first || m.crowd ? m.lines : [AGAIN[Math.floor(Math.random() * AGAIN.length)]];
  // people with their own patter say something new every time
  const qp = !qt.lines.length && !m.onb && quipsFor(m); if (qp) lines.splice(0, lines.length, ...qp);
  Object.assign(dlg, { open: true, m, lines, i: 0, shown: 0, mode: "talk", sel: 0, asked: dlg.m === m ? dlg.asked : new Set(), after: qt.after, offer: null, quiz: null, closeAfter: false });
  m.talking = true;
  if (!m.crowd) metLeader(m);
  // too close for comfort: step back a little, if there's room
  { const want = innerWidth < innerHeight ? 24 : 18, dx = ME.x - m.x, dy = ME.y - m.y, d = Math.hypot(dx, dy) || 1;
    for (let k = d; k < want; k += 1) { const x = m.x + dx / d * (k + 1), y = m.y + dy / d * (k + 1); if (!canStand(x, y)) break; ME.x = x; ME.y = y; } }
  lookAt(m.x, m.y, m.seated ? 28 : 34);
  releaseLook();
  $("dlg").hidden = false; $("dlgName").textContent = m.leader || m.named ? m.name : "Plum team";
  $("dlgTeam").textContent = m.leader ? m.team : m.team === "Plum" ? "Happy holidays" : m.team;
  drawPortrait(m); renderDlg();
}
function renderDlg() {
  const ch = $("dlgChoices");
  if (dlg.mode === "menu") {
    const nm = dlg.m.leader ? dlg.m.name.split(" ")[0] : "them";
    $("dlgText").textContent = dlg.quizOpen ? dlg.quizOpen.quiz[0] : dlg.offer ? `Will you help ${nm}?` : dlg.m.ask.length ? `What would you like to ask ${nm}?` : "Anything else?";
    $("dlgMore").hidden = true;
    if (!ch.childElementCount) {
      ch.innerHTML = dlg.opts.map((o, i) => o.kind === "cta"
        ? `<a role="option" data-i="${i}" class="cta" href="${o.href}" target="_blank" rel="noopener">${o.label}<span aria-hidden="true">↗</span></a>`
        : `<button type="button" role="option" data-i="${i}" class="${o.kind === "q" && dlg.asked.has(o.k) ? "asked" : ""} ${o.kind === "quest" || o.kind === "orn" ? "qopt" : ""}">${o.label}</button>`).join("");
      ch.hidden = false;
    }
    [...ch.children].forEach((el, i) => { el.classList.toggle("sel", i === dlg.sel); el.setAttribute("aria-selected", String(i === dlg.sel)); });
    return;
  }
  ch.hidden = true; ch.innerHTML = "";
  const L = dlg.lines[dlg.i];
  $("dlgText").textContent = L.slice(0, Math.floor(dlg.shown));
  $("dlgMore").hidden = dlg.shown < L.length;
}
function dlgNext() {
  if (dlg.mode === "menu") return;
  const L = dlg.lines[dlg.i];
  if (dlg.shown < L.length) { dlg.shown = L.length; renderDlg(); return; }
  if (dlg.i < dlg.lines.length - 1) { dlg.i++; dlg.shown = 0; renderDlg(); return; }
  if (dlg.after && dlg.after.length) { const a = dlg.after; dlg.after = []; a.forEach(f => f()); }
  if (dlg.closeAfter) { closeDlg(); return; }
  if (dlg.quiz) { openQuiz(); return; }
  if (dlg.offer || hasMenu(dlg.m)) { openMenu(); return; }
  closeDlg();
}
// a leader's question before they'll part with their ornament
function openQuiz() {
  const o = dlg.quiz; dlg.quiz = null; dlg.quizOpen = o;
  dlg.mode = "menu"; $("dlgChoices").innerHTML = "";
  dlg.opts = o.quiz[1].map(([label, ok]) => ({ kind: "ans", label, ok: !!ok, o }));
  dlg.sel = 0; renderDlg();
}
function openMenu() {
  dlg.mode = "menu"; dlg.quizOpen = null; $("dlgChoices").innerHTML = "";
  const m = dlg.m, q = offerFrom(m), orn = !m.crowd && ORN_OF(firstOf(m)), wantOrn = orn && !QS.orn.has(orn.id) && !(orn.kind === "star" && QS.q.main.step >= 1);
  dlg.opts = dlg.offer ? [{ kind: "accept", label: "Sure, I'll do it" }, { kind: "decline", label: "Maybe later" }] : [
    ...(wantOrn ? [{ kind: "orn", label: "Could I have an ornament for the tree?" }] : []),
    ...(q ? [{ kind: "quest", q, label: "Need a hand with anything?" }] : []),
    ...m.ask.map(([qq], k) => ({ kind: "q", k, label: qq })),
    ...(m.cta ? [{ kind: "cta", label: m.cta[0], href: withUtm(m.cta[1]) }] : []), { kind: "bye", label: "Bye" }];
  // land on an errand if there is one, then the first question not asked yet, or on the link once they're all asked
  let s = dlg.opts.findIndex(o => o.kind === "orn" || o.kind === "quest" || o.kind === "accept" || (o.kind === "q" && !dlg.asked.has(o.k)));
  if (s < 0) s = Math.max(0, dlg.opts.findIndex(o => o.kind === "cta"));
  dlg.sel = s; renderDlg();
}
const talkLines = (lines, o = {}) => { Object.assign(dlg, { mode: "talk", lines, i: 0, shown: 0 }, o); renderDlg(); };
function moveSel(d) { const n = $("dlgChoices").childElementCount; dlg.sel = (dlg.sel + d + n) % n; renderDlg(); }
function choose(i) {
  const o = dlg.opts[i]; if (!o) return;
  dlg.sel = i;
  if (o.kind === "q") { const qa = dlg.m.ask[o.k]; dlg.asked.add(o.k); noteAsked(dlg.m, o.k); talkLines(Array.isArray(qa[1]) ? qa[1] : [qa[1]]); }
  else if (o.kind === "quest") talkLines(o.q.offer, { offer: o.q });
  else if (o.kind === "orn") askOrnament(dlg.m);
  else if (o.kind === "ans") { dlg.quizOpen = null; o.ok ? talkLines(o.o.give, { after: [() => giveOrn(o.o)] }) : talkLines([o.o.hint]); }
  else if (o.kind === "accept") { const q = dlg.offer; acceptQuest(q); talkLines(q.accept || ["Thank you, you're a lifesaver!"], { offer: null, closeAfter: true }); }
  else if (o.kind === "decline") talkLines(["No worries! I'll be right here if you change your mind."], { offer: null });
  else if (o.kind === "cta") { const a = $("dlgChoices").children[i]; if (a && a.click) a.click(); }
  else closeDlg();
}
$("dlgChoices").addEventListener("click", e => {
  const el = e.target.closest("[data-i]"); if (!el) return; e.stopPropagation();
  const o = dlg.opts[+el.dataset.i]; if (o && o.kind === "cta") { dlg.sel = +el.dataset.i; renderDlg(); return; }   // the link opens by itself
  choose(+el.dataset.i);
});
$("dlgChoices").addEventListener("pointerover", e => { const el = e.target.closest("[data-i]"); if (el && dlg.mode === "menu") { dlg.sel = +el.dataset.i; renderDlg(); } });
function closeDlg() {
  if (!dlg.open) return;
  dlg.m.talking = false;
  dlg.open = false; dlg.m = null; dlg.mode = "talk"; $("dlg").hidden = true; $("dlgChoices").hidden = true; $("dlgChoices").innerHTML = "";
  // a quest you just took on: show where it takes you
  if (MAP_NEXT.q) { MAP_NEXT.q = null; setTimeout(() => openBigMap(true), 250); }
  P1.pitchTo = -.06;
}
$("dlgClose").onclick = e => { e.stopPropagation(); closeDlg(); };
$("dlgBox").addEventListener("click", e => { if (e.target.closest("button, a")) return; dlgNext(); });
function drawPortrait(m) {
  const pc = $("dlgFace"), c = pc.getContext("2d"), s = pc.width / 100;
  c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 100, 100);
  drawPortraitFace(c, m);
}

/* ---------- Little bursts of confetti, and the glint on unfound eggs ---------- */
const bursts = [];
function celebrate([x, y, z], n) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([x, z, y], i * 3); const c = BULB_COLS[i % 5]; col.set([c.r, c.g, c.b], i * 3); vel.push([(Math.random() - .5) * 40, 20 + Math.random() * 30, (Math.random() - .5) * 40]); }
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("color", new T3.BufferAttribute(col, 3));
  const pts = new T3.Points(geo, new T3.PointsMaterial({ size: 1.4, vertexColors: true, transparent: true }));
  scene3.add(pts); bursts.push({ pts, vel, life: 1.6 });
}
function updateBursts(dt) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i], p = b.pts.geometry.attributes.position;
    b.life -= dt;
    if (b.life <= 0) { scene3.remove(b.pts); b.pts.geometry.dispose(); bursts.splice(i, 1); continue; }
    b.vel.forEach((v, k) => { v[1] -= 50 * dt; p.setXYZ(k, p.getX(k) + v[0] * dt, Math.max(.3, p.getY(k) + v[1] * dt), p.getZ(k) + v[2] * dt); });
    p.needsUpdate = true; b.pts.material.opacity = Math.min(1, b.life);
  }
}
function updateGlints(now) {
  const t = now / 1000;
  for (const e of EGGS) {
    const on = !FOUND.has(e.id), [x, y, z] = e.pos, ph = t * 1.6 + x * .013;
    // a soft glow that's always there, with a brighter twinkle now and then
    const a = on ? .55 + .45 * Math.max(0, Math.sin(ph * 2.1)) : 0;
    e.glint.visible = on; e.glint.material.opacity = a; e.glint.scale.setScalar(5 + a * 6);
    e.sparks.forEach(s => {
      const i = s.userData.i, an = ph * .9 + i * Math.PI / 2, tw = Math.max(0, Math.sin(ph * 3 + i * 1.7));
      s.visible = on && tw > .05; if (!s.visible) return;
      s.position.copy(V(x + Math.cos(an) * e.size, y + Math.sin(an) * e.size, z + e.h / 2 + 5 + Math.sin(ph * 2 + i) * 4));
      s.material.opacity = tw; s.scale.setScalar(2 + tw * 3.5);
    });
  }
}

/* ---------- The prompt over whatever you can use ---------- */
const _v = new T3.Vector3();
function showPrompt(n) {
  const el = $("prompt");
  if (!n || dlg.open || popupOpen() || !$("menu").hidden) { el.hidden = true; return; }
  const [x, y, z] = n.pos();
  _v.copy(V(x, y, n.kind === "npc" ? (n.m.seated ? 46 : 52) : z + 8)).project(camera);
  if (_v.z > 1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1) { el.hidden = true; return; }
  const r = view3.getBoundingClientRect();
  el.hidden = false; el.style.left = r.left + (_v.x + 1) / 2 * r.width + "px"; el.style.top = r.top + (1 - _v.y) / 2 * r.height + "px";
  if (el.dataset.label !== n.label) { el.dataset.label = n.label; $("promptText").textContent = n.label; }
}

/* ---------- The map in the corner, with which way you're looking ---------- */
const mini = $("mini"), mctx = mini.getContext("2d");
let miniBase = null;
function drawMini() {
  const w = mini.width, h = mini.height, s = Math.min(w / WX, h / WY) * .94, ox = (w - WX * s) / 2, oy = (h - WY * s) / 2;
  mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, w, h);
  if (!miniBase) {
    mctx.setTransform(s, 0, 0, s, ox, oy);
    mctx.fillStyle = "#ffffff"; mctx.strokeStyle = "#3a3a3c"; mctx.lineWidth = 1.8 / s;
    for (const f of FLOORS) { mctx.beginPath(); f.forEach(([x, y], i) => i ? mctx.lineTo(x, y) : mctx.moveTo(x, y)); mctx.closePath(); mctx.fill(); mctx.stroke(); }
    for (const z of ZONES) { mctx.fillStyle = hexA(z.col, .35); for (const [x0, y0, x1, y1] of z.rects) mctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
    mctx.fillStyle = "#f3dfbf"; for (const [x0, y0, x1, y1] of [RECEPTION, PANTRY, NPANTRY, NRECEPTION]) mctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    mctx.strokeStyle = "#6b6b6e"; mctx.lineWidth = 1 / s; for (const r of ROOMS) mctx.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
    miniBase = document.createElement("canvas"); miniBase.width = w; miniBase.height = h; miniBase.getContext("2d").drawImage(mini, 0, 0);
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, w, h);
  }
  mctx.drawImage(miniBase, 0, 0);
  mctx.setTransform(s, 0, 0, s, ox, oy); mini._t = { s, ox, oy };
  for (const m of NPCS) { mctx.fillStyle = offerFrom(m) ? "#e2a23b" : "#5b6ee1"; mctx.beginPath(); mctx.arc(m.x, m.y, (offerFrom(m) ? 3.8 : 2.8) / s, 0, 7); mctx.fill(); }
  const g = questGoal();
  if (g) { const r = 6.5 / s; mctx.fillStyle = "#ee6f6a"; mctx.strokeStyle = "#2b2b2d"; mctx.lineWidth = 1.4 / s; mctx.beginPath(); mctx.moveTo(g.x, g.y - r); mctx.lineTo(g.x + r * .8, g.y); mctx.lineTo(g.x, g.y + r); mctx.lineTo(g.x - r * .8, g.y); mctx.closePath(); mctx.fill(); mctx.stroke(); }
  // the view cone, then you
  const R = 60;
  mctx.fillStyle = "rgba(238,111,106,.22)"; mctx.beginPath(); mctx.moveTo(ME.x, ME.y); mctx.arc(ME.x, ME.y, R, P1.yaw - .6, P1.yaw + .6); mctx.closePath(); mctx.fill();
  mctx.fillStyle = "#ee6f6a"; mctx.strokeStyle = "#ffffff"; mctx.lineWidth = 1.4 / s; mctx.beginPath(); mctx.arc(ME.x, ME.y, 4.2 / s, 0, 7); mctx.fill(); mctx.stroke();
}
// tap the small map for the big one
mini.addEventListener("click", e => { e.stopPropagation(); bigEl ? closeBigMap() : openBigMap(); });

/* ---------- Go to: places and leaders, a tap away ---------- */
$("travel").innerHTML = PLACES.map(([n], i) => `<button type="button" data-i="${i}"><i style="background:${zoneCol(n)}"></i>${n}</button>`).join("");
$("travel").onclick = e => { const b = e.target.closest("button[data-i]"); if (!b) return; e.stopPropagation(); setMenu(false); travelTo(+b.dataset.i); };
// the leaders, each marked with whether you've talked to them and got their ornament
function syncLeaders() {
  const ls = NPCS.filter(m => m.leader), met = ls.filter(m => QS.met.has(firstOf(m))).length;
  $("leadNote").textContent = met ? `You've talked to ${met} of ${ls.length}. Pick anyone to walk over.` : "Pick a leader to walk over to them.";
  $("leadList").innerHTML = ls.map(m => {
    const o = ORN_OF(firstOf(m)), got = o && QS.orn.has(o.id), seen = QS.met.has(firstOf(m));
    return `<button type="button" data-n="${NPCS.indexOf(m)}" class="${seen ? "met" : ""}"><i style="background:${zoneCol((LEADERS.find(l => l.name === m.name) || {}).zone)}"></i><span><span class="ln">${m.name}</span><small>${got ? "Talked · ornament ✓" : seen ? "Talked ✓" : "Not met yet"}</small></span></button>`;
  }).join("");
}
syncLeaders();
$("leadList").onclick = e => {
  const b = e.target.closest("button[data-n]"); if (!b) return;
  e.stopPropagation(); setMenu(false);
  const m = NPCS[+b.dataset.n]; jumpTo(m.stand[0], m.stand[1], 18); P1.yaw = angTo(m.x, m.y); P1.pitch = -.12; P1.turnTo = P1.pitchTo = null;
};
function jumpTo(x, y, near = 30) {
  closeDlg(); closePopups();
  let [tx, ty] = [x, y];
  if (!canStand(tx, ty) || !clearOfPeople(tx, ty, near)) {
    // the nearest spot you can stand on that's clear of people
    let best = null, bd = Infinity;
    const zone = zoneAt(tx, ty);   // stay in the same room or area
    for (let dy = -40; dy <= 40; dy += 2) for (let dx = -40; dx <= 40; dx += 2) { const x2 = tx + dx, y2 = ty + dy, d = Math.hypot(dx, dy); if (d < bd && canStand(x2, y2, 3) && clearOfPeople(x2, y2, near) && zoneAt(x2, y2) === zone && clearLine([tx, ty], [x2, y2])) { bd = d; best = [x2, y2]; } }
    if (best) [tx, ty] = best; else if (!canStand(tx, ty)) { const c = nearestFree(tx, ty); if (c >= 0) [tx, ty] = [(c % GW) * CELL + 2, Math.floor(c / GW) * CELL + 2]; }
  }
  ME.x = tx; ME.y = ty; ME.path = null; pending = null; keys.clear();
  const f = $("fade"); f.hidden = true; void f.offsetWidth; f.hidden = false; clearTimeout(jumpTo.t); jumpTo.t = setTimeout(() => { f.hidden = true; }, 500);
}
// face into the open: the direction with the most room to walk and nobody right in front of you
function faceOpen() {
  let best = P1.yaw, bl = -1;
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
    let L = 0; while (L < 120 && canStand(ME.x + cx * L, ME.y + cy * L)) L += 4;
    for (const m of [...NPCS, ...CROWD]) { const dx = m.x - ME.x, dy = m.y - ME.y, along = dx * cx + dy * cy; if (along > 0 && along < 45 && Math.abs(dx * cy - dy * cx) < 10) L = Math.min(L, along * .5); }
    if (L > bl) { bl = L; best = a; }
  }
  P1.yaw = best; P1.pitch = -.06; P1.turnTo = P1.pitchTo = null;
}
function travelTo(i) {
  const [, x, y, look] = PLACES[i];
  jumpTo(x, y);
  if (look) { P1.yaw = angTo(...look); P1.pitch = -.06; P1.turnTo = P1.pitchTo = null; } else faceOpen();
  [...$("travel").children].forEach((c, k) => c.setAttribute("aria-current", String(k === i)));
}

/* ---------- Popups from the old office: moved to the popup layer and centred ---------- */
function closePopups() {
  const open = popupOpen();
  closeSnack(); closeCal(); closeWB(); closeShelf(); closeScreen(); closeAlbum(); closeClock(); closeTree(); closeBigMap();
  return open;
}
new MutationObserver(list => { if (document.querySelector(".poplayer > [role=dialog]")) releaseLook();
  for (const rec of list) for (const n of rec.addedNodes) {
    if (!(n instanceof HTMLElement) || n.getAttribute("role") !== "dialog") continue;
    $("poplayer").appendChild(n);
    requestAnimationFrame(() => { const r = n.getBoundingClientRect(); n.style.left = Math.max(8, (innerWidth - r.width) / 2) + "px"; n.style.top = Math.max(8, (innerHeight - r.height) / 2) + "px"; });
  }
}).observe(cv.parentElement, { childList: true });
document.addEventListener("click", e => { if (e.target !== view3 && !e.target.closest("[role=dialog]") && !e.target.closest(".hud, .menu, .dlg, .mini")) closePopups(); });

/* ---------- Menu and the welcome ---------- */
function setMenu(open, tab) { $("menu").hidden = !open; $("menuBtn").setAttribute("aria-expanded", String(open)); if (open) { keys.clear(); syncLeaders(); if (tab) menuTab(tab); } }
// the menu's tabs: one list at a time
function menuTab(t) {
  document.querySelectorAll(".mtabs [data-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
  document.querySelectorAll(".mpane").forEach(p => { p.hidden = p.dataset.pane !== t; });
  $("menu").querySelector(".mpanes").scrollTop = 0;
}
document.querySelector(".mtabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) menuTab(b.dataset.tab); });
$("resumeBtn").onclick = () => setMenu(false);
$("menuBtn").onclick = e => { e.stopPropagation(); setMenu($("menu").hidden); };
$("menuClose").onclick = () => setMenu(false);
$("helpBtn").onclick = () => { setMenu(false); $("intro").hidden = false; };
/* ---------- A small dialog box, for the restart check and the postcard ---------- */
let modalEl = null;
function closeModal() { if (!modalEl) return false; modalEl.remove(); modalEl = null; return true; }
function openModal(label, html) {
  closeModal(); setMenu(false);
  if (document.pointerLockElement) document.exitPointerLock();
  modalEl = document.createElement("div"); modalEl.className = "modal"; modalEl.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${label}"><button class="cx" aria-label="Close">×</button>${html}</div>`;
  document.body.appendChild(modalEl);
  modalEl.querySelector(".box").tabIndex = -1; modalEl.querySelector(".box").focus();
  modalEl.addEventListener("click", e => { if (e.target === modalEl) closeModal(); e.stopPropagation(); });
  modalEl.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") closeModal(); });
  modalEl.querySelector(".cx").onclick = closeModal;
  return modalEl;
}

/* ---------- Restart: ask first, then wipe everything this game saved and start fresh ---------- */
$("resetBtn").onclick = () => {
  const m = openModal("Restart the game", `<h2>Restart the game?</h2>
    <p>You'll lose all your progress: the Easter eggs you've found, the ornaments on the tree, your errands and what's in your bag. This can't be undone.</p>
    <div class="row"><button class="btn" type="button" data-k="no">Keep playing</button><button class="btn danger" type="button" data-k="yes">Restart</button></div>`);
  m.querySelector('[data-k="no"]').onclick = closeModal;
  m.querySelector('[data-k="yes"]').onclick = () => {
    track("restart", { progress_pct: progress().pct }); try { for (const k of Object.keys(localStorage)) if (k.startsWith("plum-office-") && k !== "plum-office-visitor" && k !== "plum-office-name") localStorage.removeItem(k); } catch (e) {}
    setTimeout(() => location.reload(), 400);   // a moment for the restart to reach analytics
  };
  m.querySelector('[data-k="no"]').focus();
};

/* ---------- Progress: every Easter egg and every ornament on the tree. At 100%, your own card to post ---------- */
const progress = () => { const n = FOUND.size + QS.orn.size, t = EGGS.length + ORNAMENTS.length; return { n, t, pct: Math.floor(n / t * 100) }; };
let progShown = null;
function syncProgress() {
  const { n, t, pct } = progress();
  $("progFill").style.width = pct + "%"; $("progPct").textContent = pct + "%";
  $("progBtn").classList.toggle("done", n >= t);
  $("progBtn").title = `Your progress: ${FOUND.size} of ${EGGS.length} Easter eggs, ${QS.orn.size} of ${ORNAMENTS.length} ornaments`;
  if (n >= t && !store("plum-office-done")) { store("plum-office-done", String(playSecs())); track("complete", { play_seconds: playSecs() }); }
  // the moment you reach 100%, your card pops up
  if (progShown !== null && progShown < t && n >= t) setTimeout(openShareCard, 2600);
  progShown = n;
}
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------- How long you've played: counted while the page is open and in front ---------- */
let playT = +(store("plum-office-time") || 0), playLast = performance.now();
const playSecs = () => Math.round(playT);
setInterval(() => { const now = performance.now(); if (!document.hidden && $("intro").hidden) playT += (now - playLast) / 1000; playLast = now; store("plum-office-time", String(Math.round(playT))); }, 5000);
// your visitor number: made up once, and the same every time you look at your card
const visitorNo = () => { let v = store("plum-office-visitor"); if (!v) { v = String(1000 + Math.floor(Math.random() * 9000)); store("plum-office-visitor", v); } return v; };
const fmtTime = s => s < 60 ? "under a minute" : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} hr ${Math.round(s % 3600 / 60)} min`;

/* ---------- Your card: something of your own to post when you've found everything ---------- */
const WAVE_IMG = "data:image/jpeg;base64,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";
const SHARE_URL = "https://www.plumhq.com/office";
let waveImg = null;
async function drawCard(cv, name) {
  const c = cv.getContext("2d"), W = 1080, H = 1080; cv.width = W; cv.height = H;
  if (!waveImg) { waveImg = new Image(); waveImg.src = WAVE_IMG; await waveImg.decode().catch(() => {}); }
  const logo = document.querySelector(".byline img");
  try { await Promise.all(['400 60px "GT Alpina"', 'italic 300 60px "GT Alpina"', '400 30px "Passenger Sans"'].map(f => document.fonts.load(f))); } catch (e) {}
  c.fillStyle = "#f6dfe8"; c.fillRect(0, 0, W, H);
  // the logo, as in the menu
  if (logo && logo.naturalWidth) { const h = 62, w = logo.naturalWidth / logo.naturalHeight * h; c.drawImage(logo, 80, 78, w, h); c.fillStyle = "#1d1d1f"; c.font = 'italic 300 76px "GT Alpina", Georgia, serif'; c.textBaseline = "alphabetic"; c.fillText("Office", 80 + w + 18, 136); }
  // the big line
  c.fillStyle = "#1d1d1f"; c.font = '400 84px "GT Alpina", Georgia, serif'; c.letterSpacing = "-2px";
  ["I found all " + EGGS.length, "Easter eggs and", "filled the tree."].forEach((t, k) => c.fillText(t, 80, 318 + k * 96));
  c.letterSpacing = "0px";
  // Lincy, waving
  if (waveImg.naturalWidth) c.drawImage(waveImg, W - 470, H - 619, 470, 619);
  // the details
  c.font = '400 34px "Passenger Sans", sans-serif'; c.fillStyle = "#3a3a3c";
  const done = +(store("plum-office-done") || playSecs()), when = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const rows = [name ? name.slice(0, 28) : null, `Finished in ${fmtTime(done)}`, `Card No. ${visitorNo()} · ${when}`].filter(Boolean);
  rows.forEach((t, k) => { c.fillStyle = k === 0 && name ? "#1d1d1f" : "#3a3a3c"; c.fillText(t, 80, 700 + k * 52); });
  c.fillStyle = "#d6545a"; c.font = '400 32px "Passenger Sans", sans-serif'; c.fillText("plumhq.com/office", 80, H - 84);
}
function shareText(site) {
  const done = +(store("plum-office-done") || playSecs());
  return site === "x" ? `I found all ${EGGS.length} Easter eggs and filled the Christmas tree in @getplumhq's office, in ${fmtTime(done)}. Can you beat that? 🎄`
    : `I found all ${EGGS.length} Easter eggs and filled the Christmas tree in Plum's office, in ${fmtTime(done)}. Can you beat that? 🎄\n\nWalk round it yourself: ${SHARE_URL}`;
}
function openShareCard() {
  const { n, t } = progress();
  if (n < t) { toast(`${FOUND.size} of ${EGGS.length} Easter eggs and ${QS.orn.size} of ${ORNAMENTS.length} ornaments. Get them all for a surprise.`); return; }
  const m = openModal("You found everything", `<h2>100%. You found everything!</h2>
    <p>Here's your card. Post it on LinkedIn or X, tag Plum, and we'll send you a postcard.</p>
    <canvas class="card" width="1080" height="1080" aria-label="Your Plum Office card"></canvas>
    <input type="text" name="name" placeholder="Add your name to the card" maxlength="28" autocomplete="name" aria-label="Your name, for the card">
    <div class="row share"><button class="btn" type="button" data-k="dl">Download card</button><button class="btn" type="button" data-k="li">Share on LinkedIn</button><button class="btn" type="button" data-k="x">Share on X</button></div>
    <p class="fine">Tag <a href="https://www.linkedin.com/company/plumhq/" target="_blank" rel="noopener">Plum</a> on LinkedIn or <a href="https://x.com/getplumhq" target="_blank" rel="noopener">@getplumhq</a> on X, and add your card to the post. We'll message you for your address.</p>`);
  m.querySelector(".box").classList.add("wide");
  const cv = m.querySelector("canvas.card"), inp = m.querySelector('input[name="name"]');
  inp.value = store("plum-office-name") || "";
  const redraw = () => drawCard(cv, inp.value.trim());
  redraw(); inp.addEventListener("input", () => { store("plum-office-name", inp.value.trim()); redraw(); });
  const blob = () => new Promise(r => cv.toBlob(r, "image/png"));
  const download = async () => { const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "plum-office-card.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  // on phones, share the card itself straight to the app; elsewhere, download it and open the post
  const shareTo = async site => {
    track("share_card", { method: site === "x" ? "x" : "linkedin" });
    const b = await blob(), file = new File([b], "plum-office-card.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ files: [file], text: shareText(site) + (site === "x" ? " " + SHARE_URL : "") }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    await download();
    const url = site === "x" ? `https://x.com/intent/post?text=${encodeURIComponent(shareText("x"))}&url=${encodeURIComponent(SHARE_URL)}`
      : `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText("li"))}`;
    window.open(url, "_blank", "noopener");
    toast("Your card is downloaded. Add it to the post, and tag Plum!");
  };
  m.querySelector('[data-k="dl"]').onclick = () => { track("share_card", { method: "download" }); download(); };
  m.querySelector('[data-k="li"]').onclick = () => shareTo("li");
  m.querySelector('[data-k="x"]').onclick = () => shareTo("x");
}
$("progBtn").onclick = e => { e.stopPropagation(); openShareCard(); };
window.__progReady = true; syncProgress();
$("introGo").onclick = () => { track("start", { returning: !!store("plum-office-seen") }); $("intro").hidden = true; $("lookHint").hidden = !lockHint(); startOnboarding(); try { localStorage.setItem("plum-office-seen", "1"); } catch (e) {} view3.focus(); };
document.querySelectorAll("a.cta-link").forEach(a => { a.href = withUtm(a.href); });
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; $("toasts").appendChild(t); setTimeout(() => t.remove(), 3200); }
let seen = false;
try { seen = !!localStorage.getItem("plum-office-seen"); } catch (e) {}
$("intro").hidden = seen && !new URLSearchParams(location.search).has("welcome");
$("lookHint").hidden = !$("intro").hidden || !lockHint();
if ($("intro").hidden) startOnboarding();
document.querySelectorAll(".logo-src").forEach(i => { i.src = document.querySelector(".byline img").src; });
syncEggs(); syncQuests();
$("prompt").addEventListener("click", e => { e.stopPropagation(); const n = nearest(); if (n && !dlg.open) n.use(); });

/* ---------- Each frame ---------- */
function resize3() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 90 : 82; camera.updateProjectionMatrix(); }
addEventListener("resize", resize3); resize3();
let lastT = performance.now(), roomNow = null;
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  step(dt);
  moveWalkers(dt);
  if (dlg.open && dlg.mode === "talk") { const L = dlg.lines[dlg.i]; if (dlg.shown < L.length) { dlg.shown = Math.min(L.length, dlg.shown + dt * 60); renderDlg(); } }
  placeCamera(dt);
  updatePeople(now, dt);
  updateQuests(now); updateOrnaments(now);
  for (const L of LIVE) if (!L.at || now - L.at > L.every) { L.at = now; L.draw(L.tex.userData.x, L.tex.image.width, L.tex.image.height, now); L.tex.needsUpdate = true; }
  twinkle(now); fallSnow(dt); updateGlints(now); updateBursts(dt);
  showPrompt(nearest());
  const zone = zoneAt(ME.x, ME.y);
  if (zone !== roomNow) { roomNow = zone; $("where").textContent = zone; }
  updateMaps(now); updateOnboard();
  renderer.render(scene3, camera);
  requestAnimationFrame(frame);
}
// you start at reception, looking down to the long passage and into the office
P1.yaw = Math.atan2(pw(0, 402)[1] - ME.y, pw(480, 0)[0] - ME.x);
requestAnimationFrame(frame);
