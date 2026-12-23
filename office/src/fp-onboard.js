/* ---------- Your first minutes: someone from People Success walks up and shows you the ropes ----------
   The first time you start, a teammate who's been waiting down the corridor comes over and explains
   the game: the bare tree, the leaders' ornaments, how to find people and how to talk to them.
   As she mentions each part of the screen, it lights up. */
const GREETER_NAME = "Lincy Kurian";
let ONB_DONE = false;
try { ONB_DONE = !!localStorage.getItem("plum-office-onboarded") && !new URLSearchParams(location.search).has("welcome"); } catch (e) {}
const greeter = () => CROWD.find(m => m.greeter);
function onbLines() {
  const touch = matchMedia("(pointer: coarse)").matches;
  return [
    ["Hey, welcome! I'm Lincy. Our Christmas tree is bare this year.", "tree"],
    [`Every leader has an ornament for it. Get all ${ORNAMENTS.length}. Abhishek's star goes on top, so save him for last.`, "#treeBtn"],
    [touch ? "Tap anyone to chat. Push the stick all the way to run. The map shows where everyone sits." : "Walk up to anyone and press Space to chat. Hold Shift to run. The map shows where everyone sits.", ".mini"],
    [`See something sparkle? That's an Easter egg. There are ${EGG_WORD}, and desks are a good place to start.`, '.chip[title="Easter eggs found"]'],
    ["Prayat's the easiest. Start there!", "#quest"],
  ];
}
let onbTries = 0;
function startOnboarding() {
  const g = greeter(); if (!g || ONB_DONE) return;
  // she spots you and comes over; if you've wandered off by the time she gets there, she follows
  const go = () => {
    const d = Math.hypot(g.x - ME.x, g.y - ME.y);
    if (d < 34 || onbTries++ > 6) { if (!dlg.open) welcomeTalk(); else setTimeout(go, 800); return; }
    const a = Math.atan2(g.y - ME.y, g.x - ME.x), tx = ME.x + Math.cos(a) * 28, ty = ME.y + Math.sin(a) * 28;
    g.wait = 1e9; g.path = findPath(g.x, g.y, tx, ty); g.onArrive = go;
    if (!g.path) { g.onArrive = null; welcomeTalk(); }
  };
  setTimeout(go, 600);
}
function welcomeTalk() {
  const g = greeter(), L = onbLines();
  g.onb = L; g.lines = L.map(l => l[0]);
  talkTo(g); dlg.after = [finishOnboarding];
}
function finishOnboarding() {
  const g = greeter(); ONB_DONE = true;
  try { localStorage.setItem("plum-office-onboarded", "1"); } catch (e) {}
  if (g) { g.onb = null; g.lines = ["Found anyone easy yet? Prayat's a good start. The map in the corner shows where everyone sits.", GOSSIP[1]]; g.wait = 4; }
  QS.track = "main"; saveQS(); syncQuests();
}
// light up whatever she's talking about
let onbLit = null, onbLine = -1;
function updateOnboard() {
  const g = greeter(), on = g && g.onb && dlg.open && dlg.m === g;
  const i = on ? dlg.i : -1, what = on ? g.onb[i][1] : null;
  if (i !== onbLine) {
    onbLine = i;
    if (what === "tree" && TREE_AT) lookAt(TREE_AT[0], TREE_AT[1], 30);
    else if (on && i > 0 && g.onb[i - 1][1] === "tree") lookAt(g.x, g.y, 34);
  }
  const el = what && what !== "tree" ? document.querySelector(what) : null;
  if (el !== onbLit) { if (onbLit) onbLit.classList.remove("onb-lit"); if (el) el.classList.add("onb-lit"); onbLit = el; }
}
