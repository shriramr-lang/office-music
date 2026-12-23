/* ---------- Portraits: a detailed, front-on crayon face for the dialogue box ---------- */
// The people in the office are tiny; in the dialogue box there is room for a proper likeness.
// Everything is drawn on a 100 x 100 grid, face centred at (50, 44).
const P_INK = "#3a2a22";
function pShade(col, k) { return shade(col, k); }
function portraitSpec(m) {
  const look = lookFor(m), s = look.hairStyle;
  const hair = s === "bald" ? "bald" : s === "curly" || s === "curlyLong" ? "curly" : s === "straight" || s === "wavy" || s === "sidePony" ? "long" : s === "pony" ? "pony" : "short";
  return {
    skin: look.skin, hairCol: look.hair, hair, long: s === "curlyLong",
    beard: look.beard === "scruff" ? "short" : look.beard, beardCol: look.beardCol || look.hair,
    glasses: look.glasses, top: look.top, wear: "tee", smile: "teeth", face: 1, bg: "#fbe6a6",
    ...(m.portrait || {}),
  };
}
function drawPortraitFace(c, m) {
  const P = portraitSpec(m), r = rng(m.seed + 91), w = P.face;
  const X = x => 50 + (x - 50) * w;
  const ink = (lw = 1.1) => { c.strokeStyle = P_INK; c.lineWidth = lw; c.lineJoin = c.lineCap = "round"; c.stroke(); };
  const fill = col => { c.fillStyle = col; c.fill(); };
  const E = (x, y, rx, ry, col, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); fill(col); };
  const headPath = () => {
    c.beginPath(); c.moveTo(50, 18.5);
    c.bezierCurveTo(X(64), 18.5, X(70.5), 29, X(70), 43);
    c.bezierCurveTo(X(69.5), 56, X(62), 67.5, 50, 69.5);
    c.bezierCurveTo(X(38), 67.5, X(30.5), 56, X(30), 43);
    c.bezierCurveTo(X(29.5), 29, X(36), 18.5, 50, 18.5); c.closePath();
  };
  // crayon grain: short strokes in a slightly darker shade, kept inside the current clip
  const grain = (col, n, x0, y0, x1, y1, len = 2.2, lw = .7, a = .35) => {
    c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round";
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), t = -.9 + r() * .5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * len, y - Math.sin(t) * len); c.stroke(); }
    c.globalAlpha = 1;
  };

  // background
  c.fillStyle = P.bg; c.fillRect(0, 0, 100, 100);
  if (P.bgDots) { c.globalAlpha = .25; for (let i = 0; i < 14; i++) E(8 + (i * 37) % 90, 6 + (i * 23) % 90, 2.4, 2.4, P.bgDots); c.globalAlpha = 1; }

  // hair behind the head
  if (P.hair === "curly") {
    const bottom = P.long ? 82 : 70;
    for (let i = 0; i < 46; i++) {
      const a = Math.PI * (.95 + r() * 1.1) + (i % 2 ? 0 : Math.PI * .02), rad = 4.5 + r() * 3.5;
      const t = i / 46, x = 50 + Math.cos(Math.PI * (1 + t)) * X(26) - 50 * 0 + (Math.cos(Math.PI * (1 + t)) * 0), y = 40 + Math.sin(Math.PI * (1 + t)) * 24;
      E(x + (r() - .5) * 4, y + (r() - .5) * 4, rad, rad, P.hairCol);
    }
    for (let y = 40; y < bottom; y += 5) for (const sx of [-1, 1]) E(50 + sx * (X(27) - 50 + (r() - .5) * 3) * 1 + 0, y + r() * 3, 5 + r() * 2.5, 5 + r() * 2.5, P.hairCol);
  } else if (P.hair === "long") {
    c.beginPath(); c.moveTo(X(27), 40); c.bezierCurveTo(X(26), 20, X(38), 12, 50, 12); c.bezierCurveTo(X(62), 12, X(74), 20, X(73), 40); c.lineTo(X(75), 84); c.lineTo(X(25), 84); c.closePath(); fill(P.hairCol);
  }

  // neck and clothes
  c.beginPath(); c.moveTo(42.5, 58); c.lineTo(42, 80); c.lineTo(58, 80); c.lineTo(57.5, 58); c.closePath(); fill(pShade(P.skin, .86));
  E(50, 66, 8, 3, pShade(P.skin, .78));
  c.beginPath(); c.moveTo(2, 101); c.bezierCurveTo(4, 86, 18, 79, 39, 76); c.lineTo(61, 76); c.bezierCurveTo(82, 79, 96, 86, 98, 101); c.closePath(); fill(P.top); ink(1.2);
  if (P.pattern) { c.save(); c.clip(); for (let i = 0; i < 40; i++) { const x = 4 + r() * 92, y = 78 + r() * 22; E(x, y, 1.1, 1.1, P.pattern); if (i % 3 === 0) E(x + 1.6, y + .8, .7, .7, "#e9e2d4"); } c.restore(); }
  const neckU = (depth) => { c.beginPath(); c.moveTo(40.5, 76); c.bezierCurveTo(43, depth, 57, depth, 59.5, 76); c.closePath(); fill(pShade(P.skin, .9)); ink(1); };
  if (P.wear === "tee") neckU(83);
  else if (P.wear === "shirt" || P.wear === "polo") {
    const deep = P.wear === "polo" ? 84 : 86;
    c.beginPath(); c.moveTo(43, 76); c.lineTo(50, deep); c.lineTo(57, 76); c.closePath(); fill(pShade(P.skin, .9)); ink(1);
    const col = pShade(P.top, 1.04);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * 7.5, 73.5); c.lineTo(50 + s * .8, deep + 1); c.lineTo(50 + s * (P.wear === "polo" ? 10 : 13), deep - 2); c.lineTo(50 + s * 11, 76); c.closePath(); fill(col); ink(1); }
    strokeLine(c, [[50, deep + 1], [50, 101]], .8, pShade(P.top, .8));
    for (let y = deep + 5; y < 100; y += 7) { E(50, y, .9, .9, "#ffffff"); c.beginPath(); c.arc(50, y, .9, 0, 7); ink(.4); if (P.wear === "polo" && y > deep + 8) break; }
  } else if (P.wear === "blazer") {
    c.beginPath(); c.moveTo(39, 76); c.lineTo(61, 76); c.lineTo(57, 101); c.lineTo(43, 101); c.closePath(); fill(P.inner || "#f4f4f2");
    if (P.tie || P.collar) {
      c.beginPath(); c.moveTo(43.5, 76); c.lineTo(50, 81); c.lineTo(56.5, 76); c.closePath(); fill(pShade(P.skin, .9));
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * 7, 74); c.lineTo(50 + s * .6, 81.5); c.lineTo(50 + s * 8.5, 80); c.closePath(); fill("#ffffff"); ink(.8); }
      if (P.tie) c.beginPath(), c.moveTo(48.2, 81.5), c.lineTo(51.8, 81.5), c.lineTo(51, 84), c.lineTo(53, 99), c.lineTo(50, 101), c.lineTo(47, 99), c.lineTo(49, 84), c.closePath(), fill(P.tie), ink(.8);
    } else neckU(82);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * 11, 75.5); c.lineTo(50 + s * 6, 101); c.lineTo(50 + s * 9, 88); c.lineTo(50 + s * 17, 82); c.closePath(); fill(pShade(P.top, 1.15)); ink(1); }
  }

  // ears
  for (const s of [-1, 1]) { E(50 + s * (X(70) - 50 + .5), 46, 3.6, 6, P.skin); c.beginPath(); c.ellipse(50 + s * (X(70) - 50 + .5), 46, 3.6, 6, 0, 0, 7); ink(1); c.beginPath(); c.arc(50 + s * (X(70) - 50 + .9), 46, 2, s > 0 ? -1.4 : 1.7, s > 0 ? 1.4 : 4.5); ink(.6); }
  if (P.earrings) for (const s of [-1, 1]) { const ex = 50 + s * (X(70) - 50 + .5); strokeLine(c, [[ex, 51], [ex, 54]], .5, "#c9a227"); c.beginPath(); c.moveTo(ex, 54); c.quadraticCurveTo(ex + 2.2, 58, ex, 62); c.quadraticCurveTo(ex - 2.2, 58, ex, 54); fill(P.earrings); ink(.5); }

  // the head, with a little shading down one side and under the brow
  headPath(); fill(P.skin);
  c.save(); headPath(); c.clip();
  c.globalAlpha = .18; c.beginPath(); c.ellipse(X(70), 48, 8, 26, 0, 0, 7); fill(pShade(P.skin, .7)); c.globalAlpha = 1;
  grain(pShade(P.skin, .88), 50, X(31), 20, X(69), 68, 2, .6, .25);
  c.restore();

  // hair on top
  if (P.hair === "bald") {
    c.save(); headPath(); c.clip();
    c.globalAlpha = .5; E(43, 26, 7, 3.6, "#ffffff", -.35); c.globalAlpha = .18; E(X(31), 36, 3, 9, pShade(P.skin, .6)); E(X(69), 36, 3, 9, pShade(P.skin, .6)); c.globalAlpha = 1;
    c.restore();
  } else if (P.hair === "short" || P.hair === "pony" || P.hair === "long") {
    // each cut is a silhouette over the skull (volume by angle), a hairline, and strands that go its way
    const cut = P.cut || "neat", part = P.part === undefined ? -1 : P.part, line0 = P.hairline || 30, rec = P.recede || 0;
    const lean = P.lean || (part ? -part : 1);                       // which way the hair is pushed
    const vol = (P.vol != null ? P.vol : { neat: 3.5, swept: 5.5, quiff: 5, crop: 2.6, fade: 4.5, messy: 5.5, fringe: 4.5 }[cut] || 4) - (P.flat || 0) * .8;
    const Rx = 20 * w, Ry = 25.5, side = cut === "fade" ? .2 : cut === "crop" ? .7 : 1.3;
    const outline = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48, a = Math.PI * (1 + u), top = Math.sin(u * Math.PI);
      let v = side + (vol - side) * Math.pow(top, cut === "fade" ? 2.4 : 1.2);
      if (cut === "swept") v += 2.2 * (lean > 0 ? u : 1 - u) * top;
      if (cut === "quiff") v += (P.lift || 4) * Math.exp(-Math.pow(u - (.5 - lean * .08), 2) / .02);
      if (cut === "messy" || cut === "fringe") v += (r() - .5) * 1.6 * top;
      let x = 50 + Math.cos(a) * (Rx + v), y = 44 + Math.sin(a) * (Ry + v);
      if (cut === "crop") y = Math.max(y, 44 - Ry - vol + .5);              // a flat top
      outline.push([x, y]);
    }
    const hairY = x => { // the hairline, right temple to left
      const u = (x - 50) / (18 * w), au = Math.min(1, Math.abs(u));
      let y = line0 + (38 - line0) * Math.pow(au, 4) - rec * Math.exp(-Math.pow(au - .62, 2) / .03);
      if (cut === "swept") y += 3.5 * Math.max(0, lean * u + .2) * (1 - au * .4);
      if (cut === "fringe") y = (P.fringe || 34) + lean * u * 2 + (38 - (P.fringe || 34)) * Math.pow(au, 6);
      return y;
    };
    const topY = Math.min(...outline.map(p => p[1]));
    const path = () => {
      c.beginPath(); c.moveTo(X(29.6), 46);
      outline.forEach(([x, y]) => c.lineTo(x, y));
      c.lineTo(X(70.4), 46); c.lineTo(X(68.5), 46); c.lineTo(X(68), 38);
      const n = 18;
      for (let i = 1; i < n; i++) {
        const x = X(68) - (X(68) - X(32)) * i / n; let y = Math.max(hairY(x), topY + 6);
        if (cut === "fringe" && i % 2) y += 2.2;                           // the tips of the fringe
        if (cut === "messy" && i % 3 === 1) y += 1.4;
        c.lineTo(x + (cut === "fringe" && i % 2 ? lean * 1.2 : 0), y);
      }
      c.lineTo(X(32), 38); c.lineTo(X(31.5), 46); c.closePath();
    };
    path(); if (P.thin) { c.globalAlpha = 1 - P.thin; fill(P.hairCol); c.globalAlpha = 1; } else fill(P.hairCol);
    // tufts sticking up for messy hair and quiffs
    if (cut === "messy" || cut === "quiff" || P.spiky) {
      for (let i = 0; i < (P.spiky ? 13 : 9); i++) {
        const k = 8 + Math.floor(r() * 32), [x, y] = outline[k], h = (P.spiky ? 3.5 : 2.4) + r() * 2;
        c.beginPath(); c.moveTo(x - 2.2, y + 2.5); c.lineTo(x + lean * (1 + r() * 1.5), y - h); c.lineTo(x + 2.2, y + 2.5); c.closePath(); fill(P.hairCol);
      }
    }
    path(); ink(1);
    c.save(); path(); c.clip();
    // short sides: the skin shows through a little
    if (cut === "fade") { c.globalAlpha = .38; c.fillStyle = P.skin; c.fillRect(0, 30, X(35), 20); c.fillRect(X(65), 30, 40, 20); c.globalAlpha = 1; }
    // strands
    const sc = pShade(P.hairCol, 1.7); c.strokeStyle = sc; c.lineWidth = .45; c.globalAlpha = .2;
    for (let i = 0; i < 22; i++) {
      const x = X(32) + r() * (X(68) - X(32)), y0 = hairY(x) - 1, y1 = topY + 2;
      c.beginPath();
      if (cut === "swept" || cut === "neat") { c.moveTo(50 + part * 6, y1 + 3 + r() * 4); c.quadraticCurveTo(x, y1 + 2 + r() * 3, x + lean * 4, y0 - r() * 4); }
      else if (cut === "quiff") { c.moveTo(x, y0); c.quadraticCurveTo(x + lean * 2, (y0 + y1) / 2, x + lean * 5, y1 - 1); }
      else if (cut === "fringe") { c.moveTo(x - lean * 4, y1 + 1); c.quadraticCurveTo(x - lean * 1, (y0 + y1) / 2, x + lean * 1.5, y0 + 1.5); }
      else if (cut === "crop") { const y = y1 + 1 + r() * (y0 - y1); c.moveTo(x, y); c.lineTo(x + .5, y - 1.4); }
      else { c.moveTo(x, y0); c.quadraticCurveTo(x + (r() - .5) * 6, (y0 + y1) / 2, x + (r() - .5) * 8, y1); }
      c.stroke();
    }
    // a parting
    if ((cut === "neat" || cut === "swept") && part) { c.globalAlpha = .55; strokeLine(c, [[50 + part * 7.5, hairY(50 + part * 7.5) - .5], [50 + part * 6, topY + 4]], .6, pShade(P.skin, .9)); }
    if (P.grey) { c.strokeStyle = P.grey; c.globalAlpha = .8; c.lineWidth = .7; for (let i = 0; i < 26; i++) { const x = X(30) + r() * (X(70) - X(30)), y = topY + r() * 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x + lean * 2.4, y - 1.2); c.stroke(); } }
    c.restore(); c.globalAlpha = 1;
    // a short sideburn in front of each ear
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * (X(70) - 50 - .3), 38); c.lineTo(50 + s * (X(70) - 50 - 2.6), 38); c.lineTo(50 + s * (X(70) - 50 - 2.2), 49); c.lineTo(50 + s * (X(70) - 50 - .3), 50); c.closePath(); if (cut === "fade") c.globalAlpha = .6; fill(P.hairCol); c.globalAlpha = 1; }
    if (P.hair === "pony") E(50, 12, 6, 4.5, P.hairCol);
  } else if (P.hair === "curly") {
    c.beginPath(); c.moveTo(X(29), 46); c.bezierCurveTo(X(26), 22, X(38), 12, 50, 12); c.bezierCurveTo(X(62), 12, X(74), 22, X(71), 46);
    c.lineTo(X(68), 46); c.quadraticCurveTo(X(66), 28, 50, 29); c.quadraticCurveTo(X(34), 28, X(32), 46); c.closePath(); fill(P.hairCol);
    for (let i = 0; i < 20; i++) { const t = i / 19, x = X(29) + t * (X(71) - X(29)), y = 22 - Math.sin(t * Math.PI) * 9 + (r() - .5) * 3; E(x, y, 5 + r() * 2.4, 5 + r() * 2.4, P.hairCol); }
    for (let i = 0; i < 9; i++) { const t = i / 8, x = X(33) + t * (X(67) - X(33)), y = 28 - Math.sin(t * Math.PI) * 3 + r() * 2; E(x, y, 3.6 + r() * 1.5, 3.4 + r(), P.hairCol); }
    for (const s of [-1, 1]) for (let y = 30; y < 50; y += 5) E(50 + s * (X(71) - 50 + 1), y, 3.6 + r() * 1.5, 3.4, P.hairCol);
  }

  // beard: a shape round the jaw that leaves the mouth clear, then grain and grey
  if (P.beard) {
    // the beard hugs the jaw: its outer edge is the jawline pushed out a little, rounded at the chin
    const ext = P.beard === "full" ? 2.6 : P.beard === "short" ? 1.2 : 0, o = ext * .35;
    const beardPath = () => {
      c.beginPath();
      if (P.beard === "goatee") { c.moveTo(42, 60); c.quadraticCurveTo(41.5, 70.5, 50, 71); c.quadraticCurveTo(58.5, 70.5, 58, 60); c.lineTo(56, 61); c.quadraticCurveTo(55, 66.5, 50, 66.6); c.quadraticCurveTo(45, 66.5, 44, 61); c.closePath(); return; }
      c.moveTo(X(30) - o, 42);
      c.bezierCurveTo(X(30.4) - o, 56 + ext * .3, X(37.5) - o, 67.5 + ext, 50, 69.5 + ext);
      c.bezierCurveTo(X(62.5) + o, 67.5 + ext, X(69.6) + o, 56 + ext * .3, X(70) + o, 42);
      c.lineTo(X(67), 42);
      c.bezierCurveTo(X(66.5), 50, X(62), 54, 57, 56.8);
      c.lineTo(43, 56.8);
      c.bezierCurveTo(X(38), 54, X(33.5), 50, X(33), 42); c.closePath();
    };
    c.save();
    if (P.beard === "stubble") { headPath(); c.clip(); c.globalAlpha = .3; beardPath(); fill(P.beardCol); c.globalAlpha = 1; beardPath(); c.clip(); grain(P.beardCol, 90, 28, 42, 72, 72, .8, .35, .3); }
    else {
      beardPath(); fill(P.beardCol);
      // a soft lighter sheen down the cheek, a few strands, and grey where there is grey
      beardPath(); c.clip();
      c.strokeStyle = pShade(P.beardCol, 2.2); c.lineWidth = .4; c.globalAlpha = .18;
      for (let i = 0; i < 18; i++) { const x = X(33) + r() * (X(67) - X(33)), y = 58 + r() * 12; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (x < 50 ? 1 : -1) * .8, y + 1.8, x + (50 - x) * .08, y + 3); c.stroke(); }
      c.globalAlpha = 1;
      if (P.beardGrey) grain(P.beardGrey, 90, 30, 54, 70, 74, 1.2, .5, .55);
    }
    c.restore();
    // moustache
    if (P.beard !== "stubble") {
      c.beginPath(); c.moveTo(41.5, 60); c.bezierCurveTo(43, 55.5, 47, 55.8, 50, 56.8); c.bezierCurveTo(53, 55.8, 57, 55.5, 58.5, 60); c.bezierCurveTo(55, 58.2, 52, 58.4, 50, 58.8); c.bezierCurveTo(48, 58.4, 45, 58.2, 41.5, 60); c.closePath(); fill(P.beardCol);
      if (P.beardGrey) { c.save(); c.clip(); grain(P.beardGrey, 30, 41, 55, 59, 60, 1.2, .6, .7); c.restore(); }
    }
  }

  // eyebrows
  const browCol = P.browCol || (P.hair === "bald" ? (P.beardCol === P.beardGrey ? "#2a2522" : P.beardCol) || "#2a2522" : P.hairCol);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * 3.8, 38.6); c.quadraticCurveTo(50 + s * 8, 35.6, 50 + s * 13, 37.8); c.strokeStyle = browCol; c.lineWidth = P.brows === "thin" ? 1.3 : 2.1; c.lineCap = "round"; c.stroke(); }
  // eyes, a little narrowed by the smile
  const smiley = P.smile === "teeth";
  for (const s of [-1, 1]) {
    const ex = 50 + s * 8.2 * Math.min(1.05, w), ey = 44;
    c.beginPath(); c.moveTo(ex - 4, ey); c.quadraticCurveTo(ex, ey - 3.2, ex + 4, ey); c.quadraticCurveTo(ex, ey + (smiley ? 1.6 : 2.4), ex - 4, ey); c.closePath(); fill("#fbf7f0");
    c.save(); c.clip(); E(ex + s * -.2, ey - .2, 2.2, 2.2, P.eye || "#4a2c1a"); E(ex, ey - .2, 1.1, 1.1, "#140d0a"); E(ex + .7, ey - .9, .5, .5, "#ffffff"); c.restore();
    c.beginPath(); c.moveTo(ex - 4.2, ey + .2); c.quadraticCurveTo(ex, ey - 3.4, ex + 4.2, ey + .2); ink(1.1);
    if (smiley) { c.beginPath(); c.moveTo(ex - 2.8, ey + 2.6); c.quadraticCurveTo(ex, ey + 3.4, ex + 2.8, ey + 2.6); ink(.45); }
  }
  // nose
  c.globalAlpha = .22; c.beginPath(); c.moveTo(51.5, 44); c.quadraticCurveTo(54.5, 50, 53.5, 54); c.lineTo(51, 54); c.closePath(); fill(pShade(P.skin, .6)); c.globalAlpha = 1;
  c.beginPath(); c.moveTo(48.4, 45); c.quadraticCurveTo(47.4, 50.5, 46.4, 53); c.quadraticCurveTo(48, 55.2, 50, 54.6); c.quadraticCurveTo(52, 55.2, 53.6, 53); ink(.9);
  // cheeks
  if (!P.beard || P.beard === "stubble" || P.beard === "goatee") { c.globalAlpha = .22; E(X(37), 52, 4, 2.4, "#e0706a"); E(X(63), 52, 4, 2.4, "#e0706a"); c.globalAlpha = 1; }
  // mouth
  if (smiley) {
    c.beginPath(); c.moveTo(42.5, 60); c.bezierCurveTo(45, 66.5, 55, 66.5, 57.5, 60); c.quadraticCurveTo(50, 61.4, 42.5, 60); c.closePath(); fill("#7a2a26"); ink(1);
    c.save(); c.beginPath(); c.moveTo(42.5, 60); c.bezierCurveTo(45, 66.5, 55, 66.5, 57.5, 60); c.quadraticCurveTo(50, 61.4, 42.5, 60); c.clip();
    c.beginPath(); c.moveTo(42, 59.6); c.quadraticCurveTo(50, 61.2, 58, 59.6); c.lineTo(57, 62.6); c.quadraticCurveTo(50, 63.8, 43, 62.6); c.closePath(); fill("#ffffff");
    c.globalAlpha = .35; for (let x = 44.5; x < 56; x += 2.3) strokeLine(c, [[x, 60.6], [x, 62.8]], .3, "#8a8a8a"); c.globalAlpha = 1; c.restore();
  } else {
    c.beginPath(); c.moveTo(44, 60.4); c.quadraticCurveTo(50, P.smile === "soft" ? 63 : 61.6, 56, 60.4); ink(1.1);
    c.globalAlpha = .3; E(50, 62.8, 3.6, 1.2, "#b85a50"); c.globalAlpha = 1;
  }
  // glasses
  if (P.glasses) {
    const g = P.glasses, thin = g.rim === "thin", lw = thin ? .55 : 1.7;
    c.strokeStyle = g.col; c.lineWidth = lw; c.lineJoin = "round";
    for (const s of [-1, 1]) {
      const ex = 50 + s * 8.2 * Math.min(1.05, w), ey = 44.4;
      c.beginPath(); if (g.shape === "round") c.ellipse(ex, ey, 5.8, 5, 0, 0, 7); else c.roundRect(ex - 6.4, ey - 4.6, 12.8, 9, thin ? 3.5 : 2.2); c.stroke();
      if (thin) { c.globalAlpha = .12; c.fillStyle = "#cfe3f2"; c.fill(); c.globalAlpha = 1; }
      strokeLine(c, [[ex + s * 6.4, ey - 2.6], [50 + s * (X(70) - 50 + .5), 43.5]], lw, g.col);
    }
    strokeLine(c, [[48, 43.6], [52, 43.6]], lw, g.col);
  }
  // bigger over big curly hair, so the curls sit under the brim
  if (m.look.hat === "santa") {
    // a santa hat drawn for the portrait: the red cap over the crown, flopping to one side,
    // a white band where the hairline is, and a bobble at the tip
    const big = /curly/i.test(m.look.hairStyle || ""), sp = big ? 1.18 : 1.04, L = X(50 - 22 * sp), R2 = X(50 + 22 * sp), by = big ? 25.5 : 27;
    c.beginPath(); c.moveTo(L + 2, by);
    c.bezierCurveTo(L + 1, 12, 46, 4, 60, 6);
    c.bezierCurveTo(72, 8, 82, 16, 84, 30);
    c.bezierCurveTo(80, 22, 72, 16, 66, 17);
    c.bezierCurveTo(70, 20, R2 - 1, 22, R2 - 2, by); c.closePath();
    fill("#d63a3a"); ink(1.1);
    c.save(); c.clip(); c.globalAlpha = .18; c.fillStyle = "#7a1f22"; c.beginPath(); c.ellipse(64, 14, 10, 4, .5, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1;
    c.beginPath(); c.roundRect(L - 1.5, by - 3.5, R2 - L + 3, 8, 4); fill("#fbf8f2"); ink(1.1);
    E(84.5, 31, 4.6, 4.6, "#fbf8f2"); c.beginPath(); c.ellipse(84.5, 31, 4.6, 4.6, 0, 0, 7); ink(1.1);
  } else if (m.look.hat === "beanie") {
    // a knitted beanie pulled down over the crown: a dome, a ribbed cuff and a bobble, in the same colour as in the office
    const big = /curly/i.test(m.look.hairStyle || ""), sp = big ? 1.2 : 1.06, L = X(50 - 22 * sp), R2 = X(50 + 22 * sp), by = big ? 27 : 28.5, col = m.look.beanie || "#5b6ee1";
    c.beginPath(); c.moveTo(L, by); c.bezierCurveTo(L, 6, R2, 6, R2, by); c.closePath(); fill(col); ink(1.1);
    c.save(); c.clip(); c.globalAlpha = .16; for (let x = L + 4; x < R2; x += 4.5) strokeLine(c, [[x, by], [50 + (x - 50) * .55, 9]], .8, "#000000"); c.restore(); c.globalAlpha = 1;
    c.beginPath(); c.roundRect(L - 1.5, by - 4, R2 - L + 3, 8.5, 3); fill(pShade(col, .86)); ink(1.1);
    c.globalAlpha = .25; for (let x = L + 1.5; x < R2 - 1; x += 2.6) strokeLine(c, [[x, by - 3], [x, by + 3.5]], .6, "#000000"); c.globalAlpha = 1;
    E(50, 6.5, 4.8, 4.4, "#fbf8f2"); c.beginPath(); c.ellipse(50, 6.5, 4.8, 4.4, 0, 0, 7); ink(1.1);
  } else if (m.look.hat) { const big = /curly/i.test(m.look.hairStyle || ""), k = big ? 3.2 : 2.6; c.save(); c.translate(50, big ? 31 + 5 * k : 44); c.scale(k, k); c.translate(-17, -15); festiveHat(c, m.look.hat, { hx: 17, hy: 15, r: 9, d: 1, front: true }); c.restore(); }
}
