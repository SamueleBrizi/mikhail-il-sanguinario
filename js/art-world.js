/* art-world.js — ambientazioni viste dall'alto: temi, pavimenti, muri in prospettiva 3/4, acqua, foreste,
   ostacoli, decorazioni a terra, chiome in primo piano, meteo e luci */
(function (G) {
  const T = 16;
  function R(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(a, b, w, h); }
  function O(x, c, a, b, rx, ry) { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, Math.PI * 2); x.fill(); }

  // muri bassi: si vede oltre e i colpi passano
  G.LOW_WALLS = { water: 1, lava: 1, void: 1 };
  G.PROP_LIGHT = { torch: { r: 72, k: 'flame' }, lamp: { r: 66, c: '#ffc870', k: 'lantern' }, campfire: { r: 96, k: 'flame' }, crystal: { r: 50, k: 'glow' } };

  // ---------------- temi ----------------
  // floor: [principale, variante]; walls: [A, B]; rim: muro a contatto col pavimento; edge: stile ai bordi della mappa
  G.THEMES = {
    port_night: { floor: ['planks', 'cobble'], walls: ['building', 'water'], edge: 1, dark: 0.5, tint: 'rgba(40,30,90,0.16)', props: ['barrel', 'crate', 'lamp', 'cannon', 'barrel'], decals: ['rope', 'crack', 'puddle', 'net', 'plank'], roof: '#3a3448', light: '#ffc060' },
    port_day: { floor: ['planks', 'dirt'], walls: ['building', 'water'], edge: 1, props: ['barrel', 'crate', 'anchor', 'barrel', 'cannon'], decals: ['rope', 'crack', 'plank', 'net'], roof: '#7a3b26' },
    island: { floor: ['sand', 'grass'], walls: ['forest', 'water'], edge: 1, wmix: 0.6, props: ['palm', 'rock', 'bush', 'palm', 'crate'], decals: ['shell', 'flower', 'tuft', 'tuft'] },
    prison: { floor: ['flag', 'cobble'], walls: ['stone', 'stone'], dark: 0.34, weather: 'rain', square: 1, props: ['torch', 'barrel', 'cage', 'crate'], decals: ['crack', 'chain', 'puddle', 'bones', 'straw'] },
    fort: { floor: ['grass', 'flag'], walls: ['stone', 'forest'], props: ['cannon', 'crate', 'barrel', 'flagpole', 'bush'], decals: ['tuft', 'flower', 'crack'] },
    mine: { floor: ['dirt', 'rock'], walls: ['rock', 'rock'], dark: 0.7, weather: 'dust', props: ['beam', 'cart', 'crystal', 'rock', 'lamp'], decals: ['rail', 'crack', 'stone', 'stone'], light: '#ffb060' },
    deck_day: { floor: ['deck', 'deck'], walls: ['water', 'water'], rim: 'hull', square: 1, props: ['barrel', 'cannon', 'crate', 'rope'], decals: ['rope', 'hatch', 'plank'] },
    deck_dusk: { floor: ['deck', 'deck'], walls: ['water', 'water'], rim: 'hull', square: 1, tint: 'rgba(255,110,60,0.14)', props: ['barrel', 'cannon', 'crate'], decals: ['rope', 'hatch'] },
    desert: { floor: ['sandtile', 'sand'], walls: ['building', 'sandstone'], roof: '#c87a4a', square: 1, tint: 'rgba(255,150,60,0.08)', props: ['pot', 'palm', 'crate', 'awning'], decals: ['rug', 'crack', 'pot2'] },
    desert_night: { floor: ['sandtile', 'sand'], walls: ['building', 'sandstone'], roof: '#8a4a3a', square: 1, dark: 0.45, tint: 'rgba(30,40,110,0.18)', props: ['pot', 'lamp', 'awning', 'crate'], decals: ['rug', 'crack'], light: '#ffc060' },
    temple: { floor: ['templetile', 'templetile'], walls: ['temple', 'water'], wmix: 0.62, dark: 0.42, weather: 'bubbles', tint: 'rgba(0,120,120,0.14)', props: ['column', 'statue', 'crystal', 'weed'], decals: ['weed', 'crack', 'shell'], light: '#6af0e0', bossProp: 'column' },
    jungle: { floor: ['grass', 'dirt'], walls: ['forest', 'forest'], props: ['palm', 'bush', 'rock', 'totem'], decals: ['flower', 'tuft', 'fern', 'tuft'], weather: 'leaves' },
    jungle_dusk: { floor: ['grass', 'dirt'], walls: ['forest', 'forest'], dark: 0.4, tint: 'rgba(255,90,40,0.12)', weather: 'fireflies', props: ['totem', 'torch', 'bush', 'campfire'], decals: ['bones', 'fern', 'tuft', 'skull'] },
    graveyard: { floor: ['sand2', 'planks'], walls: ['wreck', 'water'], edge: 1, dark: 0.36, weather: 'fog', props: ['mast', 'barrel', 'rock'], decals: ['bones', 'skull', 'plank', 'rope'] },
    beach_night: { floor: ['sand', 'grass'], walls: ['forest', 'water'], edge: 1, dark: 0.55, tint: 'rgba(20,30,90,0.2)', props: ['palm', 'campfire', 'rock'], decals: ['shell', 'tuft'] },
    volcano: { floor: ['ash', 'rock'], walls: ['rock', 'lava'], wmix: 0.5, dark: 0.22, weather: 'embers', tint: 'rgba(255,60,20,0.1)', props: ['rock', 'deadtree', 'skull'], decals: ['bones', 'crack', 'ember', 'ember'], light: '#ff7a2a', bossProp: 'rock' },
    ice: { floor: ['snow', 'ice'], walls: ['icewall', 'water'], edge: 1, weather: 'snow', props: ['pine', 'rock', 'crate', 'pine'], decals: ['crack', 'tuft', 'stone'] },
    ice_night: { floor: ['snow', 'cobble'], walls: ['building', 'icewall'], roof: '#5a6a84', dark: 0.5, weather: 'snow', tint: 'rgba(40,80,160,0.16)', props: ['lamp', 'pine', 'barrel', 'crate'], decals: ['crack', 'stone'] },
    ice_deck: { floor: ['deck', 'deck'], walls: ['water', 'water'], rim: 'hull', square: 1, dark: 0.45, weather: 'snow', tint: 'rgba(40,80,160,0.16)', props: ['barrel', 'lamp', 'cannon', 'crate'], decals: ['rope', 'hatch'] },
    ice_fort: { floor: ['ice', 'flag'], walls: ['icewall', 'icewall'], square: 1, weather: 'snow', props: ['torch', 'crate', 'flagpole', 'pine'], decals: ['crack', 'stone'], bossProp: 'column' },
    abyss: { floor: ['darktile', 'rock'], walls: ['dark', 'void'], wmix: 0.5, dark: 0.55, weather: 'motes', tint: 'rgba(90,0,140,0.14)', props: ['crystal', 'statue', 'column', 'skull'], decals: ['crack', 'bones', 'rune'], light: '#b070ff', bossProp: 'column' },
    abyss_isle: { floor: ['rock', 'sand2'], walls: ['rock', 'water'], edge: 1, dark: 0.42, weather: 'rain', tint: 'rgba(90,0,140,0.12)', props: ['rock', 'skull', 'crystal', 'deadtree'], decals: ['bones', 'crack', 'stone'], light: '#b070ff' },
    req_deck: { floor: ['deckdark', 'deckdark'], walls: ['water', 'water'], rim: 'hull', square: 1, dark: 0.45, weather: 'rain', props: ['barrel', 'lamp', 'cannon', 'crate'], decals: ['rope', 'hatch', 'bones'], light: '#c0c4ff' }
  };
  // colore del mare per i temi con acqua
  const WATER = { deep: '#14466e', mid: '#1d6a96', near: '#3aa0c0', foam: '#e6f6fa' };
  const WATER_N = { deep: '#0a1a38', mid: '#122a54', near: '#24507a', foam: '#b8d8f0' };

  // ---------------- pavimenti ----------------
  const FL = {
    planks: { base: '#6b4a2e', dots: ['#7a5636', '#5e4028'], planks: 1, line: '#4a321e' },
    deck: { base: '#a8784a', dots: ['#b8885a', '#9a6a40'], planks: 1, line: '#7a5430' },
    deckdark: { base: '#4a3a34', dots: ['#5a4840', '#3e302a'], planks: 1, line: '#2e221e' },
    cobble: { base: '#4e4a44', cobble: 1 },
    flag: { base: '#5a5a62', dots: ['#62626a', '#52525a'], grid: 8, gridc: '#46464e' },
    dirt: { base: '#6a5034', dots: ['#7a5e3e', '#5a4228', '#806444'] },
    grass: { base: '#4a8a34', dots: ['#5a9c3e', '#3e7a2c', '#68aa48'], blades: '#7cc050' },
    sand: { base: '#e0c88a', dots: ['#ecd69a', '#d2b878', '#f2e0aa'] },
    sand2: { base: '#7a7462', dots: ['#868070', '#6a6454'] },
    sandtile: { base: '#d8b078', dots: ['#e0bc86', '#c8a068'], grid: 8, gridc: '#b89058' },
    rock: { base: '#4a4650', dots: ['#56525c', '#3e3a44', '#5e5a66'] },
    ash: { base: '#3a3434', dots: ['#463e3e', '#2e2828', '#5a3a2a'] },
    snow: { base: '#e4ecf4', dots: ['#f4f8fc', '#d0dcea', '#c4d2e2'] },
    ice: { base: '#a8d0e8', dots: ['#c0e0f4', '#94bcd8'], cracks: 1 },
    templetile: { base: '#3e6a64', dots: ['#4a7870', '#345a54'], grid: 16, gridc: '#2a4e48', moss: '#4a8a5a' },
    darktile: { base: '#2a2036', dots: ['#342842', '#221a2c'], grid: 16, gridc: '#1a1424' }
  };
  function drawFloor(x, px, py, k, r) {
    const f = FL[k] || FL.dirt;
    R(x, f.base, px, py, T, T);
    if (f.cobble) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { R(x, G.shade(f.base, (r() - 0.5) * 0.3), px + i * 4 + (j % 2 ? 2 : 0) - 1, py + j * 4, 3, 3); } return; }
    for (let i = 0; i < 10; i++) R(x, f.dots[Math.floor(r() * f.dots.length)], px + Math.floor(r() * 16), py + Math.floor(r() * 16), 1 + (r() < 0.3 ? 1 : 0), 1);
    if (f.planks) { for (let g = 0; g < T; g += 4) R(x, f.line, px, py + g + 3, T, 1); R(x, f.line, px + Math.floor(r() * 14) + 1, py + Math.floor(r() * 4) * 4, 1, 3); R(x, '#2a1a10', px + 2, py + 1, 1, 1); }
    if (f.grid) { x.fillStyle = f.gridc; for (let g = 0; g < T; g += f.grid) { x.fillRect(px + g, py, 1, T); x.fillRect(px, py + g, T, 1); } }
    if (f.blades) for (let i = 0; i < 3; i++) R(x, f.blades, px + Math.floor(r() * 15), py + Math.floor(r() * 14), 1, 2);
    if (f.cracks && r() < 0.3) { let cx = px + 3 + Math.floor(r() * 10), cy = py + 3 + Math.floor(r() * 10); x.fillStyle = 'rgba(255,255,255,0.6)'; for (let k2 = 0; k2 < 6; k2++) { x.fillRect(cx, cy, 1, 1); cx += Math.round(r() * 2 - 1); cy += 1; } }
    if (f.moss && r() < 0.3) { R(x, f.moss, px + Math.floor(r() * 10), py + Math.floor(r() * 10), 4, 3); }
  }

  // ---------------- muri (prospettiva 3/4) ----------------
  const WS = {
    stone: { top: '#3a3a44', face: '#6a6a76', line: '#52525c', brick: 1 },
    sandstone: { top: '#8a5a32', face: '#d0a068', line: '#b08050', brick: 1 },
    temple: { top: '#1e3e3a', face: '#4a7a70', line: '#3a625a', brick: 1, moss: '#4a9a5a' },
    icewall: { top: '#7a9ab4', face: '#c8e4f4', line: '#a0c4dc', rough: 1 },
    rock: { top: '#2a2630', face: '#5a5460', line: '#46404c', rough: 1 },
    dark: { top: '#140e1c', face: '#3a2a4a', line: '#2a1e38', brick: 1, rune: '#a060ff' },
    hull: { top: '#4a2e1a', face: '#7a4e2c', line: '#5a3a20', plank: 1, rail: '#3a2414' },
    wreck: { top: '#2a2420', face: '#4e4238', line: '#3a3028', plank: 1 }
  };
  function wallFace(x, px, py, w, r, faceBelow) {
    if (!faceBelow) {
      R(x, w.top, px, py, T, T);
      for (let i = 0; i < 5; i++) R(x, G.shade(w.top, 0.1), px + Math.floor(r() * 15), py + Math.floor(r() * 15), 1, 1);
      if (w.rail) { R(x, w.rail, px, py + 6, T, 2); }
      return;
    }
    R(x, w.top, px, py, T, 5); R(x, G.shade(w.top, 0.2), px, py, T, 1);
    R(x, w.face, px, py + 5, T, 11); R(x, G.shade(w.face, 0.22), px, py + 5, T, 1);
    if (w.brick) { for (let j = 0; j < 3; j++) { R(x, w.line, px, py + 8 + j * 3, T, 1); const off = j % 2 ? 4 : 0; for (let i = off; i < T; i += 8) R(x, w.line, px + i, py + 5 + j * 3, 1, 3); } }
    else if (w.rough) { for (let i = 0; i < 10; i++) R(x, r() < 0.5 ? w.line : G.shade(w.face, 0.12), px + Math.floor(r() * 15), py + 6 + Math.floor(r() * 9), 2, 1); }
    else if (w.plank) { for (let j = 0; j < 3; j++) R(x, w.line, px, py + 8 + j * 3, T, 1); R(x, '#2a1a10', px + 3, py + 9, 1, 1); R(x, '#2a1a10', px + 12, py + 12, 1, 1); }
    if (w.moss && r() < 0.4) R(x, w.moss, px + Math.floor(r() * 10), py + 5, 4, 2 + Math.floor(r() * 3));
    if (w.rune && r() < 0.18) { R(x, w.rune, px + 6, py + 8, 3, 1); R(x, w.rune, px + 7, py + 8, 1, 4); }
    R(x, 'rgba(0,0,0,0.35)', px, py + 15, T, 1);
  }
  function building(x, px, py, roof, r, faceBelow, th) {
    if (!faceBelow) {
      R(x, roof, px, py, T, T);
      for (let j = 1; j < T; j += 3) R(x, G.shade(roof, -0.15), px, py + j, T, 1);
      if (r() < 0.06) { R(x, '#3a3030', px + 5, py + 4, 5, 6); R(x, '#5a4a4a', px + 5, py + 4, 5, 1); if (th.dark) R(x, 'rgba(200,200,200,0.25)', px + 6, py + 1, 2, 3); }
      return;
    }
    R(x, G.shade(roof, -0.3), px, py, T, 3);
    const wall = th.roof === '#e8f2fa' ? '#6a5a4a' : th.roof === '#c87a4a' || th.roof === '#8a4a3a' ? '#d8b080' : '#8a7a62';
    R(x, wall, px, py + 3, T, 13); R(x, G.shade(wall, 0.2), px, py + 3, T, 1);
    const lit = th.dark && r() < 0.6;
    R(x, '#1e1a18', px + 4, py + 6, 6, 6); R(x, lit ? '#ffcf6a' : '#3a4a52', px + 5, py + 7, 4, 4); R(x, '#1e1a18', px + 7, py + 7, 1, 4);
    if (r() < 0.25) { R(x, '#3a2a1a', px + 11, py + 8, 4, 8); }
    R(x, 'rgba(0,0,0,0.35)', px, py + 15, T, 1);
  }
  function water(x, px, py, r, depth, night, lava) {
    const P = lava ? { deep: '#8a1a08', mid: '#d84010', near: '#ff8a20', foam: '#ffe070' } : night ? WATER_N : WATER;
    R(x, depth > 3 ? P.deep : depth > 1 ? P.mid : P.near, px, py, T, T);
    for (let i = 0; i < 3; i++) R(x, G.shade(depth > 1 ? P.mid : P.near, 0.15), px + Math.floor(r() * 12), py + Math.floor(r() * 15), 3 + Math.floor(r() * 3), 1);
    if (lava && r() < 0.3) R(x, '#3a0a04', px + Math.floor(r() * 10), py + Math.floor(r() * 10), 5, 3);
  }
  function voidTile(x, px, py, r, depth) {
    R(x, depth > 1 ? '#05030a' : '#100820', px, py, T, T);
    if (r() < 0.3) R(x, '#6a3aa0', px + Math.floor(r() * 15), py + Math.floor(r() * 15), 1, 1);
  }

  // ---------------- ostacoli (sul livello) e chiome (in primo piano) ----------------
  function drawProp(x, ov, k, px, py, r, th) {
    const cx = px + 8, cy = py + 8;
    switch (k) {
      case 'barrel': O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 3, 7, 5); O(x, '#5a3a22', cx, cy, 6.5, 6.5); O(x, '#8a5a34', cx, cy, 5, 5); O(x, '#6a4428', cx, cy, 3, 3); x.strokeStyle = '#2a1a10'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.stroke(); R(x, '#c89a5a', cx - 3, cy - 4, 2, 1); break;
      case 'crate': R(x, 'rgba(0,0,0,0.3)', px + 3, py + 4, 14, 13); R(x, '#5a3a20', px + 1, py + 1, 14, 14); R(x, '#8a5a34', px + 2, py + 2, 12, 9); R(x, '#5a3a20', px + 2, py + 6, 12, 1); R(x, '#a8784a', px + 2, py + 2, 12, 1); R(x, '#6a4428', px + 2, py + 11, 12, 4); break;
      case 'cannon': R(x, 'rgba(0,0,0,0.3)', px + 2, py + 6, 15, 8); R(x, '#4a2e1a', px + 2, py + 4, 11, 9); R(x, '#2a2a30', px + 4, py + 6, 12, 5); R(x, '#5a5a62', px + 4, py + 6, 12, 1); R(x, '#141418', px + 15, py + 7, 1, 3); O(x, '#1a1a1a', px + 4, py + 4, 2, 2); O(x, '#1a1a1a', px + 4, py + 13, 2, 2); break;
      case 'anchor': x.strokeStyle = '#4a4e58'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, py + 2); x.lineTo(cx, py + 13); x.moveTo(cx - 5, py + 5); x.lineTo(cx + 5, py + 5); x.arc(cx, py + 9, 5, 0.2, Math.PI - 0.2); x.stroke(); break;
      case 'rock': O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 3, 8, 6); O(x, '#5a5660', cx, cy + 1, 7.5, 6.5); O(x, '#76727e', cx - 1, cy - 1, 5.5, 4.5); R(x, '#9a96a2', cx - 3, cy - 3, 3, 1); break;
      case 'bush': O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 3, 8, 6); for (const [a, b, s] of [[-3, 1, 5], [3, 1, 5], [0, -3, 5], [0, 2, 5]]) O(x, '#2e6a2a', cx + a, cy + b, s, s); O(x, '#4a9a3e', cx - 1, cy - 2, 3, 3); R(x, '#e84a4a', cx + 2, cy, 1, 1); break;
      case 'column': O(x, 'rgba(0,0,0,0.35)', cx + 3, cy + 4, 8, 6); O(x, G.shade('#6a8a84', -0.3), cx, cy + 2, 7, 6); O(x, '#8aaaa4', cx, cy, 7, 6); O(x, '#a8c8c0', cx - 1, cy - 1, 4, 3); break;
      case 'statue': O(x, 'rgba(0,0,0,0.35)', cx + 3, cy + 4, 8, 6); R(x, '#4a5a5a', px + 1, py + 1, 14, 14); O(x, '#7a8a8a', cx, cy, 5, 5); O(x, '#9aaaaa', cx + 1, cy - 1, 3, 3); R(x, th.light || '#6af0e0', cx + 2, cy - 1, 1, 1); break;
      case 'crystal': { const c = th.light || '#8ae8ff'; O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 3, 6, 4); x.fillStyle = c; x.beginPath(); x.moveTo(cx, py + 1); x.lineTo(cx + 5, cy); x.lineTo(cx, py + 15); x.lineTo(cx - 5, cy); x.fill(); R(x, '#ffffff', cx - 1, cy - 3, 1, 4); break; }
      case 'torch': R(x, '#4a3020', cx - 1, cy - 2, 3, 8); O(x, '#2a1a10', cx, cy - 3, 3, 2); break;
      case 'lamp': R(x, '#2a2020', cx - 1, cy - 1, 3, 3); R(x, '#3a2a1a', cx - 3, cy - 6, 6, 5); R(x, '#ffd070', cx - 2, cy - 5, 4, 3); break;
      case 'campfire': for (let i = 0; i < 6; i++) { const a = i * 1.05; R(x, '#888888', Math.round(cx + Math.cos(a) * 6) - 1, Math.round(cy + Math.sin(a) * 6) - 1, 3, 2); } R(x, '#5a3a20', cx - 5, cy - 1, 10, 2); R(x, '#4a2c18', cx - 1, cy - 5, 2, 10); break;
      case 'cage': x.strokeStyle = '#3a3a42'; x.lineWidth = 1; x.strokeRect(px + 1.5, py + 1.5, 13, 13); for (let i = 4; i < 14; i += 3) { x.beginPath(); x.moveTo(px + i, py + 2); x.lineTo(px + i, py + 14); x.stroke(); } R(x, '#e8e0c8', cx - 2, cy, 4, 2); break;
      case 'beam': R(x, '#4a2e1a', px + 2, py + 2, 4, 12); R(x, '#4a2e1a', px + 10, py + 2, 4, 12); R(x, '#6a4428', px, py + 6, 16, 4); break;
      case 'cart': R(x, '#3a3a42', px + 1, py + 3, 14, 10); R(x, '#5a5a62', px + 2, py + 4, 12, 8); R(x, '#8a7a5a', px + 4, py + 5, 8, 6); R(x, '#1a1a1a', px, py + 4, 1, 3); R(x, '#1a1a1a', px + 15, py + 4, 1, 3); break;
      case 'pot': O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 3, 6, 4); O(x, '#9a5030', cx, cy, 6, 6); O(x, '#b8683a', cx, cy, 4.5, 4.5); O(x, '#3a1a0a', cx, cy, 2.5, 2.5); break;
      case 'totem': R(x, 'rgba(0,0,0,0.3)', px + 4, py + 6, 12, 10); R(x, '#8a4a2a', px + 3, py + 1, 10, 14); R(x, '#a85a2a', px + 3, py + 1, 10, 4); R(x, '#f2e0b0', px + 5, py + 3, 2, 2); R(x, '#f2e0b0', px + 9, py + 3, 2, 2); R(x, '#1a0a0a', px + 6, py + 8, 4, 2); R(x, '#d83a2a', px + 1, py + 6, 14, 2); break;
      case 'skull': R(x, '#e8e0c8', cx - 4, cy - 3, 8, 7); R(x, '#1a1010', cx - 3, cy - 1, 2, 2); R(x, '#1a1010', cx + 1, cy - 1, 2, 2); R(x, '#cfc6ae', cx - 2, cy + 3, 4, 2); break;
      case 'rope': x.strokeStyle = '#a8864a'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, 2, 0, 7); x.stroke(); break;
      case 'flagpole': O(x, '#2a1a10', cx, cy, 3, 3); R(x, '#6a4428', cx - 1, cy - 1, 2, 2); break;
      case 'weed': x.strokeStyle = '#2a8a5a'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + (i - 1.5) * 6, cy - 4, cx + (i - 1.5) * 8, cy - 8 + i); x.stroke(); } break;
      case 'deadtree': O(x, 'rgba(0,0,0,0.3)', cx + 2, cy + 2, 4, 3); O(x, '#2a1a12', cx, cy, 3, 3); break;
      case 'palm': O(x, 'rgba(0,0,0,0.25)', cx + 3, cy + 3, 4, 3); O(x, '#7a5a34', cx, cy, 3, 3); O(x, '#9a7448', cx - 1, cy - 1, 1.5, 1.5); break;
      case 'pine': O(x, '#3a2a20', cx, cy, 3, 3); break;
      case 'mast': O(x, 'rgba(0,0,0,0.35)', cx + 3, cy + 3, 6, 5); O(x, '#3a2414', cx, cy, 5, 5); O(x, '#6a4428', cx - 1, cy - 1, 3.5, 3.5); x.strokeStyle = '#2a1a10'; x.lineWidth = 1; for (const a of [0.5, 2.6, 3.7, 5.8]) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20); x.stroke(); } break;
      case 'awning': R(x, '#5a3a20', px + 2, py + 2, 2, 2); R(x, '#5a3a20', px + 12, py + 12, 2, 2); break;
      case 'walltorch': R(x, '#4a3020', cx - 1, py + 10, 2, 4); break;
    }
    // chiome e oggetti alti nel livello superiore
    switch (k) {
      case 'palm': {
        const rot = r() * 6;
        for (let i = 0; i < 7; i++) {
          const a = rot + i * 0.9, len = 13 + r() * 5;
          ov.strokeStyle = '#2a6a2a'; ov.lineWidth = 4; ov.lineCap = 'round';
          ov.beginPath(); ov.moveTo(cx, cy - 6); ov.quadraticCurveTo(cx + Math.cos(a) * len * 0.6, cy - 6 + Math.sin(a) * len * 0.6 - 3, cx + Math.cos(a) * len, cy - 6 + Math.sin(a) * len); ov.stroke();
          ov.strokeStyle = '#4aa84a'; ov.lineWidth = 2;
          ov.beginPath(); ov.moveTo(cx, cy - 6); ov.quadraticCurveTo(cx + Math.cos(a) * len * 0.6, cy - 6 + Math.sin(a) * len * 0.6 - 3, cx + Math.cos(a) * len * 0.9, cy - 6 + Math.sin(a) * len * 0.9); ov.stroke();
        }
        O(ov, '#6a4a2a', cx, cy - 6, 2.5, 2.5); R(ov, '#4a3018', cx + 1, cy - 4, 2, 2); R(ov, '#4a3018', cx - 3, cy - 5, 2, 2);
        break;
      }
      case 'pine': {
        for (let i = 0; i < 3; i++) { const s = 12 - i * 3.5; O(ov, i === 0 ? '#1e4a3a' : i === 1 ? '#2a5e48' : '#3a7058', cx, cy - 4 - i * 2, s, s * 0.9); }
        if (th.weather === 'snow') { O(ov, '#f0f6fa', cx - 2, cy - 9, 4, 3); O(ov, 'rgba(240,246,250,0.8)', cx + 4, cy - 2, 3, 2); }
        break;
      }
      case 'deadtree': ov.strokeStyle = '#1a0e0a'; ov.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(); ov.beginPath(); ov.moveTo(cx, cy - 4); ov.lineTo(cx + Math.cos(a) * 12, cy - 4 + Math.sin(a) * 10); ov.stroke(); } break;
      case 'mast': R(ov, '#3a2414', cx - 22, cy - 18, 44, 3); R(ov, th.dark ? '#2a2a30' : '#ece2c8', cx - 20, cy - 16, 40, 4); R(ov, 'rgba(0,0,0,0.25)', cx - 20, cy - 13, 40, 1); O(ov, '#3a2414', cx, cy - 18, 2, 2); break;
      case 'awning': { const c = ['#b3202a', '#2bb3a8', '#e8862a', '#7a2a8a'][Math.floor(r() * 4)]; R(ov, c, px - 2, py - 6, 20, 14); for (let i = 0; i < 20; i += 5) R(ov, '#f4e8d0', px - 2 + i, py - 6, 2, 14); R(ov, 'rgba(0,0,0,0.25)', px - 2, py + 7, 20, 1); break; }
      case 'flagpole': { const c = th.floor[0] === 'ice' ? '#7a95ad' : '#1e3a78'; R(ov, '#4a3a2a', cx - 1, cy - 26, 2, 26); R(ov, c, cx + 1, cy - 26, 14, 9); R(ov, '#d4a640', cx + 6, cy - 23, 4, 3); break; }
      case 'torch': case 'walltorch': break;
    }
  }

  function drawDecal(x, d, th) {
    const px = d.x, py = d.y;
    switch (d.k) {
      case 'tuft': R(x, '#3e7a2c', px, py, 1, 2); R(x, '#5a9c3e', px + 1, py - 1, 1, 3); R(x, '#3e7a2c', px + 2, py, 1, 2); break;
      case 'flower': R(x, '#3e7a2c', px, py + 1, 1, 2); R(x, ['#e8402a', '#f2c14e', '#e86aa0', '#ffffff'][Math.floor(d.v * 4)], px - 1, py - 1, 3, 2); break;
      case 'fern': x.strokeStyle = '#2e6a2a'; x.lineWidth = 1; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + i * 3, py - 4 + Math.abs(i)); x.stroke(); } break;
      case 'shell': R(x, '#f4d0c0', px, py, 3, 2); R(x, '#e8a090', px + 1, py, 1, 2); break;
      case 'crack': x.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 6; i++) x.fillRect(px + i, py + Math.round(Math.sin(i + d.v * 9)), 1, 1); break;
      case 'puddle': O(x, 'rgba(120,150,200,0.25)', px, py, 5, 3); break;
      case 'rope': x.strokeStyle = '#a8864a'; x.lineWidth = 1; x.beginPath(); x.arc(px, py, 3, 0, 7); x.stroke(); break;
      case 'net': x.strokeStyle = 'rgba(170,150,100,0.5)'; x.lineWidth = 1; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(px + i * 3, py); x.lineTo(px + i * 3, py + 9); x.moveTo(px, py + i * 3); x.lineTo(px + 9, py + i * 3); x.stroke(); } break;
      case 'plank': R(x, '#5a3a20', px, py, 9, 2); R(x, '#7a5030', px, py, 9, 1); break;
      case 'hatch': R(x, '#3a2414', px - 1, py - 1, 10, 10); R(x, '#5a3a20', px, py, 8, 8); for (let i = 1; i < 8; i += 2) R(x, '#2a1a10', px + i, py, 1, 8); break;
      case 'chain': for (let i = 0; i < 4; i++) R(x, '#6a6a72', px + i * 2, py + (i % 2), 2, 1); break;
      case 'bones': R(x, '#e8e0c8', px, py, 6, 1); R(x, '#e8e0c8', px + 2, py - 2, 1, 4); R(x, '#d8d0b8', px + 5, py + 2, 4, 1); break;
      case 'skull': R(x, '#e8e0c8', px, py, 4, 4); R(x, '#1a1010', px + 1, py + 1, 1, 1); R(x, '#1a1010', px + 3, py + 1, 1, 1); break;
      case 'rail': R(x, '#6a6a72', px - 4, py, 16, 1); R(x, '#6a6a72', px - 4, py + 5, 16, 1); for (let i = -4; i < 12; i += 4) R(x, '#5a3a20', px + i, py - 1, 2, 8); break;
      case 'stone': R(x, '#7a7682', px, py, 2, 2); R(x, '#5a5660', px + 3, py + 2, 1, 1); break;
      case 'rug': { const c = ['#b3202a', '#2a6a9a', '#7a2a8a'][Math.floor(d.v * 3)]; R(x, c, px - 4, py - 3, 14, 9); R(x, '#f2c14e', px - 3, py - 2, 12, 1); R(x, '#f2c14e', px - 3, py + 4, 12, 1); R(x, G.shade(c, 0.3), px + 1, py, 4, 3); break; }
      case 'pot2': O(x, '#9a5030', px, py, 3, 3); O(x, '#3a1a0a', px, py, 1.5, 1.5); break;
      case 'weed': R(x, '#2a8a5a', px, py, 1, 4); R(x, '#3aa86a', px + 2, py - 1, 1, 4); break;
      case 'ember': R(x, '#ff6a1a', px, py, 2, 1); R(x, '#ffd040', px, py, 1, 1); break;
      case 'straw': R(x, '#c8a860', px, py, 6, 1); R(x, '#b89850', px + 1, py + 2, 5, 1); break;
      case 'rune': R(x, '#7a40c0', px, py, 5, 1); R(x, '#7a40c0', px + 2, py - 2, 1, 5); break;
    }
  }

  // ---------------- rendering completo della mappa ----------------
  G.renderMap = function (m, th, seed) {
    const W = m.w * T, H = m.h * T;
    const a = G.canvas(W, H), c = a[0], x = a[1];
    const b = G.canvas(W, H), oc = b[0], ov = b[1];
    const r = G.rng(seed || 7);
    // distanza dal pavimento (per l'acqua profonda)
    const dist = new Uint8Array(m.w * m.h).fill(9);
    for (let y = 0; y < m.h; y++) for (let x2 = 0; x2 < m.w; x2++) {
      if (m.get(x2, y) === 0) continue;
      let d = 9;
      for (let k = 1; k <= 4 && d === 9; k++) for (let dy = -k; dy <= k && d === 9; dy++) for (let dx = -k; dx <= k; dx++) if (m.get(x2 + dx, y + dy) === 0) { d = k; break; }
      dist[m.i(x2, y)] = d;
    }
    m.dist = dist;
    const styleOf = (tx, ty) => { const k = m.i(tx, ty); return m.s[k] === 2 ? th.rim : th.walls[m.s[k]]; };
    const night = !!th.dark;
    // pavimenti
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const k = m.i(tx, ty), px = tx * T, py = ty * T;
      if (m.t[k] === 0 || m.p[k]) drawFloor(x, px, py, th.floor[m.f[k]], r);
    }
    // muri e fondali
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const k = m.i(tx, ty), px = tx * T, py = ty * T;
      if (m.t[k] === 0 || m.p[k]) continue;
      const sty = styleOf(tx, ty), below = ty + 1 < m.h ? m.t[m.i(tx, ty + 1)] === 0 || m.p[m.i(tx, ty + 1)] : false;
      const d = dist[k];
      if (sty === 'water') water(x, px, py, r, d, night);
      else if (sty === 'lava') water(x, px, py, r, d, false, true);
      else if (sty === 'void') voidTile(x, px, py, r, d);
      else if (sty === 'forest') { R(x, '#1a3a1e', px, py, T, T); if (r() < 0.5) R(x, '#24482a', px + Math.floor(r() * 12), py + Math.floor(r() * 12), 4, 3); }
      else if (sty === 'building') building(x, px, py, th.roof || '#5a4a44', r, below, th);
      else wallFace(x, px, py, WS[sty] || WS.stone, r, below);
    }
    // bordi: schiuma dell'acqua, ombre dei muri sul pavimento
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const k = m.i(tx, ty); if (m.t[k] !== 0) continue;
      const px = tx * T, py = ty * T;
      const nb = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let n = 0; n < 4; n++) {
        const ax = tx + nb[n][0], ay = ty + nb[n][1];
        if (m.get(ax, ay) === 0) continue;
        if (ax >= 0 && ay >= 0 && ax < m.w && ay < m.h && m.p[m.i(ax, ay)]) continue;
        const sty = styleOf(G.clamp(ax, 0, m.w - 1), G.clamp(ay, 0, m.h - 1));
        if (sty === 'water' || sty === 'lava') {
          const fc = sty === 'lava' ? 'rgba(255,200,80,0.8)' : 'rgba(240,250,255,0.75)';
          if (n === 0) R(x, fc, px, py - 1, T, 2); if (n === 2) R(x, fc, px, py + 15, T, 2);
          if (n === 1) R(x, fc, px + 15, py, 2, T); if (n === 3) R(x, fc, px - 1, py, 2, T);
        } else if (sty === 'void') {
          const gr = n === 2 ? x.createLinearGradient(0, py + 10, 0, py + 16) : null;
          if (gr) { gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)'); x.fillStyle = gr; x.fillRect(px, py + 10, T, 6); }
        } else if (n === 0) { R(x, 'rgba(0,0,0,0.28)', px, py, T, 4); }
        else if (n === 3 && sty !== 'forest') R(x, 'rgba(0,0,0,0.2)', px, py, 3, T);
      }
    }
    // decorazioni a terra
    for (const d of m.decals) drawDecal(x, d, th);
    // ostacoli
    for (const p of m.props) drawProp(x, ov, p.k, p.x * T, p.y * T, r, th);
    // chiome della foresta (in primo piano, sopra i personaggi)
    for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
      const k = m.i(tx, ty); if (m.t[k] === 0 || m.p[k]) continue;
      if (styleOf(tx, ty) !== 'forest') continue;
      const cx = tx * T + 8 + (r() - 0.5) * 6, cy = ty * T + 8 + (r() - 0.5) * 6, s = 10 + r() * 5;
      O(ov, '#0e2a14', cx + 2, cy + 3, s, s * 0.9);
      O(ov, dist[k] > 1 ? '#1e4a24' : '#2a5e2e', cx, cy, s, s * 0.9);
      O(ov, dist[k] > 1 ? '#2a5a2e' : '#3a7a3a', cx - s * 0.25, cy - s * 0.3, s * 0.55, s * 0.5);
      if (r() < 0.25) R(ov, '#e84a4a', Math.round(cx + 2), Math.round(cy - 2), 1, 1);
    }
    return { floor: c, over: oc };
  };

  // acqua animata: riflessi sulle tessere visibili
  G.drawWaterAnim = function (g, m, th, cx, cy, t) {
    const x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T));
    const x1 = Math.min(m.w - 1, Math.floor((cx + G.W) / T)), y1 = Math.min(m.h - 1, Math.floor((cy + G.H) / T));
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const k = m.i(tx, ty); if (m.t[k] !== 2) continue;
      const sty = m.s[k] === 2 ? th.rim : th.walls[m.s[k]];
      const h = (tx * 7 + ty * 13) % 17;
      const ph = Math.sin(t * 2 + h);
      if (sty === 'water') { if (ph > 0.2) { g.fillStyle = 'rgba(220,245,255,' + (0.25 + 0.3 * ph).toFixed(2) + ')'; g.fillRect(tx * T - cx + (h % 9) + Math.round(Math.sin(t + h) * 2), ty * T - cy + (h % 13), 3, 1); } }
      else if (sty === 'lava') { if (ph > 0) { g.fillStyle = 'rgba(255,230,120,' + (0.3 + 0.5 * ph).toFixed(2) + ')'; g.fillRect(tx * T - cx + (h % 11), ty * T - cy + (h % 9), 2, 2); } }
      else if (sty === 'void') { if (ph > 0.8) { g.fillStyle = 'rgba(180,120,255,0.7)'; g.fillRect(tx * T - cx + (h % 13), ty * T - cy + (h % 11), 1, 1); } }
    }
  };

  // ---------------- meteo ----------------
  G.drawWeather = function (g, kind, cx, cy, t) {
    if (!kind) return;
    const W = G.W, H = G.H, N = kind === 'rain' || kind === 'snow' ? 90 : 40;
    for (let i = 0; i < N; i++) {
      const s1 = (i * 73.13) % 1, s2 = (i * 41.7) % 1, s3 = (i * 17.9) % 1;
      const wrapX = (v) => ((v % (W + 40)) + W + 40) % (W + 40) - 20, wrapY = (v) => ((v % (H + 40)) + H + 40) % (H + 40) - 20;
      if (kind === 'rain') { const x = wrapX(s1 * 900 - t * 80 - cx), y = wrapY(s2 * 700 + t * 380 - cy); g.fillStyle = 'rgba(170,190,230,0.42)'; g.fillRect(Math.round(x), Math.round(y), 1, 6); }
      else if (kind === 'snow') { const x = wrapX(s1 * 900 + Math.sin(t + i) * 10 - cx), y = wrapY(s2 * 700 + t * (16 + s3 * 18) - cy); g.fillStyle = 'rgba(255,255,255,0.85)'; const sz = s3 > 0.6 ? 2 : 1; g.fillRect(Math.round(x), Math.round(y), sz, sz); }
      else if (kind === 'embers') { const x = wrapX(s1 * 900 + Math.sin(t * 1.5 + i) * 8 - cx), y = wrapY(s2 * 700 - t * (18 + s3 * 26) - cy); g.fillStyle = s3 > 0.5 ? '#ffb040' : '#ff6a1a'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (kind === 'bubbles') { const x = wrapX(s1 * 900 + Math.sin(t * 2 + i) * 4 - cx), y = wrapY(s2 * 700 - t * (12 + s3 * 14) - cy); g.strokeStyle = 'rgba(180,255,240,0.55)'; g.lineWidth = 1; g.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, 2, 2); }
      else if (kind === 'fireflies' || kind === 'motes') { const x = wrapX(s1 * 900 + Math.sin(t * 0.7 + i) * 18 - cx), y = wrapY(s2 * 700 + Math.cos(t * 0.6 + i * 2) * 14 - cy); const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = kind === 'fireflies' ? 'rgba(220,255,120,' + a.toFixed(2) + ')' : 'rgba(190,140,255,' + a.toFixed(2) + ')'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (kind === 'leaves') { if (i > 16) continue; const x = wrapX(s1 * 900 + t * 18 + Math.sin(t + i) * 16 - cx), y = wrapY(s2 * 700 + t * 12 - cy); g.fillStyle = i % 2 ? '#5ab04a' : '#8ac83a'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
      else if (kind === 'dust') { const x = wrapX(s1 * 900 + t * 5 - cx), y = wrapY(s2 * 700 + Math.sin(t + i) * 6 - cy); g.fillStyle = 'rgba(200,180,150,0.35)'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      else if (kind === 'fog') { if (i > 8) continue; const x = wrapX(s1 * 1200 + t * 7 - cx * 0.8), y = wrapY(s2 * 900 - cy * 0.8); const gr = g.createRadialGradient(x, y, 4, x, y, 100); gr.addColorStop(0, 'rgba(190,210,210,0.2)'); gr.addColorStop(1, 'rgba(190,210,210,0)'); g.fillStyle = gr; g.fillRect(x - 100, y - 100, 200, 200); }
    }
  };

  // ---------------- luci e buio ----------------
  let lcan = null, lx = null;
  G.drawLighting = function (g, dark, lights, cx, cy, t, extra) {
    if (!dark) return;
    if (!lcan || lcan.width !== G.W || lcan.height !== G.H) { const a = G.canvas(G.W, G.H); lcan = a[0]; lx = a[1]; }
    lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, G.W, G.H);
    lx.fillStyle = 'rgba(6,4,18,' + dark + ')'; lx.fillRect(0, 0, G.W, G.H);
    lx.globalCompositeOperation = 'destination-out';
    const all = extra ? lights.concat(extra) : lights;
    for (const L of all) {
      const x = L.x - cx, y = L.y - cy; if (x < -L.r || x > G.W + L.r || y < -L.r || y > G.H + L.r) continue;
      const fl = L.kind === 'flame' ? 1 + Math.sin(t * 14 + L.x) * 0.06 + Math.sin(t * 23 + L.y) * 0.04 : 1, rr = L.r * fl;
      const gr = lx.createRadialGradient(x, y, rr * 0.1, x, y, rr); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      lx.fillStyle = gr; lx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    lx.globalCompositeOperation = 'source-over';
    g.drawImage(lcan, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const L of all) {
      if (!L.c) continue;
      const x = L.x - cx, y = L.y - cy; if (x < -80 || x > G.W + 80 || y < -80 || y > G.H + 80) continue;
      const rr = L.r * 0.55, gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, G.rgba(L.c, 0.2)); gr.addColorStop(1, G.rgba(L.c, 0));
      g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    g.restore();
  };
  // fiammelle animate di torce e falò
  G.drawFlames = function (g, lights, cx, cy, t) {
    for (const L of lights) {
      if (L.kind !== 'flame') continue;
      const x = Math.round(L.x - cx), y = Math.round(L.y - cy); if (x < -10 || x > G.W + 10 || y < -10 || y > G.H + 10) continue;
      const big = L.r > 85, h = (big ? 7 : 4) + Math.round(Math.sin(t * 15 + L.x) * 1.5);
      g.fillStyle = '#ff6a1a'; g.fillRect(x - (big ? 4 : 2), y - h + 2, big ? 8 : 4, h);
      g.fillStyle = '#ffd040'; g.fillRect(x - (big ? 2 : 1), y - h + 3, big ? 4 : 2, h - 2);
      g.fillStyle = '#fff6c0'; g.fillRect(x, y - 1, 1, 2);
    }
  };
})(window.G);
