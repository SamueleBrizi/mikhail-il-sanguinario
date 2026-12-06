/* ai.js — intelligenza dei nemici a piedi (pattuglia, inseguimento, attacco con preavviso) e dei boss (mosse a fasi) */
(function (G) {
  const T = 16, ROWS = 17, GRAV = 1100;
  function phys(S, e, dt) { e.vy = Math.min(470, e.vy + GRAV * dt); S.moveBody(e, dt); }
  const AI = G.AI = {};

  AI.update = function (S, e, dt) {
    const p = S.p, Tt = e.T;
    e.at += dt; if (e.flash > 0) e.flash -= dt;
    if (e.dead) { e.deadT += dt; phys(S, e, dt); if (e.onGround) e.vx = G.approach(e.vx, 0, 400 * dt); return; }
    if (e.y > ROWS * T + 30) { e.dead = true; e.deadT = 5; return; }
    const ecx = e.x + e.w / 2, pcx = p.x + p.w / 2, dx = pcx - ecx, adx = Math.abs(dx), dy = (p.y + p.h) - (e.y + e.h);
    const alive = S.result !== 'lose';
    if (e.stun > 0) {
      e.stun -= dt; e.vx = G.approach(e.vx, 0, 500 * dt); e.anim = 'hurt'; e.atkType = null;
      phys(S, e, dt); if (e.stun <= 0) { e.state = 'chase'; e.cd = Math.max(e.cd, 0.35); } return;
    }
    e.cd -= dt;
    const sees = alive && adx < (Tt.sight || 180) && Math.abs(dy) < 80;
    switch (e.state) {
      case 'patrol': {
        e.anim = 'walk'; e.atkType = null;
        if (e.onGround && (!S.groundAhead(e, e.face) || S.wallAhead(e, e.face))) { e.face *= -1; e.t = G.rnd(1.5, 3); }
        e.vx = e.face * Tt.spd * 0.35; e.t -= dt;
        if (e.t <= 0) { e.face *= -1; e.t = G.rnd(1.5, 3); }
        if (sees) { e.state = 'chase'; S.fx.text(ecx, e.y - 8, '!', '#ff4a3a', 11, 0.5); }
        break;
      }
      case 'chase': {
        e.face = dx >= 0 ? 1 : -1; e.atkType = null;
        let want = 0;
        if (Tt.ranged || Tt.bomber) {
          const keep = Tt.keep || 120;
          if (adx < keep - 25) want = -e.face; else if (adx > keep + 40) want = e.face;
          if (e.cd <= 0 && adx < (Tt.range || 230) && Math.abs(dy) < 60 && alive) { e.state = 'aim'; e.t = Tt.aim || 0.7; e.atkType = Tt.bomber ? 'throw' : 'aim'; e.atkP = 0; want = 0; }
        } else if (Tt.leap) {
          if (adx < 100 && adx > 18 && e.onGround && e.cd <= 0 && Math.abs(dy) < 50 && alive) { e.state = 'windup'; e.t = 0.34; e.atkType = 'throw'; }
          else if (adx > 16) want = e.face;
        } else {
          if (adx < Tt.reach + 8 && Math.abs(dy) < 26 && e.cd <= 0 && alive) { e.state = 'windup'; e.t = Tt.windup; e.atkType = Tt.armor ? 'slam' : (Math.random() < 0.5 ? 1 : 2); }
          else if (adx > Tt.reach - 4) want = e.face;
        }
        if (want && e.state === 'chase') {
          if (e.onGround && (!S.groundAhead(e, want) || S.wallAhead(e, want))) e.vx = G.approach(e.vx, 0, 800 * dt);
          else e.vx = G.approach(e.vx, want * Tt.spd, 600 * dt);
        } else e.vx = G.approach(e.vx, 0, 600 * dt);
        if (!sees && adx > (Tt.sight || 180) * 1.5 && !e.arena) e.state = 'patrol';
        e.anim = Math.abs(e.vx) > 8 ? 'run' : 'idle';
        break;
      }
      case 'windup': {
        e.vx = G.approach(e.vx, 0, 800 * dt); e.t -= dt;
        const wu = Tt.leap ? 0.34 : Tt.windup, wp = e.atkType === 'slam' ? 0.5 : 0.3;
        e.atkP = wp * (1 - Math.max(0, e.t) / wu); e.anim = 'idle';
        if (e.t <= 0) {
          e.state = 'attack'; e.t = Tt.leap ? 0.6 : Tt.atk; e.hitDone = false; e.slamFx = false;
          if (Tt.leap) { e.vx = e.face * 220; e.vy = -250; G.Audio.play('jump'); }
          else {
            e.vx = e.face * (Tt.armor ? 60 : 110); G.Audio.play(Tt.armor ? 'heavy' : 'slash');
            const sc = e.look.scale || 1;
            S.fx.slash({ x: ecx + e.face * 4, y: e.y + e.h * 0.4, face: e.face, r: (Tt.reach || 20) * 0.75 * sc, a0: e.atkType === 2 ? 1 : -1.9, a1: e.atkType === 2 ? -1.7 : 1, c: '#ff8a6a', w: Tt.armor ? 5 : 3, life: 0.16 });
          }
        }
        break;
      }
      case 'attack': {
        const dur = Tt.leap ? 0.6 : Tt.atk, wp = e.atkType === 'slam' ? 0.5 : 0.3;
        e.atkP = wp + (1 - wp) * (1 - Math.max(0, e.t) / dur); e.t -= dt; e.anim = 'idle';
        if (Tt.leap) {
          if (!e.hitDone && G.overlap(e, p)) { if (S.hurtPlayer(e.dmg, e.face, 180)) e.hitDone = true; }
          if ((e.onGround && e.t < 0.45) || e.t <= 0) { e.state = 'recover'; e.t = 0.5; e.cd = Tt.cd || 1.1; }
        } else {
          e.vx = G.approach(e.vx, 0, 500 * dt);
          if (!e.hitDone) {
            const r = (Tt.reach || 20) * (e.look.scale || 1) + 4;
            const hb = { x: e.face > 0 ? ecx : ecx - r, y: e.y - 2, w: r, h: e.h + 2 };
            if (G.overlap(hb, p)) { S.hurtPlayer(e.dmg, e.face, Tt.armor ? 260 : 170); e.hitDone = true; }
          }
          if (Tt.armor && !e.slamFx) { e.slamFx = true; S.fx.dust(ecx + e.face * 16, e.y + e.h, 10); S.fx.shake(3, 0.15); }
          if (e.t <= 0) { e.state = 'recover'; e.t = Tt.recover || 0.5; e.cd = Tt.cd || 0.8; }
        }
        break;
      }
      case 'aim': {
        e.vx = G.approach(e.vx, 0, 600 * dt); e.t -= dt; e.face = dx >= 0 ? 1 : -1; e.atkP = Tt.bomber ? 0.2 : 0.5; e.anim = 'idle';
        if (e.t <= 0) {
          if (Tt.bomber) {
            const tt = 0.8, ty = (p.y + p.h - 6) - (e.y + 4);
            S.shot({ kind: 'bomb', owner: 'enemy', x: ecx, y: e.y + 4, vx: dx / tt, vy: (ty - 0.5 * 640 * tt * tt) / tt, grav: 640, dmg: e.dmg, life: 1.6, r: 34 });
            G.Audio.play('select'); e.atkType = 'throw'; e.atkP = 0.8;
          } else {
            S.shot({ kind: 'ball', owner: 'enemy', x: ecx + e.face * 14, y: e.y + 8, vx: e.face * 260, vy: 0, grav: 0, dmg: e.dmg, life: 1.4 });
            G.Audio.play('shot'); S.fx.burst(ecx + e.face * 16, e.y + 8, 5, { cols: ['#fff6c0', '#ffb040', '#8a8a92'], spd: [20, 80], life: [0.08, 0.2], ang: e.face > 0 ? 0 : Math.PI, spread: 0.9, grav: 0 });
          }
          e.state = 'recover'; e.t = 0.45; e.cd = Tt.cd || 1.8;
        }
        break;
      }
      case 'recover': e.vx = G.approach(e.vx, 0, 600 * dt); e.t -= dt; e.anim = 'idle'; if (e.t <= 0) { e.state = 'chase'; e.atkType = null; } break;
      default: e.state = 'chase';
    }
    phys(S, e, dt);
  };

  // ---------------- BOSS ----------------
  function endMove(b, idle) { b.move = null; b.t = idle; b.atkType = null; b.state = 'idle'; b.hitDone = false; }
  function throwBomb(S, b, tx, dmg) {
    const bcx = b.x + b.w / 2, tt = 0.85, ty = (S.groundY(Math.floor(tx / T)) - 6) - (b.y + 6);
    S.shot({ kind: 'bomb', owner: 'enemy', x: bcx, y: b.y + 6, vx: (tx - bcx) / tt, vy: (ty - 0.5 * 640 * tt * tt) / tt, grav: 640, dmg, life: 1.8, r: 36 });
  }
  const MOVES = {
    slash(S, b, dt, c) {
      const B = b.B;
      if (b.ms === 0) {
        b.face = G.sign(c.dx); b.vx = G.approach(b.vx, b.face * c.spd, 800 * dt); b.anim = 'run';
        if (c.adx < 24 * c.scale || b.mt > 2.2) { b.ms = 1; b.mt = 0; b.atkType = 1; b.state = 'windup'; }
      } else if (b.ms === 1) {
        const W = b.phase2 ? 0.3 : 0.44; b.vx = G.approach(b.vx, 0, 900 * dt); b.anim = 'idle';
        b.atkP = 0.3 * Math.min(1, b.mt / W);
        if (b.mt >= W) {
          b.ms = 2; b.mt = 0; b.state = 'attack'; b.vx = b.face * 170; b.hitDone = false; G.Audio.play('heavy');
          S.fx.slash({ x: c.bcx + b.face * 6, y: b.y + b.h * 0.4, face: b.face, r: 22 * c.scale, a0: b.atkType === 2 ? 1 : -1.9, a1: b.atkType === 2 ? -1.7 : 1, c: '#ff6a4a', w: 6, life: 0.2 });
        }
      } else {
        b.atkP = 0.3 + 0.7 * Math.min(1, b.mt / 0.26); b.vx = G.approach(b.vx, 0, 700 * dt);
        if (!b.hitDone) {
          const r = 28 * c.scale, hb = { x: b.face > 0 ? c.bcx : c.bcx - r, y: b.y - 4, w: r, h: b.h + 4 };
          if (G.overlap(hb, c.p)) { S.hurtPlayer(B.dmg, b.face, 260); b.hitDone = true; }
        }
        if (b.mt >= 0.26) {
          b.count++;
          if (b.count < (b.phase2 ? 3 : 2)) { b.ms = 1; b.mt = 0; b.face = G.sign(c.dx); b.atkType = b.count % 2 ? 2 : 1; b.state = 'windup'; b.hitDone = false; }
          else endMove(b, b.phase2 ? 0.45 : 0.8);
        }
      }
    },
    charge(S, b, dt, c) {
      if (b.ms === 0) {
        b.face = G.sign(c.dx); b.vx = 0; b.anim = 'kneel'; b.state = 'windup';
        if (Math.random() < 0.4) S.fx.dust(c.bcx - b.face * 8, b.y + b.h, 1);
        b.flash = Math.floor(b.mt * 10) % 2 ? 0.02 : 0;
        if (b.mt >= 0.65) { b.ms = 1; b.mt = 0; b.state = 'attack'; b.hitDone = false; G.Audio.play('dash'); S.fx.text(c.bcx, b.y - 10, '!!', '#ff4a3a', 12, 0.5); }
      } else {
        b.vx = b.face * c.spd * 3.4; b.anim = 'dash';
        if (Math.random() < 0.6) S.fx.dust(c.bcx - b.face * 8, b.y + b.h, 1);
        if (!b.hitDone && G.overlap(b, c.p)) { if (S.hurtPlayer(b.B.dmg * 1.2, b.face, 320)) b.hitDone = true; }
        if (b.hitWall) {
          b.move = null; b.state = 'stunned'; b.t = 1.4; b.atkType = null; b.vx = -b.face * 80;
          S.fx.shake(6, 0.35); S.fx.text(c.bcx, b.y - 12, 'STORDITO!', '#ffe08a', 10, 1.2); G.Audio.play('boom'); S.fx.dust(c.bcx + b.face * 12, b.y + b.h / 2, 14);
        } else if (b.mt > 1.5) endMove(b, 0.5);
      }
    },
    leap(S, b, dt, c) {
      if (b.ms === 0) {
        b.vx = 0; b.anim = 'kneel'; b.face = G.sign(c.dx);
        if (b.mt >= 0.38) { b.ms = 1; b.mt = 0; b.vx = G.clamp(c.dx / 0.8, -300, 300); b.vy = -440; G.Audio.play('jump'); b.state = 'attack'; }
      } else {
        b.anim = 'jump'; b.atkType = 'slam'; b.atkP = 0.45;
        if (b.onGround && b.mt > 0.15) {
          S.fx.shake(7, 0.35); S.fx.dust(c.bcx, b.y + b.h, 20); G.Audio.play('boom');
          for (const dir of [-1, 1]) S.shot({ kind: 'wave', owner: 'enemy', x: c.bcx + dir * 12, y: b.y + b.h - 6, vx: dir * 210, vy: 0, grav: 0, dmg: b.B.dmg * 0.8, life: 1.5 });
          if (G.dist(c.bcx, b.y + b.h, c.p.x + c.p.w / 2, c.p.y + c.p.h) < 34) S.hurtPlayer(b.B.dmg, G.sign(c.dx), 300);
          b.vx = 0; endMove(b, 0.7);
        }
      }
    },
    shoot(S, b, dt, c) {
      b.vx = G.approach(b.vx, 0, 800 * dt); b.face = G.sign(c.dx);
      if (b.ms === 0) { b.atkType = 'aim'; b.atkP = 0.5; b.state = 'aim'; b.t = 0.55; if (b.mt >= 0.55) { b.ms = 1; b.mt = 0; b.count = 0; } }
      else {
        const n = b.phase2 ? 5 : 3;
        if (b.mt >= 0.16) {
          b.mt = 0; b.count++;
          const a = Math.atan2((c.p.y + c.p.h / 2) - (b.y + b.h * 0.35), c.dx) + (Math.random() - 0.5) * 0.25;
          S.shot({ kind: 'ball', owner: 'enemy', x: c.bcx + b.face * 14, y: b.y + b.h * 0.35, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, grav: 0, dmg: b.B.dmg * 0.7, life: 1.6 });
          G.Audio.play('shot');
          if (b.count >= n) endMove(b, 0.7);
        }
      }
    },
    bombs(S, b, dt, c) {
      b.vx = G.approach(b.vx, 0, 800 * dt); b.face = G.sign(c.dx); b.atkType = 'throw';
      if (b.ms === 0) { b.atkP = 0.1; if (b.mt >= 0.4) { b.ms = 1; b.mt = 0; b.count = 0; } }
      else {
        b.atkP = 0.6;
        if (b.mt >= 0.18) {
          b.mt = 0; const n = b.phase2 ? 5 : 3, k = b.count - (n - 1) / 2;
          throwBomb(S, b, G.clamp(c.p.x + c.p.w / 2 + k * 42, 24, S.COLS * T - 24), b.B.dmg * 0.9);
          G.Audio.play('select'); b.count++;
          if (b.count >= n) endMove(b, 0.8);
        }
      }
    },
    spear(S, b, dt, c) {
      b.vx = G.approach(b.vx, 0, 800 * dt); b.atkType = 'throw';
      if (b.ms === 0) { b.face = G.sign(c.dx); b.atkP = 0.3 * Math.min(1, b.mt / 0.45); if (b.mt >= 0.45) { b.ms = 1; b.mt = 0; b.count = 0; } }
      else {
        b.atkP = 0.8;
        if (b.mt >= 0.3 || b.count === 0) {
          b.mt = 0; b.count++;
          const dy = (c.p.y + c.p.h / 2) - (b.y + b.h * 0.3);
          S.shot({ kind: 'spear', owner: 'enemy', x: c.bcx + b.face * 10, y: b.y + b.h * 0.3, vx: b.face * 330, vy: dy * 0.6 - 60, grav: 140, dmg: b.B.dmg * 0.9, life: 1.5 });
          G.Audio.play('slash');
          if (b.count >= (b.phase2 ? 3 : 1)) endMove(b, 0.7);
        }
      }
    },
    summon(S, b, dt, c) {
      b.vx = 0; b.anim = 'victory';
      if (b.ms === 0 && b.mt >= 0.7) {
        b.ms = 1; G.Audio.play('roar');
        for (const col of [3, S.COLS - 4]) {
          const e = S.spawnEnemy(b.B.minion || 'spadaccino', col * T + 8, -20, { state: 'chase', arena: null });
          e.look = G.makeEnemyLook(b.B.faction || S.d.faction || 'requiem', e.type, Math.random);
          e.vy = 80; S.fx.smoke(col * T + 8, 40, 10);
        }
      }
      if (b.mt >= 1.1) endMove(b, 0.8);
    },
    spin(S, b, dt, c) {
      if (b.ms === 0) { b.vx = 0; b.atkType = 'air'; b.atkP = 0; b.state = 'windup'; if (b.mt >= 0.45) { b.ms = 1; b.mt = 0; b.hitT = 0; b.state = 'attack'; } }
      else {
        b.atkType = 'air'; b.atkP = (b.mt * 3.5) % 1; b.face = G.sign(c.dx);
        b.vx = G.approach(b.vx, b.face * c.spd * 1.15, 500 * dt); b.anim = 'run';
        b.hitT -= dt;
        if (b.hitT <= 0) {
          b.hitT = 0.28; G.Audio.play('slash');
          S.fx.slash({ x: c.bcx, y: b.y + b.h * 0.45, face: b.face, r: 22 * c.scale, a0: -Math.PI, a1: Math.PI, c: '#ff6a4a', w: 4, life: 0.2 });
          const r = 26 * c.scale, hb = { x: c.bcx - r, y: b.y, w: r * 2, h: b.h };
          if (G.overlap(hb, c.p)) S.hurtPlayer(b.B.dmg * 0.7, G.sign(c.dx), 220);
        }
        if (b.mt >= 1.7) { b.move = null; b.state = 'stunned'; b.t = 0.8; b.atkType = null; S.fx.text(c.bcx, b.y - 10, 'GIRA LA TESTA!', '#ffe08a', 8, 0.9); }
      }
    },
    rain(S, b, dt, c) {
      b.vx = 0; b.anim = 'victory';
      if (b.ms === 0 && b.mt >= 0.5) {
        b.ms = 1; G.Audio.play('roar');
        const n = b.phase2 ? 7 : 5, px = c.p.x + c.p.w / 2;
        for (let i = 0; i < n; i++) {
          const x = G.clamp(px + (i - (n - 1) / 2) * 34 + G.rnd(-8, 8), 24, S.COLS * T - 24);
          S.warn(x, 0.75 + i * 0.12, () => S.shot({ kind: 'shard', owner: 'enemy', x, y: -8, vx: 0, vy: 320, grav: 420, dmg: b.B.dmg * 0.8, life: 2.2, r: 22 }));
        }
      }
      if (b.mt >= 1.2) endMove(b, 0.9);
    }
  };

  AI.boss = function (S, b, dt) {
    const p = S.p, B = b.B;
    b.at += dt; if (b.flash > 0) b.flash -= dt;
    if (b.dead) { b.deadT = (b.deadT || 0) + dt; phys(S, b, dt); b.vx = G.approach(b.vx, 0, 300 * dt); return; }
    if (b.inv > 0) b.inv -= dt;
    const scale = b.look.scale || 1.5, bcx = b.x + b.w / 2, pcx = p.x + p.w / 2, dx = pcx - bcx, adx = Math.abs(dx);
    const spd = B.spd * (b.phase2 ? 1.25 : 1);
    if (!b.phase2 && b.hp < b.max * 0.5) {
      b.phase2 = true; b.inv = 0.8; b.move = null; b.t = 0.6; b.atkType = null; b.state = 'idle';
      S.fx.say(B.name.split(' ')[0] === 'Il' || B.name.split(' ')[0] === 'Le' ? 'SI INFURIA!' : B.name.split(' ')[0].toUpperCase() + ' SI INFURIA!', '#ff4a3a', 1.6);
      G.Audio.play('roar'); S.fx.shake(5, 0.4);
    }
    if (S.lock > 0 || S.result) { phys(S, b, dt); b.anim = 'idle'; b.vx = G.approach(b.vx, 0, 600 * dt); b.face = dx >= 0 ? 1 : -1; return; }
    if (b.contactCD > 0) b.contactCD -= dt;
    else if (G.overlap(b, p) && b.state !== 'stunned' && b.move !== 'charge') { if (S.hurtPlayer(B.dmg * 0.5, G.sign(dx) || 1, 200)) b.contactCD = 0.7; }
    if (b.state === 'stunned') {
      b.t -= dt; b.vx = G.approach(b.vx, 0, 600 * dt); b.anim = 'kneel';
      if (b.t <= 0) { b.state = 'idle'; b.t = 0.25; }
      phys(S, b, dt); return;
    }
    if (!b.move) {
      b.state = 'idle'; b.t -= dt; b.face = dx >= 0 ? 1 : -1;
      if (adx > 80) b.vx = G.approach(b.vx, b.face * spd * 0.5, 400 * dt); else b.vx = G.approach(b.vx, 0, 400 * dt);
      b.anim = Math.abs(b.vx) > 10 ? 'run' : 'idle';
      if (b.t <= 0) {
        const list = b.phase2 ? (B.p2 || B.moves) : B.moves;
        let m, guard = 0;
        do { m = list[Math.floor(Math.random() * list.length)]; guard++; } while (m === b.last && list.length > 1 && guard < 6);
        if (m === 'summon' && S.enemies.filter((e) => !e.dead && !e.boss).length >= 3) m = 'slash';
        b.move = m; b.last = m; b.ms = 0; b.mt = 0; b.count = 0; b.hitDone = false;
      }
    } else {
      b.mt += dt;
      MOVES[b.move](S, b, dt, { dx, adx, spd, scale, bcx, p });
    }
    phys(S, b, dt);
  };
})(window.G);
