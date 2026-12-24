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
const personTarget = m => ({ kind: "npc", m, pos: () => [m.x, m.y, m.seated ? 31 : 38], label: `Talk to ${m.leader ? m.name.split(" ")[0] : "them"}`, use: () => talkTo(m),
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
    try { for (const k of Object.keys(localStorage)) if (k.startsWith("plum-office-") && k !== "plum-office-postcard") localStorage.removeItem(k); } catch (e) {}
    location.reload();
  };
  m.querySelector('[data-k="no"]').focus();
};

/* ---------- Progress: every Easter egg and every ornament on the tree. At 100%, a postcard ---------- */
// The HubSpot form that collects postcard emails (portal 7937560). Until it's set, finishers still get
// the congratulations, without the email box.
const POSTCARD_FORM = "";
const progress = () => { const n = FOUND.size + QS.orn.size, t = EGGS.length + ORNAMENTS.length; return { n, t, pct: Math.floor(n / t * 100) }; };
let progShown = null;
function syncProgress() {
  const { n, t, pct } = progress();
  $("progFill").style.width = pct + "%"; $("progPct").textContent = pct + "%";
  $("progBtn").classList.toggle("done", n >= t);
  $("progBtn").title = `Your progress: ${FOUND.size} of ${EGGS.length} Easter eggs, ${QS.orn.size} of ${ORNAMENTS.length} ornaments`;
  // the first time you reach 100%, the postcard pops up (once the star is on the tree)
  if (progShown !== null && progShown < t && n >= t) setTimeout(openPostcard, 2600);
  progShown = n;
}
const postcardState = () => { try { return localStorage.getItem("plum-office-postcard"); } catch (e) { return null; } };
function openPostcard() {
  const { n, t } = progress();
  if (n < t) {
    toast(`${FOUND.size} of ${EGGS.length} Easter eggs and ${QS.orn.size} of ${ORNAMENTS.length} ornaments. Get them all for a surprise.`);
    return;
  }
  const sent = postcardState() === "sent";
  const m = openModal("You finished", `<h2>100%. You found everything!</h2>
    <p>Every Easter egg, and every ornament on the tree. You know Plum better than some of our new joiners.</p>
    ${sent ? `<p>You're on the list for a postcard. We'll be in touch if you're picked.</p><div class="row"><button class="btn play" type="button" data-k="ok">Back to the office</button></div>`
    : POSTCARD_FORM ? `<p>We're sending postcards to a few people who finish. Leave your email, and we'll write to you for your address if you're picked.</p>
    <form novalidate><input type="text" name="firstname" placeholder="Your name" autocomplete="given-name" aria-label="Your name">
    <input type="email" name="email" placeholder="Your email" autocomplete="email" required aria-label="Your email">
    <p class="err" aria-live="polite"></p>
    <div class="row"><button class="btn" type="button" data-k="ok">No thanks</button><button class="btn play" type="submit">Send me a postcard</button></div>
    <p class="fine">We'll only use your email to get in touch about the postcard.</p></form>`
    : `<div class="row"><button class="btn play" type="button" data-k="ok">Back to the office</button></div>`}`);
  m.querySelector('[data-k="ok"]').onclick = closeModal;
  const f = m.querySelector("form"); if (!f) return;
  f.email.focus();
  f.onsubmit = async e => {
    e.preventDefault();
    const email = f.email.value.trim(), name = f.firstname.value.trim(), err = f.querySelector(".err");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "That email doesn't look right."; f.email.focus(); return; }
    err.textContent = ""; const go = f.querySelector('[type="submit"]'); go.disabled = true; go.textContent = "Sending…";
    try {
      const r = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/7937560/${POSTCARD_FORM}`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: [{ name: "email", value: email }].concat(name ? [{ name: "firstname", value: name }] : []), context: { pageUri: location.href, pageName: "Plum Office" } }) });
      if (!r.ok) throw new Error(r.status);
      try { localStorage.setItem("plum-office-postcard", "sent"); } catch (e2) {}
      m.querySelector(".box").innerHTML = `<button class="cx" aria-label="Close">×</button><h2>You're on the list</h2><p>Thanks! We'll write to you if you're picked for a postcard. Happy holidays.</p><div class="row"><button class="btn play" type="button">Back to the office</button></div>`;
      m.querySelector(".cx").onclick = closeModal; m.querySelector(".row .btn").onclick = closeModal;
    } catch (e3) { err.textContent = "That didn't go through. Please try again."; go.disabled = false; go.textContent = "Send me a postcard"; }
  };
}
$("progBtn").onclick = e => { e.stopPropagation(); openPostcard(); };
window.__progReady = true; syncProgress();
$("introGo").onclick = () => { $("intro").hidden = true; $("lookHint").hidden = !lockHint(); startOnboarding(); try { localStorage.setItem("plum-office-seen", "1"); } catch (e) {} view3.focus(); };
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
