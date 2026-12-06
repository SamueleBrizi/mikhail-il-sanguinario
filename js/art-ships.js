/* art-ships.js — navi viste dall'alto, isole, iceberg, scogli, gorghi e superficie del mare */
(function (G) {
  function hull(g, L, B) {
    g.beginPath(); g.moveTo(L, 0);
    g.quadraticCurveTo(L * 0.55, -B * 1.08, 0, -B); g.lineTo(-L * 0.78, -B * 0.94);
    g.quadraticCurveTo(-L, -B * 0.8, -L, 0); g.quadraticCurveTo(-L, B * 0.8, -L * 0.78, B * 0.94);
    g.lineTo(0, B); g.quadraticCurveTo(L * 0.55, B * 1.08, L, 0); g.closePath();
  }

  // S: {len,beam,hull,deck,sail,sail2,masts,guns,trim,patch}; o: {flash, sail(0..1), t, alpha, sink}
  G.drawShip = function (g, x, y, a, S, o) {
    o = o || {};
    const L = S.len / 2, B = S.beam / 2;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
    if (o.alpha != null) g.globalAlpha = o.alpha;
    if (o.sink) g.scale(1 - o.sink * 0.3, 1 - o.sink * 0.3);
    g.fillStyle = 'rgba(0,16,32,0.28)'; g.save(); g.translate(3, 4); hull(g, L + 1, B + 1); g.fill(); g.restore();
    hull(g, L, B); g.fillStyle = o.flash ? '#ffffff' : S.hull; g.fill();
    g.lineWidth = 1; g.strokeStyle = G.shade(S.hull, -0.45); g.stroke();
    if (S.trim) { g.strokeStyle = S.trim; hull(g, L - 1.5, B - 1.5); g.stroke(); }
    g.save(); hull(g, L - 3, B - 2.6); g.fillStyle = o.flash ? '#ffffff' : S.deck; g.fill(); g.clip();
    g.fillStyle = G.shade(S.deck, -0.18);
    for (let yy = -B + 2; yy < B; yy += 3) g.fillRect(-L, Math.round(yy), S.len, 1);
    g.fillStyle = G.shade(S.deck, -0.3); g.fillRect(-L + 2, -B, 6, S.beam);
    g.restore();
    // cannoni sui fianchi
    const n = S.guns || 1;
    for (let i = 0; i < n; i++) {
      const px = -L * 0.45 + (n === 1 ? L * 0.35 : i * (L * 0.95) / (n - 1));
      g.fillStyle = '#141418'; g.fillRect(Math.round(px), Math.round(-B - 1), 3, 2); g.fillRect(Math.round(px), Math.round(B - 1), 3, 2);
    }
    // alberi e vele
    const m = S.masts || 1, bow = 3 + (o.sail != null ? o.sail : 0.6) * 4;
    for (let i = 0; i < m; i++) {
      const mx = m === 1 ? L * 0.1 : L * 0.42 - i * (L * 1.0) / (m - 1);
      const w = B * (i === 0 && m > 1 ? 1.35 : 1.6);
      g.fillStyle = o.flash ? '#ffffff' : S.sail;
      g.beginPath(); g.moveTo(mx, -w); g.quadraticCurveTo(mx + bow, 0, mx, w); g.lineTo(mx - 3, w * 0.94); g.quadraticCurveTo(mx - 3 + bow, 0, mx - 3, -w * 0.94); g.closePath(); g.fill();
      g.strokeStyle = G.shade(S.sail, -0.35); g.stroke();
      if (S.sail2) { g.fillStyle = S.sail2; g.fillRect(Math.round(mx - 2 + bow * 0.5), -2, 2, 4); }
      if (S.patch && i === 0) { g.fillStyle = '#b8a070'; g.fillRect(Math.round(mx - 2 + bow * 0.4), Math.round(-w * 0.6), 2, 3); }
      g.fillStyle = '#2a1a10'; g.fillRect(Math.round(mx - 2), -1, 2, 2);
    }
    // bandiera a poppa
    const fl = Math.sin((o.t || 0) * 8) * 1.5;
    g.fillStyle = S.flag || S.sail2 || '#111'; g.fillRect(Math.round(-L - 5), Math.round(-1 + fl * 0.3), 5, 3);
    g.restore();
  };

  // isole / iceberg / scogli pre-disegnati
  G.makeIsland = function (r, seed, kind) {
    const rnd = G.rng(seed), pad = Math.ceil(r * 0.5) + 4, S = Math.ceil(r * 2 + pad * 2);
    const cc = G.canvas(S, S), c = cc[0], x = cc[1], cx = S / 2, cy = S / 2;
    const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    const rr = (a, k) => r * k * (1 + 0.18 * Math.sin(3 * a + ph[0]) + 0.1 * Math.sin(5 * a + ph[1]) + 0.06 * Math.sin(8 * a + ph[2]));
    const blob = (k, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, d = rr(a, k); i ? x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.fill(); };
    if (kind === 'ice') {
      blob(1.22, 'rgba(180,230,255,0.35)'); blob(1.04, '#ffffff'); blob(1.0, '#d8eefa'); blob(0.75, '#eef8ff'); blob(0.45, '#c0e0f2');
      x.fillStyle = 'rgba(255,255,255,0.8)'; x.fillRect(cx - r * 0.3, cy - r * 0.4, r * 0.3, 2);
    } else if (kind === 'rock') {
      blob(1.35, 'rgba(255,255,255,0.25)'); blob(1.0, '#4a4a52'); blob(0.7, '#5e5e68'); blob(0.35, '#74747e');
    } else {
      blob(1.42, 'rgba(120,230,220,0.45)'); blob(1.16, 'rgba(255,255,255,0.55)'); blob(1.08, '#f0dca0'); blob(0.98, '#e2c684');
      blob(0.8, '#4a9a3e'); blob(0.6, '#3a8a34');
      for (let i = 0; i < 6; i++) { const a = rnd() * 6.28, d = rnd() * r * 0.5; x.fillStyle = '#2e6e2a'; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + rnd() * 4, 0, 6.28); x.fill(); }
      const np = Math.max(2, Math.floor(r / 9));
      for (let i = 0; i < np; i++) {
        const a = rnd() * 6.28, d = rnd() * r * 0.65, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d;
        x.strokeStyle = '#2a6a22'; x.lineWidth = 2;
        for (let j = 0; j < 6; j++) { const b = j * 1.047 + rnd(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * 7, py + Math.sin(b) * 7); x.stroke(); }
        x.fillStyle = '#5ab04a'; x.fillRect(px - 1, py - 1, 3, 3);
        x.fillStyle = '#6a4a2a'; x.fillRect(px, py, 1, 1);
      }
      if (rnd() < 0.5) { x.fillStyle = '#6a6a72'; x.beginPath(); x.arc(cx + r * 0.4, cy + r * 0.3, 4, 0, 6.28); x.fill(); }
    }
    return { c, size: S };
  };

  // tessera di onde
  const wt = G.canvas(128, 128), waveTile = wt[0], wx = wt[1];
  (function () {
    const r = G.rng(99);
    for (let i = 0; i < 26; i++) { wx.fillStyle = 'rgba(255,255,255,' + (0.12 + r() * 0.2).toFixed(2) + ')'; const x = Math.floor(r() * 124), y = Math.floor(r() * 126); wx.fillRect(x, y, 3 + Math.floor(r() * 4), 1); wx.fillRect(x + 1, y - 1, 2, 1); }
  })();
  G.drawSea = function (g, st, cx, cy, t) {
    g.fillStyle = st.deep; g.fillRect(0, 0, 480, 270);
    const gr = g.createLinearGradient(0, 0, 480, 270); gr.addColorStop(0, G.rgba(st.shallow, 0.18)); gr.addColorStop(1, G.rgba(st.deep, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 480, 270);
    for (let layer = 0; layer < 2; layer++) {
      const ox = ((-(cx) + t * (layer ? 7 : -5)) % 128 + 128) % 128 - 128;
      const oy = ((-(cy) + t * (layer ? 3 : 5)) % 128 + 128) % 128 - 128;
      g.globalAlpha = layer ? 0.55 : 0.9;
      for (let x = ox; x < 480; x += 128) for (let y = oy; y < 270; y += 128) g.drawImage(waveTile, Math.round(x + layer * 64), Math.round(y + layer * 40));
    }
    g.globalAlpha = 1;
  };
  G.SEATHEMES = {
    day: { deep: '#1a6fa8', shallow: '#3fc0d0', tint: null },
    dusk: { deep: '#3a3a78', shallow: '#e08a6a', tint: 'rgba(255,120,60,0.10)' },
    night: { deep: '#0e1a3a', shallow: '#2a4a7a', tint: 'rgba(10,10,40,0.35)' },
    storm: { deep: '#1a2a3a', shallow: '#3a5a6a', tint: 'rgba(20,20,40,0.35)', rain: true },
    ice: { deep: '#2a5a80', shallow: '#8ac8e8', tint: 'rgba(220,240,255,0.08)', snow: true },
    fog: { deep: '#2a3a44', shallow: '#5a7a80', tint: 'rgba(180,200,200,0.12)', fog: true },
    abyss: { deep: '#140a28', shallow: '#4a2a6a', tint: 'rgba(60,0,80,0.2)', rain: true }
  };
})(window.G);
