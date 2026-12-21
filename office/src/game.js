/* ---------- The team: who you'll meet, and where ----------
   Each person sits in their team's area from the layout. Who's in which team is a guess for now, and
   the dialogue is placeholder text: each person says hello, what their team does, and how. */
const DESK_NEAR = (px, py) => { const [x, y] = pw(px, py); let best = null, bd = 1e9; for (const d of DESKS) { const dd = Math.hypot(d.px - x, d.py - y); if (dd < bd && !d.taken) { bd = dd; best = d; } } return best; };
const BOARDROOM = ROOMS.find(r => r.name === "18P board room"), TENP = ROOMS.find(r => r.name === "10P meeting room");
const COPIER_AT = pw(447, 576);
// the team from the sketches, kept for later: only the leaders are in the office for now
const TEAM = [
  { name: "Asawari", team: "Marketing", spot: [RX0 + 34, RY0 + 68, "N"], act: "stand", hat: "santa", greeter: true },
  { name: "Krtin", team: "Engineering, Product & Design", spot: [PX0w + 22, PY0w + 22, "N"], act: "stir" },
  { name: "Ruhani", team: "Health & Wellness", spot: [PX0w + 72, PY0w + 22, "N"], act: "cooler", hat: "antlers" },
  { name: "Tavish", team: "Sales", spot: [...pw(925, 330), "S"], act: "explain" },
  { name: "Trayi", team: "Plum Personal", copier: true, act: "copier", hat: "santa" },
  { name: "Ganapathi", team: "Engineering, Product & Design", desk: [790, 662], act: "typing" },
  { name: "Akanksha", team: "CS", desk: [650, 350], act: "typing", hat: "santa" },
  { name: "Rhea", team: "Account managers", desk: [915, 485], act: "cough", hat: "antlers" },
  { name: "Sathvik", team: "Sales", desk: [640, 140], act: "cough" },
  { name: "Ashmita", team: "Marketing", desk: [935, 582], act: "stamp" },
  { name: "Shriram", team: "Sales", desk: [935, 125], act: "stamp", hat: "santa" },
  { name: "Avani", team: "Insurance Partnerships", desk: [935, 436], act: "typing" },
];
const leaderOf = zone => LEADERS.find(l => l.zone === zone);
const lines = p => p.greeter ? [
  `Hi, welcome to Plum! I'm ${p.name}. Happy holidays!`,
  "Plum looks after the health of people at work: group health insurance, and the care around it, from telehealth to claims.",
  "Our leaders are round the floor, each with their team. Walk up and say hi, and ask them anything. Use Go to in the menu to get somewhere fast, and keep an eye out for Easter eggs.",
] : [
  `Hi, I'm ${p.name}. Happy holidays!`,
  leaderOf(p.team) ? `Have you met ${leaderOf(p.team).name.split(" ")[0]}? ${leaderOf(p.team).he ? "He" : "She"} leads ${p.team} and sits just over there.` : "Have you met our leaders yet? You'll find them in the menu under Go to.",
];
// the leaders sit with their teams; the CEO and People Success are in their cabins
// leaders' faces, from the photos they shared: skin, hair, beard, glasses and what they wear
const LEADER_LOOK = {
  Shreyas: { skin: "#c98f5e", hair: "#1f1b19", hairStyle: "bald", beard: "full", brows: true, top: "#232326",
    portrait: { bg: "#ead0e6", face: 1.06, wear: "tee", smile: "teeth", beardCol: "#1c1816" } },
  Abhishek: { skin: "#d9a273", hair: "#1a1716", hairStyle: "short", glasses: { col: "#141212" }, beard: "stubble", brows: true, top: "#243150",
    portrait: { cut: "swept", lean: 1, vol: 6.5, bg: "#f0d2e4", face: .98, wear: "blazer", inner: "#f4f4f2", smile: "teeth", hairline: 29, part: -1, beard: "stubble", beardCol: "#1a1412" } },
  Saurabh: { skin: "#d09a6c", hair: "#1f1b19", hairStyle: "short", beard: "full", brows: true, top: "#cfe0f4",
    portrait: { cut: "neat", bg: "#74345f", bgDots: "#3e1430", face: 1, wear: "shirt", smile: "teeth", hairline: 25, recede: 4, flat: 3.5, thin: .15, part: 1, beard: "short" } },
  Avik: { skin: "#e0aa7c", hair: "#4a4644", hairStyle: "short", top: "#f4f4f2",
    portrait: { cut: "neat", vol: 3, bg: "#efd5e2", face: 1.08, wear: "shirt", smile: "soft", hairCol: "#3a3634", grey: "#9a9692", hairline: 29, part: -1 } },
  Debankur: { skin: "#c98f62", hair: "#2a2522", hairStyle: "bald", beard: "full", beardCol: "#7a7470", glasses: { col: "#9a9a9e" }, brows: true, top: "#dfe5ec",
    portrait: { bg: "#74345f", bgDots: "#3e1430", face: 1.02, wear: "shirt", smile: "closed", beard: "short", beardCol: "#3a3430", beardGrey: "#c9c4be", glasses: { col: "#8a8a90", rim: "thin" }, browCol: "#2a2522" } },
  Priya: { skin: "#b97f55", hair: "#2a1c14", hairStyle: "curly", top: "#2c3a5c",
    portrait: { bg: "#f26b5b", face: 1, wear: "tee", smile: "teeth", ends: "#7a4a2a", earrings: "#1f9e9a", pattern: "#c9b79a", brows: "thin" } },
  Atul: { skin: "#c48a5c", hair: "#1f1b19", hairStyle: "short", glasses: { col: "#141212" }, beard: "scruff", brows: true, top: "#f6f6f4",
    portrait: { cut: "messy", vol: 6.5, lean: 1, bg: "#ecd3ea", face: 1.02, wear: "polo", smile: "teeth", hairline: 28, part: -1, beard: "full" } },
  Akshay: { skin: "#c9905f", hair: "#1f1b19", hairStyle: "short", glasses: { col: "#141212" }, beard: "scruff", brows: true, top: "#f2f2f0",
    portrait: { cut: "crop", bg: "#6a4a3a", face: 1.02, wear: "tee", smile: "teeth", hairline: 22, recede: 5, flat: 5, thin: .3, part: 0, beard: "short" } },
  Chaitaanya: { skin: "#c48a5c", hair: "#1f1b19", hairStyle: "short", beard: "full", brows: true, top: "#1f1f22",
    portrait: { cut: "fade", vol: 5.5, bg: "#c9c9c9", face: 1.08, wear: "tee", smile: "teeth", hairline: 28, part: 1, beard: "short" } },
  Arun: { skin: "#b9805a", hair: "#1f1b19", hairStyle: "short", beard: "goatee", brows: true, top: "#2a3344",
    portrait: { cut: "neat", vol: 2.8, bg: "#9fbf8a", face: 1.04, wear: "blazer", tie: "#8a1f2c", smile: "teeth", hairline: 27, part: -1 } },
  Prayat: { skin: "#c48a5c", hair: "#1a1716", hairStyle: "short", beard: "full", brows: true, top: "#22305a",
    portrait: { cut: "quiff", lift: 3, vol: 6.5, lean: -1, bg: "#6fa8dc", bgDots: "#3f78b0", face: 1.04, wear: "blazer", collar: true, smile: "closed", hairline: 26, part: 0, beard: "full" } },
  Sarthak: { skin: "#c48a5c", hair: "#1a1716", hairStyle: "messy", beard: "scruff", brows: true, top: "#5568a8",
    portrait: { cut: "fringe", fringe: 33, lean: 1, vol: 5.5, bg: "#8cc152", bgDots: "#5f9a2e", face: .98, wear: "polo", smile: "closed", hair: "short", hairline: 32, part: 1, beard: "short" } },
  Ashish: { skin: "#dcae84", hair: "#1a1716", hairStyle: "spiky", glasses: { col: "#141212", shape: "round" }, beard: "full", brows: true, top: "#3a3a3d",
    portrait: { cut: "quiff", spiky: true, lift: 5, vol: 6, lean: 1, bg: "#e9e6df", face: .96, wear: "blazer", inner: "#3a2a2c", smile: "closed", hair: "short", hairline: 27, part: 1, beard: "full", glasses: { col: "#141212", shape: "round" } } },
  Aditya: { skin: "#c98f62", hair: "#151313", hairStyle: "short", glasses: { col: "#b0aca6" }, beard: "stubble", brows: true, top: "#1d2742",
    portrait: { cut: "crop", vol: 3.6, bg: "#bcd9e0", face: 1.14, wear: "polo", smile: "teeth", hairline: 27, part: 0, beard: "stubble", glasses: { col: "#a8a49e", rim: "thin" } } },
};
const MALE_HAIR = ["short", "messy", "spiky", "short", "bald"];
const PEOPLE = [
  ...LEADERS.map((l, i) => ({ ...l, act: ["typing", "clicking", "typing", "cough"][i % 4], leader: true })),
];
const NPCS = PEOPLE.map((p, i) => {
  const first = p.name.split(" ")[0];
  const m = { name: p.name, team: p.leader ? p.title : p.team, seed: 4099 + i * 131, variant: 0, role: p.act, hits: 0, greeter: !!p.greeter, leader: !!p.leader, he: p.he !== false };
  m.lines = p.leader ? [`Hi, I'm ${first}${p.nick ? `, though everyone here calls me ${p.nick}` : ""}. I'm ${/^[AEIOU]/.test(p.title) ? "an" : "the"} ${p.title} at Plum.`, ...p.say] : lines(p);
  m.ask = p.ask || [];
  m.look = { ...lookFor(m) };
  if (p.leader) {
    const r = rng(m.seed + 3);
    if (LEADER_LOOK[first]) { const { portrait, ...look } = LEADER_LOOK[first]; Object.assign(m.look, look); m.portrait = portrait; }
    // until there are photos or sketches, everyone gets the same neutral skin and dark hair
    else if (p.he) Object.assign(m.look, { skin: "#e3ad7f", hair: "#1f1b19", hairStyle: pick(MALE_HAIR.filter(h => h !== "bald"), r) });
    else Object.assign(m.look, { skin: "#e3ad7f", hairStyle: "straight", hair: "#1f1b19" });
  }
  if (p.hat) m.look.hat = p.hat;
  if (p.room) {
    const r = ROOMS.find(o => o.name === p.room), cy = (r.y0 + r.y1) / 2;
    m.seat = { kind: "spot", place: "explain", x: r.x0 + 8, y: cy, f: "E", seated: false };
    m.stand = [r.x1 - 7, cy];
    m.act = "explain";
  } else if (p.desk || p.pod) {
    const d = DESK_NEAR(...(p.desk || p.pod)); d.taken = true; d.person = m; m.desk = d;
    m.seat = { kind: "desk", place: "desk", x: d.px, y: d.py, f: d.f, seated: true };
    const [sx, sy] = d.L(0, -24); m.stand = [sx, sy];
  } else if (p.copier) {
    m.seat = { kind: "spot", place: p.act, x: COPIER_AT[0] + 9, y: COPIER_AT[1] + 22, f: "N", seated: false };
    m.stand = [m.seat.x, m.seat.y + 12];
  } else {
    const [x, y, f] = p.spot;
    m.seat = { kind: "spot", place: p.act, x, y, f, seated: false };
    m.stand = [x, y + 12];
  }
  m.role = p.room ? "explain" : p.act;
  m.baseF = m.seat.f; m.baseAct = m.role;
  return m;
});
// people at desks hit keys, click, knock paper or stamp at their own pace
const PACE = { typing: [.12, .35], clicking: [.4, 1.2], cough: [2, 4], stamp: [1.4, 3], stir: [9, 9], cooler: [6, 12], copier: [3, 5], explain: [9, 9], stand: [9, 9], wave: [9, 9] };
function clockFor(m, now) {
  const t = now / 1000;
  if (m.nextHit == null) m.nextHit = t + Math.random();
  if (t >= m.nextHit) { m.hits = (m.hits || 0) + 1; m.lastHit = t; const [a, b] = PACE[m.role] || [2, 4]; m.nextHit = t + a + Math.random() * (b - a); }
  const hit = m.lastHit == null ? 99 : t - m.lastHit, soon = clamp01(1 - (m.nextHit - t) / .12);
  return { t, hit, soon, talk: !!m.talking && talkTyping() };
}

/* ---------- You: you come in at reception ---------- */
const ME = { name: "You", seed: 777, variant: 0, role: "stand", hits: 0, x: RX0 + 24, y: RY0 + 44, f: "E", path: null, moving: false };
ME.look = { skin: "#f1c8a5", hair: "#3b2618", hairStyle: "short", top: "#c8323a", pattern: "dots", trim: "#ffffff", pants: "#2c3a66", pantsDots: false, shoes: "#2b2b2e", hat: "santa" };
const SPEED = 46;

/* ---------- Easter eggs: everything from the old office, hidden round the new one ---------- */
const B = BOARDROOM, W10 = TENP;
const SHELF = (() => { const [x0, y0] = pw(978, 330), [, y1] = pw(0, 385); return [x0, y0, x0 + 8, y1, 13]; })();
const PRINT = [RX0 + .2, RY0 + 74, RY0 + 94];   // on the reception wall, past the sign
const CLOCK_AT = [NPANTRY[0] + 40, .2];          // on the north wing's back wall, over the pantry counter
const EGGS = [
  { id: "screen", name: "Plum TV", hint: "Watch Plum TV", stand: [B.x0 + 40, B.y0 + 7], open: () => openScreen(),
    box: () => quadY(B.y0 + .4, B.x0 + 16, B.x0 + 64, 12, 30) },
  { id: "whiteboard", name: "The whiteboard", hint: "Read the whiteboard", stand: [W10.x0 + 8, (W10.y0 + W10.y1) / 2], open: () => openWB(),
    box: () => quadX(W10.x0 + .4, W10.y0 + 14, W10.y1 - 14, 10, 30) },
  { id: "shelf", name: "The bookshelf", hint: "Browse the bookshelf", stand: [SHELF[0] - 10, (SHELF[1] + SHELF[3]) / 2], open: () => openShelf(),
    box: () => [iso(SHELF[0], SHELF[1], 26), iso(SHELF[2], SHELF[1], 26), iso(SHELF[2], SHELF[3], 0), iso(SHELF[0], SHELF[3], 0)] },
  { id: "album", name: "The Humanise album", hint: "Look at the picture", stand: [RX0 + 18, RY0 + 84], open: () => openAlbum(),
    box: () => quadX(PRINT[0], PRINT[1], PRINT[2], 22, 40) },
  { id: "clock", name: "The pantry clock", hint: "Check the time", stand: [CLOCK_AT[0], 22], open: () => openClock(),
    box: () => quadY(CLOCK_AT[1] + .2, CLOCK_AT[0] - 6, CLOCK_AT[0] + 6, 30, 42) },
  { id: "snack", name: "The snack shelf", hint: "Read a snack box", stand: [PX0w + 42, PY0w + 22], open: () => openSnack(Math.floor(Math.random() * SNACK_BOXES.length)),
    box: () => floorRect(PX0w + 30, PY0w, PX0w + 58, PY0w + 6, 30) },
];
// four empty desks have someone's out-of-office board pinned up
const BOARD_DESKS = [[715, 185], [745, 350], [900, 830], [425, 760]].map(([a, b], k) => { const d = DESK_NEAR(a, b); d.taken = true; d.board = k; return d; });
BOARD_DESKS.forEach((d, k) => EGGS.push({ id: "board" + k, name: `${BITS[k % BITS.length].who}'s desk`, hint: "Read the note on the desk", stand: d.L(0, -22), open: () => openCal(k),
  box: () => [iso(...d.L(-6, 6.3, 26)), iso(...d.L(6, 6.3, 26)), iso(...d.L(6, 6.3, 16)), iso(...d.L(-6, 6.3, 16))] }));
let FOUND = new Set();
try { FOUND = new Set(JSON.parse(localStorage.getItem("plum-office-eggs") || "[]")); } catch (e) {}
function foundEgg(e) {
  if (FOUND.has(e.id)) return;
  FOUND.add(e.id);
  try { localStorage.setItem("plum-office-eggs", JSON.stringify([...FOUND])); } catch (err) {}
  syncEggs();
  const p = iso(e.stand[0], e.stand[1], 40); confetti(p[0], p[1], 26);
  toast(FOUND.size === EGGS.length ? "You found every Easter egg. Happy holidays from all of us at Plum!" : `Easter egg found: ${e.name} (${FOUND.size} of ${EGGS.length})`);
  if (FOUND.size === EGGS.length) for (let k = 0; k < 6; k++) setTimeout(() => { const q = iso(ME.x + (Math.random() - .5) * 80, ME.y + (Math.random() - .5) * 80, 50); confetti(q[0], q[1], 40); }, k * 250);
}
function syncEggs() {
  $("eggCount").textContent = `${FOUND.size}/${EGGS.length}`;
  $("eggList").innerHTML = EGGS.map(e => `<li class="${FOUND.has(e.id) ? "got" : ""}">${FOUND.has(e.id) ? e.name : "Not found yet"}</li>`).join("");
}

/* ---------- Building the scene ---------- */
ROOMS.forEach(addRoom);
buildReception();
buildPantry();
buildNorth();
buildDecor();
// the photocopier, the bookshelf in the collab corner, the picture, the clock, the screen and the whiteboard
furn(COPIER_AT[0], COPIER_AT[1], COPIER_AT[0] + 18, COPIER_AT[1] + 14, 22, () => at(COPIER_AT[0] - 70, COPIER_AT[1] - 1, () => drawCopier(g)));
furn(SHELF[0], SHELF[1], SHELF[2], SHELF[3], 30, () => wallShelf(...SHELF), { depth: SHELF[0] + (SHELF[1] + SHELF[3]) / 2 });
addItem(PRINT[0] + PRINT[1] - 1, PRINT[0] + .8, PRINT[1], PRINT[0] + .8, PRINT[2], 44, () => {
  poly(g, quadX(PRINT[0], PRINT[1] - 1, PRINT[2] + 1, 21, 41), "#ffffff", FRAME, .7);
  const im = HUMANISE_IMG[0];
  if (im.complete && im.naturalWidth) textOnX(PRINT[0] + .05, PRINT[2], 40, () => g.drawImage(im, 83, 0, 394, 315, 0, 0, PRINT[2] - PRINT[1], 18));
});
addItem(CLOCK_AT[0] + CLOCK_AT[1] - 1, CLOCK_AT[0] - 6, .8, CLOCK_AT[0] + 6, .8, 44, () => wallClockY(CLOCK_AT[0], CLOCK_AT[1] + .1, 36, 5.5));
addItem(B.x0 + B.y0 + 20, B.x0 + 16, B.y0 + .8, B.x0 + 64, B.y0 + .8, 32, now => {
  poly(g, quadY(B.y0 + .3, B.x0 + 16, B.x0 + 64, 12, 30), "#141019", FRAME, .6);
  const pts = []; for (let k = 0; k <= 40; k++) { const x = B.x0 + 18 + k * 1.1, beat = (k + Math.floor(now / 140)) % 40, z = 21 + (beat === 8 ? 5 : beat === 9 ? -4 : beat === 10 ? 2 : 0); pts.push(iso(x, B.y0 + .35, z)); }
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = "#9fe3c8"; g.lineWidth = .5; g.stroke();
  textOnY(B.y0 + .4, B.x0 + 20, 27, () => { g.fillStyle = "#ee6f6a"; g.font = "400 3px Passenger Sans, Figtree, sans-serif"; g.fillText("plum tv", 0, 0); });
});
addItem(W10.x0 + W10.y0 + 30, W10.x0 + .8, W10.y0 + 14, W10.x0 + .8, W10.y1 - 14, 32, () => {
  poly(g, quadX(W10.x0 + .4, W10.y0 + 14, W10.y1 - 14, 10, 30), "#ffffff", FRAME, .6);
  const r = mulberry(4);
  for (let k = 0; k < 5; k++) { const y = W10.y1 - 18 - k * 8, h = 3 + r() * 10; poly(g, quadX(W10.x0 + .5, y - 4, y, 13, 13 + h), ["#ee6f6a", "#5b6ee1", "#2f7f57"][k % 3], null); }
  textOnX(W10.x0 + .5, W10.y1 - 16, 28, () => { g.fillStyle = "#2b2b2e"; g.font = "400 4px Caveat, Figtree, cursive"; g.fillText("SOEB 2026", 0, 0); });
});
function wallClockY(x, y, z, r) {
  const pts = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; pts.push(iso(x + Math.cos(a) * r, y, z + Math.sin(a) * r)); }
  poly(g, pts, "#ffffff", FRAME, .8);
  const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, mi = d.getMinutes() / 60 * Math.PI * 2;
  seg(g, iso(x, y, z), iso(x + Math.sin(h) * r * .5, y, z + Math.cos(h) * r * .5), FRAME, .7);
  seg(g, iso(x, y, z), iso(x + Math.sin(mi) * r * .8, y, z + Math.cos(mi) * r * .8), FRAME, .45);
}
// out-of-office boards pinned to the dividers of four empty desks
BOARD_DESKS.forEach(d => {
  addItem(d.x + d.y + .5, d.x - 8, d.y - 8, d.x + 8, d.y + 8, 30, () => {
    const L = d.L;
    poly(g, [iso(...L(-6, 6.3, 25.5)), iso(...L(6, 6.3, 25.5)), iso(...L(6, 6.3, 16.5)), iso(...L(-6, 6.3, 16.5))], "#c98d5e", FRAME, .4);
    [[-3.5, 23, "#ffffff"], [2, 22, "#ffd95c"], [-1, 19, "#a6d8f6"]].forEach(([u, z, c]) => poly(g, [iso(...L(u, 6.2, z)), iso(...L(u + 3, 6.2, z)), iso(...L(u + 3, 6.2, z - 3)), iso(...L(u, 6.2, z - 3))], c, null));
  });
});
// every desk is an item; the person at it is drawn with it
DESKS.forEach(d => addItem(d.x + d.y, d.x - 18, d.y - 18, d.x + 18, d.y + 18, 30, now => drawDesk(d, d.person ? { F: figure(d.person, d.person.seat, pose(d.person, d.person.seat, clockFor(d.person, now))), seat: d.person.seat } : null, now), !!d.person));
buildPlants();
buildGrid();
// each team's name goes in the most open part of its area, which is also where fast travel puts you
ZONES.forEach(z => { const avoid = [...DESKS.filter(d => d.zone === z).map(d => [d.x, d.y]), ...PILLARS, ...FURNITURE.map(f => [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2])]; // the label goes on the zone's widest part, centred across it so long names fit
  z.labelRect = [...z.rects].sort((a, b) => (b[2] - b[0]) - (a[2] - a[0]))[0];
  z.labelAt = openSpot(z.labelRect, avoid.length ? avoid : [[-999, -999]]); z.labelAt[0] = (z.labelRect[0] + z.labelRect[2]) / 2; });
// the shelf, print and clock sit against walls you stand in front of; make sure their stand spots are free
EGGS.forEach(e => { if (!canStand(...e.stand)) { const i = nearestFree(...e.stand); if (i >= 0) e.stand = [(i % GW) * CELL + 2, Math.floor(i / GW) * CELL + 2]; } });
NPCS.forEach(m => { if (!canStand(...m.stand)) { const i = nearestFree(...m.stand); if (i >= 0) m.stand = [(i % GW) * CELL + 2, Math.floor(i / GW) * CELL + 2]; } });
if (!canStand(ME.x, ME.y)) { const i = nearestFree(ME.x, ME.y); ME.x = (i % GW) * CELL + 2; ME.y = Math.floor(i / GW) * CELL + 2; }

/* ---------- Camera ---------- */
const cam = { x: 0, y: 0, z: 2.6, k: 1, ox: 0, oy: 0 };
function fitZoom() { return Math.max(1.6, Math.min(3.4, Math.min(innerWidth / 430, innerHeight / 300))); }
cam.z = fitZoom();
{ const p = iso(ME.x, ME.y, 16); cam.x = p[0]; cam.y = p[1]; }
function resize() { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; }
addEventListener("resize", resize); resize();
function setZoom(z) { cam.z = Math.max(1.1, Math.min(6, z)); $("zoomOut").textContent = Math.round(cam.z / fitZoom() * 100) + "%"; }
$("zoomPlus").onclick = () => setZoom(cam.z * 1.25);
$("zoomMinus").onclick = () => setZoom(cam.z / 1.25);
$("zoomFit").onclick = () => setZoom(fitZoom());
cv.addEventListener("wheel", e => { e.preventDefault(); setZoom(cam.z * Math.exp(-e.deltaY * .0015)); }, { passive: false });
const toLogical = (cx, cy) => { const dpr = cv.width / innerWidth; return [(cx * dpr - cam.ox) / cam.k, (cy * dpr - cam.oy) / cam.k]; };
const toScreen = (lx, ly) => { const dpr = cv.width / innerWidth; return [(lx * cam.k + cam.ox) / dpr, (ly * cam.k + cam.oy) / dpr]; };

/* ---------- Moving about: keys or WASD on screen directions, or tap where to go ---------- */
const keys = new Set();
const KEYMAP = { ArrowUp: [-1, -1], w: [-1, -1], W: [-1, -1], ArrowDown: [1, 1], s: [1, 1], S: [1, 1], ArrowLeft: [-1, 1], a: [-1, 1], A: [-1, 1], ArrowRight: [1, -1], d: [1, -1], D: [1, -1] };
let pending = null;   // what to do on arrival: talk to someone or open an egg
function walkTo(x, y, then) {
  const p = findPath(ME.x, ME.y, x, y);
  ME.path = p && p.length ? p : null; pending = then || null;
  if (!ME.path && then && Math.hypot(ME.x - x, ME.y - y) < 24) { pending = null; then(); }
  if (!ME.path && !then) bump();
}
function bump() { const el = $("hint"); el.textContent = "Can't get there"; el.hidden = false; clearTimeout(bump.t); bump.t = setTimeout(() => { el.hidden = true; }, 1000); }
// on a corner, try the nearby directions so a key press slides you round it instead of stopping dead
function turnAround(vx, vy, s) {
  for (const a of [.5, -.5, 1, -1, 1.35, -1.35]) {
    const c = Math.cos(a), sn = Math.sin(a), ux = vx * c - vy * sn, uy = vx * sn + vy * c;
    if (canStand(ME.x + ux * s, ME.y + uy * s)) { ME.x += ux * s; ME.y += uy * s; return true; }
  }
  return false;
}
const faceOf = (vx, vy) => Math.abs(vx) >= Math.abs(vy) ? (vx > 0 ? "E" : "W") : (vy > 0 ? "S" : "N");
function step(dt) {
  if (dlg.open || document.querySelector(".poplayer > [role=dialog]")) { ME.moving = false; return; }
  let vx = 0, vy = 0;
  for (const k of keys) { const v = KEYMAP[k]; if (v) { vx += v[0]; vy += v[1]; } }
  if (vx || vy) { ME.path = null; pending = null; }
  else if (ME.path) {
    const [tx, ty] = ME.path[0], dx = tx - ME.x, dy = ty - ME.y, dd = Math.hypot(dx, dy);
    if (dd < 1.5) { ME.path.shift(); if (!ME.path.length) { ME.path = null; ME.moving = false; if (pending) { const f = pending; pending = null; f(); } } return; }
    vx = dx / dd; vy = dy / dd;
  }
  const len = Math.hypot(vx, vy);
  if (!len) { ME.moving = false; return; }
  vx /= len; vy /= len;
  const s = SPEED * dt, nx = ME.x + vx * s, ny = ME.y + vy * s;
  // slide along walls: try the move, then each axis on its own
  if (canStand(nx, ny)) { ME.x = nx; ME.y = ny; }
  else if (canStand(nx, ME.y)) ME.x = nx;
  else if (canStand(ME.x, ny)) ME.y = ny;
  else if (!ME.path && turnAround(vx, vy, s)) {}
  else if (ME.path) {
    // wedged on a corner while following a path: skip to the next point, or call it arrived
    ME.path.shift();
    if (!ME.path.length) { ME.path = null; ME.moving = false; if (pending) { const f = pending; pending = null; f(); } return; }
  }
  ME.f = faceOf(vx, vy); ME.moving = true;
}
addEventListener("keydown", e => {
  if (e.target.closest("input, textarea")) return;
  if (dlg.open) {
    if (e.key === "Escape") closeDlg();
    else if (dlg.choosing) { if (/^[1-9]$/.test(e.key)) askQ(+e.key - 1); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); dlgNext(); }
    return;
  }
  if (e.key === "Escape") { if (closePopups()) return; if (!$("menu").hidden) setMenu(false); return; }
  if (document.querySelector(".poplayer > [role=dialog]") || !$("intro").hidden) return;
  if (KEYMAP[e.key]) { e.preventDefault(); keys.add(e.key); }
  else if (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); const n = nearest(); if (n) n.use(); }
  else if (e.key === "+" || e.key === "=") setZoom(cam.z * 1.25);
  else if (e.key === "-") setZoom(cam.z / 1.25);
  else if (e.key === "0") setZoom(fitZoom());
});
addEventListener("keyup", e => keys.delete(e.key));
addEventListener("blur", () => keys.clear());

// what's within reach: people and Easter eggs
function targets() {
  const out = [];
  for (const m of NPCS) out.push({ kind: "npc", m, x: m.seat.x, y: m.seat.y, stand: m.stand, label: `Talk to ${m.name}`, use: () => talkTo(m), head: () => headOf(m) });
  for (const e of EGGS) out.push({ kind: "egg", e, x: e.stand[0], y: e.stand[1], stand: e.stand, label: e.hint, use: () => useEgg(e), head: () => { const b = e.box(); return [b.reduce((s, p) => s + p[0], 0) / b.length, Math.min(...b.map(p => p[1]))]; } });
  return out;
}
const TARGETS = targets();
function nearest() {
  let best = null, bd = 22;
  for (const t of TARGETS) { const d = Math.hypot(t.stand[0] - ME.x, t.stand[1] - ME.y); if (d < bd) { bd = d; best = t; } }
  return best;
}
function useEgg(e) { closeDlg(); e.open(); foundEgg(e); }
function headOf(m) { const s = m.seat; return iso(s.x, s.y, s.seated ? 31 : 40); }

// a tap or click: on someone or something, walk over and use it; on the floor, walk there
let downAt = null;
cv.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
cv.addEventListener("click", e => {
  if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;
  if (!$("intro").hidden) return;
  if (closePopups()) return;
  if (dlg.open) { if (!dlg.choosing) dlgNext(); return; }
  const [lx, ly] = toLogical(e.clientX, e.clientY);
  const hit = hitTest(lx, ly);
  if (hit) { const near = Math.hypot(hit.stand[0] - ME.x, hit.stand[1] - ME.y) < 22; if (near) hit.use(); else walkTo(hit.stand[0], hit.stand[1], () => hit.use()); return; }
  const [wx, wy] = unIso(lx, ly);
  if (!onFloor(wx, wy)) return;
  walkTo(wx, wy);
  marker = { x: wx, y: wy, t: performance.now() };
});
let marker = null;
function hitTest(lx, ly) {
  let best = null, bd = -1e9;
  for (const t of TARGETS) {
    if (t.kind === "npc") { const [sx, sy] = iso(t.x, t.y), top = t.m.seat.seated ? 31 : 40; if (lx > sx - 7 && lx < sx + 7 && ly > sy - top - 6 && ly < sy + 3 && t.x + t.y > bd) { best = t; bd = t.x + t.y; } }
    else if (inPoly({ x: lx, y: ly }, t.e.box()) && t.x + t.y > bd) { best = t; bd = t.x + t.y; }
  }
  return best;
}
function inPoly(p, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > p.y) !== (yj > p.y) && p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi) c = !c; } return c; }

/* ---------- Talking: they say their piece, then you can ask them things ---------- */
const dlg = { open: false, m: null, lines: [], i: 0, shown: 0, choosing: false, asked: new Set() };
const talkTyping = () => dlg.open && !dlg.choosing && dlg.shown < (dlg.lines[dlg.i] || "").length;
function talkTo(m) {
  closePopups();
  Object.assign(dlg, { open: true, m, lines: m.lines, i: 0, shown: 0, choosing: false, asked: new Set() });
  m.talking = true;
  // standing people turn to face you
  if (!m.seat.seated) { m.seat.f = faceOf(ME.x - m.seat.x, ME.y - m.seat.y); m.role = "explain"; m.seat.place = "explain"; }
  ME.f = faceOf(m.seat.x - ME.x, m.seat.y - ME.y);
  $("dlg").hidden = false; $("dlgName").textContent = m.name; $("dlgTeam").textContent = m.team;
  drawPortrait(m); renderDlg();
}
function renderDlg() {
  const ch = $("dlgChoices");
  if (dlg.choosing) {
    $("dlgText").textContent = dlg.m.ask.length ? `Ask ${dlg.m.he ? "him" : "her"}…` : "";
    $("dlgNext").textContent = "Bye";
    if (!ch.childElementCount) {
      ch.innerHTML = dlg.m.ask.map(([q], k) => `<button type="button" data-k="${k}" class="${dlg.asked.has(k) ? "asked" : ""}"><b>${k + 1}</b>${q}</button>`).join("");
      ch.hidden = false; const first = ch.querySelector("button:not(.asked)") || ch.querySelector("button"); first && first.focus();
    }
    return;
  }
  ch.hidden = true; ch.innerHTML = "";
  const L = dlg.lines[dlg.i];
  $("dlgText").textContent = L.slice(0, Math.floor(dlg.shown));
  const last = dlg.i >= dlg.lines.length - 1;
  $("dlgNext").textContent = !last ? "Next" : dlg.m.ask.length ? "Ask" : "Bye";
}
function dlgNext() {
  if (dlg.choosing) { closeDlg(); return; }
  const L = dlg.lines[dlg.i];
  if (dlg.shown < L.length) { dlg.shown = L.length; renderDlg(); return; }
  if (dlg.i < dlg.lines.length - 1) { dlg.i++; dlg.shown = 0; renderDlg(); return; }
  if (dlg.m.ask.length) { dlg.choosing = true; renderDlg(); return; }
  closeDlg();
}
function askQ(k) {
  const qa = dlg.m.ask[k]; if (!qa) return;
  dlg.asked.add(k); dlg.choosing = false; dlg.lines = [qa[1]]; dlg.i = 0; dlg.shown = 0; renderDlg();
}
$("dlgChoices").addEventListener("click", e => { const b = e.target.closest("button[data-k]"); if (!b) return; e.stopPropagation(); askQ(+b.dataset.k); });
function closeDlg() {
  if (!dlg.open) return;
  const m = dlg.m; m.talking = false; m.seat.f = m.baseF; m.role = m.baseAct; m.seat.place = m.seat.seated ? "desk" : m.baseAct;
  dlg.open = false; dlg.m = null; dlg.choosing = false; $("dlg").hidden = true; $("dlgChoices").hidden = true; $("dlgChoices").innerHTML = "";
}
$("dlgNext").onclick = e => { e.stopPropagation(); dlgNext(); };
$("dlgClose").onclick = e => { e.stopPropagation(); closeDlg(); };
$("dlg").addEventListener("click", e => { if (e.target.closest("button")) return; if (!dlg.choosing) dlgNext(); });
// the speaker's face, drawn small at the side of the box
function drawPortrait(m) {
  const pc = $("dlgFace"), c = pc.getContext("2d"), s = pc.width / 100;
  c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, 100, 100);
  drawPortraitFace(c, m);
}

/* ---------- Drawing each frame ---------- */
const particles = [];
function confetti(x, y, n) { for (let i = 0; i < n; i++) particles.push({ x, y, vx: (Math.random() - .5) * 2.2, vy: -Math.random() * 2.4 - .4, life: 1, color: ["#ee6f6a", "#ffd95c", "#5b6ee1", "#2f7f57", "#f6a6c9"][i % 5] }); }
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; $("toasts").appendChild(t); setTimeout(() => t.remove(), 3200); }
let lastT = performance.now(), roomNow = null;
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  step(dt);
  if (dlg.open && !dlg.choosing) { dlg.shown = Math.min(dlg.lines[dlg.i].length, dlg.shown + dt * 55); renderDlg(); }
  // the camera eases after you
  const want = iso(ME.x, ME.y, 16);
  cam.x += (want[0] - cam.x) * Math.min(1, dt * 6); cam.y += (want[1] - cam.y) * Math.min(1, dt * 6);
  const dpr = cv.width / innerWidth, k = cam.z * dpr;
  cam.k = k; cam.ox = cv.width / 2 - cam.x * k; cam.oy = cv.height / 2 - cam.y * k;
  const wantSC = Math.max(2, Math.min(4, Math.ceil(k)));
  if (wantSC !== SC) { SC = wantSC; layer.width = LAYER_W * SC; layer.height = LAYER_H * SC; }
  const view = [-cam.ox / k - 20, -cam.oy / k - 60, (cv.width - cam.ox) / k + 20, (cv.height - cam.oy) / k + 60];
  // the still parts of the office come from a cache, redrawn only when you zoom or walk out of it
  if (!cache.k || cache.k !== k || view[0] < cache.r[0] || view[1] < cache.r[1] || view[2] > cache.r[2] || view[3] > cache.r[3]) paintCache(view, k, now);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(cache.cv, Math.round(cache.r[0] * k + cam.ox), Math.round(cache.r[1] * k + cam.oy));
  g.setTransform(k, 0, 0, k, cam.ox, cam.oy);
  if (marker && now - marker.t < 700) { ellipseFloor(g, marker.x, marker.y, 3 + (now - marker.t) / 160, .1, null, PAL.coral); }
  // the moving parts: people and the desks they sit at, in depth order; after each, whatever still
  // thing stands in front of it is drawn again over it, clipped to it, so it hides behind desks and walls
  const inView = it => it.box[2] > view[0] && it.box[0] < view[2] && it.box[3] > view[1] && it.box[1] < view[3];
  const dyn = ITEMS.filter(it => it.anim && inView(it));
  for (const m of NPCS) {
    if (m.desk) continue;
    const [sx, sy] = iso(m.seat.x, m.seat.y);
    if (sx < view[0] || sx > view[2] || sy < view[1] || sy > view[3] + 40) continue;
    dyn.push({ depth: m.seat.x + m.seat.y, w: [m.seat.x - 2, m.seat.y - 2, m.seat.x + 2, m.seat.y + 2], box: [sx - 11, sy - 50, sx + 11, sy + 5], draw: () => drawStanding(m, m.seat, now) });
  }
  const meSeat = { kind: "spot", place: ME.moving ? "walk" : "stand", x: ME.x, y: ME.y, f: ME.f, seated: false }, [mx, my] = iso(ME.x, ME.y);
  dyn.push({ depth: ME.x + ME.y, w: [ME.x - 2, ME.y - 2, ME.x + 2, ME.y + 2], box: [mx - 11, my - 50, mx + 11, my + 5], draw: () => drawStanding(ME, meSeat, now) });
  dyn.sort((a, b) => a.depth - b.depth);
  const still = ITEMS.filter(it => !it.anim && inView(it));
  for (const d of dyn) {
    d.draw(now);
    const [x0, y0, x1, y1] = d.box;
    const over = still.filter(s => drawOrder(d, s) < 0 && s.box[2] > x0 && s.box[0] < x1 && s.box[3] > y0 && s.box[1] < y1);
    if (!over.length) continue;
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    over.sort((a, b) => a.order - b.order); for (const s of over) s.draw(now);
    g.restore();
  }
  // what you can use next, with a little key prompt
  const n = dlg.open ? null : nearest();
  for (const t of TARGETS) if (t.kind === "egg" && !FOUND.has(t.e.id)) sparkle(t, now);
  showPrompt(n);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += .05; p.life -= .012;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.color; g.fillRect(p.x, p.y, 2, 1.2); g.globalAlpha = 1;
  }
  // which area you're in
  const zone = zoneAt(ME.x, ME.y);
  if (zone !== roomNow) { roomNow = zone; $("where").textContent = zone; }
  drawMini();
  requestAnimationFrame(frame);
}
// Which of two things is drawn first. Where their footprints are clear of each other along x or y,
// the one further back on that axis goes first; where they overlap, their depth decides.
function drawOrder(A, B) {
  const a = A.w, b = B.w, e = .05;
  const sx = a[2] <= b[0] + e ? -1 : b[2] <= a[0] + e ? 1 : 0, sy = a[3] <= b[1] + e ? -1 : b[3] <= a[1] + e ? 1 : 0;
  if (sx && sy && sx !== sy) return (a[0] + a[2] + a[1] + a[3]) - (b[0] + b[2] + b[1] + b[3]);
  if (sx || sy) return sx || sy;
  return A.depth - B.depth;
}
// put every thing in the office in an order that respects drawOrder for each pair that overlaps on screen
(function sortItems() {
  const n = ITEMS.length, after = ITEMS.map(() => []), need = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const A = ITEMS[i];
    for (let j = i + 1; j < n; j++) {
      const B = ITEMS[j];
      if (A.box[2] <= B.box[0] || B.box[2] <= A.box[0] || A.box[3] <= B.box[1] || B.box[3] <= A.box[1]) continue;
      const o = drawOrder(A, B);
      if (o < 0) { after[i].push(j); need[j]++; } else if (o > 0) { after[j].push(i); need[i]++; }
    }
  }
  // take whatever is free to draw, nearest the back first; if a loop is left, break it at the back
  const done = new Array(n).fill(false); let ready = [];
  for (let i = 0; i < n; i++) if (!need[i]) ready.push(i);
  for (let k = 0; k < n; k++) {
    let pick;
    if (ready.length) { let bi = 0; for (let q = 1; q < ready.length; q++) if (ITEMS[ready[q]].depth < ITEMS[ready[bi]].depth) bi = q; pick = ready[bi]; ready.splice(bi, 1); }
    else { pick = -1; for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || ITEMS[i].depth < ITEMS[pick].depth)) pick = i; }
    done[pick] = true; ITEMS[pick].order = k;
    for (const j of after[pick]) if (!done[j] && --need[j] === 0) ready.push(j);
  }
})();
// the cache: floor, walls and every still item over a stretch a good way past the screen
const cache = { cv: document.createElement("canvas"), k: 0, r: [0, 0, 0, 0] };
function paintCache(view, k, now) {
  const mw = (view[2] - view[0]) * .35, mh = (view[3] - view[1]) * .35;
  const r = [view[0] - mw, view[1] - mh, view[2] + mw, view[3] + mh];
  cache.r = r; cache.k = k;
  cache.cv.width = Math.ceil((r[2] - r[0]) * k); cache.cv.height = Math.ceil((r[3] - r[1]) * k);
  const c = cache.cv.getContext("2d");
  g = c;
  c.setTransform(k, 0, 0, k, -r[0] * k, -r[1] * k);
  drawFloors(r); drawWalls(now);
  ITEMS.filter(it => !it.anim && it.box[2] > r[0] && it.box[0] < r[2] && it.box[3] > r[1] && it.box[1] < r[3]).sort((a, b) => a.order - b.order).forEach(it => it.draw(now));
  g = mainG;
}
const inRect = (p, [x0, y0, x1, y1]) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1;
const BG = "#f1ede6";
function drawStanding(m, seat, now) {
  const F = figure(m, seat, pose(m, seat, clockFor(m, now))), anchor = iso(seat.x, seat.y, 0);
  shadowAt(seat.x, seat.y, 5);
  crayon(anchor, c => drawLower(c, F)); crayon(anchor, c => drawUpper(c, F)); drawHeld(F);
  if (m.talking && talkTyping()) speechBubble(F.S.head, now);
}
// unfound eggs glint now and then, so there's something to spot
function sparkle(t, now) {
  const ph = ((now / 1000 + t.x * .013) % 3.2) / 3.2;
  if (ph > .18) return;
  const [hx, hy] = t.head(), a = Math.sin(ph / .18 * Math.PI), s = 2.4 * a;
  g.save(); g.globalAlpha = a; g.strokeStyle = "#ffd95c"; g.lineWidth = .7;
  g.beginPath(); g.moveTo(hx - s, hy - 3); g.lineTo(hx + s, hy - 3); g.moveTo(hx, hy - 3 - s); g.lineTo(hx, hy - 3 + s); g.stroke(); g.restore();
}
function showPrompt(n) {
  const el = $("prompt");
  if (!n || document.querySelector(".poplayer > [role=dialog]")) { el.hidden = true; return; }
  const [hx, hy] = n.head(), [sx, sy] = toScreen(hx, hy - 8);
  el.hidden = false; el.style.left = sx + "px"; el.style.top = sy + "px";
  if (el.dataset.label !== n.label) { el.dataset.label = n.label; $("promptText").textContent = n.label; }
}

/* ---------- The map in the corner ---------- */
const mini = $("mini"), mctx = mini.getContext("2d");
let miniBase = null;
function drawMini() {
  const w = mini.width, h = mini.height, s = Math.min(w / WX, h / WY) * .94, ox = (w - WX * s) / 2, oy = (h - WY * s) / 2;
  mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, w, h);
  if (miniBase) { mctx.drawImage(miniBase, 0, 0); mctx.setTransform(s, 0, 0, s, ox, oy); miniDots(s); mini._t = { s, ox, oy }; return; }
  mctx.setTransform(s, 0, 0, s, ox, oy);
  mctx.fillStyle = "#ffffff"; mctx.strokeStyle = "#3a3a3c"; mctx.lineWidth = 1.5 / s * 1.2;
  for (const f of FLOORS) { mctx.beginPath(); f.forEach(([x, y], i) => i ? mctx.lineTo(x, y) : mctx.moveTo(x, y)); mctx.closePath(); mctx.fill(); mctx.stroke(); }
  for (const z of ZONES) { mctx.fillStyle = hexA(z.col, .35); for (const [x0, y0, x1, y1] of z.rects) mctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  mctx.fillStyle = "#f3dfbf"; for (const [x0, y0, x1, y1] of [RECEPTION, PANTRY, NPANTRY, NRECEPTION]) mctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  mctx.strokeStyle = "#6b6b6e"; mctx.lineWidth = 1 / s; for (const r of ROOMS) mctx.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
  miniBase = document.createElement("canvas"); miniBase.width = w; miniBase.height = h; miniBase.getContext("2d").drawImage(mini, 0, 0);
  miniDots(s); mini._t = { s, ox, oy };
}
function miniDots(s) {
  for (const m of NPCS) { mctx.fillStyle = "#5b6ee1"; mctx.beginPath(); mctx.arc(m.seat.x, m.seat.y, 2.6 / s, 0, 7); mctx.fill(); }
  mctx.fillStyle = "#ee6f6a"; mctx.beginPath(); mctx.arc(ME.x, ME.y, 4 / s, 0, 7); mctx.fill();
}
mini.addEventListener("click", e => {
  const r = mini.getBoundingClientRect(), { s, ox, oy } = mini._t, px = (e.clientX - r.left) * mini.width / r.width, py = (e.clientY - r.top) * mini.height / r.height;
  const x = (px - ox) / s, y = (py - oy) / s;
  if (onFloor(x, y)) walkTo(x, y);
});

/* ---------- Go to: a list of places, and you walk there ---------- */
const PLACES = [
  ["Reception", RX0 + 40, RY0 + 80], ["Pantry", PX0w + 40, PY0w + 30], ["18P board room", B.x0 + 40, B.y0 + 7],
  ...[...new Map(ZONES.filter(z => !z.small).map(z => [z.name, z])).values()].map(z => [z.name, ...z.labelAt]),
  ["North pantry", NPANTRY[0] + 40, NPANTRY[1] + 30], ["HR cabin", ...(r => [(r.x0 + r.x1) / 2 - 16, r.y1 - 8])(ROOMS.find(r => r.name === "HR cabin"))],
];
// fast travel: the bar along the bottom drops you straight into any area
const zoneCol = n => (ZONES.find(z => z.name === n) || {}).col || "#b07a4a";
$("travel").innerHTML = PLACES.map(([n], i) => `<button type="button" data-i="${i}"><i style="background:${zoneCol(n)}"></i>${n}</button>`).join("");
$("travel").onclick = e => {
  const b = e.target.closest("button[data-i]"); if (!b) return;
  e.stopPropagation(); setMenu(false); travelTo(+b.dataset.i);
};
// the leaders, each a tap away: you land right beside them
$("leadList").innerHTML = NPCS.filter(m => m.leader).map((m, i) => `<button type="button" data-n="${NPCS.indexOf(m)}"><i style="background:${zoneCol((LEADERS.find(l => l.name === m.name) || {}).zone)}"></i>${m.name}</button>`).join("");
$("leadList").onclick = e => {
  const b = e.target.closest("button[data-n]"); if (!b) return;
  e.stopPropagation(); setMenu(false);
  const m = NPCS[+b.dataset.n]; jumpTo(m.stand[0], m.stand[1]); ME.f = faceOf(m.seat.x - ME.x, m.seat.y - ME.y);
};
function jumpTo(x, y) {
  closeDlg(); closePopups();
  let [tx, ty] = [x, y];
  if (!canStand(tx, ty)) { const c = nearestFree(tx, ty); if (c >= 0) [tx, ty] = [(c % GW) * CELL + 2, Math.floor(c / GW) * CELL + 2]; }
  ME.x = tx; ME.y = ty; ME.path = null; pending = null; keys.clear();
  const p = iso(ME.x, ME.y, 16); cam.x = p[0]; cam.y = p[1];
  const f = $("fade"); f.hidden = true; void f.offsetWidth; f.hidden = false; clearTimeout(jumpTo.t); jumpTo.t = setTimeout(() => { f.hidden = true; }, 500);
}
function travelTo(i) {
  const [name, x, y] = PLACES[i];
  closeDlg(); closePopups();
  let [tx, ty] = [x, y];
  if (!canStand(tx, ty)) { const c = nearestFree(tx, ty); if (c >= 0) [tx, ty] = [(c % GW) * CELL + 2, Math.floor(c / GW) * CELL + 2]; }
  ME.x = tx; ME.y = ty; ME.path = null; pending = null; keys.clear();
  const p = iso(ME.x, ME.y, 16); cam.x = p[0]; cam.y = p[1];
  const f = $("fade"); f.hidden = true; void f.offsetWidth; f.hidden = false; clearTimeout(travelTo.t); travelTo.t = setTimeout(() => { f.hidden = true; }, 500);
  [...$("travel").children].forEach((c, k) => c.setAttribute("aria-current", String(k === i)));
}

/* ---------- Popups from the old office: moved to the popup layer and centred ---------- */
// only one popup is open at a time; this closes whichever it is and says whether there was one
function closePopups() {
  const open = !!document.querySelector(".poplayer > [role=dialog]");
  closeSnack(); closeCal(); closeWB(); closeShelf(); closeScreen(); closeAlbum(); closeClock();
  return open;
}
new MutationObserver(list => {
  for (const rec of list) for (const n of rec.addedNodes) {
    if (!(n instanceof HTMLElement) || n.getAttribute("role") !== "dialog") continue;
    $("poplayer").appendChild(n);
    requestAnimationFrame(() => {
      const r = n.getBoundingClientRect();
      n.style.left = Math.max(8, (innerWidth - r.width) / 2) + "px"; n.style.top = Math.max(8, (innerHeight - r.height) / 2) + "px";
    });
  }
}).observe(cv.parentElement, { childList: true });
document.addEventListener("click", e => { if (e.target !== cv && !e.target.closest("[role=dialog]") && !e.target.closest(".hud, .menu, .dlg, .mini")) closePopups(); });

/* ---------- Menu and the welcome ---------- */
function setMenu(open) { $("menu").hidden = !open; $("menuBtn").setAttribute("aria-expanded", String(open)); }
$("menuBtn").onclick = e => { e.stopPropagation(); setMenu($("menu").hidden); };
$("menuClose").onclick = () => setMenu(false);
$("helpBtn").onclick = () => { setMenu(false); $("intro").hidden = false; };
$("resetBtn").onclick = () => { FOUND = new Set(); try { localStorage.removeItem("plum-office-eggs"); } catch (e) {} syncEggs(); toast("Easter eggs reset"); };
$("introGo").onclick = () => { $("intro").hidden = true; try { localStorage.setItem("plum-office-seen", "1"); } catch (e) {} cv.focus(); };
let seen = false;
try { seen = !!localStorage.getItem("plum-office-seen"); } catch (e) {}
$("intro").hidden = seen && !new URLSearchParams(location.search).has("welcome");
document.querySelectorAll(".logo-src").forEach(i => { i.src = document.querySelector(".byline img").src; });
syncEggs();
requestAnimationFrame(frame);
