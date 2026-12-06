/* ui.js — schermate DOM: titolo, carta nautica (scelta livelli), ciurma, cantiere, dialoghi, ricompense, pausa, finali */
(function (G) {
  const U = G.UI = {};
  let root, game, dlg;

  U.init = function (g) {
    game = g; root = document.getElementById('screens');
    dlg = {
      el: document.getElementById('dlg'), face: document.querySelector('.dlg-face'), name: document.querySelector('.dlg-name'),
      text: document.querySelector('.dlg-text'), skip: document.querySelector('.dlg-skip'), lines: [], i: 0, typing: false, full: '', shown: 0, done: null
    };
    dlg.el.addEventListener('pointerdown', (e) => { if (e.target === dlg.skip) return; e.preventDefault(); G.Audio.init(); U.dlgAdvance(); });
    dlg.skip.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); U.dlgSkip(); });
  };
  function clear() { root.innerHTML = ''; }
  function show(html, cls) {
    clear(); const d = document.createElement('div'); d.className = 'scr ' + (cls || 'dim'); d.innerHTML = html; root.appendChild(d);
    d.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => G.Audio.play('select')));
    return d;
  }
  U.clear = clear;
  function on(el, sel, fn) { const b = el.querySelector(sel); if (b) b.addEventListener('click', fn); return b; }
  function face(cv, key) { G.drawPortrait(cv, key); }

  // ---------------- titolo ----------------
  U.title = function () {
    G.Input.setMode('none'); game.state = 'menu'; game.scene = game.harbor; G.Audio.setMusic('title');
    const d = G.Save.data, can = G.Save.has() && d.seenPrologue;
    const el = show(
      '<div class="title-wrap">' +
      '<div class="logo"><span class="l1">Mikhail</span><span class="l2">il Sanguinario</span><span class="l3">Il Forziere del Leviatano</span></div>' +
      '<div class="title-btns">' + (can ? '<button class="btn" data-k="cont">Continua</button>' : '') +
      '<button class="btn ' + (can ? 'alt' : '') + '" data-k="new">Nuova partita</button><button class="btn ghost" style="color:#f4e4c1;border-color:#f4e4c1" data-k="help">Comandi</button></div></div>', '');
    on(el, '[data-k=cont]', () => U.map());
    on(el, '[data-k=new]', () => {
      if (can) {
        const c = show('<div class="panel" style="max-width:420px"><h2>Nuova partita?</h2><p>I progressi salvati andranno persi.</p><div class="row end"><button class="btn alt" data-k="no">Annulla</button><button class="btn" data-k="yes">Ricomincia</button></div></div>');
        on(c, '[data-k=no]', U.title); on(c, '[data-k=yes]', () => game.newGame());
      } else game.newGame();
    });
    on(el, '[data-k=help]', () => U.help(U.title));
  };

  U.help = function (back) {
    const el = show('<div class="panel" style="max-width:560px"><h2>Comandi</h2>' +
      '<h3>A piedi</h3><div class="keys"><b>← → / A D</b><span>Muoversi</span><b>Spazio / K</b><span>Salto (tieni premuto per saltare più in alto)</span><b>J / X</b><span>Attacco (premi 3 volte per la combo, in aria: colpo rotante)</span><b>L / C</b><span>Furia: mossa speciale del personaggio</span><b>Shift / V</b><span>Scatto (invulnerabile)</span><b>Q / Tab</b><span>Cambia pirata</span><b>↓ + Salto</b><span>Scendi dalle piattaforme</span><b>Esc / P</b><span>Pausa</span></div>' +
      '<h3>In mare</h3><div class="keys"><b>← →</b><span>Virare</span><b>↑ / ↓</b><span>Vele piene / ridotte</span><b>J</b><span>Fuoco: i cannoni sparano dai fianchi</span><b>L</b><span>Bordata circolare (costa Furia)</span><b>Shift</b><span>Vento in poppa</span></div>' +
      '<h3>Consigli</h3><p>Colpendo una palla nemica con la spada la rimandi indietro. Gli scudieri parano i colpi frontali: colpiscili alle spalle o con la mossa finale della combo. I boss dopo una carica contro il muro restano storditi: è il momento di colpire!</p>' +
      '<p class="sub">Sul telefono: levetta a sinistra, pulsanti a destra. Gioca in orizzontale per vedere di più.</p>' +
      '<div class="row end"><button class="btn" data-k="ok">Ho capito</button></div></div>');
    on(el, '[data-k=ok]', back);
  };

  // ---------------- carta nautica ----------------
  U.map = function (actSel) {
    G.Input.setMode('none'); game.state = 'menu'; game.scene = game.harbor; G.Audio.setMusic('calm');
    const d = G.Save.data;
    const curAct = actSel != null ? actSel : G.levelById(Math.min(42, d.unlocked)).act;
    const acts = G.ACTS.map((a, i) => {
      const open = d.unlocked >= a.from;
      return '<button class="act ' + (i === curAct ? 'on' : '') + '" data-act="' + i + '" ' + (open ? '' : 'disabled') + '>Atto ' + a.n + '</button>';
    }).join('');
    const A = G.ACTS[curAct];
    let lv = '';
    for (let id = A.from; id <= A.to; id++) {
      const L = G.levelById(id), tag = G.levelTag(L), done = d.done[id], locked = id > d.unlocked, next = id === d.unlocked && !done;
      lv += '<button class="lv ' + (done ? 'done ' : '') + (locked ? 'locked ' : '') + (next ? 'next' : '') + '" data-id="' + id + '" ' + (locked ? 'disabled' : '') + '>' +
        '<span class="n">' + (done ? '✓' : id) + '</span><span class="t">' + G.esc(L.name.replace(/^BOSS( FINALE)?: /, '')) + '<span class="k ' + tag.c + '">' + tag.t + '</span></span></button>';
    }
    const el = show('<div class="panel">' +
      '<div class="map-head"><h2 style="margin:0">Carta nautica</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span><span><i class="keyico"></i>' + d.keys + '/5</span></div></div>' +
      '<div class="acts">' + acts + '</div><div class="act-name">' + G.esc(A.name) + '</div>' +
      '<div class="levels">' + lv + '</div>' +
      '<div class="map-foot"><button class="btn alt" data-k="crew">Ciurma</button><button class="btn alt" data-k="shop">Cantiere navale</button><span class="spacer"></span><button class="btn ghost" data-k="menu">Menu</button></div></div>');
    el.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => U.map(+b.dataset.act)));
    el.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => U.levelCard(+b.dataset.id)));
    on(el, '[data-k=crew]', () => U.crew(curAct));
    on(el, '[data-k=shop]', () => U.shop(curAct));
    on(el, '[data-k=menu]', () => U.menu(curAct));
    const nx = el.querySelector('.lv.next'); if (nx) setTimeout(() => { try { nx.focus({ preventScroll: true }); } catch (e) {} }, 50);
  };

  U.levelCard = function (id) {
    const L = G.levelById(id), tag = G.levelTag(L), d = G.Save.data;
    const crew = G.crewFor(id);
    const bits = [];
    if (L.recruit) bits.push('Nuovo membro della ciurma in arrivo');
    if (L.key) bits.push('Qui si trova una Chiave di Corallo');
    if (L.reward) bits.push(L.reward.tier ? 'Ricompensa: una nave nuova' : 'Ricompensa: miglioria per la nave');
    if (L.exclude && L.exclude.length) bits.push('Kolya non è con voi');
    const intro = (G.STORY.levels[id] && G.STORY.levels[id].l) || [];
    const first = intro.find((l) => Array.isArray(l));
    const el = show('<div class="panel lvcard" style="max-width:560px">' +
      '<div><span class="tag ' + tag.c + '">' + tag.t + '</span><span class="sub">Livello ' + id + ' di 42 · Atto ' + G.ACTS[L.act].n + (d.done[id] ? ' · completato' : '') + '</span></div>' +
      '<h2 style="margin-top:8px">' + G.esc(L.name) + '</h2>' +
      (first ? '<p><i>«' + G.esc(first[1]) + '»</i></p>' : '') +
      (bits.length ? '<p class="sub">' + bits.map(G.esc).join(' · ') + '</p>' : '') +
      '<h3>A bordo</h3><div class="row" id="crewrow"></div>' +
      '<div class="row end" style="margin-top:14px"><button class="btn alt" data-k="back">Indietro</button><button class="btn" data-k="go">Salpa!</button></div></div>');
    const row = el.querySelector('#crewrow');
    crew.forEach((k) => { const c = document.createElement('canvas'); c.width = c.height = 52; c.style.cssText = 'width:52px;height:52px;image-rendering:pixelated;border:2px solid #4a2c18;border-radius:4px'; face(c, k); row.appendChild(c); });
    on(el, '[data-k=back]', () => U.map(L.act));
    on(el, '[data-k=go]', () => game.startLevel(id));
  };

  U.menu = function (act) {
    const d = G.Save.data;
    const el = show('<div class="panel" style="max-width:440px"><h2>Menu</h2>' +
      '<div class="row" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:8px">' +
      '<button class="btn alt" data-k="music">Musica: ' + (d.music ? 'sì' : 'no') + '</button>' +
      '<button class="btn alt" data-k="sfx">Effetti sonori: ' + (d.sfx ? 'sì' : 'no') + '</button>' +
      '<button class="btn alt" data-k="help">Comandi</button>' +
      '<button class="btn alt" data-k="title">Schermata iniziale</button>' +
      '<button class="btn" data-k="back">Torna alla carta</button></div></div>');
    on(el, '[data-k=music]', () => { d.music = !d.music; G.Audio.setMusicOn(d.music); G.Save.save(); U.menu(act); });
    on(el, '[data-k=sfx]', () => { d.sfx = !d.sfx; G.Audio.setSfxOn(d.sfx); G.Save.save(); U.menu(act); });
    on(el, '[data-k=help]', () => U.help(() => U.menu(act)));
    on(el, '[data-k=title]', U.title);
    on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- ciurma ----------------
  U.crew = function (act) {
    const d = G.Save.data, known = G.crewKnown(d.unlocked);
    let html = '<div class="panel"><div class="map-head"><h2 style="margin:0">La ciurma</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span></div></div><p class="sub">Allena i pirati con i dobloni: più vita e più danno. A fine gioco la ciurma conta sei pirati.</p><div class="cards">';
    for (const k of G.CREW_ORDER) {
      const C = G.CREW[k], has = known.includes(k), lv = d.crewLv[k] || 1, cost = G.trainCost(lv), max = lv >= 6;
      if (!has) { html += '<div class="card locked"><div class="top"><canvas width="64" height="64" data-face="none"></canvas><div><div class="nm">???</div><div class="rl">Ancora da incontrare</div></div></div><div class="ds">Un posto vuoto sulla nave aspetta qualcuno.</div></div>'; continue; }
      const hp = Math.round(C.hp * (1 + 0.15 * (lv - 1)));
      html += '<div class="card"><div class="top"><canvas width="64" height="64" data-face="' + k + '"></canvas><div><div class="nm">' + G.esc(C.name) + '</div><div class="rl">' + G.esc(C.title) + ' · ' + G.esc(C.role) + '</div></div></div>' +
        '<div class="ds">' + G.esc(C.desc) + '</div>' +
        '<div class="stat"><span>Livello</span><b>' + lv + (max ? ' (max)' : '') + '</b></div>' +
        '<div class="stat"><span>Vita</span><b>' + hp + '</b></div>' +
        '<div class="stat"><span>Furia: ' + G.esc(C.special.name) + '</span><b>' + C.special.cost + '</b></div>' +
        '<div class="ds sub">' + G.esc(C.special.desc) + '</div>' +
        '<button class="btn small" data-train="' + k + '" ' + (max || d.coins < cost ? 'disabled' : '') + '>' + (max ? 'Al massimo' : 'Allena · ' + cost + ' dobloni') + '</button></div>';
    }
    html += '</div><div class="row end" style="margin-top:12px"><button class="btn" data-k="back">Torna alla carta</button></div></div>';
    const el = show(html);
    el.querySelectorAll('canvas[data-face]').forEach((c) => { if (c.dataset.face !== 'none') face(c, c.dataset.face); else { const x = c.getContext('2d'); x.fillStyle = '#2a1a10'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#5a3a22'; x.font = '700 36px serif'; x.textAlign = 'center'; x.fillText('?', 32, 46); } });
    el.querySelectorAll('[data-train]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.train, lv = d.crewLv[k] || 1, cost = G.trainCost(lv);
      if (d.coins >= cost && lv < 6) { d.coins -= cost; d.crewLv[k] = lv + 1; G.Save.save(); G.Audio.play('heal'); U.crew(act); }
    }));
    on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- cantiere ----------------
  U.shop = function (act) {
    const d = G.Save.data, ship = d.ship, P = G.playerShip(ship), open = d.unlocked > 11;
    let html = '<div class="panel"><div class="map-head"><h2 style="margin:0">Cantiere navale</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span></div></div>' +
      '<div class="shipview"><canvas width="240" height="120" id="shipcv"></canvas><div><div class="act-name" style="margin:0">' + G.esc(P.name) + '</div><div class="sub">' + G.esc(P.kind) + ' · livello nave ' + ship.tier + '/3</div>' +
      '<p>Struttura <b>' + P.hp + '</b> · Velocità <b>' + Math.round(P.spd) + '</b> · Cannoni per lato <b>' + P.guns + '</b></p></div></div>';
    if (!open) html += '<p style="margin-top:12px"><b>Serve un carpentiere.</b> Nell\'Atto II incontrerete Tobias "Bombarda": da quel momento potrete migliorare la nave qui.</p>';
    else for (const k of ['sails', 'cannons', 'hull']) {
      const U2 = G.UPGRADES[k], lv = ship[k], cost = G.upgradeCost(lv), max = lv >= U2.max;
      let pips = ''; for (let i = 0; i < U2.max; i++) pips += '<span class="pip ' + (i < lv ? 'on' : '') + '"></span>';
      html += '<div class="upg"><span class="lbl">' + U2.name + '</span><span class="pips">' + pips + '</span><span class="ds">' + U2.desc + '</span><button class="btn small" data-up="' + k + '" ' + (max || d.coins < cost ? 'disabled' : '') + '>' + (max ? 'Al massimo' : cost + ' dobloni') + '</button></div>';
    }
    html += '<p class="sub" style="margin-top:8px">Le navi nuove arrivano con la storia: la Vedova Rossa (Atto II) e la Leviatana (Atto V).</p><div class="row end"><button class="btn" data-k="back">Torna alla carta</button></div></div>';
    const el = show(html);
    const cv = el.querySelector('#shipcv'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const t0 = performance.now();
    const drawShipPreview = () => {
      if (!cv.isConnected) return;
      const t = (performance.now() - t0) / 1000;
      x.setTransform(1, 0, 0, 1, 0, 0); G.drawSea(x, G.SEATHEMES.day, t * 20, 0, t);
      x.setTransform(2, 0, 0, 2, 0, 0); G.drawShip(x, 60, 30, -0.25 + Math.sin(t) * 0.05, P, { t, sail: 0.8 });
      requestAnimationFrame(drawShipPreview);
    };
    drawShipPreview();
    el.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.up, lv = ship[k], cost = G.upgradeCost(lv);
      if (d.coins >= cost && lv < G.UPGRADES[k].max) { d.coins -= cost; ship[k]++; G.Save.save(); G.Audio.play('key'); U.shop(act); }
    }));
    on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- ricompense / sconfitta / pausa ----------------
  U.reward = function (info, next) {
    G.Input.setMode('none');
    let html = '<div class="panel reward" style="max-width:520px"><div class="big">Vittoria!</div><p class="sub">' + G.esc(info.name) + '</p>';
    html += '<div class="line"><i class="coin"></i>' + info.coins + ' dobloni raccolti' + (info.bonus ? ' + ' + info.bonus + ' di bottino' : '') + '</div>';
    if (info.key) html += '<div class="line"><i class="keyico"></i>Chiave di Corallo ' + G.Save.data.keys + '/5</div>';
    if (info.recruit) html += '<div class="newcrew"><canvas width="80" height="80" id="rc"></canvas><div><div class="nm" style="font-family:Pirata One,serif;font-size:24px;color:#7a0e16">' + G.esc(G.CREW[info.recruit].name + ' ' + G.CREW[info.recruit].title) + '</div><div class="sub">' + G.esc(G.CREW[info.recruit].role) + ' · si unisce alla ciurma</div><div style="font-size:14px">' + G.esc(G.CREW[info.recruit].desc) + '</div></div></div>';
    if (info.ship) html += '<div class="line">' + G.esc(info.ship) + '</div>';
    html += '<div class="row center" style="margin-top:12px"><button class="btn" data-k="ok">Continua</button></div></div>';
    const el = show(html);
    if (info.recruit) face(el.querySelector('#rc'), info.recruit);
    on(el, '[data-k=ok]', next);
  };
  U.fail = function () {
    G.Input.setMode('none');
    const el = show('<div class="panel" style="max-width:440px;text-align:center"><h2>Sconfitta…</h2><p>La ciurma è a terra. Ma i Korsak non si arrendono mai.</p><p class="sub">Consiglio: allena la ciurma o migliora la nave con i dobloni, poi riprova.</p><div class="row center"><button class="btn alt" data-k="map">Carta nautica</button><button class="btn" data-k="retry">Riprova</button></div></div>');
    on(el, '[data-k=retry]', () => game.startLevel(game.level.id, true));
    on(el, '[data-k=map]', () => U.map(game.level.act));
  };
  U.pause = function () {
    G.Input.setMode('none');
    const d = G.Save.data;
    const el = show('<div class="panel" style="max-width:420px"><h2>Pausa</h2><div class="row" style="flex-direction:column;align-items:stretch;gap:8px">' +
      '<button class="btn" data-k="res">Riprendi</button><button class="btn alt" data-k="retry">Ricomincia il livello</button>' +
      '<button class="btn alt" data-k="music">Musica: ' + (d.music ? 'sì' : 'no') + '</button><button class="btn alt" data-k="help">Comandi</button><button class="btn ghost" data-k="map">Abbandona e torna alla carta</button></div></div>');
    on(el, '[data-k=res]', () => game.resume());
    on(el, '[data-k=retry]', () => game.startLevel(game.level.id, true));
    on(el, '[data-k=music]', () => { d.music = !d.music; G.Audio.setMusicOn(d.music); G.Save.save(); U.pause(); });
    on(el, '[data-k=help]', () => U.help(U.pause));
    on(el, '[data-k=map]', () => U.map(game.level.act));
  };
  U.choice = function (title, opts, cb) {
    G.Input.setMode('none');
    const el = show('<div class="panel choice" style="max-width:480px;text-align:center"><h2>' + G.esc(title) + '</h2>' + opts.map((o, i) => '<button class="btn ' + (i ? 'alt' : '') + '" data-i="' + i + '">' + G.esc(o) + '</button>').join('') + '</div>');
    el.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => cb(+b.dataset.i)));
  };
  U.credits = function () {
    const d = G.Save.data;
    const el = show('<div class="panel" style="max-width:520px;text-align:center"><h2>Il Forziere del Leviatano</h2><p>Hai completato la saga di <b>Mikhail il Sanguinario</b>.</p><p>Finale ottenuto: <b>' + (d.ending === 'take' ? 'Il Re delle Maree' : 'La vera ricchezza') + '</b></p><p class="sub">Puoi rigiocare qualsiasi livello dalla carta nautica per raccogliere dobloni e vedere l\'altro finale.</p><div class="row center"><button class="btn" data-k="ok">Torna alla carta</button></div></div>');
    on(el, '[data-k=ok]', () => U.map(5));
  };

  // ---------------- dialoghi ----------------
  U.dialog = function (lines, done) {
    clear(); G.Input.setMode('none');
    dlg.lines = lines || []; dlg.i = -1; dlg.done = done;
    dlg.el.classList.remove('hidden');
    U.dlgNext();
  };
  U.dlgNext = function () {
    dlg.i++;
    while (dlg.i < dlg.lines.length && !Array.isArray(dlg.lines[dlg.i])) { const l = dlg.lines[dlg.i]; if (l.scene) game.setCine(l.scene); dlg.i++; }
    if (dlg.i >= dlg.lines.length) { dlg.el.classList.add('hidden'); const f = dlg.done; dlg.done = null; if (f) f(); return; }
    const [who, txt] = dlg.lines[dlg.i], sp = G.SPEAKERS[who] || { name: who };
    dlg.name.textContent = sp.name; G.drawPortrait(dlg.face, sp.look || 'narr');
    dlg.full = txt; dlg.shown = 0; dlg.typing = true; dlg.text.textContent = '';
    dlg.text.style.fontStyle = who === 'narr' ? 'italic' : 'normal';
  };
  U.dlgTick = function (dt) {
    if (!dlg.typing) return;
    dlg.shown += dt * 55;
    const n = Math.min(dlg.full.length, Math.floor(dlg.shown));
    dlg.text.textContent = dlg.full.slice(0, n);
    if (n >= dlg.full.length) dlg.typing = false;
    else if (n % 3 === 0 && G.Audio.ctx && Math.random() < 0.5) G.Audio.tone(300 + Math.random() * 80, 0.02, 'square', 0.015);
  };
  U.dlgAdvance = function () {
    if (dlg.el.classList.contains('hidden')) return;
    if (dlg.typing) { dlg.typing = false; dlg.text.textContent = dlg.full; return; }
    U.dlgNext();
  };
  U.dlgSkip = function () {
    // applica comunque l'ultima scena dei filmati
    for (let i = dlg.i + 1; i < dlg.lines.length; i++) { const l = dlg.lines[i]; if (!Array.isArray(l) && l.scene) game.setCine(l.scene); }
    dlg.i = dlg.lines.length; dlg.typing = false; U.dlgNext();
  };
  U.dlgOpen = () => !dlg.el.classList.contains('hidden');
})(window.G);
