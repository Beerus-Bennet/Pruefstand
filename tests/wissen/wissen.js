/* ============================================================
   Prüfstand – Allgemeinwissen
   ------------------------------------------------------------
   20 Fragen je Durchgang aus einem Pool von 66, aus sechs Bereichen, je Bereich
   möglichst eine leichte, mittlere und schwere Frage. Ablauf in tests/gemeinsam/gemeinsam.js.
   Format: [Bereich, Stufe 1–3, Frage, richtige Antwort, drei falsche Antworten]
   Bitte nur zeitlose Fragen aufnehmen (keine „aktuellen“ Rekorde, Amtsinhaber, Titelzahlen).
   ============================================================ */
(() => {
const FRAGEN = [
  // Geschichte
  ['geschichte', 1, 'In welchem Jahr fiel die Berliner Mauer?', '1989', '1990', '1987', '1991'],
  ['geschichte', 1, 'Wer war der erste Bundeskanzler der Bundesrepublik Deutschland?', 'Konrad Adenauer', 'Willy Brandt', 'Ludwig Erhard', 'Helmut Schmidt'],
  ['geschichte', 1, 'An welchem Tag wird die Deutsche Einheit gefeiert?', '3. Oktober', '9. November', '1. Mai', '17. Juni'],
  ['geschichte', 2, 'In welchem Jahr begann der Erste Weltkrieg?', '1914', '1918', '1939', '1871'],
  ['geschichte', 2, 'Wer veröffentlichte 1517 die 95 Thesen gegen den Ablasshandel?', 'Martin Luther', 'Johannes Calvin', 'Huldrych Zwingli', 'Thomas Müntzer'],
  ['geschichte', 2, 'Welche antike Stadt wurde 79 n. Chr. beim Ausbruch des Vesuvs verschüttet?', 'Pompeji', 'Karthago', 'Troja', 'Sparta'],
  ['geschichte', 2, 'In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?', '1949', '1945', '1955', '1961'],
  ['geschichte', 3, 'Wer war der erste römische Kaiser?', 'Augustus', 'Julius Caesar', 'Nero', 'Konstantin'],
  ['geschichte', 3, 'In welchem Jahr erreichte Christoph Kolumbus Amerika?', '1492', '1498', '1512', '1453'],
  ['geschichte', 3, 'Welcher Friedensschluss beendete 1648 den Dreißigjährigen Krieg?', 'Der Westfälische Friede', 'Der Versailler Vertrag', 'Der Wiener Kongress', 'Der Frieden von Utrecht'],
  ['geschichte', 3, 'Wessen fast unversehrtes Grab entdeckte Howard Carter 1922?', 'Tutanchamun', 'Ramses II.', 'Cheops', 'Echnaton'],
  // Geografie
  ['geografie', 1, 'Was ist die Hauptstadt von Australien?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['geografie', 1, 'Welcher ist der höchste Berg Deutschlands?', 'Zugspitze', 'Watzmann', 'Feldberg', 'Brocken'],
  ['geografie', 1, 'Wie viele Bundesländer hat Deutschland?', '16', '15', '12', '18'],
  ['geografie', 2, 'Welcher ist der größte Ozean der Erde?', 'Pazifischer Ozean', 'Atlantischer Ozean', 'Indischer Ozean', 'Arktischer Ozean'],
  ['geografie', 2, 'Was ist die Hauptstadt von Kanada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
  ['geografie', 2, 'Durch welche dieser Hauptstädte fließt die Donau nicht?', 'Prag', 'Wien', 'Budapest', 'Belgrad'],
  ['geografie', 2, 'Auf welchem Kontinent liegt die Atacama-Wüste?', 'Südamerika', 'Afrika', 'Asien', 'Australien'],
  ['geografie', 3, 'Welches ist der flächenmäßig kleinste Staat der Welt?', 'Vatikanstadt', 'Monaco', 'San Marino', 'Liechtenstein'],
  ['geografie', 3, 'Welches ist der höchste Berg Afrikas?', 'Kilimandscharo', 'Mount Kenya', 'Toubkal', 'Ras Daschen'],
  ['geografie', 3, 'Wie heißt die Meerenge zwischen Europa und Afrika?', 'Straße von Gibraltar', 'Bosporus', 'Ärmelkanal', 'Straße von Messina'],
  ['geografie', 3, 'Welches Land grenzt nicht an Deutschland?', 'Ungarn', 'Tschechien', 'Luxemburg', 'Dänemark'],
  // Naturwissenschaft und Technik
  ['wissenschaft', 1, 'Für welches chemische Element steht das Symbol „O“?', 'Sauerstoff', 'Gold', 'Osmium', 'Ozon'],
  ['wissenschaft', 1, 'Welcher Planet ist der Sonne am nächsten?', 'Merkur', 'Venus', 'Mars', 'Erde'],
  ['wissenschaft', 1, 'Bei wie viel Grad Celsius siedet Wasser auf Meereshöhe?', '100 °C', '90 °C', '120 °C', '80 °C'],
  ['wissenschaft', 2, 'Wie schnell ist Licht im Vakuum ungefähr?', 'Etwa 300.000 km/s', 'Etwa 30.000 km/s', 'Etwa 3.000 km/s', 'Etwa 3 Millionen km/s'],
  ['wissenschaft', 2, 'Wer entwickelte die Relativitätstheorie?', 'Albert Einstein', 'Isaac Newton', 'Max Planck', 'Niels Bohr'],
  ['wissenschaft', 2, 'Welches chemische Symbol hat Gold?', 'Au', 'Ag', 'Go', 'Gd'],
  ['wissenschaft', 2, 'Was gibt die Einheit Hertz an?', 'Eine Frequenz', 'Eine Kraft', 'Eine Leistung', 'Einen Druck'],
  ['wissenschaft', 2, 'Welcher ist der größte Planet unseres Sonnensystems?', 'Jupiter', 'Saturn', 'Neptun', 'Uranus'],
  ['wissenschaft', 3, 'Welche Ordnungszahl hat Kohlenstoff im Periodensystem?', '6', '12', '8', '14'],
  ['wissenschaft', 3, 'Wie lautet die chemische Formel von Kochsalz?', 'NaCl', 'KCl', 'NaOH', 'CaCO₃'],
  ['wissenschaft', 3, 'Wie heißt das ungeladene Teilchen im Atomkern?', 'Neutron', 'Proton', 'Elektron', 'Positron'],
  ['wissenschaft', 3, 'In welcher Einheit wird der elektrische Widerstand gemessen?', 'Ohm', 'Volt', 'Ampere', 'Watt'],
  // Kunst, Literatur und Musik
  ['kultur', 1, 'Wer malte die „Mona Lisa“?', 'Leonardo da Vinci', 'Michelangelo', 'Raffael', 'Rembrandt'],
  ['kultur', 1, 'Wer schrieb „Faust“?', 'Johann Wolfgang von Goethe', 'Friedrich Schiller', 'Heinrich Heine', 'Thomas Mann'],
  ['kultur', 1, 'Wer schrieb „Romeo und Julia“?', 'William Shakespeare', 'Charles Dickens', 'Oscar Wilde', 'Jane Austen'],
  ['kultur', 2, 'Wie viele Sinfonien hat Ludwig van Beethoven vollendet?', '9', '5', '7', '12'],
  ['kultur', 2, 'Aus welchem Land stammte der Maler Vincent van Gogh?', 'Niederlande', 'Belgien', 'Frankreich', 'Dänemark'],
  ['kultur', 2, 'In welcher Stadt steht das Opernhaus mit dem markanten Dach aus weißen „Segeln“?', 'Sydney', 'Oslo', 'Hamburg', 'Kopenhagen'],
  ['kultur', 2, 'Wie viele Tasten hat ein klassisches Klavier?', '88', '76', '96', '64'],
  ['kultur', 3, 'Wer komponierte die Oper „Die Zauberflöte“?', 'Wolfgang Amadeus Mozart', 'Richard Wagner', 'Giuseppe Verdi', 'Joseph Haydn'],
  ['kultur', 3, 'Mit welcher Kunstrichtung verbindet man vor allem Pablo Picasso und Georges Braque?', 'Kubismus', 'Impressionismus', 'Surrealismus', 'Expressionismus'],
  ['kultur', 3, 'Wer schrieb die Erzählung „Die Verwandlung“?', 'Franz Kafka', 'Hermann Hesse', 'Thomas Mann', 'Günter Grass'],
  ['kultur', 3, 'Welcher deutsche Schriftsteller erhielt 1929 den Nobelpreis für Literatur?', 'Thomas Mann', 'Hermann Hesse', 'Heinrich Böll', 'Bertolt Brecht'],
  // Politik und Wirtschaft
  ['gesellschaft', 1, 'Wie heißt das vom Volk gewählte Parlament der Bundesrepublik Deutschland?', 'Bundestag', 'Bundesrat', 'Bundesversammlung', 'Landtag'],
  ['gesellschaft', 1, 'Mit welcher Währung bezahlt man in der Schweiz?', 'Schweizer Franken', 'Euro', 'Krone', 'Gulden'],
  ['gesellschaft', 1, 'Wo hat die UNO ihren Hauptsitz?', 'New York', 'Genf', 'Wien', 'Paris'],
  ['gesellschaft', 2, 'Für wie viele Jahre wird der Bundestag regulär gewählt?', '4 Jahre', '5 Jahre', '6 Jahre', '3 Jahre'],
  ['gesellschaft', 2, 'Wer wählt den Bundeskanzler oder die Bundeskanzlerin?', 'Der Bundestag', 'Das Volk direkt', 'Der Bundesrat', 'Die Bundesversammlung'],
  ['gesellschaft', 2, 'Wer wählt den Bundespräsidenten oder die Bundespräsidentin?', 'Die Bundesversammlung', 'Der Bundestag', 'Das Volk direkt', 'Der Bundesrat'],
  ['gesellschaft', 2, 'In welcher Stadt hat die Europäische Zentralbank ihren Sitz?', 'Frankfurt am Main', 'Brüssel', 'Straßburg', 'Luxemburg'],
  ['gesellschaft', 3, 'Was bezeichnet der Begriff „Inflation“?', 'Einen allgemeinen Anstieg des Preisniveaus', 'Einen Rückgang der Arbeitslosigkeit', 'Einen Anstieg der Zinsen', 'Einen Rückgang der Wirtschaftsleistung'],
  ['gesellschaft', 3, 'In welchem Jahr wurde der Euro als Bargeld eingeführt?', '2002', '1999', '2001', '1998'],
  ['gesellschaft', 3, 'Welcher Artikel des Grundgesetzes beginnt mit „Die Würde des Menschen ist unantastbar“?', 'Artikel 1', 'Artikel 3', 'Artikel 5', 'Artikel 20'],
  ['gesellschaft', 3, 'In welcher Stadt wurden 1957 die Verträge zur Gründung der Europäischen Wirtschaftsgemeinschaft unterzeichnet?', 'Rom', 'Paris', 'Maastricht', 'Brüssel'],
  // Sport und Alltag
  ['sport', 1, 'Wie viele Spieler einer Mannschaft stehen beim Fußball gleichzeitig auf dem Feld?', '11', '10', '9', '12'],
  ['sport', 1, 'Wie viele Ringe zeigt das olympische Symbol?', '5', '4', '6', '7'],
  ['sport', 1, 'Wie viele Felder hat ein Schachbrett?', '64', '81', '100', '49'],
  ['sport', 2, 'Wie lang ist eine Marathonstrecke?', '42,195 km', '40 km', '42,5 km', '45,195 km'],
  ['sport', 2, 'In welcher Sportart steht „Love“ für null Punkte?', 'Tennis', 'Golf', 'Badminton', 'Squash'],
  ['sport', 2, 'In welcher Stadt fanden die Olympischen Sommerspiele 2024 statt?', 'Paris', 'Los Angeles', 'Tokio', 'London'],
  ['sport', 2, 'Wie viele Minuten hat ein Tag?', '1440', '1240', '1600', '2400'],
  ['sport', 3, 'Wie viele Punkte zählt ein Touchdown im American Football ohne Zusatzpunkte?', '6', '7', '3', '5'],
  ['sport', 3, 'Wie lange dauert ein NBA-Basketballspiel ohne Verlängerung (reine Spielzeit)?', '48 Minuten', '40 Minuten', '60 Minuten', '32 Minuten'],
  ['sport', 3, 'Wie nennt man beim Bowling drei Strikes hintereinander?', 'Turkey', 'Hattrick', 'Triple', 'Eagle']
];
TestHub.define('wissen', {
  mount(panel, ctx){
    this._v = PT.quiz(panel, ctx, {
      key: 'aw', fragen: FRAGEN, proRunde: 20, zeit: 25,
      bereiche: { geschichte: 'Geschichte', geografie: 'Geografie', wissenschaft: 'Naturwissenschaft und Technik', kultur: 'Kunst, Literatur und Musik', gesellschaft: 'Politik und Wirtschaft', sport: 'Sport und Alltag' },
      intro: {
        sub: 'Ein Querschnitt durch Geschichte, Geografie, Wissenschaft, Kultur, Politik und Sport. Die Fragen werden schwerer, je weiter du kommst. Am Ende siehst du deinen Wissenswert, deine stärksten Bereiche und alle Lösungen.',
        wie: ['Jeder Durchgang stellt 20 Fragen aus einem Pool von ' + FRAGEN.length + ', aus jedem der sechs Bereiche ungefähr gleich viele. Fragen, die du schon hattest, kommen erst wieder, wenn alle anderen gestellt wurden.',
          'Leichte Fragen zählen einfach, mittlere 1,5-fach und schwere doppelt. Daraus entsteht dein Wissenswert von 0 bis 100.']
      }
    });
  },
  show(){ if (this._v) this._v.resume(); }
});
})();
