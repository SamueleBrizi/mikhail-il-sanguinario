/* crew.js — aspetto (LOOKS) e statistiche della ciurma, più i personaggi della storia */
(function (G) {
  const base = { skin: '#e0a676', hair: '#2a1a10', hairStyle: 'short', hat: 'none', coat: '#6b4a2e', shirt: '#e8dcc0', pants: '#3a3028', boots: '#2a1c12', belt: '#2a1c12', buckle: '#aaaaaa', eye: '#1a1010' };
  const L = (o) => Object.assign({}, base, o);

  G.LOOKS = {
    mikhail: L({ skin: '#e0a676', hair: '#1b1416', hairStyle: 'long', hat: 'tricorn', hatColor: '#1d1a24', hatBand: '#b3202a', coat: '#8e1f27', coatLong: true, shirt: '#e9dcc0', pants: '#2a2430', boots: '#4a2e1c', belt: '#3a2618', buckle: '#f2c14e', weapon: 'saber', weapon2: 'saber', scar: true, brow: true }),
    kolya: L({ skin: '#f0c191', hair: '#e8c35a', hairStyle: 'messy', hat: 'goggles', coat: '#3f6b3a', shirt: '#efe6d2', pants: '#6b4a30', boots: '#3a2618', belt: '#3a2618', buckle: '#c8c8c8', weapon: 'dagger', eye: '#2a4a7a' }),
    isabela: L({ skin: '#c98d60', hair: '#141018', hairStyle: 'pony', coat: '#5d6470', coatLong: true, shirt: '#f0ece4', pants: '#22222a', boots: '#18161c', belt: '#2a1e18', buckle: '#c8c8c8', weapon: 'rapier', eye: '#9ab0c0', brow: true }),
    tobias: L({ skin: '#7b4b2e', hair: '#1a1210', hairStyle: 'bald', beard: '#1a1210', coat: '#8a5a32', vest: true, bare: true, pants: '#3a3a48', boots: '#2a1c14', belt: '#2a1c14', buckle: '#c08040', weapon: 'anchor', scale: 1.25, wide: true }),
    yara: L({ skin: '#d9a066', hair: '#3a1e12', hairStyle: 'long', hat: 'scarf', hatColor: '#2bb3a8', coat: '#1f6f78', coatLong: true, shirt: '#f3e3c3', sash: '#e8862a', pants: '#3d2c22', boots: '#5a3a22', belt: '#e8862a', buckle: '#f2c14e', weapon: 'pistol', eye: '#3a2010', tattoo: true }),
    pepe: L({ skin: '#e8b890', hair: '#d0d0d0', hairStyle: 'bald', beard: '#ececec', hat: 'chef', hatColor: '#f6f6f6', coat: '#3b5a8c', stripes: '#e6e6ee', apron: '#efe9dc', pants: '#4a3a2a', boots: '#2a1c14', belt: '#5a4030', buckle: '#c8c8c8', weapon: 'cleaver', eye: '#2a2a2a' }),

    ivan: L({ skin: '#d89a6a', hair: '#9a9a9a', hairStyle: 'long', beard: '#8a8a8a', hat: 'tricorn', hatColor: '#14121a', hatBand: '#d4a640', coat: '#1e1a22', trim: '#d4a640', coatLong: true, shirt: '#d8ccb0', pants: '#2a2430', boots: '#3a2618', belt: '#3a2618', buckle: '#f2c14e', weapon: 'saber', scar: true }),
    ivanOld: L({ skin: '#c8906a', hair: '#c8c8c8', hairStyle: 'long', beard: '#d0d0d0', coat: '#3a3036', coatLong: true, shirt: '#8a7a6a', pants: '#2a2430', boots: '#2a1c14', belt: '#2a1c14', buckle: '#888888', scar: true, weapon: 'saber' }),
    ladra: L({ skin: '#d9a066', hair: '#3a1e12', hairStyle: 'long', hat: 'hood', hatColor: '#2bb3a8', coat: '#1f6f78', coatLong: true, shirt: '#f3e3c3', sash: '#e8862a', pants: '#3d2c22', boots: '#5a3a22', weapon: null }),
    duarte: L({ skin: '#e8c0a0', hair: '#1a1414', hairStyle: 'short', hat: 'tricorn', hatColor: '#0e1a3a', hatBand: '#c0c4cc', coat: '#2a3a68', trim: '#c0c4cc', coatLong: true, shirt: '#f4f4f4', pants: '#d8d4c8', boots: '#141414', belt: '#141414', buckle: '#c0c4cc', weapon: 'rapier', mustache: '#1a1414', brow: true, scale: 1.35 }),
    mikaKid: L({ skin: '#e0a676', hair: '#1b1416', hairStyle: 'messy', coat: '#8e1f27', shirt: '#e9dcc0', pants: '#5a4030', boots: '#3a2618', scale: 0.72 }),
    kolyaKid: L({ skin: '#f0c191', hair: '#e8c35a', hairStyle: 'messy', coat: '#3f6b3a', shirt: '#efe6d2', pants: '#6b4a30', boots: '#3a2618', scale: 0.52 }),
    sailor: L({ skin: '#d8a070', hair: '#bbbbbb', beard: '#c8c8c8', hat: 'bandana', hatColor: '#6a5a8a', coat: '#5a4a3a', shirt: '#c8bca0', pants: '#4a4038' }),
    morgrave: L({ skin: '#bdb4ae', hair: '#e8e8e8', hairStyle: 'long', hat: 'tricorn', hatColor: '#0e0e14', hatBand: '#c0c4cc', plume: '#f0f0f0', coat: '#17171e', trim: '#c0c4cc', coatLong: true, shirt: '#5b0f18', pants: '#111116', boots: '#0a0a0e', belt: '#222222', buckle: '#c0c4cc', weapon: 'sword', mask: '#c9ced6', scale: 1.6 }),
    vance: L({ skin: '#f0c8a8', hair: '#f2f2f2', hairStyle: 'pony', hat: 'tricorn', hatColor: '#14244a', hatBand: '#d4a640', coat: '#1e3a78', trim: '#d4a640', coatLong: true, shirt: '#f4f4f4', pants: '#eeeae0', boots: '#141414', belt: '#141414', buckle: '#f2c14e', weapon: 'sword', eye: '#2a4a8a', mustache: '#f2f2f2', scale: 1.5 }),
    boia: L({ skin: '#d09a70', hat: 'hood', hatColor: '#1a1214', coat: '#3a2a20', vest: true, bare: true, pants: '#2a2020', boots: '#1a1210', belt: '#1a1210', buckle: '#8a8a8a', weapon: 'axe', scale: 1.8, wide: true }),
    rubina: L({ skin: '#f0c4a0', hair: '#c41e2a', hairStyle: 'long', hat: 'tricorn', hatColor: '#5a0a12', hatBand: '#f2c14e', coat: '#a81c28', coatLong: true, shirt: '#f4e8d8', pants: '#2a1418', boots: '#1a0c0e', belt: '#1a0c0e', buckle: '#f2c14e', weapon: 'saber', scale: 1.3, eye: '#2a6a3a', brow: true }),
    corallina: L({ skin: '#f0c4a0', hair: '#e8603a', hairStyle: 'long', hat: 'bandana', hatColor: '#e85a4a', coat: '#c83038', coatLong: true, shirt: '#f4e8d8', pants: '#2a1418', boots: '#1a0c0e', belt: '#1a0c0e', buckle: '#f2c14e', weapon: 'pistol', scale: 1.3, eye: '#2a6a3a' }),
    cremisi: L({ skin: '#f0c4a0', hair: '#8a0e1a', hairStyle: 'pony', coat: '#7a1220', coatLong: true, shirt: '#f4e8d8', pants: '#1a0a0e', boots: '#1a0c0e', belt: '#1a0c0e', buckle: '#f2c14e', weapon: 'dagger', scale: 1.3, eye: '#2a6a3a', brow: true }),
    re: L({ skin: '#6e4026', hat: 'skull', hatColor: '#e8e0c8', feathers: true, bare: true, coat: '#6e4026', paint: '#d8d0b0', pants: '#5a7a2a', boots: '#6e4026', belt: '#5a3a1a', buckle: '#e8e0c8', weapon: 'spear', scale: 1.9, wide: true }),
    barone: L({ skin: '#f0c8a8', hair: '#e8f0f8', hairStyle: 'long', beard: '#e8f0f8', hat: 'fur', hatColor: '#eef3f6', coat: '#7a95ad', fur: '#eef3f6', coatLong: true, shirt: '#3a4a5a', pants: '#3a3a4a', boots: '#2a2a34', belt: '#2a2a34', buckle: '#c8d8e8', weapon: 'axe', scale: 1.8, wide: true, eye: '#3a6a9a' }),
    guardia: L({ skin: '#f0c8a8', hair: '#3a2a1a', hat: 'tricorn', hatColor: '#14244a', hatBand: '#d4a640', coat: '#1e3a78', trim: '#d4a640', shirt: '#f4f4f4', pants: '#e8e4d8', boots: '#141414', belt: '#f4f4f4', buckle: '#d4a640', weapon: 'musket' }),
    schiavo: L({ skin: '#b07a50', hair: '#2a1a10', coat: '#8a7a60', shirt: '#8a7a60', pants: '#5a4a3a', boots: '#b07a50' })
  };

  // combo: a = tipo di animazione, s/e = inizio/fine finestra di colpo, rx/ry = raggio d'azione
  G.CREW = {
    mikhail: { name: 'Mikhail', title: 'il Sanguinario', role: 'Capitano', hp: 120, spd: 128, jump: 338, djump: false, color: '#e0503a',
      combo: [
        { a: 1, dur: 0.26, s: 0.07, e: 0.16, dmg: 11, kb: 110, rx: 26, ry: 22, lunge: 80 },
        { a: 2, dur: 0.26, s: 0.07, e: 0.16, dmg: 11, kb: 110, rx: 26, ry: 24, lunge: 80 },
        { a: 3, dur: 0.4, s: 0.1, e: 0.22, dmg: 21, kb: 280, rx: 32, ry: 18, lunge: 190, fin: true }],
      air: { a: 'air', dur: 0.3, s: 0.03, e: 0.24, dmg: 9, kb: 120, rx: 20, ry: 20, around: true },
      special: { kind: 'whirl', name: 'Furia Sanguinaria', cost: 50, desc: 'Turbine di sciabole che colpisce tutto intorno.' },
      desc: 'Due sciabole e un caratteraccio. Combo veloce, finale devastante.' },
    kolya: { name: 'Kolya', title: 'Korsak', role: 'Ingegnere', hp: 92, spd: 138, jump: 330, djump: true, color: '#9ad05a',
      combo: [
        { a: 1, dur: 0.18, s: 0.04, e: 0.11, dmg: 7, kb: 80, rx: 18, ry: 18, lunge: 60 },
        { a: 2, dur: 0.18, s: 0.04, e: 0.11, dmg: 7, kb: 80, rx: 18, ry: 20, lunge: 60 },
        { a: 3, dur: 0.3, s: 0.07, e: 0.17, dmg: 14, kb: 220, rx: 22, ry: 16, lunge: 170, fin: true }],
      air: { a: 'air', dur: 0.24, s: 0.03, e: 0.2, dmg: 7, kb: 100, rx: 18, ry: 18, around: true },
      special: { kind: 'bomb', name: 'Bomba di Kolya', cost: 35, desc: 'Lancia una bomba che esplode ad area.' },
      desc: 'Agile, salta due volte. Le sue bombe sistemano i gruppi.' },
    isabela: { name: 'Isabela', title: 'Lama Grigia', role: 'Spadaccina', hp: 96, spd: 142, jump: 335, djump: true, color: '#b8c6d6',
      combo: [
        { a: 3, dur: 0.2, s: 0.05, e: 0.13, dmg: 10, kb: 90, rx: 36, ry: 12, lunge: 110 },
        { a: 1, dur: 0.22, s: 0.05, e: 0.14, dmg: 10, kb: 100, rx: 30, ry: 22, lunge: 70 },
        { a: 3, dur: 0.34, s: 0.08, e: 0.2, dmg: 24, kb: 260, rx: 42, ry: 12, lunge: 240, fin: true }],
      air: { a: 'air', dur: 0.26, s: 0.03, e: 0.22, dmg: 9, kb: 120, rx: 22, ry: 20, around: true },
      special: { kind: 'lunge', name: 'Lama Grigia', cost: 40, desc: 'Affondo fulmineo che trapassa tutti i nemici.' },
      desc: 'La lama più veloce dei sette mari. Lunga portata, doppio salto.' },
    tobias: { name: 'Tobias', title: '"Bombarda"', role: 'Carpentiere', hp: 175, spd: 104, jump: 312, djump: false, armor: true, color: '#e0a050',
      combo: [
        { a: 1, dur: 0.42, s: 0.14, e: 0.26, dmg: 21, kb: 260, rx: 34, ry: 28, lunge: 40 },
        { a: 2, dur: 0.42, s: 0.14, e: 0.26, dmg: 22, kb: 260, rx: 34, ry: 30, lunge: 40 },
        { a: 'slam', dur: 0.56, s: 0.26, e: 0.36, dmg: 38, kb: 340, rx: 40, ry: 30, lunge: 60, fin: true, shake: 5 }],
      air: { a: 'air', dur: 0.36, s: 0.04, e: 0.3, dmg: 16, kb: 200, rx: 26, ry: 24, around: true },
      special: { kind: 'quake', name: 'Terremoto', cost: 50, desc: 'Schianta l\'ancora: onde d\'urto ai due lati.' },
      desc: 'Lento ma inarrestabile: non si ferma quando lo colpiscono.' },
    yara: { name: 'Yara', title: 'delle Correnti', role: 'Navigatrice', hp: 86, spd: 132, jump: 335, djump: false, color: '#4ad0c8',
      ranged: { dmg: 10, cd: 0.27, speed: 340 },
      air: { a: 'shoot' },
      special: { kind: 'triple', name: 'Tripla Raffica', cost: 30, desc: 'Tre colpi a ventaglio che perforano.' },
      desc: 'Spara da lontano. Tieni le distanze e nessuno la tocca.' },
    pepe: { name: 'Pepe', title: '"Brodo"', role: 'Cuoco e medico', hp: 112, spd: 118, jump: 320, djump: false, color: '#f0e0b0',
      combo: [
        { a: 1, dur: 0.24, s: 0.07, e: 0.15, dmg: 10, kb: 120, rx: 22, ry: 22, lunge: 60 },
        { a: 2, dur: 0.24, s: 0.07, e: 0.15, dmg: 10, kb: 120, rx: 22, ry: 22, lunge: 60 },
        { a: 1, dur: 0.36, s: 0.1, e: 0.2, dmg: 18, kb: 260, rx: 26, ry: 22, lunge: 140, fin: true }],
      air: { a: 'air', dur: 0.28, s: 0.03, e: 0.22, dmg: 8, kb: 110, rx: 20, ry: 20, around: true },
      special: { kind: 'heal', name: 'Brodo di Pepe', cost: 60, desc: 'Cura tutta la ciurma e respinge chi è vicino.' },
      desc: 'Il suo brodo rimette in piedi chiunque. Anche i K.O.' }
  };
  G.CREW_ORDER = ['mikhail', 'kolya', 'isabela', 'tobias', 'yara', 'pepe'];
  // alleato temporaneo dell'ultimo atto
  G.CREW.ivanOld = Object.assign({}, G.CREW.mikhail, { name: 'Ivan', title: 'il Vento Nero', role: 'Padre', hp: 110, spd: 112, color: '#d4a640' });

  // chi parla nei dialoghi
  G.SPEAKERS = {
    narr: { name: 'Narratore' },
    mikhail: { name: 'Mikhail', look: 'mikhail' }, kolya: { name: 'Kolya', look: 'kolya' },
    isabela: { name: 'Isabela', look: 'isabela' }, tobias: { name: 'Tobias', look: 'tobias' },
    yara: { name: 'Yara', look: 'yara' }, pepe: { name: 'Pepe', look: 'pepe' },
    ivan: { name: 'Ivan Korsak', look: 'ivan' }, ivanOld: { name: 'Ivan Korsak', look: 'ivanOld' },
    morgrave: { name: 'Morgrave', look: 'morgrave' }, vance: { name: 'Ammiraglio Vance', look: 'vance' },
    boia: { name: 'Il Boia', look: 'boia' }, rubina: { name: 'Rubina', look: 'rubina' },
    corallina: { name: 'Corallina', look: 'corallina' }, cremisi: { name: 'Cremisi', look: 'cremisi' },
    re: { name: 'Re dei Mangiateste', look: 're' }, barone: { name: 'Barone Ghiaccio', look: 'barone' },
    sailor: { name: 'Vecchio marinaio', look: 'sailor' }, guardia: { name: 'Guardia', look: 'guardia' },
    schiavo: { name: 'Prigioniero', look: 'schiavo' }, duarte: { name: 'Capitano Duarte', look: 'duarte' }, ladra: { name: 'La ladra', look: 'ladra' }
  };
})(window.G);
