/* goals.js — obiettivi dei livelli a piedi: raggiungere un luogo, distruggere/liberare bersagli, salvare un prigioniero
   (anche a metà livello, con dialogo, imboscata e alleato temporaneo), inseguire qualcuno, aprire lo scrigno,
   sconfiggere un capitano. Il livello finisce quando l'obiettivo è compiuto e la zona è ripulita. */
(function (G) {
  const T = 16, P = G.Field.prototype;

  const TARGETS = {
    bollard: { name: 'Cime tagliate', hp: 2, done: 'CIMA TAGLIATA!' },
    supply: { name: 'Materiali recuperati', hp: 2, done: 'RECUPERATO!' },
    cannonT: { name: 'Cannoni inchiodati', hp: 3, done: 'CANNONE INCHIODATO!' },
    chained: { name: 'Prigionieri liberati', hp: 2, done: 'LIBERO!' },
    tools: { name: 'Attrezzi recuperati', hp: 2, done: 'ATTREZZI DI IVAN!' },
    powder: { name: 'Depositi distrutti', hp: 3, done: 'BOOM!' }
  };
  G.TARGETS = TARGETS;

  P.initGoal = function () {
    const d = this.d, m = this.m;
    const g = d.goal || { kind: 'reach', marker: 'gate', label: 'Raggiungi l\'uscita' };
    this.goal = { spec: g, step: g.pre ? 'pre' : 'main' };
    const tg = g.pre || (g.kind === 'destroy' ? g : null);
    if (tg) {
      const rooms = []; for (let i = 1; i <= m.lastRoom; i++) if (!m.arenas.includes(i)) rooms.push(i);
      for (let k = 0; k < tg.n; k++) {
        const ri = rooms[Math.min(rooms.length - 1, Math.floor((k + 0.5) * rooms.length / tg.n))];
        const pos = m.spot(ri, (k % 2 ? 3 : -3), (k % 3) - 1);
        this.targets.push({ kind: tg.target, x: pos.x, y: pos.y, hp: TARGETS[tg.target].hp, max: TARGETS[tg.target].hp, done: false, flash: 0, ang: Math.random() * 6 });
      }
    }
    const ri = g.mid ? m.mid : m.lastRoom;
    this.goal.room = ri;
    if (g.kind === 'chest') { const p = m.spot(m.lastRoom, 0, -2); this.chest = { x: p.x, y: p.y, open: false }; }
    if (g.kind === 'rescue') { const p = m.spot(ri, 2, -1); this.captive = { key: g.key, cage: g.cage, x: p.x, y: p.y, freed: false, goalActor: true, kindA: 'captive' }; }
    if (g.kind === 'chase') { const p = m.spot(1, 0, 0); this.runner = { goalActor: true, kindA: 'runner', look: G.LOOKS[g.runner], x: p.x, y: p.y, r: 5, vx: 0, vy: 0, kx: 0, ky: 0, ang: 0, ri: 1, t: 0, state: 'run', alpha: 1, ai: { side: 1 } }; }
    if (g.kind === 'captain') { const p = m.spot(m.lastRoom, 2, 0); const b = this.spawnBoss(g.captain, p.x, p.y); b.sleep = true; b.room = m.lastRoom; this.captain = b; this.bosses.length = 0; }
    if (g.marker === 'cell' || g.marker === 'ship' || g.marker === 'gate' || g.kind === 'reach' || g.then) m.spot(m.lastRoom, 0, 0);
  };

  P.goalPos = function () {
    const G0 = this.goal, g = G0.spec;
    if (G0.step === 'pre' || g.kind === 'destroy') { const t = this.targets.find((x) => !x.done); if (t) return t; }
    if (G0.step === 'then') return this.m.exit;
    if (g.kind === 'chest' && this.chest && !this.chest.open) return this.chest;
    if (g.kind === 'rescue' && this.captive && !this.captive.done) return this.captive;
    if (g.kind === 'chase' && this.runner) return this.runner;
    if (g.kind === 'captain' && this.captain && !this.captain.dead) return this.captain;
    return this.m.exit;
  };
  P.goalText = function () {
    const G0 = this.goal, g = G0.spec;
    if (G0.busy) return '';
    if (G0.step === 'pre' || g.kind === 'destroy') { const tg = g.pre || g, n = this.targets.filter((t) => t.done).length; return tg.label + ' (' + n + '/' + tg.n + ')'; }
    if (G0.step === 'then') return g.then.label;
    if (G0.step === 'clear') return 'Elimina i nemici rimasti';
    return g.label;
  };

  // ---------------- bersagli da colpire ----------------
  P.hitTargets = function (x, y, range, ang, arc) {
    for (const t of this.targets) {
      if (t.done) continue;
      const d = G.dist(x, y, t.x, t.y); if (d > range + 8) continue;
      if (ang != null && arc < 6.28 && Math.abs(G.angDiff(ang, Math.atan2(t.y - y, t.x - x))) > arc / 2 + 0.35) continue;
      this.hitTarget(t);
    }
  };
  P.hitTarget = function (t) {
    if (t.done || t.cd > this.t) return;
    t.cd = this.t + 0.15; t.hp--; t.flash = 0.12; this.fx.spark(t.x, t.y, 1, false); G.Audio.play('hit');
    if (t.hp > 0) return;
    t.done = true;
    const D = TARGETS[t.kind];
    this.fx.text(t.x, t.y - 14, D.done, '#9aff8a', 8, 1.2);
    if (t.kind === 'cannonT' || t.kind === 'powder') { this.fx.boom(t.x, t.y, t.kind === 'powder' ? 1.3 : 0.7); G.Audio.play('boom'); if (t.kind === 'powder') this.fx.shake(5, 0.4); }
    else if (t.kind === 'chained') { G.Audio.play('bell'); this.freed = this.freed || []; this.freed.push({ x: t.x, y: t.y, ang: Math.random() * 6, t: 0, look: G.LOOKS.schiavo }); }
    else { G.Audio.play('break'); this.fx.burst(t.x, t.y, 12, { cols: ['#7a5030', '#9a6a40', '#a8864a'], spd: [40, 140], life: [0.3, 0.7], size: 2 }); }
    for (let i = 0; i < 4; i++) this.drop('coin', t.x, t.y, 90);
    const tg = this.goal.spec.pre || this.goal.spec;
    const left = this.targets.filter((x) => !x.done).length;
    if (left === 0) this.fx.say(this.goal.spec.pre ? 'FATTO! ' + this.goal.spec.label.toUpperCase() : tg.label.toUpperCase() + ': FATTO!', '#9aff8a', 2);
  };

  // ---------------- dialoghi durante il livello ----------------
  P.talk = function (key, cb) {
    const lines = (G.STORY.events || {})[key];
    if (!lines || !lines.length) { if (cb) cb(); return; }
    this.goal.busy = true;
    this.game.talk(lines, () => { this.goal.busy = false; if (cb) cb(); });
  };
  // join=true: il pirata torna/entra nella ciurma vera (comandabile, nella barra della ciurma, resta nei livelli dopo)
  P.addTempAlly = function (key, x, y, join) {
    const C = G.CREW[key]; if (!C) return null;
    if (join) {
      const lvJ = G.Save.data.crewLv[key] || 1, maxJ = Math.round(C.hp * (1 + 0.15 * (lvJ - 1)));
      const m = { key, lv: lvJ, hp: maxJ, max: maxJ, ko: false, furia: 50 };
      this.game.crewRun.push(m);
      const uj = this.mkCrew(m, x, y); this.crew.push(uj);
      this.fx.slash({ kind: 'ring', x, y, ang: 0, r: 16, c: '#9aff8a', w: 2, life: 0.4 });
      this.fx.text(x, y - 18, C.name.toUpperCase() + ' TORNA NELLA CIURMA!', '#9aff8a', 8, 1.6);
      return uj;
    }
    const lv = Math.max(1, Math.min(4, Math.floor((this.L.dl || this.L.id) / 8) + 1));
    const max = Math.round(C.hp * (1 + 0.15 * (lv - 1)));
    const u = this.mkCrew({ key, lv, hp: max, max, ko: false, furia: 50 }, x, y);
    u.temp = true; this.crew.push(u);
    this.fx.slash({ kind: 'ring', x, y, ang: 0, r: 16, c: '#9aff8a', w: 2, life: 0.4 });
    this.fx.text(x, y - 18, C.name.toUpperCase() + ' COMBATTE CON VOI!', '#9aff8a', 8, 1.6);
    return u;
  };
  function nearCrew(S, pos, r) { for (const u of S.crew) if (!u.ko && G.dist(u.x, u.y, pos.x, pos.y) < r) return true; return false; }
  P.needClear = function (ri) {
    if (this.roomClear(ri)) { this.blockT = 0; return false; }
    const p = this.player();
    const left = this.units.filter((e) => !e.dead && !e.sleep && this.m.roomAt(e.x, e.y) === ri);
    if (!this.warnMsg || this.t - this.warnMsg > 3) { this.warnMsg = this.t; this.fx.text(p.x, p.y - 20, 'ELIMINA PRIMA I NEMICI! (' + left.length + ')', '#ff9a6a', 8, 1.4); }
    // se qualche nemico resta irraggiungibile (dietro l'acqua o incastrato), dopo un po' arriva lui da te
    this.blockT = (this.blockT || 0) + 1 / 60;
    if (this.blockT > 5) {
      this.blockT = 0;
      for (const e of left) if (G.dist(e.x, e.y, p.x, p.y) > 70) { this.fx.smoke(e.x, e.y, 4); const a = Math.random() * 6.28; e.x = p.x + Math.cos(a) * 46; e.y = p.y + Math.sin(a) * 46; if (this.blocked(e.x, e.y, 5)) { e.x = p.x; e.y = p.y - 30; } this.fx.smoke(e.x, e.y, 4); }
    }
    return true;
  };
  P.finishGoal = function () {
    const g = this.goal.spec;
    this.goal.done = true;
    const end = () => this.win(g.win || 'MISSIONE COMPIUTA!');
    if (g.after) this.talk(g.after, end); else end();
  };
  P.afterRescue = function () {
    const g = this.goal.spec;
    const next = () => { if (g.then) { this.goal.step = 'then'; this.fx.say(g.then.label.toUpperCase(), '#ffe08a', 2); G.Audio.setMusic('land'); } else this.finishGoal(); };
    if (g.ally) { this.captive.gone = true; this.allyUnit = this.addTempAlly(g.ally === true ? g.key : g.ally, this.captive.x, this.captive.y, g.join); }
    if (g.ambush) this.startFight(this.goal.room, this.makeWaves(g.waves || 0), next, g.ambushLabel || 'IMBOSCATA!');
    else next();
  };

  // ---------------- avanzamento ----------------
  P.goalStep = function (dt) {
    const G0 = this.goal, g = G0.spec, m = this.m, p = this.player();
    if (G0.busy || G0.done) return;
    for (const f of this.freed || []) f.t += dt;
    if (this.runner) this.updateRunner(dt);
    // prigionieri legati: si liberano anche solo restando un attimo accanto a loro (non serve colpirli)
    for (const t of this.targets) {
      if (t.done || t.kind !== 'chained') continue;
      if (G.dist(p.x, p.y, t.x, t.y) < 22) { t.untie = (t.untie || 0) + dt; t.flash = 0.1; if (t.untie > 0.45) { t.hp = 1; t.cd = 0; this.hitTarget(t); } }
      else t.untie = 0;
    }
    if (G0.step === 'pre') {
      if (this.targets.every((t) => t.done)) G0.step = 'main';
      else {
        // chi arriva prima all'obiettivo principale capisce cosa manca
        const c = this.captive;
        if (c && G.dist(p.x, p.y, c.x, c.y) < 40 && (!this.preWarn || this.t - this.preWarn > 3)) { this.preWarn = this.t; this.fx.text(p.x, p.y - 22, 'PRIMA: ' + g.pre.label.toUpperCase(), '#ffe08a', 7, 2); }
        return;
      }
    }
    if (this.fighting()) return;
    if (G0.step === 'then') {
      if (nearCrew(this, m.exit, 22) && G.dist(p.x, p.y, m.exit.x, m.exit.y) < 60) { if (this.needClear(m.lastRoom)) return; this.finishGoal(); }
      return;
    }
    switch (g.kind) {
      case 'reach':
        if (G.dist(p.x, p.y, m.exit.x, m.exit.y) < 24) {
          if (this.needClear(m.lastRoom)) return;
          if (g.event || g.ambush) {
            G0.done = true;
            this.talk(g.event, () => { if (g.ambush) this.startFight(m.lastRoom, this.makeWaves(g.waves || 0), () => { G0.done = false; this.finishGoal(); }, g.ambushLabel); else { G0.done = false; this.finishGoal(); } });
          } else this.finishGoal();
        }
        break;
      case 'destroy':
        if (this.targets.every((t) => t.done) && this.enemiesNear(p.x, p.y, 170) === 0) this.finishGoal();
        break;
      case 'chest':
        if (!this.chest.open && nearCrew(this, this.chest, 14)) {
          if (this.needClear(m.lastRoom)) return;
          this.chest.open = true; this.gotKey = true; G.Audio.play('key');
          this.fx.burst(this.chest.x, this.chest.y, 30, { cols: ['#fff3a8', '#f2c14e', '#ff6a7a'], spd: [60, 160], life: [0.5, 1], size: 2 });
          this.fx.say('CHIAVE DI CORALLO!', '#ff8a9a', 2.2); for (let i = 0; i < 12; i++) this.drop('coin', this.chest.x, this.chest.y, 120);
          this.finishGoal();
        }
        break;
      case 'rescue': {
        const c = this.captive;
        if (!c.done && G.dist(p.x, p.y, c.x, c.y) < 26) {
          if (this.needClear(G0.room)) return;
          c.done = true; c.freed = !g.stay; G.Audio.play('bell'); this.fx.burst(c.x, c.y, 24, { cols: ['#ffffff', '#ffe08a'], spd: [40, 140], life: [0.4, 0.8] });
          if (g.cage) this.fx.burst(c.x, c.y, 14, { cols: ['#7a7a82', '#a0a0a8'], spd: [60, 160], life: [0.3, 0.6], size: 2 });
          this.talk(g.event, () => this.afterRescue());
        }
        break;
      }
      case 'chase': {
        const r = this.runner;
        if (r.state === 'cornered' && G.dist(p.x, p.y, r.x, r.y) < 40) {
          r.state = 'met';
          if (g.escape) { this.talk(g.event, () => { r.state = 'flee'; G0.step = 'then'; this.fx.say(g.then.label.toUpperCase(), '#ffe08a', 2); }); }
          else this.talk(g.event, () => {
            r.gone = true; if (g.ally) this.allyUnit = this.addTempAlly(g.ally, r.x, r.y);
            if (g.ambush) this.startFight(m.lastRoom, this.makeWaves(g.waves || 0), () => this.finishGoal(), g.ambushLabel || 'IMBOSCATA!'); else this.finishGoal();
          });
        }
        break;
      }
      case 'captain': {
        const b = this.captain;
        if (b.sleep && m.roomAt(p.x, p.y) === m.lastRoom) {
          b.sleep = false; this.bosses.push(b); G.Audio.play('roar'); G.Audio.setMusic('boss');
          this.talk(g.event, () => this.fx.say(b.B.name.toUpperCase(), '#ff6a5a', 1.8));
        }
        if (b.dead && this.roomClear(m.lastRoom)) this.finishGoal();
        break;
      }
    }
  };

  // chi scappa davanti alla ciurma, di stanza in stanza
  P.updateRunner = function (dt) {
    const r = this.runner, m = this.m, p = this.player();
    r.t += dt;
    if (r.state === 'flee') { r.alpha -= dt * 0.8; if (r.alpha <= 0) { r.gone = true; } r.vx = 120; r.vy = 0; r.x += r.vx * dt; return; }
    if (r.state !== 'run') { r.vx = r.vy = 0; r.ang = Math.atan2(p.y - r.y, p.x - r.x); return; }
    // meta della stanza: casella liberata (mai dentro un albero o un oggetto)
    if (r.tri !== r.ri) { r.tri = r.ri; r.tgt = m.spot(r.ri, 0, 0); r.best = 1e9; r.stuck = 0; }
    const tx = r.tgt.x, ty = r.tgt.y, d = G.dist(r.x, r.y, tx, ty);
    if (d > 8) {
      G.AI.steer(this, r, tx, ty, 108, dt); this.move(r, dt); r.ang = Math.atan2(r.vy, r.vx);
      // se resta incastrato, sparisce in una nuvola e ricompare più avanti
      if (d < r.best - 4) { r.best = d; r.stuck = 0; } else if ((r.stuck += dt) > 1.5) { this.fx.smoke(r.x, r.y, 4); r.x = tx; r.y = ty; this.fx.smoke(r.x, r.y, 4); r.stuck = 0; }
    }
    else {
      r.vx = r.vy = 0; r.ang = Math.atan2(p.y - r.y, p.x - r.x);
      if (r.ri >= m.lastRoom) { r.state = 'cornered'; return; }
      if (G.dist(p.x, p.y, r.x, r.y) < 120) { r.ri++; if (Math.random() < 0.5) this.fx.text(r.x, r.y - 16, G.pick(['Non mi prenderete!', 'Troppo lenti!', 'Lasciatemi stare!']), '#ffe08a', 7, 1); }
    }
  };

  // ---------------- disegno ----------------
  P.goalActors = function (list) {
    if (this.captive && !this.captive.gone) list.push(this.captive);
    if (this.runner && !this.runner.gone) list.push(this.runner);
  };
  P.drawGoalActor = function (g, u, x, y) {
    if (u.kindA === 'runner') { G.drawUnit(g, x, y, u.look, { ang: u.ang, t: u.t, moving: Math.hypot(u.vx, u.vy) > 10, alpha: Math.max(0, u.alpha), ring: 'rgba(255,224,138,0.7)' }); return; }
    const c = u, L = G.LOOKS[c.key] || G.LOOKS.schiavo;
    if (c.cage === 'cauldron' && !c.freed) { g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x, y + 2, 11, 0, 7); g.fill(); g.fillStyle = '#4a6a3a'; g.beginPath(); g.arc(x, y + 2, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,140,40,0.7)'; g.fillRect(x - 12, y + 10, 24, 2); if (Math.random() < 0.3) this.fx.smoke(c.x + G.rnd(-6, 6), c.y - 4, 1); }
    G.drawUnit(g, x, y, L, { ang: c.freed ? Math.atan2(this.player().y - c.y, this.player().x - c.x) : Math.PI / 2 + Math.sin(this.t * 2) * 0.3, t: this.t, scale: c.cage === 'cauldron' && !c.freed ? 0.8 : 1 });
    if (!c.freed) {
      if (c.cage === 'gallows') { g.fillStyle = '#4a2e1a'; g.fillRect(x - 16, y - 18, 4, 30); g.fillRect(x - 16, y - 18, 22, 3); g.fillStyle = '#a8864a'; g.fillRect(x - 1, y - 16, 1, 12); g.fillStyle = '#5a3a20'; g.fillRect(x - 18, y + 8, 36, 6); }
      if (c.cage === 'chains') { g.strokeStyle = '#7a7a82'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 14, y - 8); g.moveTo(x + 4, y); g.lineTo(x + 14, y - 8); g.stroke(); g.fillStyle = '#4a4a52'; g.fillRect(x - 16, y - 10, 3, 3); g.fillRect(x + 13, y - 10, 3, 3); }
      if (c.cage === 'cell') { g.strokeStyle = '#2a2a30'; g.lineWidth = 2; g.strokeRect(x - 12, y - 12, 24, 24); for (let i = -8; i <= 8; i += 4) { g.beginPath(); g.moveTo(x + i, y - 12); g.lineTo(x + i, y + 12); g.stroke(); } }
      if (Math.floor(this.t * 2) % 2 === 0) { g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 26, 2, 6); g.fillRect(Math.round(x) - 1, Math.round(y) - 18, 2, 2); }
    }
  };
  P.drawGoal = function (g, cx, cy) {
    const G0 = this.goal, sp = G0.spec, m = this.m;
    // bersagli
    for (const t of this.targets) this.drawTarget(g, t, t.x - cx, t.y - cy);
    for (const f of this.freed || []) { if (f.t > 2) continue; const k = f.t / 2; G.drawUnit(g, f.x + Math.cos(f.ang) * k * 50 - cx, f.y + Math.sin(f.ang) * k * 50 - cy, f.look, { ang: f.ang, t: f.t, moving: true, alpha: 1 - k }); }
    if (this.chest) this.drawChest(g, this.chest.x - cx, this.chest.y - cy, this.chest.open);
    // segnaposto finale
    const showExit = (sp.kind === 'reach' || G0.step === 'then' || (sp.kind === 'chase' && sp.escape));
    if (showExit) { const mk = G0.step === 'then' ? sp.then.marker : sp.marker; this.drawMarker(g, mk, m.exit.x - cx, m.exit.y - cy); }
    // anello sull'obiettivo attivo
    if (!G0.done && !this.fighting()) {
      const gp = this.goalPos();
      if (gp && !(gp === this.runner)) { g.strokeStyle = 'rgba(255,224,138,' + (0.35 + 0.3 * Math.sin(this.t * 4)).toFixed(2) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(gp.x - cx), Math.round(gp.y - cy + 4), 14, 8, 0, 0, 7); g.stroke(); }
    }
  };
  P.drawTarget = function (g, t, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < -30 || x > G.W + 30 || y < -30 || y > G.H + 30) return;
    const fl = t.flash > 0; if (t.flash > 0) t.flash -= 1 / 60;
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 2, y + 4, 8, 5, 0, 0, 7); g.fill();
    switch (t.kind) {
      case 'bollard':
        g.fillStyle = fl ? '#fff' : '#3a3a42'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#5a5a62'; g.beginPath(); g.arc(x - 1, y - 1, 3, 0, 7); g.fill();
        if (!t.done) { g.strokeStyle = '#c8a860'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y + 18); g.stroke(); }
        else { g.strokeStyle = '#c8a860'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 5); g.stroke(); }
        break;
      case 'supply':
        if (t.done) { g.fillStyle = '#5a3a20'; g.fillRect(x - 6, y - 2, 4, 2); g.fillRect(x + 2, y + 1, 5, 2); break; }
        g.fillStyle = fl ? '#fff' : '#6a4428'; g.fillRect(x - 9, y - 7, 18, 14); g.fillStyle = '#a8784a'; for (let i = -6; i < 7; i += 4) g.fillRect(x - 8, y + i - 1, 16, 2); g.fillStyle = '#2a2a30'; g.fillRect(x - 3, y - 9, 10, 4);
        break;
      case 'tools':
        if (t.done) { g.fillStyle = '#5a3a20'; g.fillRect(x - 6, y - 2, 4, 2); g.fillRect(x + 2, y + 1, 5, 2); break; }
        g.fillStyle = fl ? '#fff' : '#3a2a1a'; g.fillRect(x - 10, y - 6, 20, 12); g.fillStyle = '#7a5232'; g.fillRect(x - 9, y - 5, 18, 10);
        g.fillStyle = '#9aa0a8'; g.fillRect(x - 6, y - 9, 2, 8); g.fillRect(x - 8, y - 10, 6, 2); g.fillRect(x + 2, y - 8, 7, 2); g.fillStyle = '#c8a060'; g.fillRect(x + 4, y - 10, 2, 6);
        break;
      case 'powder':
        if (t.done) { g.fillStyle = '#2a1a10'; g.fillRect(x - 9, y - 2, 18, 5); g.fillStyle = '#5a3a20'; g.fillRect(x - 6, y - 4, 3, 2); g.fillRect(x + 3, y - 3, 4, 2); break; }
        for (const [ox, oy] of [[-6, 0], [6, 0], [0, -6]]) {
          g.fillStyle = fl ? '#fff' : '#3a2412'; g.fillRect(x + ox - 5, y + oy - 6, 10, 12); g.fillStyle = '#7a4a26'; g.fillRect(x + ox - 4, y + oy - 5, 8, 10);
          g.fillStyle = '#2a1a10'; g.fillRect(x + ox - 4, y + oy - 3, 8, 1); g.fillRect(x + ox - 4, y + oy + 2, 8, 1);
        }
        g.fillStyle = '#e8d8b0'; g.fillRect(x - 2, y - 11, 4, 3); g.fillStyle = '#141418'; g.fillRect(x - 1, y - 10, 2, 1);
        break;
      case 'cannonT':
        g.save(); g.translate(x, y); g.rotate(t.ang);
        g.fillStyle = '#4a2e1a'; g.fillRect(-7, -6, 12, 12); g.fillStyle = fl ? '#fff' : '#2a2a30'; g.fillRect(-4, -3, 15, 6); g.fillStyle = '#5a5a62'; g.fillRect(-4, -3, 15, 1);
        if (t.done) { g.fillStyle = '#c8c8d0'; g.fillRect(9, -1, 3, 2); }
        g.restore();
        break;
      case 'chained':
        if (t.done) { g.fillStyle = '#7a7a82'; g.fillRect(x - 6, y, 3, 1); g.fillRect(x + 3, y + 2, 3, 1); break; }
        G.drawUnit(g, x, y, G.LOOKS.schiavo, { ang: Math.PI / 2, t: this.t, flash: fl, scale: 0.95 });
        g.strokeStyle = '#7a7a82'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y + 2); g.lineTo(x - 12, y + 8); g.moveTo(x + 3, y + 2); g.lineTo(x + 12, y + 8); g.stroke();
        g.fillStyle = '#4a4a52'; g.fillRect(x - 14, y + 7, 4, 4); g.fillRect(x + 10, y + 7, 4, 4);
        break;
    }
    if (!t.done && t.hp < t.max) { g.fillStyle = '#1a0a0a'; g.fillRect(x - 7, y - 14, 14, 3); g.fillStyle = '#ffe08a'; g.fillRect(x - 6, y - 13, Math.round(12 * t.hp / t.max), 1); }
  };
  P.drawMarker = function (g, k, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < -80 || x > G.W + 80 || y < -80 || y > G.H + 80) return;
    const glow = 0.4 + 0.3 * Math.sin(this.t * 4);
    switch (k) {
      case 'ship': {
        const tier = (G.Save.data && G.Save.data.ship.tier) || 1;
        g.fillStyle = '#6a4428'; g.fillRect(x, y - 3, 34, 6); g.fillStyle = '#8a5a34'; for (let i = 0; i < 34; i += 4) g.fillRect(x + i, y - 3, 1, 6);
        G.drawShip(g, x + 40, y, Math.PI / 2, G.Save.ch === 2 ? G.Yard.stats(G.Save.data.ship2) : G.PLAYER_SHIPS[tier], { t: this.t, sail: 0.2 });
        break;
      }
      case 'gate':
        g.fillStyle = '#2a1a10'; g.fillRect(x - 12, y - 16, 24, 26); g.fillStyle = '#5a3a20'; g.fillRect(x - 11, y - 15, 10, 24); g.fillRect(x + 1, y - 15, 10, 24);
        g.fillStyle = '#8a8a92'; for (let i = -12; i < 10; i += 6) { g.fillRect(x - 9, y + i, 1, 1); g.fillRect(x + 8, y + i, 1, 1); } g.fillStyle = '#c8a040'; g.fillRect(x - 2, y - 2, 4, 2);
        g.fillStyle = 'rgba(255,224,138,' + glow.toFixed(2) + ')'; g.fillRect(x - 3, y + 12, 6, 2);
        break;
      case 'carving':
        g.fillStyle = '#4a4650'; g.beginPath(); g.ellipse(x, y, 14, 10, 0, 0, 7); g.fill(); g.fillStyle = '#5e5a66'; g.beginPath(); g.ellipse(x - 2, y - 2, 10, 6, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,90,70,' + (0.5 + 0.4 * glow).toFixed(2) + ')'; g.fillRect(x - 5, y - 4, 2, 8); g.fillRect(x - 3, y - 1, 4, 2); g.fillRect(x + 1, y - 4, 2, 3); g.fillRect(x + 1, y + 1, 2, 3);
        break;
      case 'ladder':
        g.fillStyle = '#6a4428'; g.fillRect(x - 6, y - 16, 2, 26); g.fillRect(x + 4, y - 16, 2, 26); for (let i = -14; i < 10; i += 4) g.fillRect(x - 6, y + i, 12, 1);
        break;
      case 'totem':
        for (let i = 0; i < 3; i++) { g.fillStyle = ['#8a4a2a', '#6a8a3a', '#a85a2a'][i]; g.fillRect(x - 6, y - 24 + i * 9, 12, 9); g.fillStyle = '#f2e0b0'; g.fillRect(x - 4, y - 22 + i * 9, 2, 2); g.fillRect(x + 2, y - 22 + i * 9, 2, 2); }
        g.fillStyle = '#d83a2a'; g.fillRect(x - 12, y - 26, 24, 3); g.fillStyle = '#e8e0c8'; g.fillRect(x - 14, y + 4, 4, 4); g.fillRect(x + 10, y + 4, 4, 4);
        break;
      case 'boat':
        g.fillStyle = '#5a3a20'; g.beginPath(); g.ellipse(x + 10, y, 16, 7, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(x + 10, y, 13, 5, 0, 0, 7); g.fill(); g.fillStyle = '#6a4428'; g.fillRect(x + 4, y - 5, 2, 10); g.fillRect(x + 14, y - 5, 2, 10);
        break;
      case 'camp':
        g.fillStyle = '#888'; for (let i = 0; i < 7; i++) { const a = i * 0.9; g.fillRect(Math.round(x + Math.cos(a) * 7) - 1, Math.round(y + Math.sin(a) * 7) - 1, 3, 2); }
        g.fillStyle = '#5a3a20'; g.fillRect(x - 5, y - 1, 10, 2); g.fillStyle = '#ff8a2a'; g.fillRect(x - 2, y - 5 - Math.round(Math.sin(this.t * 12)), 4, 5); g.fillStyle = '#ffe070'; g.fillRect(x - 1, y - 3, 2, 3);
        g.fillStyle = '#c8b080'; g.beginPath(); g.moveTo(x - 30, y + 6); g.lineTo(x - 20, y - 10); g.lineTo(x - 10, y + 6); g.fill();
        break;
      case 'map':
        g.fillStyle = '#4a2e1a'; g.fillRect(x - 12, y - 8, 24, 16); g.fillStyle = '#f0e0b8'; g.fillRect(x - 9, y - 6, 18, 12); g.fillStyle = '#b3202a'; g.fillRect(x + 2, y - 1, 3, 3); g.fillStyle = '#8a6a40'; g.fillRect(x - 7, y - 3, 8, 1); g.fillRect(x - 7, y + 2, 6, 1);
        break;
      case 'goggles':
        g.fillStyle = '#6a4a2a'; g.fillRect(x - 6, y, 12, 1); g.fillStyle = '#e8a040'; g.fillRect(x - 6, y - 2, 4, 4); g.fillRect(x + 2, y - 2, 4, 4); if (glow > 0.6) { g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 2, 1, 1); }
        break;
      case 'cabin':
        g.fillStyle = '#2a1a10'; g.fillRect(x - 10, y - 14, 20, 22); g.fillStyle = '#6a4428'; g.fillRect(x - 8, y - 12, 16, 20); g.fillStyle = '#ffd070'; g.fillRect(x + 4, y - 2, 2, 2);
        break;
      case 'tavern':
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 20, y + 6, 42, 4);
        g.fillStyle = '#5a3a20'; g.fillRect(x - 20, y - 18, 40, 26); g.fillStyle = '#7a5232'; for (let i = -18; i < 8; i += 4) g.fillRect(x - 20, y + i, 40, 1);
        g.fillStyle = '#7a2a1a'; g.beginPath(); g.moveTo(x - 24, y - 18); g.lineTo(x, y - 32); g.lineTo(x + 24, y - 18); g.fill();
        g.fillStyle = '#2a1a10'; g.fillRect(x - 4, y - 6, 8, 14); g.fillStyle = 'rgba(255,200,90,' + (0.6 + 0.3 * glow).toFixed(2) + ')'; g.fillRect(x - 15, y - 12, 6, 5); g.fillRect(x + 9, y - 12, 6, 5);
        g.fillStyle = '#4a2e1a'; g.fillRect(x + 18, y - 16, 10, 2); g.fillStyle = '#d4a640'; g.fillRect(x + 22, y - 14, 6, 6); g.fillStyle = '#5a3a20'; g.fillRect(x + 24, y - 12, 2, 2);
        break;
      case 'lighthouse':
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 3, y + 6, 12, 5, 0, 0, 7); g.fill();
        for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#b3202a' : '#e8e0d0'; g.fillRect(x - 8 + i, y - 8 - i * 7, 16 - i * 2, 7); }
        g.fillStyle = '#2a2a30'; g.fillRect(x - 5, y - 46, 10, 6); g.fillStyle = 'rgba(255,230,140,' + (0.5 + 0.5 * glow).toFixed(2) + ')'; g.fillRect(x - 3, y - 45, 6, 4);
        g.fillStyle = 'rgba(255,230,140,0.12)'; g.beginPath(); g.moveTo(x, y - 43); g.lineTo(x + 60 * Math.cos(this.t), y - 43 + 20 * Math.sin(this.t) - 8); g.lineTo(x + 60 * Math.cos(this.t), y - 43 + 20 * Math.sin(this.t) + 8); g.fill();
        break;
      case 'well':
        g.fillStyle = '#4a2e1a'; g.fillRect(x - 12, y - 12, 3, 22); g.fillRect(x + 9, y - 12, 3, 22); g.fillRect(x - 12, y - 14, 24, 3); g.fillStyle = '#0a0806'; g.fillRect(x - 8, y - 6, 16, 14); g.fillStyle = '#a8864a'; g.fillRect(x, y - 12, 1, 12);
        break;
    }
  };
})(window.G);
