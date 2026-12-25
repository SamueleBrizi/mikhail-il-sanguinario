/* fx.js — particelle, scie dei fendenti, numeri di danno, tremolio dello schermo, hit-stop */
(function (G) {
  function FX() { this.p = []; this.txt = []; this.sl = []; this.shakeT = 0; this.shakeA = 0; this.stop = 0; this.flash = 0; this.flashCol = '#ffffff'; this.banner = null; }
  const P = FX.prototype;

  // opt: {cols, spd:[a,b], life:[a,b], grav, size, ang, spread, drag, up, kind}
  P.burst = function (x, y, n, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = (o.ang != null ? o.ang : -Math.PI / 2) + (Math.random() - 0.5) * (o.spread != null ? o.spread : Math.PI * 2);
      const s = G.rnd(o.spd ? o.spd[0] : 30, o.spd ? o.spd[1] : 120);
      const life = G.rnd(o.life ? o.life[0] : 0.3, o.life ? o.life[1] : 0.7);
      let grav = o.grav != null ? o.grav : 300, drag = o.drag || 0;
      if (this.top && !o.keep) { grav = grav < 0 ? grav * 0.5 : 0; drag = Math.max(drag, 4); }
      this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (this.top ? 0 : (o.up || 0)), life, max: life, c: o.cols ? G.pick(o.cols) : '#ffffff', sz: o.size || 1, grav, drag, kind: o.kind || 'sq', bounce: o.bounce || 0, floor: o.floor });
      if (this.p.length > 700) this.p.shift();
    }
  };
  P.spark = function (x, y, dir, big) {
    this.burst(x, y, big ? 12 : 7, { cols: ['#ffffff', '#ffe08a', '#ffb040'], spd: [80, big ? 240 : 170], life: [0.12, 0.3], grav: 200, ang: dir > 0 ? 0 : Math.PI, spread: 1.8 });
  };
  P.blood = function (x, y, dir, n) {
    this.burst(x, y, n || 6, { cols: ['#c81e2a', '#9a1018', '#e83a3a'], spd: [60, 160], life: [0.3, 0.6], grav: 520, ang: dir > 0 ? -0.4 : Math.PI + 0.4, spread: 1.4, size: 2 });
  };
  P.dust = function (x, y, n, col) {
    this.burst(x, y, n || 6, { cols: [col || '#d8c8a8', '#b8a888'], spd: [10, 50], life: [0.25, 0.5], grav: -20, spread: Math.PI, ang: -Math.PI / 2, size: 2, drag: 3 });
  };
  P.smoke = function (x, y, n) {
    this.burst(x, y, n || 10, { cols: ['#9a9aa2', '#6a6a72', '#c8c8d0'], spd: [10, 60], life: [0.4, 0.9], grav: -40, size: 3, drag: 2, kind: 'puff' });
  };
  P.splash = function (x, y, n) {
    this.burst(x, y, n || 12, { cols: ['#ffffff', '#a8e0ff', '#6ab8e8'], spd: [40, 140], life: [0.3, 0.6], grav: 380, ang: -Math.PI / 2, spread: 1.6, size: 2 });
  };
  P.boom = function (x, y, s) {
    s = s || 1;
    this.burst(x, y, Math.round(18 * s), { cols: ['#fff6c0', '#ffd040', '#ff8a2a', '#e8401a'], spd: [40, 200 * s], life: [0.2, 0.5], grav: 60, size: 3, drag: 2, kind: 'puff' });
    this.burst(x, y, Math.round(12 * s), { cols: ['#3a3a40', '#5a5a62', '#7a7a82'], spd: [20, 90 * s], life: [0.5, 1.1], grav: -30, size: 4, drag: 2, kind: 'puff' });
    this.shake(4 * s, 0.25);
  };
  P.text = function (x, y, s, col, size, life) { this.txt.push({ x, y, s: String(s), c: col || '#ffffff', size: size || 9, t: 0, life: life || 0.8, vy: -40 }); };
  P.slash = function (o) { o.t = 0; o.life = o.life || 0.18; this.sl.push(o); };
  P.shake = function (a, t) { if (a >= this.shakeA || this.shakeT <= 0) { this.shakeA = a; this.shakeT = t || 0.2; } };
  P.hitstop = function (t) { this.stop = Math.max(this.stop, t); };
  P.say = function (str, col, t) { this.banner = { s: str, c: col || '#ffe08a', t: 0, life: t || 1.8 }; };

  P.update = function (dt) {
    for (let i = this.p.length - 1; i >= 0; i--) {
      const q = this.p[i];
      q.life -= dt; if (q.life <= 0) { this.p.splice(i, 1); continue; }
      q.vy += q.grav * dt;
      if (q.drag) { q.vx *= 1 - q.drag * dt; q.vy *= 1 - q.drag * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.floor != null && q.y > q.floor) { q.y = q.floor; q.vy *= -q.bounce; q.vx *= 0.6; }
    }
    for (let i = this.txt.length - 1; i >= 0; i--) { const q = this.txt[i]; q.t += dt; q.y += q.vy * dt; q.vy *= 1 - 3 * dt; if (q.t >= q.life) this.txt.splice(i, 1); }
    for (let i = this.sl.length - 1; i >= 0; i--) { const q = this.sl[i]; q.t += dt; if (q.follow) { q.x = q.follow.x + q.follow.w / 2 + (q.ox || 0) * q.face; q.y = q.follow.y + (q.oy || 0); } if (q.t >= q.life) this.sl.splice(i, 1); }
    if (this.shakeT > 0) this.shakeT -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.banner) { this.banner.t += dt; if (this.banner.t > this.banner.life) this.banner = null; }
  };
  P.offset = function () {
    if (this.shakeT <= 0) return [0, 0];
    const a = this.shakeA * Math.min(1, this.shakeT * 6);
    return [Math.round((Math.random() * 2 - 1) * a), Math.round((Math.random() * 2 - 1) * a)];
  };
  P.drawParticles = function (g, cx, cy) {
    for (const q of this.p) {
      const x = Math.round(q.x - cx), y = Math.round(q.y - cy);
      if (x < -8 || x > G.W + 8 || y < -8 || y > G.H + 8) continue;
      const k = q.life / q.max;
      if (q.kind === 'puff') { g.globalAlpha = Math.min(1, k * 1.4); const s = Math.max(1, Math.round(q.sz * (0.6 + (1 - k)))); g.fillStyle = q.c; g.fillRect(x - (s >> 1), y - (s >> 1), s, s); g.globalAlpha = 1; }
      else { g.fillStyle = q.c; const s = k < 0.4 && q.sz > 1 ? q.sz - 1 : q.sz; g.fillRect(x, y, s, s); }
    }
  };
  P.drawSlashes = function (g, cx, cy) {
    for (const s of this.sl) { const o = { ...s, x: s.x - cx, y: s.y - cy }; if (this.top) G.drawArc(g, o); else G.drawSlash(g, o); }
  };
  // testo nitido sul canvas grande
  P.drawTexts = function (ctx, cx, cy) {
    for (const q of this.txt) {
      const k = q.t / q.life; ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      const pop = q.t < 0.08 ? 1.4 - q.t * 5 : 1;
      G.txt(ctx, q.s, q.x - cx, q.y - cy, q.size * pop, q.c, 'center');
    }
    ctx.globalAlpha = 1;
    if (this.banner) {
      const b = this.banner, k = b.t / b.life;
      ctx.globalAlpha = k < 0.1 ? k * 10 : (k > 0.8 ? (1 - k) * 5 : 1);
      const sc = k < 0.1 ? 1.6 - k * 6 : 1;
      ctx.font = '24px ' + G.TFONT; const w = ctx.measureText(b.s).width;
      const fs = Math.min(22, 24 * (G.W - 40) / Math.max(1, w));
      G.txt(ctx, b.s, G.W / 2, G.H * 0.3, fs * sc, b.c, 'center', 'title');
      ctx.globalAlpha = 1;
    }
  };
  G.FX = FX;
})(window.G);
