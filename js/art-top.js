/* art-top.js — personaggi visti dall'alto (pixel art procedurale): corpo, cappelli, armi, animazioni di corsa e colpi */
(function (G) {
  const SZ = 64, C0 = 32, OUT = '#140a0e';
  const a1 = G.canvas(SZ, SZ), cA = a1[0], xA = a1[1];
  const b1 = G.canvas(SZ, SZ), cB = b1[0], xB = b1[1];
  function R(g, c, x, y, w, h) { if (!c) return; g.fillStyle = c; g.fillRect(x, y, w, h); }
  function O(g, c, x, y, rx, ry) { if (!c) return; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
  const ID = (c) => c, WHITE = (c) => (c ? '#ffffff' : c);

  // arma vista dall'alto, disegnata lungo +x a partire dalla mano
  function weapon(g, k, C) {
    switch (k) {
      case 'saber': R(g, C('#d8a838'), -1, -2, 1, 4); for (let i = 0; i < 10; i++) { const oy = Math.round(1.6 * (i / 10) * (i / 10)); R(g, C('#dfe6ee'), 1 + i, oy - 1, 1, 2); } R(g, C('#ffffff'), 2, -1, 6, 1); break;
      case 'sword': R(g, C('#c8c8d0'), -1, -2, 1, 5); R(g, C('#d8dee8'), 1, -1, 11, 2); R(g, C('#ffffff'), 2, -1, 9, 1); break;
      case 'rapier': R(g, C('#d8a838'), -1, -2, 2, 4); R(g, C('#eef2f6'), 1, 0, 15, 1); break;
      case 'dagger': R(g, C('#a0a0a8'), -1, -1, 1, 3); R(g, C('#e0e6ee'), 1, -1, 5, 2); break;
      case 'cleaver': R(g, C('#4a2c18'), -1, 0, 3, 1); R(g, C('#c8ccd4'), 2, -2, 6, 4); R(g, C('#ffffff'), 2, -2, 6, 1); break;
      case 'anchor': R(g, C('#5a606c'), -1, -1, 16, 2); R(g, C('#5a606c'), 3, -5, 2, 10); R(g, C('#5a606c'), 13, -6, 2, 12); R(g, C('#5a606c'), 10, -7, 4, 2); R(g, C('#5a606c'), 10, 5, 4, 2); R(g, C('#8a909c'), 0, -1, 14, 1); break;
      case 'axe': R(g, C('#5a3a22'), -2, 0, 14, 1); R(g, C('#9aa0aa'), 8, -5, 4, 6); R(g, C('#e0e6ee'), 8, -5, 4, 1); break;
      case 'club': R(g, C('#6a4428'), -1, -1, 6, 2); R(g, C('#7a5030'), 5, -2, 7, 4); R(g, C('#c8c8c8'), 7, -2, 1, 1); R(g, C('#c8c8c8'), 10, 1, 1, 1); break;
      case 'musket': R(g, C('#6a4428'), -4, -1, 6, 2); R(g, C('#2a2a30'), 2, -1, 13, 1); R(g, C('#8a8a90'), 14, -1, 1, 1); break;
      case 'pistol': R(g, C('#6a4428'), -1, -1, 3, 2); R(g, C('#2a2a32'), 2, -1, 5, 1); R(g, C('#d8a838'), 1, 0, 1, 1); break;
      case 'spear': R(g, C('#7a5030'), -6, 0, 22, 1); R(g, C('#d0d4dc'), 16, -1, 3, 3); R(g, C('#c82020'), 12, -1, 1, 3); break;
    }
  }
  function arm(g, sx, sy, ang, ext, sleeve, hand, wpn, C) {
    g.save(); g.translate(sx, sy); g.rotate(ang);
    R(g, sleeve, 0, -1, 4 + ext, 3); R(g, hand, 4 + ext, -1, 2, 3);
    if (wpn) { g.translate(5 + ext, 0); weapon(g, wpn, C); }
    g.restore();
  }

  function hat(g, L, C, t) {
    const hc = L.hatColor || '#2a2a2a';
    switch (L.hat) {
      case 'tricorn':
        g.fillStyle = C(hc); g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -6); g.lineTo(-2, 0); g.lineTo(-4, 6); g.closePath(); g.fill();
        O(g, C(G.shade(hc, 0.18)), 0, 0, 3, 3);
        if (L.hatBand) { g.strokeStyle = C(L.hatBand); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.stroke(); }
        if (L.plume) { R(g, C(L.plume), -6, -1, 5, 2); R(g, C(L.plume), -8, -2, 3, 2); }
        break;
      case 'bandana': { const f = Math.round(Math.sin(t * 9)); O(g, C(hc), -0.5, 0, 3.4, 3.4); R(g, C(G.shade(hc, -0.2)), -6, -1 + f, 3, 1); R(g, C(G.shade(hc, -0.2)), -6, 1 - f, 3, 1); break; }
      case 'scarf': O(g, C(hc), -0.5, 0, 3.8, 3.8); R(g, C(G.shade(hc, -0.15)), -8, -1 + Math.round(Math.sin(t * 7)), 5, 2); break;
      case 'chef': O(g, C('#dcdcdc'), -0.5, 0, 4.2, 4.2); O(g, C('#ffffff'), -1, -1, 3, 3); break;
      case 'helm': O(g, C(G.shade(hc, -0.2)), 0, 0, 4.4, 4.4); O(g, C(hc), 0, 0, 3.2, 3.2); R(g, C(G.shade(hc, 0.4)), -1, -1, 1, 1); break;
      case 'fur': O(g, C(hc), -0.5, 0, 4.4, 4.4); R(g, C(G.shade(hc, -0.15)), -2, -2, 1, 1); R(g, C(G.shade(hc, -0.15)), 1, 2, 1, 1); break;
      case 'hood': O(g, C(hc), -0.5, 0, 4, 4); R(g, C('#e8c870'), 2, -1, 1, 1); R(g, C('#e8c870'), 2, 1, 1, 1); break;
      case 'goggles': R(g, C('#6a4a2a'), -1, -3, 1, 7); R(g, C('#e8a040'), -1, -3, 2, 2); R(g, C('#e8a040'), -1, 2, 2, 2); break;
      case 'skull':
        if (L.feathers) { const cols = ['#d83a2a', '#f2c14e', '#3aa84a', '#2a8ad8', '#d83a2a']; cols.forEach((c, i) => { g.save(); g.rotate(Math.PI + (i - 2) * 0.35); R(g, C(c), 2, -1, 7, 2); g.restore(); }); }
        R(g, C(hc), 1, -2.5, 3, 5); R(g, C('#1a1010'), 2, -2, 1, 1); R(g, C('#1a1010'), 2, 1, 1, 1);
        break;
    }
  }

  function body(g, L, P, C) {
    const t = P.t || 0, wide = L.wide ? 1 : 0;
    const step = P.moving ? Math.sin(t * 15) * 2.4 : 0;
    const boot = L.boots || L.skin;
    // piedi
    R(g, C(boot), Math.round(-1 + step), -4 - wide, 3, 2); R(g, C(boot), Math.round(-1 - step), 2 + wide, 3, 2);
    // falde del cappotto
    if (L.coatLong) { const fl = P.moving ? Math.round(Math.sin(t * 15)) : 0; R(g, C(G.shade(L.coat, -0.25)), -7 + fl, -3, 4, 6); }
    // braccio dietro
    let aF = 0.35, aB = -0.35, ext = 0;
    if (P.moving) { aF = 0.35 + Math.sin(t * 15) * 0.35; aB = -0.35 + Math.sin(t * 15) * 0.35; }
    const atk = P.atk, p = P.atkP || 0;
    if (atk != null) {
      switch (atk) {
        case 1: aF = p < 0.3 ? G.lerp(1.2, 1.7, p / 0.3) : G.lerp(1.7, -1.4, G.ease.out(Math.min(1, (p - 0.3) / 0.4))); break;
        case 2: aF = p < 0.3 ? G.lerp(-0.9, -1.3, p / 0.3) : G.lerp(-1.3, 1.6, G.ease.out(Math.min(1, (p - 0.3) / 0.4))); break;
        case 3: aF = 0.12; ext = p < 0.35 ? -2 : (p < 0.75 ? 4 : 1); break;
        case 'slam': aF = p < 0.5 ? G.lerp(1.4, 1.9, p / 0.5) : G.lerp(1.9, -0.2, G.ease.out(Math.min(1, (p - 0.5) / 0.3))); ext = p > 0.5 ? 2 : 0; break;
        case 'spin': aF = p * Math.PI * 2 * 2; break;
        case 'shoot': case 'aim': aF = 0.1; ext = p < 0.2 ? -1 : 1; aB = 0.5; break;
        case 'throw': aF = p < 0.4 ? G.lerp(0.6, 2.2, p / 0.4) : G.lerp(2.2, -0.3, (p - 0.4) / 0.6); break;
        case 'raise': aF = 1.2; aB = -1.2; ext = 1; break;
      }
      if (L.weapon2 && atk !== 'shoot') aB = -aF * 0.85;
    }
    const sleeve = L.bare ? L.skin : L.coat;
    arm(g, 0, -4 - wide, aB, 0, C(G.shade(sleeve, -0.25)), C(G.shade(L.skin, -0.15)), L.weapon2, C);
    // busto
    O(g, C(G.shade(L.coat, -0.3)), 0, 0, 4.6 + wide, 6.2 + wide);
    O(g, C(L.coat), 0.4, 0, 4 + wide, 5.6 + wide);
    if (L.bare) { O(g, C(L.skin), 0.6, 0, 3.2 + wide, 4 + wide); if (L.vest) { R(g, C(L.coat), -2, -5 - wide, 4, 2); R(g, C(L.coat), -2, 3 + wide, 4, 2); } if (L.paint) { R(g, C(L.paint), 2, -2, 1, 1); R(g, C(L.paint), 2, 1, 1, 1); } }
    else if (L.shirt) R(g, C(L.shirt), 2, -1, 2, 2);
    if (L.stripes) { R(g, C(L.stripes), -3, -3, 6, 1); R(g, C(L.stripes), -3, 1, 6, 1); }
    if (L.apron) R(g, C(L.apron), 1, -3, 3, 6);
    if (L.trim) { R(g, C(L.trim), 3, -4, 1, 3); R(g, C(L.trim), 3, 1, 1, 3); }
    if (L.fur) { O(g, C(L.fur), -0.5, 0, 2.6, 6 + wide); }
    if (L.sash) R(g, C(L.sash), -1, -5, 2, 10);
    // braccio con arma
    arm(g, 0, 4 + wide, aF, ext, C(sleeve), C(L.skin), L.weapon, C);
    if (L.shield) { R(g, C(L.shield), 3, -8 - wide, 3, 7); R(g, C(G.shade(L.shield, 0.3)), 4, -7 - wide, 1, 5); R(g, C('#d4a640'), 4, -5 - wide, 1, 1); }
    // testa
    const sk = L.skin;
    O(g, C(L.hair || sk), 0.5, 0, 3.4, 3.4);
    if (L.skeleton) { O(g, C(sk), 1, 0, 3, 3); R(g, C('#1a1418'), 2, -2, 1, 1); R(g, C('#1a1418'), 2, 1, 1, 1); }
    else {
      g.fillStyle = C(sk); g.beginPath(); g.arc(1, 0, 3, -1.25, 1.25); g.fill();
      if (L.hairStyle === 'bald') O(g, C(sk), 0.6, 0, 3, 3);
      if (L.hairStyle === 'long') R(g, C(L.hair), -4, -3, 2, 6);
      if (L.hairStyle === 'pony') R(g, C(L.hair), -6, -1 + Math.round(Math.sin(t * 8)), 3, 2);
      R(g, C(L.eye || '#1a1010'), 3, -2, 1, 1); R(g, C(L.eye || '#1a1010'), 3, 1, 1, 1);
      if (L.beard) R(g, C(L.beard), 3, -2, 2, 4);
      if (L.mustache) R(g, C(L.mustache), 4, -1, 1, 2);
      if (L.mask) { R(g, C(L.mask), 2, -3, 3, 6); R(g, C('#0a0a10'), 3, -2, 1, 4); }
    }
    hat(g, L, C, t);
  }

  function renderUnit(L, P) {
    const C = P.flash ? WHITE : ID;
    xA.setTransform(1, 0, 0, 1, 0, 0); xA.clearRect(0, 0, SZ, SZ);
    xA.translate(C0, C0); xA.rotate(P.ang || 0);
    if (P.ko) xA.scale(0.9, 1.15);
    body(xA, L, P, C);
    xB.setTransform(1, 0, 0, 1, 0, 0); xB.clearRect(0, 0, SZ, SZ);
    xB.globalCompositeOperation = 'source-over'; xB.drawImage(cA, 0, 0);
    xB.globalCompositeOperation = 'source-in'; xB.fillStyle = P.outline || OUT; xB.fillRect(0, 0, SZ, SZ);
    xB.globalCompositeOperation = 'source-over';
  }

  // disegna un personaggio centrato in (x,y), rivolto verso ang
  G.drawUnit = function (g, x, y, L, P) {
    const s = (L.scale || 1) * (P.scale || 1);
    // ombra
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(Math.round(x + 1), Math.round(y + 2), 6 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
    if (P.ring) { g.strokeStyle = P.ring; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(x), Math.round(y + 1), 8 * s, 7 * s, 0, 0, Math.PI * 2); g.stroke(); }
    renderUnit(L, P);
    const dw = Math.round(SZ * s), dx = Math.round(x - C0 * s), dy = Math.round(y - C0 * s - (P.lift || 0));
    const pa = g.globalAlpha; if (P.alpha != null) g.globalAlpha = pa * P.alpha;
    g.imageSmoothingEnabled = false;
    g.drawImage(cB, dx - 1, dy, dw, dw); g.drawImage(cB, dx + 1, dy, dw, dw); g.drawImage(cB, dx, dy - 1, dw, dw); g.drawImage(cB, dx, dy + 1, dw, dw);
    g.drawImage(cA, dx, dy, dw, dw);
    if (P.tint) { g.globalAlpha = pa * 0.45; g.fillStyle = P.tint; g.fillRect(Math.round(x - 6 * s), Math.round(y - 6 * s), Math.round(12 * s), Math.round(12 * s)); }
    g.globalAlpha = pa;
  };

  // scia del fendente (arco nel mondo, coordinate schermo)
  G.drawArc = function (g, s) {
    const k = s.t / s.life; if (k >= 1) return;
    g.save(); g.globalAlpha = 1 - k * k; g.translate(Math.round(s.x), Math.round(s.y));
    if (s.kind === 'ring') {
      g.strokeStyle = s.c || '#ffffff'; g.lineWidth = Math.max(1, (s.w || 3) * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r * (0.4 + k * 0.9), 0, Math.PI * 2); g.stroke();
    } else if (s.kind === 'thrust') {
      g.rotate(s.ang); const len = s.r * (0.5 + 0.7 * k);
      g.fillStyle = s.c || '#ffe08a'; g.fillRect(4, -1, len, 3); g.fillStyle = '#ffffff'; g.fillRect(6, 0, len * 0.8, 1);
    } else {
      const prog = Math.min(1, k * 2.4), am = s.a0 + (s.a1 - s.a0) * prog, ccw = s.a1 < s.a0;
      g.lineCap = 'round';
      g.strokeStyle = s.c || '#ffe08a'; g.lineWidth = Math.max(1, (s.w || 4) * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r, s.ang + s.a0, s.ang + am, ccw); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, (s.w || 4) * 0.4 * (1 - k));
      g.beginPath(); g.arc(0, 0, s.r + 1, s.ang + s.a0 + (am - s.a0) * 0.4, s.ang + am, ccw); g.stroke();
    }
    g.restore();
  };
})(window.G);
