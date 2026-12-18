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
    desc: 'Zahlen in Punkttafeln erkennen, Rot-, Grün- und Blau-Gelb-Sehen prüfen und feinste Farbabstufungen finden.',
    dauer: 'ca. 4 Min.',
    umfang: '17 Tafeln + 10 Raster',
    // Symbol: SVG-Pfade im 24×24-Raster, als Linie gezeichnet
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9.5" r="1.6"/><circle cx="14.6" cy="9" r="1.3"/><circle cx="12.8" cy="14.6" r="2"/><circle cx="8.2" cy="14.4" r="1.1"/>',
    files: ['tests/farbsehen/farbsehen.css', 'tests/farbsehen/farbsehen.js'],
    // Zweckbestimmung – erscheint unter Info & Rechtliches → Hinweise zu den Tests
    hinweis: 'Der Farbsehtest ist ein Selbsttest zur Orientierung und Unterhaltung. Er stellt keine Diagnose und ersetzt keine Untersuchung beim Augenarzt oder Optiker. Bildschirme zeigen Farben unterschiedlich an, Ergebnisse können daher abweichen. Für Führerschein, Berufseignung oder andere amtliche Zwecke ist er nicht geeignet. Alle Tafeln werden bei jedem Durchlauf neu auf dem Gerät berechnet; Abbildungen anderer Farbtests werden nicht verwendet.'
  },
  {
    id: 'reaktion',
    name: 'Reaktion',
    titel: 'Reaktionstest',
    desc: '20 Aktionen in vier kurzen Teilen: einfache Reaktion, Pfeile, Farbregeln und Ablenkung – ergeben einen Reaktionswert.',
    dauer: 'ca. 2 Min.',
    umfang: '20 Aktionen',
    icon: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2z"/>',
    files: ['tests/gemeinsam/gemeinsam.css', 'tests/gemeinsam/gemeinsam.js', 'tests/reaktion/reaktion.css', 'tests/reaktion/reaktion.js'],
    hinweis: 'Der Reaktionstest dient der Unterhaltung und Selbsteinschätzung. Bildschirm, Eingabegerät und Browser verzögern jede Messung um einige Millisekunden; Ergebnisse verschiedener Geräte sind daher nur eingeschränkt vergleichbar. Er ist keine medizinische, arbeits- oder verkehrspsychologische Untersuchung und sagt nichts über die Fahrtauglichkeit aus.'
  },
  {
    id: 'gedaechtnis',
    name: 'Gedächtnis',
    titel: 'Gedächtnistest',
    desc: 'Zahlen- und Blockspanne, Zahlen rückwärts und das Wiedererkennen gelernter Wörter.',
    dauer: 'ca. 8 Min.',
    umfang: '5 Teile',
    icon: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
    files: ['tests/gemeinsam/gemeinsam.css', 'tests/gemeinsam/gemeinsam.js', 'tests/gedaechtnis/gedaechtnis.css', 'tests/gedaechtnis/gedaechtnis.js'],
    hinweis: 'Der Gedächtnistest dient der Unterhaltung und Selbsteinschätzung. Die Einordnung beruht auf groben Durchschnittswerten Erwachsener und ist nicht normiert. Er ist keine neuropsychologische Untersuchung und eignet sich nicht, um Gedächtnisstörungen oder Demenz zu erkennen oder auszuschließen. Alle Aufgaben wurden eigens entwickelt.'
  },
  {
    id: 'hoeren',
    name: 'Hören',
    titel: 'Hörtest',
    desc: 'Hörschwelle beider Ohren bei fünf Tonhöhen, obere Hörgrenze und Tonhöhengehör. Mit Kopfhörern.',
    dauer: 'ca. 6 Min.',
    umfang: '26 Messungen',
    icon: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>',
    files: ['tests/gemeinsam/gemeinsam.css', 'tests/gemeinsam/gemeinsam.js', 'tests/hoeren/hoeren.css', 'tests/hoeren/hoeren.js'],
    hinweis: 'Der Hörtest ist ein Selbsttest zur Orientierung. Weil Gerät und Kopfhörer nicht kalibriert sind, misst er keine Hörverluste in Dezibel, sondern vergleicht die Ohren und Tonhöhen untereinander. Er stellt keine Diagnose und ersetzt keine Untersuchung beim HNO-Arzt oder Hörakustiker. Bitte mit geringer Lautstärke beginnen und bei Unbehagen abbrechen.'
  },
  {
    id: 'wissen',
    name: 'Wissen',
    titel: 'Allgemeinwissen',
    desc: '24 Fragen aus Geschichte, Geografie, Wissenschaft, Kultur, Politik und Sport.',
    dauer: 'ca. 8 Min.',
    umfang: '24 Fragen',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    files: ['tests/gemeinsam/gemeinsam.css', 'tests/gemeinsam/gemeinsam.js', 'tests/wissen/wissen.js'],
    hinweis: 'Das Allgemeinwissensquiz dient der Unterhaltung. Der Wissenswert gibt den Anteil richtiger Antworten an, schwere Fragen zählen stärker; er ist kein normierter Test. Alle Fragen wurden eigens formuliert.'
  },
  {
    id: 'biologie',
    name: 'Biologie',
    titel: 'Biologietest',
    desc: '24 Fragen von der Zelle über Genetik und den menschlichen Körper bis zur Ökologie.',
    dauer: 'ca. 8 Min.',
    umfang: '24 Fragen',
    icon: '<path d="M5 20c0-9.5 5.5-15 15-15 0 9.5-5.5 15-15 15z"/><path d="M5 20 14.5 10.5"/>',
    files: ['tests/gemeinsam/gemeinsam.css', 'tests/gemeinsam/gemeinsam.js', 'tests/biologie/biologie.js'],
    hinweis: 'Der Biologietest dient der Unterhaltung und Selbsteinschätzung. Der Wissenswert gibt den Anteil richtiger Antworten an, schwere Fragen zählen stärker; er ist kein normierter Test und keine Schulnote. Alle Fragen wurden eigens formuliert.'
  }
];
