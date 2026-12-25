/* gen.js — generatore delle mappe dall'alto: stanze collegate da corridoi, ostacoli, nemici, arene, uscita.
   Tessere: 0 pavimento, 1 muro alto (blocca anche i colpi), 2 muro basso (acqua/lava/vuoto: i colpi passano), 3 cancello d'arena */
(function (G) {
  const Gen = G.Gen = {};

  Gen.noise = function (seed) {
    const r = G.rng(seed), P = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) P[i] = r();
    const h = (x, y) => P[(((x * 73856093) ^ (y * 19349663)) >>> 0) & 1023];
    const s = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi);
      return G.lerp(G.lerp(h(xi, yi), h(xi + 1, yi), fx), G.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy);
    };
  };

  function Map(w, h) {
    this.w = w; this.h = h;
    this.t = new Uint8Array(w * h).fill(1);   // tipo
    this.s = new Uint8Array(w * h);           // stile muro: 0 A, 1 B, 2 bordo
    this.f = new Uint8Array(w * h);           // variante pavimento
    this.p = new Uint8Array(w * h);           // ostacolo (indice in props+1)
    this.props = []; this.decals = []; this.lights = []; this.rooms = []; this.spawns = []; this.crates = []; this.coins = [];
  }
  const M = Map.prototype;
  M.i = function (x, y) { return y * this.w + x; };
  M.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 1; return this.t[y * this.w + x]; };
  M.set = function (x, y, v) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y * this.w + x] = v; };
  M.floor = function (x, y) { return this.get(x, y) === 0; };
  M.blockWalk = function (x, y) { return this.get(x, y) !== 0; };
  M.blockShot = function (x, y) { const v = this.get(x, y); return v === 1 || v === 3; };
  // linea di vista tra due punti (in pixel)
  M.los = function (x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6);
    for (let i = 1; i < n; i++) { const k = i / n; if (this.blockShot(Math.floor((x0 + (x1 - x0) * k) / 16), Math.floor((y0 + (y1 - y0) * k) / 16))) return false; }
    return true;
  };
  M.roomAt = function (px, py) {
    const x = px / 16, y = py / 16;
    for (let i = 0; i < this.rooms.length; i++) { const r = this.rooms[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i; }
    return -1;
  };
  Gen.Map = Map;

  function carveRect(m, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.set(i, j, 0); }
  function carveCorr(m, ax, ay, bx, by, wd, r) {
    const hw = Math.floor(wd / 2);
    const horizFirst = r() < 0.5;
    const hl = (y, x0, x1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let k = -hw; k < wd - hw; k++) m.set(x, y + k, 0); };
    const vl = (x, y0, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let k = -hw; k < wd - hw; k++) m.set(x + k, y, 0); };
    if (horizFirst) { hl(ay, ax, bx); vl(bx, ay, by); } else { vl(ax, ay, by); hl(by, ax, bx); }
  }

  // def: livello; th: tema; r: rng
  Gen.build = function (def, th, r) {
    const boss = def.kind === 'boss';
    const n = boss ? 1 : G.clamp(Math.round((def.len || 150) / 16), 5, 13);
    const rects = [];
    let cx = 0, cy = 0;
    for (let i = 0; i < n; i++) {
      let w = boss ? 30 : 10 + Math.floor(r() * 7), h = boss ? 19 : 8 + Math.floor(r() * 6);
      if (i === 0 && !boss) { w = 10; h = 9; }
      if (def.deck && !boss) { h = 9 + Math.floor(r() * 3); }
      if (i > 0) {
        const p = rects[i - 1];
        cx += Math.round(p.w / 2 + w / 2 + 4 + r() * 4);
        cy += def.deck ? Math.round((r() - 0.5) * 4) : Math.round((r() - 0.5) * 18);
        cy = G.clamp(cy, -16, 16);
      }
      rects.push({ cx, cy, w, h, main: true });
    }
    // stanzette laterali con tesori
    if (!boss) for (let i = 1; i < n - 1; i++) if (r() < 0.35) {
      const p = rects[i], up = r() < 0.5 ? -1 : 1, w = 6 + Math.floor(r() * 3), h = 5 + Math.floor(r() * 2);
      rects.push({ cx: p.cx + Math.round((r() - 0.5) * 4), cy: p.cy + up * Math.round(p.h / 2 + h / 2 + 4), w, h, side: true, parent: i });
    }
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const q of rects) { minX = Math.min(minX, q.cx - q.w / 2); maxX = Math.max(maxX, q.cx + q.w / 2); minY = Math.min(minY, q.cy - q.h / 2); maxY = Math.max(maxY, q.cy + q.h / 2); }
    const pad = 7;
    const W = Math.ceil(maxX - minX) + pad * 2, H = Math.ceil(maxY - minY) + pad * 2;
    const m = new Map(W, H);
    for (const q of rects) { q.x = Math.round(q.cx - q.w / 2 - minX) + pad; q.y = Math.round(q.cy - q.h / 2 - minY) + pad; q.mx = q.x + Math.floor(q.w / 2); q.my = q.y + Math.floor(q.h / 2); }
    for (const q of rects) {
      carveRect(m, q.x, q.y, q.w, q.h);
      // angoli smussati per un aspetto più naturale
      if (!th.square && !def.deck) for (const [ax, ay] of [[q.x, q.y], [q.x + q.w - 1, q.y], [q.x, q.y + q.h - 1], [q.x + q.w - 1, q.y + q.h - 1]]) { m.set(ax, ay, 1); if (r() < 0.5) { m.set(ax + (ax === q.x ? 1 : -1), ay, 1); } }
    }
    const mains = rects.filter((q) => q.main);
    for (let i = 1; i < mains.length; i++) carveCorr(m, mains[i - 1].mx, mains[i - 1].my, mains[i].mx, mains[i].my, def.deck ? 4 : 3, r);
    for (const q of rects) if (q.side) carveCorr(m, mains[q.parent].mx, mains[q.parent].my, q.mx, q.my, 2, r);
    m.rooms = mains.concat(rects.filter((q) => q.side));

    // stili dei muri
    const nz = Gen.noise((def.id || 1) * 977 + 3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = m.i(x, y);
      if (m.t[k] === 0) { m.f[k] = nz(x * 0.18 + 40, y * 0.18) > (th.fmix || 0.55) ? 1 : 0; continue; }
      let st = nz(x * 0.11, y * 0.11) > (th.wmix != null ? th.wmix : 0.55) ? 1 : 0;
      const edge = x < 3 || y < 3 || x > W - 4 || y > H - 4;
      if (edge && th.edge != null) st = th.edge;
      let adj = false;
      for (let dy = -1; dy <= 1 && !adj; dy++) for (let dx = -1; dx <= 1; dx++) if (m.get(x + dx, y + dy) === 0) { adj = true; break; }
      if (adj && th.rim) st = 2;
      m.s[k] = st;
      const sty = st === 2 ? th.rim : th.walls[st];
      m.t[k] = G.LOW_WALLS[sty] ? 2 : 1;
    }

    // ostacoli e dettagli nelle stanze
    const used = new Set();
    const free = (x, y) => m.get(x, y) === 0 && !m.p[m.i(x, y)];
    const onPath = (q, x, y) => Math.abs(y - q.my) <= 1 || Math.abs(x - q.mx) <= 1;
    m.rooms.forEach((q, qi) => {
      if (qi === 0 && !boss) return;
      const nObs = boss ? 6 : Math.floor(q.w * q.h / (def.deck ? 22 : 28));
      for (let k = 0; k < nObs; k++) {
        const x = q.x + 2 + Math.floor(r() * (q.w - 4)), y = q.y + 2 + Math.floor(r() * (q.h - 4));
        if (!free(x, y) || onPath(q, x, y)) continue;
        let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.p[m.i(x + dx, y + dy)]) near = true;
        if (near) continue;
        const kind = boss ? (th.bossProp || 'column') : (def.deck && r() < 0.35 ? 'mast' : th.props[Math.floor(r() * th.props.length)]);
        m.props.push({ k: kind, x, y }); m.p[m.i(x, y)] = m.props.length; m.set(x, y, 1);
        if (G.PROP_LIGHT[kind]) m.lights.push({ x: x * 16 + 8, y: y * 16 + 4, r: G.PROP_LIGHT[kind].r, c: G.PROP_LIGHT[kind].c || th.light || '#ffb060', kind: G.PROP_LIGHT[kind].k });
      }
    });
    // luci sui muri per i temi bui
    if (th.dark) {
      for (const q of m.rooms) {
        for (let i = 0; i < 2; i++) {
          const x = q.x + 1 + Math.floor(r() * (q.w - 2)), y = q.y - 1;
          if (m.get(x, y) === 1 && m.get(x, y + 1) === 0) { m.props.push({ k: 'walltorch', x, y, wall: true }); m.lights.push({ x: x * 16 + 8, y: y * 16 + 12, r: 70, c: th.light || '#ff9a40', kind: 'flame' }); }
        }
      }
    }
    // decorazioni a terra
    const nd = Math.floor(W * H / 9);
    for (let k = 0; k < nd; k++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * H);
      if (m.get(x, y) !== 0) continue;
      m.decals.push({ k: th.decals[Math.floor(r() * th.decals.length)], x: x * 16 + Math.floor(r() * 10) + 3, y: y * 16 + Math.floor(r() * 10) + 3, v: r() });
    }

    // stanze speciali, nemici, casse, monete
    const last = mains[mains.length - 1];
    m.start = { x: mains[0].mx * 16 + 8, y: mains[0].my * 16 + 8 };
    m.arenas = [];
    if (!boss) {
      const na = Math.min(def.arenas || 0, mains.length - 2);
      for (let k = 0; k < na; k++) m.arenas.push(Math.max(1, Math.min(mains.length - 2, Math.round((k + 1) * (mains.length - 1) / (na + 1)))));
      mains.forEach((q, qi) => {
        if (qi === 0 || m.arenas.includes(qi)) return;
        const cnt = Math.round((1.5 + q.w * q.h / 45) * (0.6 + (def.density || 0.5)));
        for (let k = 0; k < cnt; k++) {
          for (let tries = 0; tries < 10; tries++) {
            const x = q.x + 1 + Math.floor(r() * (q.w - 2)), y = q.y + 1 + Math.floor(r() * (q.h - 2));
            if (!free(x, y)) continue;
            m.spawns.push({ x: x * 16 + 8, y: y * 16 + 8, room: qi }); break;
          }
        }
      });
      for (const q of m.rooms) {
        const nc = q.side ? 3 : (r() < 0.6 ? 1 + Math.floor(r() * 2) : 0);
        for (let k = 0; k < nc; k++) { const x = q.x + 1 + Math.floor(r() * (q.w - 2)), y = q.y + 1 + Math.floor(r() * (q.h - 2)); if (free(x, y) && !onPath(q, x, y)) m.crates.push({ x: x * 16 + 8, y: y * 16 + 8 }); }
        const nco = q.side ? 8 : 3;
        const bx = q.mx + Math.floor((r() - 0.5) * (q.w - 4)), by = q.my + Math.floor((r() - 0.5) * (q.h - 4));
        for (let k = 0; k < nco; k++) { const x = bx + (k % 3) - 1, y = by + Math.floor(k / 3) - 1; if (free(x, y)) m.coins.push({ x: x * 16 + 8, y: y * 16 + 8 }); }
      }
      // cancelli delle arene: passaggi che entrano nella stanza
      m.gates = {};
      for (let ai = 0; ai < mains.length; ai++) {
        const q = mains[ai], g = [];
        for (let x = q.x - 1; x <= q.x + q.w; x++) for (let y = q.y - 1; y <= q.y + q.h; y++) {
          const border = x === q.x - 1 || x === q.x + q.w || y === q.y - 1 || y === q.y + q.h;
          if (border && m.get(x, y) === 0) g.push([x, y]);
        }
        m.gates[ai] = g;
      }
      m.exit = { x: (last.x + last.w - 2) * 16 + 8, y: last.my * 16 + 8 };
      // l'uscita deve essere libera
      m.set(last.x + last.w - 2, last.my, 0); m.p[m.i(last.x + last.w - 2, last.my)] = 0;
      m.lastRoom = mains.length - 1;
      let mid = Math.floor((mains.length - 1) / 2); while (m.arenas.includes(mid) && mid > 1) mid--;
      m.mid = mid;
      // punti liberi garantiti per gli obiettivi (centro di ogni stanza)
      m.spot = (ri, dx, dy) => { const q = mains[ri], x = G.clamp(q.mx + (dx || 0), q.x + 1, q.x + q.w - 2), y = G.clamp(q.my + (dy || 0), q.y + 1, q.y + q.h - 2); m.set(x, y, 0); m.p[m.i(x, y)] = 0; return { x: x * 16 + 8, y: y * 16 + 8 }; };
    } else {
      m.boss = { x: (mains[0].x + mains[0].w - 6) * 16 + 8, y: mains[0].my * 16 + 8 };
      m.start = { x: (mains[0].x + 4) * 16 + 8, y: mains[0].my * 16 + 8 };
      m.gates = {};
    }
    return m;
  };
})(window.G);
