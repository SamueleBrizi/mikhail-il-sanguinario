/* chapters.js — i capitoli della saga. Cambiare capitolo sostituisce livelli, atti, storia, ciurma e salvataggio:
   il resto del gioco legge sempre G.LEVELS, G.ACTS, G.STORY, G.crewFor... e non deve sapere in che capitolo è. */
(function (G) {
  const CH = G.CHAPTERS = {
    1: { n: 1, title: 'Il Forziere del Leviatano', ACTS: G.ACTS, LEVELS: G.LEVELS, STORY: G.STORY, total: 42, avail: 42, keys: true,
      order: G.CREW_ORDER, crewFor: G.crewFor, crewKnown: G.crewKnown, leaves: {} },
    2: G.CH2
  };
  G.CH = 1;
  G.chap = () => CH[G.CH];
  G.setChapter = function (n) {
    const c = CH[n]; G.CH = n;
    G.ACTS = c.ACTS; G.LEVELS = c.LEVELS; G.STORY = c.STORY; G.crewFor = c.crewFor; G.crewKnown = c.crewKnown; G.CREW_ORDER = c.order.filter((k) => G.CREW[k]);
    G.Save.load(n);
    document.body.classList.toggle('ch2', n === 2);
  };
  G.levelById = (id) => G.LEVELS[id - 1];
  // ultimo livello giocabile del capitolo
  G.lastLevel = () => Math.min(G.chap().avail, G.chap().total);
})(window.G);
