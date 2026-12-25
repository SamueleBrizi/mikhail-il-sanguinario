/* sea.js — battaglie navali viste dall'alto: guida della nave, bordate dai fianchi, IA delle navi nemiche,
   isole, iceberg, scogli, gorghi, tempesta, obiettivi (affondare, resistere, fuggire, raggiungere, boss) */
(function (G) {
  function Sea(game, level, stage) {
    const d = this.d = Object.assign({}, level, stage || {}); delete d.stages;
    this.game = game; this.L = level; this.st = G.SEATHEMES[d.sea || 'day']; this.fx = new G.FX(); this.fx.top = true; this.t = 0;
    this.WW = d.ww || 1800; this.WH = d.wh || 1150;
    this.rng = G.rng((level.seed || level.id) * 131 + (stage ? 7 : 0));
    this.islands = []; this.balls = []; this.ships = []; this.loot = []; this.whirls = []; this.strikes = []; this.wakes = [];
    this.coins = 0; this.result = null; this.resT = 0; this.lock = 1.0; this.wave = 0; this.waveDelay = 0; this.spawnT = 3;
    this.timer = d.time || 0; this.lightT = 3; this.hurtV = 0;
    const ps = G.Save.ch === 2 && G.Yard ? G.Yard.stats(G.Save.data.ship2) : G.playerShip(G.Save.data.ship);
    this.P = { x: 170, y: this.WH / 2, a: 0, v: 30, vx: 0, vy: 0, hp: ps.hp, max: ps.hp, D: ps, S: ps, team: 'p', rl: [0, 0], boost: 0, boostCD: 0, flash: 0, sink: 0, ramCD: 0, ammoI: 0 };
    this.mats = {};
    this.genWorld();
    this.cam = { x: G.clamp(this.P.x - G.W / 2, 0, this.WW - G.W), y: G.clamp(this.P.y - G.H / 2, 0, Math.max(0, this.WH - G.H)) };
    if (d.mode === 'sink') this.spawnWave();
    if (d.mode === 'boss') {
      // nave boss: il Requiem nel primo capitolo, altre navi nel secondo (bossShip/bossFaction nel livello)
      const bt = d.bossShip || 'requiem', bf = d.bossFaction || 'requiem', BS = G.ENEMY_SHIPS[bt];
      const b = this.makeShip(bt, bf, this.WW - 300, this.WH / 2); b.boss = true; this.boss = b;
      b.hp = b.max = BS.hp * (d.bossShip ? 1 + ((this.L.dl || this.L.id) - 1) * 0.008 : 1); this.fx.say(BS.name.toUpperCase(), '#c0c4cc', 2.2); G.Audio.play('roar');
    }
    if (d.mode === 'escape') {
      const ct = d.chaser || 'requiem', b = this.makeShip(ct, d.chaserFaction || 'requiem', -120, this.WH / 2 + 60); b.inv = true; b.chaser = true; this.boss = b; b.D = Object.assign({}, b.D, { spd: 62 });
      this.fx.say(d.chaser ? 'FUGGI! ' + G.ENEMY_SHIPS[ct].name.toUpperCase() + '!' : 'FUGGI DAL REQUIEM!', '#c0c4cc', 2.2); G.Audio.play('roar');
    }
    if (d.mode === 'survive') this.fx.say('RESISTI!', '#ffe08a', 1.8);
    this.tut = d.tutorial ? 0 : -1;
  }
  const P = Sea.prototype;

  P.genWorld = function () {
    const d = this.d, r = this.rng, P0 = this.P;
    const place = (rad, kind, n) => {
      for (let i = 0; i < n; i++) {
        for (let tries = 0; tries < 40; tries++) {
          const x = 120 + r() * (this.WW - 240), y = 100 + r() * (this.WH - 200);
          if (G.dist(x, y, P0.x, P0.y) < 200 + rad) continue;
          if (this.target && G.dist(x, y, this.target.x, this.target.y) < 120) continue;
          if (this.islands.some((s) => G.dist(x, y, s.x, s.y) < s.r + rad + 50)) continue;
          const rr = rad * (0.6 + r() * 0.6);
          const img = G.makeIsland(rr, Math.floor(r() * 99999), kind);
          this.islands.push({ x, y, r: rr, kind, img }); break;
        }
      }
    };
    if (d.mode === 'reach') this.target = { x: this.WW - 140, y: 200 + r() * (this.WH - 400) };
    place(62, 'isle', d.islands || 0);
    place(30, 'ice', d.icebergs || 0);
    place(14, 'rock', d.rocks || 0);
    for (let i = 0; i < (d.whirl || 0); i++) {
      const x = 400 + r() * (this.WW - 700), y = 120 + r() * (this.WH - 240);
      if (this.islands.some((s) => G.dist(x, y, s.x, s.y) < s.r + 80)) { i--; if (r() < 0.1) break; continue; }
      this.whirls.push({ x, y, r: 48 });
    }
  };

  P.makeShip = function (type, faction, x, y) {
    if (type.indexOf(':') > 0) { const sp = type.split(':'); type = sp[0]; faction = sp[1]; }
    const D = G.ENEMY_SHIPS[type], col = G.SHIP_COLORS[faction] || G.SHIP_COLORS.contrabbandieri;
    const hm = 1 + ((this.L.dl || this.L.id) - 1) * 0.03;
    const s = { x, y, a: Math.atan2(this.P.y - y, this.P.x - x), v: D.spd * 0.6, vx: 0, vy: 0, hp: D.hp * hm, max: D.hp * hm, D,
      S: { len: D.len, beam: D.beam, hull: col.hull, deck: col.deck, sail: col.sail, sail2: col.sail2, masts: D.masts, guns: D.guns, flag: col.flag, trim: D.boss ? '#c0c4cc' : null },
      team: 'e', rl: [G.rnd(0.8, 2), G.rnd(0.8, 2)], flash: 0, sink: 0, dead: false, faction, ringT: 6, side: Math.random() < 0.5 ? 1 : -1, ramCD: 0 };
    this.ships.push(s); return s;
  };
  P.spawnPos = function () {
    const P0 = this.P;
    for (let k = 0; k < 30; k++) {
      const a = Math.random() * Math.PI * 2, dd = 380 + Math.random() * 120;
      const x = G.clamp(P0.x + Math.cos(a) * dd, 60, this.WW - 60), y = G.clamp(P0.y + Math.sin(a) * dd, 60, this.WH - 60);
      if (G.dist(x, y, P0.x, P0.y) < 260) continue;
      if (this.islands.some((s) => G.dist(x, y, s.x, s.y) < s.r + 50)) continue;
      return [x, y];
    }
    return [this.WW - 100, 100];
  };
  P.spawnWave = function () {
    const list = this.d.waves[this.wave] || [];
    for (const t of list) { const pos = this.spawnPos(); this.makeShip(t, this.d.faction, pos[0], pos[1]); }
    if (this.wave > 0) this.fx.say('ONDATA ' + (this.wave + 1), '#ffe08a', 1.3);
  };
  P.alive = function () { return this.ships.filter((s) => !s.dead && !s.inv); };

  // ---------------- aggiornamento ----------------
  P.update = function (dt) {
    const I = G.Input;
    if (I.hit('pause')) { this.game.pause(); return; }
    if (this.fx.stop > 0) { this.fx.stop -= dt; return; }
    this.t += dt; if (this.lock > 0) this.lock -= dt; if (this.hurtV > 0) this.hurtV -= dt;
    if (this.result) { this.resT -= dt; if (this.resT <= 0) this.finished = this.result; }
    this.updatePlayer(dt, I);
    for (const s of this.ships) this.updateEnemy(s, dt);
    this.collideShips(dt);
    this.updateBalls(dt); this.updateLoot(dt); this.updateHazards(dt); this.updateGoal(dt);
    for (let i = this.wakes.length - 1; i >= 0; i--) { const w = this.wakes[i]; w.t += dt; if (w.t > w.life) this.wakes.splice(i, 1); }
    this.fx.update(dt);
    const P0 = this.P, lx = Math.cos(P0.a) * P0.v * 0.7, ly = Math.sin(P0.a) * P0.v * 0.7;
    const tx = G.clamp(P0.x + lx - G.W / 2, 0, this.WW - G.W), ty = G.clamp(P0.y + ly - G.H * (G.camFocus || 0.5), 0, this.WH - G.H);
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 3); this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 3);
    if (this.tut >= 0) this.tutorial();
  };
  P.tutorial = function () {
    const L = G.Input.label, steps = [
      [1.2, (G.Input.touch ? 'Guida la nave con la levetta' : 'Gira con ← →, vele piene con ↑')],
      [6, 'FUOCO (' + L('fire') + '): i cannoni sparano dai FIANCHI!'],
      [12, 'VENTO (' + L('boost') + '): scatto di velocità'],
      [18, 'Colpi a segno caricano la FURIA: BORDATA (' + L('broad') + ') spara in cerchio']];
    if (this.tut < steps.length && this.t > steps[this.tut][0]) { this.fx.say(steps[this.tut][1], '#fbefd5', 4); this.tut++; }
  };

  P.updatePlayer = function (dt, I) {
    const P0 = this.P, D = P0.D;
    if (P0.dead) { P0.sink += dt * 0.4; return; }
    let turn = 0, thr = 0.55;
    if (I.stick.on) {
      const mag = Math.hypot(I.sx, I.sy);
      if (mag > 0.25) { const ta = Math.atan2(I.sy, I.sx), da = G.angDiff(P0.a, ta); turn = G.clamp(da * 2.2, -1, 1); thr = 0.3 + 0.7 * Math.min(1, mag); }
    } else {
      turn = I.ax; if (I.down('up')) thr = 1; else if (I.down('down')) thr = 0.08;
    }
    if (this.lock > 0 || this.result) { turn = 0; thr = 0.4; }
    if (P0.boostCD > 0) P0.boostCD -= dt; if (P0.boost > 0) P0.boost -= dt;
    if (I.hit('dash') && P0.boostCD <= 0 && !this.result) { P0.boost = 1.1; P0.boostCD = 3.2; G.Audio.play('dash'); this.fx.text(P0.x, P0.y - 20, 'VENTO IN POPPA!', '#bfe9f5', 8, 0.8); }
    const vmax = D.spd * thr * (P0.boost > 0 ? 1.75 : 1);
    P0.v = G.approach(P0.v, vmax, (P0.v < vmax ? 75 : 45) * dt);
    P0.a += turn * D.turn * dt * (0.45 + 0.55 * Math.min(1, P0.v / D.spd));
    this.moveShip(P0, dt);
    for (let k = 0; k < 2; k++) if (P0.rl[k] > 0) P0.rl[k] -= dt;
    if (P0.flash > 0) P0.flash -= dt;
    if (D.repair && !this.result && P0.hp < P0.max) P0.hp = Math.min(P0.max, P0.hp + D.repair * dt);
    if (!this.result && this.lock <= 0) {
      if (I.down('attack')) {
        let fired = false;
        for (let k = 0; k < 2; k++) if (P0.rl[k] <= 0) { this.broadside(P0, k ? 1 : -1, D.dmg, this.shotOpt()); P0.rl[k] = D.reload; fired = true; }
        if (fired) { this.fx.shake(2, 0.15); G.Audio.play('cannon'); this.sternShot(P0); }
      }
      if (I.hit('swap') && D.ammo && D.ammo.length > 1) {
        P0.ammoI = (P0.ammoI + 1) % D.ammo.length;
        const A = G.Yard.AMMO[D.ammo[P0.ammoI]]; this.fx.text(P0.x, P0.y - 22, A.name.toUpperCase(), A.col === '#141418' ? '#ffffff' : A.col, 8, 0.9); G.Audio.play('select');
      }
      if (I.hit('special')) {
        if (this.game.furia >= 40) {
          this.game.furia -= 40; G.Audio.play('cannon'); G.Audio.play('special'); this.fx.shake(4, 0.3);
          const n = 16;
          for (let i = 0; i < n; i++) { const a = P0.a + i / n * Math.PI * 2; this.ball(P0, P0.x + Math.cos(a) * 12, P0.y + Math.sin(a) * 12, a, D.dmg * 1.1); }
          this.fx.text(P0.x, P0.y - 24, 'BORDATA!', '#ffb040', 10, 0.9);
        } else this.fx.text(P0.x, P0.y - 20, 'FURIA INSUFFICIENTE', '#ff9a6a', 7, 0.6);
      }
    }
  };
  P.moveShip = function (s, dt) {
    s.vx = Math.cos(s.a) * s.v; s.vy = Math.sin(s.a) * s.v;
    let wx = 0, wy = 0;
    if (this.d.sea === 'storm') { wx = 10 + Math.sin(this.t * 0.3) * 8; wy = 6; }
    s.x += (s.vx + wx) * dt; s.y += (s.vy + wy) * dt;
    if (s.ramCD > 0) s.ramCD -= dt;
    const R = s.D ? s.D.len * 0.32 : 14;
    for (const isl of this.islands) {
      const d = G.dist(s.x, s.y, isl.x, isl.y), min = isl.r * 0.92 + R * 0.6;
      if (d < min) {
        const nx = (s.x - isl.x) / (d || 1), ny = (s.y - isl.y) / (d || 1);
        s.x = isl.x + nx * min; s.y = isl.y + ny * min;
        if (s.v > 35 && s.ramCD <= 0) { this.damage(s, isl.kind === 'rock' || isl.kind === 'ice' ? 8 : 4, null); s.ramCD = 0.6; this.fx.burst(s.x - nx * R * 0.5, s.y - ny * R * 0.5, 8, { cols: ['#7a5030', '#c8a070', '#ffffff'], spd: [30, 90], life: [0.3, 0.6], grav: 0, drag: 2 }); }
        s.v *= 0.5;
      }
    }
    if (!s.chaser) { s.x = G.clamp(s.x, 30, this.WW - 30); s.y = G.clamp(s.y, 30, this.WH - 30); }
    if (Math.random() < 0.8 && s.v > 10 && !s.dead) {
      const L = s.S.len / 2;
      this.wakes.push({ x: s.x - Math.cos(s.a) * L + G.rnd(-2, 2), y: s.y - Math.sin(s.a) * L + G.rnd(-2, 2), t: 0, life: 1.2 + s.v / 80, w: s.S.beam * 0.5 });
      if (s.boost > 0) this.wakes.push({ x: s.x + G.rnd(-4, 4), y: s.y + G.rnd(-4, 4), t: 0, life: 0.6, w: s.S.beam });
    }
  };
  // munizioni e tipo di cannoni della nave del giocatore (Capitolo II)
  P.shotOpt = function () {
    const D = this.P.D; if (!D.ammo) return null;
    return { sp: D.ballSp, life: D.ballLife, aoe: D.aoe, ammo: D.ammo[this.P.ammoI] || 'palla' };
  };
  P.sternShot = function (s) {
    const D = s.D; if (!D.stern || D.stern === 'none') return;
    const a = s.a + Math.PI, L = s.S.len / 2, x = s.x - Math.cos(s.a) * L, y = s.y - Math.sin(s.a) * L;
    if (D.stern === 'cannone') this.ball(s, x, y, a, D.dmg * 1.2, { sp: 250, life: 1.3, ammo: 'palla' });
    else this.ball(s, x, y, a, D.dmg * 1.3, { sp: 90, life: 0.9, aoe: 34, ammo: 'palla' });
  };
  P.broadside = function (s, side, dmg, opt) {
    const n = s.S.guns || 1, L = s.S.len / 2, B = s.S.beam / 2, pa = s.a + side * Math.PI / 2;
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? L * 0.1 : -L * 0.45 + i * (L * 0.9) / (n - 1);
      const x = s.x + Math.cos(s.a) * off + Math.cos(pa) * B, y = s.y + Math.sin(s.a) * off + Math.sin(pa) * B;
      if (opt && opt.ammo === 'mitraglia') { for (let j = -1; j <= 1; j++) this.ball(s, x, y, pa + j * 0.16 + G.rnd(-0.04, 0.04), dmg * 0.45, opt); }
      else this.ball(s, x, y, pa + G.rnd(-0.06, 0.06), dmg * (opt && opt.ammo === 'catena' ? 0.55 : opt && opt.ammo === 'fuoco' ? 0.7 : 1), opt);
      this.fx.burst(x, y, 5, { cols: ['#fff6c0', '#ffb040', '#c8c8d0'], spd: [20, 70], life: [0.1, 0.3], ang: pa, spread: 0.8, grav: 0, drag: 3 });
      this.fx.burst(x, y, 4, { cols: ['#9a9aa2', '#c8c8d0'], spd: [10, 30], life: [0.5, 1], ang: pa, spread: 1.2, grav: 0, size: 3, drag: 2, kind: 'puff' });
    }
  };
  P.ball = function (s, x, y, a, dmg, opt) {
    const sp = (opt && opt.sp) || 235, life = (opt && opt.life) || 1.15;
    this.balls.push({ x, y, vx: Math.cos(a) * sp + s.vx * 0.5, vy: Math.sin(a) * sp + s.vy * 0.5, life, max: life, team: s.team, dmg, src: s,
      ammo: opt ? opt.ammo : null, aoe: opt ? opt.aoe : 0 });
  };
  // effetti delle munizioni speciali e delle esplosioni ad area
  P.ballHit = function (b, s) {
    if (b.ammo === 'catena') { s.slowT = 3; this.fx.text(s.x, s.y - 26, 'VELE STRAPPATE!', '#c8c8d0', 7, 0.7); }
    if (b.ammo === 'fuoco') s.burnT = 4;
  };
  P.explode = function (b) {
    this.fx.boom(b.x, b.y, 0.6); if (this.near(b.x, b.y)) G.Audio.play('boom');
    for (const s of [this.P].concat(this.ships)) if (!s.dead && s.team !== b.team && G.dist(s.x, s.y, b.x, b.y) < b.aoe + s.S.len * 0.3) { this.damage(s, b.dmg, b); this.ballHit(b, s); }
  };
  function inShip(s, x, y) {
    const dx = x - s.x, dy = y - s.y, c = Math.cos(-s.a), sn = Math.sin(-s.a);
    const lx = dx * c - dy * sn, ly = dx * sn + dy * c, L = s.S.len / 2, B = s.S.beam / 2 + 2;
    return (lx * lx) / (L * L) + (ly * ly) / (B * B) <= 1;
  }
  P.updateBalls = function (dt) {
    const all = [this.P].concat(this.ships);
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i]; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      let gone = false;
      if (b.life <= 0) { if (b.aoe) this.explode(b); else { this.fx.splash(b.x, b.y, 8); if (this.near(b.x, b.y)) G.Audio.play('splash'); } gone = true; }
      else {
        for (const isl of this.islands) if (G.dist(b.x, b.y, isl.x, isl.y) < isl.r * 0.85) { this.fx.burst(b.x, b.y, 6, { cols: isl.kind === 'ice' ? ['#ffffff', '#c8e8fa'] : ['#c8a070', '#7a6a50'], spd: [20, 70], life: [0.2, 0.5], grav: 0, drag: 2 }); gone = true; break; }
        if (!gone) for (const s of all) {
          if (s.dead || s.team === b.team) continue;
          if (inShip(s, b.x, b.y)) { if (b.aoe) this.explode(b); else { this.damage(s, b.dmg, b); this.ballHit(b, s); } gone = true; break; }
        }
      }
      if (gone) this.balls.splice(i, 1);
    }
  };
  P.near = function (x, y) { return x > this.cam.x - 40 && x < this.cam.x + G.W + 40 && y > this.cam.y - 40 && y < this.cam.y + G.H + 40; };
  P.damage = function (s, dmg, src) {
    if (s.dead) return;
    const isP = s === this.P;
    if (s.inv) { this.fx.spark(s.x, s.y, 1, false); if (!this.invMsg) { this.invMsg = 1; this.fx.text(s.x, s.y - 30, 'INAFFONDABILE! SCAPPA!', '#c0c4cc', 9, 1.5); } return; }
    if (isP) dmg *= (1 + ((this.L.dl || this.L.id) - 1) * 0.012) * (1 - (s.D.armor || 0));
    s.hp -= dmg; s.flash = 0.1;
    this.fx.burst(src ? src.x : s.x, src ? src.y : s.y, 10, { cols: ['#7a5030', '#a8784a', '#5a3a20'], spd: [40, 130], life: [0.3, 0.7], grav: 0, drag: 2.5, size: 2 });
    this.fx.burst(src ? src.x : s.x, src ? src.y : s.y, 5, { cols: ['#fff6c0', '#ffb040', '#e8401a'], spd: [20, 60], life: [0.15, 0.35], grav: 0, size: 2, kind: 'puff' });
    if (isP) { this.fx.shake(3, 0.2); this.hurtV = 0.3; G.Audio.play('hurt'); this.fx.text(s.x, s.y - 16, '-' + Math.round(dmg), '#ff5a4a', 8, 0.7); }
    else { G.Audio.play('hit'); this.fx.text(s.x, s.y - 14, Math.round(dmg), '#ffffff', 8, 0.6); this.game.furia = Math.min(100, this.game.furia + 5 * (this.P.D.furiaMul || 1)); }
    if (s.hp <= 0) this.sinkShip(s);
  };
  P.sinkShip = function (s) {
    s.hp = 0; s.dead = true; s.sink = 0;
    this.fx.boom(s.x, s.y, s.boss ? 2.2 : 1.2); G.Audio.play('boom');
    if (s === this.P) { this.result = 'lose'; this.resT = 2.2; G.Audio.play('lose'); this.fx.say('LA NAVE AFFONDA...', '#ff6a5a', 2); return; }
    const n = s.boss ? 8 : 2 + Math.floor(Math.random() * 2);
    const per = Math.round(s.D.coins / n);
    for (let i = 0; i < n; i++) this.loot.push({ x: s.x + G.rnd(-20, 20), y: s.y + G.rnd(-20, 20), vx: G.rnd(-30, 30), vy: G.rnd(-30, 30), val: per, t: 0, heal: i === 0 });
    // Capitolo II: dai relitti si recuperano materiali per il cantiere
    if (G.Save.ch === 2) { const ks = Object.keys(G.Yard.MATS), nm = s.boss ? 5 : 1 + (Math.random() < 0.6 ? 1 : 0); for (let i = 0; i < nm; i++) this.loot.push({ x: s.x + G.rnd(-24, 24), y: s.y + G.rnd(-24, 24), vx: G.rnd(-30, 30), vy: G.rnd(-30, 30), val: 0, mat: ks[Math.floor(Math.random() * ks.length)], t: 0 }); }
    this.fx.text(s.x, s.y - 20, 'AFFONDATA!', '#ffe08a', 10, 1);
  };

  // ---------------- IA navi nemiche ----------------
  P.updateEnemy = function (s, dt) {
    if (s.flash > 0) s.flash -= dt;
    if (s.dead) { s.sink += dt * 0.45; if (Math.random() < 0.3) this.fx.burst(s.x + G.rnd(-10, 10), s.y + G.rnd(-10, 10), 1, { cols: ['#ffffff', '#a8e0ff'], spd: [5, 20], life: [0.3, 0.7], grav: 0 }); return; }
    const P0 = this.P, D = s.D;
    const dx = P0.x - s.x, dy = P0.y - s.y, d = Math.hypot(dx, dy), toP = Math.atan2(dy, dx);
    let desired;
    if (P0.dead) desired = s.a + 0.3;
    else if (s.chaser) desired = toP + Math.sin(this.t * 0.7) * 0.3;
    else if (d > 230) desired = toP;
    else {
      const rel = G.angDiff(s.a, toP);
      if (Math.abs(Math.abs(rel) - Math.PI / 2) > 0.2) s.side = rel > 0 ? 1 : -1;
      desired = toP - s.side * Math.PI / 2 + (d < 120 ? -s.side * 0.5 : (d > 180 ? s.side * 0.3 : 0));
    }
    // evitare isole
    const ahead = 70;
    const ax = s.x + Math.cos(s.a) * ahead, ay = s.y + Math.sin(s.a) * ahead;
    for (const isl of this.islands) {
      if (G.dist(ax, ay, isl.x, isl.y) < isl.r + 30) { const cross = Math.cos(s.a) * (isl.y - s.y) - Math.sin(s.a) * (isl.x - s.x); desired = s.a - G.sign(cross) * 1.2; break; }
    }
    if (!s.chaser && (s.x < 80 || s.x > this.WW - 80 || s.y < 80 || s.y > this.WH - 80)) desired = Math.atan2(this.WH / 2 - s.y, this.WW / 2 - s.x);
    const da = G.angDiff(s.a, desired);
    s.a += G.clamp(da, -D.turn * dt, D.turn * dt);
    if (s.slowT > 0) s.slowT -= dt;
    if (s.burnT > 0) { s.burnT -= dt; s.hp -= 4 * dt; if (Math.random() < 0.4) this.fx.burst(s.x + G.rnd(-8, 8), s.y + G.rnd(-6, 6), 1, { cols: ['#ff6a1a', '#ffd040', '#5a5a5a'], spd: [5, 20], life: [0.3, 0.6], grav: 0, kind: 'puff', size: 2 }); if (s.hp <= 0) { this.sinkShip(s); return; } }
    s.v = G.approach(s.v, D.spd * (d > 230 || s.chaser ? 1 : 0.75) * (s.slowT > 0 ? 0.45 : 1), 40 * dt);
    this.moveShip(s, dt);
    // fuoco
    for (let k = 0; k < 2; k++) if (s.rl[k] > 0) s.rl[k] -= dt;
    if (!P0.dead && !this.result && d < 260 && this.lock <= 0) {
      const rel = G.angDiff(s.a, toP);
      for (const side of [-1, 1]) {
        const k = side > 0 ? 1 : 0;
        if (s.rl[k] <= 0 && Math.abs(rel - side * Math.PI / 2) < 0.5) {
          this.broadside(s, side, 6 + D.guns * 1.3); s.rl[k] = D.reload * (s.boss ? 0.9 : 1) + G.rnd(0, 0.6);
          if (this.near(s.x, s.y)) G.Audio.play('cannon');
        }
      }
    }
    if (s.boss || s.chaser) {
      s.ringT -= dt;
      if (s.ringT <= 0 && d < 320) {
        s.ringT = s.boss ? (s.hp < s.max * 0.5 ? 4.5 : 6.5) : 7;
        const n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + this.t; this.ball(s, s.x + Math.cos(a) * 20, s.y + Math.sin(a) * 20, a, 9); }
        G.Audio.play('cannon'); this.fx.text(s.x, s.y - 40, 'SALVA DEL REQUIEM!', '#c0c4cc', 8, 1);
      }
      if (s.boss && !s.esc1 && s.hp < s.max * 0.66) { s.esc1 = 1; this.escort(s); }
      if (s.boss && !s.esc2 && s.hp < s.max * 0.33) { s.esc2 = 1; this.escort(s); }
    }
  };
  P.escort = function (s) {
    for (let i = 0; i < 2; i++) { const pos = this.spawnPos(); this.makeShip(i ? 'brig' : 'sloop', this.d.bossFaction || 'requiem', pos[0], pos[1]); }
    this.fx.say('ARRIVA LA SCORTA!', '#c0c4cc', 1.5);
  };
  P.collideShips = function (dt) {
    const all = [this.P].concat(this.ships).filter((s) => !s.dead);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], d = G.dist(a.x, a.y, b.x, b.y), min = (a.S.len + b.S.len) * 0.3;
      if (d < min && d > 0) {
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, push = (min - d) / 2;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        if ((a === this.P || b === this.P) && this.P.ramCD <= 0 && this.P.v > 55) {
          const o = a === this.P ? b : a; this.P.ramCD = 0.8;
          const ram = this.P.D.ram || 0;
          this.damage(o, 18 + this.P.v * 0.15 + ram * (this.P.v / this.P.D.spd), null); if (!ram) this.damage(this.P, 5, null);
          this.fx.text(o.x, o.y - 24, 'SPERONATA!', '#ffb040', 9, 0.8); this.fx.shake(5, 0.3);
        }
      }
    }
  };
  P.updateLoot = function (dt) {
    const P0 = this.P;
    for (let i = this.loot.length - 1; i >= 0; i--) {
      const l = this.loot[i]; l.t += dt; l.x += l.vx * dt; l.y += l.vy * dt; l.vx *= 1 - dt; l.vy *= 1 - dt;
      const d = G.dist(l.x, l.y, P0.x, P0.y);
      if (d < 60 && !P0.dead) { l.x += (P0.x - l.x) * dt * 3; l.y += (P0.y - l.y) * dt * 3; }
      if (d < 22 && !P0.dead) {
        if (l.mat) { this.mats[l.mat] = (this.mats[l.mat] || 0) + 1; G.Audio.play('coin'); this.fx.text(l.x, l.y - 10, '+1 ' + G.Yard.MATS[l.mat].name.toUpperCase(), '#e8d8b0', 7, 0.9); }
        else { this.coins += l.val; G.Audio.play('coin'); this.fx.text(l.x, l.y - 10, '+' + l.val, '#f2c14e', 8, 0.7); }
        if (l.heal) { P0.hp = Math.min(P0.max, P0.hp + P0.max * 0.12); this.fx.text(l.x, l.y - 20, 'RIPARAZIONI', '#7aff8a', 7, 0.8); }
        this.loot.splice(i, 1);
      } else if (l.t > 30) this.loot.splice(i, 1);
    }
  };
  P.updateHazards = function (dt) {
    const P0 = this.P;
    for (const w of this.whirls) {
      for (const s of [P0].concat(this.ships)) {
        if (s.dead) continue;
        const d = G.dist(s.x, s.y, w.x, w.y);
        if (d < w.r * 2.4) {
          const k = 1 - d / (w.r * 2.4), a = Math.atan2(w.y - s.y, w.x - s.x);
          s.x += (Math.cos(a) * 60 + Math.cos(a + Math.PI / 2) * 50) * k * dt; s.y += (Math.sin(a) * 60 + Math.sin(a + Math.PI / 2) * 50) * k * dt;
          if (d < w.r * 0.5) { s.dot = (s.dot || 0) + dt; if (s.dot > 0.5) { s.dot = 0; this.damage(s, 6, null); } }
        }
      }
    }
    if (this.d.sea === 'storm' && !this.result) {
      this.lightT -= dt;
      if (this.lightT <= 0) {
        this.lightT = G.rnd(1.8, 3.2);
        const x = P0.x + G.rnd(-110, 110) + Math.cos(P0.a) * P0.v * 0.8, y = P0.y + G.rnd(-80, 80) + Math.sin(P0.a) * P0.v * 0.8;
        this.strikes.push({ x, y, t: 0, life: 1.0 });
      }
    }
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i]; s.t += dt;
      if (s.t >= s.life) {
        this.fx.flash = 0.18; this.fx.flashCol = '#ffffff'; G.Audio.play('thunder'); this.fx.shake(5, 0.3);
        this.fx.burst(s.x, s.y, 20, { cols: ['#ffffff', '#c8e8ff', '#fff6a0'], spd: [40, 160], life: [0.2, 0.5], grav: 0 });
        if (G.dist(s.x, s.y, P0.x, P0.y) < 36) this.damage(P0, 18, null);
        for (const e of this.ships) if (!e.dead && G.dist(s.x, s.y, e.x, e.y) < 36) this.damage(e, 18, null);
        this.strikes.splice(i, 1);
      }
    }
  };
  P.updateGoal = function (dt) {
    if (this.result) return;
    const d = this.d, P0 = this.P;
    if (d.mode === 'sink') {
      if (this.alive().length === 0) {
        if (this.waveDelay <= 0) this.waveDelay = 1.6;
        else { this.waveDelay -= dt; if (this.waveDelay <= 0) { this.wave++; if (this.wave < d.waves.length) this.spawnWave(); else this.win(); } }
      }
    } else if (d.mode === 'survive' || d.mode === 'escape') {
      this.timer -= dt;
      if (d.spawn) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = G.rnd(5, 8); if (this.alive().length < (d.max || 2)) { const pos = this.spawnPos(); this.makeShip(G.pick(d.spawn), d.faction, pos[0], pos[1]); } } }
      if (this.timer <= 0) { this.timer = 0; this.win(d.mode === 'escape' ? 'SEMINATO!' : 'CE L\'ABBIAMO FATTA!'); }
    } else if (d.mode === 'reach') {
      if (d.spawn) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = G.rnd(7, 10); if (this.alive().length < (d.max || 2)) { const pos = this.spawnPos(); this.makeShip(G.pick(d.spawn), d.faction, pos[0], pos[1]); } } }
      if (G.dist(P0.x, P0.y, this.target.x, this.target.y) < 50) this.win('USCITA TROVATA!');
    } else if (d.mode === 'boss') {
      if (this.boss.dead) this.win(d.bossShip ? G.ENEMY_SHIPS[d.bossShip].name.toUpperCase() + ' AFFONDA!' : 'IL REQUIEM AFFONDA!');
    }
  };
  P.win = function (msg) { this.result = 'win'; this.resT = 2.6; G.Audio.play('win'); this.fx.say(msg || 'VITTORIA NAVALE!', '#ffe08a', 2.4); };

  // ---------------- disegno ----------------
  P.draw = function (g) {
    const off = this.fx.offset(), cx = Math.round(this.cam.x) + off[0], cy = Math.round(this.cam.y) + off[1];
    this.cx = cx; this.cy = cy;
    G.drawSea(g, this.st, cx, cy, this.t);
    // bordo del mondo
    g.fillStyle = 'rgba(0,0,0,0.25)';
    if (cx < 30) g.fillRect(0, 0, 30 - cx, G.H); if (cx + G.W > this.WW - 30) g.fillRect(this.WW - 30 - cx, 0, G.W, G.H);
    if (cy < 30) g.fillRect(0, 0, G.W, 30 - cy); if (cy + G.H > this.WH - 30) g.fillRect(0, this.WH - 30 - cy, G.W, G.H);
    for (const w of this.whirls) {
      const x = w.x - cx, y = w.y - cy; if (x < -120 || x > 600 || y < -120 || y > 390) continue;
      g.strokeStyle = 'rgba(220,250,255,0.45)'; g.lineWidth = 2;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y, w.r * (0.3 + k * 0.25), this.t * 3 + k, this.t * 3 + k + 2.4); g.stroke(); }
      g.fillStyle = 'rgba(0,20,40,0.5)'; g.beginPath(); g.arc(x, y, w.r * 0.25, 0, Math.PI * 2); g.fill();
    }
    for (const w of this.wakes) {
      const k = w.t / w.life, x = Math.round(w.x - cx), y = Math.round(w.y - cy);
      if (x < -10 || x > G.W + 10 || y < -10 || y > G.H + 10) continue;
      g.fillStyle = 'rgba(255,255,255,' + (0.45 * (1 - k)).toFixed(2) + ')'; const s = Math.round(2 + k * w.w * 0.5); g.fillRect(x - (s >> 1), y, s, 1);
    }
    for (const isl of this.islands) {
      const x = isl.x - cx - isl.img.size / 2, y = isl.y - cy - isl.img.size / 2;
      if (x > G.W || y > G.H || x + isl.img.size < 0 || y + isl.img.size < 0) continue;
      g.drawImage(isl.img.c, Math.round(x), Math.round(y));
    }
    if (this.target) {
      const x = Math.round(this.target.x - cx), y = Math.round(this.target.y - cy), b = Math.sin(this.t * 3) * 2;
      g.strokeStyle = 'rgba(255,224,138,' + (0.5 + 0.4 * Math.sin(this.t * 4)).toFixed(2) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 22 + b, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#f2c14e'; g.fillRect(x - 4, y - 4, 8, 8); g.fillStyle = '#b3202a'; g.fillRect(x - 1, y - 14, 2, 10); g.fillRect(x + 1, y - 14, 6, 4);
    }
    for (const l of this.loot) {
      const x = Math.round(l.x - cx), y = Math.round(l.y - cy + Math.sin(this.t * 3 + l.x) * 1.5);
      if (l.mat) { g.fillStyle = '#140a06'; g.fillRect(x - 4, y - 4, 9, 8); g.fillStyle = G.Yard.MATS[l.mat].ico; g.fillRect(x - 3, y - 3, 7, 6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - 3, y - 3, 7, 1); continue; }
      g.fillStyle = '#140a06'; g.fillRect(x - 4, y - 3, 8, 7); g.fillStyle = '#8a5a30'; g.fillRect(x - 3, y - 2, 6, 5); g.fillStyle = '#f2c14e'; g.fillRect(x - 3, y, 6, 1);
    }
    for (const s of this.ships) if (s.dead) G.drawShip(g, s.x - cx, s.y - cy, s.a + s.sink * 0.4, s.S, { alpha: Math.max(0, 1 - s.sink), sink: Math.min(1, s.sink), t: this.t });
    const P0 = this.P;
    for (const s of this.ships) if (!s.dead) {
      G.drawShip(g, s.x - cx, s.y - cy, s.a, s.S, { flash: s.flash > 0, sail: s.v / s.D.spd, t: this.t });
      if (s.hp < s.max && !s.inv) { const x = Math.round(s.x - cx), y = Math.round(s.y - cy - s.S.len * 0.45 - 6); g.fillStyle = '#1a0a0a'; g.fillRect(x - 13, y, 26, 3); g.fillStyle = s.boss ? '#c0c4cc' : '#e83a3a'; g.fillRect(x - 12, y + 1, Math.max(0, Math.round(24 * s.hp / s.max)), 1); }
    }
    G.drawShip(g, P0.x - cx, P0.y - cy, P0.a + (P0.dead ? P0.sink * 0.5 : 0), P0.S, { flash: P0.flash > 0, sail: P0.v / P0.D.spd, t: this.t, alpha: P0.dead ? Math.max(0, 1 - P0.sink) : 1, sink: P0.dead ? Math.min(1, P0.sink) : 0 });
    for (const b of this.balls) {
      const k = 1 - b.life / b.max, h = Math.sin(k * Math.PI) * 9, x = Math.round(b.x - cx), y = Math.round(b.y - cy);
      g.fillStyle = 'rgba(0,10,20,0.35)'; g.fillRect(x - 1, y, 3, 2);
      const bc = b.ammo && G.Yard ? G.Yard.AMMO[b.ammo].col : '#141418', hh = b.aoe ? h * 2.4 : h;
      g.fillStyle = bc; g.fillRect(x - 1, Math.round(y - hh) - 1, 3, 3); g.fillStyle = '#6a6a72'; g.fillRect(x - 1, Math.round(y - hh) - 1, 1, 1);
    }
    for (const s of this.strikes) {
      const x = Math.round(s.x - cx), y = Math.round(s.y - cy), k = s.t / s.life;
      g.strokeStyle = 'rgba(255,255,200,' + (0.3 + 0.6 * k).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 36 * (1.3 - k * 0.3), 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(255,255,200,' + (0.12 * k).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 36, 0, Math.PI * 2); g.fill();
      if (k > 0.92) { g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 10, -10); g.lineTo(x - 6, y * 0.4); g.lineTo(x + 6, y * 0.7); g.lineTo(x, y); g.stroke(); }
    }
    this.fx.drawParticles(g, cx, cy);
    if (this.st.tint) { g.fillStyle = this.st.tint; g.fillRect(0, 0, G.W, G.H); }
    if (this.st.rain) G.drawWeather(g, 'rain', cx, cy, this.t);
    if (this.st.snow) G.drawWeather(g, 'snow', cx, cy, this.t);
    if (this.st.fog) {
      const x = P0.x - cx, y = P0.y - cy;
      const gr = g.createRadialGradient(x, y, 70, x, y, Math.max(G.W, G.H) * 0.55); gr.addColorStop(0, 'rgba(190,205,205,0)'); gr.addColorStop(1, 'rgba(190,205,205,0.75)');
      g.fillStyle = gr; g.fillRect(0, 0, G.W, G.H);
    }
    if (this.fx.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(0.6, this.fx.flash * 3).toFixed(2) + ')'; g.fillRect(0, 0, G.W, G.H); }
    if (this.hurtV > 0) { const gr = g.createRadialGradient(G.W / 2, G.H / 2, Math.min(G.W, G.H) * 0.4, G.W / 2, G.H / 2, Math.max(G.W, G.H) * 0.7); gr.addColorStop(0, 'rgba(200,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,0,' + (this.hurtV * 1.3).toFixed(2) + ')'); g.fillStyle = gr; g.fillRect(0, 0, G.W, G.H); }
    // frecce verso nemici fuori schermo e obiettivo
    const arrow = (tx, ty, col) => {
      const x = tx - cx, y = ty - cy; if (x > 10 && x < G.W - 10 && y > 10 && y < G.H - 10) return;
      const a = Math.atan2(y - G.H / 2, x - G.W / 2), ex = G.clamp(G.W / 2 + Math.cos(a) * 900, 12, G.W - 12), ey = G.clamp(G.H / 2 + Math.sin(a) * 900, 12, G.H - 12);
      g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -4); g.lineTo(-4, 4); g.fill(); g.restore();
    };
    for (const s of this.ships) if (!s.dead) arrow(s.x, s.y, s.inv ? '#c0c4cc' : '#ff5a4a');
    if (this.target) arrow(this.target.x, this.target.y, '#f2c14e');
  };
  P.drawTop = function (ctx) { this.fx.drawTexts(ctx, this.cx || 0, this.cy || 0); };
  P.objective = function () {
    const d = this.d;
    if (d.mode === 'sink') return 'Affonda le navi: ondata ' + Math.min(this.wave + 1, d.waves.length) + '/' + d.waves.length + ' · restano ' + this.alive().length;
    if (d.mode === 'survive') return 'Resisti: ' + Math.ceil(this.timer) + 's';
    if (d.mode === 'escape') return 'Sfuggi ' + (d.chaser ? 'alla ' + G.ENEMY_SHIPS[d.chaser].name : 'al Requiem') + ': ' + Math.ceil(this.timer) + 's';
    if (d.mode === 'reach') return 'Raggiungi la boa dorata';
    return d.bossShip ? 'Affonda ' + G.ENEMY_SHIPS[d.bossShip].name + '!' : 'Affonda il Requiem!';
  };
  G.Sea = Sea;
})(window.G);
