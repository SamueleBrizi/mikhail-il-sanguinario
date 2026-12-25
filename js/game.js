/* game.js — avvio, ciclo principale a passo fisso, ridimensionamento, flusso tra livelli, fasi, dialoghi e salvataggi */
(function (G) {
  const Game = G.Game = { state: 'boot', scene: null, furia: 0, crewRun: [], level: null, stageIdx: 0, coinsRun: 0, keyRun: false };
  let cv, ctx, last = 0, acc = 0;
  const STEP = 1 / 60;

  Game.init = function () {
    G.setChapter(G.Save.lastCh() === 2 && G.Save.ch2Open() ? 2 : 1);
    G.Audio.music = G.Save.data.music; G.Audio.sfx = G.Save.data.sfx;
    G.Input.init();
    cv = document.getElementById('cv'); ctx = cv.getContext('2d');
    resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
    Game.harbor = new G.Harbor(); Game.scene = Game.harbor;
    G.UI.init(Game); G.HUD.init();
    G.Input.onKey = (e) => {
      if (Game.state === 'dialog' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyX') && !e.repeat) G.UI.dlgAdvance();
      if (Game.state === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) Game.resume();
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden && Game.state === 'play') Game.pause(); });
    G.UI.title();
    document.getElementById('loading').classList.add('done');
    requestAnimationFrame(loop);
  };

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight, portrait = vh > vw * 1.05, touch = G.Input.touch;
    document.body.classList.toggle('portrait', portrait);
    let W, H;
    if (portrait) { W = 232; H = Math.round(W * vh / vw); if (H > 540) { H = 540; W = Math.round(H * vw / vh); } }
    else { H = touch ? 204 : 232; W = Math.round(H * vw / vh); if (W > 470) { W = 470; H = Math.round(W * vh / vw); } if (W < 300) { W = 300; H = Math.round(W * vh / vw); } }
    G.setRes(W, H);
    G.camFocus = portrait && touch ? 0.36 : 0.5;
    document.documentElement.style.setProperty('--padh', Math.round(Math.min(240, vh * 0.3)) + 'px');
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    G.S = Math.max(1, Math.round(vw * dpr / W));
    cv.width = W * G.S; cv.height = H * G.S; ctx.imageSmoothingEnabled = false;
    if (Game.scene && Game.scene.snapCam) Game.scene.snapCam();
  }

  function loop(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts;
    acc += dt; let n = 0;
    while (acc >= STEP && n < 6) { step(STEP); acc -= STEP; n++; }
    if (n >= 6) acc = 0;
    render();
    requestAnimationFrame(loop);
  }

  function step(dt) {
    G.Input.update();
    const s = Game.scene;
    if (Game.state === 'play') {
      s.update(dt);
      if (s.finished) { const r = s.finished; s.finished = null; Game.onSceneEnd(r); }
    } else {
      if (s && (s instanceof G.Harbor || s instanceof G.Cine)) s.update(dt);
      else if (s) { s.t += dt * 0.5; }
      if (Game.state === 'dialog') G.UI.dlgTick(dt);
    }
  }

  function render() {
    const s = Game.scene; if (!s) return;
    try { s.draw(G.g); } catch (e) { console.error(e); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(G.buf, 0, 0, cv.width, cv.height);
    ctx.setTransform(G.S, 0, 0, G.S, 0, 0); ctx.imageSmoothingEnabled = false;
    if (s.drawTop) s.drawTop(ctx);
    if (Game.state === 'play' && (s.isField || s instanceof G.Sea)) G.HUD.update(s, Game);
  }

  // ---------------- flusso ----------------
  Game.setCine = function (sc) {
    if (Game.scene instanceof G.Cine) Game.scene.set(sc); else Game.scene = new G.Cine(sc);
  };
  Game.dialog = function (lines, done) {
    Game.hideHud();
    if (!lines || !lines.length) { done(); return; }
    Game.state = 'dialog'; G.UI.dialog(lines, done);
  };
  // dialogo durante il gioco: la scena resta ferma sotto, poi si riprende
  Game.talk = function (lines, done) {
    Game.hideHud(); Game.state = 'dialog';
    G.UI.dialog(lines, () => { Game.play(); if (done) done(); });
  };
  Game.newGame = function () {
    G.Save.newGame();
    const P0 = G.STORY.prologue, pro = Array.isArray(P0) ? P0 : P0[G.Save.data.ending] || P0.take;
    Game.scene = new G.Cine(pro[0].scene); G.Audio.setMusic('calm');
    Game.dialog(pro, () => { G.Save.data.seenPrologue = true; G.Save.save(); Game.startLevel(1); });
  };
  // cambia capitolo e apre la sua carta (o il suo prologo se non è mai stato iniziato)
  Game.openChapter = function (n) {
    G.setChapter(n); G.Audio.music = G.Save.data.music; G.Audio.sfx = G.Save.data.sfx;
    if (G.Save.has(n)) G.UI.map(); else Game.newGame();
  };

  Game.makeCrew = function (id) {
    const d = G.Save.data;
    const buff = d.buff; // piatto della taverna di Pepe (Capitolo II)
    return G.crewFor(id).map((k) => {
      const lv = d.crewLv[k] || 1, max = Math.round(G.CREW[k].hp * (1 + 0.15 * (lv - 1)) * (buff === 'stufato' ? 1.25 : 1));
      return { key: k, lv, hp: max, max, ko: false, furia: buff === 'rum' ? 100 : 0 };
    });
  };
  Game.firstAlive = function () { const i = Game.crewRun.findIndex((c) => !c.ko); return i < 0 ? 0 : i; };

  Game.startLevel = function (id, retry) {
    const L = G.levelById(id);
    if (!L || L.soon) return;
    Game.level = L; Game.stageIdx = 0; Game.coinsRun = 0; Game.keyRun = false; Game.furia = 0; Game.matsRun = {};
    Game.crewRun = Game.makeCrew(id);
    if (G.Save.data.buff) { if (G.Save.data.buff === 'rum') Game.furia = 100; G.Save.data.buff = null; G.Save.save(); }
    G.UI.clear();
    const st = G.STORY.levels[id] || {};
    const actIntro = (!retry && L.act > 0 && id === G.ACTS[L.act].from && !G.Save.data.done[id]) ? (G.STORY.acts[L.act] || []) : [];
    Game.buildStage();
    const lines = retry ? [] : actIntro.concat(st.l || []);
    Game.dialog(lines, Game.play);
  };
  Game.buildStage = function () {
    const L = Game.level, st = L.stages ? L.stages[Game.stageIdx] : null, kind = st ? st.kind : L.kind;
    Game.scene = kind === 'sea' ? new G.Sea(Game, L, st) : new G.Field(Game, L, st);
    G.HUD.reset();
    Game.stageKind = kind;
    const boss = kind === 'boss' || (kind === 'sea' && st && st.mode === 'boss');
    G.Audio.setMusic(boss ? 'boss' : kind === 'sea' ? 'sea' : 'land');
  };
  Game.play = function () {
    Game.state = 'play'; G.UI.clear(); G.Input.clear();
    G.Input.setMode(Game.stageKind === 'sea' ? 'sea' : 'land');
    G.HUD.show(true); document.body.classList.add('playing');
  };
  Game.hideHud = function () { G.HUD.show(false); document.body.classList.remove('playing'); };
  Game.pause = function () { if (Game.state !== 'play') return; Game.state = 'paused'; Game.hideHud(); G.UI.pause(); };
  Game.resume = function () { Game.play(); };

  Game.onSceneEnd = function (res) {
    const L = Game.level, s = Game.scene;
    if (res === 'lose') { Game.state = 'menu'; Game.hideHud(); G.UI.fail(); return; }
    Game.coinsRun += s.coins || 0;
    for (const k in s.mats || {}) Game.matsRun[k] = (Game.matsRun[k] || 0) + s.mats[k];
    if (s.gotKey) Game.keyRun = true;
    if (L.stages && Game.stageIdx < L.stages.length - 1) {
      Game.stageIdx++;
      for (const c of Game.crewRun) { if (c.ko) { c.ko = false; c.hp = Math.round(c.max * 0.4); } else c.hp = Math.min(c.max, c.hp + c.max * 0.3); }
      Game.hideHud();
      const st = G.STORY.levels[L.id] || {};
      Game.buildStage();
      Game.dialog((st.s && st.s[Game.stageIdx - 1]) || [], Game.play);
      return;
    }
    Game.levelComplete();
  };

  Game.levelComplete = function () {
    const L = Game.level, d = G.Save.data, first = !d.done[L.id];
    const bonus = first ? 15 + L.id * 3 : 0;
    d.coins += Game.coinsRun + bonus;
    const info = { name: L.name, coins: Game.coinsRun, bonus, key: false, recruit: null, ship: null };
    if (Game.keyRun && first) { d.keys = Math.min(5, d.keys + 1); info.key = true; }
    if (first && L.recruit) info.recruit = L.recruit;
    // Capitolo II: materiali, progetti del cantiere, parti del covo, chi lascia la ciurma
    if (d.mats) {
      const got = Object.assign({}, Game.matsRun);
      if (first) for (const k in L.mats || {}) got[k] = (got[k] || 0) + L.mats[k];
      for (const k in got) d.mats[k] = (d.mats[k] || 0) + got[k];
      info.mats = got;
      if (first && L.bp && !d.bps.includes(L.bp)) { d.bps.push(L.bp); info.bp = G.Yard.BLUEPRINTS[L.bp]; }
      if (first && L.unlock) info.unlock = L.unlock;
      if (first && G.chap().leaves[L.id]) info.leaves = G.chap().leaves[L.id];
      if (first && G.chap().leavesTxt && G.chap().leavesTxt[L.id]) info.leavesTxt = G.chap().leavesTxt[L.id];
    }
    if (first && L.reward) {
      const r = L.reward;
      if (r.tier) { d.ship.tier = Math.max(d.ship.tier, r.tier); info.ship = 'Nuova nave: ' + G.PLAYER_SHIPS[d.ship.tier].name + '!'; }
      for (const k of ['sails', 'cannons', 'hull']) if (r[k]) { d.ship[k] = Math.min(G.UPGRADES[k].max, d.ship[k] + r[k]); info.ship = G.UPGRADES[k].name + ' della nave migliorate!'; }
    }
    d.done[L.id] = true; d.unlocked = Math.max(d.unlocked, Math.min(G.lastLevel(), L.id + 1));
    G.Save.save();
    const st = G.STORY.levels[L.id] || {};
    Game.dialog(st.o || [], () => {
      if (L.final) {
        Game.state = 'menu';
        G.UI.choice('La scelta di Mikhail', ['Prendi il comando delle maree', 'Affonda il Forziere per sempre'], (i) => {
          const e = i ? 'sink' : 'take'; d.ending = e; G.Save.save();
          G.Audio.setMusic('calm');
          Game.scene = new G.Cine(G.STORY.endings[e][0].scene);
          Game.dialog(G.STORY.endings[e], () => { Game.state = 'menu'; Game.scene = Game.harbor; G.UI.reward(info, G.UI.credits); });
        });
        return;
      }
      Game.state = 'menu'; Game.scene = Game.harbor; G.Audio.setMusic('calm');
      const nextId = Math.min(G.lastLevel(), L.id + 1);
      if (L.id >= G.chap().avail && G.chap().avail < G.chap().total) { G.UI.reward(info, G.UI.soon); return; }
      G.UI.reward(info, () => G.UI.map(G.levelById(nextId).act));
    });
  };

  // avvio quando i font sono pronti (con un limite di attesa)
  function boot() {
    let started = false;
    const go = () => { if (started) return; started = true; Game.init(); };
    // i caratteri sono file locali: li carico esplicitamente prima di disegnare i testi sul canvas
    try { if (document.fonts && document.fonts.load) Promise.all(['16px "Pirata One"', '16px "Pixelify Sans"', '700 16px "Pixelify Sans"'].map((f) => document.fonts.load(f))).then(go, go); } catch (e) {}
    setTimeout(go, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.G);
