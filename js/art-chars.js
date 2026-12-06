/* art-chars.js — pixel art procedurale dei personaggi: corpo, pose, armi, contorno, ritratti, fendenti */
(function (G) {
  const SZ = 80, FX0 = 40, FY0 = 72, OUT = '#140a0e';
  const ca = G.canvas(SZ, SZ), cA = ca[0], xA = ca[1];
  const cb = G.canvas(SZ, SZ), cB = cb[0], xB = cb[1];

  function R(g, c, x, y, w, h) { if (!c) return; g.fillStyle = c; g.fillRect(x, y, w, h); }
  const ID = (c) => c;
  const WHITE = (c) => (c ? '#ffffff' : c);
  const RED = (c) => (c ? '#ff5a4a' : c);

  function weapon(g, kind, C) {
    switch (kind) {
      case 'saber':
        R(g, C('#4a2c18'), -1, 5, 2, 3); R(g, C('#d8a838'), -2, 8, 5, 1);
        for (let i = 0; i < 12; i++) { const ox = Math.round(3 * (i / 12) * (i / 12)); R(g, C('#d4dce6'), ox - 1, 9 + i, 2, 1); if (i % 2 === 0) R(g, C('#ffffff'), ox - 1, 9 + i, 1, 1); }
        break;
      case 'sword':
        R(g, C('#3a2418'), -1, 5, 2, 3); R(g, C('#c8c8d0'), -3, 8, 7, 1);
        R(g, C('#cfd6e0'), -1, 9, 2, 14); R(g, C('#ffffff'), -1, 10, 1, 12); break;
      case 'rapier':
        R(g, C('#d8a838'), -2, 7, 5, 2); R(g, C('#e8eef4'), 0, 9, 1, 21); break;
      case 'dagger':
        R(g, C('#4a2c18'), -1, 5, 2, 3); R(g, C('#a0a0a8'), -2, 8, 4, 1);
        R(g, C('#e0e6ee'), -1, 9, 2, 6); R(g, C('#ffffff'), -1, 9, 1, 5); break;
      case 'cleaver':
        R(g, C('#4a2c18'), -1, 5, 2, 4); R(g, C('#c8ccd4'), -2, 9, 6, 7); R(g, C('#8a8e96'), 3, 9, 1, 7); R(g, C('#ffffff'), -2, 9, 1, 7); break;
      case 'anchor':
        R(g, C('#3a3e48'), -2, 1, 4, 3); R(g, C('#5a606c'), -1, 3, 3, 22); R(g, C('#5a606c'), -6, 7, 13, 2);
        R(g, C('#5a606c'), -8, 22, 17, 2); R(g, C('#5a606c'), -8, 18, 2, 5); R(g, C('#5a606c'), 7, 18, 2, 5);
        R(g, C('#8a909c'), 0, 3, 1, 20); R(g, C('#8a909c'), -6, 7, 13, 1); break;
      case 'axe':
        R(g, C('#5a3a22'), -1, 0, 2, 23); R(g, C('#9aa0aa'), 1, 14, 6, 9); R(g, C('#e0e6ee'), 6, 14, 1, 9); R(g, C('#6a7078'), -3, 15, 2, 6); break;
      case 'club':
        R(g, C('#6a4428'), -1, 5, 3, 8); R(g, C('#7a5030'), -2, 12, 5, 10);
        R(g, C('#c8c8c8'), -2, 14, 1, 1); R(g, C('#c8c8c8'), 2, 17, 1, 1); R(g, C('#c8c8c8'), -1, 20, 1, 1); break;
      case 'musket':
        R(g, C('#6a4428'), -1, 0, 3, 9); R(g, C('#3a3a40'), 0, 9, 2, 17); R(g, C('#8a8a90'), 0, 25, 2, 1); break;
      case 'pistol':
        R(g, C('#6a4428'), -1, 5, 3, 4); R(g, C('#3a3a42'), -1, 9, 2, 6); R(g, C('#d8a838'), -1, 8, 2, 1); break;
      case 'spear':
        R(g, C('#7a5030'), 0, -8, 1, 32); R(g, C('#d0d4dc'), -1, 24, 3, 3); R(g, C('#d0d4dc'), 0, 27, 1, 2); R(g, C('#c82020'), -1, 20, 3, 1); break;
      case 'torch':
        R(g, C('#6a4428'), -1, 4, 2, 10); R(g, C('#ffb040'), -2, 14, 4, 3); R(g, C('#fff0a0'), -1, 15, 2, 2); break;
    }
  }

  function arm(g, sx, sy, a, ext, sleeve, hand, wpn, C) {
    g.save(); g.translate(sx, sy); g.rotate(-a);
    R(g, sleeve, -1, 0, 3, 5 + ext); R(g, hand, -1, 5 + ext, 3, 2);
    if (wpn) { g.translate(0, ext); weapon(g, wpn, C); }
    g.restore();
  }
  function leg(g, hx, l, col, boot) {
    const a = Math.round(l * 0.3), b = Math.round(l * 0.75);
    R(g, col, hx + a, -8, 3, 4); R(g, col, hx + b, -4, 3, 2); R(g, boot, hx + b, -2, 3, 2); R(g, boot, hx + b + 2, -1, 2, 1);
  }

  function torso(g, L, C, t, an) {
    const wide = L.wide ? 1 : 0, w = 8 + wide * 2, x0 = -4 - wide;
    if (L.coatLong) {
      const fl = (an === 'run' || an === 'dash') ? Math.round(Math.sin(t * 15)) - 1 : 0;
      R(g, C(G.shade(L.coat, -0.22)), x0 - 1 + fl, -9, 3, 6); R(g, C(L.coat), x0 + w - 3, -9, 3, 4);
    }
    R(g, C(L.coat), x0, -17, w, 9);
    R(g, C(G.shade(L.coat, -0.25)), x0, -17, 1, 9);
    R(g, C(G.shade(L.coat, 0.18)), x0 + w - 1, -17, 1, 9);
    if (L.bare) {
      R(g, C(L.skin), x0 + 1, -17, w - 2, 8); R(g, C(G.shade(L.skin, -0.18)), x0 + 1, -13, w - 2, 1); R(g, C(G.shade(L.skin, -0.18)), x0 + 4, -16, 1, 3);
      if (L.vest) { R(g, C(L.coat), x0, -17, 2, 9); R(g, C(L.coat), x0 + w - 2, -17, 2, 8); }
      if (L.paint) { R(g, C(L.paint), x0 + 2, -15, 1, 3); R(g, C(L.paint), x0 + 6, -15, 1, 3); R(g, C(L.paint), x0 + 3, -11, 3, 1); }
    } else if (L.shirt) R(g, C(L.shirt), x0 + w - 4, -17, 2, 5);
    if (L.stripes) for (let yy = -16; yy < -9; yy += 2) R(g, C(L.stripes), x0, yy, w, 1);
    if (L.apron) R(g, C(L.apron), x0 + w - 5, -13, 5, 8);
    if (L.trim) { R(g, C(L.trim), x0 + w - 2, -17, 1, 9); R(g, C(L.trim), x0, -9, w, 1); }
    if (L.fur) R(g, C(L.fur), x0 - 1, -18, w + 2, 2);
    if (L.sash) { R(g, C(L.sash), x0, -11, w, 2); R(g, C(L.sash), x0 - 1, -10, 2, 4); }
    R(g, C(L.belt || '#2a1a10'), x0, -9, w, 1); R(g, C(L.buckle || '#aaaaaa'), x0 + w - 4, -9, 2, 1);
  }

  function head(g, L, C, t) {
    const sk = L.skin;
    if (L.skeleton) {
      R(g, C(sk), -4, -25, 8, 8); R(g, C(G.shade(sk, -0.2)), -4, -25, 1, 8);
      R(g, C('#1a1418'), 0, -22, 2, 2); R(g, C('#1a1418'), 3, -22, 2, 2); R(g, C('#1a1418'), 1, -19, 4, 1);
      R(g, C(sk), 2, -19, 1, 1); R(g, C(sk), 4, -19, 1, 1);
      if (Math.sin(t * 6) > 0.6) { R(g, C('#7af0ff'), 0, -22, 1, 1); R(g, C('#7af0ff'), 3, -22, 1, 1); }
    } else {
      R(g, C(sk), -4, -25, 8, 8); R(g, C(G.shade(sk, -0.18)), -4, -25, 1, 8); R(g, C(G.shade(sk, -0.12)), -3, -18, 7, 1);
      R(g, C(sk), 4, -21, 1, 1);
      const e = L.eye || '#1a1010';
      R(g, C(e), 0, -22, 1, 2); R(g, C(e), 3, -22, 1, 2);
      if (L.brow) { R(g, C('#1a1010'), -1, -23, 2, 1); R(g, C('#1a1010'), 3, -23, 2, 1); }
      R(g, C(G.shade(sk, -0.32)), 2, -19, 2, 1);
      if (L.scar) R(g, C('#9a2a2a'), 2, -24, 1, 4);
      if (L.mustache) R(g, C(L.mustache), 0, -20, 5, 1);
      if (L.beard) { R(g, C(L.beard), -1, -20, 6, 4); R(g, C(L.beard), 1, -17, 3, 1); R(g, C(G.shade(sk, -0.4)), 2, -19, 2, 1); }
      if (L.tattoo) R(g, C('#1f8f98'), -3, -19, 1, 2);
    }
    const hc = L.hair;
    switch (L.hairStyle) {
      case 'short': R(g, C(hc), -4, -26, 8, 3); R(g, C(hc), -5, -25, 2, 5); break;
      case 'long': R(g, C(hc), -4, -26, 8, 3); R(g, C(hc), -5, -25, 3, 11); R(g, C(G.shade(hc, 0.15)), -3, -26, 4, 1); break;
      case 'pony': R(g, C(hc), -4, -26, 8, 3); R(g, C(hc), -5, -25, 2, 5); R(g, C(hc), -7, -24, 3, 2); R(g, C(hc), -8, -22 + Math.round(Math.sin(t * 8)), 2, 6); break;
      case 'messy': R(g, C(hc), -4, -26, 8, 2); R(g, C(hc), -5, -27, 2, 2); R(g, C(hc), -1, -27, 2, 1); R(g, C(hc), 2, -28, 2, 2); R(g, C(hc), -5, -25, 2, 5); R(g, C(hc), 4, -25, 1, 2); break;
      case 'bald': if (hc) { R(g, C(hc), -4, -23, 1, 3); } R(g, C(G.shade(sk, 0.2)), -1, -25, 3, 1); break;
    }
    const hat = L.hat, hcol = L.hatColor || '#2a2a2a';
    switch (hat) {
      case 'tricorn':
        R(g, C(hcol), -6, -27, 13, 2); R(g, C(hcol), -4, -30, 8, 3); R(g, C(hcol), 5, -28, 2, 1); R(g, C(hcol), -7, -28, 2, 1);
        R(g, C(G.shade(hcol, 0.2)), -4, -30, 8, 1);
        if (L.hatBand) R(g, C(L.hatBand), -4, -28, 8, 1);
        if (L.plume) { R(g, C(L.plume), -3, -33, 2, 4); R(g, C(L.plume), -5, -34, 3, 2); R(g, C(L.plume), -6, -33, 2, 2); }
        break;
      case 'bandana': {
        const f = Math.round(Math.sin(t * 9) * 1);
        R(g, C(hcol), -4, -26, 8, 3); R(g, C(G.shade(hcol, 0.2)), -4, -26, 8, 1);
        R(g, C(hcol), -7, -25 + f, 3, 2); R(g, C(G.shade(hcol, -0.2)), -8, -23 + f, 2, 2); break;
      }
      case 'scarf': R(g, C(hcol), -5, -27, 10, 4); R(g, C(hcol), -6, -24, 3, 9); R(g, C(G.shade(hcol, 0.25)), -4, -27, 8, 1); R(g, C(G.shade(hcol, -0.2)), -6, -18, 3, 2); break;
      case 'chef': R(g, C('#dcdcdc'), -4, -27, 8, 2); R(g, C(hcol), -5, -32, 10, 5); R(g, C('#ffffff'), -4, -32, 4, 2); break;
      case 'helm': R(g, C(hcol), -5, -27, 10, 2); R(g, C(hcol), -3, -30, 6, 3); R(g, C(G.shade(hcol, 0.3)), -3, -30, 6, 1); R(g, C(hcol), -1, -32, 2, 2); break;
      case 'fur': R(g, C(hcol), -5, -29, 10, 5); R(g, C(G.shade(hcol, -0.12)), -4, -28, 1, 1); R(g, C(G.shade(hcol, -0.12)), 0, -29, 1, 1); R(g, C(G.shade(hcol, -0.12)), 3, -27, 1, 1); break;
      case 'hood': R(g, C(hcol), -5, -26, 10, 10); R(g, C(G.shade(hcol, 0.12)), -4, -26, 8, 1); R(g, C('#e8c870'), 0, -22, 1, 1); R(g, C('#e8c870'), 3, -22, 1, 1); break;
      case 'goggles': R(g, C('#6a4a2a'), -4, -25, 8, 1); R(g, C('#e8a040'), 0, -26, 2, 2); R(g, C('#e8a040'), 3, -26, 2, 2); R(g, C('#fff0c0'), 0, -26, 1, 1); break;
      case 'skull':
        R(g, C(hcol), 0, -25, 5, 6); R(g, C('#1a1010'), 1, -23, 1, 1); R(g, C('#1a1010'), 3, -23, 1, 1); R(g, C('#1a1010'), 1, -20, 3, 1);
        if (L.feathers) { R(g, C('#d83a2a'), -4, -32, 2, 7); R(g, C('#f2c14e'), -1, -35, 2, 9); R(g, C('#3aa84a'), 2, -32, 2, 7); R(g, C('#2a8ad8'), -6, -30, 2, 5); }
        break;
    }
    if (L.mask) { R(g, C(L.mask), 0, -25, 5, 7); R(g, C('#0a0a10'), 1, -22, 4, 1); R(g, C(G.shade(L.mask, 0.4)), 0, -25, 5, 1); R(g, C(G.shade(L.mask, -0.25)), 1, -19, 3, 1); }
  }

  function pose(g, L, P, C) {
    const t = P.t || 0, an = P.anim || 'idle';
    let bob = 0, lA = 0, lB = 0, lean = 0, aF = 0.25, aB = -0.15, crouch = 0, ext = 0, rot = 0;
    switch (an) {
      case 'idle': bob = Math.sin(t * 4) > 0.3 ? 1 : 0; aF = 0.2 + Math.sin(t * 4) * 0.06; aB = -0.1 - Math.sin(t * 4) * 0.06; break;
      case 'run': { const ph = t * 15; lA = Math.sin(ph) * 3.4; lB = -lA; bob = Math.abs(Math.cos(ph)) > 0.8 ? -1 : 0; lean = 0.12; aF = 0.35 - Math.sin(ph) * 0.75; aB = Math.sin(ph) * 0.75; break; }
      case 'walk': { const ph = t * 8; lA = Math.sin(ph) * 2; lB = -lA; aF = 0.3 - Math.sin(ph) * 0.4; aB = Math.sin(ph) * 0.4; break; }
      case 'jump': lA = -2; lB = 2; aF = 1.9; aB = -1.4; bob = -1; break;
      case 'fall': lA = 1; lB = -2; aF = 2.5; aB = -2.2; break;
      case 'dash': lean = 0.45; lA = -3; lB = 3; aF = -0.9; aB = -1.3; break;
      case 'hurt': lean = -0.35; aF = 2.6; aB = -2.4; lA = 1; lB = -1; break;
      case 'dead': rot = -Math.min(1, (P.dt || 0) * 5) * 1.5; aF = 2.6; aB = -2.6; break;
      case 'kneel': crouch = 4; lean = 0.35; aF = 0.1; aB = -0.1; lA = 3; lB = -3; break;
      case 'victory': aF = 2.9 + Math.sin(t * 10) * 0.15; aB = -0.4; bob = Math.sin(t * 8) > 0 ? -1 : 0; break;
      case 'heal': aF = 2.8; aB = -2.8; bob = -1; break;
      case 'hang': aF = 2.9; aB = -2.9; lA = Math.sin(t * 2) * 1; lB = -lA; break;
    }
    if (P.atk != null) {
      const p = P.atkP || 0;
      switch (P.atk) {
        case 1: aF = p < 0.3 ? G.lerp(2.2, 2.9, p / 0.3) : G.lerp(2.9, 0.1, G.ease.out(Math.min(1, (p - 0.3) / 0.4))); lean = 0.15; break;
        case 2: aF = p < 0.3 ? G.lerp(0.1, -0.4, p / 0.3) : G.lerp(-0.4, 2.7, G.ease.out(Math.min(1, (p - 0.3) / 0.4))); lean = 0.15; break;
        case 3: aF = p < 0.35 ? G.lerp(1.2, 0.9, p / 0.35) : 1.57; ext = p < 0.35 ? -2 : (p < 0.7 ? 4 : 2); lean = p < 0.35 ? -0.1 : 0.3; break;
        case 'air': aF = 3 - p * 6.6; lean = 0.2; break;
        case 'shoot': aF = 1.57; ext = p < 0.25 ? -1 : 0; aB = 1.3; break;
        case 'slam': aF = p < 0.5 ? G.lerp(2.4, 3.15, p / 0.5) : G.lerp(3.15, 0.2, G.ease.out(Math.min(1, (p - 0.5) / 0.3))); lean = p < 0.5 ? -0.15 : 0.25; break;
        case 'throw': aF = p < 0.4 ? G.lerp(1.5, 3.0, p / 0.4) : G.lerp(3, 1.2, (p - 0.4) / 0.6); break;
        case 'spin': aF = 1.57; aB = -1.57; break;
        case 'aim': aF = 1.57; aB = 1.45; break;
      }
      if (L.weapon2 && P.atk !== 'shoot') aB = aF - 1.3;
    }
    g.save();
    if (rot) { g.translate(0, -2); g.rotate(rot); }
    g.translate(0, crouch);
    const wide = L.wide ? 1 : 0;
    const sleeve = L.bare ? L.skin : L.coat;
    const boot = L.boots || L.skin;
    leg(g, -2 - wide, lB, C(G.shade(L.pants, -0.25)), C(G.shade(boot, -0.25)));
    g.save(); g.translate(0, -8 + bob); g.rotate(lean); g.translate(0, 8);
    arm(g, -2 - wide, -16, aB, 0, C(G.shade(sleeve, -0.3)), C(G.shade(L.skin, -0.2)), L.weapon2, C);
    g.restore();
    leg(g, 0, lA, C(L.pants), C(boot));
    g.save(); g.translate(0, -8 + bob); g.rotate(lean); g.translate(0, 8);
    torso(g, L, C, t, an);
    head(g, L, C, t);
    if (L.shield) { R(g, C(L.shield), 3, -19, 4, 11); R(g, C(G.shade(L.shield, 0.3)), 4, -18, 1, 9); R(g, C('#d4a640'), 4, -15, 2, 2); }
    arm(g, 1 + wide, -16, aF, ext, C(sleeve), C(L.skin), L.weapon, C);
    g.restore();
    g.restore();
  }

  function render(L, P) {
    const C = P.flash ? WHITE : (P.red ? RED : ID);
    xA.setTransform(1, 0, 0, 1, 0, 0); xA.clearRect(0, 0, SZ, SZ);
    xA.translate(FX0, FY0); xA.scale(P.face || 1, 1);
    pose(xA, L, P, C);
    xB.setTransform(1, 0, 0, 1, 0, 0); xB.clearRect(0, 0, SZ, SZ);
    xB.globalCompositeOperation = 'source-over'; xB.drawImage(cA, 0, 0);
    xB.globalCompositeOperation = 'source-in'; xB.fillStyle = P.outline || OUT; xB.fillRect(0, 0, SZ, SZ);
    xB.globalCompositeOperation = 'source-over';
  }

  // disegna un personaggio con i piedi in (x,y)
  G.drawChar = function (g, x, y, L, P) {
    render(L, P);
    const s = (L.scale || 1) * (P.scale || 1);
    const dw = Math.round(SZ * s), dh = Math.round(SZ * s);
    const dx = Math.round(x - FX0 * s), dy = Math.round(y - FY0 * s);
    const pa = g.globalAlpha; if (P.alpha != null) g.globalAlpha = pa * P.alpha;
    g.imageSmoothingEnabled = false;
    g.drawImage(cB, dx - 1, dy, dw, dh); g.drawImage(cB, dx + 1, dy, dw, dh);
    g.drawImage(cB, dx, dy - 1, dw, dh); g.drawImage(cB, dx, dy + 1, dw, dh);
    g.drawImage(cA, dx, dy, dw, dh);
    g.globalAlpha = pa;
  };

  // ritratto (testa e spalle) su un canvas qualsiasi
  const portraitCache = {};
  G.portraitCanvas = function (key) {
    if (portraitCache[key]) return portraitCache[key];
    const pc = G.canvas(26, 26), c = pc[0], x = pc[1];
    const L = G.LOOKS[key];
    if (L) {
      render(L, { anim: 'idle', t: 1.0, face: 1 });
      const sx = FX0 - 12, sy = FY0 - 37;
      x.drawImage(cB, sx, sy, 24, 26, 0, 0, 24, 26); x.drawImage(cB, sx, sy, 24, 26, 2, 0, 24, 26);
      x.drawImage(cB, sx, sy, 24, 26, 1, -1, 24, 26); x.drawImage(cB, sx, sy, 24, 26, 1, 1, 24, 26);
      x.drawImage(cA, sx, sy, 24, 26, 1, 0, 24, 26);
    }
    portraitCache[key] = c; return c;
  };
  G.drawPortrait = function (cv, key, bg) {
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const W = cv.width, H = cv.height;
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg || '#5a3a22'); gr.addColorStop(1, '#1e120a');
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    if (!G.LOOKS[key]) { // narratore: rosa dei venti
      const cx = W / 2, cy = H / 2, r = W * 0.36;
      x.fillStyle = '#f2c14e'; x.strokeStyle = '#f2c14e'; x.lineWidth = W / 32;
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15);
        x.lineTo(cx + Math.cos(a + 0.5) * r * 0.25, cy + Math.sin(a + 0.5) * r * 0.25);
        x.lineTo(cx + Math.cos(a - 0.5) * r * 0.25, cy + Math.sin(a - 0.5) * r * 0.25); x.fill();
      }
      x.fillStyle = '#b3202a'; x.beginPath(); x.arc(cx, cy, r * 0.18, 0, Math.PI * 2); x.fill();
      return;
    }
    const p = G.portraitCanvas(key);
    const sc = Math.floor(Math.min(W, H) / 26);
    const ox = Math.floor((W - 26 * sc) / 2), oy = Math.floor((H - 26 * sc) / 2) + sc;
    x.drawImage(p, 0, 0, 26, 26, ox, oy, 26 * sc, 26 * sc);
  };

  // effetto fendente (scia della lama)
  G.drawSlash = function (g, s) {
    const k = s.t / s.life; if (k >= 1) return;
    g.save(); g.translate(Math.round(s.x), Math.round(s.y)); g.scale(s.face, 1);
    g.globalAlpha = 1 - k * k;
    if (s.kind === 'thrust') {
      const len = s.r * (0.6 + 0.6 * k);
      R(g, s.c || '#ffe08a', 0, -2, len, 3); R(g, '#ffffff', 2, -1, len * 0.8, 1);
    } else if (s.kind === 'ring') {
      g.strokeStyle = s.c || '#ffffff'; g.lineWidth = Math.max(1, (s.w || 3) * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r * (0.5 + k * 0.8), 0, Math.PI * 2); g.stroke();
    } else {
      const prog = Math.min(1, k * 2.4), am = s.a0 + (s.a1 - s.a0) * prog;
      g.strokeStyle = s.c || '#ffe08a'; g.lineWidth = Math.max(1, (s.w || 4) * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r, s.a0, am, s.a1 < s.a0); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, (s.w || 4) * 0.45 * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r + 1, s.a0 + (am - s.a0) * 0.35, am, s.a1 < s.a0); g.stroke();
    }
    g.restore();
  };
})(window.G);
