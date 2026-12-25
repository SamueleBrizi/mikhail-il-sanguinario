/* input.js — tastiera + touch: levetta fluttuante (compare sotto al dito nella metà sinistra) e pulsanti a destra */
(function (G) {
  const I = G.Input = { k: {}, cur: {}, prev: {}, tb: {}, stick: { x: 0, y: 0, on: false, id: null }, touch: false, sx: 0, sy: 0, ax: 0, num: [] };
  const B = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    attack: ['KeyJ', 'KeyX', 'KeyK'], special: ['KeyL', 'KeyC', 'KeyE'], dash: ['Space', 'ShiftLeft', 'ShiftRight'],
    swap: ['KeyQ', 'Tab'], pause: ['Escape', 'KeyP'], ok: ['Enter', 'NumpadEnter']
  };
  const GAMEKEYS = new Set([].concat(...Object.values(B), ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6']));

  I.init = function () {
    addEventListener('keydown', (e) => {
      if (GAMEKEYS.has(e.code)) e.preventDefault();
      I.k[e.code] = true; G.Audio.init();
      const n = /^Digit([1-6])$/.exec(e.code); if (n && !e.repeat) I.num.push(+n[1] - 1);
      if (I.onKey) I.onKey(e);
    });
    addEventListener('keyup', (e) => { I.k[e.code] = false; });
    addEventListener('blur', () => { I.k = {}; I.tb = {}; I.stick.on = false; I.stick.x = I.stick.y = 0; });
    I.touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
    if (I.touch) document.body.classList.add('touch');
    addEventListener('touchstart', () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } }, { passive: true });
    setupTouch();
  };

  function setupTouch() {
    const root = document.getElementById('touch');
    const zone = root.querySelector('.stickzone'), base = root.querySelector('.stickbase'), knob = root.querySelector('.stickknob');
    const R = 44;
    function upd(e) {
      let dx = e.clientX - I.stick.ox, dy = e.clientY - I.stick.oy;
      const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
      I.stick.x = dx / R; I.stick.y = dy / R;
      knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    }
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault(); G.Audio.init();
      I.stick.on = true; I.stick.id = e.pointerId; I.stick.ox = e.clientX; I.stick.oy = e.clientY;
      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('on'); upd(e);
    });
    zone.addEventListener('pointermove', (e) => { if (I.stick.on && e.pointerId === I.stick.id) upd(e); });
    const end = (e) => { if (e.pointerId !== I.stick.id) return; I.stick.on = false; I.stick.x = I.stick.y = 0; base.classList.remove('on'); base.style.left = ''; base.style.top = ''; knob.style.transform = 'translate(-50%,-50%)'; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    document.querySelectorAll('[data-a]').forEach((b) => {
      const a = b.dataset.a;
      const dn = (e) => { e.preventDefault(); e.stopPropagation(); G.Audio.init(); I.tb[a] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
      const up = () => { I.tb[a] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
  }

  I.update = function () {
    for (const a in B) {
      I.prev[a] = I.cur[a]; let v = false;
      for (const c of B[a]) if (I.k[c]) { v = true; break; }
      if (I.tb[a]) v = true; I.cur[a] = v;
    }
    I.sx = I.stick.on ? I.stick.x : 0; I.sy = I.stick.on ? I.stick.y : 0;
    if (I.stick.on) { if (I.sx < -0.33) I.cur.left = true; if (I.sx > 0.33) I.cur.right = true; if (I.sy > 0.6) I.cur.down = true; if (I.sy < -0.6) I.cur.up = true; }
    I.ax = (I.cur.right ? 1 : 0) - (I.cur.left ? 1 : 0);
    I.numHit = I.num.slice(); I.num.length = 0;
  };
  // movimento analogico (levetta) o a 8 direzioni (tastiera)
  I.move = function () {
    let x = 0, y = 0;
    if (I.k.KeyW || I.k.ArrowUp) y -= 1; if (I.k.KeyS || I.k.ArrowDown) y += 1;
    if (I.k.KeyA || I.k.ArrowLeft) x -= 1; if (I.k.KeyD || I.k.ArrowRight) x += 1;
    if (x || y) { const m = Math.hypot(x, y); return { x: x / m, y: y / m }; }
    if (I.stick.on) { const m = Math.hypot(I.sx, I.sy); if (m < 0.15) return { x: 0, y: 0 }; const k = Math.min(1, m) / m; return { x: I.sx * k, y: I.sy * k }; }
    return { x: 0, y: 0 };
  };
  I.down = (a) => !!I.cur[a];
  I.hit = (a) => !!I.cur[a] && !I.prev[a];
  I.hitNum = (k) => (I.numHit || []).includes(k);
  I.clear = function () { for (const a in B) I.prev[a] = true; I.tb = {}; I.num.length = 0; };
  I.tap = function (a) { I.tb[a] = true; setTimeout(() => { I.tb[a] = false; }, 90); };

  I.setMode = function (m) {
    const r = document.getElementById('touch');
    r.dataset.mode = m; r.classList.toggle('on', m === 'land' || m === 'sea');
    r.querySelectorAll('span[data-land]').forEach((s) => { s.textContent = m === 'sea' ? s.dataset.sea : s.dataset.land; });
  };
  I.label = function (a) {
    if (I.touch) return { move: 'la levetta (dito a sinistra)', attack: 'COLPO', special: 'FURIA', dash: 'SCATTO', swap: 'CAMBIO', fire: 'FUOCO', broad: 'BORDATA', boost: 'VENTO' }[a];
    return { move: 'WASD o frecce', attack: 'J', special: 'L', dash: 'SPAZIO', swap: 'Q o 1-6', fire: 'J', broad: 'L', boost: 'SPAZIO' }[a];
  };
})(window.G);
