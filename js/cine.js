/* cine.js — scene "filmato" (prologo, finali) e sfondo animato del titolo/mappa con la nave che solca il mare */
(function (G) {
  // scena statica con fondale del tema, una striscia di terreno e personaggi in posa
  function Cine(sc) { this.set(sc); this.t = 0; this.fx = new G.FX(); }
  Cine.prototype.set = function (sc) { this.sc = sc; this.key = sc.theme; this.ground = null; };
  Cine.prototype.update = function (dt) { this.t += dt; this.fx.update(dt); };
  Cine.prototype.draw = function (g) {
    const th = G.THEMES[this.key];
    G.drawBG(g, this.key, this.t * 8, this.t);
    if (this.sc.ship === 'side') {
      const bob = Math.sin(this.t * 1.5) * 1.5;
      G.shipSide(g, 370, 196 + bob, 1.25, '#3a2214', '#e6dcc2', '#2a1a10', [-14, 4, 20]);
    }
    const K = G.GROUND[th.ground] || G.GROUND.wood, gy = 188;
    g.fillStyle = K.body; g.fillRect(0, gy, G.W, G.H - gy);
    g.fillStyle = K.top; g.fillRect(0, gy, G.W, 5); g.fillStyle = K.top2; g.fillRect(0, gy + 4, G.W, 2); g.fillStyle = K.edge; g.fillRect(0, gy + 6, G.W, 1);
    g.fillStyle = K.body2; for (let x = 0; x < G.W; x += 16) g.fillRect(x, gy + 10 + (x % 32 ? 4 : 0), 16, 1);
    for (const a of this.sc.actors || []) {
      G.drawChar(g, 240 + (a.x - 240) * 1.5, gy, G.LOOKS[a.look], { anim: a.anim || 'idle', t: this.t + a.x * 0.01, face: a.face || 1, scale: 1.7 });
    }
    G.drawWeather(g, th.weather, this.t * 8, this.t);
    const lights = [{ x: G.W / 2, y: 150, r: 260, kind: 'player' }];
    G.drawLighting(g, th.dark ? th.dark * 0.7 : 0, lights, 0, 0, this.t);
    G.drawForeground(g, th, this.t * 8);
  };
  Cine.prototype.drawTop = function (ctx) { this.fx.drawTexts(ctx, 0, 0); };
  G.Cine = Cine;

  // sfondo del titolo / mappa: mare al tramonto, isole, la nave attuale del giocatore
  function Harbor() { this.t = 0; this.birds = []; for (let i = 0; i < 5; i++) this.birds.push({ x: Math.random() * 480, y: 30 + Math.random() * 60, s: 12 + Math.random() * 10 }); }
  Harbor.prototype.update = function (dt) { this.t += dt; for (const b of this.birds) { b.x += b.s * dt; if (b.x > 500) b.x = -20; } };
  Harbor.prototype.draw = function (g) {
    const key = 'deck_dusk', th = G.THEMES[key], bg = G.getBG(key);
    g.drawImage(bg.sky, 0, 0);
    const hz = 172;
    const gr = g.createLinearGradient(0, hz, 0, 270); gr.addColorStop(0, '#7a4a6a'); gr.addColorStop(0.3, '#3a2a5a'); gr.addColorStop(1, '#101030');
    g.fillStyle = gr; g.fillRect(0, hz, 480, 270 - hz);
    // riflesso del sole
    for (let y = hz + 2; y < 270; y += 3) { const w = 30 + (y - hz) * 0.9, a = 0.5 - (y - hz) / 260; g.fillStyle = 'rgba(255,190,120,' + Math.max(0, a).toFixed(2) + ')'; g.fillRect(240 - w / 2 + Math.sin(this.t * 2 + y) * 3, y, w, 1); }
    g.fillStyle = 'rgba(255,220,180,0.5)';
    for (let i = 0; i < 40; i++) { const x = ((i * 97 + this.t * (6 + i % 4)) % 480), y = hz + 4 + (i * 37) % 90; g.fillRect(Math.round(x), y, 2 + i % 3, 1); }
    // isole lontane
    g.fillStyle = '#2a1830';
    g.beginPath(); g.ellipse(70, hz, 70, 16, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(420, hz, 50, 10, 0, Math.PI, 0); g.fill();
    for (let i = 0; i < 3; i++) { const px = 40 + i * 22; g.fillRect(px, hz - 26 - i * 3, 2, 14 + i * 3); g.fillRect(px - 6, hz - 28 - i * 3, 14, 2); }
    // nave del giocatore
    const tier = (G.Save.data && G.Save.data.ship.tier) || 1, Ps = G.PLAYER_SHIPS[tier];
    const bob = Math.sin(this.t * 1.4) * 2, sx = 240 + Math.sin(this.t * 0.2) * 20;
    g.save(); g.translate(sx, 222 + bob); g.rotate(Math.sin(this.t * 1.4 + 1) * 0.03);
    G.shipSide(g, 0, 0, 1.2 + tier * 0.15, Ps.hull, Ps.sail, '#1a0e08', tier === 1 ? [0] : tier === 2 ? [-10, 12] : [-14, 4, 20]);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 6; i++) g.fillRect(sx - 40 + i * 14 + Math.sin(this.t * 3 + i) * 2, 226 + bob, 8, 1);
    // gabbiani
    g.strokeStyle = '#1a1020'; g.lineWidth = 1;
    for (const b of this.birds) { const f = Math.sin(this.t * 8 + b.x) * 2; g.beginPath(); g.moveTo(b.x - 4, b.y + f); g.lineTo(b.x, b.y); g.lineTo(b.x + 4, b.y + f); g.stroke(); }
    // vignettatura
    const v = g.createRadialGradient(240, 135, 140, 240, 135, 300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = v; g.fillRect(0, 0, 480, 270);
  };
  Harbor.prototype.drawTop = function () {};
  G.Harbor = Harbor;
})(window.G);
