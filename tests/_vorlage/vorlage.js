/* ============================================================
   Prüfstand – Vorlage für einen neuen Test
   ------------------------------------------------------------
   1. Ordner kopieren: tests/_vorlage/ → tests/<id>/ und Datei in <id>.js umbenennen.
   2. Eintrag in tests/tests.js ergänzen (id, name, titel, desc, dauer, umfang, icon, files, hinweis).
   3. Vorschaubilder start/shots/<id>-light.webp und <id>-dark.webp aufnehmen.
   4. Versionsnummer in index.html und sw.js erhöhen.

   Der Rahmen lädt die Dateien erst, wenn der Test zum ersten Mal geöffnet wird,
   und ruft dann mount(panel, ctx) auf. Alles, was der Test braucht, steht in ctx:

   ctx.meta              der Eintrag aus tests/tests.js
   ctx.panel             der Bereich (<section>), in den der Test seine Oberfläche schreibt
   ctx.running(an)       Testmodus an/aus: blendet Tab-Leiste und Fußzeile aus
   ctx.abbrechen(knopf, fn) Rückfrage „nicht gewertet“ am Abbrechen-Knopf (class="ab-btn") zeigen; fn() beendet den Test ohne saveResult
   ctx.vibrieren(muster) Handy vibrieren lassen (ms oder Muster) – nur wenn Gerät und Einstellung es erlauben
   ctx.isActive()        true, wenn der Test gerade sichtbar ist (für Tastaturkürzel)
   ctx.saveResult(r)     Ergebnis in der Übersicht speichern (nur auf dem Gerät, nur wenn erlaubt)
                         r = { score: 0–100 oder null, headline: 'Kurzfazit', parts: [['Teil', 'Wert'], …] }
                         gibt true zurück, wenn gespeichert wurde
   ctx.toast(text, opt)  kurzer Hinweis unten ({ type: 'error', timeout: ms })
   ctx.openInfo('tests') Info & Rechtliches öffnen (about, tests, privacy, imprint, licenses)
   ctx.escHtml(text)     Text sicher in HTML einsetzen
   ctx.settings          Einstellungen der Website (get/set/on)

   Gestaltung: die Bausteine des Rahmens nutzen (section-title, section-sub, card, btn,
   btn secondary, btn-row, hint, checklist, details.info, warnbox). Eigene Klassen mit
   einem Kürzel des Tests beginnen (wie „fs-“ beim Farbsehtest) und in <id>.css ablegen.
   ============================================================ */
(() => {
TestHub.define('vorlage', {
  mount(panel, ctx){
    panel.innerHTML = `
      <p class="section-title">${ctx.escHtml(ctx.meta.titel || ctx.meta.name)}</p>
      <p class="section-sub">${ctx.escHtml(ctx.meta.desc)}</p>
      <div class="card"><p class="card-title">Frage 1 von 1</p><p>Wie viele Seiten hat ein Würfel?</p></div>
      <div class="btn-row"><button type="button" class="btn secondary" data-a="4">4</button><button type="button" class="btn secondary" data-a="6">6</button></div>
      <p class="hint" id="vl-out"></p>`;
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const richtig = b.dataset.a === '6';
      const saved = ctx.saveResult({ score: richtig ? 100 : 0, headline: richtig ? 'Richtig' : 'Leider falsch', parts: [['Fragen', richtig ? '1/1' : '0/1']] });
      panel.querySelector('#vl-out').textContent = (richtig ? 'Richtig!' : 'Leider falsch.') + (saved ? ' Gespeichert in der Übersicht.' : '');
    });
  },
  show(){ /* optional: wird bei jedem Öffnen des Bereichs aufgerufen */ },
  hide(){ /* optional: wird beim Verlassen des Bereichs aufgerufen */ }
});
})();
