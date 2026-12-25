/* navy.js — Capitolo II: Marina Reale, cacciatori di taglie, Corona Nera (fazioni, nemici, navi, boss),
   i nuovi personaggi (aspetto e dialoghi) e Ivan comandabile. */
(function (G) {
  // ---------------- fazioni a piedi ----------------
  Object.assign(G.FACTIONS, {
    marina: { name: 'Marina Reale', skins: ['#f0c8a8', '#e0b090', '#c89070', '#a87050'],
      look: { hair: '#3a2a1a', hat: 'tricorn', hatColor: '#f4f4f4', hatBand: '#b3202a', coat: '#b3202a', trim: '#f4f4f4', shirt: '#f4f4f4', pants: '#f4f4f4', boots: '#141414', belt: '#f4f4f4', buckle: '#d4a640', shield: '#b3202a' } },
    cacciatori: { name: 'Cacciatori di taglie', skins: ['#e0a676', '#c8905a', '#a8703a', '#f0c8a8'],
      look: { hair: '#2a1a10', hat: 'hood', hatColor: '#3a3028', coat: '#5a4a38', coatLong: true, shirt: '#8a7a5a', pants: '#2a2420', boots: '#1a1410', belt: '#6a4a2a', buckle: '#c0c0c0', shield: '#4a3a2a' } },
    corona: { name: 'Corona Nera', skins: ['#e0b090', '#c89070', '#a87050'],
      look: { hair: '#1a1414', hat: 'bandana', hatColor: '#141418', coat: '#1e1a22', trim: '#d4a640', shirt: '#5a1418', pants: '#141418', boots: '#0a0a0c', belt: '#d4a640', buckle: '#d4a640', shield: '#1e1a22' } }
  });

  // ---------------- nuovi tipi di nemici ----------------
  Object.assign(G.ENEMY_TYPES, {
    fuciliere: { name: 'Fuciliere', hp: 24, spd: 54, dmg: 11, ranged: true, weapon: 'musket', range: 260, keep: 140, aim: 0.65, cd: 1.7, sight: 260, coins: 3 },
    ufficiale: { name: 'Ufficiale', hp: 46, spd: 88, dmg: 12, reach: 24, windup: 0.34, atk: 0.2, recover: 0.4, cd: 0.55, weapon: 'rapier', sight: 200, coins: 6 },
    granatiere: { name: 'Granatiere', hp: 34, spd: 50, dmg: 17, bomber: true, keep: 140, cd: 2.1, aim: 0.45, weapon: null, sight: 240, coins: 4 },
    cacciatore: { name: 'Cacciatore di taglie', hp: 64, spd: 96, dmg: 13, reach: 22, windup: 0.32, atk: 0.2, recover: 0.38, cd: 0.5, weapon: 'saber', sight: 230, coins: 10, scale: 1.1 }
  });

  // ---------------- navi ----------------
  Object.assign(G.ENEMY_SHIPS, {
    cutter: { name: 'Cutter della Marina', len: 42, beam: 14, hp: 80, spd: 88, turn: 1.7, guns: 1, masts: 1, reload: 2.2, coins: 16 },
    vascello: { name: 'Vascello a tre ponti', len: 92, beam: 28, hp: 520, spd: 46, turn: 0.75, guns: 5, masts: 3, reload: 2.7, coins: 90 }
  });
  Object.assign(G.SHIP_COLORS, {
    marina: { hull: '#3a2a1e', deck: '#c8a878', sail: '#f4f4f4', sail2: '#b3202a', flag: '#b3202a' },
    cacciatori: { hull: '#3a3028', deck: '#8a7a5a', sail: '#8a7a5a', sail2: '#3a3028', flag: '#6a4a2a' },
    corona: { hull: '#141418', deck: '#4a3e34', sail: '#1e1a22', sail2: '#d4a640', flag: '#d4a640' }
  });

  // ---------------- personaggi ----------------
  const base = { skin: '#e0a676', hair: '#2a1a10', hairStyle: 'short', hat: 'none', coat: '#6b4a2e', shirt: '#e8dcc0', pants: '#3a3028', boots: '#2a1c12', belt: '#2a1c12', buckle: '#aaaaaa', eye: '#1a1010' };
  const L = (o) => Object.assign({}, base, o);
  Object.assign(G.LOOKS, {
    // Ivan libero: barba curata, giacca nuova cucita da Pepe
    ivanCap: L({ skin: '#c8906a', hair: '#c8c8c8', hairStyle: 'long', beard: '#d0d0d0', hat: 'tricorn', hatColor: '#14121a', hatBand: '#d4a640', coat: '#2a2430', trim: '#d4a640', coatLong: true, shirt: '#d8ccb0', pants: '#2a2430', boots: '#3a2618', belt: '#3a2618', buckle: '#f2c14e', weapon: 'saber', scar: true, brow: true, scale: 1.08 }),
    grimm: L({ skin: '#b88a6a', hair: '#3a3028', hairStyle: 'short', beard: '#3a3028', hat: 'hood', hatColor: '#2a2420', coat: '#4a3a2a', coatLong: true, shirt: '#6a5a40', pants: '#2a2420', boots: '#1a1410', belt: '#8a6a3a', buckle: '#c0c0c0', weapon: 'saber', weapon2: 'dagger', scar: true, brow: true, scale: 1.3 }),
    ortega: L({ skin: '#c98d60', hair: '#d8d8d8', hairStyle: 'pony', hat: 'tricorn', hatColor: '#f4f4f4', hatBand: '#d4a640', coat: '#b3202a', trim: '#d4a640', coatLong: true, shirt: '#f4f4f4', pants: '#f4f4f4', boots: '#141414', belt: '#141414', buckle: '#d4a640', weapon: 'rapier', mustache: '#d8d8d8', brow: true, eye: '#9ab0c0', scale: 1.3 }),
    lev: L({ skin: '#d0987a', hair: '#5a5a5a', hairStyle: 'long', beard: '#4a4a4a', hat: 'tricorn', hatColor: '#0e0e12', hatBand: '#d4a640', coat: '#141418', trim: '#d4a640', coatLong: true, shirt: '#5a1418', pants: '#141418', boots: '#0a0a0c', belt: '#d4a640', buckle: '#d4a640', weapon: 'saber', scar: true, brow: true, scale: 1.3 }),
    saskia: L({ skin: '#e8c8b0', hair: '#e8e8f0', hairStyle: 'long', hat: 'tricorn', hatColor: '#0a0a0e', hatBand: '#c0c4cc', coat: '#17171e', coatLong: true, shirt: '#3a0a10', pants: '#0e0e12', boots: '#060608', belt: '#c0c4cc', buckle: '#c0c4cc', weapon: 'pistol', eye: '#9aa0aa', brow: true }),
    bram: L({ skin: '#d8a888', hair: '#c86a2a', hairStyle: 'messy', beard: '#c86a2a', hat: 'fur', hatColor: '#8a7a6a', coat: '#4a5a6a', fur: '#c8b8a0', shirt: '#7a6a5a', pants: '#3a3a40', boots: '#2a2420', belt: '#2a2018', buckle: '#888888', weapon: 'spear', scale: 1.3, wide: true }),
    fenn: L({ skin: '#ecd0b8', hair: '#6a4a2a', hairStyle: 'short', hat: 'none', coat: '#3a4a3a', coatLong: true, shirt: '#e8e4d8', pants: '#2a2a2a', boots: '#1a1a1a', belt: '#5a4030', buckle: '#c8c8c8', weapon: 'dagger', eye: '#2a4a3a' }),
    popolano: L({ skin: '#d8a070', hair: '#5a3a22', hat: 'bandana', hatColor: '#8a5a3a', coat: '#7a6a50', shirt: '#d8ccb0', pants: '#4a4038' }),
    ufficialeM: L({ skin: '#e8c0a0', hair: '#3a2a1a', hat: 'tricorn', hatColor: '#f4f4f4', hatBand: '#b3202a', coat: '#b3202a', trim: '#f4f4f4', shirt: '#f4f4f4', pants: '#f4f4f4', boots: '#141414', belt: '#f4f4f4', buckle: '#d4a640', weapon: 'rapier', mustache: '#3a2a1a' })
  });

  // Ivan comandabile: sciabola pesante, colpi larghi, esperienza
  G.CREW.ivanCap = { name: 'Ivan', title: 'il Vento Nero', role: 'Maestro d\'ascia', hp: 132, spd: 116, jump: 320, djump: false, color: '#d4a640',
    combo: [
      { a: 1, dur: 0.32, s: 0.09, e: 0.2, dmg: 15, kb: 160, rx: 30, ry: 26, lunge: 70 },
      { a: 2, dur: 0.32, s: 0.09, e: 0.2, dmg: 15, kb: 160, rx: 30, ry: 28, lunge: 70 },
      { a: 3, dur: 0.46, s: 0.12, e: 0.26, dmg: 28, kb: 320, rx: 36, ry: 20, lunge: 170, fin: true, shake: 3 }],
    air: { a: 'air', dur: 0.32, s: 0.03, e: 0.26, dmg: 11, kb: 140, rx: 22, ry: 22, around: true },
    special: { kind: 'whirl', name: 'Vento Nero', cost: 50, desc: 'Un turbine di sciabola che spazza via tutto intorno.' },
    desc: 'Vecchio ma tremendo: colpi larghi e pesanti. Al cantiere costruisce la nave e fa risparmiare.' };

  // ---------------- Atto II–III: nuovi pirati della ciurma ----------------
  G.CREW.saskia = { name: 'Saskia', title: 'Vane', role: 'Pistolera', hp: 98, spd: 134, jump: 335, djump: false, color: '#c0c4cc',
    ranged: { dmg: 12, cd: 0.3, speed: 360 }, air: { a: 'shoot' },
    special: { kind: 'triple', name: 'Pioggia d\'Argento', cost: 30, desc: 'Tre colpi a ventaglio che perforano.' },
    desc: 'La figlia di Morgrave. Spara da lontano e non sbaglia mai.' };
  G.CREW.bram = { name: 'Bram', title: 'l\'Arpione', role: 'Baleniere', hp: 190, spd: 100, jump: 310, djump: false, armor: true, color: '#c86a2a',
    combo: [
      { a: 1, dur: 0.4, s: 0.13, e: 0.25, dmg: 20, kb: 240, rx: 42, ry: 18, lunge: 50 },
      { a: 2, dur: 0.4, s: 0.13, e: 0.25, dmg: 20, kb: 240, rx: 42, ry: 18, lunge: 50 },
      { a: 3, dur: 0.55, s: 0.22, e: 0.34, dmg: 36, kb: 360, rx: 48, ry: 16, lunge: 120, fin: true, shake: 4 }],
    air: { a: 'air', dur: 0.36, s: 0.04, e: 0.3, dmg: 15, kb: 190, rx: 26, ry: 24, around: true },
    special: { kind: 'lunge', name: 'Colpo d\'Arpione', cost: 40, desc: 'Si lancia in avanti e trapassa tutti i nemici sulla sua strada.' },
    desc: 'Un armadio con un arpione. Arriva lontano e non si ferma quando lo colpiscono.' };
  G.CREW.fenn = { name: 'Fenn', title: 'il Dottore', role: 'Medico di bordo', hp: 92, spd: 126, jump: 330, djump: false, color: '#7ad08a',
    combo: [
      { a: 1, dur: 0.22, s: 0.06, e: 0.14, dmg: 9, kb: 100, rx: 22, ry: 20, lunge: 70 },
      { a: 2, dur: 0.22, s: 0.06, e: 0.14, dmg: 9, kb: 100, rx: 22, ry: 20, lunge: 70 },
      { a: 1, dur: 0.32, s: 0.08, e: 0.18, dmg: 16, kb: 200, rx: 26, ry: 20, lunge: 150, fin: true }],
    air: { a: 'air', dur: 0.26, s: 0.03, e: 0.2, dmg: 8, kb: 100, rx: 20, ry: 20, around: true },
    special: { kind: 'heal', name: 'Elisir di Fenn', cost: 55, desc: 'Cura tutta la ciurma e rianima chi è a terra.' },
    desc: 'Medico radiato dalla Marina. Rimette in piedi chiunque... finché gli conviene.' };

  Object.assign(G.FACTIONS, {
    balenieri: { name: 'Balenieri', skins: ['#e0b090', '#c89070', '#f0c8a8'],
      look: { hair: '#8a5a2a', hat: 'fur', hatColor: '#6a5a4a', coat: '#4a5a6a', shirt: '#7a6a5a', pants: '#3a3a40', boots: '#2a2420', belt: '#2a2018', buckle: '#888888', shield: '#4a5a6a' } },
    negrieri: { name: 'Mercanti di schiavi', skins: ['#e8c0a0', '#d0a080', '#b88a6a'],
      look: { hair: '#2a1a10', hat: 'tricorn', hatColor: '#3a2a1a', hatBand: '#8a6a2a', coat: '#6a3a1a', trim: '#c8a050', shirt: '#d8ccb0', pants: '#3a2a1a', boots: '#1a1410', belt: '#8a6a2a', buckle: '#c8a050', shield: '#6a3a1a' } }
  });
  Object.assign(G.ENEMY_SHIPS, {
    lamento: { name: 'Il Lamento', len: 84, beam: 26, hp: 620, spd: 64, turn: 1.0, guns: 4, masts: 3, reload: 2.3, coins: 140, boss: true },
    coronaNera: { name: 'Corona Nera', len: 100, beam: 30, hp: 1300, spd: 60, turn: 0.8, guns: 6, masts: 3, reload: 2.4, coins: 220, boss: true }
  });
  Object.assign(G.SHIP_COLORS, {
    balenieri: { hull: '#4a3a2a', deck: '#a8885a', sail: '#d8ccb0', sail2: '#4a5a6a', flag: '#4a5a6a' },
    negrieri: { hull: '#3a2416', deck: '#8a6a40', sail: '#c8b890', sail2: '#6a3a1a', flag: '#6a3a1a' }
  });
  Object.assign(G.BOSSES, {
    saskia: { name: 'Saskia Vane', look: 'saskia', hp: 760, spd: 118, dmg: 14, moves: ['shoot', 'slash', 'leap', 'shoot'], p2: ['shoot', 'slash', 'leap', 'rain', 'summon', 'charge'], minion: 'moschettiere', faction: 'requiem' },
    bram: { name: 'Bram l\'Arpione', look: 'bram', hp: 600, spd: 86, dmg: 16, moves: ['slash', 'charge', 'spear'], p2: ['slash', 'charge', 'spear', 'leap', 'spin'], minion: 'spadaccino', faction: 'balenieri' },
    fenn: { name: 'Dottor Fenn', look: 'fenn', hp: 800, spd: 110, dmg: 15, moves: ['slash', 'bombs', 'shoot', 'leap'], p2: ['slash', 'bombs', 'rain', 'summon', 'leap'], minion: 'cacciatore', faction: 'corona' },
    negriero: { name: 'Mastro Krell', look: 'negriero', hp: 420, spd: 84, dmg: 15, moves: ['slash', 'charge', 'shoot'], p2: ['slash', 'charge', 'shoot', 'summon', 'spin'], minion: 'bruto', faction: 'negrieri' }
  });
  G.LOOKS.negriero = L({ skin: '#d8a888', hair: '#3a2a1a', hairStyle: 'bald', beard: '#3a2a1a', hat: 'tricorn', hatColor: '#3a2a1a', hatBand: '#8a6a2a', coat: '#6a3a1a', trim: '#c8a050', coatLong: true, shirt: '#d8ccb0', pants: '#3a2a1a', boots: '#1a1410', belt: '#8a6a2a', buckle: '#c8a050', weapon: 'saber', scar: true, scale: 1.3, wide: true });
  G.LOOKS.schiavoT = L({ skin: '#7b4b2e', hair: '#1a1210', hairStyle: 'short', coat: '#8a7a5a', bare: true, pants: '#5a4a3a', boots: '#3a2a1a' });

  Object.assign(G.SPEAKERS, {
    ivanCap: { name: 'Ivan Korsak', look: 'ivanCap' },
    grimm: { name: 'Grimm il Segugio', look: 'grimm' }, ortega: { name: 'Ammiraglio Ortega', look: 'ortega' },
    lev: { name: 'Lev Korsak', look: 'lev' }, saskia: { name: 'Saskia Vane', look: 'saskia' },
    bram: { name: 'Bram l\'Arpione', look: 'bram' }, fenn: { name: 'Dottor Fenn', look: 'fenn' },
    popolano: { name: 'Pescatore', look: 'popolano' }, negriero: { name: 'Mastro Krell', look: 'negriero' }, schiavoT: { name: 'Prigioniero', look: 'schiavoT' }, ufficialeM: { name: 'Ufficiale della Marina', look: 'ufficialeM' }
  });

  // ---------------- boss ----------------
  Object.assign(G.BOSSES, {
    grimm: { name: 'Grimm il Segugio', look: 'grimm', hp: 680, spd: 104, dmg: 15, moves: ['slash', 'shoot', 'charge', 'leap'], p2: ['slash', 'shoot', 'charge', 'leap', 'summon', 'bombs'], minion: 'cacciatore', faction: 'cacciatori' },
    capitanoM: { name: 'Capitano Hale', look: 'ufficialeM', hp: 360, spd: 90, dmg: 14, moves: ['slash', 'shoot', 'charge'], p2: ['slash', 'shoot', 'charge', 'summon', 'spin'], minion: 'fuciliere', faction: 'marina' }
  });
})(window.G);
