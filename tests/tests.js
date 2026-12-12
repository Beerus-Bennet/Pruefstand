/* ============================================================
   Prüfstand – Verzeichnis aller Tests
   ------------------------------------------------------------
   Diese Datei lesen die Website UND der Service Worker (daher „self“ statt „window“).

   Neuen Test hinzufügen:
   1. Ordner tests/<id>/ anlegen, darin <id>.js (Pflicht) und <id>.css (optional).
      Vorlage: tests/_vorlage/vorlage.js
   2. Hier einen Eintrag ergänzen (Reihenfolge = Reihenfolge in Tab-Leiste und Begrüßung).
   3. Vorschaubilder start/shots/<id>-light.webp und <id>-dark.webp aufnehmen (390 × 844 px, 1,5-fach).
   4. Versionsnummer in index.html und sw.js erhöhen.
   In der Tab-Leiste stehen die Übersicht und die ersten vier Tests; alle weiteren
   erreicht man über die Übersicht und die Begrüßung.
   ============================================================ */
self.TESTS = [
  {
    id: 'iq',
    name: 'IQ-Test',
    titel: 'Kognia IQ-Test',
    desc: '30 Aufgaben aus 8 Denkbereichen, die sich deinem Niveau anpassen – mit IQ-Schätzung und Auswertung.',
    dauer: 'ca. 20 Min.',
    umfang: '30 Aufgaben',
    icon: '<path d="M9.5 4.5a3 3 0 0 0-3 3v.3a3 3 0 0 0-2 2.8 3 3 0 0 0 1 2.2 3 3 0 0 0 1.2 4.2 3 3 0 0 0 5.3 1.5V6.5a2 2 0 0 0-2.5-2z"/><path d="M14.5 4.5a3 3 0 0 1 3 3v.3a3 3 0 0 1 2 2.8 3 3 0 0 1-1 2.2 3 3 0 0 1-1.2 4.2 3 3 0 0 1-5.3 1.5"/><path d="M12 8.5h1.5M12 12.5h2.5M12 16h1.5"/>',
    files: ['tests/iq/iq.css', 'tests/iq/iq.js'],
    hinweis: 'Der Kognia IQ-Test dient der Unterhaltung und Selbsteinschätzung. Der IQ-Wert wird statistisch aus deinen Antworten und den Schwierigkeiten der Aufgaben geschätzt (Item-Response-Theorie, adaptive Auswahl). Er ist kein klinisch normierter Intelligenztest und ersetzt keine psychologische Diagnostik; für Bewerbungen, Gutachten oder Diagnosen ist er nicht geeignet. Alle Aufgaben und Grafiken wurden eigens entwickelt.'
  },
  {
    id: 'farbsehen',
    name: 'Farbsehen',                     // kurz: Tab-Leiste, Begrüßung, Übersicht
    titel: 'Farbsehtest',                  // Überschrift im Test
    desc: 'Zahlen in Punkttafeln erkennen und Rot-, Grün- und Blau-Gelb-Sehen prüfen.',
    dauer: 'ca. 3 Min.',
    umfang: '17 Tafeln',
    // Symbol: SVG-Pfade im 24×24-Raster, als Linie gezeichnet
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9.5" r="1.6"/><circle cx="14.6" cy="9" r="1.3"/><circle cx="12.8" cy="14.6" r="2"/><circle cx="8.2" cy="14.4" r="1.1"/>',
    files: ['tests/farbsehen/farbsehen.css', 'tests/farbsehen/farbsehen.js'],
    // Zweckbestimmung – erscheint unter Info & Rechtliches → Hinweise zu den Tests
    hinweis: 'Der Farbsehtest ist ein Selbsttest zur Orientierung und Unterhaltung. Er stellt keine Diagnose und ersetzt keine Untersuchung beim Augenarzt oder Optiker. Bildschirme zeigen Farben unterschiedlich an, Ergebnisse können daher abweichen. Für Führerschein, Berufseignung oder andere amtliche Zwecke ist er nicht geeignet. Alle Tafeln werden bei jedem Durchlauf neu auf dem Gerät berechnet; Abbildungen anderer Farbtests werden nicht verwendet.'
  }
];
