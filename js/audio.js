/* audio.js — effetti sonori sintetizzati e musiche piratesche (WebAudio, nessun file esterno) */
(function (G) {
  const A = G.Audio = { ctx: null, music: true, sfx: true, track: null, step: 0, next: 0 };

  A.init = function () {
    if (A.ctx) { A.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      A.ctx = new AC();
      A.out = A.ctx.createGain(); A.out.gain.value = 0.55; A.out.connect(A.ctx.destination);
      A.mg = A.ctx.createGain(); A.mg.gain.value = A.music ? 0.32 : 0; A.mg.connect(A.out);
      A.sg = A.ctx.createGain(); A.sg.gain.value = A.sfx ? 0.85 : 0; A.sg.connect(A.out);
      const len = A.ctx.sampleRate;
      A.nb = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
      const d = A.nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      A.next = A.ctx.currentTime + 0.1;
      setInterval(A.tick, 50);
    } catch (e) { A.ctx = null; }
  };
  A.resume = function () { try { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); } catch (e) {} };
  A.setMusicOn = function (v) { A.music = v; if (A.mg) A.mg.gain.value = v ? 0.32 : 0; };
  A.setSfxOn = function (v) { A.sfx = v; if (A.sg) A.sg.gain.value = v ? 0.85 : 0; };

  function env(g, t, a, d, v) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  A.tone = function (f, d, type, v, f2, delay, dest) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime + Math.max(0, delay || 0);
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    env(g, t, 0.006, d, v || 0.2); o.connect(g); g.connect(dest || A.sg);
    o.start(t); o.stop(t + d + 0.05);
  };
  A.noise = function (d, v, ftype, freq, delay, f2, dest) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime + Math.max(0, delay || 0);
    const s = A.ctx.createBufferSource(); s.buffer = A.nb;
    const f = A.ctx.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.setValueAtTime(freq || 1000, t);
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + d);
    const g = A.ctx.createGain(); env(g, t, 0.003, d, v);
    s.connect(f); f.connect(g); g.connect(dest || A.sg);
    s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  };

  const SFX = {
    slash: () => { A.noise(0.09, 0.22, 'highpass', 2600); A.tone(760, 0.07, 'triangle', 0.05, 260); },
    heavy: () => { A.noise(0.2, 0.32, 'lowpass', 900, 0, 200); A.tone(150, 0.16, 'square', 0.07, 55); },
    hit: () => { A.tone(230, 0.08, 'square', 0.13, 70); A.noise(0.07, 0.28, 'bandpass', 1800); },
    crit: () => { A.tone(140, 0.14, 'square', 0.16, 45); A.noise(0.14, 0.4, 'lowpass', 1400, 0, 200); },
    block: () => { A.tone(1500, 0.05, 'square', 0.07, 900); A.tone(2200, 0.08, 'triangle', 0.05); },
    parry: () => { A.tone(1800, 0.05, 'square', 0.07); A.tone(2700, 0.12, 'triangle', 0.06, 0, 0.04); },
    hurt: () => { A.tone(340, 0.18, 'sawtooth', 0.11, 110); },
    jump: () => A.tone(260, 0.11, 'square', 0.06, 560),
    djump: () => A.tone(420, 0.12, 'triangle', 0.08, 900),
    dash: () => A.noise(0.14, 0.2, 'highpass', 1200, 0, 4200),
    coin: () => { A.tone(988, 0.05, 'square', 0.05); A.tone(1319, 0.1, 'square', 0.05, 0, 0.05); },
    shot: () => { A.noise(0.13, 0.35, 'lowpass', 2600, 0, 400); A.tone(900, 0.05, 'square', 0.05, 200); },
    cannon: () => { A.noise(0.5, 0.55, 'lowpass', 520, 0, 80); A.tone(92, 0.35, 'sine', 0.32, 35); },
    splash: () => A.noise(0.35, 0.16, 'bandpass', 900, 0, 300),
    boom: () => { A.noise(0.6, 0.55, 'lowpass', 700, 0, 60); A.tone(70, 0.4, 'sine', 0.3, 30); },
    swap: () => { A.tone(520, 0.08, 'triangle', 0.08); A.tone(780, 0.1, 'triangle', 0.08, 0, 0.07); },
    select: () => A.tone(660, 0.06, 'square', 0.045),
    heal: () => { [523, 659, 784, 1047].forEach((f, i) => A.tone(f, 0.15, 'triangle', 0.07, 0, i * 0.07)); },
    key: () => { [784, 988, 1175, 1568].forEach((f, i) => A.tone(f, 0.2, 'square', 0.055, 0, i * 0.09)); },
    win: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => A.tone(f, 0.22, 'square', 0.055, 0, i * 0.12)); },
    lose: () => { [392, 349, 311, 262].forEach((f, i) => A.tone(f, 0.3, 'triangle', 0.1, 0, i * 0.22)); },
    break: () => { A.noise(0.2, 0.3, 'bandpass', 600); A.tone(140, 0.1, 'square', 0.06, 80); },
    roar: () => { A.noise(0.8, 0.4, 'lowpass', 420, 0, 120); A.tone(110, 0.6, 'sawtooth', 0.11, 55); },
    thunder: () => A.noise(1.4, 0.5, 'lowpass', 300, 0, 40),
    ko: () => A.tone(420, 0.5, 'square', 0.08, 80),
    special: () => { A.tone(220, 0.3, 'sawtooth', 0.08, 880); A.noise(0.3, 0.25, 'highpass', 800, 0, 5000); },
    step: () => A.noise(0.03, 0.05, 'lowpass', 600),
    land: () => A.noise(0.06, 0.1, 'lowpass', 500),
    bell: () => { A.tone(1046, 0.6, 'triangle', 0.08); A.tone(1568, 0.5, 'sine', 0.04, 0, 0.02); }
  };
  A.play = function (n) { if (!A.ctx || !A.sfx) return; const f = SFX[n]; if (f) { try { f(); } catch (e) {} } };

  // ---- musica: sequencer a passi (numeri MIDI, 0 = pausa) ----
  const m2f = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const TR = {
    title: { bpm: 104, lead: 'triangle',
      mel: [62,0,0,0,69,0, 67,0,65,0,64,0, 65,0,0,0,62,0, 57,0,0,0,0,0, 58,0,0,0,65,0, 64,0,62,0,61,0, 62,0,0,0,57,0, 62,0,0,0,0,0],
      bass: [38,0,0,0,0,0, 36,0,0,0,0,0, 34,0,0,0,0,0, 33,0,0,0,0,0, 34,0,0,0,0,0, 33,0,0,0,0,0, 38,0,0,0,0,0, 38,0,0,0,0,0],
      drum: [1,0,0,2,0,0] },
    land: { bpm: 150, lead: 'square',
      mel: [62,0,65, 69,0,67, 65,64,62, 64,0,57, 62,0,65, 69,0,72, 70,69,67, 69,0,0,
            70,0,69, 67,0,65, 64,65,67, 65,0,62, 64,0,61, 62,64,65, 64,62,61, 62,0,0],
      bass: [38,0,0,45,0,0, 38,0,0,45,0,0, 38,0,0,45,0,0, 43,0,0,45,0,0, 43,0,0,50,0,0, 41,0,0,48,0,0, 45,0,0,40,0,0, 38,0,0,45,0,0],
      drum: [1,0,2,1,0,2] },
    sea: { bpm: 126, lead: 'triangle',
      mel: [62,0,0,65,0,64, 62,0,0,57,0,0, 58,0,0,62,0,60, 58,0,57,55,0,0, 57,0,0,60,0,62, 64,0,65,64,0,62, 61,0,0,57,0,61, 62,0,0,0,0,0],
      bass: [38,0,0,45,0,0, 34,0,0,41,0,0, 36,0,0,43,0,0, 31,0,0,38,0,0, 33,0,0,40,0,0, 36,0,0,43,0,0, 33,0,0,40,0,0, 38,0,0,45,0,0],
      drum: [1,0,0,2,0,0] },
    boss: { bpm: 172, lead: 'sawtooth',
      mel: [62,62,0,62,65,0, 64,62,0,61,0,57, 62,62,0,62,65,0, 67,65,0,64,0,61, 58,58,0,58,62,0, 61,58,0,57,0,55, 57,0,61,0,64,0, 69,0,67,0,61,0],
      bass: [38,38,50,38,38,50, 37,37,49,37,37,49, 38,38,50,38,38,50, 37,37,49,37,37,49, 34,34,46,34,34,46, 33,33,45,33,33,45, 33,33,45,33,33,45, 37,37,49,37,37,49],
      drum: [1,0,2,1,1,2] },
    calm: { bpm: 96, lead: 'triangle',
      mel: [69,0,0,67,0,65, 64,0,0,62,0,0, 65,0,0,64,0,62, 61,0,0,0,0,0, 62,0,0,65,0,69, 72,0,0,70,0,69, 67,0,65,64,0,61, 62,0,0,0,0,0],
      bass: [38,0,0,0,0,0, 34,0,0,0,0,0, 36,0,0,0,0,0, 33,0,0,0,0,0],
      drum: [0,0,0,0,0,0] }
  };
  A.setMusic = function (name) {
    if (A.track === name) return;
    A.track = name; A.step = 0; if (A.ctx) A.next = A.ctx.currentTime + 0.12;
  };
  A.tick = function () {
    if (!A.ctx || !A.track) return;
    const tr = TR[A.track]; if (!tr) return;
    const st = 60 / tr.bpm / 2;
    if (A.next < A.ctx.currentTime - 0.5) A.next = A.ctx.currentTime + 0.05;
    while (A.next < A.ctx.currentTime + 0.25) {
      const dl = A.next - A.ctx.currentTime;
      if (A.music) {
        const n = tr.mel[A.step % tr.mel.length];
        if (n) A.tone(m2f(n), st * 0.92, tr.lead, 0.05, 0, dl, A.mg);
        const b = tr.bass[A.step % tr.bass.length];
        if (b) A.tone(m2f(b), st * 1.9, 'triangle', 0.13, 0, dl, A.mg);
        const dd = tr.drum[A.step % tr.drum.length];
        if (dd === 1) { A.noise(0.09, 0.16, 'lowpass', 180, dl, 0, A.mg); A.tone(70, 0.08, 'sine', 0.12, 40, dl, A.mg); }
        else if (dd === 2) A.noise(0.04, 0.05, 'highpass', 6000, dl, 0, A.mg);
      }
      A.next += st; A.step++;
    }
  };
})(window.G);
