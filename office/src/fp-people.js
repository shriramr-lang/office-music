/* ---------- People: flat crayon cut-outs that always turn to face you ----------
   Each person is drawn once, front and back, onto a small canvas, and stood up in the office on a
   panel that turns about its upright to face the camera. Leaders wear name tags. */
let PX_U = 5;                // canvas pixels per world unit (more for the leaders, who you see close up)
const SPR_W = 26, SPR_H = 46;  // world size of a person's panel
function drawPerson(c, look, seated, back) {
  const W = SPR_W * PX_U, H = SPR_H * PX_U;
  c.save(); c.scale(PX_U, PX_U); c.translate(SPR_W / 2, SPR_H); c.scale(1, -1);   // origin at the feet, z up
  const ink = "#3a2a22", lw = .45;
  const fillStroke = (col, w = lw) => { c.fillStyle = col; c.fill(); c.strokeStyle = ink; c.lineWidth = w; c.lineJoin = "round"; c.stroke(); };
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const skin = look.skin, hair = look.hair || "#1f1b19", top = look.top || "#2b2b2e", pants = look.pants || "#2c3340", shoes = look.shoes || "#2b2b2e";
  const S = seated ? 1 : 0;
  // where things are: seated people are lower, with their knees toward you
  const hip = seated ? 11 : 17.5, sh = seated ? 23 : 29.5, headZ = seated ? 28.8 : 35.2, hr = 5.4;
  // legs and shoes
  if (seated) {
    rr(-5.6, 2, 4.8, 9.4, 1.6); fillStroke(pants); rr(.8, 2, 4.8, 9.4, 1.6); fillStroke(pants);
    rr(-6, 9, 12, 4, 2); fillStroke(shade(pants, 1.08));
    rr(-6, 0, 5.4, 2.6, 1.2); fillStroke(shoes); rr(.6, 0, 5.4, 2.6, 1.2); fillStroke(shoes);
  } else {
    rr(-5, 2, 4.4, hip - 1, 1.4); fillStroke(pants); rr(.6, 2, 4.4, hip - 1, 1.4); fillStroke(pants);
    rr(-5.6, 0, 5.2, 2.6, 1.2); fillStroke(shoes); rr(.4, 0, 5.2, 2.6, 1.2); fillStroke(shoes);
  }
  // body: the top, with arms down the sides
  c.beginPath(); c.moveTo(-6.6, sh); c.quadraticCurveTo(-7.2, hip + 3, -5.8, hip - .5); c.lineTo(5.8, hip - .5); c.quadraticCurveTo(7.2, hip + 3, 6.6, sh); c.quadraticCurveTo(0, sh + 1.6, -6.6, sh); c.closePath(); fillStroke(top);
  if (look.pattern === "dots" && !back) { c.fillStyle = look.trim || "#ffffff"; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-3.5 + (k % 3) * 3.5, hip + 3 + Math.floor(k / 3) * 4, .5, 0, 7); c.fill(); } }
  if (look.collarCol && !back) { c.beginPath(); c.moveTo(-2.4, sh + .6); c.lineTo(0, sh - 2.4); c.lineTo(2.4, sh + .6); c.fillStyle = look.collarCol; c.fill(); }
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(s * 6.4, sh - .3); c.quadraticCurveTo(s * 8.6, sh - 4, s * 8.2, hip + (seated ? 1.5 : -1)); c.lineTo(s * 6.2, hip + (seated ? 1.5 : -1)); c.quadraticCurveTo(s * 6.8, sh - 4, s * 5.2, sh - 1); c.closePath(); fillStroke(shade(top, .92));
    c.beginPath(); c.arc(s * 7.2, hip + (seated ? .8 : -1.8), 1.25, 0, 7); fillStroke(skin);
  }
  // neck and head
  rr(-1.5, sh - .5, 3, 2.4, .8); fillStroke(skin);
  const hy = headZ;
  const bald = look.hairStyle === "bald";
  const longHair = ["straight", "wavy", "curlyLong", "sidePony"].includes(look.hairStyle);
  if (longHair) { c.beginPath(); c.moveTo(-hr - .6, hy + 1); c.quadraticCurveTo(-hr - 1.4, hy - 7, -hr + .4, hy - 8.4); c.lineTo(hr - .4, hy - 8.4); c.quadraticCurveTo(hr + 1.4, hy - 7, hr + .6, hy + 1); c.closePath(); fillStroke(hair); if (look.ends) { c.beginPath(); c.rect(-hr, hy - 8.4, hr * 2, 2); c.fillStyle = look.ends; c.fill(); } }
  if (look.hairStyle === "pony" && back) { c.beginPath(); c.ellipse(0, hy - 5, 1.8, 4, 0, 0, 7); fillStroke(hair); }
  // ears
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * hr, hy - .4, 1.2, 1.6, 0, 0, 7); fillStroke(skin); }
  c.beginPath(); c.ellipse(0, hy, hr, hr * 1.05, 0, 0, 7); fillStroke(back && !bald ? hair : skin);
  if (back) {
    if (bald) { c.beginPath(); c.ellipse(0, hy - 1.5, hr * .98, hr * .55, 0, Math.PI, 2 * Math.PI); c.fillStyle = hexA(hair, .55); c.fill(); }
  } else {
    // face: eyes, brows, cheeks and a smile
    c.fillStyle = ink;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 2, hy - .1, .55, .75, 0, 0, 7); c.fill(); }
    if (look.brows) { c.strokeStyle = shade(hair, 1); c.lineWidth = .55; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.1, hy + 1.6); c.lineTo(s * 3, hy + 1.4); c.stroke(); } }
    c.fillStyle = "rgba(238,111,106,.35)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 3.3, hy - 1.7, 1.1, .7, 0, 0, 7); c.fill(); }
    // beards
    const b = look.beard, bc = look.beardCol || hair;
    if (b === "full" || b === "short" || b === "scruff") {
      // round the jaw from ear to ear, leaving the mouth clear, and a moustache above it
      const low = hy - hr * 1.12 - (b === "full" ? 1 : 0);
      c.beginPath(); c.moveTo(-hr + .3, hy - 1); c.quadraticCurveTo(-hr + .2, low + 1, 0, low); c.quadraticCurveTo(hr - .2, low + 1, hr - .3, hy - 1);
      c.lineTo(hr - 1.4, hy - 1.6); c.quadraticCurveTo(2.6, hy - 4.6, 0, hy - 4.2); c.quadraticCurveTo(-2.6, hy - 4.6, -hr + 1.4, hy - 1.6); c.closePath();
      c.fillStyle = b === "scruff" ? hexA(bc.length === 7 ? bc : "#1f1b19", .45) : bc; c.fill();
      if (b !== "scruff") { c.beginPath(); c.ellipse(0, hy - 2.2, 2.3, .7, 0, 0, 7); c.fill(); }
    } else if (b === "stubble") { c.beginPath(); c.ellipse(0, hy - 3, hr * .78, 2.2, 0, 0, Math.PI, true); c.fillStyle = hexA(bc.length === 7 ? bc : "#1f1b19", .25); c.fill(); }
    else if (b === "goatee") { c.beginPath(); c.ellipse(0, hy - 4.4, 1.6, 1.4, 0, 0, 7); c.fillStyle = bc; c.fill(); }
    c.strokeStyle = b === "full" || b === "short" ? "#f4e9e0" : ink; c.lineWidth = .5; c.beginPath(); c.arc(0, hy - 1.6, 1.5, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    if (look.glasses) { const g = look.glasses; c.strokeStyle = g.col || ink; c.lineWidth = .5; for (const s of [-1, 1]) { c.beginPath(); g.shape === "round" ? c.arc(s * 2.1, hy, 1.6, 0, 7) : c.roundRect(s * 2.1 - 1.7, hy - 1.2, 3.4, 2.5, .6); c.stroke(); } c.beginPath(); c.moveTo(-.5, hy + .2); c.lineTo(.5, hy + .2); c.stroke(); }
  }
  // hair on top
  if (!bald && !back) {
    const st = look.hairStyle;
    c.beginPath();
    if (st === "spiky") { c.moveTo(-hr - .2, hy + 1.2); for (let k = 0; k <= 6; k++) { const x = -hr + k * hr / 3; c.lineTo(x, hy + hr + (k % 2 ? 2.4 : .6)); } c.lineTo(hr + .2, hy + 1.2); c.quadraticCurveTo(0, hy + 3, -hr - .2, hy + 1.2); }
    else if (st === "curly" || st === "curlyLong") { for (let k = 0; k < 9; k++) { const a = Math.PI * (.05 + k * .9 / 8); c.moveTo(Math.cos(a) * hr + 1.6, hy + Math.sin(a) * hr * 1.05); c.arc(Math.cos(a) * hr, hy + Math.sin(a) * hr * 1.05, 1.8, 0, 7); } c.ellipse(0, hy + 2.4, hr, hr * .7, 0, 0, Math.PI); }
    else if (st === "messy") { c.moveTo(-hr - .3, hy + .6); c.quadraticCurveTo(-hr - .6, hy + hr + 1.6, -1, hy + hr + 1.4); c.lineTo(0, hy + hr + 2.4); c.lineTo(1.4, hy + hr + 1.2); c.quadraticCurveTo(hr + .8, hy + hr + 1, hr + .3, hy + .6); c.quadraticCurveTo(2, hy + 3.4, -1, hy + 2.6); c.quadraticCurveTo(-3, hy + 3.4, -hr - .3, hy + .6); }
    else { c.moveTo(-hr - .3, hy + .4); c.quadraticCurveTo(-hr - .4, hy + hr + 1.4, 0, hy + hr + 1.2); c.quadraticCurveTo(hr + .4, hy + hr + 1.4, hr + .3, hy + .4); c.quadraticCurveTo(hr - 1, hy + 2.8, 1, hy + 3); c.quadraticCurveTo(-2.5, hy + 3.4, -hr - .3, hy + .4); }
    c.closePath(); fillStroke(hair);
    if (st === "pony" || st === "sidePony") { c.beginPath(); c.ellipse(st === "pony" ? 0 : hr + .5, st === "pony" ? hy + hr + 1.4 : hy - 2, 1.6, 2.2, 0, 0, 7); fillStroke(hair); }
  }
  // holiday hats
  if (look.hat === "santa") { c.beginPath(); c.moveTo(-hr - .4, hy + hr * .55); c.quadraticCurveTo(0, hy + hr + 7, hr + 3.6, hy + hr + 2.6); c.lineTo(hr + .4, hy + hr * .55); c.closePath(); fillStroke("#d63a3a"); rr(-hr - .8, hy + hr * .45 - .6, hr * 2 + 1.6, 2.2, 1.1); fillStroke("#ffffff"); c.beginPath(); c.arc(hr + 3.8, hy + hr + 2.4, 1.3, 0, 7); fillStroke("#ffffff"); }
  if (look.hat === "antlers") { c.strokeStyle = "#8a5a3c"; c.lineWidth = .9; c.lineCap = "round"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2.4, hy + hr * .8); c.lineTo(s * 3.6, hy + hr + 4); c.moveTo(s * 3.1, hy + hr + 2.4); c.lineTo(s * 5, hy + hr + 3); c.stroke(); } }
  if (look.hat === "beanie") { c.beginPath(); c.ellipse(0, hy + 2.6, hr + .4, hr * .9, 0, 0, Math.PI); c.closePath(); fillStroke(look.beanie || "#2f7f57"); rr(-hr - .6, hy + 1.6, hr * 2 + 1.2, 2, 1); fillStroke("#ffffff"); }
  c.restore();
  return [W, H];
}
function personTex(look, seated, back) {
  const c = document.createElement("canvas"); c.width = SPR_W * PX_U; c.height = SPR_H * PX_U;
  drawPerson(c.getContext("2d"), look, seated, back);
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; t.userData = { c };
  return t;
}
const PERSON_GEO = new T3.PlaneGeometry(SPR_W, SPR_H).translate(0, SPR_H / 2, 0);
const PEOPLE3 = [], PEOPLE_SCALE = .9;
// a person in the 3D office: m has x, y (where they are), f (which way they face), seated
function addPerson(m, look) {
  PX_U = m.leader ? 9 : 5;
  const front = personTex(look, m.seated, false), back = personTex(look, m.seated, true);
  const mat = new T3.MeshLambertMaterial({ map: front, alphaTest: .5, side: T3.DoubleSide });
  const mesh = new T3.Mesh(PERSON_GEO, mat); mesh.userData.who = m; mesh.scale.setScalar(PEOPLE_SCALE);
  scene3.add(mesh);
  const p = { m, mesh, front, back, look, bob: Math.random() * 6, showing: "front" };
  m.p3 = p; PEOPLE3.push(p);
  return p;
}
// leaders get a name tag over their heads
function nameTag(m) {
  const first = m.name.split(" ")[0], nick = (LEADERS.find(l => l.name === m.name) || {}).nick;
  const t = signTex(nick ? `${first} (${nick})` : first, { size: 40, fg: "#ffffff", bg: "#2b2b2d" });
  const sp = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  const h = 2.4; sp.scale.set(h * signAspect(t), h, 1); scene3.add(sp); m.tag = sp;
}

/* ---------- The crowd: everyone else, at desks, in meetings, in the pantry and walking about ---------- */
const CROWD = [];
const FIRST_LINES = [
  "Happy holidays! Busy week before the break.",
  "Hi! Just finishing a few things before the holidays.",
  "Welcome to the office! Grab a coffee from the pantry, it's the best thing on this floor.",
  "Hello! Looking for the Easter eggs? Some of them are hiding in plain sight.",
  "Hey! Have you said hi to the leaders yet? They're all around the floor.",
  "Morning! Mind the beanbags in the collab corner, they swallow people whole.",
  "Hi there. If you see the board room TV, it's showing Plum TV again.",
  "Hello! I'm on my third cup of tea today. It's that kind of week.",
];
function crowdLook(r) {
  const fem = r() < .45;
  const top = pick(TOPS, r);
  const look = {
    skin: pick(["#f1c8a5", "#e0a77f", "#c68a5c", "#a46a3f", "#d8a070", "#b97f55", "#eab88c"], r),
    hair: pick(["#1f1b19", "#1f1b19", "#2a1d14", "#3b2618", "#161414", "#4a3426"], r),
    hairStyle: fem ? pick(["straight", "wavy", "curlyLong", "pony", "sidePony", "curly"], r) : pick(["short", "short", "messy", "spiky", "bald", "curly"], r),
    top, pants: pick(["#2c3340", "#2b2b2e", "#3d4a6b", "#5a5f6b", "#2c3a66", "#6b4f3a"], r), shoes: pick(SHOE_COLS, r),
    brows: !fem, pattern: r() < .12 ? "dots" : "plain",
  };
  if (!fem && r() < .35) look.beard = pick(["full", "stubble", "short", "scruff"], r);
  if (r() < .28) look.glasses = { col: pick(["#141212", "#7a7a7e", "#8a5a3c"], r), shape: r() < .3 ? "round" : "" };
  const hr = r(); if (hr < .14) look.hat = "santa"; else if (hr < .22) look.hat = "antlers"; else if (hr < .27) { look.hat = "beanie"; look.beanie = pick(["#2f7f57", "#d63a3a", "#5b6ee1"], r); }
  return look;
}
function addCrowd(x, y, seated, team, r, extra = {}) {
  const m = { name: "Plum team", team, seed: 7000 + CROWD.length * 53, x, y, seated, crowd: true, ...extra };
  m.look = crowdLook(r);
  m.lines = [pick(FIRST_LINES, r)];
  const near = LEADERS.find(l => l.zone === team);
  if (near && r() < .6) m.lines = [`Hi! I'm in ${team}. ${near.name.split(" ")[0]} leads us and sits just over there, go and say hello.`];
  m.ask = []; m.cta = null;
  CROWD.push(m); return m;
}
function buildCrowd() {
  const r = mulberry(2026);
  // most empty desks have someone at them
  for (const d of DESKS) {
    if (d.taken || d.board || r() < .25) continue;
    d.crowd = addCrowd(d.px, d.py, true, d.zone ? d.zone.name : "Plum", r, { f: d.f, desk: d });
  }
  // meetings going on in about half the rooms
  for (const room of ROOMS) {
    if (room.kind !== "meet" || !room.chairs || r() < .45) continue;
    const cx = (room.x0 + room.x1) / 2, cy = (room.y0 + room.y1) / 2;
    room.chairs.forEach(([x, y, ax], k) => { if (k === 0 || r() < .8) addCrowd(x, y, true, room.name, r, { room, f: ax === "x" ? (x < cx ? "E" : "W") : (y < cy ? "S" : "N") }); });
    if (room.chairs.length > 1 && r() < .5) addCrowd(cx + (room.x1 - room.x0) * .32, cy + (room.y1 - room.y0) * .3, false, room.name, r, { room });
  }
  // a few in the pantry, round the table and by the coffee machine
  const [px0, py0, px1, py1] = PANTRY;
  for (const [x, y] of [[px0 + 20, py0 + 20], [px0 + 50, py0 + 22], [px0 + 82, py0 + 40], [px1 - 12, py1 - 8]]) if (canStand(x, y)) addCrowd(x, y, false, "Pantry", r);
  const [nx0, ny0] = NPANTRY;
  for (const [x, y] of [[nx0 + 58, ny0 + 38], [nx0 + 70, ny0 + 32]]) if (canStand(x, y)) addCrowd(x, y, false, "Pantry", r);
  // chatting in the collab corners
  for (const z of ZONES.filter(z => z.collab)) {
    const [x0, y0, x1, y1] = z.rects[0];
    for (let k = 0; k < 3; k++) { const x = x0 + 12 + r() * (x1 - x0 - 24), y = y0 + 12 + r() * (y1 - y0 - 24); if (canStand(x, y, 4)) addCrowd(x, y, false, z.name, r); }
  }
  // and people walking between places
  const spots = [...PLACES.map(p => [p[1], p[2]]), ...ZONES.filter(z => z.labelAt).map(z => z.labelAt)].filter(([x, y]) => canStand(x, y));
  for (let k = 0; k < 12; k++) {
    const [x, y] = spots[Math.floor(r() * spots.length)];
    const m = addCrowd(x, y, false, "Plum", r, { walker: true, spots, wait: r() * 4 });
    m.lines = [pick(FIRST_LINES, r)];
  }
}
// a walker picks somewhere to go, walks there, waits a moment and goes again
function moveWalkers(dt) {
  for (const m of CROWD) {
    if (!m.walker || m.talking) continue;
    if (m.path && m.path.length) {
      const [tx, ty] = m.path[0], dx = tx - m.x, dy = ty - m.y, dd = Math.hypot(dx, dy), s = 22 * dt;
      if (dd <= s) { m.x = tx; m.y = ty; m.path.shift(); if (!m.path.length) { m.path = null; m.wait = 2 + Math.random() * 5; } }
      else { m.x += dx / dd * s; m.y += dy / dd * s; m.moving = true; }
      continue;
    }
    m.moving = false;
    m.wait -= dt;
    if (m.wait <= 0) {
      const [tx, ty] = m.spots[Math.floor(Math.random() * m.spots.length)];
      m.path = findPath(m.x, m.y, tx + (Math.random() - .5) * 16, ty + (Math.random() - .5) * 16);
      if (!m.path) m.wait = 1;
    }
  }
}
// every frame: turn each person to face you, show their back if you're behind them, and let them move
const _cam = new T3.Vector3();
function updatePeople(now) {
  camera.getWorldPosition(_cam);
  const t = now / 1000;
  for (const p of PEOPLE3) {
    const m = p.m, x = m.x, y = m.y;
    let z = 0;
    if (m.moving) z = Math.abs(Math.sin(t * 9 + p.bob)) * .7;
    else if (m.talking && dlg.open && talkTyping()) z = Math.abs(Math.sin(t * 12)) * .5;
    else if (m.seated) z = Math.sin(t * 1.6 + p.bob) * .12;
    p.mesh.position.set(x, z, y);
    const dx = _cam.x - x, dy = _cam.z - y;
    p.mesh.rotation.y = Math.atan2(dx, dy);
    // seen from behind (relative to where they face), show their back
    if (m.f && !m.talking) {
      const [fx, fy] = FACE[m.f], behind = fx * dx + fy * dy < -4;
      const want = behind ? "back" : "front";
      if (p.showing !== want) { p.showing = want; p.mesh.material.map = behind ? p.back : p.front; }
    } else if (p.showing !== "front") { p.showing = "front"; p.mesh.material.map = p.front; }
    if (m.tag) {
      const dist = Math.hypot(dx, dy);
      m.tag.position.set(x, (m.seated ? 34 : 40) + z, y);
      m.tag.material.opacity = clamp01((170 - dist) / 60) * clamp01((dist - 20) / 10);
      m.tag.visible = dist > 20 && dist < 170 && !(dlg.open && dlg.m === m);
    }
  }
}
