/* land.js — livelli a piedi e arene boss: generazione mappa, fisica, ciurma, combattimento, raccolta, disegno */
(function (G) {
  const T = 16, ROWS = 17;
  const GUP = 950, GDOWN = 1320, MAXFALL = 470;

  function Land(game, level, stage) {
    this.game = game; this.L = level;
    const d = this.d = Object.assign({}, level, stage || {});
    delete this.d.stages;
    this.th = G.THEMES[d.theme]; this.fx = new G.FX(); this.t = 0;
    this.enemies = []; this.shots = []; this.pick = []; this.crates = []; this.signs = []; this.lights = []; this.props = [];
    this.bosses = []; this.arenas = []; this.warns = []; this.ghosts = [];
    this.plats = []; this.coins = 0; this.result = null; this.resT = 0; this.lock = 0; this.slow = 0; this.hurtV = 0; this.swapCD = 0;
    this.rng = G.rng((level.id * 7919 + (stage ? 101 : 0)) | 0);
    this.diff = 1 + (level.id - 1) * 0.045; this.ddmg = 1 + (level.id - 1) * 0.028;
    if (d.kind === 'boss') this.buildArena(); else this.buildLevel();
    this.tiles = G.renderTiles(this);
    this.crew = game.crewRun;
    this.p = null; this.setActive(game.firstAlive(), true);
    this.cam = { x: 0, y: 0 }; this.lookX = 0;
    this.cam.x = G.clamp(this.p.x - 200, 0, this.COLS * T - G.W);
    if (d.kind === 'boss') {
      this.lock = 1.4;
      const names = this.bosses.map((b) => b.B.name);
      this.fx.say(names.length > 1 ? 'Le Sorelle Scarlatte' : names[0], '#ff6a5a', 2.2);
      G.Audio.play('roar');
    }
  }
  const P = Land.prototype;

  // ---------------- mappa ----------------
  P.tile = function (c, r) { if (c < 0 || c >= this.COLS) return 1; if (r < 0 || r >= ROWS) return 0; return this.grid[r * this.COLS + c]; };
  P.solid = function (c, r) { return this.tile(c, r) === 1; };
  P.groundY = function (c) { return (ROWS - this.h[G.clamp(c, 0, this.COLS - 1)]) * T; };
  P.setT = function (c, r, v) { if (c >= 0 && c < this.COLS && r >= 0 && r < ROWS) this.grid[r * this.COLS + c] = v; };

  P.buildLevel = function () {
    const d = this.d, r = this.rng;
    const COLS = this.COLS = d.len || 150;
    this.grid = new Uint8Array(COLS * ROWS);
    const h = this.h = new Array(COLS).fill(4);
    const gaps = d.gaps == null ? 0.1 : d.gaps;
    const na = d.arenas || 0, arenaC = [];
    for (let i = 0; i < na; i++) arenaC.push(Math.floor((COLS - 30) * (i + 1) / (na + 1)) + 4);
    const inArena = (c) => arenaC.some((a) => c >= a - 3 && c <= a + 33);
    let c = 14, cur = 4;
    const plats = this.plats;
    while (c < COLS - 18) {
      if (inArena(c)) { const a = arenaC.find((a) => c >= a - 3 && c <= a + 33); const end = a + 34; for (; c < end && c < COLS - 18; c++) h[c] = cur; continue; }
      if (c > 20 && r() < gaps && !inArena(c + 6)) {
        const w = 2 + Math.floor(r() * 2.6);
        for (let k = 0; k < w; k++) h[c + k] = 0;
        if (w >= 4 || r() < 0.35) plats.push({ c: c + Math.floor(w / 2) - 1, len: 2, row: ROWS - cur - 3 });
        this.coinArc(c * T, (ROWS - cur) * T - 30, w * T);
        c += w; cur = G.clamp(cur + (r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0), 2, 7); continue;
      }
      const len = 5 + Math.floor(r() * 9);
      if (r() < 0.55) cur = G.clamp(cur + (r() < 0.5 ? -1 : 1) * (r() < 0.3 ? 2 : 1), 2, 7);
      for (let k = 0; k < len && c < COLS - 18; k++, c++) h[c] = cur;
      if (r() < (d.plats != null ? d.plats : 0.35) && len > 5) plats.push({ c: c - len + 1 + Math.floor(r() * (len - 4)), len: 3 + Math.floor(r() * 3), row: ROWS - cur - 3 - Math.floor(r() * 2) });
    }
    for (; c < COLS; c++) h[c] = cur;
    // riempimento
    for (let cc = 0; cc < COLS; cc++) for (let rr = ROWS - h[cc]; rr < ROWS; rr++) this.grid[rr * COLS + cc] = 1;
    for (const p of plats) for (let k = 0; k < p.len; k++) {
      const cc = p.c + k; if (cc < 0 || cc >= COLS) continue;
      if (p.row >= 3 && p.row < ROWS - h[cc] - 1 && this.grid[p.row * COLS + cc] === 0) { this.grid[p.row * COLS + cc] = 2; if (k > 0 && k < p.len - 1 && r() < 0.5) this.coin((cc + 0.5) * T, p.row * T - 10, true); }
    }
    // arene
    for (const a of arenaC) {
      const waves = [], nw = 2 + (this.L.id > 20 ? 1 : 0);
      for (let i = 0; i < nw; i++) { const n = 2 + Math.floor(this.L.id / 14) + i; const wv = []; for (let k = 0; k < n; k++) wv.push(this.pickType()); waves.push(wv); }
      this.arenas.push({ c0: a, c1: a + 29, waves, wave: 0, state: 'idle', delay: 0, walls: false });
    }
    // nemici
    let c2 = 24;
    const dens = d.density || 0.5;
    while (c2 < COLS - 16) {
      if (!inArena(c2) && h[c2] > 0 && h[c2 - 1] === h[c2] && h[c2 + 1] === h[c2] && h[c2 + 2] === h[c2]) {
        const n = 1 + (r() < dens * 0.7 ? 1 : 0) + (r() < dens * 0.3 ? 1 : 0);
        for (let k = 0; k < n; k++) { const cc = c2 + k * 2; if (h[cc] === h[c2]) this.spawnEnemy(this.pickType(), (cc + 0.5) * T, this.groundY(cc)); }
      }
      c2 += Math.floor(10 + r() * 9 - dens * 5);
    }
    // casse, monete, cibo
    for (let cc = 18; cc < COLS - 12; cc++) {
      if (h[cc] > 0 && h[cc] === h[cc + 1] && !inArena(cc) && r() < 0.045) { this.crates.push({ x: cc * T + 1, y: this.groundY(cc) - 14, w: 14, h: 14, hp: 1 }); cc += 3; }
      else if (h[cc] > 0 && r() < 0.05) { for (let k = 0; k < 3; k++) this.coin((cc + k) * T + 8, this.groundY(cc) - 14 - (k === 1 ? 6 : 0), true); cc += 4; }
    }
    // decorazioni
    const th = this.th, list = th.props || [];
    for (let cc = 2; cc < COLS - 2; cc++) {
      if (h[cc] === 0 || h[cc - 1] !== h[cc] || h[cc + 1] !== h[cc]) continue;
      if (r() < 0.16) { const k = list[Math.floor(r() * list.length)]; this.props.push({ k, x: cc * T + 8, y: this.groundY(cc), back: !!G.PROP_BACK[k] }); cc += 2; }
    }
    if (d.deck) for (let cc = 8; cc < COLS - 8; cc += 26) this.props.push({ k: 'cannon', x: cc * T, y: this.groundY(cc), back: false });
    // cartelli tutorial
    for (const s of d.signs || []) this.signs.push({ x: s.c * T + 8, y: this.groundY(s.c), t: s.t });
    // fine livello
    this.exit = { x: (COLS - 4) * T, y: this.groundY(COLS - 4) };
    if (d.key) this.chest = { x: (COLS - 14) * T, y: this.groundY(COLS - 14) - 12, w: 16, h: 12, open: false };
    if (d.rescue) {
      const cc = COLS - 9;
      this.captive = { key: d.rescue.key, kind: d.rescue.kind, x: cc * T + 8, y: this.groundY(cc), freed: false, t: 0 };
      if (d.rescue.kind === 'gallows') this.props.push({ k: 'gallowsD', x: cc * T + 8, y: this.groundY(cc), back: true });
      if (d.rescue.kind === 'chains') this.props.push({ k: 'chain', x: cc * T + 2, y: 0, back: true }, { k: 'chain', x: cc * T + 14, y: 0, back: true });
    }
  };

  P.buildArena = function () {
    const COLS = this.COLS = 30;
    this.grid = new Uint8Array(COLS * ROWS);
    const h = this.h = new Array(COLS).fill(3);
    for (let c = 0; c < COLS; c++) for (let r = ROWS - 3; r < ROWS; r++) this.setT(c, r, 1);
    for (let r = 0; r < ROWS; r++) { this.setT(0, r, 1); this.setT(COLS - 1, r, 1); }
    h[0] = h[COLS - 1] = ROWS;
    const pl = [{ c: 4, len: 5, row: 9 }, { c: 21, len: 5, row: 9 }, { c: 12, len: 6, row: 6 }];
    for (const p of pl) for (let k = 0; k < p.len; k++) this.setT(p.c + k, p.row, 2);
    const th = this.th, list = th.props || [];
    for (const cc of [3, 9, 20, 26]) { const k = list[cc % list.length]; this.props.push({ k, x: cc * T + 8, y: this.groundY(cc), back: !!G.PROP_BACK[k] }); }
    const keys = this.d.boss || [];
    keys.forEach((k, i) => this.spawnBoss(k, (22 + i * 2.5) * T));
    this.exit = null;
  };

  P.pickType = function () {
    const e = this.d.enemies || { spadaccino: 1 };
    let tot = 0; for (const k in e) tot += e[k];
    let v = this.rng() * tot; for (const k in e) { v -= e[k]; if (v <= 0) return k; }
    return Object.keys(e)[0];
  };
  P.coin = function (x, y, stat) { this.pick.push({ kind: 'coin', x, y, vx: 0, vy: 0, t: Math.random() * 6, stat: !!stat, val: 1 }); };
  P.coinArc = function (x, y, w) { for (let i = 0; i < 4; i++) { const k = i / 3; this.coin(x - 8 + k * (w + 16), y - Math.sin(k * Math.PI) * 26, true); } };

  P.spawnEnemy = function (type, x, yFeet, extra) {
    const T0 = G.ENEMY_TYPES[type];
    const look = G.makeEnemyLook(this.d.faction, type, this.rng);
    const w = T0.w || 10, h = T0.h || 22;
    const e = Object.assign({ type, T: T0, look, x: x - w / 2, y: yFeet - h, w, h, vx: 0, vy: 0, face: -1, hp: T0.hp * this.diff, max: T0.hp * this.diff, dmg: T0.dmg,
      state: 'patrol', t: G.rnd(1, 3), cd: G.rnd(0, 0.6), at: Math.random() * 5, flash: 0, stun: 0, dead: false, onGround: false, anim: 'idle' }, extra || {});
    this.enemies.push(e); return e;
  };
  P.spawnBoss = function (key, x) {
    const B = G.BOSSES[key], look = Object.assign({}, G.LOOKS[B.look]);
    if (B.scale) look.scale = B.scale;
    const s = look.scale || 1.5, w = Math.round(10 * s), h = Math.round(22 * s);
    const hp = B.hp * (1 + (this.L.id - 1) * 0.012);
    const b = { boss: true, key, B, T: { spd: B.spd, sight: 999 }, look, x: x - w / 2, y: this.groundY(Math.floor(x / T)) - h, w, h, vx: 0, vy: 0, face: -1, hp, max: hp, dmg: B.dmg,
      state: 'idle', t: 1.2, move: null, cd: 0, at: 0, flash: 0, stun: 0, dead: false, phase2: false, anim: 'idle', last: null };
    this.enemies.push(b); this.bosses.push(b); return b;
  };

  // ---------------- ciurma ----------------
  P.setActive = function (i, first) {
    const m = this.crew[i], big = m.key === 'tobias';
    const w = big ? 13 : 10, h = big ? 28 : 22;
    const old = this.p;
    let x, y;
    if (old) { x = old.x + old.w / 2 - w / 2; y = old.y + old.h - h; }
    else { x = 3 * T; y = this.groundY(3) - h; }
    this.ci = i; this.m = m; this.cd = G.CREW[m.key]; this.look = G.LOOKS[m.key];
    this.p = { x, y, w, h, vx: old ? old.vx : 0, vy: old ? old.vy : 0, face: old ? old.face : 1, onGround: false, coyote: 0, jbuf: 0, jumps: 0,
      dashT: 0, dashCD: 0, inv: first ? 0 : 0.6, hurtT: 0, atk: null, step: 0, queue: false, shootCD: 0, t: 0, drop: 0, lungeT: 0, diving: false,
      lastSafe: old ? old.lastSafe : { x, y: y }, anim: 'idle', atkAnim: 0, pogo: 0 };
  };
  P.mult = function () { return 1 + 0.15 * ((this.m.lv || 1) - 1); };

  P.swap = function (forced) {
    if (!forced && (this.p.atk || this.p.hurtT > 0 || this.swapCD > 0 || this.p.lungeT > 0)) return;
    const n = this.crew.length; if (n < 2) return;
    for (let k = 1; k < n; k++) {
      const j = (this.ci + k) % n;
      if (!this.crew[j].ko) {
        const px = this.p.x + this.p.w / 2, py = this.p.y + this.p.h / 2;
        this.setActive(j); this.swapCD = 0.35;
        this.fx.smoke(px, py, 14); G.Audio.play('swap');
        this.fx.text(px, py - 22, this.cd.name.toUpperCase(), this.cd.color, 8, 0.7);
        return true;
      }
    }
    return false;
  };
  P.ko = function () {
    const px = this.p.x + this.p.w / 2, py = this.p.y;
    this.fx.text(px, py - 10, 'K.O.!', '#ff4a3a', 12, 1.2); G.Audio.play('ko');
    this.fx.smoke(px, py + 10, 16);
    this.ghostDead = { x: px, y: this.p.y + this.p.h, look: this.look, face: this.p.face, t: 0 };
    if (!this.swap(true)) { this.result = 'lose'; this.resT = 1.8; this.slow = 1.2; G.Audio.play('lose'); }
    else this.p.inv = 1.6;
  };

  // ---------------- aggiornamento ----------------
  P.update = function (dt) {
    const I = G.Input;
    if (I.hit('pause')) { this.game.pause(); return; }
    if (I.hit('swap') && this.lock <= 0 && !this.result) this.swap();
    if (this.fx.stop > 0) { this.fx.stop -= dt; return; }
    if (this.slow > 0) { this.slow -= dt; dt *= 0.35; }
    this.t += dt;
    if (this.lock > 0) this.lock -= dt;
    if (this.swapCD > 0) this.swapCD -= dt;
    if (this.hurtV > 0) this.hurtV -= dt;
    if (this.result) { this.resT -= dt; if (this.resT <= 0) { this.finished = this.result; } }
    if (this.result !== 'lose') this.updatePlayer(dt, I);
    for (const e of this.enemies) { if (e.boss) G.AI.boss(this, e, dt); else G.AI.update(this, e, dt); }
    this.separate(dt);
    for (let i = this.enemies.length - 1; i >= 0; i--) { const e = this.enemies[i]; if (e.dead && e.deadT > 1.6 && !e.boss) this.enemies.splice(i, 1); }
    this.updateShots(dt); this.updateWarns(dt); this.updatePickups(dt); this.updateArenas(dt); this.updateGoal(dt);
    for (let i = this.ghosts.length - 1; i >= 0; i--) { this.ghosts[i].t += dt; if (this.ghosts[i].t > 0.22) this.ghosts.splice(i, 1); }
    if (this.ghostDead) { this.ghostDead.t += dt; if (this.ghostDead.t > 1.2) this.ghostDead = null; }
    this.fx.update(dt);
    this.updateCamera(dt);
  };

  P.updateCamera = function (dt) {
    const p = this.p;
    this.lookX = G.approach(this.lookX, p.face * 36, 110 * dt);
    let target = p.x + p.w / 2 - G.W / 2 + this.lookX;
    const a = this.arenas.find((a) => a.state === 'fight');
    if (a) target = a.c0 * T;
    target = G.clamp(target, 0, this.COLS * T - G.W);
    this.cam.x += (target - this.cam.x) * Math.min(1, dt * 6);
  };

  P.updatePlayer = function (dt, I) {
    const p = this.p, C = this.cd, lockIn = this.lock > 0 || this.result;
    p.t += dt;
    if (p.inv > 0) p.inv -= dt;
    if (p.dashCD > 0) p.dashCD -= dt;
    if (p.shootCD > 0) p.shootCD -= dt;
    if (p.drop > 0) p.drop -= dt;
    const ax = lockIn ? 0 : I.ax;
    if (p.hurtT > 0) {
      p.hurtT -= dt; p.vx = G.approach(p.vx, 0, 500 * dt);
    } else if (p.lungeT > 0) {
      p.lungeT -= dt; p.vx = p.face * 440; p.vy = 0; this.lungeHits();
      if (Math.random() < 0.6) this.ghosts.push({ x: p.x + p.w / 2, y: p.y + p.h, face: p.face, anim: 'dash', t: 0, look: this.look });
      if (p.lungeT <= 0) p.vx *= 0.3;
    } else if (p.dashT > 0) {
      p.dashT -= dt; p.vx = p.face * 330; p.vy = 0;
      this.ghosts.push({ x: p.x + p.w / 2, y: p.y + p.h, face: p.face, anim: 'dash', t: 0, look: this.look });
      if (p.dashT <= 0) p.vx *= 0.45;
    } else if (p.atk) {
      const A = p.atk, d = A.d; A.t += dt;
      if (!A.lunged && A.t >= d.s) { A.lunged = true; if (d.lunge) p.vx = p.face * d.lunge; this.atkFx(A); }
      if (A.air || A.special) { if (ax) p.vx = G.approach(p.vx, ax * C.spd, 700 * dt); }
      else p.vx = G.approach(p.vx, 0, 900 * dt);
      if (A.t >= d.s && A.t <= d.e) this.attackHit(A);
      if (I.hit('attack')) p.queue = true;
      if (A.t >= d.dur) {
        const combo = C.combo && !A.air && !A.special;
        const next = combo && p.queue && p.step < C.combo.length - 1;
        p.atk = null; p.queue = false;
        if (next) { p.step++; if (ax) p.face = ax; this.startAttack(C.combo[p.step]); }
        else { p.step = 0; }
      }
      if (I.hit('dash') && p.dashCD <= 0 && !A.special) { p.atk = null; p.step = 0; this.doDash(ax); }
    } else {
      const acc = p.onGround ? 1500 : 1050;
      if (ax) { p.vx = G.approach(p.vx, ax * C.spd, acc * dt); p.face = ax; }
      else p.vx = G.approach(p.vx, 0, (p.onGround ? 1800 : 480) * dt);
      if (!lockIn) {
        if (C.ranged) {
          if (I.down('attack') && p.shootCD <= 0) this.shoot();
        } else if (I.hit('attack')) {
          if (p.onGround) { p.step = 0; this.startAttack(C.combo[0]); }
          else { this.startAttack(C.air, true); }
        }
        if (I.hit('special')) this.special();
        if (I.hit('dash') && p.dashCD <= 0) this.doDash(ax);
      }
    }
    // salto
    if (!lockIn && I.hit('jump')) p.jbuf = 0.13;
    if (p.jbuf > 0) p.jbuf -= dt;
    if (p.onGround) { p.coyote = 0.1; p.jumps = 0; p.pogo = 0; } else p.coyote -= dt;
    if (p.jbuf > 0 && p.hurtT <= 0 && p.lungeT <= 0 && !(p.atk && !p.atk.air && p.atk.t < p.atk.d.dur * 0.6)) {
      if (I.down('down') && p.onGround && p.onPlat) { p.drop = 0.22; p.jbuf = 0; p.onGround = false; p.y += 2; }
      else if (p.coyote > 0) { p.atk = null; p.step = 0; p.vy = -C.jump; p.coyote = 0; p.jbuf = 0; p.dashT = 0; G.Audio.play('jump'); this.fx.dust(p.x + p.w / 2, p.y + p.h, 5); }
      else if (C.djump && p.jumps < 1) { p.atk = null; p.vy = -C.jump * 0.9; p.jumps++; p.jbuf = 0; p.dashT = 0; G.Audio.play('djump'); this.fx.slash({ kind: 'ring', x: p.x + p.w / 2, y: p.y + p.h, face: 1, r: 10, c: '#ffffff', w: 2, life: 0.25 }); }
    }
    if (!I.down('jump') && p.vy < -150 && p.dashT <= 0) p.vy = -150;
    // gravità
    if (p.dashT <= 0 && p.lungeT <= 0) {
      const gm = p.atk && p.atk.air ? 0.6 : 1;
      p.vy += (p.vy > 0 ? GDOWN : GUP) * gm * dt;
      if (p.diving) p.vy = 520;
      p.vy = Math.min(p.vy, p.diving ? 560 : MAXFALL);
    }
    const wasGround = p.onGround, prevVy = p.vy;
    p.drop = p.drop > 0 ? p.drop : 0;
    const body = p; body.dropFlag = p.drop > 0;
    this.moveBody(p, dt);
    if (p.onGround && !wasGround) {
      if (prevVy > 250) { this.fx.dust(p.x + p.w / 2, p.y + p.h, 6); G.Audio.play('land'); }
      if (p.diving) { p.diving = false; this.quakeNow(); }
    }
    if (p.x < 0) p.x = 0;
    // posizione sicura per le cadute
    if (p.onGround && !p.onPlat) {
      const c = Math.floor((p.x + p.w / 2) / T);
      if (this.h[c - 1] > 0 && this.h[c] > 0 && this.h[c + 1] > 0) p.lastSafe = { x: p.x, y: p.y };
    }
    if (p.y > ROWS * T + 24) this.pitFall();
    // animazione
    if (p.hurtT > 0) p.anim = 'hurt';
    else if (p.dashT > 0 || p.lungeT > 0) p.anim = 'dash';
    else if (!p.onGround) p.anim = p.vy < 0 ? 'jump' : 'fall';
    else if (Math.abs(p.vx) > 20) p.anim = 'run';
    else p.anim = this.result === 'win' ? 'victory' : 'idle';
    if (p.atkAnim > 0) p.atkAnim -= dt;
  };

  P.doDash = function (ax) {
    const p = this.p; if (ax) p.face = ax;
    p.dashT = 0.17; p.dashCD = 0.48; p.inv = Math.max(p.inv, 0.2); p.vy = 0;
    G.Audio.play('dash'); this.fx.dust(p.x + p.w / 2, p.y + p.h, 5);
  };
  P.pitFall = function () {
    const p = this.p, m = this.m;
    this.fx.splash(p.x + p.w / 2, ROWS * T - 30, 14); G.Audio.play('splash');
    m.hp -= Math.round(m.max * 0.15);
    p.x = p.lastSafe.x; p.y = p.lastSafe.y - 4; p.vx = p.vy = 0; p.inv = 1.3; p.atk = null; p.dashT = 0; p.diving = false;
    if (m.hp <= 0) { m.hp = 0; m.ko = true; this.ko(); }
  };

  P.startAttack = function (d, air) {
    const p = this.p;
    p.atk = { d, t: 0, hit: new Set(), air: !!air, lunged: false };
    G.Audio.play(d.dmg > 18 ? 'heavy' : 'slash');
  };
  P.atkFx = function (A) {
    const p = this.p, d = A.d, cx = p.x + p.w / 2, cy = p.y + p.h * 0.42;
    const col = this.cd.color || '#ffe08a', s = this.m.key === 'tobias' ? 1.3 : 1;
    if (d.a === 1 || d.a === 'slam') this.fx.slash({ x: cx + p.face * 3, y: cy, face: p.face, r: d.rx * 0.72 * s, a0: -1.9, a1: 1.0, c: col, w: d.a === 'slam' ? 6 : 4, life: 0.17 });
    else if (d.a === 2) this.fx.slash({ x: cx + p.face * 3, y: cy, face: p.face, r: d.rx * 0.72 * s, a0: 1.0, a1: -1.7, c: col, w: 4, life: 0.17 });
    else if (d.a === 3) this.fx.slash({ kind: 'thrust', x: cx + p.face * 6, y: cy, face: p.face, r: d.rx, c: col, life: 0.15 });
    else if (d.a === 'air') this.fx.slash({ x: cx, y: cy, face: p.face, r: d.rx * 0.8, a0: -Math.PI, a1: Math.PI, c: col, w: 3, life: 0.22 });
    if (d.a === 'slam') { this.fx.shake(d.shake || 4, 0.2); this.fx.dust(cx + p.face * 20, p.y + p.h, 12); }
  };
  P.attackHit = function (A) {
    const p = this.p, d = A.d, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    if (d.multi) { A.mt = (A.mt || 0) + 1 / 60; if (A.mt >= d.multi) { A.mt = 0; A.hit.clear(); this.fx.slash({ x: cx, y: cy - 2, face: p.face, r: d.rx * 0.8, a0: -Math.PI, a1: Math.PI, c: this.cd.color, w: 3, life: 0.14 }); } }
    const hb = d.around ? { x: cx - d.rx, y: cy - d.ry, w: d.rx * 2, h: d.ry * 2 } : { x: p.face > 0 ? cx - 2 : cx - d.rx + 2, y: cy - d.ry / 2 - 3, w: d.rx, h: d.ry };
    const dmg = d.dmg * this.mult();
    for (const e of this.enemies) {
      if (e.dead || A.hit.has(e)) continue;
      if (G.overlap(hb, e)) {
        A.hit.add(e);
        const dir = d.around ? G.sign(e.x + e.w / 2 - cx) : p.face;
        this.hurtEnemy(e, dmg, dir, d.kb, d.fin);
        if (A.air && !A.special && p.pogo < 2 && e.y > p.y + p.h * 0.5) { p.vy = -170; p.pogo++; }
      }
    }
    for (const c of this.crates) if (!c.broken && G.overlap(hb, c)) this.breakCrate(c);
    // rimandare i proiettili nemici
    for (const s of this.shots) {
      if (s.owner !== 'enemy' || s.kind === 'wave' || s.kind === 'shard') continue;
      if (s.x > hb.x && s.x < hb.x + hb.w && s.y > hb.y && s.y < hb.y + hb.h) {
        s.owner = 'player'; s.vx = -s.vx * 1.3 || p.face * 300; s.vy = -Math.abs(s.vy) * 0.3; s.dmg *= 2; s.life = 1.2; s.hit = new Set();
        this.fx.spark(s.x, s.y, p.face, true); this.fx.text(s.x, s.y - 8, 'RIMANDATO!', '#9af0ff', 7, 0.6); G.Audio.play('parry'); this.fx.hitstop(0.05);
      }
    }
  };
  P.lungeHits = function () {
    const p = this.p, hb = { x: p.x - 6, y: p.y - 2, w: p.w + 12, h: p.h + 4 };
    this.lungeSet = this.lungeSet || new Set();
    for (const e of this.enemies) if (!e.dead && !this.lungeSet.has(e) && G.overlap(hb, e)) { this.lungeSet.add(e); this.hurtEnemy(e, 26 * this.mult(), p.face, 220, true); }
  };
  P.shoot = function (spread) {
    const p = this.p, R = this.cd.ranged;
    const angs = spread ? [-0.13, 0, 0.13] : [0];
    for (const a of angs) this.shots.push({ kind: 'pbullet', owner: 'player', x: p.x + p.w / 2 + p.face * 10, y: p.y + 8, vx: Math.cos(a) * R.speed * p.face, vy: Math.sin(a) * R.speed, dmg: (spread ? 13 : R.dmg) * this.mult(), life: 0.9, grav: 0, pierce: spread ? 2 : 0, hit: new Set() });
    p.shootCD = R.cd; p.atkAnim = 0.16; p.vx -= p.face * 25;
    this.fx.burst(p.x + p.w / 2 + p.face * 12, p.y + 8, 4, { cols: ['#fff6c0', '#ffb040'], spd: [30, 90], life: [0.05, 0.15], ang: p.face > 0 ? 0 : Math.PI, spread: 0.8, grav: 0 });
    G.Audio.play('shot');
  };

  P.special = function () {
    const p = this.p, S = this.cd.special, g = this.game;
    if (g.furia < S.cost) { this.fx.text(p.x + p.w / 2, p.y - 6, 'FURIA INSUFFICIENTE', '#ff9a6a', 6, 0.6); return; }
    g.furia -= S.cost; G.Audio.play('special'); this.fx.flash = 0.12; this.fx.flashCol = this.cd.color;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, m = this.mult();
    switch (S.kind) {
      case 'whirl':
        p.atk = { d: { a: 'air', dur: 0.8, s: 0, e: 0.8, dmg: 9, kb: 150, rx: 34, ry: 26, around: true, multi: 0.12 }, t: 0, hit: new Set(), air: true, special: true, lunged: true };
        p.inv = 0.8; this.fx.text(cx, p.y - 12, 'FURIA SANGUINARIA!', '#ff4a3a', 9, 0.9); break;
      case 'bomb':
        this.shots.push({ kind: 'pbomb', owner: 'player', x: cx, y: p.y + 4, vx: p.face * 190 + p.vx * 0.4, vy: -240, grav: 620, dmg: 34 * m, life: 1.4, r: 46, hit: new Set() });
        p.atkAnim = 0.25; break;
      case 'lunge':
        p.lungeT = 0.28; p.inv = 0.35; this.lungeSet = new Set(); this.fx.text(cx, p.y - 12, 'LAMA GRIGIA!', '#d8e6f4', 9, 0.8); break;
      case 'quake':
        if (p.onGround) this.quakeNow(); else { p.diving = true; p.inv = 0.6; }
        break;
      case 'triple': this.shoot(true); break;
      case 'heal': {
        let rev = 0;
        for (const c of this.crew) { if (c.ko) { c.ko = false; c.hp = Math.round(c.max * 0.3); rev++; } else c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.35)); }
        this.fx.burst(cx, cy, 30, { cols: ['#7aff8a', '#c8ffb0', '#ffffff'], spd: [20, 90], life: [0.5, 1], grav: -60, size: 2 });
        G.Audio.play('heal'); this.fx.text(cx, p.y - 14, rev ? 'RIANIMATI!' : 'BRODO CALDO!', '#7aff8a', 9, 1);
        for (const e of this.enemies) if (!e.dead && Math.abs(e.x + e.w / 2 - cx) < 56 && Math.abs(e.y - p.y) < 40) this.hurtEnemy(e, 8 * m, G.sign(e.x - p.x), 260, true);
        p.atkAnim = 0.4; break;
      }
    }
  };
  P.quakeNow = function () {
    const p = this.p, cx = p.x + p.w / 2, fy = p.y + p.h, m = this.mult();
    this.fx.shake(7, 0.35); this.fx.dust(cx, fy, 26, '#a89070'); G.Audio.play('boom');
    this.fx.slash({ kind: 'ring', x: cx, y: fy - 4, face: 1, r: 40, c: '#ffd080', w: 4, life: 0.3 });
    p.atk = { d: { a: 'slam', dur: 0.35, s: 9, e: 9, dmg: 0, kb: 0, rx: 1, ry: 1 }, t: 0.25, hit: new Set(), lunged: true, special: true };
    for (const e of this.enemies) if (!e.dead && G.dist(e.x + e.w / 2, e.y + e.h, cx, fy) < 60) this.hurtEnemy(e, 26 * m, G.sign(e.x + e.w / 2 - cx), 300, true);
    for (const dir of [-1, 1]) this.shots.push({ kind: 'pwave', owner: 'player', x: cx, y: fy - 6, vx: dir * 230, vy: 0, grav: 0, dmg: 18 * m, life: 0.9, pierce: 9, hit: new Set() });
  };

  // ---------------- danni ----------------
  P.hurtEnemy = function (e, dmg, dir, kb, fin) {
    if (e.dead) return;
    const cx = e.x + e.w / 2, cy = e.y + e.h * 0.4;
    if (e.inv > 0) return;
    if (e.T.shield && !fin && e.state !== 'attack' && e.state !== 'stun' && e.face === -dir) {
      dmg *= 0.2; this.fx.spark(cx - dir * 4, cy, -dir, false); this.fx.text(cx, e.y - 6, 'PARATA', '#9ac8ff', 7, 0.5); G.Audio.play('block');
      this.p.vx = -dir * 120; e.hp -= dmg; e.flash = 0.06; if (e.hp <= 0) this.killEnemy(e, dir); return;
    }
    if (e.boss && e.state === 'stunned') dmg *= 1.5;
    e.hp -= dmg; e.flash = 0.11;
    if (!e.boss && (!e.T.armor || fin || e.state === 'chase' || e.state === 'patrol')) {
      e.stun = fin ? 0.5 : 0.3; e.vx = dir * kb * (e.T.armor ? 0.45 : 1); e.vy = fin ? -180 : -60; e.state = 'stun'; e.face = -dir;
    } else if (e.boss) { e.vx += dir * 20; }
    this.fx.spark(cx, cy, dir, fin); this.fx.blood(cx, cy, dir, fin ? 8 : 4);
    this.fx.text(cx + G.rnd(-4, 4), e.y - 4, Math.round(dmg), fin ? '#ffd040' : '#ffffff', fin ? 10 : 8, 0.6);
    this.fx.hitstop(fin ? 0.085 : 0.045); this.fx.shake(fin ? 3 : 1.5, 0.12);
    G.Audio.play(fin ? 'crit' : 'hit');
    this.game.furia = Math.min(100, this.game.furia + (fin ? 9 : 6));
    if (e.hp <= 0) this.killEnemy(e, dir);
  };
  P.killEnemy = function (e, dir) {
    e.dead = true; e.deadT = 0; e.hp = 0; e.vx = dir * 120; e.vy = -170; e.state = 'dead';
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    this.fx.blood(cx, cy, dir, 12); this.fx.smoke(cx, cy, 6);
    this.game.furia = Math.min(100, this.game.furia + 5);
    if (e.boss) {
      this.slow = 1.0; this.fx.shake(6, 0.6); G.Audio.play('boom');
      if (e.B.yield) { e.dead = true; e.yielded = true; e.vx = 0; e.vy = 0; this.fx.text(cx, e.y - 10, 'MI ARRENDO!', '#ffe08a', 10, 1.5); }
      for (let i = 0; i < 18; i++) this.pick.push({ kind: 'coin', x: cx, y: cy, vx: G.rnd(-140, 140), vy: G.rnd(-320, -120), t: 0, val: 1 });
    } else {
      const n = (e.T.coins || 2) + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) this.pick.push({ kind: 'coin', x: cx, y: cy, vx: G.rnd(-90, 90), vy: G.rnd(-260, -120), t: 0, val: 1 });
      if (Math.random() < 0.08) this.pick.push({ kind: 'food', x: cx, y: cy, vx: G.rnd(-40, 40), vy: -200, t: 0 });
    }
  };
  P.breakCrate = function (c) {
    c.broken = true; G.Audio.play('break');
    this.fx.burst(c.x + 7, c.y + 7, 14, { cols: ['#7a5030', '#9a6a40', '#5a3a20'], spd: [60, 180], life: [0.4, 0.8], grav: 600, size: 2 });
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) this.pick.push({ kind: 'coin', x: c.x + 7, y: c.y + 4, vx: G.rnd(-80, 80), vy: G.rnd(-240, -120), t: 0, val: 1 });
    if (Math.random() < 0.35) this.pick.push({ kind: 'food', x: c.x + 7, y: c.y, vx: 0, vy: -200, t: 0 });
  };
  P.hurtPlayer = function (dmg, dir, kb) {
    const p = this.p; if (p.inv > 0 || p.dashT > 0 || p.lungeT > 0 || this.result || this.lock > 0) return false;
    dmg *= this.ddmg * (this.m.key === 'tobias' ? 0.85 : 1);
    this.m.hp -= dmg; p.inv = 0.9; this.hurtV = 0.3;
    const armored = this.cd.armor && p.atk;
    if (!armored) { p.hurtT = 0.26; p.atk = null; p.step = 0; p.vx = dir * (kb || 170); p.vy = -150; p.diving = false; }
    const cx = p.x + p.w / 2, cy = p.y + p.h * 0.4;
    this.fx.blood(cx, cy, dir, 8); this.fx.shake(3, 0.18); this.fx.hitstop(0.04);
    this.fx.text(cx, p.y - 4, '-' + Math.round(dmg), '#ff5a4a', 8, 0.7); G.Audio.play('hurt');
    if (this.m.hp <= 0) { this.m.hp = 0; this.m.ko = true; this.ko(); }
    return true;
  };

  // ---------------- fisica ----------------
  P.moveBody = function (b, dt) {
    if (b.vx) {
      b.x += b.vx * dt; b.hitWall = 0;
      const y0 = Math.floor((b.y + 1) / T), y1 = Math.floor((b.y + b.h - 1) / T);
      if (b.vx > 0) { const tx = Math.floor((b.x + b.w) / T); for (let ty = y0; ty <= y1; ty++) if (this.solid(tx, ty)) { b.x = tx * T - b.w - 0.01; b.vx = 0; b.hitWall = 1; break; } }
      else { const tx = Math.floor(b.x / T); for (let ty = y0; ty <= y1; ty++) if (this.solid(tx, ty)) { b.x = (tx + 1) * T + 0.01; b.vx = 0; b.hitWall = -1; break; } }
    }
    const prevBottom = b.y + b.h; b.onGround = false; b.onPlat = false;
    b.y += b.vy * dt;
    const x0 = Math.floor((b.x + 1) / T), x1 = Math.floor((b.x + b.w - 1) / T);
    if (b.vy >= 0) {
      const ty = Math.floor((b.y + b.h) / T);
      for (let tx = x0; tx <= x1; tx++) {
        const v = this.tile(tx, ty);
        if (v === 1 || (v === 2 && !b.dropFlag && prevBottom <= ty * T + 1)) { b.y = ty * T - b.h; b.vy = 0; b.onGround = true; b.onPlat = v === 2; break; }
      }
    } else {
      const ty = Math.floor(b.y / T);
      for (let tx = x0; tx <= x1; tx++) if (this.solid(tx, ty)) { b.y = (ty + 1) * T; b.vy = 0; break; }
    }
  };
  P.groundAhead = function (e, dir) {
    const fx = dir > 0 ? e.x + e.w + 3 : e.x - 3;
    return this.tile(Math.floor(fx / T), Math.floor((e.y + e.h + 3) / T)) > 0;
  };
  P.wallAhead = function (e, dir) {
    const fx = dir > 0 ? e.x + e.w + 2 : e.x - 2;
    return this.solid(Math.floor(fx / T), Math.floor((e.y + e.h - 4) / T));
  };
  P.separate = function (dt) {
    const E = this.enemies;
    for (let i = 0; i < E.length; i++) {
      const a = E[i]; if (a.dead) continue;
      for (let j = i + 1; j < E.length; j++) {
        const b = E[j]; if (b.dead || a.boss || b.boss) continue;
        const dx = (b.x + b.w / 2) - (a.x + a.w / 2);
        if (Math.abs(dx) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 16) { const s = (dx >= 0 ? 1 : -1) * 40 * dt; a.x -= s; b.x += s; }
      }
    }
  };

  // ---------------- proiettili ----------------
  P.shot = function (o) { o.hit = o.hit || new Set(); o.t = 0; this.shots.push(o); return o; };
  P.updateShots = function (dt) {
    const p = this.p;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.t = (s.t || 0) + dt; s.life -= dt;
      s.vy += (s.grav || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      let dead = s.life <= 0;
      const tc = Math.floor(s.x / T), tr = Math.floor(s.y / T);
      if (s.kind === 'wave' || s.kind === 'pwave') {
        if (Math.random() < 0.7) this.fx.dust(s.x, s.y + 6, 1, s.kind === 'pwave' ? '#ffd080' : '#c8b090');
        if (this.solid(Math.floor((s.x + G.sign(s.vx) * 4) / T), Math.floor((s.y + 2) / T))) dead = true;
      } else if (this.tile(tc, tr) === 1 || s.y > ROWS * T + 10) {
        if (s.kind === 'bomb' || s.kind === 'pbomb' || s.kind === 'shard') { this.explode(s.x, s.y - 2, s.r || 34, s.dmg, s.owner, s.kind === 'shard'); }
        else this.fx.spark(s.x, s.y, -G.sign(s.vx), false);
        dead = true;
      }
      if (!dead && (s.kind === 'bomb' || s.kind === 'pbomb') && s.life <= 0.01) { this.explode(s.x, s.y, s.r || 40, s.dmg, s.owner); dead = true; }
      if (!dead) {
        if (s.owner === 'enemy') {
          const hb = { x: s.x - 3, y: s.y - 3, w: 6, h: s.kind === 'wave' ? 12 : 6 };
          if (G.overlap(hb, p)) {
            if (s.kind === 'bomb' || s.kind === 'shard') { this.explode(s.x, s.y, s.r || 34, s.dmg, 'enemy', s.kind === 'shard'); dead = true; }
            else if (this.hurtPlayer(s.dmg, G.sign(s.vx || 1), 150)) dead = s.kind !== 'wave';
          }
        } else {
          for (const e of this.enemies) {
            if (e.dead || s.hit.has(e)) continue;
            if (s.x > e.x - 3 && s.x < e.x + e.w + 3 && s.y > e.y - 3 && s.y < e.y + e.h + 3) {
              if (s.kind === 'pbomb') { this.explode(s.x, s.y, s.r, s.dmg, 'player'); dead = true; break; }
              s.hit.add(e); this.hurtEnemy(e, s.dmg, G.sign(s.vx || 1), s.kind === 'pwave' ? 220 : 90, s.kind === 'pwave');
              this.game.furia = Math.min(100, this.game.furia - 2);
              if (s.pierce > 0) s.pierce--; else { dead = true; break; }
            }
          }
          for (const c of this.crates) if (!c.broken && G.overlap({ x: s.x - 2, y: s.y - 2, w: 4, h: 4 }, c)) { this.breakCrate(c); if (s.kind !== 'pwave') dead = true; }
        }
      }
      if (s.kind === 'ball' || s.kind === 'pbullet') if (Math.random() < 0.5) this.fx.burst(s.x, s.y, 1, { cols: s.kind === 'ball' ? ['#8a8a92'] : ['#ffd070'], spd: [0, 10], life: [0.1, 0.25], grav: 0 });
      if (dead) this.shots.splice(i, 1);
    }
  };
  P.explode = function (x, y, r, dmg, owner, small) {
    this.fx.boom(x, y, small ? 0.5 : 1); G.Audio.play(small ? 'break' : 'boom');
    if (owner === 'player') {
      for (const e of this.enemies) if (!e.dead && G.dist(e.x + e.w / 2, e.y + e.h / 2, x, y) < r) this.hurtEnemy(e, dmg, G.sign(e.x + e.w / 2 - x), 260, true);
      for (const c of this.crates) if (!c.broken && G.dist(c.x + 7, c.y + 7, x, y) < r) this.breakCrate(c);
    } else {
      const p = this.p; if (G.dist(p.x + p.w / 2, p.y + p.h / 2, x, y) < r) this.hurtPlayer(dmg, G.sign(p.x + p.w / 2 - x), 220);
    }
  };
  P.warn = function (x, delay, fn) { this.warns.push({ x, t: 0, life: delay, fn }); };
  P.updateWarns = function (dt) {
    for (let i = this.warns.length - 1; i >= 0; i--) { const w = this.warns[i]; w.t += dt; if (w.t >= w.life) { w.fn(); this.warns.splice(i, 1); } }
  };

  // ---------------- raccolta, arene, obiettivi ----------------
  P.updatePickups = function (dt) {
    const p = this.p, pc = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
    for (let i = this.pick.length - 1; i >= 0; i--) {
      const k = this.pick[i]; k.t += dt;
      if (!k.stat) {
        k.vy += 700 * dt; k.vx *= 1 - 1.5 * dt;
        k.x += k.vx * dt; k.y += k.vy * dt;
        const ty = Math.floor((k.y + 3) / T);
        if (this.tile(Math.floor(k.x / T), ty) > 0 && k.vy > 0) { k.y = ty * T - 3; k.vy *= -0.4; if (Math.abs(k.vy) < 30) k.vy = 0; }
        if (k.y > ROWS * T + 20) { this.pick.splice(i, 1); continue; }
        if (k.t > 0.35) { const d = G.dist(k.x, k.y, pc.x, pc.y); if (d < 46) { k.x += (pc.x - k.x) * Math.min(1, dt * 10); k.y += (pc.y - k.y) * Math.min(1, dt * 10); } }
      }
      if ((k.t > 0.25 || k.stat) && Math.abs(k.x - pc.x) < 11 && Math.abs(k.y - pc.y) < 15) {
        if (k.kind === 'coin') { this.coins += k.val; G.Audio.play('coin'); this.fx.burst(k.x, k.y, 3, { cols: ['#fff3a8', '#f2c14e'], spd: [20, 60], life: [0.15, 0.3], grav: 0 }); }
        else if (k.kind === 'food') { this.m.hp = Math.min(this.m.max, this.m.hp + this.m.max * 0.25); G.Audio.play('heal'); this.fx.text(k.x, k.y - 8, '+VITA', '#7aff8a', 8, 0.7); }
        this.pick.splice(i, 1);
      }
    }
  };
  P.updateArenas = function (dt) {
    const p = this.p;
    for (const a of this.arenas) {
      if (a.state === 'idle' && p.x > (a.c0 + 6) * T) {
        a.state = 'fight'; a.wave = 0; a.delay = 0.6;
        this.setWalls(a, true);
        this.fx.say(this.d.deck ? 'ARREMBAGGIO!' : 'BATTAGLIA!', '#ff6a5a', 1.4); G.Audio.play('roar');
        G.Audio.setMusic('boss');
      } else if (a.state === 'fight') {
        if (a.delay > 0) { a.delay -= dt; if (a.delay <= 0) this.spawnWave(a); continue; }
        for (const e of this.enemies) if (e.arena === a && !e.dead && (e.x < (a.c0 + 1) * T || e.x > (a.c1 - 1) * T)) { e.x = G.clamp(e.x, (a.c0 + 2) * T, (a.c1 - 2) * T); e.y = -10; e.vy = 0; }
        const alive = this.enemies.some((e) => e.arena === a && !e.dead);
        if (!alive) {
          a.wave++;
          if (a.wave < a.waves.length) { a.delay = 0.8; this.fx.say('ONDATA ' + (a.wave + 1), '#ffe08a', 1); }
          else { a.state = 'done'; this.setWalls(a, false); this.fx.say('VIA LIBERA!', '#9aff8a', 1.3); G.Audio.play('win'); G.Audio.setMusic('land'); }
        }
      }
    }
  };
  P.setWalls = function (a, on) {
    for (const c of [a.c0, a.c1]) {
      const top = ROWS - this.h[c];
      for (let r = 0; r < top; r++) this.setT(c, r, on ? 1 : 0);
      if (!on) this.fx.burst(c * T + 8, (top - 2) * T, 20, { cols: ['#7a5030', '#9a6a40', '#5a3a20'], spd: [60, 200], life: [0.4, 0.9], grav: 600, size: 2 });
    }
    a.walls = on;
    // il giocatore non deve restare incastrato
    const p = this.p; if (on) { const pc = Math.floor((p.x + p.w / 2) / T); if (pc <= a.c0) p.x = (a.c0 + 1) * T + 2; }
  };
  P.spawnWave = function (a) {
    const list = a.waves[a.wave], p = this.p;
    list.forEach((type, i) => {
      let c = a.c0 + 3 + Math.floor(this.rng() * 24);
      if (Math.abs(c * T - p.x) < 70) c = c < a.c0 + 15 ? c + 8 : c - 8;
      c = G.clamp(c, a.c0 + 2, a.c1 - 2);
      const e = this.spawnEnemy(type, (c + 0.5) * T, -10 - i * 20, { arena: a, state: 'chase' });
      e.vy = 60; e.face = G.sign(p.x - e.x);
    });
  };
  P.updateGoal = function (dt) {
    const p = this.p;
    if (this.result) return;
    if (this.bosses.length) {
      if (this.bosses.every((b) => b.dead)) { this.result = 'win'; this.resT = 2.4; G.Audio.play('win'); this.fx.say('VITTORIA!', '#ffe08a', 2.2); }
      return;
    }
    if (this.chest && !this.chest.open && G.overlap(p, this.chest)) {
      this.chest.open = true; this.gotKey = true; G.Audio.play('key');
      this.fx.burst(this.chest.x + 8, this.chest.y, 30, { cols: ['#fff3a8', '#f2c14e', '#ff6a7a'], spd: [60, 200], life: [0.5, 1], grav: 300, size: 2 });
      this.fx.say('CHIAVE DI CORALLO!', '#ff8a9a', 2.2);
      for (let i = 0; i < 12; i++) this.pick.push({ kind: 'coin', x: this.chest.x + 8, y: this.chest.y, vx: G.rnd(-120, 120), vy: G.rnd(-300, -150), t: 0, val: 1 });
    }
    const fighting = this.arenas.some((a) => a.state === 'fight');
    if (this.captive && !this.captive.freed && Math.abs(p.x + p.w / 2 - this.captive.x) < 28 && !fighting) {
      const c = this.captive; c.freed = true; c.t = 0;
      this.fx.burst(c.x, c.y - 20, 24, { cols: ['#ffffff', '#ffe08a'], spd: [40, 160], life: [0.4, 0.8], grav: 200 });
      G.Audio.play('bell'); this.fx.say(c.kind === 'meet' ? 'TROVATA!' : 'LIBERATO!', '#9aff8a', 2);
      this.result = 'win'; this.resT = 2.2;
      return;
    }
    if (this.exit && !this.captive && p.x + p.w > this.exit.x && !fighting) {
      this.result = 'win'; this.resT = 1.8; G.Audio.play('win'); this.fx.say('TRAGUARDO!', '#ffe08a', 1.8);
    }
  };

  // ---------------- disegno ----------------
  P.draw = function (g) {
    const off = this.fx.offset();
    const cx = Math.round(this.cam.x) + off[0], cy = off[1];
    G.drawBG(g, this.d.theme, this.cam.x, this.t);
    G.drawPit(g, this.th.pit, cx, this.t);
    const sx = G.clamp(cx, 0, this.tiles.width - G.W);
    g.drawImage(this.tiles, sx, 0, G.W, 272, sx - cx, -cy, G.W, 272);
    this.cx = cx; this.cy = cy;
    // muri delle arene
    for (const a of this.arenas) if (a.walls) for (const c of [a.c0, a.c1]) {
      const x = c * T - cx, top = ROWS - this.h[c];
      for (let r = 0; r < top; r++) { g.fillStyle = r % 2 ? '#5a3a20' : '#6a4428'; g.fillRect(x + 1, r * T - cy, 14, T); g.fillStyle = '#3a2414'; g.fillRect(x + 1, r * T + 7 - cy, 14, 2); g.fillStyle = '#c8c8d0'; g.fillRect(x + (c === a.c0 ? 14 : -2), r * T + 4 - cy, 4, 2); }
    }
    // cartelli
    for (const s of this.signs) { const x = Math.round(s.x - cx); if (x < -20 || x > 500) continue; g.fillStyle = '#5a3a20'; g.fillRect(x - 1, s.y - 16 - cy, 2, 16); g.fillStyle = '#9a6a3a'; g.fillRect(x - 8, s.y - 22 - cy, 16, 9); g.fillStyle = '#c89a5a'; g.fillRect(x - 7, s.y - 21 - cy, 14, 1); }
    // uscita
    if (this.exit) this.drawFlag(g, this.exit.x - cx, this.exit.y - cy);
    if (this.chest) this.drawChest(g, this.chest, cx, cy);
    if (this.captive) this.drawCaptive(g, cx, cy);
    for (const c of this.crates) if (!c.broken) { const x = Math.round(c.x - cx), y = Math.round(c.y - cy); g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 1, 16, 16); G.drawProp(g, 'crate', x + 7, y + 14, Math.random, this.th); }
    for (const k of this.pick) this.drawPickup(g, k, cx, cy);
    // avvisi (colpi dall'alto)
    for (const w of this.warns) { const k = w.t / w.life, x = Math.round(w.x - cx); g.fillStyle = 'rgba(255,60,40,' + (0.25 + 0.5 * k).toFixed(2) + ')'; const gy = this.groundY(Math.floor(w.x / T)) - cy; g.fillRect(x - 8 - 4 * (1 - k), gy - 2, 16 + 8 * (1 - k), 2); g.fillRect(x - 1, 0, 2, gy * k); }
    // nemici
    for (const e of this.enemies) if (e.dead) this.drawEnemy(g, e, cx, cy);
    for (const e of this.enemies) if (!e.dead) this.drawEnemy(g, e, cx, cy);
    // giocatore
    if (this.ghostDead) G.drawChar(g, this.ghostDead.x - cx, this.ghostDead.y - cy, this.ghostDead.look, { anim: 'dead', dt: this.ghostDead.t, face: this.ghostDead.face, alpha: Math.max(0, 1 - this.ghostDead.t) });
    for (const gh of this.ghosts) G.drawChar(g, gh.x - cx, gh.y - cy, gh.look, { anim: gh.anim, t: 0, face: gh.face, alpha: 0.35 * (1 - gh.t / 0.22), red: true });
    const p = this.p;
    if (this.result !== 'lose') {
      const blink = p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0 && p.dashT <= 0 && p.lungeT <= 0;
      if (p.onGround) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(p.x + 1 - cx), Math.round(p.y + p.h - 1 - cy), p.w - 2, 2); }
      const A = p.atk;
      const P2 = { anim: p.anim, t: p.t, face: p.face, alpha: blink ? 0.35 : 1 };
      if (A) { P2.atk = A.d.a; P2.atkP = Math.min(1, A.t / A.d.dur); }
      else if (p.atkAnim > 0) { P2.atk = this.cd.ranged ? 'shoot' : (this.cd.special.kind === 'heal' ? 'throw' : 'throw'); P2.atkP = 0.5; if (this.cd.special.kind === 'heal' && p.atkAnim > 0.2) { P2.atk = null; P2.anim = 'heal'; } }
      G.drawChar(g, p.x + p.w / 2 - cx, p.y + p.h - cy, this.look, P2);
    }
    // proiettili
    for (const s of this.shots) this.drawShot(g, s, cx, cy);
    this.fx.drawSlashes(g, cx, cy);
    this.fx.drawParticles(g, cx, cy);
    G.drawWeather(g, this.th.weather, cx, this.t);
    const extra = [{ x: p.x + p.w / 2, y: p.y + p.h / 2, r: 78, kind: 'player' }];
    for (const s of this.shots) if (s.kind === 'pbullet' || s.kind === 'ball') extra.push({ x: s.x, y: s.y, r: 14 });
    G.drawLighting(g, this.th.dark, this.lights, cx, cy, this.t, extra);
    G.drawForeground(g, this.th, cx);
    if (this.fx.flash > 0) { g.fillStyle = G.rgba(this.fx.flashCol && this.fx.flashCol[0] === '#' ? this.fx.flashCol : '#ffffff', Math.min(0.35, this.fx.flash * 2)); g.fillRect(0, 0, G.W, G.H); }
    if (this.hurtV > 0) { const gr = g.createRadialGradient(240, 135, 120, 240, 135, 300); gr.addColorStop(0, 'rgba(200,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,0,' + (this.hurtV * 1.4).toFixed(2) + ')'); g.fillStyle = gr; g.fillRect(0, 0, G.W, G.H); }
  };
  P.drawEnemy = function (g, e, cx, cy) {
    const x = e.x + e.w / 2 - cx, y = e.y + e.h - cy;
    if (x < -60 || x > 540) return;
    const Pp = { anim: e.anim, t: e.at, face: e.face, flash: e.flash > 0, dt: e.deadT || 0 };
    if (e.dead) { Pp.anim = e.yielded ? 'kneel' : 'dead'; Pp.alpha = e.yielded ? 1 : Math.max(0, 1 - (e.deadT - 0.8) / 0.8); }
    if (e.atkType != null && !e.dead && (e.state === 'windup' || e.state === 'attack' || e.state === 'aim' || (e.boss && e.move))) { Pp.atk = e.atkType; Pp.atkP = e.atkP || 0; }
    if (e.state === 'stunned') Pp.anim = 'hurt';
    if (!e.dead && e.onGround) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(e.x + 1 - cx), Math.round(e.y + e.h - 1 - cy), e.w - 2, 2); }
    G.drawChar(g, x, y, e.look, Pp);
    if (!e.dead && e.state === 'windup' && Math.floor(this.t * 12) % 2 === 0) { g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(x) - 1, Math.round(e.y - cy) - 10, 2, 5); g.fillRect(Math.round(x) - 1, Math.round(e.y - cy) - 4, 2, 2); }
    if (!e.dead && e.state === 'aim') { g.fillStyle = 'rgba(255,40,40,0.5)'; const yy = Math.round(e.y + 8 - cy); const len = 200 * (1 - e.t / (e.T.aim || 0.7)); g.fillRect(e.face > 0 ? Math.round(x + 6) : Math.round(x - 6 - len), yy, Math.round(len), 1); }
    if (!e.dead && !e.boss && e.hp < e.max) { g.fillStyle = '#1a0a0a'; g.fillRect(Math.round(x) - 8, Math.round(e.y - cy) - 8, 16, 3); g.fillStyle = '#e83a3a'; g.fillRect(Math.round(x) - 7, Math.round(e.y - cy) - 7, Math.max(0, Math.round(14 * e.hp / e.max)), 1); }
    if (e.state === 'stunned' && !e.dead) { for (let i = 0; i < 3; i++) { const a = this.t * 6 + i * 2.1; g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x + Math.cos(a) * 10), Math.round(e.y - cy - 6 + Math.sin(a) * 3), 2, 2); } }
  };
  P.drawShot = function (g, s, cx, cy) {
    const x = Math.round(s.x - cx), y = Math.round(s.y - cy);
    switch (s.kind) {
      case 'ball': g.fillStyle = '#141418'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#8a8a92'; g.fillRect(x - 1, y - 1, 1, 1); break;
      case 'pbullet': g.fillStyle = '#fff6c0'; g.fillRect(x - 2, y, 4, 1); g.fillStyle = '#ffb040'; g.fillRect(x - 3 * G.sign(s.vx), y, 2, 1); break;
      case 'bomb': case 'pbomb': g.fillStyle = '#141418'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#5a5a62'; g.fillRect(x - 1, y - 2, 1, 1); g.fillStyle = Math.floor(s.t * 20) % 2 ? '#ffe040' : '#ff6a1a'; g.fillRect(x + 1, y - 4, 2, 2); break;
      case 'spear': { g.save(); g.translate(x, y); g.rotate(Math.atan2(s.vy, s.vx)); g.fillStyle = '#7a5030'; g.fillRect(-9, 0, 14, 1); g.fillStyle = '#d0d4dc'; g.fillRect(5, -1, 4, 3); g.restore(); break; }
      case 'wave': case 'pwave': g.fillStyle = s.kind === 'pwave' ? 'rgba(255,210,120,0.85)' : 'rgba(220,190,150,0.85)'; g.fillRect(x - 3, y - 4, 6, 10); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 6, 2, 3); break;
      case 'shard': { const ice = /ice/.test(this.d.theme); g.fillStyle = ice ? '#d8f0ff' : '#b070ff'; g.fillRect(x - 2, y - 7, 4, 8); g.fillRect(x - 1, y + 1, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 6, 1, 5); break; }
    }
  };
  P.drawPickup = function (g, k, cx, cy) {
    const x = Math.round(k.x - cx), y = Math.round(k.y - cy + (k.stat ? Math.sin(k.t * 3) * 1.5 : 0));
    if (x < -8 || x > 488) return;
    if (k.kind === 'coin') {
      const w = Math.max(1, Math.round(Math.abs(Math.cos(k.t * 4)) * 5));
      g.fillStyle = '#6a4404'; g.fillRect(x - Math.ceil(w / 2) - 1, y - 3, w + 2, 7);
      g.fillStyle = '#f2c14e'; g.fillRect(x - Math.ceil(w / 2), y - 2, w, 5);
      g.fillStyle = '#fff3a8'; g.fillRect(x - Math.ceil(w / 2), y - 2, 1, 2);
    } else if (k.kind === 'food') {
      g.fillStyle = '#140a06'; g.fillRect(x - 5, y - 4, 10, 8);
      g.fillStyle = '#b8683a'; g.fillRect(x - 4, y - 3, 6, 6); g.fillStyle = '#f0e0c0'; g.fillRect(x + 2, y - 1, 3, 2); g.fillStyle = '#d88a5a'; g.fillRect(x - 3, y - 2, 2, 1);
    }
  };
  P.drawFlag = function (g, x, y) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 60, 4, 60);
    g.fillStyle = '#6a4428'; g.fillRect(x, y - 60, 2, 60);
    g.fillStyle = '#f2c14e'; g.fillRect(x - 1, y - 62, 4, 3);
    for (let i = 0; i < 24; i++) { const yy = Math.round(Math.sin(this.t * 6 - i * 0.35) * 2); g.fillStyle = i === 0 ? '#140a06' : '#1a1416'; g.fillRect(x + 2 + i, y - 58 + yy, 1, 16); }
    const yy = Math.round(Math.sin(this.t * 6 - 4) * 2);
    g.fillStyle = '#f0e8d8'; g.fillRect(x + 11, y - 54 + yy, 6, 5); g.fillRect(x + 12, y - 49 + yy, 4, 2);
    g.fillStyle = '#1a1416'; g.fillRect(x + 12, y - 53 + yy, 1, 2); g.fillRect(x + 15, y - 53 + yy, 1, 2);
    g.fillStyle = '#b3202a'; g.fillRect(x + 8, y - 46 + yy, 12, 1); g.fillRect(x + 8, y - 56 + yy, 1, 10); g.fillRect(x + 19, y - 56 + yy, 1, 10);
  };
  P.drawChest = function (g, c, cx, cy) {
    const x = Math.round(c.x - cx), y = Math.round(c.y - cy);
    g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 1, 18, 14);
    g.fillStyle = '#7a4a1a'; g.fillRect(x, y + 4, 16, 8); g.fillStyle = '#f2c14e'; g.fillRect(x, y + 4, 16, 1); g.fillRect(x + 7, y + 5, 2, 3);
    if (c.open) { g.fillStyle = '#5a3410'; g.fillRect(x, y - 4, 16, 4); g.fillStyle = '#fff3a8'; g.fillRect(x + 2, y + 3, 12, 1); }
    else { g.fillStyle = '#8a5a24'; g.fillRect(x, y, 16, 5); g.fillStyle = '#f2c14e'; g.fillRect(x, y, 16, 1); if (Math.sin(this.t * 4) > 0.5) { g.fillStyle = '#ffffff'; g.fillRect(x + 12, y - 3, 1, 1); } }
  };
  P.drawCaptive = function (g, cx, cy) {
    const c = this.captive, x = c.x - cx, y = c.y - cy, L = G.LOOKS[c.key] || G.LOOKS.schiavo;
    c.t += 1 / 60;
    if (c.kind === 'cauldron') {
      g.fillStyle = 'rgba(255,140,40,0.5)'; g.fillRect(Math.round(x) - 10, Math.round(y) - 2, 20, 2);
      G.drawChar(g, x, y - (c.freed ? 0 : 6), L, { anim: c.freed ? 'victory' : 'hang', t: this.t, face: -1 });
      if (!c.freed) { G.drawProp(g, 'cauldronD', Math.round(x), Math.round(y), Math.random, this.th); if (Math.random() < 0.3) this.fx.smoke(c.x + G.rnd(-8, 8), c.y - 20, 1); }
    } else if (c.kind === 'gallows') {
      G.drawChar(g, x, y - (c.freed ? 0 : 10), L, { anim: c.freed ? 'victory' : 'hang', t: this.t, face: -1 });
      if (!c.freed) { g.fillStyle = '#a8864a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 32, 6, 2); }
    } else if (c.kind === 'chains') {
      G.drawChar(g, x, y, L, { anim: c.freed ? 'victory' : 'kneel', t: this.t, face: -1 });
      if (!c.freed) { g.fillStyle = '#7a7a82'; g.fillRect(Math.round(x) - 7, Math.round(y) - 18, 14, 2); }
    } else {
      G.drawChar(g, x, y, L, { anim: c.freed ? 'victory' : 'idle', t: this.t, face: -1 });
    }
    if (!c.freed && Math.floor(this.t * 2) % 2 === 0) { g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 46, 2, 6); g.fillRect(Math.round(x) - 1, Math.round(y) - 38, 2, 2); }
  };
  // testi nitidi (cartelli, numeri)
  P.drawTop = function (ctx) {
    const cx = this.cx || 0, cy = this.cy || 0, p = this.p;
    for (const s of this.signs) {
      if (Math.abs(s.x - (p.x + p.w / 2)) > 90) continue;
      const str = this.signText(s.t); const x = G.clamp(s.x - cx, 90, 390), y = s.y - 42 - cy;
      ctx.font = '700 7.5px ' + G.FONT; const w = Math.min(230, ctx.measureText(str).width + 14);
      ctx.fillStyle = 'rgba(20,12,8,0.85)'; ctx.fillRect(x - w / 2, y - 8, w, 16); ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, y - 8, w, 16);
      G.txt(ctx, str, x, y, 7.5, '#fbefd5', 'center', null, false);
    }
    this.fx.drawTexts(ctx, cx, cy);
  };
  P.signText = function (k) {
    const L = G.Input.label;
    return {
      move: 'Muoviti con ' + L('move'),
      jump: 'Salta con ' + L('jump') + ' (tieni premuto = più in alto)',
      attack: 'Attacca con ' + L('attack') + ': premi 3 volte per la combo!',
      dash: L('dash') + ' = scatto: sei intoccabile mentre scatti',
      special: 'Colpendo carichi la FURIA: usala con ' + L('special') + '. ' + L('swap') + ' cambia pirata'
    }[k] || '';
  };
  G.Land = Land;
})(window.G);
