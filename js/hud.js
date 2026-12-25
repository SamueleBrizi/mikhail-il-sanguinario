/* hud.js — HUD in DOM: ciurma (tocca un ritratto per comandare quel pirata), obiettivo, monete, chiavi, minimappa, boss, nave */
(function (G) {
  const H = G.HUD = {};
  let el = {}, crewKey = '', mmT = 0, mmBase = null, lastKey = null;
  H.init = function () {
    for (const id of ['hud', 'crewBar', 'objText', 'hudCoins', 'hudKeys', 'minimap', 'bossBar', 'bossName', 'bossFill', 'seaPanel', 'shipName', 'shipHp', 'rlL', 'rlR', 'seaFu', 'hudTL', 'crewTog']) el[id] = document.getElementById(id);
    // tasto per ridurre/espandere le barre della ciurma (preferenza salvata)
    let min = false; try { min = localStorage.getItem('pirata_crewmin') === '1'; } catch (e) {}
    const apply = () => { document.body.classList.toggle('crewmin', min); el.crewTog.textContent = min ? '+' : '–'; };
    apply();
    el.crewTog.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); min = !min; apply(); try { localStorage.setItem('pirata_crewmin', min ? '1' : '0'); } catch (er) {} });
  };
  H.show = function (v) { el.hud.classList.toggle('hidden', !v); if (!v) { crewKey = ''; lastKey = null; } };
  function buildCrew(S) {
    el.crewBar.innerHTML = '';
    S.crew.forEach((u, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cm';
      b.innerHTML = '<canvas width="26" height="26"></canvas><span class="in"><span class="nm"></span><span class="b"><i></i></span><span class="b f"><i></i></span></span>';
      const cv = b.querySelector('canvas'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(G.portraitCanvas(u.key), 0, 0);
      b.querySelector('.nm').textContent = u.C.name;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (G.Game.scene && G.Game.scene.isField && G.Game.state === 'play') G.Game.scene.swap(false, i); });
      el.crewBar.appendChild(b);
    });
  }
  H.update = function (S, game) {
    const d = G.Save.data;
    el.hudCoins.textContent = d.coins + (S.coins || 0);
    const keys = d.keys + (S.gotKey ? 1 : 0);
    if (keys !== lastKey) { lastKey = keys; el.hudKeys.innerHTML = G.Save.ch === 2 ? '' : '<i class="keyico"></i>' + keys + '/5'; }
    el.objText.textContent = S.objective ? S.objective() : '';
    const field = !!S.isField;
    el.hudTL.style.display = field ? '' : 'none';
    el.seaPanel.classList.toggle('hidden', field);
    if (field) {
      const k = S.crew.map((u) => u.key).join(',');
      if (k !== crewKey) { crewKey = k; buildCrew(S); }
      const btns = el.crewBar.children;
      S.crew.forEach((u, i) => {
        const b = btns[i]; if (!b) return;
        b.classList.toggle('on', i === S.pi); b.classList.toggle('ko', u.ko); b.classList.toggle('full', u.furia >= u.C.special.cost);
        const bars = b.querySelectorAll('.b i');
        bars[0].style.width = Math.max(0, 100 * u.hp / u.max) + '%'; bars[0].style.background = u.hp / u.max < 0.3 ? '#ff4a3a' : '#5ad04a';
        bars[1].style.width = Math.min(100, u.furia) + '%';
      });
      const bs = S.bosses;
      el.bossBar.classList.toggle('hidden', !bs.length || bs.every((b) => b.dead));
      if (bs.length) { const hp = bs.reduce((a, b) => a + Math.max(0, b.hp), 0), mx = bs.reduce((a, b) => a + b.max, 0); el.bossName.textContent = bs.length > 1 ? 'Le Sorelle Scarlatte' : bs[0].B.name; el.bossFill.style.width = (100 * hp / mx) + '%'; }
    } else {
      const P = S.P, D = P.D;
      el.shipName.textContent = D.name;
      el.shipHp.style.width = Math.max(0, 100 * P.hp / P.max) + '%';
      el.rlL.style.width = (100 * (1 - Math.max(0, P.rl[0]) / D.reload)) + '%';
      el.rlR.style.width = (100 * (1 - Math.max(0, P.rl[1]) / D.reload)) + '%';
      el.seaFu.style.width = game.furia + '%';
      const am = el.seaAmmo || (el.seaAmmo = document.getElementById('seaAmmo'));
      if (am) { const A = D.ammo && D.ammo.length ? G.Yard.AMMO[D.ammo[P.ammoI || 0]] : null; const tx = A ? 'Colpi: ' + A.name : ''; if (am.textContent !== tx) am.textContent = tx; }
      const boss = S.boss && !S.boss.inv && !S.boss.dead;
      el.bossBar.classList.toggle('hidden', !boss);
      if (boss) { el.bossName.textContent = S.d.bossName || 'Il Requiem — Morgrave'; el.bossFill.style.width = (100 * S.boss.hp / S.boss.max) + '%'; }
    }
    if ((mmT = (mmT + 1) % 6) === 0) drawMini(S);
  };
  H.reset = function () { mmBase = null; crewKey = ''; lastKey = null; };
  function drawMini(S) {
    const cv = el.minimap, x = cv.getContext('2d'), W = cv.width, Hh = cv.height;
    x.clearRect(0, 0, W, Hh);
    if (S.isField) {
      const m = S.m, sc = Math.min(W / m.w, Hh / m.h), ox = (W - m.w * sc) / 2, oy = (Hh - m.h * sc) / 2;
      if (!mmBase || mmBase.m !== m) {
        const a = G.canvas(W, Hh); mmBase = { m, c: a[0] };
        const bx = a[1]; bx.fillStyle = 'rgba(232,212,160,0.75)';
        for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) if (m.t[m.i(tx, ty)] === 0 || m.p[m.i(tx, ty)]) bx.fillRect(ox + tx * sc, oy + ty * sc, Math.ceil(sc), Math.ceil(sc));
      }
      x.drawImage(mmBase.c, 0, 0);
      if (S.goal && !S.goal.done) { const g2 = S.goalPos(); x.fillStyle = Math.floor(S.t * 4) % 2 ? '#f2c14e' : '#ffffff'; x.fillRect(ox + g2.x / 16 * sc - 2, oy + g2.y / 16 * sc - 2, 4, 4); }
      x.fillStyle = '#ff4a3a'; for (const e of S.units) if (!e.dead && e.target) x.fillRect(ox + e.x / 16 * sc - 1, oy + e.y / 16 * sc - 1, 2, 2);
      for (const u of S.crew) { x.fillStyle = u === S.player() ? '#7aff8a' : u.ko ? '#777' : '#4ad0ff'; x.fillRect(ox + u.x / 16 * sc - 1.5, oy + u.y / 16 * sc - 1.5, 3, 3); }
    } else {
      const sx = W / S.WW, sy = Hh / S.WH;
      x.fillStyle = 'rgba(20,60,100,0.6)'; x.fillRect(0, 0, W, Hh);
      x.fillStyle = '#c8b070'; for (const i of S.islands) x.fillRect(i.x * sx - 1, i.y * sy - 1, Math.max(2, i.r * sx * 1.6), Math.max(2, i.r * sy * 1.6));
      if (S.target) { x.fillStyle = '#f2c14e'; x.fillRect(S.target.x * sx - 2, S.target.y * sy - 2, 4, 4); }
      for (const s of S.ships) if (!s.dead) { x.fillStyle = s.inv || s.boss ? '#c0c4cc' : '#ff4a3a'; x.fillRect(s.x * sx - 1, s.y * sy - 1, 3, 3); }
      x.fillStyle = '#7aff8a'; x.fillRect(S.P.x * sx - 1.5, S.P.y * sy - 1.5, 3, 3);
    }
  }
})(window.G);
