/* ---------- The team: who you'll meet, and where ----------
   Each person sits in their team's area from the layout. Who's in which team is a guess for now, and
   the dialogue is placeholder text: each person says hello, what their team does, and how. */
const DESK_NEAR = (px, py, team) => { const [x, y] = pw(px, py); let best = null, bd = 1e9; for (const d of DESKS) { const dd = Math.hypot(d.px - x, d.py - y); if (dd < bd && !d.taken && !d.tight && (!team || d.team === team)) { bd = dd; best = d; } } return best; };
const BOARDROOM = ROOMS.find(r => r.seats === "18P board room"), TENP = ROOMS.find(r => r.seats === "10P meeting room");
const COPIER_AT = pw(443.5, 440);   // in the copier nook, open to the left spine
// the team from the sketches, kept for later: only the leaders are in the office for now
const TEAM = [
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
// the leaders sit with their teams; Abhishek at the window desk by deep work, Priya in the People Success bay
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
  m.lines = p.leader ? [...p.say] : lines(p);
  m.ask = p.ask || []; m.cta = p.cta || null;
  m.look = { ...lookFor(m) };
  if (p.leader) {
    const r = rng(m.seed + 3);
    if (LEADER_LOOK[first]) { const { portrait, ...look } = LEADER_LOOK[first]; Object.assign(m.look, look); m.portrait = portrait; }
    // until there are photos or sketches, everyone gets the same neutral skin and dark hair
    else if (p.he) Object.assign(m.look, { skin: "#e3ad7f", hair: "#1f1b19", hairStyle: pick(MALE_HAIR.filter(h => h !== "bald"), r) });
    else Object.assign(m.look, { skin: "#e3ad7f", hairStyle: "straight", hair: "#1f1b19" });
  }
  if (p.leader) m.look.pants = ["#2c3340", "#2b2b2e", "#3d4a6b", "#4a4f5a", "#2c3a66"][i % 5];
  if (p.hat) m.look.hat = p.hat;
  if (p.room) {
    const r = ROOMS.find(o => o.name === p.room), cy = (r.y0 + r.y1) / 2;
    m.seat = { kind: "spot", place: "explain", x: r.x0 + 8, y: cy, f: "E", seated: false };
    m.stand = [r.x1 - 7, cy];
    m.act = "explain";
  } else if (p.desk || p.pod) {
    const d = DESK_NEAR(...(p.desk || p.pod), p.zone); d.taken = true; d.person = m; m.desk = d;
    m.seat = { kind: "desk", place: "desk", x: d.px, y: d.py, f: d.f, seated: true };
    // stand beside their chair, a little back, where you can see them
    m.standOpts = [d.L(-22, -20), d.L(22, -20), d.L(0, -36)]; m.stand = d.L(0, -36);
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
const ME = { name: "You", seed: 777, variant: 0, role: "stand", hits: 0, x: pw(440, 336)[0], y: pw(440, 336)[1], f: "W", path: null, moving: false };
ME.look = { skin: "#f1c8a5", hair: "#3b2618", hairStyle: "short", top: "#c8323a", pattern: "dots", trim: "#ffffff", pants: "#2c3a66", pantsDots: false, shoes: "#2b2b2e", hat: "santa" };

/* ---------- Easter eggs: everything from the old office, hidden round the new one ---------- */
const B = BOARDROOM, W10 = TENP;
const SHELF = (() => { const [x0, y0] = pw(978, 330), [, y1] = pw(0, 385); return [x0, y0, x0 + 8, y1, 13]; })();
const PRINT = [RX0 + .2, RY0 + 72, RY0 + 88];   // on the reception wall, past the sign
const CLOCK_AT = [NPANTRY[0] + 40, 9.7];         // on the front of the cabinets over the north pantry counter
const EGGS = [
  { id: "screen", name: "Plum TV", hint: "Watch Plum TV", stand: [B.x0 + 40, B.y0 + 7], open: () => openScreen(),
    box: () => quadY(B.y0 + .4, B.x0 + 16, B.x0 + 64, 12, 30) },
  { id: "whiteboard", name: "The whiteboard", hint: "Read the whiteboard", stand: [W10.x0 + 8, (W10.y0 + W10.y1) / 2], open: () => openWB(),
    box: () => quadX(W10.x0 + .4, W10.y0 + 14, W10.y1 - 14, 10, 30) },
  { id: "shelf", name: "The bookshelf", hint: "Browse the bookshelf", stand: [SHELF[0] - 10, (SHELF[1] + SHELF[3]) / 2], open: () => { openShelf(); libraryVisit(); },
    box: () => [iso(SHELF[0], SHELF[1], 26), iso(SHELF[2], SHELF[1], 26), iso(SHELF[2], SHELF[3], 0), iso(SHELF[0], SHELF[3], 0)] },
  { id: "album", name: "The Humanise album", hint: "Look at the picture", stand: [RX0 + 18, RY0 + 84], open: () => openAlbum(),
    box: () => quadX(PRINT[0], PRINT[1], PRINT[2], 22, 40) },
  { id: "clock", name: "The pantry clock", hint: "Check the time", stand: [CLOCK_AT[0], 30], open: () => openClock(),
    box: () => quadY(CLOCK_AT[1] + .2, CLOCK_AT[0] - 6, CLOCK_AT[0] + 6, 30, 42) },
  { id: "snack", name: "The snack shelf", hint: "Read a snack box", stand: [PX0w + 42, PY0w + 22], open: () => openSnack(Math.floor(Math.random() * SNACK_BOXES.length)),
    box: () => floorRect(PX0w + 30, PY0w, PX0w + 58, PY0w + 6, 30) },
];
// four empty desks have someone's out-of-office board pinned up
const BOARD_DESKS = [[846, 104], [741, 347], [905, 846], [432, 710]].map(([a, b], k) => { const d = DESK_NEAR(a, b); d.taken = true; d.board = k; return d; });
BOARD_DESKS.forEach((d, k) => EGGS.push({ id: "board" + k, name: `${BITS[k % BITS.length].who}'s desk`, hint: "Read the note on the desk", stand: d.L(0, -22), open: () => openCal(k),
  box: () => [iso(...d.L(-6, 6.3, 26)), iso(...d.L(6, 6.3, 26)), iso(...d.L(6, 6.3, 16)), iso(...d.L(-6, 6.3, 16))] }));
// two more: a parcel for the wrong Plum at reception, and the nazar battu on a Plum Business desk
const NAZAR_DESK = DESK_NEAR(925, 365, "Plum Business") || DESK_NEAR(925, 365); NAZAR_DESK.taken = true;
EGGS.push({ id: "parcel", name: "The parcel at reception", hint: "Read the parcel label", stand: [(RECEPTION[0] + RECEPTION[2]) / 2, (RECEPTION[1] + RECEPTION[3]) / 2], open: () => openNote("parcel") });
EGGS.push({ id: "nazar", name: "The nazar battu", hint: "Look at the nazar battu", stand: NAZAR_DESK.L(0, -22), open: () => openNote("nazar") });
const EGG_WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen"][EGGS.length] || String(EGGS.length);
let FOUND = new Set();
try { FOUND = new Set(JSON.parse(localStorage.getItem("plum-office-eggs") || "[]")); } catch (e) {}
function foundEgg(e) {
  if (FOUND.has(e.id)) return;
  FOUND.add(e.id);
  track("egg_found", { egg_id: e.id, eggs_found: FOUND.size });
  try { localStorage.setItem("plum-office-eggs", JSON.stringify([...FOUND])); } catch (err) {}
  syncEggs();
  celebrate(e.pos || [e.stand[0], e.stand[1], 30], 60);
  toast(FOUND.size === EGGS.length ? "You found every Easter egg. Happy holidays from all of us at Plum!" : `Easter egg found: ${e.name} (${FOUND.size} of ${EGGS.length})`);
  if (FOUND.size === EGGS.length) for (let k = 0; k < 6; k++) setTimeout(() => celebrate([ME.x + (Math.random() - .5) * 60, ME.y + (Math.random() - .5) * 60, 44], 80), k * 250);
}
function syncEggs() {
  $("eggCount").textContent = `${FOUND.size}/${EGGS.length}`;
  if (window.__progReady) syncProgress();
  if ($("eggTab")) $("eggTab").textContent = `${FOUND.size}/${EGGS.length}`;
  $("eggList").innerHTML = EGGS.map(e => `<li class="${FOUND.has(e.id) ? "got" : ""}">${FOUND.has(e.id) ? e.name : "Not found yet"}</li>`).join("");
}

/* ---------- Building the scene ---------- */
ROOMS.forEach(addRoom);
buildReception();
buildPantry();
buildNorth();
buildDecor();
// the photocopier, the bookshelf in the collab corner, the picture, the clock, the screen and the whiteboard
FK = { kind: "copier" };
furn(COPIER_AT[0], COPIER_AT[1], COPIER_AT[0] + 18, COPIER_AT[1] + 14, 22, () => at(COPIER_AT[0] - 70, COPIER_AT[1] - 1, () => drawCopier(g)));
FK = { kind: "shelf" };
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
// nothing stands in the walkways
for (let i = FURNITURE.length - 1; i >= 0; i--) { const f = FURNITURE[i]; if (f.kind !== "tree" && f.block && onWalkway(...f.block, 2)) FURNITURE.splice(i, 1); }
for (let i = PILLARS.length - 1; i >= 0; i--) { const [x, y] = PILLARS[i]; if (onWalkway(x - 5, y - 5, x + 5, y + 5, 1)) PILLARS.splice(i, 1); }
buildGrid();
// each team's name goes in the most open part of its area, which is also where fast travel puts you
ZONES.forEach(z => { const avoid = [...DESKS.filter(d => d.zone === z).map(d => [d.x, d.y]), ...PILLARS, ...FURNITURE.map(f => [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2])]; // the label goes on the zone's widest part, centred across it so long names fit
  z.labelRect = [...z.rects].sort((a, b) => (b[2] - b[0]) - (a[2] - a[0]))[0];
  z.labelAt = openSpot(z.labelRect, avoid.length ? avoid : [[-999, -999]]); z.labelAt[0] = (z.labelRect[0] + z.labelRect[2]) / 2; });
// the shelf, print and clock sit against walls you stand in front of; make sure their stand spots are free
EGGS.forEach(e => { if (!canStand(...e.stand)) { const i = nearestFree(...e.stand); if (i >= 0) e.stand = [(i % GW) * CELL + 2, Math.floor(i / GW) * CELL + 2]; } });
NPCS.forEach(m => { if (m.standOpts) m.stand = m.standOpts.find(([x, y]) => canStand(x, y, 3)) || m.stand; });
NPCS.forEach(m => { if (!canStand(...m.stand)) { const i = nearestFree(...m.stand); if (i >= 0) m.stand = [(i % GW) * CELL + 2, Math.floor(i / GW) * CELL + 2]; } });
if (!canStand(ME.x, ME.y)) { const i = nearestFree(ME.x, ME.y); ME.x = (i % GW) * CELL + 2; ME.y = Math.floor(i / GW) * CELL + 2; }

