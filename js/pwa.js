/* pwa.js — l'app sul telefono: registra il service worker, avvisa quando c'è un aggiornamento,
   e permette di trasferire i salvataggi (codice da copiare e incollare). */
(function (G) {
  const P = G.PWA = { version: self.GAME_VERSION || '?' };

  function banner(reg) {
    if (document.getElementById('updBar')) return;
    const b = document.createElement('button');
    b.id = 'updBar'; b.type = 'button';
    b.innerHTML = '<b>Aggiornamento pronto!</b><span>Tocca qui per installare la nuova versione</span>';
    b.addEventListener('click', () => { b.disabled = true; b.querySelector('span').textContent = 'Aggiornamento in corso...'; if (reg.waiting) reg.waiting.postMessage('update'); });
    document.body.appendChild(b);
  }
  // il service worker funziona solo su https (o localhost), non dentro l'anteprima di Claude
  // solo dove l'app è installabile (GitHub Pages o prova in locale): mai nell'anteprima di Claude
  if ('serviceWorker' in navigator && (/github\.io$/.test(location.hostname) || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) banner(reg);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing; if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) banner(reg); });
        });
        // controlla gli aggiornamenti quando l'app torna in primo piano e ogni ora
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
        setInterval(() => reg.update().catch(() => {}), 3600 * 1000);
      }).catch(() => {});
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
    });
  }

  // ---------- pulsante "Installa sul telefono" (Chrome su Android) ----------
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; P.canInstall = true; if (G.UI && G.UI.refreshTitle) G.UI.refreshTitle(); });
  window.addEventListener('appinstalled', () => { deferred = null; P.canInstall = false; });
  P.install = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; P.canInstall = false; if (G.UI.refreshTitle) G.UI.refreshTitle(); }); };

  // ---------- trasferimento salvataggi ----------
  const KEYS = ['mikhail_sanguinario_v1', 'mikhail_sanguinario_ch2', 'mikhail_sanguinario_last', 'pirata_crewmin'];
  P.exportCode = function () {
    if (G.Save && G.Save.data) G.Save.save();
    const o = {}; for (const k of KEYS) { try { const v = localStorage.getItem(k); if (v != null) o[k] = v; } catch (e) {} }
    return 'MIKHAIL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  };
  P.importCode = function (code) {
    code = (code || '').trim();
    if (!code.startsWith('MIKHAIL1:')) return false;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(9)))));
      for (const k of KEYS) if (typeof o[k] === 'string') localStorage.setItem(k, o[k]);
      return true;
    } catch (e) { return false; }
  };
})(window.G);
