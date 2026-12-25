/* shipyard.js — la nave del Capitolo II costruita da Ivan: pezzi, costi (dobloni + materiali + progetti),
   statistiche in battaglia e aspetto. L'interfaccia del cantiere è in covo.js, il disegno in art-ships.js. */
(function (G) {
  const Y = G.Yard = {};

  Y.MATS = {
    legno: { name: 'Legname', ico: '#a8784a' },
    ferro: { name: 'Ferro', ico: '#9aa0a8' },
    tela: { name: 'Tela', ico: '#efe6d2' },
    polvere: { name: 'Polvere da sparo', ico: '#3a3a40' }
  };

  // progetti: si trovano nei livelli e sbloccano i pezzi migliori
  Y.BLUEPRINTS = {
    rovere: 'Scafo in rovere', ferro: 'Scafo rinforzato in ferro', corazza: 'Scafo corazzato',
    albero3: 'Terzo albero (galeone)', carronata: 'Carronate', mortaio: 'Mortai',
    catena: 'Palle incatenate', mitraglia: 'Mitraglia', fuoco: 'Palle incendiarie',
    rostro: 'Rostro di prua', poppa: 'Cannone di poppa'
  };

  // ---- pezzi a livelli ----
  Y.HULLS = [
    { name: 'Quercia', desc: 'Legno robusto ma comune.', hp: 1, armor: 0 },
    { name: 'Rovere', desc: 'Più fasciame, più struttura.', hp: 1.3, armor: 0.05, bp: 'rovere', cost: { c: 220, legno: 8 } },
    { name: 'Rinforzato in ferro', desc: 'Lamiere sulle murate: le palle rimbalzano.', hp: 1.55, armor: 0.14, bp: 'ferro', cost: { c: 480, legno: 4, ferro: 10 } },
    { name: 'Corazzato', desc: 'Una fortezza galleggiante. Un po\' più lenta.', hp: 1.85, armor: 0.26, spd: -0.06, bp: 'corazza', cost: { c: 950, ferro: 18 } }
  ];
  Y.MASTS = [null,
    { name: 'Sloop', len: 48, beam: 16, hp: 120, spd: 88, turn: 1.8, guns: 3 },
    { name: 'Brigantino', len: 60, beam: 19, hp: 170, spd: 92, turn: 1.62, guns: 4, cost: { c: 300, legno: 8, tela: 4 } },
    { name: 'Galeone', len: 76, beam: 24, hp: 240, spd: 96, turn: 1.45, guns: 6, bp: 'albero3', cost: { c: 650, legno: 14, tela: 8 } }
  ];
  Y.SAILS = [
    { name: 'Tela grezza' },
    { name: 'Tela doppia', cost: { c: 140, tela: 4 } },
    { name: 'Vele di seta', cost: { c: 300, tela: 7 } },
    { name: 'Vele da regata', cost: { c: 520, tela: 10, legno: 3 } }
  ];
  Y.gunCost = (n) => ({ c: 110 + n * 45, ferro: 2 + Math.floor(n / 2), polvere: 2 });
  Y.SAILORS = [
    { name: 'Nessuno' },
    { name: '4 marinai', cost: { c: 150 } },
    { name: '8 marinai', cost: { c: 320 } },
    { name: '12 marinai', cost: { c: 560 } }
  ];

  // ---- pezzi a scelta (si sbloccano una volta, poi si scelgono gratis) ----
  Y.GUNTYPES = {
    colubrina: { name: 'Colubrine', desc: 'Lungo raggio, danno medio.', dmg: 12, life: 1.45, sp: 250, reload: 1.8 },
    carronata: { name: 'Carronate', desc: 'Corte ma devastanti da vicino.', dmg: 21, life: 0.72, sp: 225, reload: 2.0, bp: 'carronata', cost: { c: 350, ferro: 8, polvere: 3 } },
    mortaio: { name: 'Mortai', desc: 'Tiro a parabola che esplode ad area.', dmg: 15, life: 1.1, sp: 175, reload: 2.5, aoe: 28, bp: 'mortaio', cost: { c: 520, ferro: 10, polvere: 6 } }
  };
  Y.AMMO = {
    palla: { name: 'Palle', desc: 'Danno pieno.', col: '#141418' },
    catena: { name: 'Catene', desc: 'Meno danno, ma strappano le vele: il nemico rallenta.', col: '#6a6a72', bp: 'catena', cost: { c: 220, ferro: 4 } },
    mitraglia: { name: 'Mitraglia', desc: 'Una rosa di pallini: tanti colpi piccoli.', col: '#8a7a5a', bp: 'mitraglia', cost: { c: 260, ferro: 3, polvere: 3 } },
    fuoco: { name: 'Incendiarie', desc: 'Danno che continua a bruciare.', col: '#ff6a1a', bp: 'fuoco', cost: { c: 380, polvere: 6, tela: 2 } }
  };
  Y.BOWS = {
    none: { name: 'Prua liscia', desc: 'Nessun bonus.' },
    sirena: { name: 'Polena: Sirena', desc: 'Furia +50% più in fretta.', cost: { c: 260, legno: 4 } },
    drago: { name: 'Polena: Drago', desc: 'Cannoni +12% di danno.', cost: { c: 320, legno: 4, ferro: 2 } },
    orso: { name: 'Polena: Orso', desc: 'Struttura +15%.', cost: { c: 320, legno: 6 } },
    rostro: { name: 'Rostro', desc: 'Sperona le navi nemiche a tutta velocità.', bp: 'rostro', cost: { c: 450, ferro: 10 } }
  };
  Y.STERNS = {
    none: { name: 'Nessuno', desc: 'La poppa è scoperta.' },
    cannone: { name: 'Cannone di poppa', desc: 'Spara anche all\'indietro a ogni bordata.', bp: 'poppa', cost: { c: 300, ferro: 5, polvere: 2 } },
    mortaio: { name: 'Mortaio di poppa', desc: 'Lascia una bomba ad area dietro la nave.', bp: 'mortaio', cost: { c: 420, ferro: 6, polvere: 4 } }
  };

  // ---- aspetto (gratis: lo fa Ivan) ----
  Y.HULL_COLORS = ['#24161a', '#4a2a1a', '#6b4a2e', '#1e2a3a', '#3a1418', '#2a3a2a', '#d8ccb0', '#141418'];
  Y.SAIL_COLORS = ['#1c1a22', '#e6dcc2', '#b3202a', '#1e3a78', '#2a5a3a', '#d4a640', '#5a2a5a', '#f4f4f4'];
  Y.TRIM_COLORS = ['#f2c14e', '#c0c4cc', '#b3202a', '#4ad0c8', '#e6dcc2', '#141418'];
  Y.PATTERNS = { plain: 'Tinta unita', stripes: 'Strisce', band: 'Fascia', skull: 'Teschio', cross: 'Croce' };
  Y.EMBLEMS = { teschio: 'Teschio', sciabole: 'Sciabole', corvo: 'Corvo', kraken: 'Kraken', stella: 'Stella del Nord' };

  Y.fresh = function () {
    return {
      name: 'Leviatana', hull: 0, masts: 2, sails: 0, guns: 2, sailors: 0,
      gun: 'colubrina', guntypes: ['colubrina'], ammo: ['palla'],
      bow: 'none', bows: ['none'], stern: 'none', sterns: ['none'],
      col: { hull: '#24161a', sail: '#1c1a22', sail2: '#b3202a', trim: '#f2c14e' },
      pattern: 'band', emblem: 'teschio'
    };
  };
  Y.fix = function (s) {
    const f = Y.fresh(); if (!s) return f;
    const o = Object.assign(f, s); o.col = Object.assign(Y.fresh().col, s.col || {});
    o.guns = Math.min(o.guns, Y.MASTS[o.masts].guns);
    return o;
  };

  // ---- costi ----
  Y.canPay = function (cost) {
    const d = G.Save.data; if (!cost) return true;
    if ((cost.c || 0) > d.coins) return false;
    for (const k in Y.MATS) if ((cost[k] || 0) > (d.mats[k] || 0)) return false;
    return true;
  };
  Y.pay = function (cost) {
    const d = G.Save.data; d.coins -= cost.c || 0;
    for (const k in Y.MATS) d.mats[k] -= cost[k] || 0;
  };
  // sconto di Ivan: maestro d'ascia, sa dove risparmiare
  Y.disc = (cost) => { if (!cost) return cost; const o = {}; for (const k in cost) o[k] = k === 'c' ? Math.round(cost[k] * 0.9) : cost[k]; return o; };
  Y.hasBp = (bp) => !bp || (G.Save.data.bps || []).includes(bp);
  Y.costText = function (cost) {
    if (!cost) return 'gratis';
    const out = []; if (cost.c) out.push(cost.c + ' dobloni');
    for (const k in Y.MATS) if (cost[k]) out.push(cost[k] + ' ' + Y.MATS[k].name.toLowerCase());
    return out.join(' · ');
  };

  // ---- statistiche finali per la battaglia navale ----
  Y.stats = function (s) {
    s = Y.fix(s);
    const M = Y.MASTS[s.masts], H = Y.HULLS[s.hull], GT = Y.GUNTYPES[s.gun] || Y.GUNTYPES.colubrina;
    const d = (G.Save.data && G.Save.data.crewLv) || {};
    const dmgMul = (1 + 0.05 * s.guns) * (s.bow === 'drago' ? 1.12 : 1) * (1 + 0.03 * ((d.kolya || 1) - 1));
    return {
      name: s.name, kind: M.name, len: M.len, beam: M.beam, masts: s.masts, guns: s.guns,
      hp: Math.round(M.hp * H.hp * (s.bow === 'orso' ? 1.15 : 1)),
      spd: M.spd * (1 + 0.08 * s.sails + (H.spd || 0)), turn: M.turn * (1 + 0.06 * s.sails),
      dmg: GT.dmg * dmgMul, reload: GT.reload * (1 - 0.05 * s.sailors),
      ballLife: GT.life, ballSp: GT.sp, aoe: GT.aoe || 0, gunType: s.gun,
      armor: H.armor, repair: [0, 0.6, 1.2, 1.9][s.sailors] || 0,
      furiaMul: s.bow === 'sirena' ? 1.5 : 1, ram: s.bow === 'rostro' ? 34 + s.masts * 8 : 0, stern: s.stern,
      ammo: s.ammo.slice(),
      // per il disegno
      hull: s.col.hull, deck: s.col.hull === '#d8ccb0' ? '#b8885a' : '#a8784a', sail: s.col.sail, sail2: s.col.sail2, trim: s.col.trim,
      flag: '#141418', pattern: s.pattern, emblem: s.emblem, bowFig: s.bow, plates: s.hull >= 2, sternGun: s.stern !== 'none'
    };
  };
})(window.G);
