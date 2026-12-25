/* core.js — costanti, utilità matematiche, colori, canvas a bassa risoluzione condiviso */
'use strict';
window.G = window.G || {};
(function (G) {
  G.W = 480; G.H = 270; G.T = 16; G.ROWS = 17;
  G.FONT = '"Pixelify Sans", "Courier New", monospace';
  G.TFONT = '"Pirata One", Georgia, serif';

  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  G.rnd = (a, b) => a + Math.random() * (b - a);
  G.rndi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = (a) => a[Math.floor(Math.random() * a.length)];
  G.sign = (v) => (v < 0 ? -1 : 1);
  G.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  G.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  G.angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
  G.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  G.ease = {
    out: (t) => 1 - (1 - t) * (1 - t),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  G.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  G.canvas = function (w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x];
  };

  // ---- colori ----
  const rgbCache = {};
  G.hex2rgb = function (h) {
    if (rgbCache[h]) return rgbCache[h];
    let s = h.replace('#', '');
    if (s.length === 3) s = s.split('').map((c) => c + c).join('');
    const n = parseInt(s, 16);
    return (rgbCache[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  };
  const shadeCache = {};
  const hx = (n) => n.toString(16).padStart(2, '0');
  G.shade = function (h, f) {
    if (!h || h[0] !== '#') return h;
    const k = h + f; if (shadeCache[k]) return shadeCache[k];
    const [r, g, b] = G.hex2rgb(h);
    const m = f >= 0 ? (c) => Math.round(c + (255 - c) * f) : (c) => Math.round(c * (1 + f));
    return (shadeCache[k] = '#' + hx(G.clamp(m(r), 0, 255)) + hx(G.clamp(m(g), 0, 255)) + hx(G.clamp(m(b), 0, 255)));
  };
  G.rgba = function (h, a) { const [r, g, b] = G.hex2rgb(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };
  G.mix = function (a, b, t) {
    const A = G.hex2rgb(a), B = G.hex2rgb(b);
    return '#' + hx(Math.round(G.lerp(A[0], B[0], t))) + hx(Math.round(G.lerp(A[1], B[1], t))) + hx(Math.round(G.lerp(A[2], B[2], t)));
  };

  // canvas pixel-art su cui si disegna tutto il mondo (480x270), poi ingrandito
  const bc = G.canvas(G.W, G.H); G.buf = bc[0]; G.g = bc[1];
  G.S = 2;
  G.setRes = function (w, h) {
    if (G.buf.width === w && G.buf.height === h) return;
    G.W = w; G.H = h; G.buf.width = w; G.buf.height = h; G.g.imageSmoothingEnabled = false;
  };

  // testo nitido sul canvas principale (coordinate del mondo, già scalate)
  G.txt = function (ctx, str, x, y, size, col, align, font, outline) {
    ctx.font = (font === 'title' ? size + 'px ' + G.TFONT : '700 ' + size + 'px ' + G.FONT);
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    if (outline !== false) {
      ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size * 0.28); ctx.strokeStyle = outline || '#140a06';
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = col || '#fff'; ctx.fillText(str, x, y);
  };
})(window.G);
