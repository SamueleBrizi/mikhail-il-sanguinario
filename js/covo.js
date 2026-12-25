/* covo.js — Capitolo II: il covo della ciurma tra un livello e l'altro.
   Cantiere di Ivan (nave pezzo per pezzo + aspetto), taverna di Pepe (piatti per il prossimo livello, voci di porto),
   bacheca delle taglie. I dati della nave e i costi sono in shipyard.js. */
(function (G) {
  const U = G.UI, Y = G.Yard;
  const esc = (t) => G.esc(String(t));

  // ---------------- taglia ----------------
  G.bounty = function () {
    const d = G.Save.data, done = Object.keys(d.done || {}).length;
    return 100000 + done * 15000 + (d.ending === 'take' ? 50000 : 0);
  };
  G.bountyHunters = function () { return Math.min(3, Math.floor((G.bounty() - 100000) / 40000)); };

  // ---------------- covo ----------------
  U.covo = function (act) {
    const d = G.Save.data, yard = !!d.done[4], tav = !!d.done[5];
    const tile = (k, title, sub, open, why) => '<button class="covo-tile" data-k="' + k + '" ' + (open ? '' : 'disabled') + '><b>' + title + '</b><span>' + (open ? sub : why) + '</span></button>';
    const el = U.show('<div class="panel" style="max-width:640px"><div class="map-head"><h2 style="margin:0">Il Covo</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span>' + U.matsHtml() + '</div></div>' +
      '<p class="sub">' + (yard ? 'Il vecchio cantiere di Hamsun, nella baia nascosta. Qui la ciurma ripara la nave e prepara la prossima mossa.' : 'Non avete ancora un covo. Ivan conosce un posto: il cantiere abbandonato (livello 4).') + '</p>' +
      '<div class="covo-grid">' +
      tile('yard', 'Cantiere di Ivan', 'Costruisci, arma e personalizza la nave', yard, 'Si apre dopo il livello 4') +
      tile('tavern', 'Taverna di Pepe', 'Piatti per il prossimo livello e voci di porto', tav, 'Si apre dopo il livello 5') +
      tile('bounty', 'Bacheca delle taglie', 'Quanto vale la tua testa', true, '') +
      tile('crew', 'Allenamento', 'Ivan allena la ciurma', true, '') +
      '</div><div class="row end" style="margin-top:12px"><button class="btn" data-k="back">Torna alla carta</button></div></div>');
    U.on(el, '[data-k=yard]', () => U.yard(act, 'str'));
    U.on(el, '[data-k=tavern]', () => U.tavern(act));
    U.on(el, '[data-k=bounty]', () => U.bounty(act));
    U.on(el, '[data-k=crew]', () => U.crew(act));
    U.on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- cantiere ----------------
  const IVAN = [
    'Dammi legname e ferro, figliolo, e ti costruisco una nave che fa paura al mare.',
    'Una nave è come una spada: deve essere bilanciata. Troppi cannoni e non vira più.',
    'Le carronate di notte, le colubrine di giorno. Così diceva il vecchio Hamsun.',
    'La polena non è solo per bellezza. I marinai credono che porti fortuna. E i marinai felici combattono meglio.',
    'Il nome di una nave è sacro, Mika. Sceglilo bene.'
  ];
  let ivanI = 0;

  function row(label, desc, btn) { return '<div class="upg"><span class="lbl">' + label + '</span><span class="ds">' + desc + '</span>' + btn + '</div>'; }
  // bottone per un pezzo a livelli (scafo, alberi, vele, marinai)
  function levelBtn(key, list, cur) {
    const nx = list[cur + 1];
    if (!nx) return '<button class="btn small" disabled>Al massimo</button>';
    if (!Y.hasBp(nx.bp)) return '<button class="btn small" disabled>Serve il progetto: ' + esc(Y.BLUEPRINTS[nx.bp]) + '</button>';
    const c = Y.disc(nx.cost);
    return '<button class="btn small" data-lv="' + key + '" ' + (Y.canPay(c) ? '' : 'disabled') + '>' + esc(nx.name) + ' · ' + esc(Y.costText(c)) + '</button>';
  }
  // scelte: già comprato → seleziona; altrimenti compra (se c'è il progetto)
  function choiceBtns(kind, cat, owned, sel) {
    return '<div class="chips">' + Object.keys(cat).map((k) => {
      const it = cat[k], has = owned.includes(k);
      if (has) return '<button class="chip ' + (k === sel ? 'on' : '') + '" data-sel="' + kind + ':' + k + '">' + esc(it.name) + '</button>';
      if (!Y.hasBp(it.bp)) return '<button class="chip" disabled title="Serve un progetto">' + esc(it.name) + ' · progetto mancante</button>';
      const c = Y.disc(it.cost);
      return '<button class="chip buy" data-buy="' + kind + ':' + k + '" ' + (Y.canPay(c) ? '' : 'disabled') + '>' + esc(it.name) + ' · ' + esc(Y.costText(c)) + '</button>';
    }).join('') + '</div>';
  }
  function swatches(key, list, cur) { return '<div class="chips">' + list.map((c) => '<button class="sw ' + (c === cur ? 'on' : '') + '" data-col="' + key + ':' + c + '" style="background:' + c + '" aria-label="colore"></button>').join('') + '</div>'; }

  U.yard = function (act, tab) {
    const d = G.Save.data, s = d.ship2 = Y.fix(d.ship2), st = Y.stats(s), M = Y.MASTS[s.masts];
    const tabs = [['str', 'Struttura'], ['arm', 'Armi'], ['look', 'Aspetto']].map(([k, n]) => '<button class="act ' + (k === tab ? 'on' : '') + '" data-tab="' + k + '">' + n + '</button>').join('');
    let body = '';
    if (tab === 'str') {
      body += row('Scafo', '<b>' + esc(Y.HULLS[s.hull].name) + '</b> — ' + esc(Y.HULLS[s.hull].desc), levelBtn('hull', Y.HULLS, s.hull));
      body += row('Alberi', '<b>' + esc(M.name) + '</b> (' + s.masts + (s.masts > 1 ? ' alberi' : ' albero') + '): più grande, più resistente, più cannoni', levelBtn('masts', Y.MASTS, s.masts));
      body += row('Vele', '<b>' + esc(Y.SAILS[s.sails].name) + '</b>: velocità e manovra', levelBtn('sails', Y.SAILS, s.sails));
      body += row('Marinai', '<b>' + esc(Y.SAILORS[s.sailors].name) + '</b>: riparano la nave durante la battaglia e ricaricano più in fretta', levelBtn('sailors', Y.SAILORS, s.sailors));
    } else if (tab === 'arm') {
      const cap = M.guns, gc = Y.disc(Y.gunCost(s.guns));
      body += row('Cannoni', '<b>' + s.guns + ' per fiancata</b> (massimo ' + cap + ' con ' + esc(M.name.toLowerCase()) + ')',
        s.guns >= cap ? '<button class="btn small" disabled>' + (s.masts < 3 ? 'Servono più alberi' : 'Al massimo') + '</button>' : '<button class="btn small" data-guns="1" ' + (Y.canPay(gc) ? '' : 'disabled') + '>+1 cannone · ' + esc(Y.costText(gc)) + '</button>');
      body += '<h3>Tipo di cannoni</h3><p class="sub">' + esc(Y.GUNTYPES[s.gun].desc) + '</p>' + choiceBtns('gun', Y.GUNTYPES, s.guntypes, s.gun);
      body += '<h3>Munizioni</h3><p class="sub">In battaglia le cambi con ' + (G.Input.touch ? 'il tasto COLPI' : 'Q') + '. Quelle comprate le porti tutte.</p>' + choiceBtns('ammo', Y.AMMO, s.ammo, null);
      body += '<h3>Prua</h3><p class="sub">' + esc(Y.BOWS[s.bow].desc) + '</p>' + choiceBtns('bow', Y.BOWS, s.bows, s.bow);
      body += '<h3>Poppa</h3><p class="sub">' + esc(Y.STERNS[s.stern].desc) + '</p>' + choiceBtns('stern', Y.STERNS, s.sterns, s.stern);
    } else {
      body += '<h3>Nome della nave</h3><div class="row"><input id="shipname" maxlength="22" value="' + esc(s.name) + '" class="txtin"><button class="btn small" data-k="name">Battezza</button></div>';
      body += '<h3>Scafo</h3>' + swatches('hull', Y.HULL_COLORS, s.col.hull);
      body += '<h3>Vele</h3>' + swatches('sail', Y.SAIL_COLORS, s.col.sail);
      body += '<h3>Disegno sulle vele</h3>' + swatches('sail2', Y.SAIL_COLORS, s.col.sail2);
      body += '<div class="chips">' + Object.keys(Y.PATTERNS).map((k) => '<button class="chip ' + (k === s.pattern ? 'on' : '') + '" data-pat="' + k + '">' + esc(Y.PATTERNS[k]) + '</button>').join('') + '</div>';
      body += '<h3>Fregi</h3>' + swatches('trim', Y.TRIM_COLORS, s.col.trim);
      body += '<h3>Bandiera</h3><div class="chips">' + Object.keys(Y.EMBLEMS).map((k) => '<button class="chip ' + (k === s.emblem ? 'on' : '') + '" data-emb="' + k + '">' + esc(Y.EMBLEMS[k]) + '</button>').join('') + '</div>';
    }
    const bps = (d.bps || []).length;
    const el = U.show('<div class="panel yard" style="max-width:720px"><div class="map-head"><h2 style="margin:0">Cantiere di Ivan</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span>' + U.matsHtml() + '</div></div>' +
      '<div class="ivan-say"><canvas width="48" height="48" id="ivf"></canvas><i>«' + esc(IVAN[ivanI % IVAN.length]) + '»</i></div>' +
      '<div class="shipview"><canvas width="300" height="150" id="shipcv"></canvas><div><div class="act-name" style="margin:0">' + esc(s.name) + '</div><div class="sub">' + esc(M.name) + ' · ' + esc(Y.HULLS[s.hull].name) + ' · progetti trovati: ' + bps + '/' + Object.keys(Y.BLUEPRINTS).length + '</div>' +
      '<p class="stats">Struttura <b>' + st.hp + '</b> · Velocità <b>' + Math.round(st.spd) + '</b> · Cannoni <b>' + st.guns + '×2</b> · Danno <b>' + Math.round(st.dmg) + '</b>' + (st.armor ? ' · Corazza <b>' + Math.round(st.armor * 100) + '%</b>' : '') + (st.repair ? ' · Riparazioni <b>' + st.repair + '/s</b>' : '') + '</p>' +
      '<p class="sub">Ivan è maestro d\'ascia: ogni lavoro costa il 10% di dobloni in meno.</p></div></div>' +
      '<div class="acts">' + tabs + '</div>' + body +
      '<div class="row end" style="margin-top:12px"><button class="btn alt" data-k="covo">Il Covo</button><button class="btn" data-k="back">Torna alla carta</button></div></div>');
    U.face(el.querySelector('#ivf'), 'ivanCap');
    // anteprima animata della nave
    const cv = el.querySelector('#shipcv'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const t0 = performance.now();
    const draw = () => {
      if (!cv.isConnected) return;
      const t = (performance.now() - t0) / 1000;
      x.setTransform(1, 0, 0, 1, 0, 0); G.drawSea(x, G.SEATHEMES.day, t * 20, 0, t);
      const sc = 76 / Math.max(76, st.len) * 2.2;
      x.setTransform(sc, 0, 0, sc, 0, 0); G.drawShip(x, 150 / sc, 75 / sc, -0.3 + Math.sin(t) * 0.05, st, { t, sail: 0.8 });
      requestAnimationFrame(draw);
    };
    draw();
    const again = () => { G.Save.save(); U.yard(act, tab); };
    const done = () => { G.Audio.play('key'); ivanI++; again(); };
    el.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => U.yard(act, b.dataset.tab)));
    el.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.lv, list = { hull: Y.HULLS, masts: Y.MASTS, sails: Y.SAILS, sailors: Y.SAILORS }[k], nx = list[s[k] + 1];
      const c = Y.disc(nx.cost); if (!nx || !Y.canPay(c) || !Y.hasBp(nx.bp)) return;
      Y.pay(c); s[k]++; done();
    }));
    U.on(el, '[data-guns]', () => { const c = Y.disc(Y.gunCost(s.guns)); if (s.guns < M.guns && Y.canPay(c)) { Y.pay(c); s.guns++; done(); } });
    const field = { gun: ['guntypes', 'gun', Y.GUNTYPES], ammo: ['ammo', null, Y.AMMO], bow: ['bows', 'bow', Y.BOWS], stern: ['sterns', 'stern', Y.STERNS] };
    el.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const [kind, k] = b.dataset.buy.split(':'), F = field[kind], it = F[2][k], c = Y.disc(it.cost);
      if (!Y.canPay(c) || !Y.hasBp(it.bp)) return;
      Y.pay(c); s[F[0]].push(k); if (F[1]) s[F[1]] = k; done();
    }));
    el.querySelectorAll('[data-sel]').forEach((b) => b.addEventListener('click', () => { const [kind, k] = b.dataset.sel.split(':'), F = field[kind]; if (F[1]) { s[F[1]] = k; G.Audio.play('select'); again(); } }));
    el.querySelectorAll('[data-col]').forEach((b) => b.addEventListener('click', () => { const [k, c] = b.dataset.col.split(':'); s.col[k] = c; again(); }));
    el.querySelectorAll('[data-pat]').forEach((b) => b.addEventListener('click', () => { s.pattern = b.dataset.pat; again(); }));
    el.querySelectorAll('[data-emb]').forEach((b) => b.addEventListener('click', () => { s.emblem = b.dataset.emb; again(); }));
    U.on(el, '[data-k=name]', () => { const v = el.querySelector('#shipname').value.trim().slice(0, 22); if (v) { s.name = v; G.Audio.play('bell'); again(); } });
    U.on(el, '[data-k=covo]', () => U.covo(act));
    U.on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- taverna di Pepe ----------------
  const DISHES = {
    stufato: { name: 'Stufato di Pepe', desc: 'Tutta la ciurma parte con il 25% di vita in più nel prossimo livello.', c: 70 },
    rum: { name: 'Rum delle Correnti', desc: 'La Furia è già piena all\'inizio del prossimo livello (anche in mare).', c: 60 }
  };
  const RUMORS = [
    'Dicono che la Marina abbia un nuovo ammiraglio. Uno che non ha mai perso una battaglia.',
    'Un baleniere grosso come un armadio sfida chiunque a Porto Balena. Nessuno lo ha mai battuto.',
    'Hanno visto una donna dai capelli bianchi con la maschera d\'argento del Requiem. Cerca i Korsak.',
    'Un medico è stato condannato all\'impiccagione per aver curato dei pirati. Dicono che sia il migliore del regno.',
    'La Corona Nera compra polvere da sparo in quantità. Si prepara a una guerra.',
    'I progetti delle navi della Marina finiscono spesso nelle stive dei convogli. Chi li trova, ci guadagna.',
    'Una nave di schiavi è sparita a sud. Dicono che a bordo ci fosse gente della terra di Tobias.'
  ];
  U.tavern = function (act) {
    const d = G.Save.data;
    const rumor = RUMORS[Math.floor(Math.random() * RUMORS.length)];
    let html = '<div class="panel" style="max-width:560px"><div class="map-head"><h2 style="margin:0">Taverna «Il Vento Nero»</h2><div class="purse"><span><i class="coin"></i>' + d.coins + '</span></div></div>' +
      '<div class="ivan-say"><canvas width="48" height="48" id="pf"></canvas><i>«' + esc(rumor) + '»</i></div><h3>Il menu di Pepe</h3>';
    for (const k in DISHES) {
      const D = DISHES[k], on = d.buff === k;
      html += row(D.name, esc(D.desc), '<button class="btn small" data-dish="' + k + '" ' + (on || d.coins < D.c ? 'disabled' : '') + '>' + (on ? 'Ordinato' : D.c + ' dobloni') + '</button>');
    }
    html += '<p class="sub">Un piatto alla volta: vale solo per il prossimo livello che giochi.</p>' +
      '<div class="row end"><button class="btn alt" data-k="again">Altre voci</button><button class="btn alt" data-k="covo">Il Covo</button><button class="btn" data-k="back">Torna alla carta</button></div></div>';
    const el = U.show(html);
    U.face(el.querySelector('#pf'), 'pepe');
    el.querySelectorAll('[data-dish]').forEach((b) => b.addEventListener('click', () => { const D = DISHES[b.dataset.dish]; if (d.coins >= D.c) { d.coins -= D.c; d.buff = b.dataset.dish; G.Save.save(); G.Audio.play('heal'); U.tavern(act); } }));
    U.on(el, '[data-k=again]', () => U.tavern(act));
    U.on(el, '[data-k=covo]', () => U.covo(act));
    U.on(el, '[data-k=back]', () => U.map(act));
  };

  // ---------------- bacheca delle taglie ----------------
  U.bounty = function (act) {
    const d = G.Save.data, b = G.bounty(), n = G.bountyHunters();
    const hunters = [['Grimm il Segugio', d.done[7] ? 'Sconfitto' : 'A caccia'], ['La Marina Reale', 'A caccia'], ['La Corona Nera', d.done[8] ? 'Ha mostrato il suo volto' : 'Sconosciuta']];
    const el = U.show('<div class="panel" style="max-width:520px;text-align:center"><h2>Ricercato</h2>' +
      '<div class="wanted"><canvas width="96" height="96" id="wf"></canvas><div class="wn">MIKHAIL «IL SANGUINARIO» KORSAK</div><div class="wb">' + b.toLocaleString('it-IT') + ' dobloni</div><div class="sub">vivo o morto</div></div>' +
      '<p>Ogni impresa fa salire la taglia. ' + (n ? 'Ormai in ogni livello a piedi ti aspettano <b>' + n + '</b> cacciatori di taglie in più.' : 'Per ora i cacciatori ti cercano solo nelle loro missioni.') + '</p>' +
      '<div class="keys" style="text-align:left;margin:0 auto;max-width:340px">' + hunters.map(([a, s]) => '<b>' + esc(a) + '</b><span>' + esc(s) + '</span>').join('') + '</div>' +
      '<div class="row center" style="margin-top:12px"><button class="btn alt" data-k="covo">Il Covo</button><button class="btn" data-k="back">Torna alla carta</button></div></div>');
    U.face(el.querySelector('#wf'), 'mikhail');
    U.on(el, '[data-k=covo]', () => U.covo(act));
    U.on(el, '[data-k=back]', () => U.map(act));
  };
})(window.G);
