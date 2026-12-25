/* save.js — salvataggio dei progressi nel browser (localStorage, con fallback in memoria).
   Ogni capitolo ha il suo salvataggio: il Capitolo II parte da quello del primo (livelli ciurma, finale scelto). */
(function (G) {
  const KEYS = { 1: 'mikhail_sanguinario_v1', 2: 'mikhail_sanguinario_ch2' };
  const LAST = 'mikhail_sanguinario_last';
  const S = G.Save = { data: null, ch: 1 };

  const CREW_LV = { mikhail: 1, kolya: 1, isabela: 1, tobias: 1, yara: 1, pepe: 1, ivanCap: 3, saskia: 1, bram: 1, fenn: 1 };

  S.fresh = function (ch) {
    const d = {
      ch: ch || 1,
      unlocked: 1,            // id massimo giocabile
      done: {},               // id -> true
      coins: 0,
      keys: 0,
      crewLv: Object.assign({}, CREW_LV),
      ship: { tier: 1, sails: 0, cannons: 0, hull: 0 },
      seenPrologue: false,
      ending: null,
      music: true, sfx: true
    };
    if (ch === 2) {
      d.mats = { legno: 0, ferro: 0, tela: 0, polvere: 0 };
      d.ship2 = G.Yard ? G.Yard.fresh() : null;
      d.bps = [];             // progetti del cantiere trovati
      d.buff = null;          // piatto della taverna per il prossimo livello
    }
    return d;
  };
  function read(ch) { try { const s = localStorage.getItem(KEYS[ch]); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  S.has = function (ch) { const d = read(ch || S.ch); return !!(d && d.seenPrologue); };
  S.peek = read;
  S.lastCh = function () { try { return +localStorage.getItem(LAST) || 1; } catch (e) { return 1; } };
  // il Capitolo II si apre dopo aver visto un finale del primo
  S.ch2Open = function () { const d = read(1); return !!(d && d.ending); };

  S.load = function (ch) {
    ch = ch || S.lastCh(); S.ch = ch;
    const d = read(ch), f = S.fresh(ch);
    if (d) {
      S.data = Object.assign(f, d);
      S.data.crewLv = Object.assign(f.crewLv, d.crewLv || {});
      S.data.ship = Object.assign(S.fresh().ship, d.ship || {});
      if (ch === 2) { S.data.mats = Object.assign(S.fresh(2).mats, d.mats || {}); if (G.Yard) S.data.ship2 = G.Yard.fix(d.ship2); }
    } else S.data = f;
    S.data.ch = ch;
    try { localStorage.setItem(LAST, String(ch)); } catch (e) {}
    return S.data;
  };
  S.save = function () { try { localStorage.setItem(KEYS[S.ch], JSON.stringify(S.data)); } catch (e) { /* storage non disponibile */ } };
  S.newGame = function () {
    const keepAudio = S.data ? { music: S.data.music, sfx: S.data.sfx } : {};
    const d = Object.assign(S.fresh(S.ch), keepAudio);
    if (S.ch === 2) {
      // eredità del primo capitolo: livelli della ciurma, finale, parte del bottino
      const p = read(1) || {};
      d.ending = p.ending || 'take';
      if (p.crewLv) for (const k in p.crewLv) d.crewLv[k] = Math.max(d.crewLv[k] || 1, p.crewLv[k]);
      d.crewLv.ivanCap = Math.max(3, Math.round(((p.crewLv && p.crewLv.mikhail) || 2) * 0.8));
      if (d.ending === 'take') { d.coins = 900; d.mats = { legno: 8, ferro: 6, tela: 4, polvere: 4 }; }
      else { d.coins = 250; d.mats = { legno: 3, ferro: 2, tela: 2, polvere: 1 }; }
    }
    S.data = d; S.save();
  };
})(window.G);
