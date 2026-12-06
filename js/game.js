/* game.js — avvio, ciclo principale a passo fisso, ridimensionamento, flusso tra livelli, fasi, dialoghi e salvataggi */
(function (G) {
  const Game = G.Game = { state: 'boot', scene: null, furia: 0, crewRun: [], level: null, stageIdx: 0, coinsRun: 0, keyRun: false };
  let cv, ctx, last = 0, acc = 0;
  const STEP = 1 / 60;

  Game.init = function () {
    G.Save.load();
    G.Audio.music = G.Save.data.music; G.Audio.sfx = G.Save.data.sfx;
    G.Input.init();
    cv = document.getElementById('cv'); ctx = cv.getContext('2d');
    resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
    Game.harbor = new G.Harbor(); Game.scene = Game.harbor;
    G.UI.init(Game);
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
    const vw = window.innerWidth, vh = window.innerHeight, portrait = vh > vw * 1.05;
    document.body.classList.toggle('portrait', portrait);
    const availH = portrait ? Math.min(vh * 0.62, vh) : vh;
    const sc = Math.min(vw / G.W, availH / G.H);
    const cw = Math.floor(G.W * sc), ch = Math.floor(G.H * sc);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    G.S = Math.max(1, Math.round(sc * dpr));
    cv.width = G.W * G.S; cv.height = G.H * G.S;
    ctx.imageSmoothingEnabled = false;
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
    if ((Game.state === 'play' || Game.state === 'paused') && (s instanceof G.Land)) G.HUD.land(ctx, s, Game);
    if ((Game.state === 'play' || Game.state === 'paused') && (s instanceof G.Sea)) G.HUD.sea(ctx, s, Game);
  }

  // ---------------- flusso ----------------
  Game.setCine = function (sc) {
    if (Game.scene instanceof G.Cine) Game.scene.set(sc); else Game.scene = new G.Cine(sc);
  };
  Game.dialog = function (lines, done) {
    if (!lines || !lines.length) { done(); return; }
    Game.state = 'dialog'; G.UI.dialog(lines, done);
  };
  Game.newGame = function () {
    G.Save.newGame();
    Game.scene = new G.Cine(G.STORY.prologue[0].scene); G.Audio.setMusic('calm');
    Game.dialog(G.STORY.prologue, () => { G.Save.data.seenPrologue = true; G.Save.save(); Game.startLevel(1); });
  };

  Game.makeCrew = function (id) {
    const d = G.Save.data;
    return G.crewFor(id).map((k) => {
      const lv = d.crewLv[k] || 1, max = Math.round(G.CREW[k].hp * (1 + 0.15 * (lv - 1)));
      return { key: k, lv, hp: max, max, ko: false };
    });
  };
  Game.firstAlive = function () { const i = Game.crewRun.findIndex((c) => !c.ko); return i < 0 ? 0 : i; };

  Game.startLevel = function (id, retry) {
    const L = G.levelById(id);
    Game.level = L; Game.stageIdx = 0; Game.coinsRun = 0; Game.keyRun = false; Game.furia = 0;
    Game.crewRun = Game.makeCrew(id);
    G.UI.clear();
    const st = G.STORY.levels[id] || {};
    const actIntro = (!retry && L.act > 0 && id === G.ACTS[L.act].from && !G.Save.data.done[id]) ? (G.STORY.acts[L.act] || []) : [];
    Game.buildStage();
    const lines = retry ? [] : actIntro.concat(st.l || []);
    Game.dialog(lines, Game.play);
  };
  Game.buildStage = function () {
    const L = Game.level, st = L.stages ? L.stages[Game.stageIdx] : null, kind = st ? st.kind : L.kind;
    Game.scene = kind === 'sea' ? new G.Sea(Game, L, st) : new G.Land(Game, L, st);
    Game.stageKind = kind;
    const boss = kind === 'boss' || (kind === 'sea' && st && st.mode === 'boss');
    G.Audio.setMusic(boss ? 'boss' : kind === 'sea' ? 'sea' : 'land');
  };
  Game.play = function () {
    Game.state = 'play'; G.UI.clear(); G.Input.clear();
    G.Input.setMode(Game.stageKind === 'sea' ? 'sea' : 'land');
  };
  Game.pause = function () { if (Game.state !== 'play') return; Game.state = 'paused'; G.UI.pause(); };
  Game.resume = function () { Game.play(); };

  Game.onSceneEnd = function (res) {
    const L = Game.level, s = Game.scene;
    if (res === 'lose') { Game.state = 'menu'; G.UI.fail(); return; }
    Game.coinsRun += s.coins || 0;
    if (s.gotKey) Game.keyRun = true;
    if (L.stages && Game.stageIdx < L.stages.length - 1) {
      Game.stageIdx++;
      for (const c of Game.crewRun) { if (c.ko) { c.ko = false; c.hp = Math.round(c.max * 0.4); } else c.hp = Math.min(c.max, c.hp + c.max * 0.3); }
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
    if (first && L.reward) {
      const r = L.reward;
      if (r.tier) { d.ship.tier = Math.max(d.ship.tier, r.tier); info.ship = 'Nuova nave: ' + G.PLAYER_SHIPS[d.ship.tier].name + '!'; }
      for (const k of ['sails', 'cannons', 'hull']) if (r[k]) { d.ship[k] = Math.min(G.UPGRADES[k].max, d.ship[k] + r[k]); info.ship = G.UPGRADES[k].name + ' della nave migliorate!'; }
    }
    d.done[L.id] = true; d.unlocked = Math.max(d.unlocked, Math.min(42, L.id + 1));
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
      G.UI.reward(info, () => G.UI.map(G.levelById(Math.min(42, L.id + 1)).act));
    });
  };

  // avvio quando i font sono pronti (con un limite di attesa)
  function boot() {
    let started = false;
    const go = () => { if (started) return; started = true; Game.init(); };
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); } catch (e) {}
    setTimeout(go, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.G);
