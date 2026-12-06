/* art-world.js — temi delle ambientazioni: cieli, fondali in parallasse, mare, terreno, decorazioni, meteo, luci */
(function (G) {
  function R(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(a, b, w, h); }

  // ---------------- temi ----------------
  G.THEMES = {
    port_night: { sky: ['#0b0d24', '#24204a', '#5a2f55', '#8a4a4a'], stars: 1, moon: [392, 46, 13], horizon: 176, sea: ['#1d2a52', '#0b1230'], bg: 'town', far: '#251d40', mid: '#140f24', ground: 'wood', dark: 0.5, pit: 'water', props: ['barrel', 'crate', 'lamp', 'rope', 'barrel', 'net'], cloud: '#3a2c5a' },
    port_day: { sky: ['#5aa8e0', '#9ad0ee', '#f2e4c0'], sun: [90, 56, 18], horizon: 178, sea: ['#2f8fc0', '#1a5f8a'], bg: 'shipyard', far: '#7a98b4', mid: '#4a5466', ground: 'wood', pit: 'water', props: ['barrel', 'crate', 'rope', 'crate', 'anchor'], cloud: '#ffffff' },
    island: { sky: ['#2f8ee0', '#7fc8f0', '#e6f6f4'], sun: [380, 46, 16], horizon: 170, sea: ['#22a8c8', '#137494'], bg: 'tropical', far: '#3f8a7a', mid: '#21583f', ground: 'sand', pit: 'water', props: ['palm', 'bush', 'rock', 'shell', 'palm', 'crate'], cloud: '#ffffff', fg: 1 },
    prison: { sky: ['#232734', '#454b5c', '#6e7484'], bg: 'prison', far: '#3a3e4c', mid: '#262932', ground: 'stone', dark: 0.32, pit: 'void', props: ['torch', 'chain', 'crate', 'barrel', 'cage'], weather: 'rain', cloud: '#5a6070' },
    fort: { sky: ['#3a86d0', '#8cc4ea', '#eae2c8'], sun: [100, 50, 16], horizon: 182, sea: ['#2a7ab8', '#1a5080'], bg: 'fort', far: '#8a98a8', mid: '#706858', ground: 'grass', pit: 'water', props: ['cannon', 'flag', 'crate', 'barrel', 'bush'], cloud: '#ffffff' },
    mine: { sky: ['#0a0808', '#1a1414', '#2a201c'], bg: 'cave', far: '#2a2220', mid: '#1a1412', ground: 'rock', dark: 0.72, pit: 'void', props: ['beam', 'lamp', 'cart', 'crystal', 'rock'], weather: 'dust' },
    deck_day: { sky: ['#4a9ae0', '#9acff0', '#f4eedc'], sun: [400, 40, 16], horizon: 200, sea: ['#2a8ac0', '#185a8a'], bg: 'deck', far: '#8aa8c8', mid: '#5a3a22', ground: 'wood', pit: 'water', props: ['barrel', 'rope', 'cannon', 'crate'], cloud: '#ffffff', sails: '#ece2c8' },
    deck_dusk: { sky: ['#2a1a40', '#a0405a', '#f09a5a'], sun: [240, 150, 22], horizon: 200, sea: ['#5a3a6a', '#2a1a3a'], bg: 'deck', far: '#4a2a4a', mid: '#3a1a1a', ground: 'wood', pit: 'water', props: ['barrel', 'rope', 'cannon'], cloud: '#f0a080', sails: '#b3202a' },
    desert: { sky: ['#e0804a', '#f2b86a', '#fae2b0'], sun: [360, 70, 22], bg: 'desert', far: '#c08050', mid: '#9a5a3a', ground: 'sandstone', pit: 'void', props: ['pot', 'awning', 'palm', 'pot', 'crate'], cloud: '#fff0d0' },
    desert_night: { sky: ['#0a0e2a', '#1a2050', '#3a3a6a'], stars: 1, moon: [100, 40, 12], bg: 'desert', far: '#1c1e3c', mid: '#10122a', ground: 'sandstone', dark: 0.45, pit: 'void', props: ['pot', 'lamp', 'awning'], cloud: '#2a2c5a' },
    temple: { sky: ['#03202a', '#063a44', '#0a5a5a'], bg: 'temple', far: '#0a3a40', mid: '#06282e', ground: 'temple', dark: 0.42, pit: 'water', props: ['column', 'weed', 'crystal', 'statue', 'weed'], weather: 'bubbles', lightCol: '#6af0e0' },
    jungle: { sky: ['#4aa0c0', '#8ac8a8', '#c8e8a8'], bg: 'jungle', far: '#3a7a4a', mid: '#1e4a2a', ground: 'grass', pit: 'water', props: ['fern', 'flower', 'bush', 'fern', 'rock'], fg: 1, weather: 'leaves' },
    jungle_dusk: { sky: ['#1e1030', '#7a3040', '#e88a4a'], bg: 'jungle', far: '#3a2030', mid: '#1a1018', ground: 'grass', dark: 0.38, pit: 'water', props: ['totem', 'torch', 'fern', 'bones', 'fern'], fg: 1, weather: 'fireflies' },
    graveyard: { sky: ['#141c22', '#2e3c42', '#566664'], horizon: 186, sea: ['#2a3a40', '#141e22'], bg: 'wrecks', far: '#2a3438', mid: '#1a2024', ground: 'sand2', dark: 0.35, pit: 'water', props: ['mast', 'bones', 'skull', 'barrel', 'rock'], weather: 'fog' },
    beach_night: { sky: ['#060a1e', '#141c40', '#283058'], stars: 1, moon: [340, 46, 14], horizon: 180, sea: ['#141e44', '#0a1028'], bg: 'tropical', far: '#101a30', mid: '#0a1220', ground: 'sand', dark: 0.55, pit: 'water', props: ['palm', 'campfire', 'rock', 'palm'], fg: 1 },
    volcano: { sky: ['#120606', '#4a120c', '#a8301a'], bg: 'volcano', far: '#3a1410', mid: '#1e0a08', ground: 'lava', dark: 0.22, pit: 'lava', props: ['deadtree', 'bones', 'rock', 'skull'], weather: 'embers' },
    ice: { sky: ['#7aaee0', '#bcdcf2', '#eef6fa'], sun: [120, 50, 14], horizon: 184, sea: ['#4a8ab0', '#2a5a80'], bg: 'ice', far: '#a8c4dc', mid: '#7a98b4', ground: 'snow', pit: 'water', props: ['pine', 'rock', 'pine', 'crate'], weather: 'snow' },
    ice_night: { sky: ['#040818', '#0c1e3a', '#163a4a'], stars: 1, aurora: 1, bg: 'ice_town', far: '#14243a', mid: '#0c1626', ground: 'snow', dark: 0.5, pit: 'water', props: ['lamp', 'pine', 'barrel', 'crate'], weather: 'snow' },
    ice_deck: { sky: ['#040818', '#0c1e3a', '#163a4a'], stars: 1, aurora: 1, horizon: 200, sea: ['#0e2a40', '#06141e'], bg: 'deck', far: '#14243a', mid: '#3a2a20', ground: 'wood', dark: 0.45, pit: 'water', props: ['barrel', 'lamp', 'rope', 'cannon'], weather: 'snow', sails: '#e8f0f6' },
    ice_fort: { sky: ['#8a9aae', '#b8c6d4', '#dce4ea'], bg: 'ice', far: '#9aaabe', mid: '#6a7a8e', ground: 'ice', pit: 'void', props: ['torch', 'crate', 'pine', 'flag'], weather: 'snow' },
    abyss: { sky: ['#05030c', '#140822', '#2a0c3e'], bg: 'abyss', far: '#1e0e30', mid: '#120820', ground: 'dark', dark: 0.55, pit: 'void', props: ['crystal', 'chain', 'statue', 'skull', 'crystal'], weather: 'motes', lightCol: '#b070ff' },
    abyss_isle: { sky: ['#0a0614', '#24123a', '#4a2050'], horizon: 184, sea: ['#1a1030', '#0a0618'], bg: 'abyss', far: '#24123a', mid: '#140a22', ground: 'rock', dark: 0.42, pit: 'water', props: ['rock', 'skull', 'crystal', 'deadtree'], weather: 'rain', lightCol: '#b070ff' },
    req_deck: { sky: ['#05050a', '#14121e', '#2a2232'], stars: 1, horizon: 200, sea: ['#141420', '#08080e'], bg: 'deck', far: '#1a1820', mid: '#2a1c1c', ground: 'wood_dark', dark: 0.45, pit: 'water', props: ['barrel', 'lamp', 'rope', 'cannon'], weather: 'rain', sails: '#16161c' }
  };

  // ---------------- terreni ----------------
  const GK = {
    grass: { top: '#5fae3a', top2: '#3f8a2a', edge: '#2d6a22', body: '#7a4f2c', body2: '#5e3b20', spot: '#94643a', tufts: '#7ccc4a' },
    sand: { top: '#f0d898', top2: '#e0c27a', edge: '#c8a660', body: '#d8b470', body2: '#c09a58', spot: '#e8cc8a' },
    sand2: { top: '#8a8a72', top2: '#6e6e5a', edge: '#4e4e40', body: '#5e5a4a', body2: '#4a463a', spot: '#6e6a58' },
    stone: { top: '#9aa0a8', top2: '#7a8088', edge: '#5a6068', body: '#6a6e78', body2: '#50545e', spot: '#80868e', brick: 1 },
    wood: { top: '#b07a48', top2: '#8a5a32', edge: '#5a3a20', body: '#6a4428', body2: '#4e301a', spot: '#7a5030', plank: 1 },
    wood_dark: { top: '#5a4038', top2: '#46302a', edge: '#2a1c18', body: '#3a2824', body2: '#2a1c18', spot: '#4a3430', plank: 1 },
    snow: { top: '#f4f8fc', top2: '#d8e6f2', edge: '#a8c0d8', body: '#5a6a80', body2: '#46546a', spot: '#7a8aa0' },
    ice: { top: '#e8f6ff', top2: '#b8dcf2', edge: '#7ab0d8', body: '#8ac0e0', body2: '#6aa0c8', spot: '#c8e8fa', brick: 1 },
    rock: { top: '#5a5560', top2: '#48434e', edge: '#36323c', body: '#3a3640', body2: '#2c2932', spot: '#4e4956' },
    lava: { top: '#3a2a2a', top2: '#2a1e1e', edge: '#ff7a2a', body: '#2a1c1c', body2: '#1e1414', spot: '#ff6a1a', cracks: 1 },
    temple: { top: '#5a9a7a', top2: '#3a7a5a', edge: '#2a5a48', body: '#4a6a6a', body2: '#3a5656', spot: '#5a7a7a', brick: 1, tufts: '#6ab88a' },
    sandstone: { top: '#c87a4a', top2: '#a85a32', edge: '#7a4020', body: '#d8a868', body2: '#c08e52', spot: '#e8bc7c', brick: 1 },
    dark: { top: '#3a2a4a', top2: '#2a1e38', edge: '#a060ff', body: '#1e1628', body2: '#160f1e', spot: '#2e2240', brick: 1, runes: 1 }
  };
  G.GROUND = GK;

  // ---------------- elementi di sfondo ----------------
  const LW = 960;
  function hills(x, base, amp, col, seed, fr) {
    const r = G.rng(seed), p = [r() * 6, r() * 6, r() * 6];
    x.fillStyle = col; x.beginPath(); x.moveTo(0, 270);
    for (let i = 0; i <= LW; i += 4) {
      const k = i / LW * Math.PI * 2;
      const y = base - amp * (0.5 + 0.28 * Math.sin(k * (fr || 2) + p[0]) + 0.14 * Math.sin(k * 5 + p[1]) + 0.08 * Math.sin(k * 11 + p[2]));
      x.lineTo(i, Math.round(y));
    }
    x.lineTo(LW, 270); x.closePath(); x.fill();
  }
  function wrap(f, px, w) { f(px); if (px + w > LW) f(px - LW); if (px < 0) f(px + LW); }
  function palm(x, px, py, h, col, leaf, lean) {
    lean = lean || 0; let tx = px;
    for (let i = 0; i < h; i++) { const k = i / h; tx = px + lean * k * k * h * 0.4; R(x, col, Math.round(tx) - 1, py - i, 3, 1); }
    const tpx = Math.round(tx), tpy = py - h;
    x.strokeStyle = leaf; x.lineWidth = 2; x.lineCap = 'round';
    for (let j = 0; j < 7; j++) {
      const a = -Math.PI / 2 + (j - 3) * 0.52, len = h * 0.34 + (j % 2) * 3;
      x.beginPath(); x.moveTo(tpx, tpy);
      x.quadraticCurveTo(tpx + Math.cos(a) * len * 0.8, tpy + Math.sin(a) * len * 0.7 - 3, tpx + Math.cos(a) * len * 1.35, tpy + Math.sin(a) * len * 0.4 + len * 0.5);
      x.stroke();
    }
  }
  function cloud(x, px, py, s, col, a) {
    x.globalAlpha = a; x.fillStyle = col;
    const puffs = [[0, 0, 10], [10, -4, 12], [22, 0, 9], [-9, 2, 7], [14, 4, 10]];
    for (const p of puffs) { x.beginPath(); x.arc(px + p[0] * s, py + p[1] * s, p[2] * s, 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = 1;
  }
  G.shipSide = function (x, px, py, s, hull, sail, dark, masts) {
    const X = (a) => px + a * s, Y = (b) => py + b * s, det = s >= 0.7;
    const ms = masts || [-12, 6, 20];
    // sartiame
    if (det) {
      x.strokeStyle = 'rgba(20,10,6,0.7)'; x.lineWidth = 1;
      for (const mx of ms) { x.beginPath(); x.moveTo(X(mx + 1), Y(-58)); x.lineTo(X(44), Y(-14)); x.moveTo(X(mx + 1), Y(-58)); x.lineTo(X(-34), Y(-16)); x.stroke(); }
    }
    // alberi e vele
    for (const mx of ms) {
      x.fillStyle = dark; x.fillRect(X(mx), Y(-60), Math.max(1, 1.6 * s), 52 * s);
      const sv = (l, t, w, h) => {
        x.fillStyle = sail; x.beginPath(); x.moveTo(X(l), Y(t)); x.quadraticCurveTo(X(l + w / 2), Y(t - 2), X(l + w), Y(t));
        x.lineTo(X(l + w + 1), Y(t + h)); x.quadraticCurveTo(X(l + w / 2), Y(t + h + 4), X(l - 1), Y(t + h)); x.closePath(); x.fill();
        if (det && sail[0] === '#') { x.fillStyle = G.shade(sail, -0.2); x.fillRect(X(l), Y(t + h - 1), w * s, 2 * s); x.fillStyle = G.shade(sail, 0.15); x.fillRect(X(l + 2), Y(t + 1), 2 * s, (h - 3) * s); }
        if (det) { x.fillStyle = dark; x.fillRect(X(l - 2), Y(t - 1), (w + 4) * s, Math.max(1, s)); }
      };
      sv(mx - 9, -54, 19, 13); sv(mx - 8, -38, 17, 14);
    }
    // scafo
    x.fillStyle = hull; x.beginPath();
    x.moveTo(X(-34), Y(-18)); x.lineTo(X(-22), Y(-18)); x.lineTo(X(-20), Y(-9)); x.lineTo(X(30), Y(-9));
    x.quadraticCurveTo(X(40), Y(-10), X(44), Y(-16)); x.lineTo(X(38), Y(0)); x.quadraticCurveTo(X(32), Y(5), X(22), Y(5));
    x.lineTo(X(-22), Y(5)); x.quadraticCurveTo(X(-32), Y(4), X(-34), Y(-18)); x.closePath(); x.fill();
    x.strokeStyle = dark; x.lineWidth = Math.max(1, s * 0.8); x.beginPath(); x.moveTo(X(42), Y(-15)); x.lineTo(X(58), Y(-24)); x.stroke();
    if (det) {
      x.fillStyle = '#c8a040'; x.fillRect(X(-33), Y(-6), 70 * s, Math.max(1, s));
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(X(-30), Y(0), 62 * s, 5 * s);
      x.fillStyle = '#140a06'; for (let i = 0; i < 6; i++) x.fillRect(X(-16 + i * 8), Y(-4), 3 * s, 2.5 * s);
      x.fillStyle = '#ffcf6a'; x.fillRect(X(-32), Y(-15), 2.5 * s, 2.5 * s); x.fillRect(X(-27), Y(-15), 2.5 * s, 2.5 * s);
      x.fillStyle = '#b3202a'; x.fillRect(X(ms[0] + 1), Y(-66), 9 * s, 5 * s);
    } else { x.fillStyle = dark; x.fillRect(X(ms[0]), Y(-64), 6 * s, 4 * s); }
  };
  function stars(x, n, yMax, seed) {
    const r = G.rng(seed);
    for (let i = 0; i < n; i++) { x.fillStyle = 'rgba(255,250,235,' + (0.3 + r() * 0.7).toFixed(2) + ')'; x.fillRect(Math.floor(r() * 480), Math.floor(r() * yMax), 1, 1); }
  }

  function buildSky(th) {
    const sc = G.canvas(480, 270), c = sc[0], x = sc[1];
    const gr = x.createLinearGradient(0, 0, 0, 270);
    th.sky.forEach((col, i) => gr.addColorStop(i / (th.sky.length - 1), col));
    x.fillStyle = gr; x.fillRect(0, 0, 480, 270);
    if (th.stars) stars(x, 130, 170, 7);
    if (th.aurora) {
      for (let b = 0; b < 3; b++) {
        for (let i = 0; i < 480; i += 2) {
          const y = 40 + b * 18 + Math.sin(i * 0.02 + b) * 14 + Math.sin(i * 0.05 + b * 2) * 6;
          const g2 = x.createLinearGradient(0, y - 30, 0, y + 10);
          g2.addColorStop(0, 'rgba(80,255,180,0)'); g2.addColorStop(0.7, b === 1 ? 'rgba(120,120,255,0.25)' : 'rgba(80,255,170,0.25)'); g2.addColorStop(1, 'rgba(80,255,170,0)');
          x.fillStyle = g2; x.fillRect(i, y - 30, 2, 40);
        }
      }
    }
    const orb = th.sun || th.moon;
    if (orb) {
      const [ox, oy, r] = orb, sun = !!th.sun;
      const gl = x.createRadialGradient(ox, oy, r * 0.5, ox, oy, r * 4.5);
      gl.addColorStop(0, sun ? 'rgba(255,240,190,0.55)' : 'rgba(220,230,255,0.35)'); gl.addColorStop(1, 'rgba(255,240,190,0)');
      x.fillStyle = gl; x.fillRect(0, 0, 480, 270);
      x.fillStyle = sun ? '#fff4c8' : '#eef0ff'; x.beginPath(); x.arc(ox, oy, r, 0, Math.PI * 2); x.fill();
      if (!sun) { x.fillStyle = 'rgba(160,170,210,0.6)'; x.fillRect(ox - 4, oy - 3, 3, 3); x.fillRect(ox + 3, oy + 2, 4, 3); x.fillRect(ox - 2, oy + 5, 2, 2); }
    }
    return c;
  }

  function buildFar(th, kind) {
    const lc = G.canvas(LW, 270), c = lc[0], x = lc[1];
    const hz = th.horizon || 205, F = th.far;
    if (th.cloud) { const r = G.rng(3); for (let i = 0; i < 9; i++) cloud(x, r() * LW, 20 + r() * 60, 0.7 + r() * 0.9, th.cloud, 0.35 + r() * 0.3); }
    const r = G.rng(kind.length * 17 + 5);
    switch (kind) {
      case 'town': case 'shipyard':
        hills(x, hz + 2, 34, G.shade(F, 0.08), 11, 2);
        wrap((px) => { R(x, F, px, hz - 52, 9, 52); R(x, F, px - 2, hz - 56, 13, 5); R(x, '#ffe08a', px + 2, hz - 54, 5, 3); }, 700, 13);
        for (let i = 0; i < 4; i++) G.shipSide(x, 80 + i * 230 + r() * 40, hz, 0.35, F, G.shade(F, 0.15), F, [-8, 8]);
        break;
      case 'tropical':
        for (let i = 0; i < 5; i++) {
          const px = r() * LW, w = 60 + r() * 90, h = 10 + r() * 22;
          wrap((q) => {
            x.fillStyle = F; x.beginPath(); x.ellipse(q, hz, w / 2, h, 0, Math.PI, 0); x.fill();
            for (let j = 0; j < 3; j++) palm(x, q - w * 0.25 + j * w * 0.22, hz - h * 0.7, 14 + j * 3, F, F, 0.6);
          }, px - w / 2, w);
        }
        break;
      case 'prison':
        x.fillStyle = F; x.beginPath(); x.moveTo(0, 270);
        for (let i = 0; i <= LW; i += 40) x.lineTo(i, 130 + Math.abs(Math.sin(i * 0.013)) * -50 + (i % 80 ? 20 : -10));
        x.lineTo(LW, 270); x.fill();
        break;
      case 'fort':
        hills(x, hz - 6, 40, F, 21, 1);
        R(x, G.shade(F, -0.15), 0, hz - 4, LW, 4);
        break;
      case 'cave':
        R(x, F, 0, 0, LW, 270);
        for (let i = 0; i < 40; i++) { const px = r() * LW, w = 6 + r() * 14, h = 20 + r() * 60; x.fillStyle = G.shade(F, -0.3); x.beginPath(); x.moveTo(px, 0); x.lineTo(px + w, 0); x.lineTo(px + w / 2, h); x.fill(); }
        for (let i = 0; i < 18; i++) { const px = r() * LW, py = 60 + r() * 120; x.fillStyle = 'rgba(120,220,255,0.6)'; x.fillRect(px, py, 2, 4); x.fillStyle = 'rgba(120,220,255,0.15)'; x.fillRect(px - 3, py - 2, 8, 8); }
        hills(x, 240, 60, G.shade(F, 0.06), 5, 3);
        break;
      case 'deck':
        for (let i = 0; i < 3; i++) G.shipSide(x, 100 + i * 320 + r() * 60, hz, 0.45, F, G.shade(F, 0.2), F);
        break;
      case 'desert':
        hills(x, 200, 30, G.shade(F, 0.12), 31, 2);
        for (let i = 0; i < 9; i++) {
          const px = r() * LW, w = 26 + r() * 40, h = 30 + r() * 50;
          wrap((q) => {
            R(x, F, q, 210 - h, w, h);
            x.fillStyle = F; x.beginPath(); x.arc(q + w / 2, 210 - h, w * 0.38, Math.PI, 0); x.fill();
            if (r() < 0.6) { R(x, F, q + w + 2, 210 - h - 40, 6, h + 40); x.beginPath(); x.arc(q + w + 5, 210 - h - 40, 5, Math.PI, 0); x.fill(); }
          }, px, w + 10);
        }
        break;
      case 'temple':
        for (let i = 0; i < 14; i++) {
          const px = r() * LW, h = 70 + r() * 90;
          wrap((q) => { R(x, F, q, 230 - h, 14, h); R(x, G.shade(F, 0.15), q - 3, 230 - h, 20, 6); R(x, G.shade(F, -0.2), q + 10, 230 - h + 6, 4, h - 6); }, px, 20);
        }
        x.fillStyle = 'rgba(160,255,240,0.07)';
        for (let i = 0; i < 7; i++) { const px = r() * LW; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 30, 0); x.lineTo(px + 90, 270); x.lineTo(px + 50, 270); x.fill(); }
        break;
      case 'jungle':
        for (let l = 0; l < 2; l++) {
          const col = l ? F : G.shade(F, 0.15);
          for (let i = 0; i < 26; i++) { const px = r() * LW, py = 90 + l * 40 + r() * 40, rr = 22 + r() * 26; wrap((q) => { x.fillStyle = col; x.beginPath(); x.arc(q, py, rr, 0, Math.PI * 2); x.fill(); }, px - rr, rr * 2); }
          R(x, col, 0, 120 + l * 40, LW, 150);
        }
        break;
      case 'volcano':
        x.fillStyle = F; x.beginPath(); x.moveTo(250, 230); x.lineTo(420, 70); x.lineTo(470, 70); x.lineTo(650, 230); x.fill();
        x.fillStyle = '#ff7a2a'; x.fillRect(420, 66, 50, 6);
        x.strokeStyle = 'rgba(255,110,30,0.7)'; x.lineWidth = 2;
        for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(430 + i * 10, 72); x.quadraticCurveTo(420 + i * 14 - 20, 140, 380 + i * 30, 220); x.stroke(); }
        for (let i = 0; i < 6; i++) cloud(x, 430 + i * 12, 50 - i * 9, 1 + i * 0.25, '#2a1210', 0.55);
        hills(x, 240, 50, G.shade(F, -0.1), 41, 3);
        break;
      case 'ice': case 'ice_town':
        x.fillStyle = F; x.beginPath(); x.moveTo(0, 270);
        for (let i = 0; i <= LW; i += 60) { x.lineTo(i, 200); x.lineTo(i + 30, 90 + r() * 60); }
        x.lineTo(LW, 200); x.lineTo(LW, 270); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i <= LW; i += 60) { x.beginPath(); x.moveTo(i + 22, 135); x.lineTo(i + 30, 100); x.lineTo(i + 38, 135); x.fill(); }
        break;
      case 'wrecks':
        for (let i = 0; i < 5; i++) {
          const px = r() * LW;
          x.save(); x.translate(px, hz + 4); x.rotate((r() - 0.5) * 0.6); G.shipSide(x, 0, 0, 0.55, F, G.shade(F, 0.1), F, [-10, 10]); x.restore();
        }
        break;
      case 'abyss':
        for (let i = 0; i < 12; i++) {
          const px = r() * LW, py = 40 + r() * 140, w = 20 + r() * 40;
          wrap((q) => { x.fillStyle = F; x.beginPath(); x.moveTo(q, py); x.lineTo(q + w, py); x.lineTo(q + w * 0.6, py + w * 0.9); x.lineTo(q + w * 0.3, py + w * 0.7); x.fill(); R(x, 'rgba(176,112,255,0.5)', q + w * 0.4, py + 2, 2, 2); }, px, w);
        }
        hills(x, 250, 70, G.shade(F, 0.05), 51, 2);
        break;
    }
    return c;
  }

  function buildMid(th, kind) {
    const lc = G.canvas(LW, 270), c = lc[0], x = lc[1];
    const M = th.mid, base = 214, r = G.rng(kind.length * 31 + 9);
    const lit = th.dark ? '#ffcf6a' : G.shade(M, 0.25);
    switch (kind) {
      case 'town':
        for (let px = 0; px < LW;) {
          const w = 26 + Math.floor(r() * 26), h = 34 + Math.floor(r() * 44);
          R(x, M, px, base - h, w, h);
          x.fillStyle = G.shade(M, -0.2); x.beginPath(); x.moveTo(px - 3, base - h); x.lineTo(px + w / 2, base - h - 14); x.lineTo(px + w + 3, base - h); x.fill();
          for (let wy = base - h + 6; wy < base - 10; wy += 11) for (let wx = px + 4; wx < px + w - 6; wx += 9) if (r() < 0.45) R(x, lit, wx, wy, 4, 5);
          px += w + 4 + Math.floor(r() * 14);
          if (r() < 0.3) { R(x, M, px + 4, base - 120, 2, 120); R(x, M, px - 6, base - 100, 22, 2); R(x, M, px - 3, base - 76, 16, 2); px += 18; }
        }
        break;
      case 'shipyard':
        for (let i = 0; i < 4; i++) {
          const px = i * 240 + 40;
          x.strokeStyle = M; x.lineWidth = 3;
          for (let j = 0; j < 9; j++) { x.beginPath(); x.arc(px + j * 14, base - 10, 34, Math.PI * 0.95, Math.PI * 1.95); x.stroke(); }
          R(x, M, px - 10, base - 16, 140, 6);
          R(x, M, px + 170, base - 110, 5, 110); R(x, M, px + 140, base - 110, 70, 4);
          x.lineWidth = 1; x.beginPath(); x.moveTo(px + 205, base - 106); x.lineTo(px + 205, base - 60); x.stroke();
        }
        break;
      case 'tropical':
        for (let i = 0; i < 10; i++) {
          const px = r() * LW;
          wrap((q) => { palm(x, q, base + 4, 46 + r() * 34, M, M, (r() - 0.5) * 1.4); x.fillStyle = M; x.beginPath(); x.ellipse(q, base + 2, 26, 9, 0, 0, Math.PI * 2); x.fill(); }, px - 40, 80);
        }
        break;
      case 'prison':
        R(x, M, 0, base - 70, LW, 70);
        for (let i = 0; i < LW; i += 16) R(x, M, i, base - 78, 9, 8);
        for (let i = 0; i < 4; i++) {
          const px = i * 240 + 60;
          R(x, M, px, base - 130, 44, 130); for (let j = 0; j < 44; j += 11) R(x, M, px + j - 2, base - 140, 7, 10);
          R(x, '#0a0a10', px + 18, base - 100, 8, 14); R(x, lit, px + 19, base - 99, 2, 12); R(x, lit, px + 23, base - 99, 2, 12);
        }
        for (let i = 0; i < 14; i++) { const px = r() * LW; R(x, '#0e0f14', px, base - 50, 6, 9); }
        break;
      case 'fort':
        R(x, M, 0, base - 56, LW, 56);
        for (let i = 0; i < LW; i += 18) R(x, M, i, base - 64, 10, 8);
        for (let i = 0; i < 3; i++) {
          const px = i * 320 + 120; R(x, G.shade(M, -0.12), px, base - 100, 50, 100);
          R(x, '#4a3a2a', px + 24, base - 150, 2, 50); R(x, '#1e3a78', px + 26, base - 150, 22, 14); R(x, '#d4a640', px + 34, base - 145, 6, 4);
        }
        break;
      case 'cave':
        for (let i = 0; i < 8; i++) {
          const px = i * 120 + 30;
          R(x, '#3a2414', px, base - 120, 6, 120); R(x, '#3a2414', px + 60, base - 120, 6, 120); R(x, '#4a2e1a', px - 4, base - 124, 74, 7);
        }
        for (let i = 0; i < 20; i++) { const px = r() * LW, h = 10 + r() * 30; x.fillStyle = M; x.beginPath(); x.moveTo(px, base + 6); x.lineTo(px + 8, base + 6 - h); x.lineTo(px + 16, base + 6); x.fill(); }
        break;
      case 'deck': {
        const sail = th.sails || '#ece2c8';
        for (let i = 0; i < 3; i++) {
          const px = i * 320 + 150;
          R(x, '#4a2e1a', px, 0, 8, base); R(x, '#5e3a22', px + 2, 0, 2, base);
          R(x, '#3a2414', px - 70, 20, 148, 4); R(x, '#3a2414', px - 56, 110, 120, 4);
          x.fillStyle = sail; x.beginPath(); x.moveTo(px - 66, 24); x.quadraticCurveTo(px + 4, 50, px + 74, 24); x.lineTo(px + 66, 106); x.quadraticCurveTo(px + 4, 118, px - 58, 106); x.fill();
          x.fillStyle = G.shade(sail, -0.15); x.fillRect(px - 58, 96, 124, 10);
          x.strokeStyle = 'rgba(30,20,10,0.6)'; x.lineWidth = 1;
          for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(px + 4, 0); x.lineTo(px - 140 + j * 20, base); x.stroke(); x.beginPath(); x.moveTo(px + 4, 0); x.lineTo(px + 150 - j * 20, base); x.stroke(); }
        }
        R(x, '#3a2414', 0, base - 20, LW, 4); for (let i = 0; i < LW; i += 12) R(x, '#3a2414', i, base - 18, 3, 18);
        break;
      }
      case 'desert':
        for (let px = 0; px < LW;) {
          const w = 40 + Math.floor(r() * 40), h = 40 + Math.floor(r() * 50);
          R(x, M, px, base - h, w, h); R(x, G.shade(M, 0.12), px, base - h, w, 3);
          for (let ax = px + 6; ax < px + w - 10; ax += 14) { x.fillStyle = th.dark ? lit : G.shade(M, -0.35); x.beginPath(); x.arc(ax + 4, base - h + 20, 4, Math.PI, 0); x.fill(); x.fillRect(ax, base - h + 20, 8, 10); }
          if (r() < 0.5) { const cc = G.pick(['#b3202a', '#2bb3a8', '#e8862a', '#7a2a8a']); x.fillStyle = cc; x.beginPath(); x.moveTo(px - 4, base - 40); x.lineTo(px + w + 4, base - 40); x.lineTo(px + w, base - 30); x.lineTo(px, base - 30); x.fill(); }
          px += w + 10 + Math.floor(r() * 20);
        }
        break;
      case 'temple':
        for (let i = 0; i < 4; i++) {
          const px = i * 240 + 40;
          x.fillStyle = M; R(x, M, px, base - 140, 18, 140); R(x, M, px + 110, base - 140, 18, 140);
          x.beginPath(); x.arc(px + 64, base - 140, 64, Math.PI, 0); x.lineTo(px + 110, base - 140); x.arc(px + 64, base - 140, 46, 0, Math.PI, true); x.fill();
        }
        for (let i = 0; i < 30; i++) { const px = r() * LW, h = 20 + r() * 40; R(x, '#1a6a4a', px, base - h, 2, h); }
        break;
      case 'jungle':
        for (let i = 0; i < 14; i++) {
          const px = r() * LW, w = 8 + r() * 10;
          wrap((q) => { R(x, M, q, 0, w, base); R(x, G.shade(M, 0.1), q + 2, 0, 2, base); }, px, w);
          x.strokeStyle = G.shade(M, 0.15); x.lineWidth = 2; x.beginPath(); x.moveTo(px, 10); x.quadraticCurveTo(px + 30, 80 + r() * 40, px + 60, 20); x.stroke();
        }
        R(x, M, 0, 0, LW, 24);
        for (let i = 0; i < LW; i += 12) { x.fillStyle = M; x.beginPath(); x.arc(i, 24, 10 + (i * 7 % 6), 0, Math.PI); x.fill(); }
        break;
      case 'volcano':
        for (let i = 0; i < 12; i++) { const px = r() * LW, h = 30 + r() * 60; x.fillStyle = M; x.beginPath(); x.moveTo(px, base + 6); x.lineTo(px + 10, base - h); x.lineTo(px + 22, base - h * 0.6); x.lineTo(px + 34, base + 6); x.fill(); }
        break;
      case 'ice':
        for (let i = 0; i < 14; i++) { const px = r() * LW, h = 30 + r() * 40; wrap((q) => tree(x, q, base + 2, h, M, '#e8f2fa'), px - 14, 28); }
        break;
      case 'ice_town':
        for (let px = 0; px < LW;) {
          const w = 50 + Math.floor(r() * 30), h = 28 + Math.floor(r() * 16);
          R(x, M, px, base - h, w, h);
          x.fillStyle = '#e8f2fa'; x.beginPath(); x.moveTo(px - 6, base - h); x.lineTo(px + w / 2, base - h - 22); x.lineTo(px + w + 6, base - h); x.fill();
          for (let wx = px + 8; wx < px + w - 8; wx += 14) R(x, lit, wx, base - h + 10, 5, 6);
          px += w + 20 + Math.floor(r() * 30);
        }
        break;
      case 'wrecks':
        for (let i = 0; i < 7; i++) { const px = r() * LW, h = 60 + r() * 80; x.save(); x.translate(px, base); x.rotate((r() - 0.5) * 0.9); R(x, M, -3, -h, 6, h); R(x, M, -20, -h * 0.7, 40, 3); x.restore(); }
        for (let i = 0; i < 5; i++) { const px = r() * LW; x.strokeStyle = M; x.lineWidth = 3; for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(px + j * 10, base, 24, Math.PI, Math.PI * 1.6); x.stroke(); } }
        break;
      case 'abyss':
        for (let i = 0; i < 6; i++) {
          const px = i * 160 + 40;
          R(x, M, px, base - 150, 26, 150); for (let y = base - 140; y < base; y += 22) R(x, '#7a40c0', px + 10, y, 6, 3);
          x.strokeStyle = '#2a1e34'; x.lineWidth = 3; x.beginPath(); x.moveTo(px + 13, base - 150); x.quadraticCurveTo(px + 80, base - 60, px + 160, base - 150); x.stroke();
        }
        break;
    }
    return c;
  }
  function tree(x, px, py, h, col, snow) {
    R(x, '#3a2a20', px - 1, py - 6, 3, 6);
    for (let i = 0; i < 3; i++) {
      const w = (h * 0.5) * (1 - i * 0.25), y = py - 6 - i * h * 0.28;
      x.fillStyle = col; x.beginPath(); x.moveTo(px - w / 2, y); x.lineTo(px + w / 2, y); x.lineTo(px, y - h * 0.42); x.fill();
      if (snow) { x.fillStyle = snow; x.beginPath(); x.moveTo(px - w / 4, y - h * 0.2); x.lineTo(px + w / 4, y - h * 0.2); x.lineTo(px, y - h * 0.42); x.fill(); }
    }
  }

  const bgCache = {};
  G.getBG = function (key) {
    if (bgCache[key]) return bgCache[key];
    const th = G.THEMES[key];
    return (bgCache[key] = { sky: buildSky(th), far: buildFar(th, th.bg), mid: buildMid(th, th.bg) });
  };

  // ---------------- disegno fondale (ogni frame) ----------------
  G.drawBG = function (g, key, cx, t) {
    const th = G.THEMES[key], bg = G.getBG(key);
    g.drawImage(bg.sky, 0, 0);
    if (th.horizon) {
      const hz = th.horizon;
      const gr = g.createLinearGradient(0, hz, 0, 270); gr.addColorStop(0, th.sea[0]); gr.addColorStop(1, th.sea[1]);
      g.fillStyle = gr; g.fillRect(0, hz, 480, 270 - hz);
      g.fillStyle = G.rgba(G.shade(th.sea[0], 0.5), 0.55);
      for (let i = 0; i < 46; i++) {
        const sp = 4 + (i % 5) * 2;
        const xx = ((i * 97.3 + t * sp - cx * 0.22) % 480 + 480) % 480;
        const yy = hz + 3 + ((i * 37) % Math.max(4, 270 - hz - 6));
        if (Math.sin(t * 2 + i) > -0.2) g.fillRect(Math.round(xx), yy, 2 + (i % 4), 1);
      }
    }
    const f = Math.round((cx * 0.15) % LW);
    g.drawImage(bg.far, -f, 0); g.drawImage(bg.far, LW - f, 0);
    const m = Math.round((cx * 0.4) % LW);
    g.drawImage(bg.mid, -m, 0); g.drawImage(bg.mid, LW - m, 0);
  };

  G.drawPit = function (g, kind, cx, t) {
    if (kind === 'water') {
      const y0 = 250;
      const gr = g.createLinearGradient(0, y0, 0, 270); gr.addColorStop(0, '#2a7ab0'); gr.addColorStop(1, '#0a2a4a');
      g.fillStyle = gr; g.fillRect(0, y0, 480, 32);
      g.fillStyle = 'rgba(200,240,255,0.7)';
      for (let i = 0; i < 480; i += 8) { const yy = y0 + Math.round(Math.sin((i + cx) * 0.08 + t * 3) * 1.5); g.fillRect(i, yy, 5, 1); }
    } else if (kind === 'lava') {
      const y0 = 248;
      const gr = g.createLinearGradient(0, y0, 0, 270); gr.addColorStop(0, '#ffd040'); gr.addColorStop(0.3, '#ff6a1a'); gr.addColorStop(1, '#6a0a04');
      g.fillStyle = gr; g.fillRect(0, y0, 480, 34);
      g.fillStyle = '#fff0a0';
      for (let i = 0; i < 12; i++) { const xx = ((i * 53 + t * 9 - cx) % 480 + 480) % 480; g.fillRect(Math.round(xx), y0 + 2 + (i % 3) * 5, 3, 1); }
    } else {
      const gr = g.createLinearGradient(0, 200, 0, 270); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.95)');
      g.fillStyle = gr; g.fillRect(0, 200, 480, 70);
    }
  };

  // ---------------- tessere del terreno ----------------
  function drawSolid(x, px, py, K, top, lE, rE, r, row, col) {
    R(x, K.body, px, py, 16, 16);
    if (K.brick) {
      R(x, K.body2, px, py + 7, 16, 1); R(x, K.body2, px, py + 15, 16, 1);
      const off = (row % 2) * 8;
      R(x, K.body2, px + ((3 + off) % 16), py, 1, 7); R(x, K.body2, px + ((11 + off) % 16), py + 8, 1, 7);
      R(x, K.spot, px + 1, py + 1, 6, 1); R(x, K.spot, px + 9, py + 9, 5, 1);
      if (K.runes && r() < 0.12) { R(x, '#a060ff', px + 6, py + 3, 3, 1); R(x, '#a060ff', px + 7, py + 3, 1, 3); }
    } else if (K.plank) {
      for (let yy = 0; yy < 16; yy += 4) R(x, K.body2, px, py + yy + 3, 16, 1);
      R(x, K.body2, px + ((col * 7) % 12) + 2, py, 1, 16);
      R(x, '#2a1a10', px + 2, py + 1, 1, 1); R(x, '#2a1a10', px + 13, py + 9, 1, 1);
    } else {
      for (let i = 0; i < 5; i++) R(x, r() < 0.5 ? K.body2 : K.spot, px + Math.floor(r() * 15), py + Math.floor(r() * 15), 2, 1 + Math.floor(r() * 2));
    }
    if (K.cracks && r() < 0.45) { const cx0 = px + 2 + Math.floor(r() * 10), cy0 = py + 2 + Math.floor(r() * 10); R(x, '#ff6a1a', cx0, cy0, 1, 3); R(x, '#ff6a1a', cx0 + 1, cy0 + 2, 2, 1); R(x, '#ffd040', cx0, cy0 + 1, 1, 1); }
    if (lE) R(x, G.shade(K.body, -0.3), px, py, 1, 16);
    if (rE) R(x, G.shade(K.body, -0.3), px + 15, py, 1, 16);
    if (top) {
      R(x, K.top, px, py, 16, 5); R(x, K.top2, px, py + 4, 16, 2); R(x, K.edge, px, py + 6, 16, 1);
      R(x, G.shade(K.top, 0.25), px, py, 16, 1);
      if (K.tufts) for (let i = 0; i < 4; i++) R(x, K.tufts, px + Math.floor(r() * 15), py - 1 - Math.floor(r() * 2), 1, 2);
      if (K.plank) { R(x, K.top2, px + 7, py, 1, 5); }
      if (lE) { R(x, K.edge, px, py, 1, 7); }
      if (rE) { R(x, K.edge, px + 15, py, 1, 7); }
      if (K === GK.snow || K === GK.ice) { if (lE || rE) R(x, '#d8ecfa', px + (lE ? 1 : 12), py + 7, 2, 3 + Math.floor(r() * 3)); }
    }
  }
  function drawPlat(x, px, py, K, lE, rE) {
    const wood = !(K.brick || K === GK.ice || K === GK.rock);
    const c1 = wood ? '#9a6a3a' : G.shade(K.body, 0.15), c2 = wood ? '#6a4424' : G.shade(K.body, -0.2), c3 = wood ? '#c08a52' : G.shade(K.top, 0.1);
    R(x, c1, px, py, 16, 5); R(x, c3, px, py, 16, 1); R(x, c2, px, py + 4, 16, 1);
    if (wood) { R(x, c2, px + 7, py + 1, 1, 3); }
    if (lE) { R(x, c2, px + 1, py + 5, 2, 4); }
    if (rE) { R(x, c2, px + 13, py + 5, 2, 4); }
  }

  G.renderTiles = function (S) {
    const COLS = S.COLS, ROWS = G.ROWS, T = 16;
    const tc = G.canvas(COLS * T, ROWS * T), c = tc[0], x = tc[1];
    const th = G.THEMES[S.d.theme], K = GK[th.ground] || GK.grass;
    const r = G.rng((S.d.id || 1) * 31 + 7);
    const solid = (cc, rr) => (cc < 0 || cc >= COLS) ? true : (rr < 0 ? false : (rr >= ROWS ? true : S.grid[rr * COLS + cc] === 1));
    const plat = (cc, rr) => cc >= 0 && cc < COLS && rr >= 0 && rr < ROWS && S.grid[rr * COLS + cc] === 2;
    // decorazioni dietro al terreno
    for (const pr of S.props) if (pr.back) G.drawProp(x, pr.k, pr.x, pr.y, r, th, S);
    for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) {
      const v = S.grid[rr * COLS + cc];
      if (v === 1) drawSolid(x, cc * T, rr * T, K, !solid(cc, rr - 1), !solid(cc - 1, rr), !solid(cc + 1, rr), r, rr, cc);
      else if (v === 2) drawPlat(x, cc * T, rr * T, K, !plat(cc - 1, rr), !plat(cc + 1, rr));
    }
    for (const pr of S.props) if (!pr.back) G.drawProp(x, pr.k, pr.x, pr.y, r, th, S);
    return c;
  };

  // ---------------- decorazioni (statiche, disegnate nel livello) ----------------
  G.PROP_BACK = { palm: 1, lamp: 1, beam: 1, column: 1, statue: 1, mast: 1, pine: 1, deadtree: 1, totem: 1, flag: 1, awning: 1, cage: 1, chain: 1, torch: 1, gallowsD: 1 };
  G.drawProp = function (x, k, px, py, r, th, S) {
    px = Math.round(px); py = Math.round(py);
    switch (k) {
      case 'barrel': R(x, '#6a4428', px - 5, py - 12, 10, 12); R(x, '#8a5a34', px - 4, py - 12, 3, 12); R(x, '#2a1a10', px - 5, py - 10, 10, 1); R(x, '#2a1a10', px - 5, py - 3, 10, 1); R(x, '#4a2c18', px - 5, py - 12, 10, 1); break;
      case 'crate': R(x, '#7a5030', px - 6, py - 12, 12, 12); R(x, '#5a3a20', px - 6, py - 12, 12, 1); R(x, '#5a3a20', px - 6, py - 1, 12, 1); R(x, '#5a3a20', px - 6, py - 12, 1, 12); R(x, '#5a3a20', px + 5, py - 12, 1, 12); R(x, '#9a6a40', px - 4, py - 10, 8, 1); R(x, '#5a3a20', px - 1, py - 11, 2, 10); break;
      case 'rope': x.strokeStyle = '#a8864a'; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py - 3, 6, 3, 0, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.ellipse(px, py - 5, 4, 2, 0, 0, Math.PI * 2); x.stroke(); break;
      case 'net': x.strokeStyle = 'rgba(160,140,100,0.8)'; x.lineWidth = 1; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(px - 10 + i * 5, py - 18); x.lineTo(px - 12 + i * 6, py); x.stroke(); } for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(px - 11, py - 16 + j * 5); x.lineTo(px + 11, py - 16 + j * 5); x.stroke(); } break;
      case 'anchor': R(x, '#4a4e58', px - 1, py - 18, 3, 16); R(x, '#4a4e58', px - 6, py - 15, 13, 2); R(x, '#4a4e58', px - 8, py - 4, 17, 2); R(x, '#4a4e58', px - 8, py - 7, 2, 4); R(x, '#4a4e58', px + 7, py - 7, 2, 4); break;
      case 'lamp': R(x, '#2a2020', px, py - 30, 2, 30); R(x, '#2a2020', px - 1, py - 30, 7, 2); R(x, '#3a2a1a', px + 3, py - 28, 5, 6); R(x, '#ffd070', px + 4, py - 27, 3, 4); if (S) S.lights.push({ x: px + 5, y: py - 25, r: 52, c: '#ffc060', kind: 'lantern' }); break;
      case 'torch': R(x, '#4a3020', px, py - 26, 2, 12); R(x, '#2a1a10', px - 1, py - 15, 4, 2); if (S) S.lights.push({ x: px + 1, y: py - 28, r: 56, c: '#ff9a40', kind: 'flame' }); break;
      case 'campfire': R(x, '#5a3a20', px - 7, py - 2, 14, 2); R(x, '#4a2c18', px - 5, py - 3, 10, 1); R(x, '#888', px - 9, py - 2, 3, 2); R(x, '#888', px + 6, py - 2, 3, 2); if (S) S.lights.push({ x: px, y: py - 6, r: 80, c: '#ff9a40', kind: 'flame', big: 1 }); break;
      case 'palm': palm(x, px, py, 40 + Math.floor(r() * 20), '#7a5a34', th.dark ? '#1e4a2e' : '#3aa04a', (r() - 0.5) * 1.6); break;
      case 'bush': x.fillStyle = th.dark ? '#1e3a24' : '#3a8a3a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(px - 7 + i * 5, py - 4 - (i % 2) * 3, 5, 0, Math.PI * 2); x.fill(); } x.fillStyle = th.dark ? '#2a4a2e' : '#5ab04a'; x.fillRect(px - 5, py - 9, 3, 2); break;
      case 'rock': x.fillStyle = G.shade(th.mid, 0.2); x.beginPath(); x.ellipse(px, py - 3, 7, 5, 0, Math.PI, 0); x.fill(); R(x, G.shade(th.mid, 0.4), px - 3, py - 6, 3, 1); break;
      case 'shell': R(x, '#f4d0c0', px, py - 3, 4, 3); R(x, '#e8a090', px + 1, py - 3, 1, 3); break;
      case 'chain': for (let y = 0; y < 60; y += 4) R(x, '#5a5a62', px, y, 2, 3); break;
      case 'cage': R(x, '#3a3a42', px, 0, 1, 30); x.strokeStyle = '#3a3a42'; x.lineWidth = 1; x.strokeRect(px - 8, 30, 16, 20); for (let i = -4; i <= 4; i += 4) { x.beginPath(); x.moveTo(px + i, 30); x.lineTo(px + i, 50); x.stroke(); } break;
      case 'cannon': R(x, '#4a2e1a', px - 7, py - 5, 12, 5); R(x, '#2a2a30', px - 9, py - 10, 18, 5); R(x, '#2a2a30', px + 8, py - 11, 3, 7); R(x, '#5a5a62', px - 8, py - 10, 14, 1); R(x, '#1a1a1a', px - 6, py - 2, 4, 4); R(x, '#1a1a1a', px + 2, py - 2, 4, 4); break;
      case 'flag': R(x, '#4a3a2a', px, py - 44, 2, 44); R(x, th.ground === 'ice' ? '#7a95ad' : '#1e3a78', px + 2, py - 44, 16, 10); R(x, '#d4a640', px + 7, py - 41, 5, 4); break;
      case 'crystal': { const cc = th.lightCol || '#8ae8ff'; x.fillStyle = cc; x.beginPath(); x.moveTo(px - 4, py); x.lineTo(px - 2, py - 12); x.lineTo(px + 1, py - 16); x.lineTo(px + 4, py); x.fill(); R(x, '#ffffff', px, py - 12, 1, 6); if (S) S.lights.push({ x: px, y: py - 8, r: 40, c: cc, kind: 'glow' }); break; }
      case 'beam': R(x, '#4a2e1a', px - 20, py - 64, 4, 64); R(x, '#4a2e1a', px + 16, py - 64, 4, 64); R(x, '#5a3a22', px - 22, py - 68, 44, 5); break;
      case 'cart': R(x, '#5a5a62', px - 9, py - 10, 18, 8); R(x, '#3a3a42', px - 9, py - 10, 18, 1); R(x, '#2a2a2a', px - 7, py - 3, 4, 3); R(x, '#2a2a2a', px + 3, py - 3, 4, 3); R(x, '#8a7a5a', px - 7, py - 12, 14, 2); break;
      case 'pot': x.fillStyle = '#b8683a'; x.beginPath(); x.ellipse(px, py - 6, 5, 6, 0, 0, Math.PI * 2); x.fill(); R(x, '#8a4a2a', px - 3, py - 13, 6, 2); R(x, '#d88a5a', px - 3, py - 8, 2, 3); break;
      case 'awning': { const cc = G.pick(['#b3202a', '#2bb3a8', '#e8862a', '#7a2a8a']); R(x, '#5a3a20', px - 14, py - 34, 2, 34); R(x, '#5a3a20', px + 12, py - 34, 2, 34); x.fillStyle = cc; x.beginPath(); x.moveTo(px - 16, py - 36); x.lineTo(px + 16, py - 36); x.lineTo(px + 18, py - 28); x.lineTo(px - 18, py - 28); x.fill(); for (let i = -14; i < 16; i += 6) R(x, '#f4e8d0', px + i, py - 36, 3, 8); break; }
      case 'column': R(x, '#4a7a70', px - 6, py - 50, 12, 50); R(x, '#5a8a80', px - 8, py - 54, 16, 5); R(x, '#3a6a60', px + 3, py - 48, 2, 46); R(x, '#2a5a48', px - 6, py - 30, 4, 6); break;
      case 'weed': x.strokeStyle = '#2a8a5a'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(px + i * 3, py); x.quadraticCurveTo(px + i * 3 + 6, py - 10, px + i * 3 - 2, py - 18 - i * 3); x.stroke(); } break;
      case 'statue': R(x, '#4a5a5a', px - 8, py - 6, 16, 6); R(x, '#5a6a6a', px - 5, py - 30, 10, 24); R(x, '#5a6a6a', px - 4, py - 38, 8, 8); R(x, th.lightCol || '#6af0e0', px - 2, py - 35, 1, 1); R(x, th.lightCol || '#6af0e0', px + 1, py - 35, 1, 1); break;
      case 'fern': x.strokeStyle = th.dark ? '#1e3a24' : '#2e7a34'; x.lineWidth = 2; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + i * 4, py - 14, px + i * 7, py - 8 - Math.abs(i)); x.stroke(); } break;
      case 'flower': R(x, '#2e7a34', px, py - 5, 1, 5); R(x, G.pick(['#e8402a', '#f2c14e', '#e86aa0']), px - 1, py - 7, 3, 3); break;
      case 'totem': for (let i = 0; i < 3; i++) { const cc = ['#8a4a2a', '#6a8a3a', '#a85a2a'][i]; R(x, cc, px - 6, py - 14 - i * 14, 12, 14); R(x, '#f2e0b0', px - 4, py - 10 - i * 14, 2, 2); R(x, '#f2e0b0', px + 2, py - 10 - i * 14, 2, 2); R(x, '#2a1a10', px - 3, py - 5 - i * 14, 6, 2); } R(x, '#d83a2a', px - 10, py - 44, 20, 3); break;
      case 'bones': R(x, '#e8e0c8', px - 6, py - 2, 8, 2); R(x, '#e8e0c8', px - 2, py - 4, 2, 4); R(x, '#d8d0b8', px + 2, py - 2, 5, 2); break;
      case 'skull': R(x, '#e8e0c8', px - 3, py - 6, 6, 6); R(x, '#1a1010', px - 2, py - 4, 1, 2); R(x, '#1a1010', px + 1, py - 4, 1, 2); break;
      case 'deadtree': x.strokeStyle = '#1a0e0a'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 2, py - 30); x.lineTo(px - 8, py - 44); x.moveTo(px + 2, py - 30); x.lineTo(px + 12, py - 40); x.moveTo(px + 1, py - 18); x.lineTo(px - 9, py - 24); x.stroke(); break;
      case 'pine': tree(x, px, py, 40 + Math.floor(r() * 16), th.dark ? '#14303a' : '#2a5a4a', '#f0f6fa'); break;
      case 'mast': x.save(); x.translate(px, py); x.rotate((r() - 0.5) * 0.7); R(x, '#3a2e24', -2, -60, 4, 60); R(x, '#3a2e24', -16, -46, 32, 3); x.fillStyle = 'rgba(200,190,170,0.35)'; x.fillRect(-14, -43, 18, 16); x.restore(); break;
      case 'gallowsD': R(x, '#4a2e1a', px - 20, py - 70, 5, 70); R(x, '#4a2e1a', px - 22, py - 72, 40, 5); R(x, '#a8864a', px + 12, py - 67, 1, 14); R(x, '#4a2e1a', px - 28, py - 10, 56, 10); R(x, '#6a4428', px - 28, py - 10, 56, 2); break;
      case 'cauldronD': x.fillStyle = '#2a2a30'; x.beginPath(); x.ellipse(px, py - 9, 14, 10, 0, 0, Math.PI * 2); x.fill(); R(x, '#3a3a42', px - 15, py - 18, 30, 3); R(x, '#5a3a20', px - 10, py - 1, 20, 2); break;
    }
  };

  // ---------------- meteo e particelle ambientali ----------------
  G.drawWeather = function (g, kind, cx, t) {
    if (!kind) return;
    const N = 60;
    for (let i = 0; i < N; i++) {
      const s1 = (i * 73.13) % 1, s2 = (i * 41.7) % 1, s3 = (i * 17.9) % 1;
      if (kind === 'rain') {
        const x = ((s1 * 600 - t * 140 - cx * 1.1) % 520 + 520) % 520 - 20, y = ((s2 * 300 + t * 420) % 300) - 20;
        g.fillStyle = 'rgba(170,190,230,0.45)'; g.fillRect(Math.round(x), Math.round(y), 1, 7);
      } else if (kind === 'snow') {
        const x = ((s1 * 520 + Math.sin(t + i) * 12 - cx * 1.05) % 500 + 500) % 500 - 10, y = ((s2 * 290 + t * (18 + s3 * 20)) % 290) - 10;
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(Math.round(x), Math.round(y), s3 > 0.6 ? 2 : 1, s3 > 0.6 ? 2 : 1);
      } else if (kind === 'embers') {
        const x = ((s1 * 520 + Math.sin(t * 1.5 + i) * 8 - cx * 1.05) % 500 + 500) % 500 - 10, y = 280 - ((s2 * 290 + t * (20 + s3 * 30)) % 290);
        g.fillStyle = s3 > 0.5 ? '#ffb040' : '#ff6a1a'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
      } else if (kind === 'bubbles') {
        if (i > 30) continue;
        const x = ((s1 * 520 + Math.sin(t * 2 + i) * 4 - cx * 1.02) % 500 + 500) % 500 - 10, y = 280 - ((s2 * 290 + t * (14 + s3 * 16)) % 290);
        g.strokeStyle = 'rgba(180,255,240,0.6)'; g.lineWidth = 1; g.strokeRect(Math.round(x), Math.round(y), 2 + (s3 > 0.6 ? 1 : 0), 2 + (s3 > 0.6 ? 1 : 0));
      } else if (kind === 'fireflies' || kind === 'motes') {
        if (i > 28) continue;
        const x = ((s1 * 520 + Math.sin(t * 0.7 + i) * 18 - cx * 0.9) % 500 + 500) % 500 - 10, y = 60 + s2 * 160 + Math.sin(t * 1.3 + i * 2) * 10;
        const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
        g.fillStyle = kind === 'fireflies' ? 'rgba(220,255,120,' + a.toFixed(2) + ')' : 'rgba(190,140,255,' + a.toFixed(2) + ')';
        g.fillRect(Math.round(x), Math.round(y), 1, 1);
      } else if (kind === 'leaves') {
        if (i > 14) continue;
        const x = ((s1 * 520 + t * 20 + Math.sin(t + i) * 20 - cx * 1.1) % 500 + 500) % 500 - 10, y = ((s2 * 290 + t * 24) % 290) - 10;
        g.fillStyle = '#5ab04a'; g.fillRect(Math.round(x), Math.round(y), 2, 1);
      } else if (kind === 'dust') {
        if (i > 30) continue;
        const x = ((s1 * 520 + t * 6 - cx * 1.05) % 500 + 500) % 500 - 10, y = 40 + s2 * 200 + Math.sin(t + i) * 6;
        g.fillStyle = 'rgba(200,180,150,0.35)'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
      } else if (kind === 'fog') {
        if (i > 7) continue;
        const x = ((s1 * 700 + t * 8 - cx * 0.6) % 700 + 700) % 700 - 110, y = 120 + s2 * 110;
        const gr = g.createRadialGradient(x, y, 4, x, y, 90); gr.addColorStop(0, 'rgba(190,210,210,0.22)'); gr.addColorStop(1, 'rgba(190,210,210,0)');
        g.fillStyle = gr; g.fillRect(x - 90, y - 90, 180, 180);
      }
    }
  };

  // ---------------- luci e buio ----------------
  const lc = G.canvas(480, 270), lcan = lc[0], lx = lc[1];
  G.drawLighting = function (g, dark, lights, cx, cy, t, extra) {
    if (!dark) return;
    lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, 480, 270);
    lx.fillStyle = 'rgba(6,4,18,' + dark + ')'; lx.fillRect(0, 0, 480, 270);
    lx.globalCompositeOperation = 'destination-out';
    const all = lights.concat(extra || []);
    for (const L of all) {
      const x = L.x - cx, y = L.y - cy; if (x < -L.r || x > 480 + L.r) continue;
      const fl = L.kind === 'flame' ? 1 + Math.sin(t * 14 + L.x) * 0.06 + Math.sin(t * 23 + L.y) * 0.04 : 1;
      const r = L.r * fl;
      const gr = lx.createRadialGradient(x, y, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      lx.fillStyle = gr; lx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    lx.globalCompositeOperation = 'source-over';
    g.drawImage(lcan, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const L of all) {
      const x = L.x - cx, y = L.y - cy; if (x < -60 || x > 540 || !L.c) continue;
      const r = L.r * 0.55;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, G.rgba(L.c, L.kind === 'player' ? 0.05 : 0.22)); gr.addColorStop(1, G.rgba(L.c, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();
    // fiammelle
    for (const L of lights) {
      if (L.kind !== 'flame') continue;
      const x = Math.round(L.x - cx), y = Math.round(L.y - cy); if (x < -10 || x > 490) continue;
      const h = (L.big ? 7 : 4) + Math.round(Math.sin(t * 15 + L.x) * 1.5);
      g.fillStyle = '#ff6a1a'; g.fillRect(x - (L.big ? 4 : 2), y - h + 3, L.big ? 8 : 4, h);
      g.fillStyle = '#ffd040'; g.fillRect(x - (L.big ? 2 : 1), y - h + 4, L.big ? 4 : 2, h - 2);
      g.fillStyle = '#fff6c0'; g.fillRect(x, y - 1, 1, 2);
    }
  };

  // fogliame in primo piano
  G.drawForeground = function (g, th, cx) {
    if (!th.fg) return;
    const col = th.dark ? '#081410' : '#123a20';
    g.fillStyle = col;
    const off = (cx * 1.35) % 600;
    for (let i = -1; i < 3; i++) {
      const bx = i * 600 - off + 40;
      for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(bx + j * 14, 268 - (j % 2) * 6, 18, 8, -0.5 + j * 0.25, 0, Math.PI * 2); g.fill(); }
      const bx2 = bx + 330;
      for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(bx2 + j * 12, 270 - (j % 2) * 5, 14, 7, 0.4 - j * 0.2, 0, Math.PI * 2); g.fill(); }
    }
  };
})(window.G);
