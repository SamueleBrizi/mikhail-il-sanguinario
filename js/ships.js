/* ships.js — navi del giocatore (3 livelli) e navi nemiche, colori per fazione, miglioramenti */
(function (G) {
  G.PLAYER_SHIPS = [null,
    { name: 'Gabbiano Storto', kind: 'Sloop', len: 42, beam: 15, hp: 100, spd: 82, turn: 1.75, guns: 1, masts: 1, hull: '#7a5232', deck: '#b8895a', sail: '#e6dcc2', sail2: '#b8a888', patch: true },
    { name: 'Vedova Rossa', kind: 'Brigantino', len: 56, beam: 18, hp: 170, spd: 90, turn: 1.6, guns: 2, masts: 2, hull: '#4a2a1a', deck: '#a87a4c', sail: '#b3202a', sail2: '#f2e4c4' },
    { name: 'Leviatana', kind: 'Galeone', len: 72, beam: 24, hp: 260, spd: 96, turn: 1.45, guns: 3, masts: 3, hull: '#24161a', deck: '#8a6440', sail: '#1c1a22', sail2: '#b3202a', trim: '#f2c14e' }
  ];

  G.ENEMY_SHIPS = {
    sloop: { name: 'Sloop', len: 40, beam: 14, hp: 60, spd: 72, turn: 1.5, guns: 1, masts: 1, reload: 2.5, coins: 12 },
    brig: { name: 'Brigantino', len: 54, beam: 18, hp: 125, spd: 64, turn: 1.2, guns: 2, masts: 2, reload: 2.6, coins: 22 },
    frigate: { name: 'Fregata', len: 66, beam: 22, hp: 230, spd: 56, turn: 1.0, guns: 3, masts: 3, reload: 2.8, coins: 40 },
    scarlet: { name: 'Gemella Scarlatta', len: 44, beam: 14, hp: 85, spd: 92, turn: 1.9, guns: 1, masts: 2, reload: 2.0, coins: 20 },
    requiem: { name: 'Il Requiem', len: 98, beam: 30, hp: 1100, spd: 54, turn: 0.8, guns: 5, masts: 3, reload: 2.4, coins: 200, boss: true }
  };

  G.SHIP_COLORS = {
    guardie: { hull: '#5a3a22', deck: '#b08a5a', sail: '#f2f2f2', sail2: '#1e3a78', flag: '#1e3a78' },
    contrabbandieri: { hull: '#4a3020', deck: '#9a7a52', sail: '#c8b48a', sail2: '#8a6a4a', flag: '#2a2a2a' },
    scarlatte: { hull: '#3a1a14', deck: '#8a5a3a', sail: '#b3202a', sail2: '#ffd0c0', flag: '#b3202a' },
    barone: { hull: '#4a4a50', deck: '#9aa0a8', sail: '#e8f0f6', sail2: '#7a95ad', flag: '#7a95ad' },
    requiem: { hull: '#1a1416', deck: '#4a4044', sail: '#121216', sail2: '#c0c4cc', flag: '#c0c4cc' },
    mangiateste: { hull: '#5a3a1a', deck: '#8a6a3a', sail: '#c8b080', sail2: '#5a7a2a', flag: '#e8e0c8' }
  };

  G.UPGRADES = {
    sails: { name: 'Vele', desc: 'Più veloce e più agile in battaglia.', max: 3 },
    cannons: { name: 'Cannoni', desc: 'Palle più pesanti, ricarica rapida, più bocche da fuoco.', max: 3 },
    hull: { name: 'Scafo', desc: 'Più punti struttura. Regge più bordate.', max: 3 }
  };
  G.upgradeCost = (lv) => 120 + lv * 110;
  G.trainCost = (lv) => Math.round((60 + (lv - 1) * 70) * (G.Save && G.Save.ch === 2 ? 0.85 : 1)); // nel Capitolo II insegna Ivan
  G.maxLv = () => (G.Save && G.Save.ch === 2 ? 9 : 6);

  // statistiche finali della nave del giocatore
  G.playerShip = function (ship) {
    const P = G.PLAYER_SHIPS[ship.tier] || G.PLAYER_SHIPS[1];
    return Object.assign({}, P, {
      hp: Math.round(P.hp * (1 + 0.25 * ship.hull)),
      spd: P.spd * (1 + 0.1 * ship.sails),
      turn: P.turn * (1 + 0.08 * ship.sails),
      guns: P.guns + (ship.cannons >= 2 ? 1 : 0),
      dmg: 13 * (1 + 0.22 * ship.cannons),
      reload: 1.75 * (1 - 0.09 * ship.cannons)
    });
  };
})(window.G);
