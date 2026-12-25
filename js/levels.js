/* levels.js — i 42 livelli divisi in 6 atti.
   kind: 'land' (a piedi), 'sea' (battaglia navale), 'boss' (arena).
   Un livello può avere più fasi in "stages" (es. battaglia navale e poi arrembaggio sul ponte).
   Campi utili: theme, faction, enemies {tipo:peso}, len (colonne), gaps, arenas, key, rescue, recruit, exclude, reward. */
(function (G) {
  G.ACTS = [
    { n: 'I', name: 'Il Gabbiano Storto', from: 1, to: 7 },
    { n: 'II', name: 'Fuoco e Polvere', from: 8, to: 14 },
    { n: 'III', name: 'La Mappa sulla Pelle', from: 15, to: 21 },
    { n: 'IV', name: 'Il Cuoco che Sapeva Troppo', from: 22, to: 28 },
    { n: 'V', name: 'Mari di Ghiaccio', from: 29, to: 35 },
    { n: 'VI', name: 'Il Cuore dell\'Abisso', from: 36, to: 42 }
  ];

  const LV = [
    // ---------------- ATTO I ----------------
    { id: 1, name: 'Fuga dal porto di Sal\'Morra', kind: 'land', theme: 'port_night', faction: 'guardie', enemies: { spadaccino: 1 }, len: 112, gaps: 0.05, density: 0.45, plats: 0.3, tutorial: true,
      signs: [{ c: 6, t: 'move' }, { c: 16, t: 'jump' }, { c: 30, t: 'attack' }, { c: 48, t: 'dash' }, { c: 70, t: 'special' }] },
    { id: 2, name: 'Il molo delle guardie', kind: 'land', theme: 'port_night', faction: 'guardie', enemies: { spadaccino: 3, moschettiere: 1 }, len: 140, gaps: 0.08, density: 0.55, arenas: 1 },
    { id: 3, name: 'Prima battaglia navale', kind: 'sea', sea: 'dusk', faction: 'contrabbandieri', mode: 'sink', waves: [['sloop'], ['sloop', 'sloop']], islands: 5, tutorial: true },
    { id: 4, name: 'L\'isola del Teschio Spezzato', kind: 'land', theme: 'island', faction: 'contrabbandieri', enemies: { spadaccino: 3, moschettiere: 1, bombarolo: 1 }, len: 160, gaps: 0.12, density: 0.6, arenas: 1 },
    { id: 5, name: 'La città-prigione di Ferroluce', kind: 'land', theme: 'prison', faction: 'prigione', enemies: { scudiero: 2, spadaccino: 2, moschettiere: 1 }, len: 160, gaps: 0.07, density: 0.6, arenas: 1 },
    { id: 6, name: 'Salvare Isabela dal patibolo', kind: 'land', theme: 'prison', faction: 'prigione', enemies: { scudiero: 2, spadaccino: 2, moschettiere: 2, bruto: 1 }, len: 150, gaps: 0.06, density: 0.65, arenas: 2, recruit: 'isabela' },
    { id: 7, name: 'BOSS: il Boia di Ferroluce', kind: 'boss', theme: 'prison', boss: ['boia'], reward: { sails: 1 } },
    // ---------------- ATTO II ----------------
    { id: 8, name: 'Il cantiere abbandonato', kind: 'land', theme: 'port_day', faction: 'contrabbandieri', enemies: { spadaccino: 2, bruto: 1, bombarolo: 1, moschettiere: 1 }, len: 170, gaps: 0.1, density: 0.6, arenas: 1 },
    { id: 9, name: 'Assalto al forte della Corona', kind: 'land', theme: 'fort', faction: 'guardie', enemies: { spadaccino: 2, moschettiere: 2, scudiero: 2 }, len: 180, gaps: 0.08, density: 0.65, arenas: 2 },
    { id: 10, name: 'Liberare gli schiavi della miniera', kind: 'land', theme: 'mine', faction: 'contrabbandieri', enemies: { bruto: 2, spadaccino: 2, bombarolo: 1 }, len: 170, gaps: 0.14, density: 0.6, arenas: 1 },
    { id: 11, name: 'Tobias si unisce a voi', kind: 'boss', theme: 'mine', boss: ['tobias'], recruit: 'tobias' },
    { id: 12, name: 'Arrembaggio alla fregata reale', kind: 'multi', stages: [
      { kind: 'sea', sea: 'day', faction: 'guardie', mode: 'sink', waves: [['sloop', 'sloop'], ['frigate']], islands: 3 },
      { kind: 'land', theme: 'deck_day', faction: 'guardie', enemies: { spadaccino: 2, moschettiere: 2, scudiero: 1 }, len: 96, gaps: 0, density: 0.7, arenas: 1, deck: true }] },
    { id: 13, name: 'La tempesta di Capo Nero', kind: 'sea', sea: 'storm', faction: 'guardie', mode: 'survive', time: 55, spawn: ['sloop', 'brig'], max: 2, rocks: 14, islands: 2 },
    { id: 14, name: 'BOSS: l\'Ammiraglio Vance', kind: 'boss', theme: 'deck_day', boss: ['vance'], reward: { tier: 2 } },
    // ---------------- ATTO III ----------------
    { id: 15, name: 'Il mercato delle ombre di Qasr', kind: 'land', theme: 'desert', faction: 'mercato', enemies: { spadaccino: 3, moschettiere: 1, bombarolo: 1 }, len: 180, gaps: 0.08, density: 0.65, arenas: 1 },
    { id: 16, name: 'Inseguimento sui tetti', kind: 'land', theme: 'desert_night', faction: 'scarlatte', enemies: { spadaccino: 2, moschettiere: 2 }, len: 175, gaps: 0.22, density: 0.55, plats: 0.5, arenas: 1, recruit: 'yara' },
    { id: 17, name: 'Le Sorelle Scarlatte attaccano', kind: 'sea', sea: 'dusk', faction: 'scarlatte', mode: 'sink', waves: [['scarlet', 'scarlet'], ['scarlet', 'sloop', 'scarlet']], islands: 4 },
    { id: 18, name: 'Il labirinto delle correnti', kind: 'sea', sea: 'day', faction: 'scarlatte', mode: 'reach', spawn: ['scarlet'], max: 2, rocks: 30, whirl: 5, islands: 6, ww: 2600 },
    { id: 19, name: 'Il tempio sommerso', kind: 'land', theme: 'temple', faction: 'scheletri', enemies: { spadaccino: 3, bruto: 1, scudiero: 1 }, len: 180, gaps: 0.12, density: 0.65, arenas: 1, key: 1 },
    { id: 20, name: 'Fuga dalle tre navi gemelle', kind: 'sea', sea: 'night', faction: 'scarlatte', mode: 'survive', time: 50, spawn: ['scarlet'], max: 3, islands: 5 },
    { id: 21, name: 'BOSS: le Sorelle Scarlatte', kind: 'boss', theme: 'deck_dusk', boss: ['rubina', 'corallina', 'cremisi'], reward: { cannons: 1 } },
    // ---------------- ATTO IV ----------------
    { id: 22, name: 'L\'isola dei Mangiateste', kind: 'land', theme: 'jungle', faction: 'mangiateste', enemies: { selvaggio: 3, bruto: 1 }, len: 180, gaps: 0.12, density: 0.65, arenas: 1 },
    { id: 23, name: 'Salvare Pepe dal pentolone', kind: 'land', theme: 'jungle_dusk', faction: 'mangiateste', enemies: { selvaggio: 3, bruto: 1, bombarolo: 1 }, len: 170, gaps: 0.1, density: 0.7, arenas: 2, recruit: 'pepe' },
    { id: 24, name: 'La giungla dei totem', kind: 'land', theme: 'jungle', faction: 'mangiateste', enemies: { selvaggio: 3, scudiero: 1, bombarolo: 1 }, len: 190, gaps: 0.15, density: 0.7, arenas: 1, key: 2 },
    { id: 25, name: 'Il cimitero di navi', kind: 'land', theme: 'graveyard', faction: 'scheletri', enemies: { spadaccino: 3, bruto: 1, moschettiere: 1 }, len: 180, gaps: 0.14, density: 0.7, arenas: 1 },
    { id: 26, name: 'Pepe racconta la verità', kind: 'land', theme: 'beach_night', faction: 'requiem', enemies: { spadaccino: 2, moschettiere: 1 }, len: 110, gaps: 0.04, density: 0.5, arenas: 1 },
    { id: 27, name: 'Il vulcano sacro', kind: 'land', theme: 'volcano', faction: 'mangiateste', enemies: { selvaggio: 3, bruto: 2, bombarolo: 1 }, len: 190, gaps: 0.16, density: 0.7, arenas: 1, key: 3 },
    { id: 28, name: 'BOSS: il Re dei Mangiateste', kind: 'boss', theme: 'volcano', boss: ['re'], reward: { hull: 1 } },
    // ---------------- ATTO V ----------------
    { id: 29, name: 'Rotta verso nord', kind: 'sea', sea: 'ice', faction: 'barone', mode: 'sink', waves: [['brig', 'sloop'], ['brig', 'brig']], icebergs: 10, islands: 1 },
    { id: 30, name: 'Il porto ghiacciato di Hvalborg', kind: 'land', theme: 'ice_night', faction: 'barone', enemies: { spadaccino: 2, bruto: 1, moschettiere: 1, scudiero: 1 }, len: 180, gaps: 0.1, density: 0.7, arenas: 1 },
    { id: 31, name: 'Infiltrazione nella flotta del Barone', kind: 'land', theme: 'ice_deck', faction: 'barone', enemies: { spadaccino: 2, scudiero: 2, moschettiere: 1, bruto: 1 }, len: 160, gaps: 0.1, density: 0.7, arenas: 2 },
    { id: 32, name: 'Battaglia tra gli iceberg', kind: 'sea', sea: 'ice', faction: 'barone', mode: 'sink', waves: [['brig', 'brig'], ['frigate', 'sloop'], ['frigate']], icebergs: 16, islands: 0 },
    { id: 33, name: 'La fortezza di ghiaccio', kind: 'land', theme: 'ice_fort', faction: 'barone', enemies: { scudiero: 2, bruto: 2, moschettiere: 1, spadaccino: 1 }, len: 200, gaps: 0.12, density: 0.75, arenas: 2, key: 4 },
    { id: 34, name: 'Il Requiem appare', kind: 'sea', sea: 'fog', faction: 'requiem', mode: 'escape', time: 45, islands: 6 },
    { id: 35, name: 'BOSS: il Barone Ghiaccio', kind: 'boss', theme: 'ice_fort', boss: ['barone'], reward: { tier: 3 } },
    // ---------------- ATTO VI ----------------
    { id: 36, name: 'Il Triangolo dei Naufraghi', kind: 'sea', sea: 'fog', faction: 'requiem', mode: 'sink', waves: [['sloop', 'sloop', 'brig'], ['brig', 'brig']], islands: 5, rocks: 10 },
    { id: 37, name: 'La guerra delle brigate', kind: 'sea', sea: 'dusk', faction: 'mix', mode: 'sink', waves: [['brig:guardie', 'scarlet:scarlatte', 'sloop:contrabbandieri'], ['frigate:barone', 'brig:requiem'], ['frigate:guardie', 'frigate:requiem']], islands: 5 },
    { id: 38, name: 'Kolya rapito', kind: 'land', theme: 'abyss_isle', faction: 'requiem', enemies: { spadaccino: 3, moschettiere: 2, bruto: 1 }, len: 190, gaps: 0.12, density: 0.75, arenas: 2, exclude: ['kolya'] },
    { id: 39, name: 'Arrembaggio al Requiem', kind: 'multi', exclude: ['kolya'], stages: [
      { kind: 'sea', sea: 'night', faction: 'requiem', mode: 'sink', waves: [['brig', 'brig'], ['frigate', 'sloop']], islands: 3 },
      { kind: 'land', theme: 'req_deck', faction: 'requiem', enemies: { spadaccino: 3, scudiero: 1, moschettiere: 1, bruto: 1 }, len: 120, gaps: 0, density: 0.8, arenas: 2, deck: true }] },
    { id: 40, name: 'L\'ultima Chiave', kind: 'land', theme: 'abyss', faction: 'scheletri', enemies: { spadaccino: 3, bruto: 1, scudiero: 1, moschettiere: 1 }, len: 200, gaps: 0.15, density: 0.75, arenas: 1, key: 5 },
    { id: 41, name: 'L\'Abisso: ritrovare Ivan', kind: 'land', theme: 'abyss', faction: 'requiem', enemies: { spadaccino: 2, bruto: 2, scudiero: 1, moschettiere: 1, bombarolo: 1 }, len: 210, gaps: 0.14, density: 0.8, arenas: 3 },
    { id: 42, name: 'BOSS FINALE: Morgrave', kind: 'multi', final: true, stages: [
      { kind: 'sea', sea: 'abyss', faction: 'requiem', mode: 'boss', islands: 4 },
      { kind: 'boss', theme: 'abyss', boss: ['morgrave'] }] }
  ];

  // obiettivi dei livelli a piedi (nei livelli con più fasi vale per la fase a piedi)
  // kind: reach | destroy | chest | rescue | chase | captain — event/after: dialoghi in story.js (G.STORY.events)
  const KEY = { kind: 'chest', label: 'Trova la Chiave di Corallo', win: 'CHIAVE DI CORALLO!' };
  const GOALS = {
    1: { kind: 'reach', marker: 'ship', label: 'Raggiungi il Gabbiano Storto', win: 'AL GABBIANO!' },
    2: { kind: 'destroy', target: 'bollard', n: 3, label: 'Taglia le cime d\'ormeggio', win: 'MOLLATE GLI ORMEGGI!' },
    4: { kind: 'reach', marker: 'carving', label: 'Trova il simbolo di Ivan', win: 'IL SIMBOLO DI IVAN!' },
    5: { kind: 'rescue', key: 'isabela', cage: 'cell', stay: true, event: 'isabelaCell', label: 'Trova la cella di Isabela', win: 'TROVATA!' },
    6: { kind: 'rescue', key: 'isabela', cage: 'gallows', mid: true, event: 'isabelaFreed', ally: true, label: 'Salva Isabela dal patibolo', then: { marker: 'gate', label: 'Fuggi dalla porta del porto' }, win: 'FUORI DA FERROLUCE!' },
    8: { kind: 'destroy', target: 'supply', n: 3, label: 'Recupera legno e cannoni', win: 'CARICO COMPLETO!' },
    9: { kind: 'destroy', target: 'cannonT', n: 3, label: 'Inchioda i cannoni della Corona', after: 'fortFlag', win: 'IL FORTE È CADUTO!' },
    10: { kind: 'rescue', key: 'tobias', cage: 'chains', event: 'tobiasMeet', ally: true, ambush: true, ambushLabel: 'I SORVEGLIANTI!', pre: { target: 'chained', n: 3, label: 'Libera i prigionieri' }, label: 'Scendi fino a Tobias', win: 'LA MINIERA È LIBERA!' },
    12: { kind: 'captain', captain: 'duarte', event: 'duarteMeet', after: 'duarteDown', label: 'Raggiungi la cabina del capitano', win: 'LA FREGATA È NOSTRA!' },
    15: { kind: 'chase', runner: 'ladra', escape: true, event: 'thiefRoof', label: 'Insegui la ladra', then: { marker: 'ladder', label: 'Sali sui tetti dietro di lei' }, win: 'SUI TETTI!' },
    16: { kind: 'chase', runner: 'yara', event: 'yaraCornered', ally: 'yara', ambush: true, ambushLabel: 'GLI UOMINI DELLE SCARLATTE!', label: 'Raggiungi la ladra', win: 'PRESA!' },
    19: KEY, 24: KEY, 27: KEY, 33: KEY, 40: KEY,
    22: { kind: 'reach', marker: 'totem', label: 'Trova il villaggio dei Mangiateste', win: 'IL VILLAGGIO!' },
    23: { kind: 'rescue', key: 'pepe', cage: 'cauldron', event: 'pepeFreed', ally: true, ambush: true, ambushLabel: 'I MANGIATESTE TORNANO!', label: 'Tira fuori il prigioniero dal pentolone', win: 'SALVO!' },
    25: { kind: 'reach', marker: 'boat', label: 'Attraversa i relitti fino alla spiaggia', win: 'FUORI DALLA NEBBIA!' },
    26: { kind: 'reach', marker: 'camp', event: 'campTalk', ambush: true, ambushLabel: 'AGGUATO DEL REQUIEM!', label: 'Raggiungi l\'accampamento', win: 'AGGUATO RESPINTO!' },
    30: { kind: 'reach', marker: 'gate', label: 'Attraversa Hvalborg fino al fiordo', win: 'IL FIORDO!' },
    31: { kind: 'reach', marker: 'map', label: 'Ruba le carte del Barone', win: 'CARTE RUBATE!' },
    38: { kind: 'reach', marker: 'goggles', label: 'Trova le tracce di Kolya', win: 'GLI OCCHIALI DI KOLYA...' },
    39: { kind: 'rescue', key: 'kolya', cage: 'chains', event: 'kolyaFreed', ally: true, join: true, ambush: true, ambushLabel: 'LA CIURMA DEL REQUIEM!', label: 'Libera Kolya nella stiva', win: 'KOLYA È LIBERO!' },
    41: { kind: 'rescue', key: 'ivanOld', cage: 'chains', event: 'ivanFreed', ally: 'ivanOld', ambush: true, ambushLabel: 'È UNA TRAPPOLA!', label: 'Libera Ivan Korsak', win: 'PAPÀ!' }
  };
  LV.forEach((l) => {
    l.act = G.ACTS.findIndex((a) => l.id >= a.from && l.id <= a.to);
    const g = GOALS[l.id]; if (!g) return;
    if (l.stages) { const st = l.stages.find((s) => s.kind === 'land'); if (st) st.goal = g; } else l.goal = g;
  });
  G.LEVELS = LV;
  G.levelById = (id) => LV[id - 1];
  G.levelTag = function (l) {
    if (l.kind === 'boss' || (l.stages && l.stages.some((s) => s.kind === 'boss'))) return { t: 'BOSS', c: 'boss' };
    if (l.kind === 'sea') return { t: 'MARE', c: 'sea' };
    if (l.kind === 'multi') return { t: 'MARE + ARREMBAGGIO', c: 'sea' };
    return { t: 'TERRA', c: '' };
  };
  // chi è a bordo prima di un certo livello
  G.RECRUIT_AT = { isabela: 6, tobias: 11, yara: 16, pepe: 23 };
  G.crewFor = function (levelId) {
    const l = G.levelById(levelId);
    const out = ['mikhail', 'kolya'];
    for (const k of ['isabela', 'tobias', 'yara', 'pepe']) if (levelId > G.RECRUIT_AT[k]) out.push(k);
    return out.filter((k) => !(l.exclude || []).includes(k));
  };
  G.crewKnown = function (unlocked) {
    const out = ['mikhail', 'kolya'];
    for (const k of ['isabela', 'tobias', 'yara', 'pepe']) if (unlocked > G.RECRUIT_AT[k]) out.push(k);
    return out;
  };
})(window.G);
