/* enemies.js — fazioni (aspetto), tipi di nemici a piedi e boss */
(function (G) {
  G.FACTIONS = {
    guardie: { name: 'Corona', skins: ['#f0c8a8', '#e0b090', '#c89070'],
      look: { hair: '#3a2a1a', hat: 'tricorn', hatColor: '#14244a', hatBand: '#d4a640', coat: '#1e3a78', trim: '#d4a640', shirt: '#f4f4f4', pants: '#e8e4d8', boots: '#141414', belt: '#f4f4f4', buckle: '#d4a640', shield: '#2a4a8a' } },
    contrabbandieri: { name: 'Contrabbandieri', skins: ['#e0a676', '#c8905a', '#a8703a'],
      look: { hair: '#4a2e1a', hat: 'bandana', hatColor: '#6a7a3a', coat: '#6b4a2e', shirt: '#c8b890', pants: '#3a3028', boots: '#2a1c12', belt: '#2a1c12', buckle: '#888888', shield: '#6a4a2a' } },
    prigione: { name: 'Carcerieri', skins: ['#e8c0a0', '#d0a070'],
      look: { hat: 'helm', hatColor: '#9aa0a8', coat: '#4a4a56', shirt: '#8a8a96', pants: '#2a2a30', boots: '#18181c', belt: '#3a2a20', buckle: '#aaaaaa', shield: '#7a808a' } },
    mercato: { name: 'Tagliagole di Qasr', skins: ['#c88a5a', '#a86a3a', '#8a5030'],
      look: { hat: 'scarf', hatColor: '#efe6d4', coat: '#c8a070', shirt: '#efe6d4', sash: '#7a2a4a', pants: '#5a4030', boots: '#3a2818', shield: '#8a6a3a' } },
    scarlatte: { name: 'Sorelle Scarlatte', skins: ['#f0c4a0', '#e0a880'],
      look: { hair: '#2a1010', hairStyle: 'long', hat: 'bandana', hatColor: '#7a0e18', coat: '#a01c28', shirt: '#f0e0d0', pants: '#2a1418', boots: '#140a0c', shield: '#7a0e18' } },
    mangiateste: { name: 'Mangiateste', skins: ['#6e4026', '#7a4a2a', '#5e3620'],
      look: { hat: 'skull', hatColor: '#e8e0c8', bare: true, paint: '#d8d0b0', coat: '#7a4a2a', pants: '#5a7a2a', boots: null, belt: '#5a3a1a', shield: '#7a5a2a' } },
    scheletri: { name: 'Annegati', skins: ['#e6dfc8'],
      look: { skeleton: true, hat: 'bandana', hatColor: '#4a2a30', coat: '#3a3640', shirt: '#5a5260', pants: '#2a2630', boots: '#1a181e', belt: '#2a2018', shield: '#4a4a50' } },
    barone: { name: 'Uomini del Barone', skins: ['#f0c8a8', '#e8b898'],
      look: { hair: '#d8c8a0', beard: '#d8c8a0', hat: 'fur', hatColor: '#e8eef2', coat: '#8aa0b4', fur: '#e8eef2', shirt: '#3a4a5a', pants: '#3a3a4a', boots: '#2a2a34', shield: '#5a7a9a' } },
    requiem: { name: 'Ciurma del Requiem', skins: ['#bdb4ae', '#a8a09a'],
      look: { hair: '#cccccc', hat: 'tricorn', hatColor: '#0a0a0e', hatBand: '#c0c4cc', coat: '#17171e', shirt: '#3a0a10', pants: '#0e0e12', boots: '#060608', mask: '#9aa0aa', shield: '#2a2a32' } }
  };

  G.ENEMY_TYPES = {
    spadaccino: { name: 'Spadaccino', hp: 26, spd: 74, dmg: 9, reach: 20, windup: 0.42, atk: 0.22, recover: 0.5, cd: 0.7, weapon: 'saber', sight: 175, coins: 2 },
    moschettiere: { name: 'Moschettiere', hp: 20, spd: 56, dmg: 9, ranged: true, weapon: 'musket', range: 240, keep: 120, aim: 0.75, cd: 1.9, sight: 240, coins: 3 },
    bruto: { name: 'Bruto', hp: 70, spd: 46, dmg: 18, reach: 30, windup: 0.72, atk: 0.3, recover: 0.85, cd: 1, weapon: 'club', scale: 1.35, armor: true, bare: true, sight: 165, coins: 6, w: 14, h: 30 },
    scudiero: { name: 'Scudiero', hp: 40, spd: 60, dmg: 11, reach: 22, windup: 0.46, atk: 0.22, recover: 0.55, cd: 0.8, weapon: 'sword', shield: true, sight: 175, coins: 4 },
    selvaggio: { name: 'Selvaggio', hp: 24, spd: 98, dmg: 10, leap: true, weapon: 'spear', sight: 195, cd: 1.1, coins: 2 },
    bombarolo: { name: 'Bombarolo', hp: 20, spd: 52, dmg: 15, bomber: true, keep: 130, cd: 2.4, aim: 0.5, weapon: null, sight: 225, coins: 3 }
  };

  G.makeEnemyLook = function (faction, type, rnd) {
    const F = G.FACTIONS[faction] || G.FACTIONS.contrabbandieri;
    const T = G.ENEMY_TYPES[type];
    const r = rnd || Math.random;
    const L = Object.assign({ skin: '#e0a676', hair: '#2a1a10', hairStyle: 'short', hat: 'none', coat: '#6b4a2e', shirt: '#e8dcc0', pants: '#3a3028', boots: '#2a1c12', belt: '#2a1c12', buckle: '#aaaaaa', eye: '#1a1010' }, F.look);
    L.skin = F.skins[Math.floor(r() * F.skins.length)];
    if (F.look.skeleton) L.skin = '#e6dfc8';
    if (!L.boots) L.boots = L.skin;
    L.weapon = T.weapon; L.weapon2 = null;
    if (T.scale) L.scale = T.scale;
    if (T.bare) { L.bare = true; L.vest = !F.look.bare; L.wide = true; if (L.hat === 'tricorn') L.hat = 'bandana'; }
    if (T.shield) L.shield = F.look.shield || '#6a4a2a'; else L.shield = null;
    if (type === 'bombarolo') { L.hat = L.hat === 'skull' ? 'skull' : 'bandana'; L.hatColor = L.hatColor || '#5a2a1a'; }
    if (r() < 0.35 && !L.skeleton && L.hat !== 'skull') L.beard = L.hair;
    return L;
  };

  // mosse disponibili: slash, charge, leap, shoot, bombs, spear, summon, spin, rain
  G.BOSSES = {
    duarte: { name: 'Capitano Duarte', look: 'duarte', hp: 300, spd: 84, dmg: 13, moves: ['slash', 'shoot', 'charge'], p2: ['slash', 'shoot', 'charge', 'summon', 'spin'], minion: 'moschettiere', faction: 'guardie' },
    boia: { name: 'Il Boia di Ferroluce', look: 'boia', hp: 380, spd: 70, dmg: 15, moves: ['slash', 'charge', 'leap'], p2: ['slash', 'charge', 'leap', 'summon'], minion: 'spadaccino', faction: 'prigione' },
    tobias: { name: 'Tobias "Bombarda" Krell', look: 'tobias', scale: 1.45, hp: 340, spd: 74, dmg: 12, moves: ['slash', 'charge', 'leap'], p2: ['slash', 'charge', 'leap', 'slash'], yield: true },
    vance: { name: 'Ammiraglio Vance', look: 'vance', hp: 460, spd: 82, dmg: 14, moves: ['slash', 'shoot', 'summon', 'slash'], p2: ['slash', 'shoot', 'charge', 'summon', 'spin'], minion: 'moschettiere', faction: 'guardie' },
    rubina: { name: 'Rubina', look: 'rubina', hp: 200, spd: 96, dmg: 12, moves: ['slash', 'charge'], p2: ['slash', 'charge', 'spin'] },
    corallina: { name: 'Corallina', look: 'corallina', hp: 175, spd: 86, dmg: 11, moves: ['shoot', 'leap'], p2: ['shoot', 'leap', 'shoot'] },
    cremisi: { name: 'Cremisi', look: 'cremisi', hp: 185, spd: 102, dmg: 11, moves: ['bombs', 'slash'], p2: ['bombs', 'slash', 'spin'] },
    re: { name: 'Re dei Mangiateste', look: 're', hp: 640, spd: 82, dmg: 17, moves: ['slash', 'leap', 'spear', 'summon'], p2: ['slash', 'leap', 'spear', 'summon', 'charge'], minion: 'selvaggio', faction: 'mangiateste' },
    barone: { name: 'Barone Ghiaccio', look: 'barone', hp: 780, spd: 74, dmg: 18, moves: ['slash', 'charge', 'rain', 'leap'], p2: ['slash', 'charge', 'rain', 'leap', 'summon'], minion: 'bruto', faction: 'barone' },
    morgrave: { name: 'Morgrave il Senza Volto', look: 'morgrave', hp: 1150, spd: 98, dmg: 18, moves: ['slash', 'charge', 'shoot', 'spin', 'leap'], p2: ['slash', 'charge', 'shoot', 'spin', 'summon', 'rain'], minion: 'spadaccino', faction: 'requiem' }
  };
})(window.G);
