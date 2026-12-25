/* ai.js — intelligenza artificiale vista dall'alto:
   - compagni di ciurma: seguono il capitano, scelgono i bersagli, schivano, si ritirano, rianimano, usano la Furia
   - nemici: allerta di stanza, accerchiamento, attacchi con preavviso, tiratori a distanza, bombaroli, selvaggi
   - boss: mosse a fasi (fendenti, cariche, salti con onda d'urto, raffiche, bombe, lance, evocazioni, trottola, pioggia) */
(function (G) {
  const AI = G.AI = {};
  const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  function steer(S, u, tx, ty, speed, dt, acc) {
    const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
    if (d < 2) { u.vx = G.approach(u.vx, 0, (acc || 700) * dt); u.vy = G.approach(u.vy, 0, (acc || 700) * dt); return d; }
    let nx = dx / d, ny = dy / d;
    // aggiramento degli ostacoli: se davanti è bloccato prova di lato
    const look = u.r + 6;
    if (S.blocked(u.x + nx * look, u.y + ny * look, u.r)) {
      const side = u.ai ? u.ai.side : (u.orbit || 1);
      const sx = -ny * side, sy = nx * side;
      if (!S.blocked(u.x + sx * look, u.y + sy * look, u.r)) { nx = sx; ny = sy; }
      else { nx = -sx; ny = -sy; if (u.ai) u.ai.side *= -1; else u.orbit *= -1; }
    }
    u.vx = G.approach(u.vx, nx * speed, (acc || 700) * dt); u.vy = G.approach(u.vy, ny * speed, (acc || 700) * dt);
    return d;
  }
  AI.steer = function (S, u, tx, ty, sp, dt, acc) { return steer(S, u, tx, ty, sp, dt, acc); };
  function stop(u, dt, k) { u.vx = G.approach(u.vx, 0, (k || 700) * dt); u.vy = G.approach(u.vy, 0, (k || 700) * dt); }
  function turnTo(u, a, dt, sp) { u.ang += G.clamp(G.angDiff(u.ang, a), -(sp || 12) * dt, (sp || 12) * dt); }

  // =============== COMPAGNI DI CIURMA ===============
  AI.ally = function (S, u, dt) {
    const ai = u.ai, lead = S.player();
    ai.cd -= dt; ai.dodgeCD -= dt; ai.think = (ai.think || 0) - dt; if (ai.ignT > 0) ai.ignT -= dt;
    if (u.hurt > 0 || u.roll > 0 || u.lunge > 0) return;
    // rilevamento blocchi: se vuole muoversi ma resta fermo, cambia piano
    ai.chk = (ai.chk || 0) + dt;
    if (ai.chk > 0.6) {
      const moved = G.dist(u.x, u.y, ai.px || u.x, ai.py || u.y), wants = Math.hypot(u.vx, u.vy) > 20;
      ai.stuck = wants && moved < 5 ? (ai.stuck || 0) + 1 : 0; ai.px = u.x; ai.py = u.y; ai.chk = 0;
      if (ai.stuck >= 2 && ai.target) { ai.ignore = ai.target; ai.ignT = 4; ai.target = null; ai.side *= -1; }
    }
    // teletrasporto se è rimasto molto indietro e fuori schermo
    const dl = G.dist(u.x, u.y, lead.x, lead.y);
    if ((dl > 280 && !S.fightingAt(u)) || (ai.stuck >= 3 && dl > 90)) {
      ai.stuck = 0;
      const a = lead.ang + Math.PI + (Math.random() - 0.5);
      const nx = lead.x + Math.cos(a) * 18, ny = lead.y + Math.sin(a) * 18;
      if (!S.blocked(nx, ny, u.r)) { S.fx.smoke(u.x, u.y, 4); u.x = nx; u.y = ny; S.fx.smoke(nx, ny, 6); }
      return;
    }
    // un compagno a terra? lo si va a rianimare se non ci sono nemici addosso
    const down = S.crew.find((c) => c.ko && c !== u);
    if (down && !S.enemiesNear(down.x, down.y, 70) && G.dist(u.x, u.y, down.x, down.y) < 300) {
      if (u.atk && u.atk.t < u.atk.d.dur) return;
      u.atk = null;
      if (steer(S, u, down.x + 8 * ai.side, down.y, u.spd, dt) < 14) { stop(u, dt); turnTo(u, ang(u, down), dt); }
      else turnTo(u, Math.atan2(u.vy, u.vx), dt);
      return;
    }
    // Pepe cura quando serve
    if (u.C.special.kind === 'heal' && u.furia >= u.C.special.cost && (S.crew.some((c) => c.ko) || S.crew.some((c) => !c.ko && c.hp < c.max * 0.45))) { S.special(u); return; }
    // scelta del bersaglio: vicino a me o al capitano, preferendo chi attacca il capitano
    if (ai.think <= 0 || !ai.target || ai.target.dead) {
      ai.think = 0.35;
      let best = null, bs = 1e9;
      for (const e of S.units) {
        if (e.dead || (ai.ignT > 0 && e === ai.ignore)) continue;
        const de = G.dist(u.x, u.y, e.x, e.y), dle = G.dist(lead.x, lead.y, e.x, e.y);
        if (de > 170 && dle > 150) continue;
        if (!S.m.los(u.x, u.y, e.x, e.y) && de > 40) continue;
        let score = de + (e.target === lead ? -40 : 0) + (e.kind === 'boss' ? -20 : 0) + (e.hp / e.max) * 20;
        const crowd = S.crew.filter((c) => c !== u && !c.ko && c.ai && c.ai.target === e).length; score += crowd * 25;
        if (score < bs) { bs = score; best = e; }
      }
      ai.target = best;
    }
    const tg = ai.target;
    const low = u.hp < u.max * 0.3;
    // schivata: un nemico vicino sta caricando un colpo verso di me
    if (ai.dodgeCD <= 0) {
      for (const e of S.units) {
        if (e.dead) continue;
        const threat = (e.state === 'windup' || (e.kind === 'boss' && e.tele)) && G.dist(u.x, u.y, e.x, e.y) < (e.kind === 'boss' ? 70 : 42) && Math.abs(G.angDiff(e.ang, ang(e, u))) < 1.1;
        if (threat && Math.random() < (e.kind === 'boss' ? 0.8 : 0.6)) { const a = ang(e, u) + ai.side * 1.2; S.roll(u, a); ai.dodgeCD = 1.3; return; }
        ai.dodgeCD = 0.15;
      }
      for (const b of S.bombs) if (b.team === 'enemy' && G.dist(u.x, u.y, b.tx, b.ty) < b.r && b.t > b.dur * 0.4) { S.roll(u, Math.atan2(u.y - b.ty, u.x - b.tx)); ai.dodgeCD = 1; return; }
    }
    if (u.atk) {
      // continua la combo se il bersaglio è ancora a portata
      if (u.atk.t >= u.atk.d.dur * 0.95 && tg && !tg.dead && u.C.combo && u.step < u.C.combo.length - 1 && G.dist(u.x, u.y, tg.x, tg.y) < 38 && !u.atk.special) {
        u.step++; u.ang = ang(u, tg); S.startAttack(u, u.C.combo[u.step]);
      }
      return;
    }
    if (!tg) {
      // segue il capitano in formazione
      const idx = S.crew.indexOf(u), slot = lead.ang + Math.PI + (idx % 2 ? 1 : -1) * (0.5 + 0.35 * Math.floor(idx / 2));
      const fx = lead.x + Math.cos(slot) * (20 + idx * 4), fy = lead.y + Math.sin(slot) * (20 + idx * 4);
      const d = G.dist(u.x, u.y, fx, fy);
      if (d > 10) { steer(S, u, fx, fy, u.spd * (d > 60 ? 1.15 : 0.85), dt); turnTo(u, Math.atan2(u.vy, u.vx), dt); }
      else { stop(u, dt); turnTo(u, lead.ang, dt, 4); }
      return;
    }
    const d = G.dist(u.x, u.y, tg.x, tg.y), at = ang(u, tg);
    // furia: quando ci sono più nemici vicini o c'è un boss
    const near = S.enemiesNear(u.x, u.y, 55);
    if (u.furia >= u.C.special.cost && (near >= 2 || tg.kind === 'boss') && u.C.special.kind !== 'heal' && d < 90) { u.ang = at; S.special(u, tg); return; }
    if (u.C.ranged) {
      const want = low ? 130 : 95;
      if (d < 50) { steer(S, u, u.x - Math.cos(at) * 40, u.y - Math.sin(at) * 40, u.spd, dt); }
      else if (d > want + 30) steer(S, u, tg.x, tg.y, u.spd, dt);
      else { const sa = at + ai.side * Math.PI / 2; steer(S, u, u.x + Math.cos(sa) * 20, u.y + Math.sin(sa) * 20, u.spd * 0.5, dt); if (Math.random() < 0.01) ai.side *= -1; }
      turnTo(u, at, dt, 16);
      if (u.shootCD <= 0 && d < 180 && S.m.los(u.x, u.y, tg.x, tg.y) && Math.abs(G.angDiff(u.ang, at)) < 0.3) { S.fireBullet(u, at + G.rnd(-0.05, 0.05), u.C.ranged.dmg * u.mult, 0); u.shootCD = u.C.ranged.cd * 1.25; u.throwT = 0.15; }
      return;
    }
    if (low && near > 0) {
      // ritirata dietro al capitano
      const bx = lead.x - Math.cos(at) * 30, by = lead.y - Math.sin(at) * 30;
      steer(S, u, bx, by, u.spd, dt); turnTo(u, at, dt);
      if (d < 26 && ai.cd <= 0) { u.ang = at; u.step = 0; S.startAttack(u, u.C.combo[0]); ai.cd = 0.9; }
      return;
    }
    const reach = (u.C.combo[0].rx || 24) * 0.8 + tg.r;
    if (d > reach) {
      // avvicinamento con leggero aggiramento per non ammassarsi
      const off = ai.side * 0.5 * Math.min(1, d / 80);
      steer(S, u, tg.x - Math.cos(at + off) * reach * 0.8, tg.y - Math.sin(at + off) * reach * 0.8, u.spd, dt);
      turnTo(u, Math.atan2(u.vy, u.vx), dt);
    } else {
      stop(u, dt); turnTo(u, at, dt, 18);
      if (ai.cd <= 0 && Math.abs(G.angDiff(u.ang, at)) < 0.5) { u.step = 0; u.ang = at; S.startAttack(u, u.C.combo[0]); ai.cd = 0.55 + Math.random() * 0.4; }
    }
  };

  // =============== NEMICI ===============
  function findTarget(S, e, range) {
    let best = null, bd = range;
    for (const c of S.crew) { if (c.ko) continue; const d = G.dist(e.x, e.y, c.x, c.y); if (d < bd && S.m.los(e.x, e.y, c.x, c.y)) { bd = d; best = c; } }
    return best;
  }
  AI.enemy = function (S, e, dt) {
    const T = e.T;
    if (e.dead) { stop(e, dt, 300); return; }
    if (e.stun > 0) { e.stun -= dt; stop(e, dt, 500); e.atkType = null; if (e.stun <= 0) { e.state = 'chase'; e.cd = Math.max(e.cd, 0.35); } return; }
    e.cd -= dt;
    if (!e.target || e.target.ko) {
      e.target = findTarget(S, e, T.sight || 170);
      if (e.target && e.state === 'idle') {
        e.state = 'chase'; S.fx.text(e.x, e.y - 14, '!', '#ff4a3a', 11, 0.5);
        for (const o of S.units) if (!o.dead && o !== e && o.room === e.room && !o.target && G.dist(o.x, o.y, e.x, e.y) < 200) { o.target = e.target; o.state = 'chase'; }
      }
    } else if (Math.random() < dt * 0.6) {
      // cambia bersaglio se un altro pirata è molto più vicino
      const alt = findTarget(S, e, G.dist(e.x, e.y, e.target.x, e.target.y) * 0.6);
      if (alt) e.target = alt;
    }
    const tg = e.target;
    if (!tg) {
      e.state = 'idle'; e.t -= dt;
      if (e.t <= 0) { e.t = G.rnd(1.5, 3); e.wander = Math.random() < 0.6 ? Math.random() * 6.28 : null; }
      if (e.wander != null) { steer(S, e, e.x + Math.cos(e.wander) * 10, e.y + Math.sin(e.wander) * 10, e.spd * 0.3, dt); turnTo(e, e.wander, dt, 4); } else stop(e, dt);
      return;
    }
    const d = G.dist(e.x, e.y, tg.x, tg.y), at = ang(e, tg);
    switch (e.state) {
      case 'idle': case 'chase': {
        e.state = 'chase'; e.atkType = null;
        if (T.ranged || T.bomber) {
          const keep = T.keep || 110, los = S.m.los(e.x, e.y, tg.x, tg.y);
          if (d < keep - 30) steer(S, e, e.x - Math.cos(at) * 30, e.y - Math.sin(at) * 30, e.spd, dt);
          else if (d > keep + 40 || !los) steer(S, e, tg.x, tg.y, e.spd, dt);
          else { const sa = at + e.orbit * Math.PI / 2; steer(S, e, e.x + Math.cos(sa) * 20, e.y + Math.sin(sa) * 20, e.spd * 0.4, dt); }
          turnTo(e, at, dt, 8);
          if (e.cd <= 0 && d < (T.range || 220) && los) { e.state = 'aim'; e.t = T.aim || 0.7; e.atkType = T.bomber ? 'throw' : 'aim'; e.atkP = 0; e.aimX = tg.x; e.aimY = tg.y; }
        } else if (T.leap) {
          if (d < 90 && d > 20 && e.cd <= 0) { e.state = 'windup'; e.t = 0.34; e.atkType = 'throw'; e.ang = at; stop(e, dt, 2000); }
          else { const off = e.orbit * 0.6; steer(S, e, tg.x - Math.cos(at + off) * 20, tg.y - Math.sin(at + off) * 20, e.spd, dt); turnTo(e, at, dt); }
        } else {
          const reach = (T.reach || 20) * (e.look.scale || 1) + tg.r;
          if (d < reach + 4 && e.cd <= 0) { e.state = 'windup'; e.t = T.windup; e.atkType = T.armor ? 'slam' : (Math.random() < 0.5 ? 1 : 2); e.ang = at; }
          else if (d > reach - 2) { const off = e.orbit * 0.7 * Math.min(1, d / 60); steer(S, e, tg.x - Math.cos(at + off) * reach * 0.9, tg.y - Math.sin(at + off) * reach * 0.9, e.spd, dt); turnTo(e, at, dt, 8); }
          else { stop(e, dt); turnTo(e, at, dt, 8); }
        }
        break;
      }
      case 'windup': {
        stop(e, dt, 1200); e.t -= dt; turnTo(e, at, dt, T.leap ? 6 : 3);
        const wu = T.leap ? 0.34 : T.windup, wp = e.atkType === 'slam' ? 0.5 : 0.3;
        e.atkP = wp * (1 - Math.max(0, e.t) / wu);
        if (e.t <= 0) {
          e.state = 'attack'; e.t = T.leap ? 0.4 : T.atk; e.hitDone = false;
          if (T.leap) { e.kx = Math.cos(e.ang) * 260; e.ky = Math.sin(e.ang) * 260; G.Audio.play('dash'); }
          else {
            e.kx += Math.cos(e.ang) * (T.armor ? 60 : 110); e.ky += Math.sin(e.ang) * (T.armor ? 60 : 110);
            G.Audio.play(T.armor ? 'heavy' : 'slash');
            const sc = e.look.scale || 1, rev = e.atkType === 2;
            S.fx.slash({ x: e.x, y: e.y, ang: e.ang, r: (T.reach || 20) * 0.8 * sc, a0: rev ? -1.2 : 1.2, a1: rev ? 1.2 : -1.2, c: '#ff8a6a', w: T.armor ? 5 : 3, life: 0.16 });
          }
        }
        break;
      }
      case 'attack': {
        const dur = T.leap ? 0.4 : T.atk, wp = e.atkType === 'slam' ? 0.5 : 0.3;
        e.atkP = wp + (1 - wp) * (1 - Math.max(0, e.t) / dur); e.t -= dt; stop(e, dt, 400);
        if (!e.hitDone) {
          if (T.leap) { for (const c of S.crew) if (!c.ko && G.dist(e.x, e.y, c.x, c.y) < e.r + c.r + 3) { if (S.damage(c, e.dmg, e, 180, false)) { e.hitDone = true; break; } } }
          else { const reach = (T.reach || 20) * (e.look.scale || 1) + 2; S.hitArc(e, reach, T.armor ? 2.2 : 2.0, e.dmg, T.armor ? 240 : 150, false, null); e.hitDone = true; if (T.armor) { S.fx.dust(e.x + Math.cos(e.ang) * 16, e.y + Math.sin(e.ang) * 16, 10); S.fx.shake(2, 0.12); } }
        }
        if (e.t <= 0) { e.state = 'recover'; e.t = T.leap ? 0.5 : (T.recover || 0.5); e.cd = T.cd || 0.8; }
        break;
      }
      case 'aim': {
        stop(e, dt); e.t -= dt; turnTo(e, ang(e, tg), dt, 5); e.atkP = T.bomber ? 0.2 : 0.5;
        if (e.t <= 0) {
          if (T.bomber) { S.throwBomb(e, tg.x + tg.vx * 0.4, tg.y + tg.vy * 0.4, e.dmg, 32, 0.85); G.Audio.play('select'); e.atkType = 'throw'; e.atkP = 0.8; }
          else {
            S.shots.push({ kind: 'ball', team: 'enemy', x: e.x + Math.cos(e.ang) * 10, y: e.y + Math.sin(e.ang) * 10, vx: Math.cos(e.ang) * 230, vy: Math.sin(e.ang) * 230, dmg: e.dmg, life: 1.4, pierce: 0, hit: new Set(), src: e });
            G.Audio.play('shot'); S.fx.burst(e.x + Math.cos(e.ang) * 12, e.y + Math.sin(e.ang) * 12, 5, { cols: ['#fff6c0', '#ffb040', '#8a8a92'], spd: [20, 70], life: [0.08, 0.2], ang: e.ang, spread: 0.9 });
          }
          e.state = 'recover'; e.t = 0.45; e.cd = T.cd || 1.8;
        }
        break;
      }
      case 'recover': stop(e, dt); e.t -= dt; if (e.t <= 0) { e.state = 'chase'; e.atkType = null; } break;
      default: e.state = 'chase';
    }
  };

  // =============== BOSS ===============
  function endMove(b, idle) { b.move = null; b.t = idle; b.atkType = null; b.state = 'idle'; b.tele = null; b.hitDone = false; }
  const MOVES = {
    slash(S, b, dt, c) {
      if (b.ms === 0) {
        steer(S, b, c.tg.x, c.tg.y, c.spd, dt); turnTo(b, c.at, dt, 6); b.tele = null;
        if (c.d < 26 * c.s + c.tg.r || b.mt > 2.2) { b.ms = 1; b.mt = 0; b.atkType = b.count % 2 ? 2 : 1; b.state = 'windup'; }
      } else if (b.ms === 1) {
        const W = b.phase2 ? 0.32 : 0.46; stop(b, dt, 900); turnTo(b, c.at, dt, 4);
        b.atkP = 0.3 * Math.min(1, b.mt / W); b.tele = { kind: 'arc', r: 30 * c.s, a: 2.4 };
        if (b.mt >= W) {
          b.ms = 2; b.mt = 0; b.state = 'attack'; b.tele = null; b.kx += Math.cos(b.ang) * 160; b.ky += Math.sin(b.ang) * 160; G.Audio.play('heavy');
          const rev = b.atkType === 2;
          S.fx.slash({ x: b.x, y: b.y, ang: b.ang, r: 24 * c.s, a0: rev ? -1.3 : 1.3, a1: rev ? 1.3 : -1.3, c: '#ff6a4a', w: 6, life: 0.2 });
          S.hitArc(b, 30 * c.s, 2.4, b.B.dmg, 240, true, null);
        }
      } else {
        b.atkP = 0.3 + 0.7 * Math.min(1, b.mt / 0.26); stop(b, dt, 600);
        if (b.mt >= 0.26) { b.count++; if (b.count < (b.phase2 ? 3 : 2)) { b.ms = 1; b.mt = 0; b.atkType = b.count % 2 ? 2 : 1; b.state = 'windup'; } else endMove(b, b.phase2 ? 0.45 : 0.8); }
      }
    },
    charge(S, b, dt, c) {
      if (b.ms === 0) {
        stop(b, dt, 2000); turnTo(b, c.at, dt, 5); b.state = 'windup'; b.tele = { kind: 'line', len: 260 };
        if (Math.random() < 0.4) S.fx.dust(b.x - Math.cos(b.ang) * 8, b.y - Math.sin(b.ang) * 8, 1);
        if (b.mt >= 0.7) { b.ms = 1; b.mt = 0; b.state = 'attack'; b.tele = null; b.hitSet = new Set(); G.Audio.play('dash'); }
      } else {
        b.vx = Math.cos(b.ang) * c.spd * 3.4; b.vy = Math.sin(b.ang) * c.spd * 3.4;
        if (Math.random() < 0.6) S.fx.dust(b.x, b.y, 1);
        for (const u of S.crew) if (!u.ko && !b.hitSet.has(u) && G.dist(b.x, b.y, u.x, u.y) < b.r + u.r + 2) { b.hitSet.add(u); S.damage(u, b.B.dmg * 1.2, b, 300, true); }
        if (b.hitWall && b.mt > 0.1) {
          b.move = null; b.state = 'stunned'; b.t = 1.4; b.atkType = null; b.vx = b.vy = 0; b.kx = -Math.cos(b.ang) * 80; b.ky = -Math.sin(b.ang) * 80;
          S.fx.shake(6, 0.35); S.fx.text(b.x, b.y - 20, 'STORDITO!', '#ffe08a', 10, 1.2); G.Audio.play('boom'); S.fx.dust(b.x + Math.cos(b.ang) * 12, b.y + Math.sin(b.ang) * 12, 14);
        } else if (b.mt > 1.3) { b.vx *= 0.3; b.vy *= 0.3; endMove(b, 0.5); }
      }
    },
    leap(S, b, dt, c) {
      if (b.ms === 0) {
        stop(b, dt, 2000); turnTo(b, c.at, dt, 6);
        if (b.mt >= 0.38) { b.ms = 1; b.mt = 0; b.lx0 = b.x; b.ly0 = b.y; b.lx1 = c.tg.x; b.ly1 = c.tg.y; b.air = true; b.state = 'attack'; G.Audio.play('jump'); }
      } else if (b.ms === 1) {
        const k = Math.min(1, b.mt / 0.75);
        b.x = G.lerp(b.lx0, b.lx1, k); b.y = G.lerp(b.ly0, b.ly1, k); b.lift = Math.sin(k * Math.PI) * 34; b.vx = b.vy = 0;
        b.tele = { kind: 'circle', x: b.lx1, y: b.ly1, r: 30 };
        if (k >= 1) {
          b.air = false; b.lift = 0; b.tele = null;
          if (S.blocked(b.x, b.y, b.r)) { b.x = b.lx0; b.y = b.ly0; }
          S.fx.shake(7, 0.35); S.fx.dust(b.x, b.y, 20); G.Audio.play('boom');
          S.rings.push({ x: b.x, y: b.y, r: 8, max: 95, spd: 150, team: 'enemy', dmg: b.B.dmg * 0.8, hit: new Set(), src: b });
          for (const u of S.crew) if (!u.ko && G.dist(u.x, u.y, b.x, b.y) < 30) S.damage(u, b.B.dmg, b, 300, true);
          endMove(b, 0.7);
        }
      }
    },
    shoot(S, b, dt, c) {
      stop(b, dt); turnTo(b, c.at, dt, 6);
      if (b.ms === 0) { b.atkType = 'aim'; b.atkP = 0.5; b.state = 'aim'; if (b.mt >= 0.55) { b.ms = 1; b.mt = 0; b.count = 0; } }
      else if (b.mt >= 0.14) {
        b.mt = 0; b.count++;
        const n = b.phase2 ? 7 : 5, k = b.count - 1 - (n - 1) / 2, a = c.at + k * 0.14;
        S.shots.push({ kind: 'ball', team: 'enemy', x: b.x + Math.cos(a) * 12, y: b.y + Math.sin(a) * 12, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, dmg: b.B.dmg * 0.6, life: 1.6, pierce: 0, hit: new Set(), src: b });
        G.Audio.play('shot'); if (b.count >= n) endMove(b, 0.7);
      }
    },
    bombs(S, b, dt, c) {
      stop(b, dt); turnTo(b, c.at, dt, 6); b.atkType = 'throw';
      if (b.ms === 0) { b.atkP = 0.1; if (b.mt >= 0.4) { b.ms = 1; b.mt = 0; b.count = 0; } }
      else if (b.mt >= 0.18) {
        b.mt = 0; b.atkP = 0.6; const n = b.phase2 ? 5 : 3, a = b.count / n * Math.PI * 2;
        const tx = c.tg.x + (b.count ? Math.cos(a) * 34 : 0), ty = c.tg.y + (b.count ? Math.sin(a) * 34 : 0);
        S.throwBomb(b, tx, ty, b.B.dmg * 0.9, 34, 0.9); G.Audio.play('select'); b.count++;
        if (b.count >= n) endMove(b, 0.8);
      }
    },
    spear(S, b, dt, c) {
      stop(b, dt); b.atkType = 'throw';
      if (b.ms === 0) { turnTo(b, c.at, dt, 6); b.atkP = 0.3 * Math.min(1, b.mt / 0.45); b.tele = { kind: 'line', len: 200 }; if (b.mt >= 0.45) { b.ms = 1; b.mt = 0; b.count = 0; b.tele = null; } }
      else if (b.mt >= 0.25 || b.count === 0) {
        b.mt = 0; b.count++; b.atkP = 0.8;
        const n = b.phase2 ? 3 : 1, a = b.ang + (n > 1 ? (b.count - 2) * 0.25 : 0);
        S.shots.push({ kind: 'spear', team: 'enemy', x: b.x + Math.cos(a) * 12, y: b.y + Math.sin(a) * 12, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, dmg: b.B.dmg * 0.9, life: 1.4, pierce: 1, hit: new Set(), src: b });
        G.Audio.play('slash'); if (b.count >= n) endMove(b, 0.7);
      }
    },
    summon(S, b, dt, c) {
      stop(b, dt); b.atkType = 'raise'; b.atkP = 0.5;
      if (b.ms === 0 && b.mt >= 0.7) {
        b.ms = 1; G.Audio.play('roar');
        for (let i = 0; i < 2; i++) {
          const a = c.at + Math.PI + (i ? 0.8 : -0.8);
          let x = b.x + Math.cos(a) * 40, y = b.y + Math.sin(a) * 40; if (S.blocked(x, y, 6)) { x = b.x; y = b.y; }
          const e = S.spawnEnemy(b.B.minion || 'spadaccino', x, y, { state: 'chase' });
          e.look = G.makeEnemyLook(b.B.faction || S.d.faction || 'requiem', e.type, Math.random); e.target = c.tg; S.fx.smoke(x, y, 10);
        }
      }
      if (b.mt >= 1.1) endMove(b, 0.8);
    },
    spin(S, b, dt, c) {
      if (b.ms === 0) { stop(b, dt); b.atkType = 'spin'; b.atkP = 0; b.state = 'windup'; b.tele = { kind: 'circle', x: b.x, y: b.y, r: 26 * c.s }; if (b.mt >= 0.5) { b.ms = 1; b.mt = 0; b.hitT = 0; b.state = 'attack'; b.tele = null; } }
      else {
        b.atkType = 'spin'; b.atkP = (b.mt * 2) % 1; b.ang += dt * 14;
        steer(S, b, c.tg.x, c.tg.y, c.spd * 1.1, dt, 500);
        b.hitT -= dt;
        if (b.hitT <= 0) { b.hitT = 0.28; G.Audio.play('slash'); S.fx.slash({ x: b.x, y: b.y, ang: 0, r: 22 * c.s, a0: 0, a1: Math.PI * 2, c: '#ff6a4a', w: 4, life: 0.2 }); S.hitArc(b, 26 * c.s, 7, b.B.dmg * 0.65, 220, false, null); }
        if (b.mt >= 1.7) { b.move = null; b.state = 'stunned'; b.t = 0.8; b.atkType = null; stop(b, 1, 9999); S.fx.text(b.x, b.y - 18, 'GIRA LA TESTA!', '#ffe08a', 8, 0.9); }
      }
    },
    rain(S, b, dt, c) {
      stop(b, dt); b.atkType = 'raise'; b.atkP = 0.5;
      if (b.ms === 0 && b.mt >= 0.5) {
        b.ms = 1; G.Audio.play('roar');
        const n = b.phase2 ? 8 : 6;
        for (let i = 0; i < n; i++) {
          const tg = S.crew.filter((u) => !u.ko)[i % Math.max(1, S.aliveCrew().length)] || c.tg;
          const x = tg.x + G.rnd(-26, 26), y = tg.y + G.rnd(-26, 26);
          S.warn(x, y, 16, 0.8 + i * 0.1, () => { S.fx.burst(x, y, 10, { cols: /ice/.test(S.d.theme) ? ['#ffffff', '#c8e8fa'] : ['#b070ff', '#e0c0ff'], spd: [30, 90], life: [0.2, 0.5], size: 2 }); G.Audio.play('break'); for (const u of S.crew) if (!u.ko && G.dist(u.x, u.y, x, y) < 18) S.damage(u, b.B.dmg * 0.8, { x, y, team: 'enemy' }, 120, false); });
        }
      }
      if (b.mt >= 1.2) endMove(b, 0.9);
    }
  };

  AI.boss = function (S, b, dt) {
    const B = b.B;
    if (b.dead || b.sleep) { stop(b, dt, 300); return; }
    let tg = b.target;
    if (!tg || tg.ko || Math.random() < dt * 0.3) {
      // il boss punta il pirata più vicino, con una preferenza per quello che comandi
      let best = null, bs = 1e9;
      for (const u of S.crew) { if (u.ko) continue; const s = G.dist(b.x, b.y, u.x, u.y) - (u === S.player() ? 40 : 0); if (s < bs) { bs = s; best = u; } }
      tg = b.target = best;
    }
    if (!tg) { stop(b, dt); return; }
    const s = b.look.scale || 1.5, d = G.dist(b.x, b.y, tg.x, tg.y), at = ang(b, tg), spd = b.spd * (b.phase2 ? 1.25 : 1);
    if (!b.phase2 && b.hp < b.max * 0.5) {
      b.phase2 = true; b.inv = 0.8; b.move = null; b.t = 0.6; b.atkType = null; b.state = 'idle'; b.tele = null; b.air = false; b.lift = 0;
      const first = B.name.split(' ')[0];
      S.fx.say(first === 'Il' || first === 'Le' ? 'SI INFURIA!' : first.toUpperCase() + ' SI INFURIA!', '#ff4a3a', 1.6); G.Audio.play('roar'); S.fx.shake(5, 0.4);
    }
    if (S.lock > 0 || S.result) { stop(b, dt); turnTo(b, at, dt, 4); return; }
    if (b.contactCD > 0) b.contactCD -= dt;
    else if (!b.air && d < b.r + tg.r && b.state !== 'stunned' && b.move !== 'charge') { if (S.damage(tg, B.dmg * 0.4, b, 200, false)) b.contactCD = 0.7; }
    if (b.state === 'stunned') { b.t -= dt; stop(b, dt, 600); if (b.t <= 0) { b.state = 'idle'; b.t = 0.25; } return; }
    if (!b.move) {
      b.state = 'idle'; b.t -= dt; turnTo(b, at, dt, 5);
      if (d > 60) steer(S, b, tg.x, tg.y, spd * 0.55, dt, 400); else stop(b, dt, 400);
      if (b.t <= 0) {
        const list = b.phase2 ? (B.p2 || B.moves) : B.moves;
        let m, guard = 0;
        do { m = list[Math.floor(Math.random() * list.length)]; guard++; } while (m === b.last && list.length > 1 && guard < 6);
        if (m === 'summon' && S.units.filter((e) => !e.dead && e.kind !== 'boss').length >= 3) m = 'slash';
        b.move = m; b.last = m; b.ms = 0; b.mt = 0; b.count = 0; b.hitDone = false;
      }
    } else { b.mt += dt; MOVES[b.move](S, b, dt, { tg, d, at, spd, s }); }
  };
})(window.G);
