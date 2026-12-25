/* levels2.js — Capitolo II "Sangue Korsak": atti, livelli, obiettivi e chi è a bordo livello per livello.
   Campi in più rispetto al primo capitolo: dl (difficoltà), seed (mappa), mats (materiali in premio),
   bp (progetto del cantiere in premio), unlock (parte del covo che si apre). */
(function (G) {
  const ACTS = [
    { n: 'I', name: 'Il prezzo del tesoro', from: 1, to: 8 },
    { n: 'II', name: 'La figlia di Morgrave', from: 9, to: 16 },
    { n: 'III', name: 'La Corona Nera', from: 17, to: 24 },
    { n: 'IV', name: 'Sangue Korsak', from: 25, to: 32 },
    { n: 'V', name: 'L\'ultima flotta', from: 33, to: 40 }
  ];
  const AVAIL = 24; // livelli già costruiti: gli atti successivi arrivano nei prossimi aggiornamenti

  const LV = [
    // ---------------- ATTO I: Il prezzo del tesoro ----------------
    { id: 1, name: 'Ritorno a casa', kind: 'land', theme: 'port_night', faction: 'marina', enemies: { spadaccino: 3, fuciliere: 2, ufficiale: 1 }, len: 150, gaps: 0.06, density: 0.6, arenas: 1, mats: { legno: 2 } },
    { id: 2, name: 'Il blocco della Marina', kind: 'sea', sea: 'night', faction: 'marina', mode: 'sink', waves: [['cutter', 'cutter'], ['brig', 'cutter'], ['frigate']], islands: 5, rocks: 6, mats: { legno: 3, tela: 2 } },
    { id: 3, name: 'L\'isola dei pescatori', kind: 'land', theme: 'island', faction: 'cacciatori', enemies: { spadaccino: 3, moschettiere: 2, cacciatore: 1, bombarolo: 1 }, len: 170, gaps: 0.1, density: 0.65, arenas: 1, mats: { tela: 2, polvere: 1 } },
    { id: 4, name: 'Il cantiere abbandonato', kind: 'land', theme: 'port_day', faction: 'contrabbandieri', enemies: { spadaccino: 3, bruto: 1, bombarolo: 1, moschettiere: 1 }, len: 170, gaps: 0.08, density: 0.65, arenas: 2, mats: { legno: 6, ferro: 3 }, bp: 'rovere', unlock: 'cantiere' },
    { id: 5, name: 'La taverna di Pepe', kind: 'land', theme: 'desert_night', faction: 'cacciatori', enemies: { spadaccino: 2, cacciatore: 2, moschettiere: 2, bruto: 1 }, len: 160, gaps: 0.06, density: 0.65, arenas: 1, mats: { tela: 3, polvere: 2 }, unlock: 'taverna' },
    { id: 6, name: 'Legname reale', kind: 'sea', sea: 'day', faction: 'marina', mode: 'sink', waves: [['brig', 'cutter'], ['frigate', 'cutter', 'cutter'], ['vascello']], islands: 4, mats: { legno: 10, ferro: 4, tela: 4 }, bp: 'carronata' },
    { id: 7, name: 'BOSS: Grimm il Segugio', kind: 'boss', theme: 'beach_night', boss: ['grimm'], mats: { ferro: 5, polvere: 4 }, bp: 'catena' },
    { id: 8, name: 'Il faro della Corona', kind: 'land', theme: 'fort', faction: 'corona', enemies: { spadaccino: 3, moschettiere: 1, granatiere: 1, bruto: 1 }, len: 190, gaps: 0.1, density: 0.7, arenas: 2, mats: { ferro: 4, polvere: 3 }, bp: 'poppa' },
    // ---------------- ATTO II: La figlia di Morgrave ----------------
    { id: 9, name: 'L\'isola della nebbia', kind: 'land', theme: 'graveyard', faction: 'requiem', enemies: { spadaccino: 3, moschettiere: 2, bruto: 1 }, len: 170, gaps: 0.1, density: 0.65, arenas: 1, mats: { tela: 3, polvere: 2 } },
    { id: 10, name: 'Il dottore', kind: 'land', theme: 'port_day', faction: 'marina', enemies: { spadaccino: 2, fuciliere: 2, ufficiale: 1, granatiere: 1 }, len: 180, gaps: 0.08, density: 0.65, arenas: 1, recruit: 'fenn', mats: { legno: 3, tela: 2 } },
    { id: 11, name: 'Il Lamento', kind: 'sea', sea: 'fog', faction: 'requiem', mode: 'boss', bossShip: 'lamento', bossFaction: 'requiem', bossName: 'Il Lamento — Saskia Vane', islands: 5, rocks: 8, mats: { ferro: 6, polvere: 4 }, bp: 'mortaio' },
    { id: 12, name: 'La sfida dei balenieri', kind: 'land', theme: 'ice', faction: 'balenieri', enemies: { spadaccino: 3, bruto: 2, bombarolo: 1 }, len: 170, gaps: 0.1, density: 0.6, arenas: 1, recruit: 'bram', mats: { legno: 4, ferro: 3 } },
    { id: 13, name: 'Il mercato degli schiavi', kind: 'land', theme: 'desert', faction: 'negrieri', enemies: { spadaccino: 3, moschettiere: 2, bruto: 1, scudiero: 1 }, len: 190, gaps: 0.06, density: 0.7, arenas: 2, mats: { ferro: 4, tela: 3 } },
    { id: 14, name: 'Il forte della Marina', kind: 'land', theme: 'fort', faction: 'marina', enemies: { fuciliere: 3, ufficiale: 1, spadaccino: 2, granatiere: 1, scudiero: 1 }, len: 200, gaps: 0.08, density: 0.72, arenas: 2, mats: { ferro: 6, polvere: 3 }, bp: 'ferro' },
    { id: 15, name: 'La fregata', kind: 'sea', sea: 'day', faction: 'marina', mode: 'sink', waves: [['frigate', 'cutter'], ['frigate', 'brig'], ['vascello', 'cutter', 'cutter']], islands: 4, mats: { legno: 8, ferro: 5, tela: 4 }, bp: 'mitraglia' },
    { id: 16, name: 'BOSS: La tomba di Morgrave', kind: 'boss', theme: 'abyss_isle', boss: ['saskia'], recruit: 'saskia', mats: { ferro: 5, polvere: 5 }, bp: 'rostro' },
    // ---------------- ATTO III: La Corona Nera ----------------
    { id: 17, name: 'Il covo dei contrabbandieri', kind: 'land', theme: 'jungle', faction: 'corona', enemies: { spadaccino: 3, moschettiere: 2, granatiere: 1, bruto: 1 }, len: 200, gaps: 0.1, density: 0.72, arenas: 2, mats: { legno: 6, polvere: 4 } },
    { id: 18, name: 'Le vele nere', kind: 'sea', sea: 'dusk', faction: 'corona', mode: 'sink', waves: [['brig', 'sloop', 'sloop'], ['frigate', 'brig'], ['frigate', 'frigate', 'brig']], islands: 5, rocks: 8, mats: { legno: 6, tela: 6, ferro: 4 }, bp: 'fuoco' },
    { id: 19, name: 'La polveriera', kind: 'land', theme: 'volcano', faction: 'corona', enemies: { spadaccino: 3, granatiere: 2, bruto: 1, scudiero: 1 }, len: 200, gaps: 0.12, density: 0.72, arenas: 2, mats: { polvere: 10, ferro: 3 }, bp: 'albero3' },
    { id: 20, name: 'L\'isola delle lanterne', kind: 'land', theme: 'jungle_dusk', faction: 'corona', enemies: { spadaccino: 3, moschettiere: 2, cacciatore: 1, bombarolo: 1 }, len: 200, gaps: 0.1, density: 0.7, arenas: 1, mats: { tela: 4, legno: 4 } },
    { id: 21, name: 'Il tradimento', kind: 'land', theme: 'port_day', faction: 'marina', enemies: { fuciliere: 2, ufficiale: 2, spadaccino: 2, granatiere: 1 }, len: 180, gaps: 0.06, density: 0.75, arenas: 1, mats: { legno: 5, ferro: 5 } },
    { id: 22, name: 'Fuga in fiamme', kind: 'sea', sea: 'night', faction: 'marina', mode: 'escape', chaser: 'coronaNera', chaserFaction: 'corona', time: 50, spawn: ['frigate', 'cutter'], max: 2, islands: 6, rocks: 10, mats: { tela: 5, legno: 5 } },
    { id: 23, name: 'Il ponte', kind: 'land', theme: 'port_night', faction: 'corona', enemies: { spadaccino: 3, moschettiere: 2, bruto: 1, granatiere: 1, cacciatore: 1 }, len: 190, gaps: 0.1, density: 0.75, arenas: 1, mats: { ferro: 5, polvere: 4 } },
    { id: 24, name: 'BOSS: Il traditore', kind: 'boss', theme: 'jungle_dusk', boss: ['fenn'], mats: { ferro: 8, polvere: 6, tela: 4 }, bp: 'corazza' },
    // ---------------- ATTI IV–V: in arrivo (segnaposto per la carta) ----------------
    ...[
      'Verso la Rocca', 'La lettera', 'Padre e figlia', 'Il blocco della Rocca', 'Le miniere', 'Le segrete', 'La Rocca crolla', 'BOSS: L\'Ammiraglio',
      'Le Sorelle Scarlatte', 'Il Barone', 'Il ritorno', 'L\'ultimo alleato', 'La grande battaglia', 'L\'ammiraglia', 'La Corona', 'BOSS FINALE: Lev Korsak'
    ].map((name, i) => ({ id: 25 + i, name, kind: 'land', soon: true }))
  ];

  const GOALS = {
    1: { kind: 'reach', marker: 'ship', pre: { target: 'chained', n: 3, label: 'Libera i pescatori legati dalla Marina' }, event: 'homeDock', label: 'Raggiungi la Leviatana al molo', win: 'TUTTI A BORDO!' },
    3: { kind: 'reach', marker: 'camp', event: 'huntersCamp', ambush: true, ambushLabel: 'CACCIATORI DI TAGLIE!', label: 'Raggiungi il villaggio dei pescatori', win: 'VILLAGGIO SALVO!' },
    4: { kind: 'destroy', target: 'tools', n: 3, label: 'Recupera gli attrezzi di Ivan', after: 'yardFound', win: 'IL CANTIERE È VOSTRO!' },
    5: { kind: 'reach', marker: 'tavern', event: 'pepeIvan', ambush: true, waves: 1, ambushLabel: 'DIFENDI LA TAVERNA!', label: 'Raggiungi la taverna di Pepe', win: 'LA TAVERNA È SALVA!' },
    8: { kind: 'reach', marker: 'lighthouse', event: 'lighthouse', ambush: true, ambushLabel: 'LA CORONA NERA!', label: 'Sali al faro', win: 'IL FARO È VOSTRO!' },
    9: { kind: 'captain', captain: 'saskia', event: 'saskiaFog', after: 'saskiaFlees', label: 'Trova chi vi ha teso la trappola nella nebbia', win: 'SASKIA FUGGE!' },
    10: { kind: 'rescue', key: 'fenn', cage: 'gallows', mid: true, event: 'fennFreed', ally: true, pre: { target: 'chained', n: 3, label: 'Libera i malati rinchiusi dalla Marina' }, label: 'Salva il dottore dal patibolo', then: { marker: 'boat', label: 'Porta il dottore alla barca' }, win: 'IL DOTTORE È SALVO!' },
    12: { kind: 'captain', captain: 'bram', event: 'bramMeet', after: 'bramDown', label: 'Raggiungi il campione dei balenieri', win: 'BRAM È BATTUTO!' },
    13: { kind: 'rescue', key: 'schiavoT', cage: 'chains', event: 'slavesFreed', ambush: true, ambushLabel: 'GLI UOMINI DI KRELL!', pre: { target: 'chained', n: 3, label: 'Libera gli schiavi nelle gabbie' }, label: 'Libera l\'uomo della terra di Tobias', win: 'TUTTI LIBERI!' },
    14: { kind: 'reach', marker: 'map', event: 'ortegaOrders', ambush: true, ambushLabel: 'LA GUARNIGIONE!', label: 'Ruba gli ordini dell\'ammiraglio', win: 'ORDINI RUBATI!' },
    17: { kind: 'destroy', target: 'supply', n: 3, label: 'Brucia le scorte della Corona Nera', win: 'IL COVO BRUCIA!' },
    19: { kind: 'destroy', target: 'powder', n: 3, label: 'Fai saltare i depositi di polvere', after: 'powderBoom', win: 'LA POLVERIERA SALTA!' },
    20: { kind: 'chase', runner: 'fenn', escape: true, event: 'fennTrail', label: 'Segui Fenn nella notte senza perderlo', then: { marker: 'boat', label: 'Fenn è salito su una barca: raggiungi il molo' }, win: 'L\'HAI VISTO...' },
    21: { kind: 'reach', marker: 'ship', event: 'betrayal', ambush: true, waves: 2, ambushLabel: 'DIFENDI IL CANTIERE!', label: 'Corri alla nave nel cantiere', win: 'IL CANTIERE È SALVO!' },
    23: { kind: 'reach', marker: 'gate', event: 'bridgeStand', ambush: true, waves: 2, ambushLabel: 'TENETE IL PONTE!', label: 'Raggiungi il ponte di pietra', win: 'TUTTI OLTRE IL PONTE...' }
  };
  LV.forEach((l) => {
    l.ch = 2; l.dl = l.id + 38; l.seed = l.id + 200;
    l.act = ACTS.findIndex((a) => l.id >= a.from && l.id <= a.to);
    const g = GOALS[l.id]; if (!g) return;
    if (l.stages) { const st = l.stages.find((s) => s.kind === 'land'); if (st) st.goal = g; } else l.goal = g;
  });

  // chi è a bordo: intervalli di livelli [da, a] (inclusi) per ogni pirata
  const AT = {
    mikhail: [[1, 40]], kolya: [[1, 40]], ivanCap: [[1, 23], [31, 40]], isabela: [[1, 40]],
    yara: [[1, 3]], pepe: [[1, 5]], tobias: [[1, 13]], fenn: [[11, 19]], bram: [[13, 40]], saskia: [[17, 40]]
  };
  const ORDER = ['mikhail', 'kolya', 'ivanCap', 'isabela', 'tobias', 'yara', 'pepe', 'fenn', 'bram', 'saskia'];
  const crewFor = (id) => ORDER.filter((k) => G.CREW[k] && (AT[k] || []).some(([a, b]) => id >= a && id <= b));

  G.CH2 = {
    n: 2, title: 'Sangue Korsak', ACTS, LEVELS: LV, total: 40, avail: AVAIL, keys: false, order: ORDER,
    crewFor, crewKnown: (unl) => crewFor(Math.min(unl, AVAIL)),
    // chi lascia la ciurma alla fine di un livello (per la schermata di fine livello)
    leaves: { 3: 'yara', 5: 'pepe', 13: 'tobias', 20: 'fenn', 23: 'ivanCap' },
    leavesTxt: { 20: 'Fenn è sparito nella notte. Vi ha traditi.', 23: 'Ivan è stato catturato da Lev.' },
    // schermata quando si arriva all'ultimo livello già costruito
    soon: { title: 'Fine dell\'Atto III', text: 'Fenn ha parlato: Ivan è prigioniero nella Rocca di Lev. Ora tocca ai figli andare a riprenderlo.', next: 'L\'Atto IV arriva nel prossimo aggiornamento.' }
  };
})(window.G);
