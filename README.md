# Mikhail il Sanguinario

Gioco di pirati 2D visto dall'alto: Mikhail, Kolya e la loro ciurma alla ricerca del tesoro del Leviatano.

- **Capitolo I — Il Forziere del Leviatano**: 42 livelli, due finali.
- **Capitolo II — Sangue Korsak**: Atti I–III giocabili (24 livelli), Atti IV–V in arrivo.

## Installare l'app sul telefono (Android)

1. Apri il gioco con Chrome dall'indirizzo GitHub Pages del progetto.
2. Tocca **Installa sul telefono** nella schermata iniziale (oppure menu ⋮ di Chrome → *Installa app*).
3. L'icona di Mikhail compare tra le app: si apre a tutto schermo e funziona anche senza internet.

## Aggiornamenti

Quando esce una nuova versione, aprendo l'app compare **«Aggiornamento pronto»**: un tocco e si passa alla versione nuova. I salvataggi restano.

## Struttura del codice

| File | Cosa contiene |
|---|---|
| `index.html`, `css/style.css` | pagina e stile |
| `manifest.webmanifest`, `sw.js`, `js/pwa.js`, `icons/` | app installabile, offline, aggiornamenti, trasferimento salvataggi |
| `js/version.js` | numero di versione (si alza con `python3 tools/bump.py X.Y.Z "note"`) |
| `js/core.js`, `js/input.js`, `js/audio.js`, `js/save.js` | basi: utilità, comandi, suoni, salvataggi |
| `js/crew.js`, `js/enemies.js`, `js/navy.js` | personaggi, nemici, Marina, boss |
| `js/levels.js`, `js/story.js` | Capitolo I: livelli e dialoghi |
| `js/levels2.js`, `js/story2.js`, `js/chapters.js` | Capitolo II e cambio di capitolo |
| `js/ships.js`, `js/shipyard.js`, `js/covo.js` | navi, cantiere di Ivan, covo |
| `js/art-*.js`, `js/fx.js`, `js/cine.js` | grafica pixel art, effetti, scene |
| `js/gen.js`, `js/field.js`, `js/goals.js`, `js/ai.js` | livelli a piedi, obiettivi, intelligenza artificiale |
| `js/sea.js` | battaglie navali |
| `js/hud.js`, `js/ui.js`, `js/game.js` | interfaccia, schermate, flusso di gioco |
