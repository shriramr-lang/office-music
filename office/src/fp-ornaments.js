/* ---------- The ornament hunt: fill the Christmas tree at reception ----------
   Every leader has an ornament for the tree, but you have to convince them. Some just hand it over,
   some want a proper chat first, some test you on what they said, and some want a hand with
   something. Abhishek has the star, and he only gives it once everything else is on the tree.
   Until you've earned one, it's just a shadow on the tree. People around the floor know who's easiest. */
const ORNAMENTS = [
  { id: "star", who: "Abhishek", name: "The star", col: "#ffd95c", kind: "star",
    line: "The claim is our north star. Everything else is in service of that one moment." },
  { id: "bolt", who: "Saurabh", name: "Lightning bolt", col: "#f2b632", kind: "errand", quest: "soeb",
    line: "Insurance is full of steps nobody should have to do. Saurabh's team makes them disappear." },
  { id: "bulb", who: "Ashish", name: "Light bulb", col: "#ffe680", kind: "quiz",
    quiz: ["Okay, pop quiz first. Who built four of our last five features?", [["Product managers", true], ["An outside agency"], ["The interns"]]],
    hint: "Not quite! Ask me what changes when PMs ship code, then try again.",
    give: ["Right! The people who understood the problem built the fix.", "Here, a light bulb for the tree. Ideas, shipped."],
    line: "Four of the last five features Plum's customers got were built by product managers." },
  { id: "shield", who: "Debankur", name: "Shield", col: "#5b6ee1", kind: "errand", quest: "claim",
    line: "88% of the disputes Plum takes on end in a payout." },
  { id: "calendar", who: "Avik", name: "Calendar", col: "#ee6f6a", kind: "errand", quest: "logos",
    line: "Group cover renews every year, so every year every customer decides again whether to stay." },
  { id: "key", who: "Akshay", name: "Key", col: "#e2a23b", kind: "errand", quest: "signoff",
    line: "For a lot of companies, AG's team helps them buy health insurance for their people for the first time." },
  { id: "swap", who: "Chaitaanya", name: "Two arrows", col: "#3f9a68", kind: "quiz",
    quiz: ["Sure, if you can tell me this. When's the natural moment for a company to switch?", [["Right after a big claim"], ["At renewal", true], ["Any Monday morning"]]],
    hint: "Ha, no. Every group policy renews once a year. Think about when that is, and try again.",
    give: ["At renewal! You were listening.", "Two arrows for the tree. Renew, or move. Like for like."],
    line: "Every group policy renews once a year, and renewal is the natural moment to switch." },
  { id: "globe", who: "Sarthak", name: "Globe", col: "#4a90d9", kind: "listen",
    wait: ["Ha, straight to the point. I like it. But I work with enterprises, and nobody gets anything without a proper conversation.", "Ask me a couple of things first, then we'll talk."],
    give: ["Alright, you've earned it.", "A little globe for the tree. More than 750 global companies, one bauble."],
    line: "More than 750 global companies use Plum for their teams in India." },
  { id: "house", who: "Atul", name: "Little house", col: "#e58a4e", kind: "errand", quest: "coffee",
    line: "Cover at work belongs to the job. Plum Personal is cover that's yours." },
  { id: "lock", who: "Arun", name: "Padlock", col: "#c9a23a", kind: "listen",
    wait: ["An ornament? What's my cover if it breaks?", "Kidding. Ask me a couple of questions first. I want to know you've been listening."],
    give: ["Good questions. Here, a padlock, for keeping the bad stuff out.", "Hang it somewhere safe."],
    line: "Business insurance makes sure one bad event doesn't become the end of the company." },
  { id: "umbrella", who: "Aditya", name: "Umbrella", col: "#9b6fd6", kind: "errand", quest: "agreement",
    line: "Plum is a broker: it compares insurers, and stays on your side when you claim." },
  { id: "cross", who: "Prayat", name: "Health cross", col: "#2fae8f", kind: "ask",
    give: ["For the tree? Of course! Here.", "It's for all the care that happens before anyone needs a claim."],
    line: "71% of employees carry at least one health risk. Prayat's team works on everything before the claim." },
  { id: "book", who: "Shreyas", name: "Tiny book", col: "#d6545a", kind: "quiz",
    quiz: ["Happily, if you can answer one question. What's our flagship report this year?", [["The Humanise yearbook"], ["The Data Labs annual"], ["SOEB, the Standard of Employee Benefits", true]]],
    hint: "Not quite! I told you when you walked up. There's a copy in the library, in the deep work space.",
    give: ["SOEB! Exactly.", "Here's a tiny one for the tree. Go and read the real one in the library."],
    line: "SOEB, the Standard of Employee Benefits, is Plum's flagship report this year." },
  { id: "heart", who: "Priya", name: "Heart", col: "#e8506a", kind: "errand", quest: "welcome",
    line: "If Plum's culture had one word, Priya says it'd be care." },
];
const ORN_OF = who => ORNAMENTS.find(o => o.who === who);
const ORN_REST = ORNAMENTS.length - 1;               // everything but the star
const ornCount = () => ORNAMENTS.filter(o => o.kind !== "star" && QS.orn.has(o.id)).length;

/* ---------- What people around the floor say about who's easy to convince ---------- */
const GOSSIP = [
  "Want an ornament for the tree? Prayat's the easiest. He'll just give you one.",
  "Sarthak won't hand anything over until you've had a proper chat. Ask him a couple of things first.",
  "Arun's the same as Sarthak. Ask him a few questions before you ask for anything.",
  "Shreyas will quiz you on SOEB before he parts with his ornament. Listen when he talks!",
  "CP loves a pop quiz. Pay attention to what he says about switching.",
  "Ashish tests everyone. Find out who builds the features round here.",
  "Atul would give anything to whoever brings him a coffee. Just saying.",
  "Avik's been after customer logos all day. Help him out and the ornament's yours.",
  "Debankur needs a runner, and he'll owe you one. Be quick, though.",
  "AG's chasing sign-offs for a big proposal. Help him close it.",
  "Aditya's waiting on something from the copier. That's your way in.",
  "Saurabh wants a copy of SOEB from the library. Easiest ornament on the floor, if you ask me.",
  "Priya's getting a new joiner's desk ready. She could use a hand.",
  "Abhishek has the star, but he only gives it out once the rest of the tree's done.",
  "Have you seen the tree at reception? Every ornament's just a shadow until someone earns it.",
  "The leaders each have an ornament for the tree. Some are a lot easier to get than others.",
];

/* ---------- Giving an ornament ---------- */
function giveOrn(o) {
  if (QS.orn.has(o.id)) return;
  QS.orn.add(o.id);
  const m = leaderBy(o.who);
  celebrate(m ? [m.x, m.y, 40] : [ME.x, ME.y, 34], 70);
  toast(`🎄 New ornament: ${o.name}. Hang it on the tree at reception!`);
  const st = QS.q.main;
  if (o.kind !== "star" && !st.done && st.step === 0 && ornCount() >= ORN_REST) {
    st.step = 1;
    setTimeout(() => toast("The tree's almost done! Go and ask Abhishek for the star."), 1600);
  }
  saveQS(); syncQuests(); paintTree();
}
// what a leader says when you ask for their ornament; may give it, test you, or offer an errand
function askOrnament(m) {
  const o = ORN_OF(firstOf(m)); if (!o) return;
  if (QS.orn.has(o.id)) { talkLines(["It's already on the tree! Go and have a look."]); return; }
  if (o.kind === "ask") { talkLines(o.give, { after: [() => giveOrn(o)] }); return; }
  if (o.kind === "listen") {
    const n = (QS.asked[o.who] || []).length;
    if (n < 2) talkLines(o.wait); else talkLines(o.give, { after: [() => giveOrn(o)] });
    return;
  }
  if (o.kind === "quiz") { talkLines([o.quiz[0]], { quiz: o }); return; }
  if (o.kind === "errand") {
    const q = questBy(o.quest), st = QS.q[q.id];
    if (st && st.done) { talkLines(["You've more than earned it. Here!"], { after: [() => giveOrn(o)] }); return; }
    if (st) { talkLines(["Finish that errand for me first, and it's yours!"]); return; }
    talkLines(["I'd love to, but I'm a bit swamped. Help me out first?", ...q.offer], { offer: q });
    return;
  }
  if (o.kind === "star") {
    const n = ornCount();
    talkLines(["The star goes on last. Bring the rest of the tree together first.", `You've got ${n} of ${ORN_REST} so far. Ask around the floor, people know who's easiest to convince.`]);
  }
}
// remember which questions you've asked each leader, so "ask me a couple of things first" works across visits
function noteAsked(m, k) {
  const f = firstOf(m); if (!f) return;
  const a = QS.asked[f] || (QS.asked[f] = []);
  if (!a.includes(k)) { a.push(k); saveQS(); }
}

/* ---------- The tree: shadows of the ornaments you haven't earned, and the real ones you have ---------- */
const TREE_F = FURNITURE.find(f => f.kind === "tree" && f.s >= 1.2);
const TREE_AT = TREE_F ? [(TREE_F.x0 + TREE_F.x1) / 2, (TREE_F.y0 + TREE_F.y1) / 2, TREE_F.s] : null;
// each shape, drawn in a 100 × 100 box
const ORN_PATH = {
  star: c => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 20 : 46; c.lineTo(50 + Math.cos(a) * r, 52 + Math.sin(a) * r); } c.closePath(); },
  bolt: c => { c.beginPath(); c.moveTo(58, 6); c.lineTo(24, 56); c.lineTo(46, 56); c.lineTo(38, 94); c.lineTo(76, 40); c.lineTo(54, 40); c.closePath(); },
  bulb: c => { c.beginPath(); c.arc(50, 40, 28, Math.PI * .8, Math.PI * 2.2); c.lineTo(62, 70); c.lineTo(38, 70); c.closePath(); c.rect(38, 74, 24, 8); c.rect(41, 85, 18, 7); },
  shield: c => { c.beginPath(); c.moveTo(50, 8); c.lineTo(84, 20); c.quadraticCurveTo(84, 70, 50, 94); c.quadraticCurveTo(16, 70, 16, 20); c.closePath(); },
  calendar: c => { c.beginPath(); c.roundRect(14, 20, 72, 70, 8); c.rect(28, 8, 8, 20); c.rect(64, 8, 8, 20); },
  key: c => { c.beginPath(); c.arc(30, 50, 20, 0, Math.PI * 2); c.rect(46, 45, 46, 10); c.rect(78, 55, 8, 14); c.rect(64, 55, 8, 10); },
  swap: c => { c.beginPath(); c.moveTo(14, 34); c.lineTo(66, 34); c.lineTo(66, 20); c.lineTo(88, 40); c.lineTo(66, 60); c.lineTo(66, 46); c.lineTo(14, 46); c.closePath();
    c.moveTo(86, 66); c.lineTo(34, 66); c.lineTo(34, 52); c.lineTo(12, 72); c.lineTo(34, 92); c.lineTo(34, 78); c.lineTo(86, 78); c.closePath(); },
  globe: c => { c.beginPath(); c.arc(50, 50, 40, 0, Math.PI * 2); },
  house: c => { c.beginPath(); c.moveTo(50, 10); c.lineTo(90, 46); c.lineTo(78, 46); c.lineTo(78, 90); c.lineTo(22, 90); c.lineTo(22, 46); c.lineTo(10, 46); c.closePath(); },
  lock: c => { c.beginPath(); c.roundRect(18, 44, 64, 50, 8); c.moveTo(30, 46); c.arc(50, 34, 20, Math.PI, 0); c.lineTo(70, 46); c.lineTo(61, 46); c.arc(50, 34, 11, 0, Math.PI, true); c.lineTo(39, 46); c.closePath(); },
  umbrella: c => { c.beginPath(); c.moveTo(8, 50); c.quadraticCurveTo(50, -6, 92, 50); c.closePath(); c.rect(47, 48, 6, 34); c.moveTo(53, 80); c.arc(43, 80, 10, 0, Math.PI); c.lineTo(39, 80); c.arc(43, 80, 4, Math.PI, 0, true); c.closePath(); },
  cross: c => { c.beginPath(); c.moveTo(38, 10); c.lineTo(62, 10); c.lineTo(62, 38); c.lineTo(90, 38); c.lineTo(90, 62); c.lineTo(62, 62); c.lineTo(62, 90); c.lineTo(38, 90); c.lineTo(38, 62); c.lineTo(10, 62); c.lineTo(10, 38); c.lineTo(38, 38); c.closePath(); },
  book: c => { c.beginPath(); c.roundRect(16, 10, 66, 82, 6); },
  heart: c => { c.beginPath(); c.moveTo(50, 90); c.bezierCurveTo(10, 62, 6, 36, 18, 22); c.bezierCurveTo(30, 8, 46, 14, 50, 28); c.bezierCurveTo(54, 14, 70, 8, 82, 22); c.bezierCurveTo(94, 36, 90, 62, 50, 90); c.closePath(); },
};
// the little details that make each one recognisable once you have it
const ORN_DETAIL = {
  bulb: c => { c.strokeStyle = "#fff8d0"; c.lineWidth = 4; c.beginPath(); c.arc(42, 34, 10, Math.PI, Math.PI * 1.5); c.stroke(); },
  shield: c => { c.strokeStyle = "#ffffff"; c.lineWidth = 7; c.beginPath(); c.moveTo(34, 50); c.lineTo(46, 62); c.lineTo(68, 36); c.stroke(); },
  calendar: c => { c.fillStyle = "#ffffff"; c.fillRect(20, 38, 60, 46); c.fillStyle = "#d6545a"; for (let k = 0; k < 9; k++) c.fillRect(26 + (k % 3) * 18, 44 + Math.floor(k / 3) * 13, 10, 8); },
  globe: c => { c.strokeStyle = "#dff2ff"; c.lineWidth = 3.5; c.beginPath(); c.ellipse(50, 50, 18, 40, 0, 0, Math.PI * 2); c.moveTo(10, 50); c.lineTo(90, 50); c.moveTo(16, 30); c.lineTo(84, 30); c.moveTo(16, 70); c.lineTo(84, 70); c.stroke();
    c.fillStyle = "#5bbf7a"; c.beginPath(); c.ellipse(36, 40, 10, 7, .4, 0, 7); c.ellipse(64, 62, 9, 11, -.3, 0, 7); c.fill(); },
  house: c => { c.fillStyle = "#ffffff"; c.fillRect(42, 62, 16, 28); c.fillStyle = "#ffe9a8"; c.fillRect(30, 52, 10, 10); c.fillRect(60, 52, 10, 10); },
  lock: c => { c.fillStyle = "#3a3a3c"; c.beginPath(); c.arc(50, 64, 6, 0, 7); c.fill(); c.fillRect(47, 66, 6, 14); },
  book: c => { c.fillStyle = "#ffffff"; c.fillRect(66, 14, 10, 74); c.font = "400 17px Caveat, Figtree, cursive"; c.fillText("SOEB", 21, 56); },
  key: c => { c.fillStyle = "#fff6dc"; c.beginPath(); c.arc(30, 50, 8, 0, 7); c.fill(); },
  cross: c => { c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.beginPath(); c.moveTo(50, 24); c.lineTo(50, 76); c.moveTo(24, 50); c.lineTo(76, 50); c.stroke(); },
  heart: c => { c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(32, 34, 7, 4, -.7, 0, 7); c.fill(); },
};
// draw one ornament: its shadow, or the real thing
function drawOrn(c, o, found, size = 100) {
  c.save(); c.scale(size / 100, size / 100);
  ORN_PATH[o.id](c);
  if (!found) { c.fillStyle = "rgba(28, 46, 36, .78)"; c.fill("evenodd"); c.restore(); return; }
  c.fillStyle = o.col; c.fill("evenodd");
  c.save(); c.clip("evenodd"); if (ORN_DETAIL[o.id]) ORN_DETAIL[o.id](c);
  c.globalAlpha = .35; c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(34, 26, 16, 8, -.5, 0, 7); c.fill(); c.restore();
  ORN_PATH[o.id](c); c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "#2b2b2d"; c.stroke();
  c.restore();
}
const ORN_TEX = {};
const ornTex = (o, found) => ORN_TEX[o.id + found] || (ORN_TEX[o.id + found] = canvasTex(128, 128, c => { c.translate(14, 14); drawOrn(c, o, found, 100); }));
const ORN_SPRITES = [];
// hang them round the side of the tree you look at from reception, in rows going up, with the star on top
function buildOrnaments() {
  if (!TREE_AT) return;
  const [x, y, s] = TREE_AT, v = treeView(), face = Math.atan2(v[1] - y, v[0] - x);
  const rows = [[11, 4], [20, 3], [29, 3], [37, 2], [44, 1]];
  const rest = ORNAMENTS.filter(o => o.kind !== "star");
  let k = 0;
  for (const [z, n] of rows) for (let i = 0; i < n && k < rest.length; i++, k++) {
    const a = face + (n === 1 ? 0 : (i / (n - 1) - .5) * (n > 3 ? 1.9 : n > 2 ? 1.5 : 1.1)), rad = (11 * 1.25 * (1 - (z - 4) / 46) * .8 + 1.4) * s;
    ORN_SPRITES.push({ o: rest[k], at: [x + Math.cos(a) * rad, y + Math.sin(a) * rad, z * s], size: 5.6 * s });
  }
  ORN_SPRITES.push({ o: ORNAMENTS[0], at: [x, y, 49 * s], size: 8.4 * s });
  for (const p of ORN_SPRITES) {
    p.sp = new T3.Sprite(new T3.SpriteMaterial({ map: ornTex(p.o, false), transparent: true }));
    p.sp.position.copy(V(...p.at)); p.sp.scale.set(p.size, p.size, 1); scene3.add(p.sp);
  }
  paintTree();
}
function paintTree() {
  for (const p of ORN_SPRITES) { const f = QS.orn.has(p.o.id); p.sp.material.map = ornTex(p.o, f); p.sp.material.needsUpdate = true; }
  const el = $("treeCount"); if (el) el.textContent = `${QS.orn.size}/${ORNAMENTS.length}`;
}

/* ---------- Looking at the tree: what you've collected, and the shadows still to find ---------- */
let treeEl = null;
function closeTree() { if (treeEl) { treeEl.remove(); treeEl = null; } }
function openTree() {
  closePopups(); closeDlg(); releaseLook();
  treeEl = document.createElement("div"); treeEl.className = "treepop"; treeEl.setAttribute("role", "dialog"); treeEl.setAttribute("aria-label", "The Christmas tree");
  const n = QS.orn.size;
  treeEl.innerHTML = `<div class="th"><span>The Christmas tree</span><b>${n} of ${ORNAMENTS.length}</b><button class="cx" aria-label="Close">×</button></div>
    <p class="tl">${n === ORNAMENTS.length ? "Every ornament's on the tree. Happy holidays from all of us at Plum!" : "Every leader has an ornament for this tree. Until you've earned one, it's just a shadow. Talk to the leaders, and ask around the floor about who's easiest to convince."}</p>
    <ul>${ORNAMENTS.map(o => { const f = QS.orn.has(o.id), l = LEADERS.find(l => l.name.split(" ")[0] === o.who);
      return `<li class="${f ? "got" : ""}"><canvas width="96" height="96" data-o="${o.id}"></canvas><div><b>${f ? o.name : "???"}</b><span>${f ? `From ${(l && l.nick) || o.who}. ${o.line}` : "Somebody on the floor has this one."}</span></div></li>`; }).join("")}</ul>`;
  $("poplayer").appendChild(treeEl);
  treeEl.querySelectorAll("canvas").forEach(cv => { const o = ORNAMENTS.find(o => o.id === cv.dataset.o), c = cv.getContext("2d"); c.translate(8, 8); drawOrn(c, o, QS.orn.has(o.id), 80); });
  treeEl.querySelector(".cx").onclick = closeTree;
  treeEl.addEventListener("click", e => e.stopPropagation());
}

/* ---------- The finale: the star goes on and the tree lights up ---------- */
function treeFinale() {
  if (TREE_AT) { celebrate([TREE_AT[0], TREE_AT[1], 50], 160); setTimeout(() => celebrate([TREE_AT[0], TREE_AT[1], 30], 120), 700); }
  TREE_GLOW.until = performance.now() + 12000;
  setTimeout(() => {
    closeDlg(); closePopups();
    treeEl = document.createElement("div"); treeEl.className = "treepop done"; treeEl.setAttribute("role", "dialog"); treeEl.setAttribute("aria-label", "The tree is done");
    treeEl.innerHTML = `<div class="th"><span>Happy holidays</span><button class="cx" aria-label="Close">×</button></div>
      <h3>The tree is done!</h3>
      <p class="tl">You convinced every one of Plum's leaders, and the star's on top. Along the way you've seen how Plum works: from a company's first policy to the claim that matters most.</p>
      <p class="tl">Thanks for visiting our office. Happy holidays, and a happy 2027!</p>
      <div class="acts"><button type="button" class="btn" id="treeGo">Go and see it</button><a class="btn ghost" href="${withUtm("https://www.plumhq.com/")}" target="_blank" rel="noopener">Visit plumhq.com ↗</a></div>`;
    $("poplayer").appendChild(treeEl);
    treeEl.querySelector(".cx").onclick = closeTree;
    treeEl.querySelector("#treeGo").onclick = () => { closeTree(); goToTree(); };
    treeEl.addEventListener("click", e => e.stopPropagation());
  }, 1400);
}
const TREE_GLOW = { until: 0 };
// the spot in reception with a clear view of the whole tree
let TREE_VIEW = null;
function treeView() {
  if (TREE_VIEW) return TREE_VIEW;
  const [x, y] = TREE_AT, face = Math.atan2(RY0 + 60 - y, RX0 + 60 - x);
  TREE_VIEW = [x + 40, y + 40];
  for (const d of [62, 56, 50, 70, 44]) for (const da of [0, .25, -.25, .5, -.5, .75, -.75]) {
    const a = face + da, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if (canStand(px, py, 6) && clearLine([px, py], [x + Math.cos(a) * 20, y + Math.sin(a) * 20])) return (TREE_VIEW = [px, py]);
  }
  return TREE_VIEW;
}
function goToTree() {
  if (!TREE_AT) return;
  const [x, y] = TREE_AT, at = treeView();
  jumpTo(at[0], at[1], 4);
  P1.yaw = Math.atan2(y - ME.y, x - ME.x); P1.pitch = .12; P1.turnTo = P1.pitchTo = null;
}
// a gentle bob for the ornaments, and a sparkle on the earned ones once the tree's done
function updateOrnaments(now) {
  const t = now / 1000, glow = now < TREE_GLOW.until || QS.orn.size === ORNAMENTS.length;
  for (const p of ORN_SPRITES) {
    const f = QS.orn.has(p.o.id), k = f && glow ? 1 + Math.sin(t * 4 + p.at[2]) * .08 : 1;
    p.sp.scale.set(p.size * k, p.size * k, 1);
  }
}
$("treeBtn").addEventListener("click", e => { e.stopPropagation(); treeEl ? closeTree() : openTree(); });
