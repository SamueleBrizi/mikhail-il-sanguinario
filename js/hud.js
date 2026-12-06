/* hud.js — interfaccia in gioco: vita e furia della ciurma, monete, barre dei boss, stato della nave, minimappa */
(function (G) {
  const H = G.HUD = {};
  function bar(ctx, x, y, w, h, k, col, bg) {
    ctx.fillStyle = '#140a06'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = bg || '#3a1a14'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(0, w * G.clamp(k, 0, 1)), h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, Math.max(0, w * G.clamp(k, 0, 1)), 1);
  }
  function coinIcon(ctx, x, y) { ctx.fillStyle = '#6a4404'; ctx.fillRect(x - 1, y - 1, 8, 8); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x, y, 6, 6); ctx.fillStyle = '#fff3a8'; ctx.fillRect(x + 1, y + 1, 2, 2); }
  function keyIcon(ctx, x, y, on) { ctx.fillStyle = on ? '#ff6a7a' : 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(x + 3, y); ctx.lineTo(x + 7, y + 3); ctx.lineTo(x + 5, y + 8); ctx.lineTo(x + 1, y + 8); ctx.lineTo(x - 1, y + 3); ctx.closePath(); ctx.fill(); }
  function purse(ctx, game, extra) {
    const coins = G.Save.data.coins + (extra || 0);
    coinIcon(ctx, 400, 8); G.txt(ctx, String(coins), 410, 11.5, 9, '#fff3a8', 'left');
    for (let i = 0; i < 5; i++) keyIcon(ctx, 400 + i * 11, 20, i < G.Save.data.keys + (game.scene && game.scene.gotKey ? 1 : 0));
  }
  function bossBar(ctx, name, hp, max, phase2) {
    const w = 250, x = 240 - w / 2, y = 252;
    G.txt(ctx, name, 240, y - 8, 9, phase2 ? '#ff6a5a' : '#fbefd5', 'center', 'title');
    bar(ctx, x, y, w, 6, hp / max, phase2 ? '#ff3a2a' : '#c81e2a', '#2a0a0a');
  }

  H.land = function (ctx, S, game) {
    const m = S.m, cd = S.cd;
    ctx.fillStyle = 'rgba(14,8,6,0.72)'; ctx.fillRect(4, 4, 136, 34 + (S.crew.length > 1 ? 14 : 0));
    ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 1; ctx.strokeRect(4.5, 4.5, 135, 33 + (S.crew.length > 1 ? 14 : 0));
    ctx.fillStyle = '#3a2414'; ctx.fillRect(7, 7, 28, 28);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(G.portraitCanvas(m.key), 8, 8, 26, 26);
    G.txt(ctx, cd.name + ' ' + cd.title, 39, 11, 7.5, '#ffe08a', 'left');
    bar(ctx, 39, 17, 96, 6, m.hp / m.max, m.hp / m.max < 0.3 ? '#ff4a3a' : '#5ad04a');
    G.txt(ctx, Math.ceil(m.hp) + '/' + m.max, 133, 20.5, 5.5, '#ffffff', 'right');
    const full = game.furia >= cd.special.cost;
    bar(ctx, 39, 27, 96, 4, game.furia / 100, full ? (Math.floor(S.t * 6) % 2 ? '#ffd040' : '#ff8a2a') : '#c8701a', '#2a1a0a');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(39 + 96 * cd.special.cost / 100, 26, 1, 6);
    G.txt(ctx, 'FURIA', 39, 34.5, 5, full ? '#ffd040' : '#c8a878', 'left');
    if (S.crew.length > 1) {
      let x = 8;
      S.crew.forEach((c, i) => {
        if (i === S.ci) return;
        ctx.globalAlpha = c.ko ? 0.35 : 1;
        ctx.fillStyle = '#3a2414'; ctx.fillRect(x, 39, 12, 12); ctx.drawImage(G.portraitCanvas(c.key), x, 39, 12, 12);
        ctx.fillStyle = '#140a06'; ctx.fillRect(x + 13, 47, 9, 3); ctx.fillStyle = c.ko ? '#555' : '#5ad04a'; ctx.fillRect(x + 13, 48, Math.round(9 * c.hp / c.max), 1);
        if (c.ko) { ctx.strokeStyle = '#ff3a2a'; ctx.beginPath(); ctx.moveTo(x, 39); ctx.lineTo(x + 12, 51); ctx.moveTo(x + 12, 39); ctx.lineTo(x, 51); ctx.stroke(); }
        ctx.globalAlpha = 1; x += 26;
      });
      if (!G.Input.touch) G.txt(ctx, 'Q', x + 2, 45, 6, '#c8a878', 'left');
    }
    purse(ctx, game, S.coins);
    G.txt(ctx, S.L.name, 476, 38, 6.5, '#e8d8b8', 'right');
    const bosses = S.bosses.filter((b) => !b.dead);
    if (S.bosses.length) {
      const hp = S.bosses.reduce((a, b) => a + Math.max(0, b.hp), 0), max = S.bosses.reduce((a, b) => a + b.max, 0);
      if (bosses.length || S.result) bossBar(ctx, S.bosses.length > 1 ? 'Le Sorelle Scarlatte' : S.bosses[0].B.name, hp, max, S.bosses.some((b) => b.phase2));
    }
    const ar = S.arenas.find((a) => a.state === 'fight');
    if (ar) G.txt(ctx, 'Ondata ' + Math.min(ar.wave + 1, ar.waves.length) + '/' + ar.waves.length, 240, 12, 8, '#ff9a8a', 'center');
  };

  H.sea = function (ctx, S, game) {
    const P = S.P, D = P.D;
    ctx.fillStyle = 'rgba(14,8,6,0.72)'; ctx.fillRect(4, 4, 140, 42); ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 1; ctx.strokeRect(4.5, 4.5, 139, 41);
    G.txt(ctx, D.name, 9, 11, 8, '#ffe08a', 'left', 'title');
    bar(ctx, 9, 18, 130, 6, P.hp / P.max, P.hp / P.max < 0.3 ? '#ff4a3a' : '#5ad04a');
    G.txt(ctx, Math.ceil(Math.max(0, P.hp)) + '/' + P.max, 137, 21.5, 5.5, '#ffffff', 'right');
    G.txt(ctx, 'SX', 9, 31, 5.5, '#c8a878', 'left'); bar(ctx, 20, 29, 40, 3, 1 - Math.max(0, P.rl[0]) / D.reload, P.rl[0] <= 0 ? '#ffd040' : '#8a7a5a', '#2a1a0a');
    G.txt(ctx, 'DX', 68, 31, 5.5, '#c8a878', 'left'); bar(ctx, 79, 29, 40, 3, 1 - Math.max(0, P.rl[1]) / D.reload, P.rl[1] <= 0 ? '#ffd040' : '#8a7a5a', '#2a1a0a');
    const full = game.furia >= 40;
    G.txt(ctx, 'FURIA', 9, 40, 5, full ? '#ffd040' : '#c8a878', 'left');
    bar(ctx, 30, 38, 109, 3, game.furia / 100, full ? '#ffb040' : '#c8701a', '#2a1a0a');
    purse(ctx, game, S.coins);
    // obiettivo
    const d = S.d; let obj = '';
    if (d.mode === 'sink') obj = 'Affonda le navi nemiche — ondata ' + Math.min(S.wave + 1, d.waves.length) + '/' + d.waves.length + ' · restano ' + S.alive().length;
    else if (d.mode === 'survive') obj = 'Resisti: ' + Math.ceil(S.timer) + 's';
    else if (d.mode === 'escape') obj = 'Sfuggi al Requiem: ' + Math.ceil(S.timer) + 's';
    else if (d.mode === 'reach') obj = 'Raggiungi la boa dorata';
    else if (d.mode === 'boss') obj = 'Affonda il Requiem!';
    G.txt(ctx, obj, 240, 54, 8, '#fbefd5', 'center');
    // minimappa
    const mw = 78, mh = Math.round(78 * S.WH / S.WW), mx = 396, my = 44;
    ctx.fillStyle = 'rgba(10,30,50,0.7)'; ctx.fillRect(mx, my, mw, mh); ctx.strokeStyle = '#c99a4a'; ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
    const sx = mw / S.WW, sy = mh / S.WH;
    ctx.fillStyle = '#c8b070'; for (const i of S.islands) ctx.fillRect(mx + i.x * sx - 1, my + i.y * sy - 1, Math.max(2, i.r * sx * 1.6), Math.max(2, i.r * sy * 1.6));
    if (S.target) { ctx.fillStyle = Math.floor(S.t * 4) % 2 ? '#f2c14e' : '#fff3a8'; ctx.fillRect(mx + S.target.x * sx - 2, my + S.target.y * sy - 2, 4, 4); }
    for (const s of S.ships) if (!s.dead) { ctx.fillStyle = s.inv || s.boss ? '#c0c4cc' : '#ff4a3a'; ctx.fillRect(mx + s.x * sx - 1, my + s.y * sy - 1, s.boss || s.inv ? 4 : 3, s.boss || s.inv ? 4 : 3); }
    ctx.fillStyle = '#7aff8a'; ctx.fillRect(mx + P.x * sx - 1.5, my + P.y * sy - 1.5, 3, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.strokeRect(mx + S.cam.x * sx, my + S.cam.y * sy, G.W * sx, G.H * sy);
    if (S.boss && !S.boss.inv) bossBar(ctx, 'Il Requiem — Morgrave', Math.max(0, S.boss.hp), S.boss.max, S.boss.hp < S.boss.max * 0.5);
  };
})(window.G);
