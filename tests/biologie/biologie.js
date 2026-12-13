/* ============================================================
   Prüfstand – Biologietest
   ------------------------------------------------------------
   20 Fragen je Durchgang aus einem Pool von 62, aus sechs Bereichen, je Bereich
   möglichst eine leichte, mittlere und schwere Frage. Bereits gestellte Fragen
   kommen erst wieder, wenn der Pool aufgebraucht ist. Ablauf in tests/gemeinsam/gemeinsam.js.
   Format: [Bereich, Stufe 1–3, Frage, richtige Antwort, drei falsche Antworten]
   ============================================================ */
(() => {
const FRAGEN = [
  // Zellbiologie
  ['zelle', 1, 'Welches Zellorganell wird oft als „Kraftwerk der Zelle“ bezeichnet?', 'Mitochondrium', 'Ribosom', 'Golgi-Apparat', 'Zellkern'],
  ['zelle', 1, 'Was besitzen Pflanzenzellen, Tierzellen aber nicht?', 'Eine Zellwand aus Cellulose', 'Eine Zellmembran', 'Einen Zellkern', 'Mitochondrien'],
  ['zelle', 1, 'Wie heißt der Vorgang, bei dem Pflanzen mithilfe von Licht Zucker herstellen?', 'Fotosynthese', 'Zellatmung', 'Gärung', 'Verdauung'],
  ['zelle', 2, 'Wo findet die Proteinbiosynthese (Translation) statt?', 'An den Ribosomen', 'Im Zellkern', 'In den Lysosomen', 'In der Vakuole'],
  ['zelle', 2, 'Woraus besteht die Zellmembran hauptsächlich?', 'Aus einer Doppelschicht aus Phospholipiden', 'Aus Cellulose', 'Aus Chitin', 'Aus Stärke'],
  ['zelle', 2, 'Wie heißt die Kernteilung von Körperzellen, bei der zwei erbgleiche Tochterzellen entstehen?', 'Mitose', 'Meiose', 'Osmose', 'Mutation'],
  ['zelle', 3, 'Welche Lebewesen haben keinen echten Zellkern?', 'Prokaryoten, z. B. Bakterien', 'Pilze', 'Pflanzen', 'Tiere'],
  ['zelle', 3, 'Welches Molekül ist der wichtigste unmittelbare Energieträger in der Zelle?', 'ATP', 'DNA', 'Cholesterin', 'Harnstoff'],
  ['zelle', 3, 'In welchem Zellorganell läuft die Fotosynthese ab?', 'Im Chloroplasten', 'Im Mitochondrium', 'Im Ribosom', 'Im Zentriol'],
  ['zelle', 3, 'Wie nennt man die Diffusion von Wasser durch eine halbdurchlässige Membran?', 'Osmose', 'Endocytose', 'Transkription', 'Exocytose'],
  // Genetik
  ['genetik', 1, 'Wofür steht die Abkürzung DNS (englisch DNA)?', 'Desoxyribonukleinsäure', 'Dinukleinsäure', 'Doppelnukleotidstrang', 'Desoxyaminosäure'],
  ['genetik', 1, 'Wie viele Chromosomen hat eine normale menschliche Körperzelle?', '46', '23', '44', '48'],
  ['genetik', 1, 'Welche Geschlechtschromosomen haben Männer in der Regel?', 'XY', 'XX', 'YY', 'Nur ein X'],
  ['genetik', 2, 'Welche Base paart in der DNA mit Adenin?', 'Thymin', 'Guanin', 'Cytosin', 'Uracil'],
  ['genetik', 2, 'Welche Base kommt in der RNA anstelle von Thymin vor?', 'Uracil', 'Adenin', 'Cytosin', 'Guanin'],
  ['genetik', 2, 'Wer gilt mit seinen Kreuzungsversuchen an Erbsen als Begründer der Vererbungslehre?', 'Gregor Mendel', 'Charles Darwin', 'Louis Pasteur', 'Robert Koch'],
  ['genetik', 2, 'Welche räumliche Form hat das DNA-Molekül?', 'Doppelhelix', 'Einzelner Ring', 'Dreifachhelix', 'Flaches Gitter'],
  ['genetik', 3, 'Wie heißt der Vorgang, bei dem die Information der DNA in mRNA umgeschrieben wird?', 'Transkription', 'Translation', 'Replikation', 'Rekombination'],
  ['genetik', 3, 'Aus wie vielen Basen besteht ein Codon, das für eine Aminosäure steht?', '3', '2', '4', '6'],
  ['genetik', 3, 'Wie nennt man eine Zelle mit einfachem Chromosomensatz, z. B. eine Eizelle?', 'Haploid', 'Diploid', 'Polyploid', 'Triploid'],
  // Mensch und Körper
  ['mensch', 1, 'Welches ist das größte Organ des Menschen?', 'Die Haut', 'Die Leber', 'Die Lunge', 'Das Gehirn'],
  ['mensch', 1, 'Wie viele Kammern hat das menschliche Herz?', '4', '2', '3', '6'],
  ['mensch', 1, 'Wo findet in der Lunge der Gasaustausch statt?', 'In den Lungenbläschen (Alveolen)', 'In der Luftröhre', 'Im Kehlkopf', 'Im Rippenfell'],
  ['mensch', 2, 'Welche Blutzellen transportieren hauptsächlich den Sauerstoff?', 'Rote Blutkörperchen (Erythrozyten)', 'Weiße Blutkörperchen (Leukozyten)', 'Blutplättchen (Thrombozyten)', 'Plasmazellen'],
  ['mensch', 2, 'Welches Organ bildet das Hormon Insulin?', 'Die Bauchspeicheldrüse', 'Die Leber', 'Die Niere', 'Die Schilddrüse'],
  ['mensch', 2, 'Wie heißt der längste Knochen des Menschen?', 'Oberschenkelknochen', 'Schienbein', 'Oberarmknochen', 'Elle'],
  ['mensch', 2, 'Wie viele Knochen hat ein erwachsener Mensch ungefähr?', 'Etwa 206', 'Etwa 106', 'Etwa 306', 'Etwa 412'],
  ['mensch', 3, 'In welcher Schicht des Auges liegen die Sinneszellen, Stäbchen und Zapfen?', 'In der Netzhaut', 'In der Hornhaut', 'In der Linse', 'In der Iris'],
  ['mensch', 3, 'Welches Hormon schüttet das Nebennierenmark bei akutem Stress aus?', 'Adrenalin', 'Insulin', 'Melatonin', 'Oxytocin'],
  ['mensch', 3, 'Welches Organ filtert das Blut und bildet daraus den Harn?', 'Die Niere', 'Die Milz', 'Die Gallenblase', 'Der Magen'],
  ['mensch', 3, 'Welche Blutgruppe gilt bei roten Blutkörperchen als Universalspender?', '0 negativ', 'AB positiv', 'A negativ', 'B positiv'],
  // Ökologie
  ['oekologie', 1, 'Wie nennt man Lebewesen, die durch Fotosynthese ihre Nahrung selbst herstellen?', 'Produzenten', 'Konsumenten', 'Destruenten', 'Parasiten'],
  ['oekologie', 1, 'Wie nennt man alle Lebewesen einer Art, die zur selben Zeit im selben Gebiet leben?', 'Population', 'Biozönose', 'Ökosystem', 'Biom'],
  ['oekologie', 1, 'Welches Gas nehmen Pflanzen für die Fotosynthese aus der Luft auf?', 'Kohlenstoffdioxid', 'Sauerstoff', 'Stickstoff', 'Methan'],
  ['oekologie', 2, 'Welche Lebewesen zersetzen abgestorbenes Material wieder zu Mineralstoffen?', 'Destruenten, z. B. Bakterien und Pilze', 'Produzenten', 'Pflanzenfresser', 'Räuber'],
  ['oekologie', 2, 'Wie nennt man ein Zusammenleben zweier Arten zum gegenseitigen Nutzen?', 'Symbiose', 'Parasitismus', 'Konkurrenz', 'Räuber-Beute-Beziehung'],
  ['oekologie', 2, 'Was bezeichnet der Begriff „Biotop“?', 'Den Lebensraum einer Lebensgemeinschaft', 'Alle Lebewesen eines Gebiets', 'Eine einzelne Art', 'Eine Nahrungskette'],
  ['oekologie', 2, 'Wie heißt die Gesamtheit aller von Lebewesen bewohnten Bereiche der Erde?', 'Biosphäre', 'Atmosphäre', 'Lithosphäre', 'Stratosphäre'],
  ['oekologie', 3, 'Wie viel der Energie gelangt im Mittel von einer Ernährungsstufe zur nächsten?', 'Etwa 10 %', 'Etwa 50 %', 'Etwa 90 %', 'Etwa 1 %'],
  ['oekologie', 3, 'Wie heißt der Vorgang, bei dem Bakterien Luftstickstoff in für Pflanzen nutzbare Verbindungen umwandeln?', 'Stickstofffixierung', 'Nitrifikation', 'Denitrifikation', 'Eutrophierung'],
  ['oekologie', 3, 'Wie nennt man die übermäßige Anreicherung von Nährstoffen in einem Gewässer?', 'Eutrophierung', 'Versauerung', 'Erosion', 'Sukzession'],
  // Evolution und Systematik
  ['evolution', 1, 'Wer veröffentlichte 1859 das Werk „Über die Entstehung der Arten“?', 'Charles Darwin', 'Gregor Mendel', 'Alexander von Humboldt', 'Carl von Linné'],
  ['evolution', 1, 'Zu welcher Klasse gehören Wale?', 'Säugetiere', 'Fische', 'Amphibien', 'Reptilien'],
  ['evolution', 1, 'Wie viele Beine haben Insekten?', '6', '8', '4', '10'],
  ['evolution', 2, 'Wer führte die zweiteilige wissenschaftliche Benennung von Arten ein?', 'Carl von Linné', 'Charles Darwin', 'Ernst Haeckel', 'Jean-Baptiste de Lamarck'],
  ['evolution', 2, 'Welche heute lebende Tiergruppe stammt von Dinosauriern ab?', 'Vögel', 'Eidechsen', 'Schildkröten', 'Amphibien'],
  ['evolution', 2, 'Zu welcher Gruppe gehören Spinnen?', 'Spinnentiere', 'Insekten', 'Krebstiere', 'Tausendfüßer'],
  ['evolution', 3, 'Wie nennt man Organe mit gleichem Ursprung, aber unterschiedlicher Funktion, z. B. Vogelflügel und Menschenarm?', 'Homologe Organe', 'Analoge Organe', 'Rudimentäre Organe', 'Konvergente Organe'],
  ['evolution', 3, 'Wie lautet der wissenschaftliche Artname des modernen Menschen?', 'Homo sapiens', 'Homo erectus', 'Homo habilis', 'Australopithecus afarensis'],
  ['evolution', 3, 'Wie alt ist die Erde ungefähr?', 'Etwa 4,5 Milliarden Jahre', 'Etwa 450 Millionen Jahre', 'Etwa 13,8 Milliarden Jahre', 'Etwa 45 Milliarden Jahre'],
  ['evolution', 3, 'Welche Reihenfolge der Rangstufen ist richtig, von der größeren zur kleineren Gruppe?', 'Klasse – Ordnung – Familie – Gattung', 'Ordnung – Klasse – Gattung – Familie', 'Familie – Klasse – Ordnung – Gattung', 'Gattung – Familie – Ordnung – Klasse'],
  // Pflanzen und Tiere
  ['arten', 1, 'Welcher Farbstoff macht Blätter grün?', 'Chlorophyll', 'Carotin', 'Hämoglobin', 'Melanin'],
  ['arten', 1, 'Wie nennt man die Umwandlung einer Kaulquappe in einen Frosch?', 'Metamorphose', 'Mutation', 'Mitose', 'Migration'],
  ['arten', 1, 'Welches ist das größte heute lebende Tier?', 'Blauwal', 'Afrikanischer Elefant', 'Pottwal', 'Walhai'],
  ['arten', 2, 'Welches dieser Tiere ist ein Beuteltier?', 'Koala', 'Faultier', 'Großer Panda', 'Gürteltier'],
  ['arten', 2, 'Welches dieser Säugetiere legt Eier?', 'Schnabeltier', 'Igel', 'Fledermaus', 'Maulwurf'],
  ['arten', 2, 'Womit atmen Fische hauptsächlich?', 'Mit Kiemen', 'Mit Lungen', 'Über die Haut', 'Mit Tracheen'],
  ['arten', 2, 'Durch welche Öffnungen, meist an der Blattunterseite, regeln Pflanzen ihren Gasaustausch?', 'Spaltöffnungen (Stomata)', 'Wurzelhaare', 'Leitbündel', 'Jahresringe'],
  ['arten', 3, 'In welchem Leitgewebe transportieren Pflanzen Wasser von der Wurzel nach oben?', 'Im Xylem', 'Im Phloem', 'In der Epidermis', 'Im Kambium'],
  ['arten', 3, 'Welche Insekten entwickeln sich ohne Puppenstadium (unvollständige Verwandlung)?', 'Heuschrecken', 'Schmetterlinge', 'Käfer', 'Bienen'],
  ['arten', 3, 'Wie nennt man Samenpflanzen, deren Samenanlagen nicht in einem Fruchtknoten eingeschlossen sind, z. B. Nadelbäume?', 'Nacktsamer', 'Bedecktsamer', 'Farnpflanzen', 'Moose'],
  ['arten', 3, 'Welches Tier ist kein Insekt?', 'Zecke', 'Libelle', 'Ameise', 'Marienkäfer']
];
TestHub.define('biologie', {
  mount(panel, ctx){
    this._v = PT.quiz(panel, ctx, {
      key: 'bio', fragen: FRAGEN, proRunde: 20, zeit: 25,
      bereiche: { zelle: 'Zellbiologie', genetik: 'Genetik', mensch: 'Mensch und Körper', oekologie: 'Ökologie', evolution: 'Evolution und Systematik', arten: 'Pflanzen und Tiere' },
      intro: {
        sub: 'Wie gut kennst du dich in der Biologie aus? Du bekommst Fragen von der Zelle bis zum Ökosystem, von leicht bis schwer. Am Ende siehst du deinen Wissenswert, deine Stärken und alle Lösungen.',
        wie: ['Jeder Durchgang stellt 20 Fragen aus einem Pool von ' + FRAGEN.length + ', aus jedem der sechs Bereiche ungefähr gleich viele. Fragen, die du schon hattest, kommen erst wieder, wenn alle anderen gestellt wurden.',
          'Leichte Fragen zählen einfach, mittlere 1,5-fach und schwere doppelt. Daraus entsteht dein Wissenswert von 0 bis 100.']
      }
    });
  },
  show(){ if (this._v) this._v.resume(); }
});
})();
