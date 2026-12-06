/* save.js — salvataggio dei progressi nel browser (localStorage, con fallback in memoria) */
(function (G) {
  const KEY = 'mikhail_sanguinario_v1';
  const S = G.Save = { data: null };

  S.fresh = function () {
    return {
      unlocked: 1,            // id massimo giocabile
      done: {},               // id -> true
      coins: 0,
      keys: 0,
      crewLv: { mikhail: 1, kolya: 1, isabela: 1, tobias: 1, yara: 1, pepe: 1 },
      ship: { tier: 1, sails: 0, cannons: 0, hull: 0 },
      seenPrologue: false,
      ending: null,
      music: true, sfx: true
    };
  };
  S.has = function () { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  S.load = function () {
    let d = null;
    try { const s = localStorage.getItem(KEY); if (s) d = JSON.parse(s); } catch (e) { d = null; }
    const f = S.fresh();
    if (d) {
      S.data = Object.assign(f, d);
      S.data.crewLv = Object.assign(f.crewLv, d.crewLv || {});
      S.data.ship = Object.assign(S.fresh().ship, d.ship || {});
    } else S.data = f;
    return S.data;
  };
  S.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e) { /* storage non disponibile */ } };
  S.newGame = function () {
    const keepAudio = S.data ? { music: S.data.music, sfx: S.data.sfx } : {};
    S.data = Object.assign(S.fresh(), keepAudio); S.save();
  };
})(window.G);
