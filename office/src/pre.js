/* ---------- Plum Office: walk round Plum's real office, meet the team, find the Easter eggs ----------
   The isometric crayon drawing from Office Harmony, on a floor built from the office's floor plan.
   World units: x right along the plan, y down it, z up. iso() projects into a logical frame; the
   camera scales and moves that frame to follow you. */
/* ---------- Analytics: game moments go to Google Tag Manager's dataLayer, which sends them on to GA.
   On plumhq.com the GTM container loads; elsewhere the pushes just sit in the array and go nowhere. ---------- */
window.dataLayer = window.dataLayer || [];
function track(event, params) { try { window.dataLayer.push(Object.assign({ event: "office_" + event }, params || {})); } catch (e) {} }

const $ = id => document.getElementById(id);
const K = 0.9, WH = 56;
const OX = 987 * K + 40, OY = WH * K + 40;
const LW = Math.ceil((724 + 987) * K + 80), LH = Math.ceil((724 + 987) * K / 2 + WH * K + 80);
const iso = (x, y, z = 0) => [OX + (x - y) * K, OY + (x + y) * K / 2 - z * K];
const unIso = (sx, sy) => { const a = (sx - OX) / K, b = (sy - OY) * 2 / K; return [(a + b) / 2, (b - a) / 2]; };
let SC = 4;   // resolution of the crayon layer, per logical pixel; follows the zoom
const FACE = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
// a point in a desk's own space: u across the desk, v from the sitter's edge (-7) to the far edge (7)
function deskSpace(x, y, f) { const [fx, fy] = FACE[f]; return (u, v, z = 0) => [x - u * fy + v * fx, y + u * fx + v * fy, z]; }
function lbox(c, L, u0, v0, z0, u1, v1, z1, f, lw) {
  const [ax, ay] = L(u0, v0), [bx, by] = L(u1, v1);
  box(c, Math.min(ax, bx), Math.min(ay, by), z0, Math.max(ax, bx), Math.max(ay, by), z1, f, lw);
}
const cv = $("office"), mainG = cv.getContext("2d");
let g = mainG;   // drawing goes here: the screen, or the cache of the still parts of the office
// what the shared drawing code expects from the old music office: no night, no music
const A = { night: false, mode: "ambient", bpm: 88 };
const NIGHT_PLAN = {};
const CLOCK = { y0: 0, r: 1, z1: 0 };
const timeNow = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase();
function drawStatic() {}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
