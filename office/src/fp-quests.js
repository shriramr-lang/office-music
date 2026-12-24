/* ---------- Quests: errands round the office for the leaders, and a bag to carry things in ----------
   Abhishek's quest runs the whole time: meet every leader. The others are offered in conversation
   ("Need a hand with anything?"). Each step is a person to talk to, or a thing to pick something up
   from. What you carry, what you've done and who you've met are kept between visits. */
const QUESTS = [
  { id: "main", giver: "Abhishek", title: "Fill the Christmas tree", auto: true,
    steps: [
      { ornAll: true, task: () => `Ornaments on the tree: ${QS.orn.size} of ${ORNAMENTS.length}. Abhishek's star goes on last.` },
      { who: "Abhishek", task: () => `Ornaments on the tree: ${QS.orn.size} of ${ORNAMENTS.length}. Ask Abhishek for the star.`, say: [
        "You've got all of them? Every single leader? That's more than some of our new joiners manage in their first month!",
        "And now you know how Plum works. Every team you talked to is about one thing: making sure health insurance actually works when someone needs it.",
        "So here's the star. It goes on top. Happy holidays!"] },
    ] },
  { id: "logos", giver: "Avik", title: "Customer logos", reward: "Thank-you note from Avik",
    offer: ["Oh, actually, yes! Could you do me a quick favour?", "I'm building a wall of customer logos for a renewal deck, and Shreyas's team has the logo pack. Could you go and grab it from him? Marketing sits over by the windows."],
    steps: [
      { who: "Shreyas", task: () => "Get the logo pack from Shreyas in Marketing", say: ["Avik sent you? Ha, of course he did.", "Here's the logo pack, fresh from the brand folder. Tell him I want a credit on that deck!"], take: "Customer logo pack" },
      { who: "Avik", task: () => "Bring the logo pack back to Avik", need: "Customer logo pack", say: ["The logos! You're a star.", "Honestly, our customers' logos side by side is the best renewal pitch there is. Thank you!"] },
    ] },
  { id: "claim", giver: "Debankur", title: "Rush the claim file", reward: "Claims Buddy badge", timer: 90,
    offer: ["You've got good timing. I need a runner!", "This claim file needs a doctor's eye, and Prayat's team has our doctors. Can you get it over to him in Health & Wellness? Quick as you can, someone's waiting on it. Hold Shift to run!"],
    accept: ["Here's the file. Go, go, go!"], give: "Claim file",
    steps: [
      { who: "Prayat", task: () => "Run the claim file to Prayat in Health & Wellness", need: "Claim file",
        say: ["Whoa, that was fast! Let me look.", "Right, our doctor will take it from here. Tell Debankur it's in good hands."],
        late: ["There you are! A little slower than Debankur hoped, but it got here.", "Our doctor will take it from here. Thanks for running it over."] },
    ] },
  { id: "coffee", giver: "Atul", title: "A coffee for Atul", reward: "Plum mug",
    offer: ["Ah, could you? I've been on calls all morning and I haven't moved from this chair.", "There's a coffee machine in the pantry. Would you bring me one? I'd owe you big time."],
    steps: [
      { thing: "coffee", task: () => "Get a coffee from the pantry machine", take: "Coffee", got: "One coffee, nice and hot." },
      { who: "Atul", task: () => "Bring the coffee to Atul", need: "Coffee", say: ["Oh, you legend. Thank you!", "Here, have a Plum mug. Next coffee's on me."] },
    ] },
  { id: "signoff", giver: "Akshay", title: "Two sign-offs", reward: "Honorary sales badge",
    offer: ["Actually, yes! We're about to close a big one.", "I need sign-offs on the proposal from CP and Sarthak before it goes out. Could you chase them for me? They're both in Sales."],
    steps: [
      { who: "Chaitaanya", task: () => "Get CP's sign-off", say: ["AG's proposal? Let me see.", "Looks great. Signed! Now go find Sarthak."], take: "CP's sign-off" },
      { who: "Sarthak", task: () => "Get Sarthak's sign-off", say: ["The proposal, finally. Okay, okay, it's good.", "Signed. Run it back to AG before he calls me again!"], take: "Sarthak's sign-off" },
      { who: "Akshay", task: () => "Bring both sign-offs to AG", need: "Sarthak's sign-off", needAlso: "CP's sign-off", say: ["Both of them? In one go? You're hired.", "Kidding. Mostly. Here, an honorary sales badge. Thank you!"] },
    ] },
  { id: "agreement", giver: "Aditya", title: "The partner agreement", reward: "Partnerships pin",
    offer: ["Perfect timing, actually.", "I just sent a signed partner agreement to the printer. Look for it on your map. Could you fetch it for me before someone takes it by mistake?"],
    steps: [
      { thing: "copier", task: () => "Pick up the agreement from the printer", take: "Partner agreement", got: "Still warm from the printer." },
      { who: "Aditya", task: () => "Bring the agreement to Aditya", need: "Partner agreement", say: ["That's the one. Thank you!", "One more insurer and claims move even faster. Here, a partnerships pin for your trouble."] },
    ] },
  { id: "soeb", giver: "Saurabh", title: "A copy of SOEB", reward: "Plum laptop sticker",
    offer: ["Yes, actually! Small thing.", "I want to show the team a chart from SOEB, our big report this year. There's a copy in the library in the deep work space. Could you grab it for me?"],
    steps: [
      { thing: "library", task: () => "Borrow SOEB from the library in the deep work space", take: "SOEB 2026 report", got: "The Standard of Employee Benefits 2026-27, a little dog-eared." },
      { who: "Saurabh", task: () => "Bring SOEB to Saurabh", need: "SOEB 2026 report", say: ["That's the one, thank you!", "If you liked the look of it, Shreyas will happily tell you more. Here, have a sticker!"] },
    ] },
  { id: "welcome", giver: "Priya", title: "A welcome kit", reward: "Plum hoodie",
    offer: ["Oh, could you? Someone new joins tomorrow and I want their desk ready.", "There's a welcome kit waiting at reception. Would you bring it to me?"],
    steps: [
      { thing: "reception", task: () => "Pick up the welcome kit at reception", take: "Welcome kit", got: "A welcome kit with a notebook, a bottle and a very soft hoodie." },
      { who: "Priya", task: () => "Bring the welcome kit to Priya", need: "Welcome kit", say: ["That's it, thank you!", "First days matter so much. Here, we had a spare hoodie. Happy holidays!"] },
    ] },
];
const ITEM_ICON = { "Customer logo pack": "🗂️", "Claim file": "📁", "Coffee": "☕", "CP's sign-off": "✍️", "Sarthak's sign-off": "✍️", "Partner agreement": "📄", "SOEB 2026 report": "📘", "Welcome kit": "🎁",
  "Plum Office pass": "🎫", "Thank-you note from Avik": "💌", "Claims Buddy badge": "🏅", "Plum mug": "☕", "Honorary sales badge": "🏅", "Partnerships pin": "📌", "Plum laptop sticker": "✨", "Plum hoodie": "🧥", "Speedy runner badge": "⚡" };

/* ---------- What you've done so far ---------- */
const QS = { met: new Set(), bag: [], q: {}, track: "main", orn: new Set(), asked: {} };
try { const s = JSON.parse(localStorage.getItem("plum-office-quests") || "null"); if (s) { QS.met = new Set(s.met || []); QS.bag = s.bag || []; QS.q = s.q || {}; QS.track = s.track || "main"; QS.orn = new Set(s.orn || []); QS.asked = s.asked || {}; if (!s.orn) delete QS.q.main; } } catch (e) {}
QS.q.main = QS.q.main || { step: 0 };
for (const id in QS.q) delete QS.q[id].t0;   // a timer doesn't survive a reload
function saveQS() { try { localStorage.setItem("plum-office-quests", JSON.stringify({ met: [...QS.met], bag: QS.bag, q: QS.q, track: QS.track, orn: [...QS.orn], asked: QS.asked })); } catch (e) {} }
const firstOf = m => m && m.leader ? m.name.split(" ")[0] : null;
const leaderBy = first => NPCS.find(m => m.name.split(" ")[0] === first);
const questBy = id => QUESTS.find(q => q.id === id);
const qState = id => QS.q[id];
const isActive = id => QS.q[id] && !QS.q[id].done;
const curStep = q => QS.q[q.id] && !QS.q[q.id].done ? q.steps[QS.q[q.id].step] : null;
const bagHas = item => QS.bag.includes(item);
function bagAdd(item) { if (!bagHas(item)) QS.bag.push(item); }
function bagDrop(item) { QS.bag = QS.bag.filter(i => i !== item); }
// a quest you could be offered by this person now
const offerFrom = m => QUESTS.find(q => !q.auto && q.giver === firstOf(m) && !QS.q[q.id]);
// whether this step is about this person (or thing)
function stepWants(s, m, thing) {
  if (!s) return false;
  if (thing) return s.thing === thing;
  if (!s.who || s.who !== firstOf(m)) return false;
  if (s.need && !bagHas(s.need)) return false;
  return true;
}
// someone with an errand for you, or who's part of one you're on
const questWants = m => !!firstOf(m) && (!!offerFrom(m) || QUESTS.some(q => { const s = curStep(q); return stepWants(s, m) && !(s.needAlso && !bagHas(s.needAlso)); }));
function trackedQuest() {
  const t = questBy(QS.track);
  if (t && isActive(t.id)) return t;
  return QUESTS.find(q => isActive(q.id) && !q.auto) || (isActive("main") ? questBy("main") : null);
}
function taskText(q) {
  const s = curStep(q); if (!s) return "";
  return s.task(QS.met.size);
}

/* ---------- Things you can pick something up from ---------- */
const THINGS = (() => {
  const L = [];
  const cnt = FURNITURE.find(f => f.kind === "counter" && f.col === MAROON);
  if (cnt) L.push({ id: "coffee", name: "Coffee machine", pos: [cnt.x0 + 16.5, cnt.y0 + 5, 27], stand: [cnt.x0 + 16.5, cnt.y1 + 12], idle: "The coffee machine hums away. Someone round here probably needs a coffee." });
  const cop = FURNITURE.find(f => f.kind === "copier");
  if (cop) L.push({ id: "copier", name: "Printer and copier", pos: [(cop.x0 + cop.x1) / 2, (cop.y0 + cop.y1) / 2, 22], stand: [(cop.x0 + cop.x1) / 2, cop.y1 + 14], idle: "The copier whirrs. Nothing in the tray right now." });
  const rec = FURNITURE.find(f => f.kind === "recdesk");
  if (rec) L.push({ id: "reception", name: "Reception desk", pos: [(rec.x0 + rec.x1) / 2, (rec.y0 + rec.y1) / 2, 21], stand: [rec.x1 + 14, (rec.y0 + rec.y1) / 2], idle: "Reception. A bowl of sweets, a visitors' book and a lot of holiday cards." });
  // the Christmas tree at reception, to see what you've collected
  const tr = FURNITURE.find(f => f.kind === "tree" && f.s >= 1.2);
  if (tr) { const cx = (tr.x0 + tr.x1) / 2, cy = (tr.y0 + tr.y1) / 2; L.push({ id: "tree", name: "Look at the tree", pos: [cx, cy, 32], stand: [cx + 30, cy + 30], open: () => openTree() }); }
  // the library shelf in the deep work space: opened as an Easter egg, so it isn't a target of its own
  L.push({ id: "library", name: "Library", hidden: true, pos: [(SHELF[0] + SHELF[2]) / 2, (SHELF[1] + SHELF[3]) / 2, 20], stand: [SHELF[0] - 10, (SHELF[1] + SHELF[3]) / 2], idle: "" });
  return L;
})();
// browsing the library shelf picks up whatever a quest wants from it
function libraryVisit() {
  for (const q of QUESTS) {
    const s = curStep(q);
    if (!stepWants(s, null, "library")) continue;
    toast(`${ITEM_ICON[s.take] || "•"} Got: ${s.take}. It's in your bag.`);
    advance(q, false, true);
    // say so on the shelf itself, where you're looking
    const pop = typeof shelfEl !== "undefined" && shelfEl;
    if (pop) {
      const n = document.createElement("div"); n.className = "gotnote";
      n.innerHTML = `<span aria-hidden="true">${ITEM_ICON[s.take] || "•"}</span><div><b>You've got it: ${s.take}</b><small>It's in your bag. ${s.got || ""} Next: ${taskText(q) || "head back"}.</small></div>`;
      pop.insertBefore(n, pop.querySelector(".shl"));
    }
    return s.take;
  }
}

/* ---------- Talking: what the quests add to a conversation ---------- */
// lines to say first, and what happens when they've been said
function questTalk(m) {
  const lines = [], after = [];
  for (const q of QUESTS) {
    const s = curStep(q);
    if (!s || !stepWants(s, m)) continue;
    if (s.needAlso && !bagHas(s.needAlso)) continue;
    const st = QS.q[q.id], late = q.timer && st.t0 != null && (performance.now() - st.t0) / 1000 > q.timer;
    lines.push(...(late && s.late ? s.late : s.say));
    after.push(() => advance(q, late));
  }
  return { lines, after };
}
function advance(q, late, quiet) {
  const st = QS.q[q.id], s = q.steps[st.step];
  if (s.need) bagDrop(s.need);
  if (s.needAlso) bagDrop(s.needAlso);
  if (s.take) { bagAdd(s.take); if (!quiet) toast(`${ITEM_ICON[s.take] || "•"} Got: ${s.take}`); }
  st.step++;
  if (st.step >= q.steps.length) finishQuest(q, late);
  saveQS(); syncQuests();
}
function finishQuest(q, late) {
  const st = QS.q[q.id]; st.done = true; delete st.t0;
  track("quest_complete", { quest_id: q.id });
  let reward = q.reward;
  if (q.timer && !late) reward = "Speedy runner badge";
  if (reward) bagAdd(reward);
  // the star goes on and the tree lights up; anyone else hands over their ornament for the help
  if (q.id === "main") { giveOrn(ORNAMENTS[0]); treeFinale(); if (QS.track === q.id) QS.track = "main"; return; }
  const orn = ORN_OF(q.giver);
  if (orn && !QS.orn.has(orn.id)) setTimeout(() => giveOrn(orn), 1800);
  const who = q.steps[q.steps.length - 1].who, m = who && leaderBy(who);
  celebrate(m ? [m.x, m.y, 40] : [ME.x + Math.cos(P1.yaw) * 20, ME.y + Math.sin(P1.yaw) * 20, 34], 90);
  setTimeout(() => toast(`Quest complete: ${q.title}${reward ? `. You got ${ITEM_ICON[reward] || ""} ${reward}` : ""}`), 300);
  if (QS.track === q.id) QS.track = "main";
}
function acceptQuest(q) {
  QS.q[q.id] = { step: 0 };
  track("quest_start", { quest_id: q.id });
  if (q.timer) QS.q[q.id].t0 = performance.now();
  if (q.give) bagAdd(q.give);
  QS.track = q.id;
  saveQS(); syncQuests();
  toast(`New quest: ${q.title}`);
  MAP_NEXT.q = q;
}
const MAP_NEXT = { q: null };
// someone you talked to: count them as met, and move the main quest on once everyone's been met
function metLeader(m) {
  const f = firstOf(m); if (!f || QS.met.has(f)) return;
  QS.met.add(f);
  track("leader_met", { leader: f, leaders_met: QS.met.size });
  saveQS(); syncQuests();
}
// using a thing: pick up what a quest needs from it, or just have a look
function useThing(th) {
  if (th.open) { th.open(); return; }
  for (const q of QUESTS) {
    const s = curStep(q);
    if (!stepWants(s, null, th.id)) continue;
    lookAt(...th.pos);
    toast(`${ITEM_ICON[s.take] || "•"} ${s.got || ""} Got: ${s.take}`);
    celebrate(th.pos, 24);
    advance(q, false, true);
    return;
  }
  lookAt(...th.pos); toast(th.idle);
}
// a timed quest that's run out: it carries on, just late
function questTimer() {
  const q = QUESTS.find(q => q.timer && isActive(q.id) && QS.q[q.id].t0 != null);
  if (!q) return null;
  return Math.max(0, q.timer - (performance.now() - QS.q[q.id].t0) / 1000);
}

/* ---------- The quest tracker, the quest log and the bag ---------- */
function syncQuests() {
  const q = trackedQuest(), el = $("quest");
  if (!q) { el.hidden = true; }
  else {
    el.hidden = false;
    $("questTitle").textContent = q.title;
    $("questTask").textContent = taskText(q);
  }
  $("bagCount").textContent = QS.bag.length;
  $("bagList").innerHTML = QS.bag.length ? QS.bag.map(i => `<li><span aria-hidden="true">${ITEM_ICON[i] || "•"}</span>${i}</li>`).join("") : `<li class="none">Nothing yet. Leaders sometimes hand you things.</li>`;
  // what you're on, then what's done; the errands you haven't been given yet fold into one line
  const open = QUESTS.filter(q => !QS.q[q.id]).map(q => q.giver === "Akshay" ? "AG" : q.giver);
  const names = open.length > 1 ? open.slice(0, -1).join(", ") + " or " + open[open.length - 1] : open[0];
  $("questList").innerHTML = QUESTS.filter(q => QS.q[q.id] && !QS.q[q.id].done).map(q => `<li class="on"><button type="button" data-q="${q.id}"><b>${q.title}</b><span>${taskText(q)}</span></button></li>`).join("")
    + QUESTS.filter(q => QS.q[q.id] && QS.q[q.id].done).map(q => `<li class="done"><b>${q.title}</b><span>Done</span></li>`).join("")
    + (open.length ? `<li class="more"><b>${open.length} more errand${open.length > 1 ? "s" : ""} to find</b><span>Ask ${names} if they need a hand.</span></li>` : "");
  $("bagSec").hidden = !QS.bag.length;
}
$("questList").addEventListener("click", e => { const b = e.target.closest("button[data-q]"); if (!b) return; QS.track = b.dataset.q; saveQS(); syncQuests(); setMenu(false); });
$("quest").addEventListener("click", e => { e.stopPropagation(); setMenu(true, "quests"); });
$("bagBtn").addEventListener("click", e => { e.stopPropagation(); setMenu(true, "quests"); });
// where the tracked quest wants you to go next
function questGoal() {
  const q = trackedQuest(); if (!q) return null;
  const s = curStep(q); if (!s) return null;
  if (s.ornAll) { let best = null, bd = Infinity; for (const m of NPCS) { const o = ORN_OF(firstOf(m)); if (!o || o.kind === "star" || QS.orn.has(o.id)) continue; const d = Math.hypot(m.x - ME.x, m.y - ME.y); if (d < bd) { bd = d; best = m; } } return best ? { x: best.x, y: best.y, z: best.seated ? 44 : 50, m: best, label: best.name.split(" ")[0] } : null; }
  if (s.thing) { const th = THINGS.find(t => t.id === s.thing); return th ? { x: th.pos[0], y: th.pos[1], z: th.pos[2] + 14, label: th.id === "copier" ? "Printer" : th.name } : null; }
  const m = leaderBy(s.who); return m ? { x: m.x, y: m.y, z: m.seated ? 44 : 50, m, label: m.name.split(" ")[0] } : null;
}

/* ---------- Markers in the office: a star over anyone with an errand for you, and an arrow to where you're going ---------- */
const MARK_TEX = {
  star: canvasTex(96, 96, c => { c.translate(48, 48); c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 17 : 40; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = "#ffd95c"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#2b2b2d"; c.stroke(); }),
  arrow: canvasTex(96, 96, c => { c.beginPath(); c.moveTo(16, 18); c.lineTo(80, 18); c.lineTo(48, 82); c.closePath(); c.fillStyle = "#ee6f6a"; c.fill(); c.lineWidth = 5; c.lineJoin = "round"; c.strokeStyle = "#2b2b2d"; c.stroke(); }),
};
const markSprite = tex => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.renderOrder = 5; s.visible = false; scene3.add(s); return s; };
const GOAL_MARK = markSprite(MARK_TEX.arrow);
const STARS = new Map();
function updateQuests(now) {
  const t = now / 1000;
  // stars over leaders who have an errand
  for (const m of NPCS) {
    const q = offerFrom(m);
    let s = STARS.get(m);
    if (!q) { if (s) s.visible = false; continue; }
    if (!s) { s = markSprite(MARK_TEX.star); STARS.set(m, s); }
    const d = Math.hypot(m.x - ME.x, m.y - ME.y);
    s.visible = !(dlg.open && dlg.m === m) && d < 260;
    s.position.set(m.x, (m.seated ? 41.5 : 47.5) + Math.sin(t * 3 + m.x) * .6, m.y);
    s.scale.setScalar(3.4);
  }
  // the arrow over where to go next
  const g = questGoal();
  GOAL_MARK.visible = !!g && !(dlg.open && g.m && dlg.m === g.m);
  if (g) { GOAL_MARK.position.set(g.x, g.z + Math.abs(Math.sin(t * 3)) * 2, g.y); GOAL_MARK.scale.setScalar(Math.max(3.2, Math.hypot(g.x - ME.x, g.y - ME.y) * .03)); }
  // the timer, when there is one
  const left = questTimer(), tq = trackedQuest();
  const el = $("questTimer");
  if (left != null && tq && tq.timer) { el.hidden = false; el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}` : "Late! Deliver it anyway"; el.classList.toggle("late", left <= 0); }
  else el.hidden = true;
}
