/* input.js — tastiera + comandi touch (levetta virtuale e pulsanti) unificati in azioni */
(function (G) {
  const I = G.Input = { k: {}, cur: {}, prev: {}, tb: {}, stick: { x: 0, y: 0, on: false, id: null }, touch: false, sx: 0, sy: 0, ax: 0 };
  const B = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'KeyK', 'KeyZ'], attack: ['KeyJ', 'KeyX'], special: ['KeyL', 'KeyC'],
    dash: ['ShiftLeft', 'ShiftRight', 'KeyV'], swap: ['KeyQ', 'Tab'], pause: ['Escape', 'KeyP'], ok: ['Enter', 'NumpadEnter']
  };
  const GAMEKEYS = new Set([].concat(...Object.values(B)));

  I.init = function () {
    addEventListener('keydown', (e) => {
      if (GAMEKEYS.has(e.code) && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) e.preventDefault();
      I.k[e.code] = true; G.Audio.init();
      if (I.onKey) I.onKey(e);
    });
    addEventListener('keyup', (e) => { I.k[e.code] = false; });
    addEventListener('blur', () => { I.k = {}; I.tb = {}; I.stick.on = false; });
    I.touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
    if (I.touch) document.body.classList.add('touch');
    addEventListener('touchstart', () => {
      if (!I.touch) { I.touch = true; document.body.classList.add('touch'); }
    }, { passive: true });
    setupTouch();
  };

  function setupTouch() {
    const root = document.getElementById('touch');
    const zone = root.querySelector('.stickzone');
    const base = root.querySelector('.stickbase');
    const knob = root.querySelector('.stickknob');
    const R = 46;
    function upd(e) {
      let dx = e.clientX - I.stick.ox, dy = e.clientY - I.stick.oy;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      I.stick.x = dx / R; I.stick.y = dy / R;
      knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    }
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault(); G.Audio.init();
      I.stick.on = true; I.stick.id = e.pointerId; I.stick.ox = e.clientX; I.stick.oy = e.clientY;
      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px';
      base.classList.add('on'); upd(e);
    });
    zone.addEventListener('pointermove', (e) => { if (I.stick.on && e.pointerId === I.stick.id) upd(e); });
    const end = (e) => {
      if (e.pointerId !== I.stick.id) return;
      I.stick.on = false; I.stick.x = I.stick.y = 0; base.classList.remove('on');
      knob.style.transform = 'translate(-50%,-50%)';
    };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    root.querySelectorAll('[data-a]').forEach((b) => {
      const a = b.dataset.a;
      const dn = (e) => { e.preventDefault(); G.Audio.init(); I.tb[a] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
      const up = () => { I.tb[a] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', dn);
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
  }

  // chiamato una volta per passo di simulazione
  I.update = function () {
    for (const a in B) {
      I.prev[a] = I.cur[a];
      let v = false;
      for (const c of B[a]) if (I.k[c]) { v = true; break; }
      if (I.tb[a]) v = true;
      I.cur[a] = v;
    }
    I.sx = 0; I.sy = 0;
    const s = I.stick;
    if (s.on) {
      I.sx = s.x; I.sy = s.y;
      if (s.x < -0.33) I.cur.left = true;
      if (s.x > 0.33) I.cur.right = true;
      if (s.y > 0.62) I.cur.down = true;
      if (s.y < -0.62) I.cur.up = true;
    }
    I.ax = (I.cur.right ? 1 : 0) - (I.cur.left ? 1 : 0);
  };
  I.down = (a) => !!I.cur[a];
  I.hit = (a) => !!I.cur[a] && !I.prev[a];
  I.eat = (a) => { I.prev[a] = true; I.cur[a] = true; };
  I.clear = function () { for (const a in B) { I.prev[a] = true; } I.tb = {}; };

  I.setMode = function (m) {
    const r = document.getElementById('touch');
    r.dataset.mode = m;
    r.classList.toggle('on', m === 'land' || m === 'sea');
    r.querySelectorAll('span[data-land]').forEach((s) => { s.textContent = m === 'sea' ? s.dataset.sea : s.dataset.land; });
    const base = r.querySelector('.stickbase');
    base.classList.toggle('idle', m === 'land' || m === 'sea');
  };
  I.label = function (a) {
    if (I.touch) return { move: 'la levetta', jump: 'SALTO', attack: 'COLPO', special: 'FURIA', dash: 'SCATTO', swap: 'CAMBIO', fire: 'FUOCO', broad: 'BORDATA', boost: 'VENTO', down: 'levetta giù' }[a];
    return { move: '← → o A D', jump: 'SPAZIO', attack: 'J', special: 'L', dash: 'SHIFT', swap: 'Q', fire: 'J', broad: 'L', boost: 'SHIFT', down: '↓' }[a];
  };
})(window.G);
