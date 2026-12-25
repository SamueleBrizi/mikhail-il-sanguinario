/* cine.js — scene dei filmati (prologo e finali) viste dall'alto, e sfondo animato del titolo e della carta nautica */
(function (G) {
  const T = 16;
  function smallMap(th, seed, withShip) {
    const m = new G.Gen.Map(38, 26), r = G.rng(seed), nz = G.Gen.noise(seed);
    const ry0 = 6, ry1 = withShip ? 17 : 19;
    for (let y = ry0; y < ry1; y++) for (let x = 5; x < 33; x++) m.set(x, y, 0);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const k = m.i(x, y);
      if (m.t[k] === 0) { m.f[k] = nz(x * 0.18 + 40, y * 0.18) > (th.fmix || 0.55) ? 1 : 0; continue; }
      let st = nz(x * 0.11, y * 0.11) > (th.wmix != null ? th.wmix : 0.55) ? 1 : 0;
      if (th.edge != null && (x < 3 || y < 3 || x > m.w - 4 || y > m.h - 4)) st = th.edge;
      let adj = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.get(x + dx, y + dy) === 0) adj = true;
      if (adj && th.rim) st = 2;
      if (withShip && y >= ry1) st = th.walls.indexOf('water') >= 0 ? th.walls.indexOf('water') : st;
      m.s[k] = st; const sty = st === 2 ? th.rim : th.walls[st]; m.t[k] = G.LOW_WALLS[sty] ? 2 : 1;
    }
    for (let k = 0; k < 120; k++) { const x = Math.floor(r() * m.w), y = Math.floor(r() * m.h); if (m.get(x, y) === 0) m.decals.push({ k: th.decals[Math.floor(r() * th.decals.length)], x: x * T + 6, y: y * T + 6, v: r() }); }
    if (th.dark) for (const x of [8, 18, 28]) { m.props.push({ k: 'walltorch', x, y: ry0 - 1, wall: true }); m.lights.push({ x: x * T + 8, y: (ry0 - 1) * T + 12, r: 80, c: th.light || '#ff9a40', kind: 'flame' }); }
    return m;
  }

  function Cine(sc) { this.t = 0; this.fx = new G.FX(); this.fx.top = true; this.set(sc); }
  Cine.prototype.set = function (sc) {
    this.sc = sc; this.th = G.THEMES[sc.theme];
    this.m = smallMap(this.th, 4242 + sc.theme.length * 7, sc.ship === 'side');
    this.art = G.renderMap(this.m, this.th, 77);
    this.actors = (sc.actors || []).map((a) => ({ look: G.LOOKS[a.look], x: 19 * T + (a.x - 240) * 1.3, y: 12.5 * T + (a.anim === 'kneel' ? 6 : 0), ang: (a.face || 1) > 0 ? 0 : Math.PI, anim: a.anim }));
  };
  Cine.prototype.update = function (dt) { this.t += dt; this.fx.update(dt); };
  Cine.prototype.draw = function (g) {
    const MW = this.m.w * T, MH = this.m.h * T;
    const cx = Math.round((MW - G.W) / 2 + Math.sin(this.t * 0.2) * 6), cy = Math.round(12.5 * T - G.H * (G.camFocus || 0.5) + (this.sc.ship ? 30 : 0));
    g.fillStyle = '#0a1a38'; g.fillRect(0, 0, G.W, G.H);
    g.drawImage(this.art.floor, -cx, -cy);
    G.drawWaterAnim(g, this.m, this.th, cx, cy, this.t);
    if (this.sc.ship === 'side') G.drawShip(g, 19 * T - cx, 20 * T - cy, Math.sin(this.t * 0.5) * 0.02, Object.assign({}, G.PLAYER_SHIPS[3], { len: 120, beam: 38, masts: 3, guns: 4 }), { t: this.t, sail: 0.4 });
    for (const a of this.actors) G.drawUnit(g, a.x - cx, a.y - cy, a.look, { ang: a.ang + (a.anim === 'kneel' ? 0.3 : 0), t: this.t + a.x, scale: a.anim === 'kneel' ? 0.9 : 1.15, atk: a.anim === 'heal' ? 'raise' : null, atkP: 0.5 });
    g.drawImage(this.art.over, -cx, -cy);
    G.drawFlames(g, this.m.lights, cx, cy, this.t);
    G.drawWeather(g, this.th.weather, cx, cy, this.t);
    if (this.th.tint) { g.fillStyle = this.th.tint; g.fillRect(0, 0, G.W, G.H); }
    const L = this.actors.map((a) => ({ x: a.x, y: a.y, r: 70, kind: 'player' }));
    G.drawLighting(g, this.th.dark ? this.th.dark * 0.8 : 0, this.m.lights, cx, cy, this.t, L);
  };
  Cine.prototype.drawTop = function (ctx) { this.fx.drawTexts(ctx, 0, 0); };
  G.Cine = Cine;

  // sfondo del titolo / carta nautica: mare al tramonto visto dall'alto con la nave del giocatore
  function Harbor() {
    this.t = 0; this.isl = [];
    const r = G.rng(91);
    for (let i = 0; i < 9; i++) { const rr = 26 + r() * 50; this.isl.push({ x: r() * 1400, y: r() * 900, r: rr, img: G.makeIsland(rr, Math.floor(r() * 9999), 'isle') }); }
    this.wakes = [];
  }
  Harbor.prototype.update = function (dt) {
    this.t += dt;
    const a = this.t * 0.12, x = 700 + Math.cos(a) * 260, y = 450 + Math.sin(a) * 170;
    this.ship = { x, y, a: a + Math.PI / 2 };
    if (Math.random() < 0.8) this.wakes.push({ x: x - Math.cos(this.ship.a) * 30, y: y - Math.sin(this.ship.a) * 30, t: 0 });
    for (let i = this.wakes.length - 1; i >= 0; i--) { this.wakes[i].t += dt; if (this.wakes[i].t > 2.2) this.wakes.splice(i, 1); }
  };
  Harbor.prototype.draw = function (g) {
    if (!this.ship) this.update(0);
    const cx = Math.round(this.ship.x - G.W / 2), cy = Math.round(this.ship.y - G.H * 0.74);
    G.drawSea(g, G.SEATHEMES.dusk, cx, cy, this.t);
    for (const w of this.wakes) { const k = w.t / 2.2; g.fillStyle = 'rgba(255,255,255,' + (0.45 * (1 - k)).toFixed(2) + ')'; g.fillRect(Math.round(w.x - cx), Math.round(w.y - cy), Math.round(2 + k * 10), 1); }
    for (const i of this.isl) g.drawImage(i.img.c, Math.round(i.x - cx - i.img.size / 2), Math.round(i.y - cy - i.img.size / 2));
    const tier = (G.Save.data && G.Save.data.ship.tier) || 1;
    G.drawShip(g, this.ship.x - cx, this.ship.y - cy, this.ship.a, G.PLAYER_SHIPS[tier], { t: this.t, sail: 0.8 });
    g.fillStyle = 'rgba(255,120,60,0.12)'; g.fillRect(0, 0, G.W, G.H);
    const v = g.createRadialGradient(G.W / 2, G.H / 2, Math.min(G.W, G.H) * 0.3, G.W / 2, G.H / 2, Math.max(G.W, G.H) * 0.7);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = v; g.fillRect(0, 0, G.W, G.H);
  };
  Harbor.prototype.drawTop = function () {};
  G.Harbor = Harbor;
})(window.G);
