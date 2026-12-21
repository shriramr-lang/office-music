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
    const line0 = P.hairline || 30, part = P.part === undefined ? -1 : P.part;   // part: -1 left, 1 right, 0 none
    c.beginPath(); c.moveTo(X(29.6), 46);
    const topY = (P.hair === "short" ? 11.5 : 13.5) + (P.flat || 0), rec = P.recede || 0, cy = Math.max(line0 - rec, topY + 7);
    c.bezierCurveTo(X(27), 24, X(38), topY - .5, 51, topY);
    c.bezierCurveTo(X(65), topY + .5, X(74), 24, X(70.4), 46);
    c.lineTo(X(68.5), 46); c.lineTo(X(68), 38);
    c.quadraticCurveTo(X(67.5), line0 + 2, X(62), cy);
    c.quadraticCurveTo(X(56), line0 - rec * .6, 50, line0);
    c.quadraticCurveTo(X(44), line0 - rec * .6, X(38), cy);
    c.quadraticCurveTo(X(32.5), line0 + 2, X(32), 38);
    c.lineTo(X(31.5), 46); c.closePath();
    if (P.thin) { c.globalAlpha = 1 - P.thin; fill(P.hairCol); c.globalAlpha = 1; } else fill(P.hairCol);
    ink(1);
    // strands swept away from the parting, and grey through it for some
    c.save(); c.clip();
    c.strokeStyle = pShade(P.hairCol, 1.7); c.lineWidth = .5; c.globalAlpha = .22;
    for (let i = 0; i < 12; i++) { const x = 35 + i * 2.6, y = 15 + r() * 6, sw = part || (x < 50 ? 1 : -1); c.beginPath(); c.moveTo(x, y + 9); c.quadraticCurveTo(x - sw * 3, y + 3, x - sw * 7, y + 1); c.stroke(); }
    if (P.grey) { c.strokeStyle = P.grey; c.globalAlpha = .8; c.lineWidth = .7; for (let i = 0; i < 26; i++) { const x = X(30) + r() * (X(70) - X(30)), y = 14 + r() * 26; c.beginPath(); c.moveTo(x, y); c.lineTo(x - part * 2.4, y - 1.2); c.stroke(); } }
    c.restore(); c.globalAlpha = 1;
    // a short sideburn in front of each ear
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(50 + s * (X(70) - 50 - .3), 38); c.lineTo(50 + s * (X(70) - 50 - 2.6), 38); c.lineTo(50 + s * (X(70) - 50 - 2.2), 49); c.lineTo(50 + s * (X(70) - 50 - .3), 50); c.closePath(); fill(P.hairCol); }
    if (P.hair === "pony") E(50, 12, 6, 4.5, P.hairCol);
  } else if (P.hair === "curly") {
    c.beginPath(); c.moveTo(X(29), 46); c.bezierCurveTo(X(26), 22, X(38), 12, 50, 12); c.bezierCurveTo(X(62), 12, X(74), 22, X(71), 46);
    c.lineTo(X(68), 46); c.quadraticCurveTo(X(66), 28, 50, 29); c.quadraticCurveTo(X(34), 28, X(32), 46); c.closePath(); fill(P.hairCol);
    for (let i = 0; i < 20; i++) { const t = i / 19, x = X(29) + t * (X(71) - X(29)), y = 22 - Math.sin(t * Math.PI) * 9 + (r() - .5) * 3; E(x, y, 5 + r() * 2.4, 5 + r() * 2.4, P.hairCol); }
    for (let i = 0; i < 9; i++) { const t = i / 8, x = X(33) + t * (X(67) - X(33)), y = 28 - Math.sin(t * Math.PI) * 3 + r() * 2; E(x, y, 3.6 + r() * 1.5, 3.4 + r(), P.hairCol); }
    for (const s of [-1, 1]) for (let y = 30; y < 50; y += 5) E(50 + s * (X(71) - 50 + 1), y, 3.6 + r() * 1.5, 3.4, P.hairCol);
    c.strokeStyle = P.ends || pShade(P.hairCol, 1.8); c.lineWidth = .8; c.globalAlpha = .7;
    for (let i = 0; i < 40; i++) { const t = r(), x = X(24) + t * (X(76) - X(24)), y = 12 + r() * (P.long ? 66 : 54); if (y > 34 && x > X(33) && x < X(67)) continue; c.beginPath(); c.arc(x, y, 1.4 + r(), r() * 6, r() * 6 + 3.5); c.stroke(); }
    c.globalAlpha = 1;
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
  if (m.look.hat) { c.save(); c.translate(50, 44); c.scale(2.6, 2.6); c.translate(-17, -15); festiveHat(c, m.look.hat, { hx: 17, hy: 15, r: 9, d: 1, front: true }); c.restore(); }
}
