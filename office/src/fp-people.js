/* ---------- People: little 3D figures, built from simple shapes ----------
   Each person is a handful of rounded shapes merged into one vertex-coloured mesh: legs, body,
   arms, a head with a face, hair, glasses, beards and holiday hats. People who walk about, and the
   leaders, keep their arms, legs and head as separate pieces so they can walk, turn and wave. */
const PEOPLE3 = [], PEOPLE_SCALE = .9;
const PMAT = new T3.MeshLambertMaterial({ vertexColors: true });
const HIT_GEO = new T3.CylinderGeometry(7.5, 7.5, 42, 8).translate(0, 21, 0);
const PHIT_MAT = new T3.MeshBasicMaterial({ visible: false });
const GEO_CACHE = {};
// shapes are kept unindexed so they can be poured straight into one buffer
const geoOf = (key, make) => GEO_CACHE[key] || (GEO_CACHE[key] = (g => g.index ? g.toNonIndexed() : g)(make()));
const SPH = (w = 10, h = 7, ps = 0, pl = Math.PI * 2, ts = 0, tl = Math.PI) => geoOf(`s${w},${h},${ps.toFixed(3)},${pl.toFixed(3)},${ts.toFixed(3)},${tl.toFixed(3)}`, () => new T3.SphereGeometry(1, w, h, ps, pl, ts, tl));
const CYL = (rt, rb, n = 8, open = false, ts = 0, tl = Math.PI * 2) => geoOf(`c${rt},${rb},${n},${open},${ts.toFixed(3)},${tl.toFixed(3)}`, () => new T3.CylinderGeometry(rt, rb, 1, n, 1, open, ts, tl));
const BOX = geoOf("box", () => new T3.BoxGeometry(1, 1, 1));
const CONE = n => geoOf("cone" + n, () => new T3.ConeGeometry(1, 1, n));
const TOR = (tube, rs, ts, arc = Math.PI * 2) => geoOf(`t${tube},${rs},${ts},${arc.toFixed(3)}`, () => new T3.TorusGeometry(1, tube, rs, ts, arc));
// hair as a shell over a unit head, whose edge follows a hairline instead of a straight band:
// up on the forehead, down at the temples, low at the nape (each the height on the unit sphere)
const HAIRCUT = (front, temple, back) => geoOf(`hc${front.toFixed(2)},${temple.toFixed(2)},${back.toFixed(2)}`, () => {
  const W = 28, H = 7, pos = [];
  const edge = phi => {
    const c = Math.cos(phi - Math.PI / 2);   // 1 at the front, 0 at the sides, -1 at the back
    const y = c > 0 ? temple + (front - temple) * Math.pow(c, 1.6) : temple + (back - temple) * Math.pow(-c, .9);
    return Math.acos(Math.max(-.97, Math.min(.99, y)));
  };
  const pt = (phi, j) => { const th = edge(phi) * j / H; return [-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)]; };
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
    const a = i / W * Math.PI * 2, b = (i + 1) / W * Math.PI * 2;
    const p00 = pt(a, j), p10 = pt(b, j), p01 = pt(a, j + 1), p11 = pt(b, j + 1);
    for (const t of [[p00, p01, p11], [p00, p11, p10]]) {
      // wind each triangle to face outwards
      const [A, B, C] = t, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const out = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]) >= 0;
      for (const q of out ? [A, B, C] : [A, C, B]) pos.push(...q);
    }
  }
  const g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T3.Float32BufferAttribute(pos.slice(), 3));
  return g;
});
const _q = new T3.Quaternion(), _e = new T3.Euler(), _s = new T3.Vector3(), _p = new T3.Vector3(), _nm = new T3.Matrix3(), _tv = new T3.Vector3();
// a placement: where, how big on each axis, and turned how (x, y, z)
function TR(x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  return new T3.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}
function pour(P, geo, col, M) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, k = colOf(col);
  _nm.getNormalMatrix(M);
  for (let i = 0; i < pos.count; i++) {
    _tv.fromBufferAttribute(pos, i).applyMatrix4(M); P.p.push(_tv.x, _tv.y, _tv.z);
    _tv.fromBufferAttribute(nor, i).applyMatrix3(_nm).normalize(); P.n.push(_tv.x, _tv.y, _tv.z);
    P.c.push(k.r, k.g, k.b);
  }
}
function meshOf(P, pivot) {
  const g = new T3.BufferGeometry();
  const pos = new Float32Array(P.p); for (let i = 0; i < pos.length; i += 3) { pos[i] -= pivot[0]; pos[i + 1] -= pivot[1]; pos[i + 2] -= pivot[2]; }
  g.setAttribute("position", new T3.BufferAttribute(pos, 3));
  g.setAttribute("normal", new T3.Float32BufferAttribute(P.n, 3));
  g.setAttribute("color", new T3.Float32BufferAttribute(P.c, 3));
  g.computeBoundingSphere();
  const m = new T3.Mesh(g, PMAT); m.position.set(...pivot); return m;
}
const INKP = "#2a2220";
/* Build a person. o.seated: sitting at a desk; o.rig: keep head, arms and legs separate to animate. */
function buildFigure(look, o = {}) {
  const seated = !!o.seated, fem = !!o.fem, pt = o.portrait || {};
  const hipY = seated ? 12.2 : 17, shY = seated ? 23.6 : 29, headY = shY + 6.6, R = 5;
  const parts = { body: { p: [], n: [], c: [] } };
  const rigged = name => o.rig && (name === "head" || name.startsWith("arm") || (!seated && name.startsWith("leg")));
  const P = name => { const k = rigged(name) ? name : "body"; return parts[k] || (parts[k] = { p: [], n: [], c: [] }); };
  const put = (name, geo, col, M) => pour(P(name), geo, col, M);
  const skin = look.skin || "#e3ad7f", top = look.top || "#2b2b2e", pants = look.pants || "#2c3340", shoes = look.shoes || "#2b2b2e";
  let hair = look.hair || "#1f1b19";
  if (pt.grey) hair = mixHex(pt.hairCol || hair, pt.grey, .45);
  if (pt.thin) hair = mixHex(hair, skin, pt.thin);
  hair = mixHex(hair, "#7a6658", .14);
  const tw = fem ? 4.5 : 5.1, tb = fem ? 4.2 : 4.5, sx = tw + .9;
  // legs and shoes
  for (const s of [-1, 1]) {
    const x = s * 2.1, nm = s < 0 ? "legL" : "legR";
    if (seated) {
      put(nm, CYL(1.85, 1.75, 8), pants, TR(x, hipY, 4.6, 1, 9.2, 1, Math.PI / 2));
      put(nm, SPH(8, 6), pants, TR(x, hipY, 9.2, 1.8));
      put(nm, CYL(1.75, 1.5, 8), pants, TR(x, (hipY + 1.6) / 2, 9.6, 1, hipY - 1.6, 1));
      put(nm, BOX, shoes, TR(x, 1, 10.6, 3, 2, 5));
    } else {
      put(nm, CYL(1.85, 1.55, 8), pants, TR(x, (hipY + 1.6) / 2, 0, 1, hipY - 1.6, 1));
      put(nm, BOX, shoes, TR(x, 1, .9, 3, 2, 5.2));
      put(nm, SPH(8, 4, 0, Math.PI * 2, 0, Math.PI / 2), shoes, TR(x, 2, 3.1, 1.5, .9, 1.2));
    }
  }
  // hips, body and shoulders
  put("body", CYL(tb, tb - .1, 12), pants, TR(0, hipY, 0, 1, 3, .7));
  put("body", CYL(tw, tb, 12), top, TR(0, (hipY + shY) / 2 + .7, 0, 1, shY - hipY - 1.4, .66));
  put("body", SPH(12, 6, 0, Math.PI * 2, 0, Math.PI / 2), top, TR(0, shY - .7, 0, tw, 2.4, tw * .66));
  put("body", CYL(1.5, 1.6, 8), skin, TR(0, shY + 1.4, 0, 1, 3, 1));
  const wear = pt.wear || (look.collarCol ? "shirt" : "");
  if (wear === "blazer" || wear === "shirt" || wear === "polo") {
    const inner = wear === "blazer" ? (pt.inner || "#f4f4f2") : mixHex(top, "#ffffff", .25);
    put("body", TOR(.45, 5, 12), inner, TR(0, shY + .5, .2, 2, 2, 2, Math.PI / 2 + .2));
    if (wear === "blazer") {
      put("body", BOX, inner, TR(0, shY - 4.2, tw * .62, 2.2, 7.5, .3, -.08));
      if (pt.tie) put("body", BOX, pt.tie, TR(0, shY - 4.6, tw * .66, .8, 6, .3, -.08));
      for (const s of [-1, 1]) put("body", BOX, shade(top, .8), TR(s * 1.6, shY - 3.2, tw * .63, .5, 6, .35, -.08, 0, s * .28));
    }
  }
  // arms: hanging at the sides, or reaching forward to a keyboard when sitting
  for (const s of [-1, 1]) {
    const nm = s < 0 ? "armL" : "armR", ax = s * sx, ay = shY - 1.2, sl = top;
    put(nm, SPH(8, 6), sl, TR(ax, ay, 0, 1.6));
    if (look.gada && s > 0) {
      // upper arm down and forward, forearm up to a fist in front of the shoulder
      const E = [ax + .6, ay - 5.4, 2.2], Hd = [ax - .2, ay - 1.4, 5.2];
      const seg = (A, B, r1, r2, col) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d);
        const q = new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0, 1, 0), new T3.Vector3(d[0] / L, d[1] / L, d[2] / L)), e = new T3.Euler().setFromQuaternion(q);
        put(nm, CYL(r1, r2, 8), col, TR((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, 1, L, 1, e.x, e.y, e.z)); };
      seg([ax, ay, 0], E, 1.5, 1.35, sl); put(nm, SPH(6, 5), sl, TR(...E, 1.35)); seg(E, Hd, 1.35, 1.2, sl);
      put(nm, SPH(6, 5), skin, TR(...Hd, 1.45));
      // the gada: a gold shaft through the fist, leaning back over the shoulder to a big ribbed head
      const gold = "#d9a520", dark = "#a8761a", bot = [Hd[0] + .3, Hd[1] - 4.5, Hd[2] + 1.6], top = [Hd[0] + 1.4, Hd[1] + 10.5, Hd[2] - 3.4];
      seg(bot, top, .55, .55, dark); put(nm, SPH(6, 5), gold, TR(...bot, .9));
      const dir = [top[0] - bot[0], top[1] - bot[1], top[2] - bot[2]], dl = Math.hypot(...dir), u = dir.map(v => v / dl);
      const C = top.map((v, i) => v + u[i] * 3), q = new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0, 1, 0), new T3.Vector3(...u)), e = new T3.Euler().setFromQuaternion(q);
      put(nm, SPH(14, 10), gold, TR(...C, 3.4, 3.9, 3.4, e.x, e.y, e.z));
      for (const k of [-1, 0, 1]) put(nm, TOR(.22, 6, 18), dark, TR(...C.map((v, i) => v + u[i] * k * 1.5), 3.35 - Math.abs(k) * .5, 3.35 - Math.abs(k) * .5, 3.35 - Math.abs(k) * .5, e.x + Math.PI / 2, e.y, e.z));
      put(nm, CONE(8), gold, TR(...C.map((v, i) => v + u[i] * 4.6), .8, 1.8, .8, e.x, e.y, e.z));
      put(nm, TOR(.3, 6, 14), dark, TR(...top, .9, .9, .9, e.x + Math.PI / 2, e.y, e.z));
    } else if (seated) {
      const ex = ax + s * .2, ey = ay - 5.6, ez = 1.8;
      put(nm, CYL(1.5, 1.35, 8), sl, TR((ax + ex) / 2, (ay + ey) / 2, ez / 2, 1, 6, 1, -.3));
      put(nm, SPH(6, 5), sl, TR(ex, ey, ez, 1.35));
      put(nm, CYL(1.35, 1.2, 8), sl, TR(ex - s * .9, ey + .2, ez + 3.2, 1, 6.4, 1, Math.PI / 2 - .05, 0, 0));
      put(nm, SPH(6, 5), skin, TR(ex - s * 1.6, ey + .3, ez + 6.8, 1.35, 1.1, 1.5));
    } else {
      put(nm, CYL(1.5, 1.3, 8), sl, TR(ax + s * .55, ay - 6, 0, 1, 12, 1, 0, 0, s * .09));
      put(nm, SPH(6, 5), skin, TR(ax + s * 1.15, ay - 12.6, .1, 1.4));
    }
  }
  /* ---------- The head ---------- */
  const HM = TR(0, headY, 0, 1, 1.07, 1);
  const h = (geo, col, x, y, z, sx2 = 1, sy2 = sx2, sz2 = sx2, rx = 0, ry = 0, rz = 0) => put("head", geo, col, HM.clone().multiply(TR(x, y, z, sx2, sy2, sz2, rx, ry, rz)));
  h(SPH(14, 10), skin, 0, 0, 0, R);
  for (const s of [-1, 1]) h(SPH(6, 5), skin, s * 4.9, -.3, -.2, .6, 1.1, .85);
  h(SPH(6, 5), shade(skin, .94), 0, -.7, 4.95, .7, .6, .55);
  for (const s of [-1, 1]) h(SPH(6, 5), INKP, s * 1.8, .35, 4.6, .52, .72, .34);
  for (const s of [-1, 1]) h(SPH(6, 4), mixHex(skin, "#ee6f6a", .35), s * 3.2, -1.3, 3.8, .95, .55, .3, 0, s * .65);
  if (look.brows || pt.brows || !fem) for (const s of [-1, 1]) h(BOX, pt.browCol || shade(hair, 1), s * 1.95, 1.85, 4.48, 1.8, .38, .4, 0, s * .38, -s * .1);
  // beard: a shell round the jaw, and a moustache
  const bd = look.beard, bcol = pt.beardGrey ? mixHex(look.beardCol || pt.beardCol || hair, pt.beardGrey, .35) : (look.beardCol || pt.beardCol || hair);
  let mouthZ = 4.62;
  if (bd === "full" || bd === "short" || bd === "scruff" || bd === "stubble") {
    const rr = { full: 1.05, short: 1.04, scruff: 1.03, stubble: 1.015 }[bd], t0 = { full: .57, short: .6, scruff: .6, stubble: .6 }[bd];
    const c = bd === "stubble" ? mixHex(skin, bcol, .32) : bd === "scruff" ? mixHex(skin, bcol, .6) : bcol;
    h(SPH(14, 5, 0, Math.PI, Math.PI * t0, Math.PI * (.95 - t0)), c, 0, 0, 0, R * rr);
    if (bd !== "stubble") h(SPH(8, 5), c, 0, -1.5, 4.85 + (rr - 1) * 3, 1.9, .55, .7);
    if (R * rr > 4.7) mouthZ = Math.sqrt((R * rr + .12) ** 2 - 2.05 ** 2);
  } else if (bd === "goatee") {
    h(SPH(8, 6), bcol, 0, -4.3, 3.4, 1.5, 1.4, 1); h(SPH(8, 5), bcol, 0, -1.5, 4.85, 1.7, .5, .6);
  }
  h(TOR(.2, 4, 10, Math.PI), bd === "full" || bd === "short" ? "#f4ece6" : "#6b2a2a", 0, -1.85, mouthZ, 1.05, .9, 1, -.3, 0, Math.PI);
  // glasses: solid frames sitting on the face, a bridge, and arms running back along the head to the ears
  if (look.glasses) {
    const g = look.glasses, gc = g.col || INKP, round = g.shape === "round";
    for (const s of [-1, 1]) {
      round ? h(TOR(.3, 6, 18), gc, s * 1.9, .4, 4.72, 1.4, 1.4, .8)
            : h(TOR(.3, 6, 4), gc, s * 1.9, .4, 4.72, 1.75, 1.35, .8, 0, 0, Math.PI / 4);
      // the arm: from the outer edge of the frame back to just above the ear
      const A = [s * 3.25, .55, 3.85], B = [s * 5.05, .55, -.2], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
      h(BOX, gc, (A[0] + B[0]) / 2, .55, (A[2] + B[2]) / 2, .36, .36, L, 0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0);
    }
    h(BOX, gc, 0, .75, 5.02, 1.1, .34, .34);
  }
  // hair: a cap over the top, the back of the head, and whatever makes each style its own
  const hs = look.hairStyle || "short", cut = pt.cut || "";
  const cap = (tilt, rr = 1.07, tl = .5) => h(SPH(14, 6, 0, Math.PI * 2, 0, Math.PI * tl), hair, 0, .15, -.15, R * rr, R * rr, R * rr, -tilt);
  const back = (t1 = .72) => h(SPH(12, 6, Math.PI, Math.PI, Math.PI * .22, Math.PI * (t1 - .22)), hair, 0, 0, 0, R * 1.05);
  const recede = (pt.recede || 0) * .05;
  // under a santa hat or a beanie, nothing should poke out of the top
  const hatted = look.hat === "santa" || look.hat === "beanie", big = hs === "curly" || hs === "curlyLong";
  if (hs === "bald") {
    // bald is bald: no stubble band (it used to wrap round onto the face)
  } else if (["straight", "wavy", "curlyLong", "pony", "sidePony"].includes(hs) || (hs === "curly" && fem)) {
    const big = hs === "curly" || hs === "curlyLong";
    h(HAIRCUT(.5, -.05, -.62), hair, 0, .1, -.1, R * (big ? 1.12 : 1.06), R * (big ? 1.13 : 1.08), R * (big ? 1.12 : 1.06));
    if (hs === "pony") { h(SPH(10, 8), hair, 0, 1.6, -5.3, 1.6); h(SPH(10, 8), hair, 0, -2.4, -6.1, 1.5, 3.2, 1.4, .25); }
    else if (hs === "sidePony") { h(SPH(10, 8), hair, 4.4, -.4, -2.8, 1.6); h(SPH(10, 8), hair, 5.2, -4, -2.6, 1.4, 3, 1.4); }
    else if (big) {
      // a soft mass of curls: one rounded volume behind, with an even ring of curls round its edge
      const long = hs === "curlyLong", low = long ? -6.5 : -3.5;
      if (long) h(SPH(14, 10), hair, 0, (low + 3) / 2, -3.2, R * 1.05, (3 - low) / 2 + 1.6, R * .75);
      else h(SPH(14, 10), hair, 0, 1.2, -2.2, R * 1.1, 4, R * .85);
      for (const [yy, n] of long ? [[3.6, 9], [.2, 9], [-3.4, 7]] : [[3.6, 9], [.6, 7]]) {
        for (let k = 0; k < n; k++) {
          const t = k / (n - 1), a = Math.PI * (.08 + t * .84), rad = (yy > 2 ? 5.2 : 6.1);
          const x = -Math.cos(a) * rad, z = -Math.sin(a) * rad * .92 + (yy > 2 ? .4 : -1.2);
          h(SPH(8, 6), yy < -4 && pt.ends ? pt.ends : hair, x, yy, z, 1.75);
        }
      }
      if (!hatted) for (let k = 0; k < 7; k++) { const a = Math.PI * (.12 + k / 6 * .76); h(SPH(8, 6), hair, -Math.cos(a) * 3.5, 4.6, Math.sin(a) * 2.2 + .9, 1.7); }
    } else {
      // long and straight (or wavy): a curtain round the back from ear to ear, down to the shoulders,
      // and a lock in front of each ear framing the face
      const arc = [Math.PI * .3, Math.PI * 1.4];
      h(CYL(R * 1.07, R * 1.16, 16, true, ...arc), hair, 0, -3.8, -.2, 1, 8.6, 1);
      h(CYL(R * 1.07, R * 1.16, 16, true, ...arc), shade(hair, .8), 0, -3.8, -.2, -.97, 8.6, .97);
      h(CYL(R * 1.16, R * 1.12, 16, false, ...arc), look.ends || hair, 0, -8.6, -.2, 1, 1.2, 1);
      for (const s of [-1, 1]) h(CYL(1.05, .8, 8), hair, s * 4.9, -2.6, 1.9, 1, 7.6, .75, 0, 0, s * .05);
      if (hs === "wavy") for (let k = 0; k < 7; k++) { const a = Math.PI * (.32 + k / 6 * .36); h(SPH(8, 5), hair, Math.cos(a) * 5.9 * (k % 6 ? 1 : 1), -8.8, -Math.sin(a) * 5.5, 1.3, 1, 1.3); }
    }
  } else {
    // short cuts: a shell that follows the hairline, a little fuller on top, and one style touch
    const tight = cut === "crop" || cut === "fade" ? 1.02 : 1.04;
    h(HAIRCUT(Math.min(.86, .58 + recede * 1.2), .26, -.5), hair, 0, 0, -.05, R * tight, R * tight * 1.05, R * tight);
    if (!hatted && recede < .1 && cut !== "crop" && cut !== "fade") h(SPH(14, 6, 0, Math.PI * 2, 0, Math.PI * .3), hair, 0, .5, -.4, R * 1.06, R * 1.1, R * 1.06);
    if (hatted) { /* the hat covers the top */ }
    else if (hs === "messy" || cut === "messy" || cut === "swept" || cut === "quiff" || pt.lift) {
      // a smooth swept quiff over the forehead
      const lean = pt.lean || 0;
      h(SPH(12, 8), hair, lean * .6, 4.2 + (pt.lift || 2) * .06, 2.2, 2.9, 1, 2, -.4, 0, -lean * .08);
    }
    if (cut === "fringe") h(SPH(12, 8), hair, 0, 3.4, 3.6, 3.8, 1.1, 1.8, -.55);
    if (!hatted && (hs === "spiky" || pt.spiky)) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr = 1.9; h(CONE(6), hair, Math.cos(a) * rr, 5.5, Math.sin(a) * rr + .6, 1.1, 2, 1.1, Math.sin(a) * .45 - .2, 0, -Math.cos(a) * .45); }
    if (!hatted && hs === "curly") for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; h(SPH(8, 6), hair, Math.cos(a) * 3.3, 4.5, Math.sin(a) * 3.3 - .3, 1.6, 1.3, 1.6); }
  }
  // holiday hats
  if (look.hat === "santa") {
    // a red crown that fits the head down to a white band at the hairline,
    // then a cone that flops back with a bobble on the end
    const long = ["straight", "wavy", "pony", "sidePony"].includes(hs), w = big ? 6.1 : long ? 5.75 : 5.62, by = 2, red = "#d63a3a";
    h(SPH(16, 6, 0, Math.PI * 2, 0, Math.acos(by / w)), red, 0, 0, -.1, w);
    const th = -1.05, ch = 6.2, cr = 3.3, dir = [0, Math.cos(th), Math.sin(th)], b0 = [0, w - 1.4, -.9];
    h(CONE(12), red, b0[0] + dir[0] * ch / 2, b0[1] + dir[1] * ch / 2, b0[2] + dir[2] * ch / 2, cr, ch, cr, th);
    h(SPH(8, 6), "#ffffff", b0[0] + dir[0] * ch, b0[1] + dir[1] * ch, b0[2] + dir[2] * ch, 1.25);
    h(TOR(.2, 6, 20), "#ffffff", 0, by, -.1, w * .97, w * .97, w * .97, Math.PI / 2);
  } else if (look.hat === "antlers") {
    for (const s of [-1, 1]) { h(CYL(.32, .4, 5), "#8a5a3c", s * 3, 7, -.3, 1, 5, 1, 0, 0, -s * .35); h(CYL(.28, .3, 5), "#8a5a3c", s * 4.3, 7.8, -.3, 1, 2.6, 1, 0, 0, -s * 1.1); }
    h(TOR(.22, 5, 16, Math.PI), "#8a5a3c", 0, 1.2, -.3, 5.5, 5.5, 5.5);
  } else if (look.hat === "beanie") {
    h(SPH(12, 6, 0, Math.PI * 2, 0, Math.PI * .5), look.beanie || "#2f7f57", 0, .9, -.1, R * (big ? 1.26 : 1.13));
    h(TOR(.2, 6, 18), "#ffffff", 0, 1.3, -.1, 5.5, 5.5, 5.5, Math.PI / 2);
    h(SPH(8, 6), "#ffffff", 0, 6.6, 0, 1.3);
  }
  const pivots = { body: [0, 0, 0], head: [0, headY - 4, 0], armL: [-sx, shY - 1.2, 0], armR: [sx, shY - 1.2, 0], legL: [-2.1, hipY, 0], legR: [2.1, hipY, 0] };
  const root = new T3.Group(), meshes = {};
  for (const k in parts) { meshes[k] = meshOf(parts[k], pivots[k]); root.add(meshes[k]); }
  return { root, meshes, headY };
}
// a person in the 3D office: m has x, y (where they are), f (which way they face), seated
function addPerson(m, look) {
  const fig = buildFigure(look, { seated: m.seated, fem: m.he === false, rig: m.leader || m.walker, portrait: m.leader ? m.portrait : null });
  fig.root.scale.setScalar(PEOPLE_SCALE);
  const hit = new T3.Mesh(HIT_GEO, PHIT_MAT); hit.userData.who = m; hit.scale.set(1, m.seated ? .85 : 1, 1); fig.root.add(hit);
  scene3.add(fig.root);
  const yaw = m.f ? Math.atan2(FACE[m.f][0], FACE[m.f][1]) : (m.yaw != null ? m.yaw : Math.random() * Math.PI * 2);
  const p = { m, root: fig.root, parts: fig.meshes, hit, bob: Math.random() * 6, yaw, baseYaw: yaw, head: 0, phase: 0 };
  fig.root.rotation.y = yaw;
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
  "Hey! Some of the leaders could use a hand today. Look for the ones with a star over their heads.",
  "Hi! Hold Shift to run, if you're in a hurry. Everyone here always is.",
];
function crowdLook(r) {
  const fem = r() < .45;
  const top = pick(TOPS, r);
  const look = {
    fem,
    skin: pick(["#f1c8a5", "#e0a77f", "#c68a5c", "#a46a3f", "#d8a070", "#b97f55", "#eab88c"], r),
    hair: pick(["#1f1b19", "#1f1b19", "#2a1d14", "#3b2618", "#161414", "#4a3426"], r),
    hairStyle: fem ? pick(["straight", "wavy", "curlyLong", "pony", "sidePony", "curly"], r) : pick(["short", "short", "messy", "spiky", "bald", "curly"], r),
    top, pants: pick(["#2c3340", "#2b2b2e", "#3d4a6b", "#5a5f6b", "#2c3a66", "#6b4f3a"], r), shoes: pick(SHOE_COLS, r),
    brows: !fem,
  };
  if (!fem && r() < .35) look.beard = pick(["full", "stubble", "short", "scruff"], r);
  if (r() < .28) look.glasses = { col: pick(["#141212", "#7a7a7e", "#8a5a3c"], r), shape: r() < .3 ? "round" : "" };
  const hr = r(); if (hr < .14) look.hat = "santa"; else if (hr < .22) look.hat = "antlers"; else if (hr < .27) { look.hat = "beanie"; look.beanie = pick(["#2f7f57", "#d63a3a", "#5b6ee1"], r); }
  return look;
}
// looks for the team, from their Slack photos
const TEAM_LOOKS = {"Rujul Dixitbhai Bhatt":{"fem":false,"skin":"#e0a77f","hairStyle":"short","glasses":{"col":"#141212","shape":""},
  "top":"#e9e9e6","hair":"#1f1b19","brows":true,"beard":null},
  "Sarun Ramachandran":{"fem":false,"skin":"#b97f55","hairStyle":"short","beard":"full","top":"#d9c3a5","hair":"#1f1b19","brows":true,"glasses":null},
  "Gayathri G Nair":{"fem":true,"skin":"#d8a070","hairStyle":"curly","glasses":{"col":"#141212","shape":""},
  "top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null},
  "Noirrit Chaki":{"fem":false,"skin":"#b07a52","hairStyle":"curly","glasses":{"col":"#8a8580","shape":"round"},
  "top":"#1c1c1e","hair":"#141110","brows":true,"beard":null},
  "Sankaralingam Thirunavukkarasu":{"fem":false,"skin":"#a46a3f","hairStyle":"short","beard":"stubble","top":"#2b2b2e","hair":"#1f1b19","brows":true,"glasses":null},
  "Sooraj Singh":{"fem":false,"skin":"#e0a77f","hairStyle":"messy","top":"#f4f4f2","hair":"#1f1b19","brows":true,"beard":null,"glasses":null},
  "Sushmitha Naidu":{"fem":true,"skin":"#e0a77f","hairStyle":"straight","top":"#cdb79a","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Alekhya Jayakar":{"fem":true,"skin":"#e0a77f","hairStyle":"wavy","top":"#f3eadb","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Rylan Roach":{"fem":false,"skin":"#b97f55","hairStyle":"short","beard":"short","top":"#f4f4f2","hair":"#1f1b19","brows":true,"glasses":null},
  "Shilpi Mishra":{"fem":true,"skin":"#c68a5c","hairStyle":"pony","glasses":{"col":"#141212","shape":""},
  "top":"#2c3a66","hair":"#1f1b19","brows":false,"beard":null},
  "Kajol Bekal":{"fem":true,"skin":"#d8a070","hairStyle":"straight","top":"#8fb3d9","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "D Charan":{"fem":false,"skin":"#c68a5c","hairStyle":"short","top":"#2b2b2e","hair":"#1f1b19","brows":true,"beard":null,"glasses":null},
  "Birshika Gazmair":{"fem":true,"skin":"#e0a77f","hairStyle":"wavy","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Anwiti Das":{"fem":true,"skin":"#d8a070","hairStyle":"straight","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Arnik Jain":{"fem":false,"skin":"#e0a77f","hairStyle":"spiky","beard":"full","glasses":{"col":"#3a8fd6","shape":""},
  "top":"#7a7a7e","hair":"#1f1b19","brows":true},
  "Puneet Murthika":{"fem":false,"skin":"#b97f55","hairStyle":"curly","beard":"stubble","glasses":{"col":"#141212","shape":""},
  "top":"#8fb59a","hair":"#1f1b19","brows":true},
  "Prakrut Shah":{"fem":false,"skin":"#d8a070","hairStyle":"messy","beard":"stubble","top":"#e8dcc3","hair":"#1f1b19","brows":true,"glasses":null},
  "Srishti Patil":{"fem":true,"skin":"#eab88c","hair":"#3b2618","hairStyle":"straight","top":"#a9c8e8","brows":false,"beard":null,"glasses":null},
  "Priyancee":{"fem":true,"skin":"#eab88c","hair":"#3b2618","hairStyle":"straight","top":"#e8b4b8","brows":false,"beard":null,"glasses":null},
  "Hritika Singh":{"fem":true,"skin":"#d8a070","hairStyle":"straight","glasses":{"col":"#141212","shape":""},
  "top":"#e07a8a","hair":"#1f1b19","brows":false,"beard":null},
  "Vaibhav Tamrakar":{"fem":false,"skin":"#d8a070","hairStyle":"short","top":"#5a5f6b","hair":"#1f1b19","brows":true,"beard":null,"glasses":null},
  "Lalith Krishna Paragi":{"fem":false,"skin":"#d8a070","hairStyle":"messy","glasses":{"col":"#141212","shape":""},
  "top":"#d94f3d","hair":"#1f1b19","brows":true,"beard":null},
  "Sukha Rajanahally":{"fem":true,"skin":"#c68a5c","hairStyle":"straight","top":"#f4f4f2","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Anushka Dembla":{"fem":true,"skin":"#eab88c","hairStyle":"wavy","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Palak Sharma":{"fem":true,"skin":"#eab88c","hairStyle":"straight","top":"#f4f4f2","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Sthitaprajnya Samal":{"fem":false,"skin":"#c68a5c","hairStyle":"short","beard":"short","top":"#2b2b2e","hair":"#1f1b19","brows":true,"glasses":null},
  "Shubham Pinge":{"fem":false,"skin":"#c68a5c","hairStyle":"short","top":"#2c3a66","hair":"#1f1b19","brows":true,"beard":null,"glasses":null},
  "Vidya Varidh":{"fem":false,"skin":"#c68a5c","hairStyle":"bald","beard":"short","top":"#c98a3c","hair":"#1f1b19","brows":true,"glasses":null},
  "Madhu Kesarkar G":{"fem":true,"skin":"#c68a5c","hairStyle":"pony","top":"#f4f4f2","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Nakul Madhusudhan":{"fem":false,"skin":"#b97f55","hairStyle":"curly","glasses":{"col":"#141212","shape":""},
  "top":"#2b2b2e","hair":"#1f1b19","brows":true,"beard":null},
  "Prasun Jain":{"fem":false,"skin":"#c98e64","hairStyle":"short","beard":"short","top":"#4a2c22","hair":"#1f1b19","brows":true,"glasses":{"col":"#6b6b6b","shape":"round"}},
  "Oshin Sharma":{"fem":true,"skin":"#e0a77f","hairStyle":"straight","glasses":{"col":"#141212","shape":""},
  "top":"#d63a3a","hair":"#1f1b19","brows":false,"beard":null},
  "Ganapathi Ramanathan":{"fem":false,"skin":"#c68a5c","hairStyle":"messy","glasses":{"col":"#141212","shape":""},
  "top":"#7a7a7e","hair":"#1f1b19","brows":true,"beard":null},
  "Ashmita Roy":{"fem":true,"skin":"#e0a77f","hair":"#2a1d14","hairStyle":"curlyLong","top":"#2c3a66","brows":false,"beard":null,"glasses":null},
  "Ruhani":{"fem":true,"skin":"#eab88c","hairStyle":"straight","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Tavish Awasthy":{"fem":false,"skin":"#d8a070","hairStyle":"messy","top":"#2b2b2e","hair":"#1f1b19","brows":true,"beard":null,"glasses":null},
  "Shriram Rajakumar":{"fem":false,"skin":"#d8a070","hairStyle":"bald","beard":"full","top":"#2b2b2e","hair":"#1f1b19","brows":true,"glasses":null},
  "Trayi Ramakrishnan":{"fem":true,"skin":"#c68a5c","hairStyle":"curlyLong","top":"#f4f4f2","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "K Krtin":{"fem":false,"skin":"#c68a5c","hairStyle":"messy","beard":"short","top":"#efe6d3","hair":"#1f1b19","brows":true,"glasses":null},
  "Akanksha Parijat":{"fem":true,"skin":"#eab88c","hairStyle":"straight","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Asmi Jain":{"fem":true,"skin":"#e0a77f","hairStyle":"straight","glasses":{"col":"#141212","shape":""},
  "top":"#e9d3dc","hair":"#1f1b19","brows":false,"beard":null},
  "Lincy Kurian":{"fem":true,"skin":"#c68a5c","hairStyle":"straight","top":"#efe6d3","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Aashikaa S":{"fem":true,"skin":"#d8a070","hairStyle":"straight","top":"#f0d5dc","hair":"#1f1b19","brows":false,"beard":null,"glasses":null},
  "Naveen Majjiga":{"fem":false,"skin":"#a86e45","hairStyle":"short","glasses":{"col":"#8a8580","shape":""},
  "top":"#1f1f22","hair":"#141110","brows":true,"beard":"stubble"},
  "Poovarason":{"fem":false,"skin":"#7a4b2c","hairStyle":"short","glasses":{"col":"#1d1f26","shape":"round"},
  "top":"#24252b","hair":"#100d0c","brows":true,"beard":"short"},
  "Ashirwad Ray":{"fem":false,"skin":"#c68a5c","hairStyle":"short","beard":"stubble","top":"#2b2b2e","collarCol":true,"hair":"#161414","brows":true,"glasses":null,"gada":true},
  "Geetanjali Arun Kumar":{"fem":true,"skin":"#e0a77f","hairStyle":"straight","top":"#2b2b2e","hair":"#1f1b19","brows":false,"beard":null,"glasses":null}};
/* ---------- The team: real people, sitting near the leader of their team (a few wander about) ---------- */
const TEAMMATES = [
  ["Naveen Majjiga", "IT", "Priya"],
  ["Poovarason", "IT", "Priya"],
  ["Rujul Dixitbhai Bhatt", "Founders' Office & Finance", "Abhishek"],
  ["Sarun Ramachandran", "Engineering & Design", "Saurabh"],
  ["Gayathri G Nair", "Engineering & Design", "Saurabh"],
  ["Noirrit Chaki", "Engineering & Design", "Saurabh"],
  ["Sankaralingam Thirunavukkarasu", "Engineering & Design", "Saurabh"],
  ["Sooraj Singh", "Engineering & Design", "Saurabh"],
  ["Sushmitha Naidu", "Engineering & Design", "Saurabh"],
  ["Alekhya Jayakar", "Customer Success", "Debankur"],
  ["Rylan Roach", "Customer Success", "Debankur"],
  ["Shilpi Mishra", "Customer Success", "Debankur"],
  ["Kajol Bekal", "Customer Success", "Debankur", true],
  ["D Charan", "Customer Success", "Debankur", true],
  ["Birshika Gazmair", "Customer Success", "Debankur", true],
  ["Anwiti Das", "Account Management", "Avik"],
  ["Arnik Jain", "Account Management", "Avik"],
  ["Puneet Murthika", "Account Management", "Avik"],
  ["Prakrut Shah", "Account Management", "Avik"],
  ["Srishti Patil", "Account Management", "Avik", true],
  ["Priyancee", "Account Management", "Avik", true],
  ["Hritika Singh", "Fresh Sales", "Akshay"],
  ["Vaibhav Tamrakar", "Fresh Sales", "Akshay"],
  ["Lalith Krishna Paragi", "Fresh Sales", "Akshay"],
  ["Sukha Rajanahally", "Fresh Sales", "Akshay"],
  ["Anushka Dembla", "Rollover Sales", "Chaitaanya"],
  ["Palak Sharma", "Rollover Sales", "Chaitaanya"],
  ["Sthitaprajnya Samal", "Rollover Sales", "Chaitaanya"],
  ["Shubham Pinge", "Plum Personal", "Atul"],
  ["Vidya Varidh", "Plum Business", "Arun"],
  ["Madhu Kesarkar G", "Healthcare & Wellness", "Prayat"],
  ["Nakul Madhusudhan", "Healthcare & Wellness", "Prayat"],
  ["Oshin Sharma", "Product", "Ashish"],
  ["Prasun Jain", "Product", "Ashish"],
  ["Ganapathi Ramanathan", "Marketing", "Shreyas"],
  ["Ashmita Roy", "Marketing", "Shreyas"],
  ["Ruhani", "Marketing", "Shreyas"],
  ["Tavish Awasthy", "Marketing", "Shreyas"],
  ["Shriram Rajakumar", "Marketing", "Shreyas"],
  ["Trayi Ramakrishnan", "Marketing", "Shreyas"],
  ["K Krtin", "Marketing", "Shreyas"],
  ["Rhea Rodrigues", "Marketing", "Shreyas"],
  ["Akanksha Parijat", "Marketing", "Shreyas"],
  ["Asmi Jain", "Marketing", "Shreyas"],
  ["Lincy Kurian", "People Success", "Priya"],
  ["Aashikaa S", "People Success", "Priya"],
  ["Geetanjali Arun Kumar", "People Success", "Priya"],
  ["Ashirwad Ray", "Account Management", "Avik"],
].map(([name, team, lead, roam]) => ({ name, team, lead, roam: !!roam }));
// a look that stays the same for each person: from their photo where we have one, otherwise picked by their name
const TEAM_ZONE = { "IT": "PS + IT", "Founders' Office & Finance": "Founders' Office", "People Success": "PS + IT", "Insurance Partnerships": "Insurance Partnerships", "Engineering & Design": "Engineering, Product & Design", "Product": "Engineering, Product & Design", "Customer Success": "CS", "Account Management": "Account managers",
  "Fresh Sales": "Sales", "Rollover Sales": "Sales", "Plum Personal": "Plum Personal", "Plum Business": "Plum Business", "Healthcare & Wellness": "Health & Wellness", "Marketing": "Marketing" };
function teammateLook(t) {
  const seed = [...t.name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const look = crowdLook(mulberry(seed));
  if (typeof TEAM_LOOKS !== "undefined" && TEAM_LOOKS[t.name]) Object.assign(look, TEAM_LOOKS[t.name]);
  return look;
}
// a few people have their own patter; each chat with them picks a fresh couple of lines
const QUIPS = {};
const COFFEE_GUY = "Noirrit Chaki", JESTER = "Nakul Madhusudhan";
// Gana always has something for you to read: from #readings, #plum-book-club and #the-culture-club
const READER = "Ganapathi Ramanathan", READINGS = [
  // only what Gana himself has recommended on Slack (#the-culture-club and #readings), in his words where we can
  "Kitchen Confidential, by Anthony Bourdain. A 10/5 read. It takes you right into the head of a master craftsman.",
  "Climate Capitalism. It makes the business case for saving the world, not the activist one. Solid read.",
  "Masters of Doom. Non-fiction, about the two Johns who made Doom. Thank me later.",
  "The Will of the Many, then The Strength of the Few. Both fiction. Thank me later.",
  "Glorious Exploits, by Ferdia Lennon. Thank me later.",
  "Isles of the Emberdark, Brandon Sanderson's latest. Read a few of his others first to catch the references. Banger cover art too.",
  "There Will Come Soft Rains, by Ray Bradbury. A short story you can read on your lunch break.",
  "How Complex Systems Fail, at how.complexsystems.fail. A banger Sunday night read. Saurabh put it on my feed.",
  "Patrick Collison's 'Fast' list: people quickly doing ambitious things together.",
  "Farnam Street on entropy, at fs.blog/entropy. A great read.",
  "'Six Months of Managing' on morepablo.com. A banger if you've ever managed people.",
  "Felix Rieseberg's 'Hunger Beats Tenure'. Advice for junior engineers, and a reminder to myself.",
  "George Orwell's 'Politics and the English Language'. On writing clearly. Still holds up.",
  "Colossus's 'Inside Notion' and 'Inside Cursor'. Great reads on company culture.",
  "'The Decline of Deviance' on Experimental History. Why we need to be a bit weird in a conformist world.",
  "Harry Frankfurt's 'On Bullshit'. Short, and exactly what it says.",
];
// Nakul tells you a joke every single time
const JOKES = [
  "Why did the doctor carry a red pen? In case she needed to draw blood.",
  "I told my team I'd stop making health jokes. They said I was in denial. Medically, that's a river.",
  "What do you call a fish wearing a bowtie? Sofishticated. Fully covered under our dental plan, by the way. Kidding.",
  "Why don't skeletons skip their health checkup? They've got nobody to go with.",
  "I tried to catch some fog this morning. I mist.",
  "My doctor told me to watch my drinking. So now I drink in front of a mirror. It's just water. Hydration matters.",
  "Why did the scarecrow get promoted? He was outstanding in his field.",
  "I'm reading a book about anti-gravity. Impossible to put down.",
  "What did the stethoscope say to the doctor? Stop listening to everyone's problems but mine.",
  "Why was the calendar so popular? It had a lot of dates. Unlike our 7 AM checkup slots.",
  "Why did the cookie go to the doctor? It was feeling crummy.",
  "I asked the gym instructor if he could teach me to do the splits. He said, how flexible are you? I said, I can't make Tuesdays.",
  "What's the best thing about Switzerland? Not sure, but the flag is a big plus.",
  "Why did the employee bring a ladder to work? Heard the benefits were on another level.",
];
Object.assign(QUIPS, PERSONA);
// two lines of their own, picked fresh; now and then one is a tip about the ornaments instead
function quipsFor(m) {
  const Q = QUIPS[m.name]; if (!Q) return null;
  if (m.name === READER) {
    // the first chat: an offer, then a first pick; after that, a new pick every time
    if (m.book == null) { m.book = Math.floor(Math.random() * READINGS.length); return [Q.hi, "Btw, come talk to me whenever you need a book recommendation. I love reading.", "My first pick for you is " + READINGS[m.book]]; }
    m.book = (m.book + 1) % READINGS.length; return [Q.hi, READINGS[m.book]];
  }
  if (m.name === JESTER) { m.joke = ((m.joke ?? Math.floor(Math.random() * JOKES.length)) + 1) % JOKES.length; return [Q.hi, JOKES[m.joke]]; }
  // a few people have something they always say first: Lincy's room names, Aashikaa's sparkle tip
  if (Q.first && !m.toldFirst) { m.toldFirst = true; return [Q.hi, typeof Q.first === "function" ? Q.first() : Q.first]; }
  // Noirrit always has a coffee fact; everyone else, a line of theirs or a tip
  const tip = m.name !== COFFEE_GUY && Math.random() < .5, tips = GOSSIP;
  // half the tips point you at an Easter egg you haven't found yet
  if (tip && Math.random() < .5) { const h = eggHint(); if (h) return [Q.hi, h]; }
  return [Q.hi, tip ? tips[Math.floor(Math.random() * tips.length)] : Q.pool[Math.floor(Math.random() * Q.pool.length)]];
}
// a nudge towards one of the Easter eggs still to find
const EGG_HINTS = {
  screen: "Psst. Have you watched Plum TV yet? Look for the screen.",
  whiteboard: "Psst. Someone left notes all over a whiteboard. Go and have a read.",
  shelf: "Psst. Go and browse the bookshelf. It has more on it than books.",
  album: "Psst. There's a Humanise picture up on a wall. Go and take a closer look.",
  clock: "Psst. Go and check the time on the pantry clock. Trust me.",
  snack: "Psst. Read the snack boxes in the pantry. Every one has a story.",
  parcel: "Psst. There's a parcel at reception that isn't for us. Go and read the label.",
  nazar: "Psst. Someone in Plum Business has a nazar battu on their desk. Go and say hi to it.",
};
function eggHint() {
  const left = EGGS.filter(e => !FOUND.has(e.id)); if (!left.length) return null;
  const e = left[Math.floor(Math.random() * left.length)];
  if (EGG_HINTS[e.id]) return EGG_HINTS[e.id];
  if (!e.id.startsWith("board")) return null;
  const k = +e.id.slice(5), who = BITS[k % BITS.length].who;
  return `Psst. ${who}'s away for the holidays and left a note on the desk. Look for the sparkle.`;
}
function teammateLines(t, k) {
  if (QUIPS[t.name]) return [QUIPS[t.name].hi, QUIPS[t.name].pool[0]];
  const first = t.name.split(" ")[0], hi = `Hi! I'm ${first}, I'm in ${t.team}${t.lead === "Abhishek" ? ", working with Abhishek" : `. ${t.lead}'s my lead`}.`;
  return [hi, GOSSIP[k % GOSSIP.length]];
}
function addCrowd(x, y, seated, team, r, extra = {}) {
  const m = { name: "Plum team", team, seed: 7000 + CROWD.length * 53, x, y, seated, crowd: true, ...extra };
  m.look = crowdLook(r); m.he = !m.look.fem;
  m.lines = [pick(FIRST_LINES, r)];
  const near = LEADERS.find(l => l.zone === team);
  if (near && r() < .35) m.lines = [`Hi! I'm in ${team}. ${near.name.split(" ")[0]} leads us and sits just over there, go and say hello.`];
  // most people have a tip about who's easiest to get an ornament from
  else if (r() < .7) m.lines = [GOSSIP[CROWD.length % GOSSIP.length]];
  m.ask = []; m.cta = null;
  CROWD.push(m); return m;
}
const AT_DESK = new Set(["Ashmita Roy"]);
function buildCrowd() {
  const r = mulberry(2026);
  // the team first: at the free desks nearest their lead
  const away = [];
  // Nakul goes first so he always gets a desk in his own bay
  const usedChair = new Set();
  const first = t => t.name === "Ashirwad Ray" ? 3 : t.team === "IT" ? 2 : t.name === JESTER ? 1 : 0;
  TEAMMATES.map((t, k) => [t, k]).sort((a, b) => first(b[0]) - first(a[0])).forEach(([t, k]) => {
    if (t.roam || t.name === GREETER_NAME) return;
    if (t.name === COFFEE_GUY) return;
    // Geetanjali works from the People Success bay, with Priya
    if (t.name === "Geetanjali Arun Kumar") {
      const o = ROOMS.find(o => o.name === "People Success bay"), cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2;
      const ch = (o.chairs || []).slice().sort((a, b) => b[0] - a[0])[0];
      if (ch) { const [x, y, f] = ch, face = f === "x" ? (x < cx ? "E" : "W") : f === "y" ? (y < cy ? "S" : "N") : f;
        usedChair.add(o.name + o.chairs.indexOf(ch)); const m = addCrowd(x, y, true, t.team, r, { room: o, f: face, name: t.name, named: true }); m.look = teammateLook(t); m.he = !m.look.fem; m.lines = teammateLines(t, k); return; }
    }
    // Ashirwad sits at the east end of the south bench in the Account managers bay, by the windows
    if (t.name === "Ashirwad Ray") {
      const [ax, ay] = [700, 520], d = DESKS.filter(d => !d.taken && !d.crowd && d.zone && d.zone.name === "Account managers").sort((a, b) => Math.hypot(a.px - ax, a.py - ay) - Math.hypot(b.px - ax, b.py - ay))[0];
      if (d) { const m = d.crowd = addCrowd(d.px, d.py, true, t.team, r, { f: d.f, desk: d, name: t.name, named: true }); m.look = teammateLook(t); m.he = !m.look.fem; m.lines = teammateLines(t, k); }
      return;
    }
    // about one in six is away from their desk: in the pantry, in a meeting or walking about
    // (some people are always at their desks, so you can find them)
    if (k % 6 === 5 && !first(t)) { if (!AT_DESK.has(t.name)) { away.push([t, k]); return; } away.push(null); }   // a gap keeps everyone else where they were
    const L = NPCS.find(l => l.name.split(" ")[0] === t.lead), lx = L ? L.x : ME.x, ly = L ? L.y : ME.y;
    // a desk in their own team's area if there's one free, otherwise the nearest one to their lead
    const home = TEAM_ZONE[t.team], dist = d => (t.team === "IT" ? d.px * 10 : Math.hypot(d.px - lx, d.py - ly)) + (d.zone && d.zone.name === home ? 0 : 1e5);
    const d = DESKS.filter(d => !d.taken && !d.board && !d.crowd && !d.tight).sort((a, b) => dist(a) - dist(b))[0];
    // no desk free in their own bay: they're off somewhere else for now (walking about, in the pantry, in a meeting)
    if (ZONES.some(z => z.name === home) && (!d || !d.zone || d.zone.name !== home)) { away.push([t, k]); return; }
    if (!d) return;
    const m = d.crowd = addCrowd(d.px, d.py, true, t.team, r, { f: d.f, desk: d, name: t.name, named: true });
    m.look = teammateLook(t); m.he = !m.look.fem; m.lines = teammateLines(t, k);
  });
  // and people walking between places
  // they wander between the teams' areas, keeping clear of where you start and the fast-travel spots you land on
  const far = (x, y) => Math.hypot(x - ME.x, y - ME.y) > 60 && PLACES.every(p => Math.hypot(x - p[1], y - p[2]) > 40);
  const spots = ZONES.filter(z => z.labelAt).map(z => z.labelAt).filter(([x, y]) => canStand(x, y) && far(x, y));
  // whoever welcomes you: waiting a little way down the corridor from reception
  { const gt = TEAMMATES.find(t => t.name === GREETER_NAME);
    // where the reception steps down to the long passage
    let at = null; for (const [px, py] of [[479, 400], [483, 403], [470, 400], [460, 402]]) { const [x, y] = pw(px, py); if (canStand(x, y, 4)) { at = [x, y]; break; } }
    if (gt && at) { const m = addCrowd(at[0], at[1], false, gt.team, r, { walker: true, spots, wait: 1e9, name: gt.name, named: true, greeter: true, yaw: -Math.PI / 2 });
      m.look = teammateLook(gt); m.he = !m.look.fem; m.lines = teammateLines(gt, 3); } }
  // the ones without a desk: in turn, one walks about, one sits in a meeting, one has a coffee in the pantry
  const named = (t, k) => ({ name: t.name, named: true });
  const dress = (m, t, k) => { m.look = teammateLook(t); m.he = !m.look.fem; m.lines = teammateLines(t, k); return m; };
  const meetings = ROOMS.filter(o => o.kind === "meet" && o.chairs && o.chairs.length >= 2 && !o.seats.startsWith("18P"));
  const stools = FURNITURE.filter(f => f.kind === "stool" && [PANTRY, NPANTRY].some(([a, b, c, d]) => f.x0 > a - 2 && f.x1 < c + 2 && f.y0 > b - 2 && f.y1 < d + 2));
  // leave the stools right by the coffee machine free, so you can get to it
  { const cm = FURNITURE.find(f => f.kind === "counter" && f.col === MAROON);
    if (cm) for (let i = stools.length - 1; i >= 0; i--) { const f = stools[i]; if (Math.hypot((f.x0 + f.x1) / 2 - cm.x0 - 16.5, (f.y0 + f.y1) / 2 - cm.y1) < 34) stools.splice(i, 1); } }
  let room = 0, inRoom = 0, stool = 0;
  away.forEach((it, j) => {
    if (!it) return; const [t, k] = it;
    const way = j % 3;
    if (way === 1) {
      // two to a room, spread over the meeting rooms
      while (room < meetings.length) {
        const o = meetings[room], cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2, ch = o.chairs.find((c, i) => !usedChair.has(o.name + i));
        if (!ch || inRoom >= 2) { room++; inRoom = 0; continue; }
        usedChair.add(o.name + o.chairs.indexOf(ch)); inRoom++;
        const [x, y, f] = ch, face = f === "x" ? (x < cx ? "E" : "W") : f === "y" ? (y < cy ? "S" : "N") : f;
        return dress(addCrowd(x, y, true, t.team, r, { room: o, f: face, ...named(t) }), t, k);
      }
    }
    if (way === 2 && stool < stools.length) {
      const f = stools[stool++], x = (f.x0 + f.x1) / 2, y = (f.y0 + f.y1) / 2;
      const tbl = FURNITURE.filter(o => o.kind === "ovaltable" || o.kind === "hightable").sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - x, (a.y0 + a.y1) / 2 - y) - Math.hypot((b.x0 + b.x1) / 2 - x, (b.y0 + b.y1) / 2 - y))[0];
      const face = tbl && y < (tbl.y0 + tbl.y1) / 2 ? "S" : "N";
      return dress(addCrowd(x, y, true, t.team, r, { f: face, ...named(t) }), t, k);
    }
    const [x, y] = spots[Math.floor(r() * spots.length)];
    dress(addCrowd(x, y, false, t.team, r, { walker: true, spots, wait: r() * 4, ...named(t) }), t, k);
  });
  // whoever's always at the coffee machine
  { const t = TEAMMATES.find(t => t.name === COFFEE_GUY), cnt = FURNITURE.find(f => f.kind === "counter" && f.col === MAROON);
    if (t && cnt) {
      const mx = cnt.x0 + 16.5, my = cnt.y1;
      let at = null; for (const [dx, dy] of [[24, 12], [-22, 12], [28, 18], [-26, 18], [0, 26]]) if (canStand(mx + dx, my + dy)) { at = [mx + dx, my + dy]; break; }
      if (at) { const m = addCrowd(at[0], at[1], false, t.team, r, { name: t.name, named: true, yaw: Math.atan2(mx - at[0], my - 4 - at[1]) }); dress(m, t, 0); }
    } }
  const roamers = TEAMMATES.filter(t => t.roam);
  // only the team: no strangers
  for (let k = 0; k < roamers.length; k++) {
    const [x, y] = spots[Math.floor(r() * spots.length)], t = roamers[k];
    const m = addCrowd(x, y, false, t ? t.team : "Plum", r, { walker: true, spots, wait: r() * 4, ...(t ? { name: t.name, named: true } : {}) });
    if (t) { m.look = teammateLook(t); m.he = !m.look.fem; m.lines = teammateLines(t, k * 5); }
    else m.lines = [r() < .7 ? GOSSIP[(k * 5) % GOSSIP.length] : pick(FIRST_LINES, r)];
  }
}
// a walker picks somewhere to go, walks there, waits a moment and goes again
// would this step bring a walker too close to you, or to someone standing, than they are already?
const SPACE_YOU = 18, SPACE_THEM = 11;
function crowding(m, x, y) {
  const dMe = Math.hypot(x - ME.x, y - ME.y);
  if (dMe < SPACE_YOU && dMe < Math.hypot(m.x - ME.x, m.y - ME.y)) return true;
  for (const o of CROWD) { if (o === m || o.seated) continue; const d = Math.hypot(x - o.x, y - o.y); if (d < SPACE_THEM && d < Math.hypot(m.x - o.x, m.y - o.y)) return true; }
  for (const o of NPCS) { if (o.seated) continue; const d = Math.hypot(x - o.x, y - o.y); if (d < SPACE_THEM && d < Math.hypot(m.x - o.x, m.y - o.y)) return true; }
  return false;
}
function moveWalkers(dt) {
  for (const m of CROWD) {
    if (!m.walker) continue;
    if (m.talking) { m.moving = false; continue; }
    // you're right on top of them: they take a step back
    { const ax = m.x - ME.x, ay = m.y - ME.y, ad = Math.hypot(ax, ay);
      if (ad < 13 && ad > .01 && !m.greeter) { const bx = m.x + ax / ad * 14 * dt, by = m.y + ay / ad * 14 * dt; if (canStand(bx, by)) { m.x = bx; m.y = by; m.heading = Math.atan2(-ax, -ay); m.moving = false; continue; } } }
    if (m.path && m.path.length) {
      const [tx, ty] = m.path[0], dx = tx - m.x, dy = ty - m.y, dd = Math.hypot(dx, dy), s = 22 * dt;
      if (dd > .01) m.heading = Math.atan2(dx, dy);
      if (dd <= s) { m.x = tx; m.y = ty; m.path.shift(); if (!m.path.length) { m.path = null; m.wait = 2 + Math.random() * 5; if (m.onArrive) { const f = m.onArrive; m.onArrive = null; f(); } } }
      else {
        // personal space: don't walk into you or into anyone standing; step round them, or wait and go another way
        const ux = dx / dd, uy = dy / dd;
        let step = [m.x + ux * s, m.y + uy * s];
        if (crowding(m, ...step)) {
          step = null;
          for (const side of [1, -1]) { const sx = m.x + (ux * .5 - uy * side) * s, sy = m.y + (uy * .5 + ux * side) * s; if (canStand(sx, sy) && !crowding(m, sx, sy)) { step = [sx, sy]; break; } }
        }
        if (step) { m.x = step[0]; m.y = step[1]; m.moving = true; m.blocked = 0; }
        else { m.moving = false; m.blocked = (m.blocked || 0) + dt; if (m.blocked > 1.5) { m.blocked = 0; m.path = null; m.onArrive = null; m.wait = .3; } }
      }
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
// every frame: walk, turn to you when talking, glance up as you pass, and the name tags
const _cam = new T3.Vector3();
const turnToward = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function updatePeople(now, dt) {
  camera.getWorldPosition(_cam);
  const t = now / 1000, k = Math.min(1, dt * 6), typing = talkTyping();
  for (const p of PEOPLE3) {
    const m = p.m, x = m.x, y = m.y, P = p.parts;
    const dx = _cam.x - x, dy = _cam.z - y, dist = Math.hypot(dx, dy), toYou = Math.atan2(dx, dy);
    const talking = dlg.open && dlg.m === m;
    // which way the body faces: where they're walking, at you if they're standing and talking, or their usual way
    let want = p.baseYaw;
    if (m.moving && m.heading != null) want = m.heading;
    else if (!m.seated && talking) want = toYou;
    else if (m.walker && m.heading != null) want = m.heading;
    p.yaw = turnToward(p.yaw, want, k);
    let z = 0;
    if (m.moving) { p.phase += dt * 9; z = Math.abs(Math.sin(p.phase)) * .5; }
    p.root.position.set(x, z, y); p.root.rotation.y = p.yaw;
    // arms and legs swing when walking; hands talk when talking
    const sw = m.moving ? Math.sin(p.phase) * .6 : 0, gest = talking && typing;
    if (P.legL) { P.legL.rotation.x = sw; P.legR.rotation.x = -sw; }
    if (P.armL) {
      if (m.seated) { const ty = Math.sin(t * 14 + p.bob) * .04; P.armL.rotation.x = gest ? 0 : ty; P.armR.rotation.x = gest ? -.35 + Math.sin(t * 5) * .18 : -ty; }
      else { P.armL.rotation.x = -sw * .8; P.armR.rotation.x = gest ? -.9 + Math.sin(t * 4) * .3 : sw * .8; P.armR.rotation.z = gest ? .25 : 0; }
    }
    // heads turn toward you when you're talking to them, or when you come close
    if (P.head) {
      let hw = 0;
      if (talking || (dist < 45 && !m.moving)) hw = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(toYou - p.yaw), Math.cos(toYou - p.yaw))));
      p.head += (hw - p.head) * Math.min(1, dt * 4);
      P.head.rotation.y = p.head;
      P.head.rotation.x = gest ? Math.sin(t * 7) * .05 : 0;
    }
    if (m.tag) {
      m.tag.position.set(x, (m.seated ? 35 : 41) + z, y);
      m.tag.material.opacity = clamp01((200 - dist) / 60) * clamp01((dist - 16) / 10);
      m.tag.visible = dist > 16 && dist < 200 && !talking;
    }
  }
}
