/* field.js — livelli a piedi visti dall'alto: tutta la ciurma in campo (uno comandato da te, gli altri dall'IA),
   movimento, combattimento, danni, rianimazione, arene, obiettivi, disegno */
(function (G) {
  const T = 16;
  let UID = 1;

  function Field(game, level, stage) {
    this.game = game; this.L = level;
    const d = this.d = Object.assign({}, level, stage || {}); delete d.stages;
    this.th = G.THEMES[d.theme];
    this.fx = new G.FX(); this.fx.top = true;
    this.t = 0; this.result = null; this.resT = 0; this.lock = 0; this.slow = 0; this.hurtV = 0; this.coins = 0;
    this.rng = G.rng(((level.seed || level.id) * 7919 + (stage ? 101 : 0)) | 0);
    const DL = level.dl || level.id; this.diff = 1 + (DL - 1) * 0.04; this.ddmg = 1 + (DL - 1) * 0.025;
    this.crewN = game.crewRun.length; this.hpScale = 0.75 + 0.12 * this.crewN;
    this.m = G.Gen.build(d, this.th, this.rng);
    this.units = []; this.shots = []; this.bombs = []; this.rings = []; this.warns = []; this.picks = []; this.crates = [];
    this.fights = {}; this.bosses = []; this.targets = []; this.allies = [];
    for (const c of this.m.coins) this.picks.push({ kind: 'coin', x: c.x, y: c.y, vx: 0, vy: 0, t: Math.random() * 6, stat: true });
    for (const c of this.m.crates) this.crates.push({ x: c.x, y: c.y, r: 6, hp: 1 });
    // ciurma
    this.crew = [];
    game.crewRun.forEach((m, i) => {
      const a = i * 2.1, u = this.mkCrew(m, this.m.start.x + Math.cos(a) * (i ? 14 : 0), this.m.start.y + Math.sin(a) * (i ? 14 : 0));
      this.crew.push(u);
    });
    this.pi = Math.max(0, this.crew.findIndex((u) => !u.ko));
    // nemici
    for (const s of this.m.spawns) this.spawnEnemy(this.pickType(), s.x, s.y, { room: s.room });
    this.mats = {};
    // Capitolo II: più alta è la taglia, più cacciatori di taglie si infilano nei livelli
    if (G.Save.ch === 2 && d.kind !== 'boss' && this.m.spawns.length) {
      const n = G.bountyHunters ? G.bountyHunters() : 0;
      for (let i = 0; i < n; i++) { const s = this.m.spawns[Math.floor(this.rng() * this.m.spawns.length)]; this.spawnEnemy('cacciatore', s.x + 6, s.y, { room: s.room, faction: 'cacciatori' }); }
    }
    if (d.kind === 'boss') {
      (d.boss || []).forEach((k, i) => this.spawnBoss(k, this.m.boss.x, this.m.boss.y + (i - (d.boss.length - 1) / 2) * 40));
      this.lock = 1.5; G.Audio.play('roar');
      this.fx.say(d.boss.length > 1 ? 'Le Sorelle Scarlatte' : G.BOSSES[d.boss[0]].name, '#ff6a5a', 2.2);
    }
    if (d.kind !== 'boss') this.initGoal();
    this.art = G.renderMap(this.m, this.th, (level.seed || level.id) * 31 + 7);
    this.cam = { x: 0, y: 0 }; this.snapCam();
  }
  const P = Field.prototype;
  Field.prototype.isField = true;

  P.pickType = function () {
    const e = this.d.enemies || { spadaccino: 1 }; let tot = 0; for (const k in e) tot += e[k];
    let v = this.rng() * tot; for (const k in e) { v -= e[k]; if (v <= 0) return k; } return Object.keys(e)[0];
  };
  P.mkCrew = function (m, x, y) {
    const C = G.CREW[m.key];
    return { id: UID++, team: 'crew', kind: 'crew', key: m.key, m, C, look: G.LOOKS[m.key], x, y, r: m.key === 'tobias' || m.key === 'bram' ? 6 : 5, vx: 0, vy: 0, kx: 0, ky: 0, ang: 0,
      hp: m.hp, max: m.max, ko: m.ko, mult: 1 + 0.15 * ((m.lv || 1) - 1), furia: m.furia || 0, spd: C.spd * 0.74,
      atk: null, step: 0, queue: false, inv: 0, hurt: 0, roll: 0, rollCD: 0, shootCD: 0, flash: 0, t: Math.random() * 5, rev: 0, ai: { cd: 0, dodgeCD: 0, stuck: 0, side: Math.random() < 0.5 ? 1 : -1 } };
  };
  P.spawnEnemy = function (type, x, y, extra) {
    const T0 = G.ENEMY_TYPES[type], look = G.makeEnemyLook((extra && extra.faction) || this.d.faction, type, this.rng);
    const e = Object.assign({ id: UID++, team: 'enemy', kind: 'enemy', type, T: T0, look, x, y, r: T0.armor ? 7 : 5, vx: 0, vy: 0, kx: 0, ky: 0, ang: Math.random() * 6.28,
      hp: T0.hp * this.diff * this.hpScale, max: T0.hp * this.diff * this.hpScale, dmg: T0.dmg, spd: T0.spd * 0.8, state: 'idle', t: G.rnd(0.5, 2), cd: G.rnd(0.3, 1), flash: 0, stun: 0, inv: 0, dead: false, at: Math.random() * 5, target: null, orbit: Math.random() < 0.5 ? 1 : -1 }, extra || {});
    this.units.push(e); return e;
  };
  P.spawnBoss = function (key, x, y) {
    const B = G.BOSSES[key], look = Object.assign({}, G.LOOKS[B.look]); if (B.scale) look.scale = B.scale;
    const s = look.scale || 1.5, hp = B.hp * (1 + ((this.L.dl || this.L.id) - 1) * 0.012) * (0.55 + 0.32 * this.crewN) / (this.d.boss && this.d.boss.length > 1 ? 1.4 : 1);
    const b = { id: UID++, team: 'enemy', kind: 'boss', key, B, T: { spd: B.spd }, look, x, y, r: Math.round(6 * s), vx: 0, vy: 0, kx: 0, ky: 0, ang: Math.PI,
      hp, max: hp, dmg: B.dmg, spd: B.spd * 0.85, state: 'idle', t: 1.2, move: null, flash: 0, stun: 0, inv: 0, dead: false, phase2: false, at: 0, last: null, target: null };
    this.units.push(b); this.bosses.push(b); return b;
  };

  // ---------------- utilità ----------------
  P.player = function () { return this.crew[this.pi]; };
  P.aliveCrew = function () { return this.crew.filter((u) => !u.ko); };
  P.enemies = function () { return this.units.filter((u) => !u.dead); };
  P.blocked = function (x, y, r) {
    const m = this.m;
    if (m.blockWalk(Math.floor((x - r) / T), Math.floor((y - r) / T)) || m.blockWalk(Math.floor((x + r) / T), Math.floor((y - r) / T)) ||
      m.blockWalk(Math.floor((x - r) / T), Math.floor((y + r) / T)) || m.blockWalk(Math.floor((x + r) / T), Math.floor((y + r) / T))) return true;
    if (this.targets && this.targets.length && this.targetBlock(x, y, r)) return true;
    return false;
  };
  P.targetBlock = function (x, y, r) { for (const t of this.targets) if (!t.done && Math.abs(t.x - x) < 6 + r && Math.abs(t.y - y) < 6 + r) return true; return false; };
  P.move = function (u, dt) {
    u.hitWall = false;
    const vx = u.vx + u.kx, vy = u.vy + u.ky;
    u.kx *= Math.max(0, 1 - 9 * dt); u.ky *= Math.max(0, 1 - 9 * dt);
    if (u.air) { u.x += vx * dt; u.y += vy * dt; return; }
    const nx = u.x + vx * dt; if (!this.blocked(nx, u.y, u.r)) u.x = nx; else { u.hitWall = true; u.kx = 0; }
    const ny = u.y + vy * dt; if (!this.blocked(u.x, ny, u.r)) u.y = ny; else { u.hitWall = true; u.ky = 0; }
  };
  P.separate = function () {
    const all = this.crew.filter((u) => !u.ko).concat(this.units.filter((u) => !u.dead && !u.air));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
      if (d < min && d > 0.01) {
        const push = (min - d) / 2, nx = dx / d, ny = dy / d;
        const wa = a.kind === 'boss' ? 0.1 : 1, wb = b.kind === 'boss' ? 0.1 : 1;
        if (!this.blocked(a.x - nx * push * wa, a.y - ny * push * wa, a.r)) { a.x -= nx * push * wa; a.y -= ny * push * wa; }
        if (!this.blocked(b.x + nx * push * wb, b.y + ny * push * wb, b.r)) { b.x += nx * push * wb; b.y += ny * push * wb; }
      }
    }
  };
  P.enemiesNear = function (x, y, r) { let n = 0; for (const e of this.units) if (!e.dead && G.dist(x, y, e.x, e.y) < r) n++; return n; };
  P.fightingAt = function (u) { return this.enemiesNear(u.x, u.y, 120) > 0; };
  P.opponents = function (u) { return u.team === 'crew' ? this.units.filter((e) => !e.dead) : this.crew.filter((c) => !c.ko); };
  P.nearestOpp = function (u, maxD, needLos) {
    let best = null, bd = maxD || 1e9;
    for (const o of this.opponents(u)) { const d = G.dist(u.x, u.y, o.x, o.y); if (d < bd && (!needLos || this.m.los(u.x, u.y, o.x, o.y))) { bd = d; best = o; } }
    return best;
  };
  // bersaglio automatico per gli attacchi del giocatore
  P.autoTarget = function (u, range) {
    let best = null, bs = 1e9;
    for (const o of this.units) {
      if (o.dead) continue; const d = G.dist(u.x, u.y, o.x, o.y); if (d > range) continue;
      const da = Math.abs(G.angDiff(u.ang, Math.atan2(o.y - u.y, o.x - u.x)));
      const score = d + da * 40; if (score < bs && (da < 1.9 || d < 30)) { bs = score; best = o; }
    }
    return best;
  };

  // ---------------- attacchi ----------------
  // definizione colpo: a (anim), dur, s, e, dmg, kb, rx (portata), lunge, fin
  P.startAttack = function (u, d) {
    u.atk = { d, t: 0, hit: new Set(), lunged: false };
    G.Audio.play(d.dmg > 18 ? 'heavy' : 'slash');
  };
  P.arcOf = function (d) { return d.a === 3 ? 0.9 : d.a === 'slam' ? 2.2 : d.a === 'spin' ? 7 : 2.4; };
  P.updateAttack = function (u, dt) {
    const A = u.atk, d = A.d; A.t += dt;
    if (!A.lunged && A.t >= d.s) {
      A.lunged = true;
      if (d.lunge) { u.kx += Math.cos(u.ang) * d.lunge * 0.8; u.ky += Math.sin(u.ang) * d.lunge * 0.8; }
      const col = u.C ? u.C.color : '#ff8a6a', s = u.look.scale || 1, reach = (d.rx || 24) * 0.85 * s;
      if (d.a === 3) this.fx.slash({ kind: 'thrust', x: u.x, y: u.y, ang: u.ang, r: reach, c: col, life: 0.15 });
      else if (d.a === 'spin') this.fx.slash({ x: u.x, y: u.y, ang: u.ang, r: reach * 0.8, a0: 0, a1: Math.PI * 2, c: col, w: 3, life: 0.2 });
      else { const rev = d.a === 2; this.fx.slash({ x: u.x, y: u.y, ang: u.ang, r: reach * 0.75, a0: rev ? -1.2 : 1.2, a1: rev ? 1.2 : -1.2, c: col, w: d.a === 'slam' ? 6 : 4, life: 0.17 }); }
      if (d.a === 'slam') { this.fx.shake(d.shake || 4, 0.2); this.fx.dust(u.x + Math.cos(u.ang) * 20, u.y + Math.sin(u.ang) * 20, 12); }
    }
    if (d.multi) { A.mt = (A.mt || 0) + dt; if (A.mt >= d.multi) { A.mt = 0; A.hit.clear(); this.fx.slash({ x: u.x, y: u.y, ang: u.ang, r: (d.rx || 30) * 0.7, a0: 0, a1: Math.PI * 2, c: u.C ? u.C.color : '#ff6a4a', w: 3, life: 0.14 }); } }
    if (A.t >= d.s && A.t <= d.e) this.hitArc(u, (d.rx || 24) * 0.85 * (u.look.scale || 1), this.arcOf(d), d.dmg * (u.mult || 1), d.kb || 100, d.fin, A.hit);
    return A.t >= d.dur;
  };
  P.hitArc = function (u, range, arc, dmg, kb, fin, set) {
    let any = false;
    for (const v of this.opponents(u)) {
      if (set && set.has(v)) continue;
      const dx = v.x - u.x, dy = v.y - u.y, dd = Math.hypot(dx, dy) - v.r;
      if (dd > range) continue;
      if (arc < 6.28 && Math.abs(G.angDiff(u.ang, Math.atan2(dy, dx))) > arc / 2 + 0.15) continue;
      if (set) set.add(v);
      this.damage(v, dmg, u, kb, fin); any = true;
    }
    if (u.team === 'crew') {
      for (const c of this.crates) if (!c.broken && G.dist(u.x, u.y, c.x, c.y) < range + 6 && Math.abs(G.angDiff(u.ang, Math.atan2(c.y - u.y, c.x - u.x))) < arc / 2 + 0.3) this.breakCrate(c);
      if (this.targets.length) this.hitTargets(u.x, u.y, range, u.ang, arc);
      for (const s of this.shots) {
        if (s.team !== 'enemy' || s.kind !== 'ball') continue;
        if (G.dist(u.x, u.y, s.x, s.y) < range + 4) {
          s.team = 'crew'; s.vx = -s.vx * 1.3; s.vy = -s.vy * 1.3; s.dmg *= 2; s.life = 1.2; s.hit = new Set();
          this.fx.spark(s.x, s.y, 1, true); this.fx.text(s.x, s.y - 8, 'RIMANDATO!', '#9af0ff', 7, 0.6); G.Audio.play('parry');
        }
      }
    }
    return any;
  };
  P.damage = function (v, dmg, src, kb, fin) {
    if (v.dead || v.ko || v.inv > 0 || v.roll > 0 || v.air) return false;
    const a = src ? Math.atan2(v.y - src.y, v.x - src.x) : 0;
    const isPlayer = v === this.player(), byPlayer = src === this.player();
    if (v.team === 'crew') { dmg *= this.ddmg * (v.key === 'tobias' ? 0.85 : 1); if (!isPlayer) dmg *= 0.85; }
    else if (src && src.team === 'crew' && src !== this.player()) dmg *= 0.7;
    if (v.T && v.T.shield && !fin && v.state !== 'attack' && v.state !== 'stun' && src && Math.abs(G.angDiff(v.ang, a + Math.PI)) < 1.1) {
      dmg *= 0.2; this.fx.spark(v.x, v.y, 1, false); this.fx.text(v.x, v.y - 12, 'PARATA', '#9ac8ff', 7, 0.5); G.Audio.play('block');
      if (src) { src.kx -= Math.cos(a) * 110; src.ky -= Math.sin(a) * 110; }
      v.hp -= dmg; v.flash = 0.06; if (v.hp <= 0) this.kill(v, a); return true;
    }
    if (v.kind === 'boss' && v.state === 'stunned') dmg *= 1.5;
    v.hp -= dmg; v.flash = 0.11;
    const heavy = v.kind === 'boss' ? 0.08 : (v.T && v.T.armor && !fin) ? 0.35 : 1;
    v.kx += Math.cos(a) * kb * heavy; v.ky += Math.sin(a) * kb * heavy;
    if (v.team === 'enemy' && v.kind !== 'boss' && (!v.T.armor || fin || v.state === 'chase' || v.state === 'idle')) { v.stun = fin ? 0.5 : 0.28; v.state = 'stun'; }
    if (v.team === 'crew') { v.inv = isPlayer ? 0.75 : 0.5; if (!(v.C.armor && v.atk)) { v.hurt = 0.22; v.atk = null; v.step = 0; } if (isPlayer) { this.hurtV = 0.3; this.fx.shake(3, 0.18); } }
    this.fx.spark(v.x, v.y - 2, Math.cos(a) >= 0 ? 1 : -1, fin);
    this.fx.blood(v.x, v.y, Math.cos(a) >= 0 ? 1 : -1, fin ? 8 : 4); this.stain(v.x, v.y, fin ? 3 : 1);
    const show = isPlayer || byPlayer || v.kind === 'boss' || src && src.team === 'crew';
    if (show) this.fx.text(v.x + G.rnd(-4, 4), v.y - 10, Math.round(dmg), v.team === 'crew' ? '#ff6a5a' : fin ? '#ffd040' : '#ffffff', fin ? 9 : 7, 0.6);
    if (isPlayer || byPlayer) { this.fx.hitstop(fin ? 0.08 : 0.04); if (byPlayer) this.fx.shake(fin ? 3 : 1.4, 0.12); }
    G.Audio.play(v.team === 'crew' ? 'hurt' : fin ? 'crit' : 'hit');
    if (src && src.team === 'crew') src.furia = Math.min(100, (src.furia || 0) + (fin ? 9 : 6));
    if (v.hp <= 0) { if (v.team === 'crew') this.knockout(v); else this.kill(v, a); }
    return true;
  };
  P.stain = function (x, y, n) {
    const g = this.art.floor.getContext('2d');
    for (let i = 0; i < n + 1; i++) { g.fillStyle = ['#7a0e14', '#5a0a10', '#9a1a20'][i % 3]; g.fillRect(Math.round(x + G.rnd(-5, 5)), Math.round(y + G.rnd(-3, 5)), 1 + (Math.random() < 0.5 ? 1 : 0), 1); }
  };
  P.kill = function (e, a) {
    e.dead = true; e.deadT = 0; e.hp = 0; e.kx = Math.cos(a) * 140; e.ky = Math.sin(a) * 140; e.state = 'dead';
    this.fx.blood(e.x, e.y, Math.cos(a) >= 0 ? 1 : -1, 12); this.fx.smoke(e.x, e.y, 6); this.stain(e.x, e.y, 8);
    if (e.kind === 'boss') {
      this.slow = 1.0; this.fx.shake(6, 0.6); G.Audio.play('boom');
      if (e.B.yield) { e.yielded = true; e.kx = e.ky = 0; this.fx.text(e.x, e.y - 18, 'MI ARRENDO!', '#ffe08a', 10, 1.6); }
      for (let i = 0; i < 18; i++) this.drop('coin', e.x, e.y, 160);
    } else {
      const n = (e.T.coins || 2) + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) this.drop('coin', e.x, e.y, 110);
      if (Math.random() < 0.1) this.drop('food', e.x, e.y, 60);
    }
  };
  P.drop = function (kind, x, y, sp) { const a = Math.random() * 6.28, s = G.rnd(sp * 0.3, sp); this.picks.push({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0 }); };
  P.breakCrate = function (c) {
    c.broken = true; G.Audio.play('break');
    this.fx.burst(c.x, c.y, 14, { cols: ['#7a5030', '#9a6a40', '#5a3a20'], spd: [60, 160], life: [0.3, 0.6], size: 2 });
    const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.drop('coin', c.x, c.y, 90);
    if (Math.random() < 0.35) this.drop('food', c.x, c.y, 40);
    if (G.Save.ch === 2 && Math.random() < 0.45) { const ks = Object.keys(G.Yard.MATS); this.drop('mat', c.x, c.y, 60); this.picks[this.picks.length - 1].mat = ks[Math.floor(Math.random() * ks.length)]; }
  };
  P.knockout = function (u) {
    u.hp = 0; u.ko = true; u.atk = null; u.rev = 0;
    this.fx.text(u.x, u.y - 14, 'K.O.!', '#ff4a3a', 10, 1.2); this.fx.smoke(u.x, u.y, 12); G.Audio.play('ko');
    if (!this.crew.some((c) => !c.ko && !c.temp)) { this.result = 'lose'; this.resT = 1.8; this.slow = 1.2; G.Audio.play('lose'); return; }
    if (u === this.player()) this.swap(true);
  };
  P.swap = function (forced, toIdx) {
    const p = this.player();
    if (!forced && (p.atk && p.atk.t < p.atk.d.dur * 0.5)) return false;
    const n = this.crew.length;
    for (let k = 1; k <= n; k++) {
      const j = toIdx != null ? toIdx : (this.pi + k) % n;
      if (!this.crew[j].ko && j !== this.pi && !this.crew[j].temp) {
        this.pi = j; const u = this.crew[j];
        this.fx.slash({ kind: 'ring', x: u.x, y: u.y, ang: 0, r: 14, c: u.C.color, w: 2, life: 0.3 }); G.Audio.play('swap');
        this.fx.text(u.x, u.y - 16, u.C.name.toUpperCase(), u.C.color, 8, 0.8);
        if (this.game.onSwap) this.game.onSwap();
        return true;
      }
      if (toIdx != null) return false;
    }
    return false;
  };

  // ---------------- speciali ----------------
  P.special = function (u, target) {
    const S = u.C.special;
    if (u.furia < S.cost) { if (u === this.player()) this.fx.text(u.x, u.y - 14, 'FURIA INSUFFICIENTE', '#ff9a6a', 6, 0.6); return false; }
    u.furia -= S.cost; G.Audio.play('special');
    if (u === this.player()) { this.fx.flash = 0.1; this.fx.flashCol = u.C.color; }
    if (target) u.ang = Math.atan2(target.y - u.y, target.x - u.x);
    switch (S.kind) {
      case 'whirl': u.atk = { d: { a: 'spin', dur: 0.8, s: 0, e: 0.8, dmg: 9, kb: 150, rx: 36, multi: 0.12 }, t: 0, hit: new Set(), lunged: true, special: true }; u.inv = 0.8; this.fx.text(u.x, u.y - 18, S.name.toUpperCase() + '!', '#ff4a3a', 9, 0.9); break;
      case 'bomb': { const tx = target ? target.x : u.x + Math.cos(u.ang) * 70, ty = target ? target.y : u.y + Math.sin(u.ang) * 70; this.throwBomb(u, tx, ty, 34 * u.mult, 46, 0.6); u.throwT = 0.3; break; }
      case 'lunge': u.lunge = 0.3; u.inv = 0.35; u.lungeSet = new Set(); this.fx.text(u.x, u.y - 18, S.name.toUpperCase() + '!', '#d8e6f4', 9, 0.8); break;
      case 'quake': this.quake(u); break;
      case 'triple': for (const da of [-0.22, 0, 0.22]) this.fireBullet(u, u.ang + da, 13 * u.mult, 2); break;
      case 'heal': {
        let rev = 0;
        for (const c of this.crew) { if (c.ko) { c.ko = false; c.hp = Math.round(c.max * 0.35); rev++; } else c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.35)); this.fx.burst(c.x, c.y, 10, { cols: ['#7aff8a', '#c8ffb0', '#ffffff'], spd: [10, 50], life: [0.4, 0.9], grav: -40, size: 2 }); }
        G.Audio.play('heal'); this.fx.text(u.x, u.y - 18, rev ? 'RIANIMATI!' : S.name.toUpperCase() + '!', '#7aff8a', 9, 1); u.throwT = 0.4;
        for (const e of this.units) if (!e.dead && G.dist(e.x, e.y, u.x, u.y) < 50) this.damage(e, 8 * u.mult, u, 260, true);
        break;
      }
    }
    return true;
  };
  P.quake = function (u) {
    this.fx.shake(7, 0.35); this.fx.dust(u.x, u.y, 24, '#a89070'); G.Audio.play('boom');
    this.rings.push({ x: u.x, y: u.y, r: 6, max: 80, spd: 170, team: 'crew', dmg: 24 * u.mult, hit: new Set(), src: u, c: '#ffd080' });
    u.atk = { d: { a: 'slam', dur: 0.4, s: 9, e: 9, dmg: 0 }, t: 0.2, hit: new Set(), lunged: true, special: true };
  };
  P.fireBullet = function (u, ang, dmg, pierce) {
    this.shots.push({ kind: 'pbullet', team: 'crew', x: u.x + Math.cos(ang) * 8, y: u.y + Math.sin(ang) * 8, vx: Math.cos(ang) * 300, vy: Math.sin(ang) * 300, dmg, life: 0.8, pierce: pierce || 0, hit: new Set(), src: u });
    this.fx.burst(u.x + Math.cos(ang) * 10, u.y + Math.sin(ang) * 10, 4, { cols: ['#fff6c0', '#ffb040'], spd: [30, 90], life: [0.05, 0.15], ang, spread: 0.8 });
    G.Audio.play('shot');
  };
  P.throwBomb = function (u, tx, ty, dmg, r, dur) {
    this.bombs.push({ x0: u.x, y0: u.y, tx, ty, t: 0, dur: dur || 0.8, team: u.team, dmg, r: r || 36, src: u });
  };

  // ---------------- aggiornamento ----------------
  P.update = function (dt) {
    const I = G.Input;
    if (I.hit('pause')) { this.game.pause(); return; }
    if (this.lock <= 0 && !this.result) {
      if (I.hit('swap')) this.swap(false);
      for (let k = 0; k < 6; k++) if (I.hitNum && I.hitNum(k)) this.swap(false, k);
    }
    if (this.fx.stop > 0) { this.fx.stop -= dt; return; }
    if (this.slow > 0) { this.slow -= dt; dt *= 0.35; }
    this.t += dt;
    if (this.lock > 0) this.lock -= dt;
    if (this.hurtV > 0) this.hurtV -= dt;
    if (this.result) { this.resT -= dt; if (this.resT <= 0) { this.syncCrew(); this.finished = this.result; } }
    const pl = this.player();
    for (const u of this.crew) {
      u.t += dt; if (u.flash > 0) u.flash -= dt;
      if (u.ko) { this.updateRevive(u, dt); continue; }
      if (u.inv > 0) u.inv -= dt; if (u.rollCD > 0) u.rollCD -= dt; if (u.shootCD > 0) u.shootCD -= dt; if (u.throwT > 0) u.throwT -= dt;
      if (u === pl && this.result !== 'lose') this.updatePlayer(u, dt, I);
      else if (this.result !== 'lose') G.AI.ally(this, u, dt);
      this.updateBody(u, dt);
    }
    for (const e of this.units) {
      e.at += dt; if (e.flash > 0) e.flash -= dt; if (e.inv > 0) e.inv -= dt;
      if (e.kind === 'boss') G.AI.boss(this, e, dt); else G.AI.enemy(this, e, dt);
      this.move(e, dt);
      if (e.dead) e.deadT += dt;
    }
    for (let i = this.units.length - 1; i >= 0; i--) { const e = this.units[i]; if (e.dead && e.deadT > 2.5 && e.kind !== 'boss') this.units.splice(i, 1); }
    this.separate();
    this.updateShots(dt); this.updateBombs(dt); this.updateRings(dt); this.updateWarns(dt);
    this.updatePicks(dt); this.updateArenas(dt); this.updateGoal(dt);
    this.fx.update(dt);
    this.updateCam(dt);
  };
  P.syncCrew = function () { for (const u of this.crew) { if (u.temp) continue; u.m.hp = Math.max(0, u.hp); u.m.ko = u.ko; u.m.furia = u.furia; } };

  P.updateBody = function (u, dt) {
    if (u.hurt > 0) { u.hurt -= dt; u.vx *= 0.8; u.vy *= 0.8; }
    if (u.lunge > 0) {
      u.lunge -= dt; u.vx = Math.cos(u.ang) * 380; u.vy = Math.sin(u.ang) * 380;
      for (const e of this.units) if (!e.dead && !u.lungeSet.has(e) && G.dist(u.x, u.y, e.x, e.y) < e.r + 12) { u.lungeSet.add(e); this.damage(e, 26 * u.mult, u, 200, true); }
      if (Math.random() < 0.7) this.ghost(u);
      if (u.lunge <= 0) { u.vx *= 0.2; u.vy *= 0.2; }
    }
    if (u.roll > 0) { u.roll -= dt; u.vx = Math.cos(u.rollA) * 240; u.vy = Math.sin(u.rollA) * 240; if (Math.random() < 0.5) this.ghost(u); if (u.roll <= 0) { u.vx *= 0.3; u.vy *= 0.3; } }
    if (u.atk) { if (this.updateAttack(u, dt)) { const was = u.atk; u.atk = null; if (u === this.player() && u.queue && u.C.combo && !was.special && u.step < u.C.combo.length - 1) { u.step++; this.startAttack(u, u.C.combo[u.step]); } else if (!(u === this.player())) { /* l'IA decide da sola */ } else u.step = 0; u.queue = false; } }
    this.move(u, dt);
  };
  P.ghost = function (u) { this.fx.burst(u.x, u.y, 1, { cols: [u.C ? u.C.color : '#ffffff'], spd: [0, 5], life: [0.15, 0.25], size: 3, kind: 'puff' }); };
  P.roll = function (u, ang) {
    if (u.rollCD > 0 || u.roll > 0) return false;
    u.atk = null; u.step = 0; u.roll = 0.22; u.rollCD = 0.5; u.rollA = ang; u.inv = Math.max(u.inv, 0.24);
    if (u === this.player()) G.Audio.play('dash'); this.fx.dust(u.x, u.y, 4); return true;
  };

  P.updatePlayer = function (u, dt, I) {
    const lockIn = this.lock > 0 || this.result;
    const mv = lockIn ? { x: 0, y: 0 } : I.move();
    const mag = Math.hypot(mv.x, mv.y);
    if (u.hurt > 0 || u.roll > 0 || u.lunge > 0) return;
    if (u.atk) {
      u.vx *= Math.max(0, 1 - 12 * dt); u.vy *= Math.max(0, 1 - 12 * dt);
      if (I.hit('attack')) u.queue = true;
      if (I.hit('dash') && !u.atk.special) this.roll(u, mag > 0.2 ? Math.atan2(mv.y, mv.x) : u.ang);
      if (u.atk && u.atk.special && mag > 0.2) { u.vx = mv.x * u.spd * 0.6; u.vy = mv.y * u.spd * 0.6; }
      return;
    }
    const tvx = mv.x * u.spd, tvy = mv.y * u.spd;
    u.vx = G.approach(u.vx, tvx, 900 * dt); u.vy = G.approach(u.vy, tvy, 900 * dt);
    if (mag > 0.2) u.ang = u.ang + G.angDiff(u.ang, Math.atan2(mv.y, mv.x)) * Math.min(1, dt * 16);
    if (lockIn) return;
    const tgt = this.autoTarget(u, u.C.ranged ? 170 : 64);
    if (u.C.ranged) {
      if (I.down('attack') && u.shootCD <= 0) { if (tgt) u.ang = Math.atan2(tgt.y - u.y, tgt.x - u.x); this.fireBullet(u, u.ang, u.C.ranged.dmg * u.mult, 0); u.shootCD = u.C.ranged.cd; u.throwT = 0.15; }
    } else if (I.hit('attack')) {
      if (tgt) u.ang = Math.atan2(tgt.y - u.y, tgt.x - u.x);
      u.step = 0; this.startAttack(u, u.C.combo[0]);
    }
    if (I.hit('special')) { const t2 = this.autoTarget(u, 140); this.special(u, t2); }
    if (I.hit('dash')) this.roll(u, mag > 0.2 ? Math.atan2(mv.y, mv.x) : u.ang);
  };

  P.updateRevive = function (u, dt) {
    let helper = null;
    for (const c of this.crew) if (!c.ko && c !== u && G.dist(c.x, c.y, u.x, u.y) < 20) { helper = c; break; }
    if (helper) {
      u.rev += dt;
      if (u.rev >= 1.6) { u.ko = false; u.hp = Math.round(u.max * 0.35); u.inv = 1.2; u.rev = 0; this.fx.text(u.x, u.y - 14, 'IN PIEDI!', '#7aff8a', 9, 1); G.Audio.play('heal'); this.fx.burst(u.x, u.y, 14, { cols: ['#7aff8a', '#ffffff'], spd: [20, 70], life: [0.4, 0.8], size: 2 }); }
    } else u.rev = Math.max(0, u.rev - dt * 0.5);
  };

  P.updateShots = function (dt) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
      let dead = s.life <= 0;
      if (!dead && this.m.blockShot(Math.floor(s.x / T), Math.floor(s.y / T))) { this.fx.spark(s.x, s.y, -G.sign(s.vx), false); dead = true; }
      if (!dead) for (const v of (s.team === 'crew' ? this.units : this.crew)) {
        if (v.dead || v.ko || s.hit.has(v)) continue;
        if (G.dist(s.x, s.y, v.x, v.y) < v.r + 2) {
          s.hit.add(v);
          if (this.damage(v, s.dmg, s.src || { x: s.x - s.vx * 0.05, y: s.y - s.vy * 0.05, team: s.team }, s.kind === 'spear' ? 160 : 80, false)) { if (s.pierce > 0) s.pierce--; else { dead = true; break; } }
        }
      }
      if (!dead && s.team === 'crew') for (const c of this.crates) if (!c.broken && G.dist(s.x, s.y, c.x, c.y) < 7) { this.breakCrate(c); dead = true; break; }
      if (!dead && s.team === 'crew') for (const tg of this.targets) if (!tg.done && G.dist(s.x, s.y, tg.x, tg.y) < 9) { this.hitTarget(tg); dead = true; break; }
      if (Math.random() < 0.5) this.fx.burst(s.x, s.y, 1, { cols: s.kind === 'pbullet' ? ['#ffd070'] : ['#8a8a92'], spd: [0, 8], life: [0.1, 0.2] });
      if (dead) this.shots.splice(i, 1);
    }
  };
  P.updateBombs = function (dt) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i]; b.t += dt;
      if (b.t >= b.dur) { this.explode(b.tx, b.ty, b.r, b.dmg, b.team, b.src); this.bombs.splice(i, 1); }
    }
  };
  P.explode = function (x, y, r, dmg, team, src) {
    this.fx.boom(x, y, r > 40 ? 1 : 0.7); G.Audio.play('boom');
    const scorch = this.art.floor.getContext('2d'); scorch.fillStyle = 'rgba(20,10,5,0.35)'; scorch.beginPath(); scorch.arc(Math.round(x), Math.round(y), r * 0.45, 0, 7); scorch.fill();
    const targets = team === 'crew' ? this.units : this.crew;
    for (const v of targets) if (!v.dead && !v.ko && G.dist(v.x, v.y, x, y) < r + v.r) this.damage(v, dmg, src || { x, y, team }, 240, true);
    if (team === 'crew') for (const c of this.crates) if (!c.broken && G.dist(c.x, c.y, x, y) < r) this.breakCrate(c);
    if (team === 'crew') this.hitTargets(x, y, r, null, 7);
  };
  P.updateRings = function (dt) {
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const g = this.rings[i]; g.r += g.spd * dt;
      const targets = g.team === 'crew' ? this.units : this.crew;
      for (const v of targets) {
        if (v.dead || v.ko || g.hit.has(v)) continue;
        const d = G.dist(v.x, v.y, g.x, g.y);
        if (Math.abs(d - g.r) < v.r + 4) { g.hit.add(v); this.damage(v, g.dmg, g.src || { x: g.x, y: g.y, team: g.team }, 220, true); }
      }
      if (g.r >= g.max) this.rings.splice(i, 1);
    }
  };
  P.warn = function (x, y, r, delay, fn) { this.warns.push({ x, y, r, t: 0, life: delay, fn }); };
  P.updateWarns = function (dt) { for (let i = this.warns.length - 1; i >= 0; i--) { const w = this.warns[i]; w.t += dt; if (w.t >= w.life) { w.fn(); this.warns.splice(i, 1); } } };

  P.updatePicks = function (dt) {
    const p = this.player();
    for (let i = this.picks.length - 1; i >= 0; i--) {
      const k = this.picks[i]; k.t += dt;
      if (!k.stat) {
        k.vx *= Math.max(0, 1 - 4 * dt); k.vy *= Math.max(0, 1 - 4 * dt);
        const nx = k.x + k.vx * dt, ny = k.y + k.vy * dt;
        if (!this.m.blockWalk(Math.floor(nx / T), Math.floor(ny / T))) { k.x = nx; k.y = ny; } else { k.vx *= -0.4; k.vy *= -0.4; }
        if (k.t > 0.4 && !p.ko) { const d = G.dist(k.x, k.y, p.x, p.y); if (d < 44) { k.x += (p.x - k.x) * Math.min(1, dt * 9); k.y += (p.y - k.y) * Math.min(1, dt * 9); } }
      }
      if (k.t < 0.25 && !k.stat) continue;
      for (const u of this.crew) {
        if (u.ko || G.dist(k.x, k.y, u.x, u.y) > 10) continue;
        if (k.kind === 'mat') { this.mats[k.mat] = (this.mats[k.mat] || 0) + 1; G.Audio.play('coin'); this.fx.text(k.x, k.y - 10, '+1 ' + G.Yard.MATS[k.mat].name.toUpperCase(), '#e8d8b0', 7, 0.9); }
        else if (k.kind === 'coin') { this.coins++; G.Audio.play('coin'); this.fx.burst(k.x, k.y, 3, { cols: ['#fff3a8', '#f2c14e'], spd: [20, 50], life: [0.15, 0.3] }); }
        else { const heal = this.crew.filter((c) => !c.ko).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; heal.hp = Math.min(heal.max, heal.hp + heal.max * 0.3); G.Audio.play('heal'); this.fx.text(heal.x, heal.y - 12, '+VITA', '#7aff8a', 8, 0.7); }
        this.picks.splice(i, 1); break;
      }
    }
  };

  // ---------------- scontri: arene e imboscate ----------------
  P.startFight = function (ri, waves, onDone, label) {
    const m = this.m, p = this.player();
    const A = this.fights[ri] = { state: 'fight', wave: 0, delay: 0.7, waves: waves || this.makeWaves(), onDone };
    this.setGates(ri, true);
    for (const u of this.crew) if (!u.ko && m.roomAt(u.x, u.y) !== ri) { this.fx.smoke(u.x, u.y, 6); u.x = p.x + G.rnd(-12, 12); u.y = p.y + G.rnd(-12, 12); if (this.blocked(u.x, u.y, u.r)) { u.x = p.x; u.y = p.y; } }
    this.fx.say(label || (this.d.deck ? 'ARREMBAGGIO!' : 'BATTAGLIA!'), '#ff6a5a', 1.4); G.Audio.play('roar'); G.Audio.setMusic('boss');
    return A;
  };
  P.fighting = function () { for (const k in this.fights) if (this.fights[k].state === 'fight') return true; return false; };
  P.updateArenas = function (dt) {
    const p = this.player(), m = this.m, room = m.roomAt(p.x, p.y);
    for (const ai of m.arenas) {
      if (this.fights[ai] || room !== ai) continue;
      const q = m.rooms[ai], inside = p.x > (q.x + 1) * T && p.x < (q.x + q.w - 1) * T && p.y > (q.y + 1) * T && p.y < (q.y + q.h - 1) * T;
      if (inside) this.startFight(ai);
    }
    for (const k in this.fights) {
      const A = this.fights[k], ri = +k; if (A.state !== 'fight') continue;
      if (A.delay > 0) { A.delay -= dt; if (A.delay <= 0) this.spawnWave(ri, A); continue; }
      if (!this.units.some((e) => e.arena === ri && !e.dead)) {
        A.wave++;
        if (A.wave < A.waves.length) { A.delay = 0.9; this.fx.say('ONDATA ' + (A.wave + 1), '#ffe08a', 1); }
        else { A.state = 'done'; this.setGates(ri, false); this.fx.say('VIA LIBERA!', '#9aff8a', 1.3); G.Audio.play('win'); G.Audio.setMusic('land'); if (A.onDone) A.onDone(); }
      }
    }
  };
  P.makeWaves = function (extra) {
    const DL = this.L.dl || this.L.id, nw = 2 + (DL > 20 ? 1 : 0) + (extra || 0), waves = [];
    for (let i = 0; i < nw; i++) { const n = 2 + Math.floor(DL / 12) + i, w = []; for (let k = 0; k < n; k++) w.push(this.pickType()); waves.push(w); }
    return waves;
  };
  P.setGates = function (ai, on) {
    for (const [x, y] of this.m.gates[ai] || []) {
      if (on && this.crew.some((u) => !u.ko && Math.floor(u.x / T) === x && Math.floor(u.y / T) === y)) continue;
      this.m.set(x, y, on ? 3 : 0);
      if (!on) this.fx.burst(x * T + 8, y * T + 8, 8, { cols: ['#7a5030', '#9a6a40', '#5a3a20'], spd: [40, 140], life: [0.3, 0.7], size: 2 });
      else this.fx.dust(x * T + 8, y * T + 8, 4);
    }
  };
  P.spawnWave = function (ai, A) {
    const q = this.m.rooms[ai], p = this.player();
    for (const type of A.waves[A.wave]) {
      let x, y, tries = 0;
      do { x = (q.x + 1 + Math.random() * (q.w - 2)) * T; y = (q.y + 1 + Math.random() * (q.h - 2)) * T; tries++; }
      while ((this.blocked(x, y, 6) || G.dist(x, y, p.x, p.y) < 70) && tries < 30);
      const e = this.spawnEnemy(type, x, y, { arena: ai, room: ai, state: 'chase' });
      e.target = this.crew[Math.floor(Math.random() * this.crew.length)];
      this.fx.smoke(x, y, 10);
    }
  };
  P.updateGoal = function (dt) {
    if (this.result) return;
    if (this.d.kind === 'boss') { if (this.bosses.every((b) => b.dead)) this.win('VITTORIA!'); return; }
    this.goalStep(dt);
  };
  P.objective = function () {
    if (this.d.kind === 'boss') return this.bosses.length > 1 ? 'Sconfiggi le Sorelle Scarlatte' : 'Sconfiggi ' + this.bosses[0].B.name;
    if (this.fighting()) return 'Resisti alle ondate';
    return this.goalText();
  };
  P.win = function (msg) { if (this.result) return; this.result = 'win'; this.resT = 2.4; G.Audio.play('win'); this.fx.say(msg || 'MISSIONE COMPIUTA!', '#ffe08a', 2.2); };
  P.roomClear = function (ri) { return !this.units.some((e) => !e.dead && !e.sleep && this.m.roomAt(e.x, e.y) === ri); };

  // ---------------- camera ----------------
  P.camTarget = function () {
    const p = this.player(); const look = 18;
    let x = p.x + Math.cos(p.ang) * look - G.W / 2, y = p.y + Math.sin(p.ang) * look - G.H * (G.camFocus || 0.5);
    const MW = this.m.w * T, MH = this.m.h * T;
    x = MW < G.W ? (MW - G.W) / 2 : G.clamp(x, 0, MW - G.W);
    y = MH < G.H ? (MH - G.H) / 2 : G.clamp(y, 0, MH - G.H);
    return [x, y];
  };
  P.snapCam = function () { const c = this.camTarget(); this.cam.x = c[0]; this.cam.y = c[1]; };
  P.updateCam = function (dt) { const c = this.camTarget(); this.cam.x += (c[0] - this.cam.x) * Math.min(1, dt * 7); this.cam.y += (c[1] - this.cam.y) * Math.min(1, dt * 7); };

  // ---------------- disegno ----------------
  P.draw = function (g) {
    const off = this.fx.offset(), cx = Math.round(this.cam.x) + off[0], cy = Math.round(this.cam.y) + off[1];
    this.cx = cx; this.cy = cy;
    const th = this.th;
    g.fillStyle = th.walls.includes('water') ? (th.dark ? '#0a1a38' : '#14466e') : th.walls.includes('void') ? '#05030a' : '#140e0a';
    g.fillRect(0, 0, G.W, G.H);
    g.drawImage(this.art.floor, -cx, -cy);
    G.drawWaterAnim(g, this.m, th, cx, cy, this.t);
    // cancelli d'arena
    for (const k in this.fights) { if (this.fights[k].state !== 'fight') continue; for (const [x, y] of this.m.gates[k] || []) if (this.m.get(x, y) === 3) this.drawGate(g, x * T - cx, y * T - cy); }
    // obiettivo del livello
    if (this.goal) this.drawGoal(g, cx, cy);
    for (const c of this.crates) if (!c.broken) this.drawCrate(g, c.x - cx, c.y - cy);
    for (const k of this.picks) this.drawPick(g, k, cx, cy);
    // avvisi a terra
    for (const w of this.warns) { const k = w.t / w.life; g.strokeStyle = 'rgba(255,60,40,' + (0.4 + 0.5 * k).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(w.x - cx, w.y - cy, w.r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,60,40,' + (0.12 + 0.25 * k).toFixed(2) + ')'; g.beginPath(); g.arc(w.x - cx, w.y - cy, w.r * k, 0, 7); g.fill(); }
    for (const b of this.bombs) { if (b.team !== 'enemy') continue; const k = b.t / b.dur; g.strokeStyle = 'rgba(255,80,40,' + (0.3 + 0.6 * k).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(b.tx - cx, b.ty - cy, b.r * 0.8, 0, 7); g.stroke(); }
    // telegrafi dei nemici
    for (const e of this.units) this.drawTelegraph(g, e, cx, cy);
    // unità ordinate per profondità
    const list = [];
    for (const u of this.crew) list.push(u);
    for (const e of this.units) list.push(e);
    if (this.goal) this.goalActors(list);
    list.sort((a, b) => ((a.dead || a.ko) ? -1e4 : 0) + a.y - (((b.dead || b.ko) ? -1e4 : 0) + b.y));
    for (const u of list) this.drawUnit(g, u, cx, cy);
    // proiettili, bombe, onde
    for (const s of this.shots) this.drawShot(g, s, cx, cy);
    for (const b of this.bombs) { const k = b.t / b.dur, x = G.lerp(b.x0, b.tx, k) - cx, y = G.lerp(b.y0, b.ty, k) - cy - Math.sin(k * Math.PI) * 28; g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(G.lerp(b.x0, b.tx, k) - cx - 2), Math.round(G.lerp(b.y0, b.ty, k) - cy), 5, 2); g.fillStyle = '#141418'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); g.fillStyle = Math.floor(this.t * 20) % 2 ? '#ffe040' : '#ff6a1a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 4, 2, 2); }
    for (const r of this.rings) { g.strokeStyle = r.c || (r.team === 'enemy' ? 'rgba(255,190,140,0.9)' : '#ffd080'); g.lineWidth = 3; g.globalAlpha = 1 - r.r / r.max; g.beginPath(); g.arc(r.x - cx, r.y - cy, r.r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    this.fx.drawSlashes(g, cx, cy);
    this.fx.drawParticles(g, cx, cy);
    g.drawImage(this.art.over, -cx, -cy);
    G.drawFlames(g, this.m.lights, cx, cy, this.t);
    G.drawWeather(g, th.weather, cx, cy, this.t);
    if (th.tint) { g.fillStyle = th.tint; g.fillRect(0, 0, G.W, G.H); }
    const extra = this.crew.filter((u) => !u.ko).map((u) => ({ x: u.x, y: u.y, r: u === this.player() ? 90 : 50, kind: 'player' }));
    for (const s of this.shots) extra.push({ x: s.x, y: s.y, r: 14 });
    G.drawLighting(g, th.dark, this.m.lights, cx, cy, this.t, extra);
    if (this.fx.flash > 0) { g.fillStyle = G.rgba(this.fx.flashCol && this.fx.flashCol[0] === '#' ? this.fx.flashCol : '#ffffff', Math.min(0.3, this.fx.flash * 2)); g.fillRect(0, 0, G.W, G.H); }
    if (this.hurtV > 0) { const gr = g.createRadialGradient(G.W / 2, G.H / 2, Math.min(G.W, G.H) * 0.35, G.W / 2, G.H / 2, Math.max(G.W, G.H) * 0.7); gr.addColorStop(0, 'rgba(200,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,0,' + (this.hurtV * 1.3).toFixed(2) + ')'); g.fillStyle = gr; g.fillRect(0, 0, G.W, G.H); }
  };
  P.drawTelegraph = function (g, e, cx, cy) {
    if (e.dead) return;
    const x = e.x - cx, y = e.y - cy;
    if (e.state === 'windup' && e.kind !== 'boss') {
      const k = 1 - Math.max(0, e.t) / (e.T.leap ? 0.34 : e.T.windup);
      const r = (e.T.reach || 20) * (e.look.scale || 1) + 4;
      g.fillStyle = 'rgba(255,40,30,' + (0.1 + 0.25 * k).toFixed(2) + ')'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, e.T.leap ? 40 : r, e.ang - 1.2, e.ang + 1.2); g.closePath(); g.fill();
    }
    if (e.state === 'aim') { const len = 180; g.strokeStyle = 'rgba(255,40,40,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(e.ang) * len, y + Math.sin(e.ang) * len); g.stroke(); }
    if (e.kind === 'boss' && e.tele) {
      const t = e.tele; g.fillStyle = 'rgba(255,40,30,' + (0.12 + 0.2 * Math.abs(Math.sin(this.t * 10))).toFixed(2) + ')';
      if (t.kind === 'arc') { g.beginPath(); g.moveTo(x, y); g.arc(x, y, t.r, e.ang - t.a / 2, e.ang + t.a / 2); g.closePath(); g.fill(); }
      else if (t.kind === 'line') { g.save(); g.translate(x, y); g.rotate(e.ang); g.fillRect(0, -e.r, t.len, e.r * 2); g.restore(); }
      else if (t.kind === 'circle') { g.beginPath(); g.arc(t.x - cx, t.y - cy, t.r, 0, 7); g.fill(); }
    }
  };
  P.drawUnit = function (g, u, cx, cy) {
    const x = u.x - cx, y = u.y - cy;
    if (x < -40 || x > G.W + 40 || y < -40 || y > G.H + 40) return;
    if (u.goalActor) { this.drawGoalActor(g, u, x, y); return; }
    const isCrew = u.team === 'crew', isP = u === this.player();
    const Pp = { ang: u.ang, t: u.t || u.at, moving: Math.hypot(u.vx, u.vy) > 15, flash: u.flash > 0 };
    if (u.atk) { Pp.atk = u.atk.d.a; Pp.atkP = Math.min(1, u.atk.t / u.atk.d.dur); }
    else if (u.throwT > 0) { Pp.atk = u.C && u.C.ranged ? 'shoot' : 'throw'; Pp.atkP = 0.6; }
    else if (u.atkType != null && (u.state === 'windup' || u.state === 'attack' || u.state === 'aim' || (u.kind === 'boss' && u.move))) { Pp.atk = u.atkType; Pp.atkP = u.atkP || 0; }
    if (u.dead) { Pp.alpha = u.yielded ? 1 : Math.max(0, 1 - (u.deadT - 1.4)); Pp.ko = !u.yielded; Pp.moving = false; Pp.atk = null; }
    if (u.ko) { Pp.ko = true; Pp.moving = false; Pp.alpha = 0.85; }
    if (isCrew && !u.ko) Pp.ring = isP ? '#ffe08a' : u.temp ? 'rgba(255,255,255,0.35)' : G.rgba(u.C.color, 0.6);
    if (u.inv > 0 && isCrew && !u.roll && Math.floor(u.inv * 14) % 2 === 0) Pp.alpha = 0.45;
    if (u.air) Pp.lift = u.lift || 0;
    if (u.state === 'stunned') Pp.moving = true;
    G.drawUnit(g, x, y, u.look, Pp);
    // barre vita
    if (!u.dead && !u.ko && u.kind === 'enemy' && u.hp < u.max) { g.fillStyle = '#1a0a0a'; g.fillRect(Math.round(x) - 7, Math.round(y) - 13, 14, 3); g.fillStyle = '#e83a3a'; g.fillRect(Math.round(x) - 6, Math.round(y) - 12, Math.max(0, Math.round(12 * u.hp / u.max)), 1); }
    if (isCrew && !u.ko && !isP && u.hp < u.max) { g.fillStyle = '#140a06'; g.fillRect(Math.round(x) - 6, Math.round(y) - 13, 12, 3); g.fillStyle = u.hp / u.max < 0.3 ? '#ff4a3a' : '#5ad04a'; g.fillRect(Math.round(x) - 5, Math.round(y) - 12, Math.round(10 * u.hp / u.max), 1); }
    if (u.ko) { g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (u.rev / 1.6)); g.stroke(); if (Math.floor(this.t * 3) % 2) { g.fillStyle = '#ff6a5a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 16, 2, 5); g.fillRect(Math.round(x) - 1, Math.round(y) - 10, 2, 2); } }
    if (u.state === 'stunned' && !u.dead) for (let i = 0; i < 3; i++) { const a = this.t * 6 + i * 2.1; g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x + Math.cos(a) * 10), Math.round(y - 14 + Math.sin(a) * 3), 2, 2); }
    if (u.state === 'windup' && u.kind === 'enemy' && Math.floor(this.t * 12) % 2 === 0) { g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 20, 2, 5); g.fillRect(Math.round(x) - 1, Math.round(y) - 14, 2, 2); }
  };
  P.drawShot = function (g, s, cx, cy) {
    const x = Math.round(s.x - cx), y = Math.round(s.y - cy);
    if (s.kind === 'ball') { g.fillStyle = '#141418'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#9a9aa2'; g.fillRect(x - 1, y - 1, 1, 1); }
    else if (s.kind === 'pbullet') { g.fillStyle = '#fff6c0'; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = '#ffb040'; g.fillRect(Math.round(x - s.vx * 0.012), Math.round(y - s.vy * 0.012), 1, 1); }
    else if (s.kind === 'spear') { g.save(); g.translate(x, y); g.rotate(Math.atan2(s.vy, s.vx)); g.fillStyle = '#7a5030'; g.fillRect(-10, 0, 14, 1); g.fillStyle = '#d0d4dc'; g.fillRect(4, -1, 4, 3); g.restore(); }
    else if (s.kind === 'shard') { g.fillStyle = /ice/.test(this.d.theme) ? '#d8f0ff' : '#b070ff'; g.fillRect(x - 2, y - 2, 4, 4); }
  };
  P.drawGate = function (g, x, y) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#4a2e1a'; g.fillRect(x, y, 16, 16); g.fillStyle = '#7a5030'; for (let i = 1; i < 16; i += 5) g.fillRect(x + i, y + 1, 3, 14); g.fillStyle = '#c8c8d0'; g.fillRect(x + 2, y + 6, 12, 1); g.fillStyle = '#2a1a10'; g.fillRect(x, y + 14, 16, 2); };
  P.drawCrate = function (g, x, y) { x = Math.round(x - 7); y = Math.round(y - 7); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 2, y + 3, 14, 13); g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 1, 16, 16); g.fillStyle = '#8a5a34'; g.fillRect(x, y, 14, 10); g.fillStyle = '#6a4428'; g.fillRect(x, y + 10, 14, 4); g.fillStyle = '#5a3a20'; g.fillRect(x, y + 4, 14, 1); g.fillRect(x + 6, y, 2, 10); g.fillStyle = '#b8885a'; g.fillRect(x, y, 14, 1); };
  P.drawPick = function (g, k, cx, cy) {
    const x = Math.round(k.x - cx), y = Math.round(k.y - cy + (k.stat ? Math.sin(k.t * 3) * 1.5 : 0));
    if (x < -8 || x > G.W + 8 || y < -8 || y > G.H + 8) return;
    if (k.kind === 'coin') { const w = Math.max(1, Math.round(Math.abs(Math.cos(k.t * 4)) * 5)); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 2, y + 3, 5, 1); g.fillStyle = '#6a4404'; g.fillRect(x - Math.ceil(w / 2) - 1, y - 3, w + 2, 7); g.fillStyle = '#f2c14e'; g.fillRect(x - Math.ceil(w / 2), y - 2, w, 5); g.fillStyle = '#fff3a8'; g.fillRect(x - Math.ceil(w / 2), y - 2, 1, 2); }
    else if (k.kind === 'mat') { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 3, y + 4, 7, 1); g.fillStyle = '#140a06'; g.fillRect(x - 4, y - 4, 9, 8); g.fillStyle = G.Yard.MATS[k.mat].ico; g.fillRect(x - 3, y - 3, 7, 6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - 3, y - 3, 7, 1); }
    else { g.fillStyle = '#140a06'; g.fillRect(x - 5, y - 4, 10, 8); g.fillStyle = '#b8683a'; g.fillRect(x - 4, y - 3, 6, 6); g.fillStyle = '#f0e0c0'; g.fillRect(x + 2, y - 1, 3, 2); }
  };
  P.drawFlag = function (g, x, y) {
    x = Math.round(x); y = Math.round(y);
    g.strokeStyle = 'rgba(255,224,138,' + (0.4 + 0.3 * Math.sin(this.t * 4)).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 4, 12, 7, 0, 0, 7); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, y + 2, 14, 3);
    g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 26, 3, 30); g.fillStyle = '#6a4428'; g.fillRect(x, y - 26, 1, 30);
    for (let i = 0; i < 18; i++) { const yy = Math.round(Math.sin(this.t * 6 - i * 0.35) * 1.5); g.fillStyle = '#1a1416'; g.fillRect(x + 2 + i, y - 25 + yy, 1, 12); }
    const yy = Math.round(Math.sin(this.t * 6 - 3) * 1.5);
    g.fillStyle = '#f0e8d8'; g.fillRect(x + 8, y - 22 + yy, 5, 4); g.fillRect(x + 9, y - 18 + yy, 3, 2); g.fillStyle = '#b3202a'; g.fillRect(x + 5, y - 16 + yy, 11, 1);
  };
  P.drawChest = function (g, x, y, open) {
    x = Math.round(x - 8); y = Math.round(y - 6);
    g.fillStyle = '#140a06'; g.fillRect(x - 1, y - 1, 18, 14); g.fillStyle = '#7a4a1a'; g.fillRect(x, y + 4, 16, 8); g.fillStyle = '#f2c14e'; g.fillRect(x, y + 4, 16, 1); g.fillRect(x + 7, y + 5, 2, 3);
    if (open) { g.fillStyle = '#5a3410'; g.fillRect(x, y - 3, 16, 4); g.fillStyle = '#fff3a8'; g.fillRect(x + 2, y + 3, 12, 1); }
    else { g.fillStyle = '#8a5a24'; g.fillRect(x, y, 16, 5); g.fillStyle = '#f2c14e'; g.fillRect(x, y, 16, 1); if (Math.sin(this.t * 4) > 0.5) { g.fillStyle = '#ffffff'; g.fillRect(x + 12, y - 3, 1, 1); } }
  };
  P.drawTop = function (ctx) { this.fx.drawTexts(ctx, this.cx || 0, this.cy || 0); };
  G.Field = Field;
})(window.G);
