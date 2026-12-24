/* ============================================================
   IQ-Test (Kognia) – Testmodul für den Prüfstand-Rahmen
   Aus dem Kognia-Prototyp erzeugt: 30 adaptive Aufgaben aus einem Pool in 8 Denkbereichen,
   Freemium (1 Gratis-Durchgang, Vollzugang = ausführliche Auswertung + 2. Durchgang),
   Creatorcodes stehen in der Datenbank (supabase/zugang.sql, Admin → Creatorcodes).
   Ergebnisse gehen über ctx.saveResult an den Rahmen (Übersicht + Betreiber-Speicher).
   ============================================================ */
(() => {
const MARKUP = "\n\n<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\">\n  <defs>\n    <pattern id=\"hp0\" width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" class=\"hl0\"/></pattern>\n    <pattern id=\"hp1\" width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" class=\"hl1\"/></pattern>\n    <pattern id=\"hp2\" width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" class=\"hl2\"/></pattern>\n  </defs>\n</svg>\n\n<div class=\"kg-c\" lang=\"de\">\n  \n\n  <!-- START -->\n  <main id=\"start\">\n    <section class=\"hero\">\n      <div>\n        <div class=\"eyebrow\">IQ-Test · 8 Denkbereiche</div>\n        <h1>Wie gut denkst du, wenn es <em>drauf ankommt?</em></h1>\n        <p class=\"lead\">30 Aufgaben in wechselnden Formaten, die sich deinem Niveau anpassen, vom Merken über Würfelnetze und Waagen bis zu Tempo-Aufgaben. Sie stammen aus einem Pool von <b id=\"poolSize\">über 90</b> Aufgaben. Der erste Durchgang ist kostenlos und zeigt dir deinen geschätzten IQ und wie er berechnet wird. Mit dem Vollzugang bekommst du die ausführliche Auswertung mit deinem Platz im Vergleich zu anderen Spielern und zur Weltbevölkerung, Stärkenprofil und Empfehlungen sowie einen zweiten Durchgang mit neuen Aufgaben.</p>\n        <div class=\"facts\"><span><b>30</b> Aufgaben</span><span><b>ca. 20</b> Minuten</span><span><b>8</b> Kategorien</span><span><b>1</b> Gratis-Durchgang</span></div>\n        <p class=\"return-note\" id=\"returnNote\" hidden></p>\n        <div id=\"startCreator\"></div>\n        <fieldset class=\"consent\" id=\"consent\" hidden>\n          <legend class=\"sr\">Bestätigung vor dem Start</legend>\n          <label><input type=\"checkbox\" id=\"ckPrivacy\"> <span>Ich habe die <button class=\"linkbtn\" type=\"button\" data-legal=\"privacy\">Datenschutzerklärung</button> gelesen und zur Kenntnis genommen.</span></label>\n          <label><input type=\"checkbox\" id=\"ckAge\"> <span>Ich bin mindestens 16 Jahre alt oder habe die Zustimmung meiner Eltern.</span></label>\n        </fieldset>\n        <div class=\"cta\"><button class=\"btn\" id=\"startBtn\" type=\"button\">Test starten</button><span class=\"hint\">Tipp am Computer: Zahlen&nbsp;1–6 wählen Antworten, Enter bestätigt.</span></div>\n        <p class=\"tiny\">Deine Antworten und dein Ergebnis werden zusammen mit deinem Namen an den Betreiber übermittelt und nur dort gespeichert. Details in der <button class=\"linkbtn\" type=\"button\" data-info=\"privacy\">Datenschutzerklärung</button>.</p>\n      </div>\n      <div class=\"hero-fig\">\n        <div class=\"cap\"><span>IQ-Skala</span><span class=\"mono\">μ = 100 · σ = 15</span></div>\n        <div id=\"heroCurve\"></div>\n      </div>\n    </section>\n\n    <div class=\"cats\" id=\"catList\"></div>\n\n    <section class=\"prep\">\n      <div class=\"eyebrow\">Bevor du startest</div>\n      <div class=\"rules\">\n        <div class=\"rule\"><svg class=\"ri\" viewBox=\"0 0 40 40\" aria-hidden=\"true\" style=\"--cc:var(--c-spa)\"><rect width=\"40\" height=\"40\" rx=\"12\" class=\"ri-bg\"/><path d=\"M26.5 24.5A9 9 0 0 1 17 12a8.5 8.5 0 1 0 9.5 12.5z\" class=\"ri-f\"/><circle cx=\"27\" cy=\"12\" r=\"1.6\" class=\"ri-f\"/><circle cx=\"30.5\" cy=\"17\" r=\"1.1\" class=\"ri-f\"/></svg><div><b>Ruhiger Ort</b><span>Plane etwa 20 Minuten ohne Unterbrechung ein.</span></div></div>\n        <div class=\"rule\"><svg class=\"ri\" viewBox=\"0 0 40 40\" aria-hidden=\"true\" style=\"--cc:var(--c-mat)\"><rect width=\"40\" height=\"40\" rx=\"12\" class=\"ri-bg\"/><rect x=\"13\" y=\"10\" width=\"14\" height=\"20\" rx=\"2.5\" class=\"ri-s\"/><path d=\"M16.5 15h7M16.5 19.5h2M21.5 19.5h2M16.5 24h2M21.5 24h2\" class=\"ri-s\"/><path d=\"M9 31L31 9\" class=\"ri-s ri-x\"/></svg><div><b>Ohne Hilfsmittel</b><span>Kein Taschenrechner, kein Notizzettel. Das Ergebnis soll dich zeigen.</span></div></div>\n        <div class=\"rule\"><svg class=\"ri\" viewBox=\"0 0 40 40\" aria-hidden=\"true\" style=\"--cc:var(--c-num)\"><rect width=\"40\" height=\"40\" rx=\"12\" class=\"ri-bg\"/><circle cx=\"20\" cy=\"22\" r=\"9.5\" class=\"ri-s\"/><path d=\"M20 22v-5M20 22l3.5 2.5M17 9.5h6M20 9.5v3\" class=\"ri-s\"/></svg><div><b>Zeitlimit pro Aufgabe</b><span>Bei Merk- und Tempoaufgaben startest du selbst. Läuft die Zeit ab, geht es weiter.</span></div></div>\n      </div>\n    </section>\n    <div class=\"info-card\"><svg class=\"ii\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10.5\"/><path d=\"M12 10.5v6.5M12 7.2v.1\"/></svg><p>Kognia ist ein Test zur Unterhaltung und Selbsteinschätzung. Der Wert wird statistisch aus deinen Antworten und den Schwierigkeiten der Aufgaben geschätzt. Er ist kein klinisch normierter Intelligenztest und ersetzt keine psychologische Diagnostik. Alle Aufgaben und Grafiken wurden eigens für Kognia entwickelt.</p></div>\n    \n  </main>\n\n  <p class=\"kg-foot\" id=\"kgFoot\"><button class=\"linkbtn\" type=\"button\" data-legal=\"terms\">AGB</button> · <button class=\"linkbtn\" type=\"button\" data-legal=\"withdrawal\">Widerrufsbelehrung</button><br>Plattform, Aufgaben und Auswertungen wurden KI-gestützt entwickelt. Qualität und Inhalte verantwortet der Betreiber.</p>\n  <!-- TEST -->\n  <main id=\"test\" hidden>\n    <div class=\"topbar\" style=\"margin-top:18px\">\n      <div class=\"counter\">Aufgabe <b id=\"qNum\">1</b> von <b id=\"qTotal\">30</b></div>\n      <div class=\"counter\" id=\"catCounter\"></div>\n      <button type=\"button\" class=\"ab-btn\" id=\"quitBtn\">Abbrechen</button>\n    </div>\n    <div class=\"ticks\" id=\"ticks\"></div>\n    <section class=\"task\">\n      <div class=\"task-head\">\n        <span class=\"chip\" id=\"chip\">Kategorie</span>\n        <div class=\"timer\" id=\"timer\"><span id=\"phase\">Zeit</span><div class=\"bar\"><i id=\"tbar\"></i></div><span class=\"t mono\" id=\"ttime\"></span></div>\n      </div>\n      <p class=\"prompt\" id=\"prompt\"></p>\n      <div class=\"stage\" id=\"stage\"></div>\n      <div class=\"task-foot\">\n        <button class=\"btn ghost\" id=\"skipBtn\" type=\"button\">Überspringen</button>\n        <button class=\"btn\" id=\"okBtn\" type=\"button\" disabled>Antwort bestätigen</button>\n      </div>\n    </section>\n  </main>\n\n  <!-- RESULT -->\n  <main id=\"result\" hidden></main>\n\n  \n\n  <!-- LEGAL: AGB -->\n  <main id=\"terms\" class=\"legal\" hidden>\n    <button class=\"btn ghost\" type=\"button\" data-back>Zurück</button>\n    <h1>Allgemeine Geschäftsbedingungen</h1>\n    <p class=\"muted\">Stand: Dezember 2026</p>\n    <h2>1. Geltungsbereich und Anbieter</h2>\n    <p>Diese Bedingungen gelten für die Nutzung von Kognia und den Kauf des Vollzugangs. Anbieter ist <span class=\"ph\">[Name oder Firma, Anschrift]</span> (siehe Impressum).</p>\n    <h2>2. Leistungen</h2>\n    <p>Der erste Durchgang des Tests mit einer Kurzauswertung ist kostenlos. Der kostenpflichtige Vollzugang umfasst die ausführliche Auswertung des bereits absolvierten Durchgangs, die ausführliche Auswertung künftiger Durchgänge und einen zweiten Durchgang mit neuen Aufgaben. Kognia ist ein Test zur Unterhaltung und Selbsteinschätzung. Er ist kein klinisch normierter Intelligenztest und ersetzt keine psychologische Diagnostik.</p>\n    <h2>3. Vertragsschluss</h2>\n    <p>Mit Klick auf „Zahlungspflichtig bestellen“ gibst du ein verbindliches Angebot zum Kauf des Vollzugangs ab. Der Vertrag kommt zustande, wenn die Zahlung bestätigt und der Vollzugang freigeschaltet wird. Du erhältst eine Bestätigung per E-Mail. Die Vertragssprache ist Deutsch.</p>\n    <h2>4. Preise und Zahlung</h2>\n    <p>Es gilt der beim Kauf angezeigte Preis. Alle Preise enthalten die gesetzliche Mehrwertsteuer. Es handelt sich um eine Einmalzahlung ohne Abonnement. Die Zahlung erfolgt über <span class=\"ph\">[Zahlungsanbieter]</span>.</p>\n    <h2>5. Widerrufsrecht</h2>\n    <p>Verbrauchern steht ein Widerrufsrecht nach Maßgabe der <button class=\"linkbtn\" type=\"button\" data-legal=\"withdrawal\">Widerrufsbelehrung</button> zu. Es erlischt, wenn du ausdrücklich zustimmst, dass wir vor Ablauf der Widerrufsfrist mit der Freischaltung beginnen, und bestätigst, dass du dadurch dein Widerrufsrecht verlierst.</p>\n    <h2>6. Creatorcodes</h2>\n    <p>Creatorcodes können den Vollzugang ohne Zahlung freischalten. Sie sind nicht übertragbar, haben keinen Geldwert und können jederzeit deaktiviert werden. Gewinnspiele oder Preise, die Creator ihrer Community anbieten, liegen allein in deren Verantwortung.</p>\n    <h2>7. Faire Nutzung</h2>\n    <p>Der Test ist ohne Hilfsmittel zu bearbeiten. Manipulationen, etwa am Ergebnis oder an Ranglisten, sind untersagt. Wir können Einträge entfernen, die erkennbar manipuliert sind.</p>\n    <h2>8. Haftung</h2>\n    <p>Wir haften unbeschränkt für Vorsatz und grobe Fahrlässigkeit sowie für Schäden aus der Verletzung von Leben, Körper oder Gesundheit. Bei leichter Fahrlässigkeit haften wir nur bei Verletzung wesentlicher Vertragspflichten und begrenzt auf den vorhersehbaren, vertragstypischen Schaden. Die gesetzlichen Gewährleistungsrechte bleiben unberührt.</p>\n    <h2>9. Schlussbestimmungen</h2>\n    <p>Es gilt deutsches Recht. Gegenüber Verbrauchern gilt diese Rechtswahl nur, soweit dadurch nicht zwingende Schutzvorschriften des Staates entzogen werden, in dem sie ihren gewöhnlichen Aufenthalt haben.</p>\n  </main>\n\n  <!-- LEGAL: Widerrufsbelehrung -->\n  <main id=\"withdrawal\" class=\"legal\" hidden>\n    <button class=\"btn ghost\" type=\"button\" data-back>Zurück</button>\n    <h1>Widerrufsbelehrung</h1>\n    <h2>Widerrufsrecht</h2>\n    <p>Du hast das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.</p>\n    <p>Um dein Widerrufsrecht auszuüben, musst du uns (<span class=\"ph\">[Name, Anschrift, E-Mail-Adresse, Telefon]</span>) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über deinen Entschluss, diesen Vertrag zu widerrufen, informieren. Du kannst dafür das unten stehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist. Zur Wahrung der Widerrufsfrist reicht es aus, dass du die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absendest.</p>\n    <h2>Folgen des Widerrufs</h2>\n    <p>Wenn du diesen Vertrag widerrufst, haben wir dir alle Zahlungen, die wir von dir erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über deinen Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das du bei der ursprünglichen Transaktion eingesetzt hast, es sei denn, mit dir wurde ausdrücklich etwas anderes vereinbart. In keinem Fall werden dir wegen dieser Rückzahlung Entgelte berechnet.</p>\n    <h2>Vorzeitiges Erlöschen des Widerrufsrechts</h2>\n    <p>Das Widerrufsrecht erlischt bei einem Vertrag über die Bereitstellung von nicht auf einem körperlichen Datenträger befindlichen digitalen Inhalten, wenn wir mit der Ausführung des Vertrags begonnen haben, nachdem du ausdrücklich zugestimmt hast, dass wir mit der Ausführung vor Ablauf der Widerrufsfrist beginnen, du deine Kenntnis davon bestätigt hast, dass du durch deine Zustimmung mit Beginn der Ausführung dein Widerrufsrecht verlierst, und wir dir eine Bestätigung des Vertrags zur Verfügung gestellt haben.</p>\n    <h2>Muster-Widerrufsformular</h2>\n    <p>Wenn du den Vertrag widerrufen willst, dann fülle bitte dieses Formular aus und sende es zurück.</p>\n    <p>An <span class=\"ph\">[Name, Anschrift, E-Mail-Adresse]</span>:<br>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die Bereitstellung der folgenden digitalen Inhalte (*)/die Erbringung der folgenden Dienstleistung (*)<br>Bestellt am (*)/erhalten am (*)<br>Name des/der Verbraucher(s)<br>Anschrift des/der Verbraucher(s)<br>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)<br>Datum<br>(*) Unzutreffendes streichen.</p>\n  </main>\n\n  \n</div><div class=\"modal\" id=\"payModal\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"payTitle\"><div class=\"box\" id=\"payBox\"></div></div>\n";
function kognia(ROOT, ctx) {

"use strict";
/* ---------- helpers ---------- */
const $ = (s, el = ROOT) => el.querySelector(s);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, attrs = {}, html) => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };
const fmt = n => n.toLocaleString("de-DE");

/* ---------- categories ---------- */
const CATS = {
  mem: { name: "Gedächtnis", ability: "Arbeitsgedächtnis", color: "var(--c-mem)",
    desc: "Zahlen, Wörter, Positionen und Reihenfolgen behalten",
    type: "Gedächtnis-Ass", adj: "starkem Gedächtnis",
    trait: "Du behältst Details zuverlässig im Kopf, auch wenn viel gleichzeitig passiert.",
    fields: ["Medizin", "Recht", "Sprachen", "Schauspiel"],
    strong: "Du prägst dir Zahlen, Wörter und Positionen zuverlässig ein. Das hilft beim Lernen, beim Kopfrechnen und überall dort, wo du mehrere Dinge gleichzeitig im Blick behalten musst.",
    grow: "Fasse Ziffern zu Zweier- oder Dreierblöcken zusammen und verknüpfe Wörter zu einer kleinen Geschichte. Schon 5 Minuten Übung am Tag zeigen nach zwei Wochen Wirkung." },
  spa: { name: "Räumliches Denken", ability: "Räumliches Vorstellungsvermögen", color: "var(--c-spa)",
    desc: "Drehen, Spiegeln, Falten und Würfel im Kopf",
    type: "Räumlicher Visionär", adj: "räumlichem Vorstellungsvermögen",
    trait: "Du kannst Dinge im Kopf drehen, falten und von allen Seiten betrachten.",
    fields: ["Architektur", "Ingenieurwesen", "Design", "Chirurgie"],
    strong: "Du drehst Formen sicher im Kopf, faltest Papier gedanklich auf und erschließt Körper aus einer einzigen Ansicht. Das ist in Technik, Architektur, Design und bei der Orientierung gefragt.",
    grow: "Räumliches Denken wächst mit Übung: Origami, Bausteine, Skizzen aus verschiedenen Blickwinkeln oder 3D-Puzzlespiele schärfen die Vorstellung schnell." },
  log: { name: "Logisches Denken", ability: "Schlussfolgerndes Denken", color: "var(--c-log)",
    desc: "Aus Aussagen, Waagen und Hinweisen sichere Schlüsse ziehen",
    type: "Analytischer Stratege", adj: "logischer Schärfe",
    trait: "Du ziehst klare Schlüsse und lässt dich von Scheinargumenten nicht täuschen.",
    fields: ["Informatik", "Jura", "Beratung", "Forschung"],
    strong: "Du unterscheidest sauber zwischen dem, was wirklich folgt, und dem, was nur naheliegt. Das ist die Grundlage für gute Argumente und kluge Entscheidungen.",
    grow: "Schreib Aussagen als Pfeile oder Reihenfolge auf, bevor du antwortest. Logikrätsel wie Nonogramme oder Sudoku trainieren genau diese Fähigkeit." },
  num: { name: "Zahlenlogik", ability: "Numerisches Denken", color: "var(--c-num)",
    desc: "Rechenregeln in Reihen, Matrizen und Symbolen",
    type: "Zahlen-Denker", adj: "Zahlengespür",
    trait: "Du durchschaust Zahlenmuster und Rechenwege schnell.",
    fields: ["Finanzen", "Datenanalyse", "Naturwissenschaften", "Controlling"],
    strong: "Du erkennst Rechenregeln hinter Zahlen schnell, auch wenn sie verschachtelt sind. Das zeigt ein gutes Gespür für Mengen, Wachstum und Muster.",
    grow: "Bilde bei Zahlenreihen die Differenzen zwischen Nachbarn und prüfe, ob diese wieder ein Muster ergeben. Kopfrechnen im Alltag, etwa beim Einkaufen, hält den Zahlensinn fit." },
  mat: { name: "Mustererkennung", ability: "Abstraktes Denken", color: "var(--c-mat)",
    desc: "Verborgene Regeln in Figuren und Folgen finden",
    type: "Muster-Entdecker", adj: "Blick für Muster",
    trait: "Du erkennst Regeln in Neuem, ohne dass sie dir jemand erklärt.",
    fields: ["Softwareentwicklung", "Forschung", "Strategie", "Spieleentwicklung"],
    strong: "Du findest abstrakte Regeln auch dann, wenn mehrere gleichzeitig gelten. Diese Fähigkeit gilt als Kern der fluiden Intelligenz, also des Lösens völlig neuer Probleme.",
    grow: "Prüfe bei Figuren jedes Merkmal einzeln: erst die Form, dann die Anzahl, dann Füllung, Farbe und Richtung. Wer so systematisch vorgeht, löst deutlich mehr." },
  ver: { name: "Sprachverständnis", ability: "Verbales Denken", color: "var(--c-ver)",
    desc: "Bedeutungen, Begriffe und Buchstabenmuster",
    type: "Wortgewandter Denker", adj: "Sprachgefühl",
    trait: "Du erfasst Bedeutungen genau und denkst in sprachlichen Zusammenhängen.",
    fields: ["Journalismus", "Lehre", "Marketing", "Kommunikation"],
    strong: "Du erfasst Bedeutungen und Beziehungen zwischen Begriffen präzise. Das zeigt sich in klarem Ausdruck und schnellem Textverständnis.",
    grow: "Abwechslungsreich lesen, von Sachtexten bis Romanen, erweitert Wortschatz und Sprachgefühl am wirksamsten. Unbekannte Wörter kurz nachschlagen verdoppelt den Effekt." },
  mth: { name: "Mathematik", ability: "Rechnerisches Denken", color: "var(--c-mth)",
    desc: "Kopfrechnen, Prozente, Gleichungen und Textaufgaben",
    type: "Rechenstratege", adj: "mathematischem Verstand",
    trait: "Du übersetzt Alltagsprobleme sicher in Rechnungen und kommst zügig zum Ergebnis.",
    fields: ["Ingenieurwesen", "Finanzen", "Logistik", "Naturwissenschaften"],
    strong: "Du rechnest sicher im Kopf und findest in Textaufgaben schnell den richtigen Ansatz. Das hilft bei Preisen, Zinsen, Planungen und überall, wo Zahlen Entscheidungen stützen.",
    grow: "Schreib bei Textaufgaben zuerst auf, was gesucht ist, und schätze das Ergebnis grob, bevor du rechnest. Kopfrechnen im Alltag, etwa Rabatte beim Einkaufen, hält die Routine frisch." },
  att: { name: "Konzentration", ability: "Verarbeitungstempo", color: "var(--c-att)",
    desc: "Schnell und fehlerfrei unter Zeitdruck arbeiten",
    type: "Fokus-Profi", adj: "hoher Konzentration",
    trait: "Du bleibst auch unter Zeitdruck konzentriert und genau.",
    fields: ["Luftfahrt", "Qualitätssicherung", "Leitstellen", "Präzisionshandwerk"],
    strong: "Du arbeitest unter Zeitdruck schnell und genau und lässt dich von Störreizen kaum ablenken. Das hilft im Straßenverkehr, im Sport und bei konzentrierter Arbeit.",
    grow: "Konzentration wächst mit kurzen, regelmäßigen Einheiten: 15 Minuten fokussiert arbeiten, Handy außer Reichweite, dann eine kurze Pause." }
};
const CAT_ICONS = {
  mem: '<rect x="3" y="3" width="13" height="13" rx="3" fill="var(--c-mem)"/><rect x="20" y="3" width="13" height="13" rx="3" fill="var(--surface2)"/><rect x="3" y="20" width="13" height="13" rx="3" fill="var(--surface2)"/><rect x="20" y="20" width="13" height="13" rx="3" fill="var(--c-mem)"/>',
  spa: '<polygon points="18,3 32,10 18,17 4,10" fill="var(--c-spa)" opacity=".45"/><polygon points="4,10 18,17 18,33 4,26" fill="var(--c-spa)"/><polygon points="32,10 18,17 18,33 32,26" fill="var(--c-spa)" opacity=".7"/>',
  log: '<circle cx="8" cy="18" r="5" fill="var(--c-log)"/><circle cx="28" cy="8" r="5" fill="none" stroke="var(--c-log)" stroke-width="3"/><circle cx="28" cy="28" r="5" fill="var(--c-log)"/><path d="M12 16 L23 10 M12 20 L23 26" stroke="var(--c-log)" stroke-width="2.5" fill="none"/>',
  num: '<text x="18" y="24" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="11" fill="var(--c-num)">2·4·8</text>',
  mat: '<rect x="3" y="3" width="30" height="30" rx="4" fill="none" stroke="var(--c-mat)" stroke-width="2"/><circle cx="11" cy="11" r="4" fill="var(--c-mat)"/><rect x="21" y="7" width="8" height="8" fill="none" stroke="var(--c-mat)" stroke-width="2"/><polygon points="11,21 15,29 7,29" fill="none" stroke="var(--c-mat)" stroke-width="2"/><text x="25" y="30" text-anchor="middle" font-family="Sora,sans-serif" font-weight="700" font-size="11" fill="var(--c-mat)">?</text>',
  ver: '<rect x="3" y="7" width="20" height="13" rx="4" fill="var(--c-ver)"/><rect x="13" y="16" width="20" height="13" rx="4" fill="none" stroke="var(--c-ver)" stroke-width="2.5"/>',
  mth: '<rect x="4" y="4" width="28" height="28" rx="6" fill="none" stroke="var(--c-mth)" stroke-width="2.5"/><path d="M11 13h7M14.5 9.5v7M21 13h6M11 24l5 0M21 21.5l5 5M26 21.5l-5 5" stroke="var(--c-mth)" stroke-width="2.4" stroke-linecap="round"/>',
  att: '<circle cx="18" cy="18" r="14" fill="none" stroke="var(--c-att)" stroke-width="2.5"/><circle cx="18" cy="18" r="8" fill="none" stroke="var(--c-att)" stroke-width="2.5"/><circle cx="18" cy="18" r="3" fill="var(--c-att)"/>'
};

/* ---------- shapes ---------- */
function shapeSVG(type, cx, cy, r, cls) {
  const p = pts => `<polygon class="${cls}" points="${pts.map(q => q.map(v => v.toFixed(1)).join(",")).join(" ")}"/>`;
  switch (type) {
    case "circle": return `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${(r * .88).toFixed(1)}"/>`;
    case "square": return `<rect class="${cls}" x="${(cx - r * .78).toFixed(1)}" y="${(cy - r * .78).toFixed(1)}" width="${(r * 1.56).toFixed(1)}" height="${(r * 1.56).toFixed(1)}" rx="1.5"/>`;
    case "triangle": return p([[cx, cy - r], [cx + r * .97, cy + r * .72], [cx - r * .97, cy + r * .72]]);
    case "diamond": return p([[cx, cy - r], [cx + r * .82, cy], [cx, cy + r], [cx - r * .82, cy]]);
    case "hex": return p([0, 1, 2, 3, 4, 5].map(k => [cx + r * .92 * Math.cos(Math.PI / 3 * k), cy + r * .92 * Math.sin(Math.PI / 3 * k)]));
    case "star": return p([...Array(10)].map((_, k) => { const rr = k % 2 ? r * .45 : r; const a = -Math.PI / 2 + k * Math.PI / 5; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; }));
  }
}
const SHAPE_NAMES = { circle: "Kreis", square: "Quadrat", triangle: "Dreieck", diamond: "Raute", hex: "Sechseck", star: "Stern" };
const SHAPE_ART = { circle: "der", square: "das", triangle: "das", diamond: "die", hex: "das", star: "der" };
const SHAPE_ART_DAT = { circle: "dem", square: "dem", triangle: "dem", diamond: "der", hex: "dem", star: "dem" };
const icon = (type, cls, size = 22) => `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" aria-label="${SHAPE_NAMES[type]}">${shapeSVG(type, 12, 12.5, 10, cls)}</svg>`;

/* ---------- item builders ----------
   Each item: {cat, type, b (difficulty), c (guess rate), limit (s) | null, prompt, gate?, mount(stage, api)} */

function mcItem(cat, type, b, limit, prompt, options, answerIdx, opts = {}) {
  return { cat, type, b, c: 1 / options.length, limit, prompt, mount(stage, api) {
    if (opts.pre) stage.insertAdjacentHTML("beforeend", opts.pre);
    const order = shuffle(options.map((o, i) => i));
    api.choices(stage, order.map(i => options[i]), order.indexOf(answerIdx), opts);
  } };
}
function inputItem(cat, type, b, limit, prompt, pre, check, o = {}) {
  return { cat, type, b, c: 0, limit, prompt, mount(stage, api) {
    stage.insertAdjacentHTML("beforeend", pre);
    api.input(stage, { label: o.label || "Deine Antwort:", placeholder: o.placeholder || "Zahl", check, maxlength: o.maxlength || 8, mode: o.mode });
  } };
}
const near = (v, n = 5, min = 0) => { const s = shuffle([-3, -2, -1, 1, 2, 3]).map(d => v + d).filter(x => x >= min).slice(0, n - 1); return [v, ...s].sort((a, b) => a - b); };

/* -- memory -- */
function memDigits(n, backwards, b) {
  return { cat: "mem", type: backwards ? "Ziffern rückwärts" : "Zahlenspanne", b, c: 0, limit: null,
    gate: `Gleich erscheinen <b>${n} Ziffern</b> nacheinander, jede nur einmal. ${backwards ? "Gib sie danach <b>rückwärts</b> ein." : "Gib sie danach in derselben Reihenfolge ein."}`,
    prompt: backwards ? "Merke dir die Ziffern und gib sie danach <b>in umgekehrter Reihenfolge</b> ein."
                      : "Merke dir die Ziffern und gib sie danach in derselben Reihenfolge ein.",
    mount(stage, api) {
      const digits = [];
      while (digits.length < n) { const d = rnd(10); if (d !== digits[digits.length - 1] && !(digits.length > 1 && d === digits[digits.length - 2])) digits.push(d); }
      const show = el("div", { class: "digit-show", "aria-live": "polite" });
      stage.append(show);
      api.study(n * 1100 + 400);
      let k = 0;
      const step = () => {
        if (!api.alive()) return;
        if (k < n) {
          show.textContent = digits[k++]; show.classList.remove("pop"); void show.offsetWidth; show.classList.add("pop");
          setTimeout(() => { if (api.alive()) { show.textContent = ""; setTimeout(step, 250); } }, 850);
        } else {
          show.remove();
          const target = (backwards ? digits.slice().reverse() : digits).join("");
          api.input(stage, { label: backwards ? "Ziffern rückwärts:" : "Ziffern:", placeholder: "z. B. 39417", check: v => v.replace(/\D/g, "") === target, maxlength: n + 6 });
          api.timer(30);
        }
      };
      setTimeout(step, 400);
    } };
}

function memGrid(size, k, ms, b) {
  return { cat: "mem", type: "Positionen", b, c: 0, limit: null,
    gate: `Gleich leuchten <b>${k} Felder</b> für ${ms / 1000} Sekunden auf. Merke dir die Positionen und tippe sie danach an.`,
    prompt: `Merke dir die <b>${k} leuchtenden Felder</b> und tippe sie anschließend an.`,
    mount(stage, api) {
      const lit = new Set(shuffle([...Array(size * size).keys()]).slice(0, k));
      const grid = el("div", { class: "mgrid", style: `--n:${size}` });
      const cells = [];
      for (let i = 0; i < size * size; i++) {
        const bt = el("button", { type: "button", "aria-label": `Feld ${Math.floor(i / size) + 1}-${i % size + 1}` });
        bt.disabled = true; if (lit.has(i)) bt.classList.add("lit");
        cells.push(bt); grid.append(bt);
      }
      const count = el("div", { class: "grid-count" }, "Einprägen …");
      stage.append(grid, count);
      api.study(ms);
      setTimeout(() => {
        if (!api.alive()) return;
        const sel = new Set();
        const upd = () => { count.textContent = `${sel.size} von ${k} Feldern gewählt`; api.ready(sel.size === k); };
        cells.forEach((bt, i) => { bt.classList.remove("lit"); bt.disabled = false;
          bt.onclick = () => { sel.has(i) ? sel.delete(i) : sel.add(i); bt.classList.toggle("sel"); upd(); }; });
        upd();
        api.onConfirm(() => api.finish([...sel].every(i => lit.has(i)) && sel.size === k));
        api.timer(30);
      }, ms);
    } };
}

function memSymbols(b) {
  const COLORS = ["Violett", "Blau", "Orange", "Himbeerrot", "Grün"];
  return { cat: "mem", type: "Form und Farbe", b, c: 1 / 5, limit: null,
    gate: "Gleich siehst du <b>fünf Formen in verschiedenen Farben</b> für 7 Sekunden. Präge dir ein, welche Form welche Farbe hat.",
    prompt: "Präge dir ein, <b>welche Farbe</b> jede Form hat.",
    mount(stage, api) {
      const shapes = shuffle(Object.keys(SHAPE_NAMES)).slice(0, 5);
      const cols = shuffle([0, 1, 2, 3, 4]);
      const row = el("div", { class: "symbols" });
      shapes.forEach((s, i) => row.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 84 84" role="img" aria-label="${SHAPE_NAMES[s]}">${shapeSVG(s, 42, 44, 34, "sc" + cols[i])}</svg>`));
      stage.append(row);
      api.study(7000);
      setTimeout(() => {
        if (!api.alive()) return;
        row.remove();
        const ask = rnd(5);
        api.setPrompt(`Welche Farbe hatte <b>${SHAPE_ART[shapes[ask]]} ${SHAPE_NAMES[shapes[ask]]}</b>?`);
        stage.insertAdjacentHTML("beforeend", `<div class="symbols" style="margin-bottom:18px"><svg viewBox="0 0 84 84" aria-hidden="true">${shapeSVG(shapes[ask], 42, 44, 32, "sneutral")}</svg></div>`);
        const opts = [0, 1, 2, 3, 4].map(c => `<svg class="swatch" viewBox="0 0 22 22" aria-hidden="true"><rect width="22" height="22" rx="6" class="sc${c}"/></svg>${COLORS[c]}`);
        api.choices(stage, opts, cols[ask], { cols: 3, text: true });
        api.timer(25);
      }, 7000);
    } };
}

const WORDS = ["Anker", "Birne", "Kompass", "Lampe", "Muschel", "Ziegel", "Geige", "Kerze", "Pinsel", "Schlüssel", "Teppich", "Wolke", "Brücke", "Feder", "Gabel", "Hammer", "Insel", "Kaktus", "Leiter", "Mantel", "Nadel", "Orgel", "Palme", "Rakete", "Sattel", "Tasse", "Vase", "Würfel", "Zelt", "Besen", "Dose", "Eimer", "Flöte", "Globus", "Hafen", "Igel", "Jacke", "Koffer", "Laterne", "Spiegel"];
function memWords(nShow, nTotal, b) {
  return { cat: "mem", type: "Wortliste", b, c: 0, limit: null,
    gate: `Gleich siehst du <b>${nShow} Wörter</b> für ${Math.round((nShow * 900 + 1500) / 1000)} Sekunden. Danach suchst du sie aus einer längeren Liste heraus.`,
    prompt: `Präge dir die <b>${nShow} Wörter</b> ein.`,
    mount(stage, api) {
      const pool = shuffle(WORDS.slice()).slice(0, nTotal);
      const shown = new Set(pool.slice(0, nShow));
      const box = el("div", { class: "wordshow" }, [...shown].map(w => `<span>${w}</span>`).join(""));
      stage.append(box);
      const ms = nShow * 900 + 1500;
      api.study(ms);
      setTimeout(() => {
        if (!api.alive()) return;
        box.remove();
        api.setPrompt(`Welche <b>${nShow} Wörter</b> hast du gesehen? Tippe sie an.`);
        const grid = el("div", { class: "wordpick" }); const sel = new Set();
        const count = el("div", { class: "grid-count" });
        const upd = () => { count.textContent = `${sel.size} von ${nShow} gewählt`; api.ready(sel.size === nShow); };
        shuffle(pool.slice()).forEach(w => { const bt = el("button", { type: "button" }, w);
          bt.onclick = () => { sel.has(w) ? sel.delete(w) : sel.add(w); bt.classList.toggle("sel"); upd(); }; grid.append(bt); });
        stage.append(grid, count); upd();
        api.onConfirm(() => { const miss = [...sel].filter(w => !shown.has(w)).length; api.finish(sel.size === nShow && miss <= (nShow >= 8 ? 1 : 0), { misses: miss }); });
        api.timer(35);
      }, ms);
    } };
}

const CORSI_POS = [[8, 10], [44, 4], [78, 14], [20, 40], [58, 34], [82, 50], [6, 74], [40, 66], [70, 80]];
function memCorsi(n, b) {
  return { cat: "mem", type: "Reihenfolge", b, c: 0, limit: null,
    gate: `Gleich leuchten <b>${n} Felder nacheinander</b> auf. Achtung: Ein Feld kann auch <b>mehrmals</b> aufleuchten. Tippe sie danach in genau dieser Reihenfolge an.`,
    prompt: `Merke dir die <b>Reihenfolge</b>, in der die Felder aufleuchten.`,
    mount(stage, api) {
      const seq = []; // fields may repeat, but never twice in a row (that would look like one long flash)
      while (seq.length < n) { const v = rnd(9); if (v !== seq[seq.length - 1]) seq.push(v); }
      const box = el("div", { class: "corsi" });
      const bs = CORSI_POS.map(([x, y], i) => { const bt = el("button", { type: "button", style: `left:${x}%;top:${y}%`, "aria-label": `Feld ${i + 1}` }); bt.disabled = true; box.append(bt); return bt; });
      const count = el("div", { class: "grid-count" }, "Schau genau hin …");
      stage.append(box, count);
      const ms = n * 950 + 500;
      api.study(ms);
      let k = 0;
      const step = () => {
        if (!api.alive()) return;
        if (k < n) { const bt = bs[seq[k++]]; bt.classList.add("lit"); setTimeout(() => { bt.classList.remove("lit"); setTimeout(step, 250); }, 700); }
        else answer();
      };
      setTimeout(step, 400);
      function answer() {
        api.setPrompt(`Tippe die Felder in <b>derselben Reihenfolge</b> an. Leuchtete ein Feld mehrmals, tippst du es auch mehrmals an.`);
        const sel = [];
        const undo = el("button", { type: "button", class: "btn ghost undo" }, "↶ Letzten Tipp zurücknehmen");
        const draw = () => { bs.forEach((bt, i) => { const ps = sel.map((v, j) => v === i ? j + 1 : 0).filter(Boolean); bt.classList.toggle("sel", ps.length > 0); bt.textContent = ps.join("·"); });
          count.textContent = `${sel.length} von ${n} gewählt`; undo.disabled = !sel.length; api.ready(sel.length === n); };
        bs.forEach((bt, i) => { bt.disabled = false; bt.onclick = () => { if (sel.length < n) { sel.push(i); draw(); } }; });
        undo.onclick = () => { sel.pop(); draw(); };
        stage.append(el("div", { class: "undo-row" })); stage.lastChild.append(undo);
        draw();
        api.onConfirm(() => api.finish(sel.join() === seq.join()));
        api.timer(30);
      }
    } };
}

/* -- spatial -- */
const norm = cells => { const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1])); return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const keyOf = cells => norm(cells).map(c => c.join(",")).join(";");
const rot = cells => norm(cells.map(([x, y]) => [-y, x]));
const mir = cells => norm(cells.map(([x, y]) => [-x, y]));
const rotN = (c, n) => { for (let i = 0; i < n; i++) c = rot(c); return c; };
const connected = cells => { const s = new Set(cells.map(c => c.join(","))); const seen = new Set([cells[0].join(",")]); const st = [cells[0]];
  while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + "," + (y + dy); if (s.has(k) && !seen.has(k)) { seen.add(k); st.push([x + dx, y + dy]); } } }
  return seen.size === cells.length; };
function genPoly(n) {
  for (;;) {
    const cells = [[0, 0]];
    while (cells.length < n) { const [x, y] = cells[rnd(cells.length)]; const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd(4)];
      if (!cells.some(c => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]); }
    const c = norm(cells);
    const w = Math.max(...c.map(q => q[0])) + 1, h = Math.max(...c.map(q => q[1])) + 1;
    if (Math.max(w, h) > 4) continue;
    const rk = [0, 1, 2, 3].map(k => keyOf(rotN(c, k)));
    if (new Set(rk).size < 4) continue;
    const mk = [0, 1, 2, 3].map(k => keyOf(rotN(mir(c), k)));
    if (mk.some(k => rk.includes(k))) continue;
    return { c, rk, mk };
  }
}
function polySVG(cells, size = 120) {
  const w = Math.max(...cells.map(q => q[0])) + 1, h = Math.max(...cells.map(q => q[1])) + 1;
  const u = (size - 16) / Math.max(w, h, 3);
  const ox = (size - w * u) / 2, oy = (size - h * u) / 2;
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${cells.map(([x, y]) => `<rect class="pc" x="${(ox + x * u).toFixed(1)}" y="${(oy + y * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" rx="2"/>`).join("")}</svg>`;
}
function spaRotate(n, nOpt, b, limit) {
  return { cat: "spa", type: "Drehen", b, c: 1 / nOpt, limit,
    prompt: "Stell dir die Vorlage als Puzzleteil vor, das flach auf dem Tisch liegt. <b>Welche Figur unten erhältst du, wenn du es nur auf dem Tisch drehst?</b> Umdrehen (die Rückseite nach oben) ist nicht erlaubt. Genau eine Figur passt.",
    mount(stage, api) {
      const P = genPoly(n);
      const base = rotN(P.c, rnd(4));
      const correct = rotN(base, 1 + rnd(3));
      const m = mir(base);
      const opts = [correct, ...shuffle([0, 1, 2, 3]).slice(0, 3).map(k => rotN(m, k))];
      if (nOpt > 4) {
        for (let tries = 0; tries < 400; tries++) {
          const cs = base.map(c => c.slice()); cs.splice(rnd(cs.length), 1);
          const [x, y] = cs[rnd(cs.length)]; const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd(4)];
          if (cs.some(c => c[0] === x + dx && c[1] === y + dy)) continue;
          cs.push([x + dx, y + dy]);
          if (!connected(cs)) continue;
          if ([0, 1, 2, 3].some(r => P.rk.includes(keyOf(rotN(cs, r))) || P.mk.includes(keyOf(rotN(cs, r))))) continue;
          opts.push(rotN(norm(cs), rnd(4))); break;
        }
      }
      stage.insertAdjacentHTML("beforeend", `<div class="spa-row"><div class="template">${polySVG(base, 130)}<span>Vorlage</span></div></div><div class="rule-hint"><span class="ok">↻ Drehen erlaubt</span><span class="no">⇋ Umdrehen / Spiegeln nicht erlaubt</span></div>`);
      const order = shuffle(opts.map((_, i) => i));
      api.choices(stage, order.map(i => polySVG(opts[i])), order.indexOf(0), { fig: true, cols: opts.length });
    } };
}
function patSVG(set, n = 4, size = 110) {
  const u = (size - 10) / n; let s = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) s += `<rect class="${set.has(x + "," + y) ? "pf" : "pg"}" x="${(5 + x * u).toFixed(1)}" y="${(5 + y * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" rx="2"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${s}</svg>`;
}
function spaMirror(b) {
  return { cat: "spa", type: "Spiegeln", b, c: 1 / 4, limit: 50,
    prompt: "Rechts neben dem Muster steht ein Spiegel (gestrichelte Linie). <b>Welches Bild zeigt das Spiegelbild?</b>",
    mount(stage, api) {
      const n = 4; let cells, sets;
      const tf = (cs, f) => new Set(cs.map(([x, y]) => f(x, y).join(",")));
      for (;;) {
        cells = shuffle([...Array(n * n).keys()]).slice(0, 6).map(i => [i % n, Math.floor(i / n)]);
        const orig = tf(cells, (x, y) => [x, y]);
        const H = tf(cells, (x, y) => [n - 1 - x, y]);
        const V = tf(cells, (x, y) => [x, n - 1 - y]);
        const R = tf(cells, (x, y) => [n - 1 - x, n - 1 - y]);
        const T = tf(cells, (x, y) => [y, x]);
        const keys = [orig, H, V, R, T].map(s => [...s].sort().join(";"));
        if (new Set(keys).size === 5) { sets = [H, V, R, T]; break; }
      }
      const u = 100 / n;
      let src = "";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) src += `<rect class="${cells.some(c => c[0] === x && c[1] === y) ? "pf" : "pg"}" x="${(5 + x * u).toFixed(1)}" y="${(5 + y * u).toFixed(1)}" width="${u.toFixed(1)}" height="${u.toFixed(1)}" rx="2"/>`;
      stage.insertAdjacentHTML("beforeend", `<div class="spa-row"><div class="template"><svg viewBox="0 0 130 110" style="width:156px;height:132px" aria-hidden="true">${src}<line class="mirror-line" x1="118" y1="0" x2="118" y2="110"/></svg><span>Muster + Spiegel</span></div></div>`);
      const order = shuffle([0, 1, 2, 3]);
      api.choices(stage, order.map(i => patSVG(sets[i])), order.indexOf(0), { fig: true, cols: 4 });
    } };
}
function genStairs(n, maxH) {
  for (;;) {
    const h = [...Array(n)].map(() => Array(n).fill(0));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (!i && !j) { h[0][0] = maxH; continue; }
      let lim = maxH; if (i) lim = Math.min(lim, h[j][i - 1]); if (j) lim = Math.min(lim, h[j - 1][i]);
      h[j][i] = Math.max(0, lim - (Math.random() < .5 ? 0 : 1 + rnd(2)));
    }
    const total = h.flat().reduce((a, b) => a + b, 0);
    const zeros = h.flat().filter(v => !v).length;
    if (zeros <= n && total >= n * n * maxH * .38) return { h, total };
  }
}
function isoSVG(h) {
  const n = h.length, a = 26, c = .866;
  const P = (i, j, z) => [(i - j) * a * c, (i + j) * a * .5 - z * a];
  const cubes = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let z = 0; z < h[j][i]; z++) cubes.push([i, j, z]);
  cubes.sort((p, q) => (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]));
  const poly = (cls, pts) => `<polygon class="${cls}" points="${pts.map(p => P(...p).map(v => v.toFixed(1)).join(",")).join(" ")}"/>`;
  let floor = "";
  for (let k = 0; k <= n; k++) { const [x1, y1] = P(k, 0, 0), [x2, y2] = P(k, n, 0), [x3, y3] = P(0, k, 0), [x4, y4] = P(n, k, 0);
    floor += `<line class="floor" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="floor" x1="${x3}" y1="${y3}" x2="${x4}" y2="${y4}"/>`; }
  let s = "";
  for (const [i, j, z] of cubes) {
    s += poly("t", [[i, j, z + 1], [i + 1, j, z + 1], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]]);
    s += poly("l", [[i, j + 1, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i, j + 1, z + 1]]);
    s += poly("r", [[i + 1, j, z], [i + 1, j + 1, z], [i + 1, j + 1, z + 1], [i + 1, j, z + 1]]);
  }
  const maxH = Math.max(...h.flat());
  const minX = -n * a * c - 6, maxX = n * a * c + 6, minY = -maxH * a - 6, maxY = n * a + 6;
  return `<svg class="iso" viewBox="${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}" role="img" aria-label="Würfelbau">${floor}${s}</svg>`;
}
function spaCubes(n, maxH, b, limit) {
  return { cat: "spa", type: "Würfelbau", b, c: 1 / 5, limit,
    prompt: "Aus wie vielen Würfeln besteht dieser Bau? <b>Es gibt keine schwebenden Würfel:</b> Unter jedem Würfel liegt ein weiterer oder der Boden.",
    mount(stage, api) {
      const { h, total } = genStairs(n, maxH);
      stage.insertAdjacentHTML("beforeend", isoSVG(h));
      const vals = near(total, 5, 1);
      api.choices(stage, vals.map(String), vals.indexOf(total), { cols: 5, cls: "numopts" });
    } };
}

/* cube nets: folding is simulated, so every net and every answer is computed, never hand-entered */
const NETS = [
  [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]],
  [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]],
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]]
];
function foldNet(cells) {
  const key = c => c.join(","); const idx = new Map(cells.map((c, i) => [key(c), i]));
  const neg = v => v.map(x => -x || 0);
  const N = []; N[0] = [0, 0, 1];
  const st = [[0, [0, 0, 1], [1, 0, 0], [0, 1, 0]]]; const seen = new Set([0]);
  while (st.length) {
    const [i, n, r, d] = st.pop(); const [x, y] = cells[i];
    const moves = [[1, 0, () => [r, neg(n), d]], [-1, 0, () => [neg(r), n, d]], [0, 1, () => [d, r, neg(n)]], [0, -1, () => [neg(d), r, n]]];
    for (const [dx, dy, f] of moves) { const j = idx.get(key([x + dx, y + dy])); if (j == null || seen.has(j)) continue;
      const [nn, nr, nd] = f(); seen.add(j); N[j] = nn; st.push([j, nn, nr, nd]); }
  }
  return N;
}
function spaNet(b) {
  return { cat: "spa", type: "Würfelnetz", b, c: 1 / 5, limit: 70,
    prompt: "",
    mount(stage, api) {
      let cells, N;
      for (;;) {
        cells = pick(NETS).map(c => c.slice());
        const k = rnd(4); for (let i = 0; i < k; i++) cells = cells.map(([x, y]) => [-y, x]);
        if (rnd(2)) cells = cells.map(([x, y]) => [-x, y]);
        const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1]));
        cells = cells.map(([x, y]) => [x - mx, y - my]);
        N = foldNet(cells);
        if (new Set(N.map(v => v.join())).size === 6) break;
      }
      const shapes = shuffle(Object.keys(SHAPE_NAMES));
      const cls = shuffle(["sc0", "sc1", "sc2", "sc3", "sc4", "scI"]);
      const q = rnd(6);
      const opp = N.findIndex(v => v.every((x, i) => x === -N[q][i]));
      api.setPrompt(`Das Netz wird zu einem Würfel gefaltet. <b>Welches Symbol liegt ${SHAPE_ART_DAT[shapes[q]]} ${SHAPE_NAMES[shapes[q]]} gegenüber?</b>`);
      const u = 54, w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1;
      const svg = `<svg class="net" viewBox="-4 -4 ${w * u + 8} ${h * u + 8}" style="max-width:${w * 70}px" role="img" aria-label="Würfelnetz">${cells.map(([x, y], i) =>
        `<rect class="cell" x="${x * u}" y="${y * u}" width="${u}" height="${u}"/>${shapeSVG(shapes[i], x * u + u / 2, y * u + u / 2 + 1, 17, cls[i])}`).join("")}</svg>`;
      stage.insertAdjacentHTML("beforeend", svg);
      const others = [0, 1, 2, 3, 4, 5].filter(i => i !== q);
      const order = shuffle(others);
      api.choices(stage, order.map(i => `${icon(shapes[i], cls[i], 26)}<span style="margin-left:8px">${SHAPE_NAMES[shapes[i]]}</span>`), order.indexOf(opp), { cols: 3, text: true, cls: "symopts" });
    } };
}

/* paper folding */
function foldPaperSVG(holes, region, extra = "") {
  const u = 22, o = 16; let s = "";
  s += `<rect class="paper-back" x="${o}" y="${o}" width="${4 * u}" height="${4 * u}" opacity="${region ? .25 : 0}"/>`;
  const [x0, y0, x1, y1] = region || [0, 0, 4, 4];
  s += `<rect class="paper" x="${o + x0 * u}" y="${o + y0 * u}" width="${(x1 - x0) * u}" height="${(y1 - y0) * u}"/>`;
  s += holes.map(([x, y]) => `<circle class="hole" cx="${o + x * u + u / 2}" cy="${o + y * u + u / 2}" r="5.5"/>`).join("");
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${s}${extra}</svg>`;
}
function holesSVG(set) {
  const u = 22, o = 16; let s = `<rect class="paper" x="${o}" y="${o}" width="${4 * u}" height="${4 * u}"/>`;
  for (let k = 1; k < 4; k++) s += `<line class="floor" x1="${o + k * u}" y1="${o}" x2="${o + k * u}" y2="${o + 4 * u}"/><line class="floor" x1="${o}" y1="${o + k * u}" x2="${o + 4 * u}" y2="${o + k * u}"/>`;
  s += [...set].map(k => { const [x, y] = k.split(",").map(Number); return `<circle class="hole" cx="${o + x * u + u / 2}" cy="${o + y * u + u / 2}" r="5.5"/>`; }).join("");
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;
}
function spaFold(folds, b, limit) {
  return { cat: "spa", type: "Papierfalten", b, c: 1 / 4, limit,
    prompt: `Ein quadratisches Blatt wird ${folds === 1 ? "einmal" : "zweimal"} gefaltet und dann gelocht. <b>Wie sieht es aufgefaltet aus?</b>`,
    mount(stage, api) {
      const region = folds === 1 ? [2, 0, 4, 4] : [2, 0, 4, 2];
      const cellsIn = []; for (let x = region[0]; x < region[2]; x++) for (let y = region[1]; y < region[3]; y++) cellsIn.push([x, y]);
      const S = arr => new Set(arr.map(c => c.join(",")));
      const key = s => [...s].sort().join(";");
      let holes, correct, wrongs;
      for (;;) {
        holes = shuffle(cellsIn.slice()).slice(0, folds === 1 ? 2 : 1 + rnd(2));
        const mx = ([x, y]) => [3 - x, y], my = ([x, y]) => [x, 3 - y];
        if (folds === 1) {
          correct = S([...holes, ...holes.map(mx)]);
          wrongs = [S(holes), S([...holes, ...holes.map(([x, y]) => [x - 2, y])]), S([...holes, ...holes.map(my)]), S([...holes, ...holes.map(mx).map(([x, y]) => [x, (y + 1) % 4])])];
        } else {
          correct = S([...holes, ...holes.map(mx), ...holes.map(my), ...holes.map(h => mx(my(h)))]);
          wrongs = [S([...holes, ...holes.map(mx)]), S([...holes, ...holes.map(my)]), S([...holes, ...holes.map(([x, y]) => [x - 2, y]), ...holes.map(([x, y]) => [x, y + 2]), ...holes.map(([x, y]) => [x - 2, y + 2])]), S(holes)];
        }
        const ks = new Set([key(correct)]); const w = [];
        for (const s of wrongs) { const k = key(s); if (!ks.has(k)) { ks.add(k); w.push(s); } }
        if (w.length >= 3) { wrongs = w.slice(0, 3); break; }
      }
      const arrowH = (x1, x2, y) => `<path class="farrow" d="M${x1} ${y} Q${(x1 + x2) / 2} ${y - 26} ${x2} ${y}"/><polygon class="farrowh" points="${x2},${y} ${x2 - 9},${y - 7} ${x2 - 2},${y - 10}"/>`;
      const arrowV = (y1, y2, x) => `<path class="farrow" d="M${x} ${y1} Q${x + 26} ${(y1 + y2) / 2} ${x} ${y2}"/><polygon class="farrowh" points="${x},${y2} ${x + 7},${y2 + 9} ${x + 10},${y2 + 2}"/>`;
      let steps = foldPaperSVG([], null, `<line class="mirror-line" x1="60" y1="10" x2="60" y2="110"/>${arrowH(32, 86, 56)}`);
      if (folds === 2) steps += `<span class="arr">→</span>` + foldPaperSVG([], [2, 0, 4, 4], `<line class="mirror-line" x1="56" y1="60" x2="110" y2="60"/>${arrowV(94, 36, 82)}`);
      steps += `<span class="arr">→</span>` + foldPaperSVG(holes, region);
      stage.insertAdjacentHTML("beforeend", `<div class="fold-steps">${steps}</div>`);
      const opts = shuffle([correct, ...wrongs]);
      api.choices(stage, opts.map(holesSVG), opts.indexOf(correct), { fig: true, cols: 4 });
    } };
}

/* mental route */
function spaRoute(nSteps, maxD, b, limit) {
  return { cat: "spa", type: "Wegstrecke", b, c: 1 / 5, limit,
    prompt: "Starte im blauen Feld und gehe die Schritte <b>nur im Kopf</b> nach. Auf welchem Buchstaben landest du?",
    mount(stage, api) {
      const n = 5, L = "ABCDEFGHIJKLMNOPQRSTUVWXY";
      const D = { "→": [1, 0], "←": [-1, 0], "↓": [0, 1], "↑": [0, -1] };
      let start, steps, end;
      for (;;) {
        start = [rnd(n), rnd(n)]; let p = start.slice(); steps = [];
        for (let k = 0; k < nSteps; k++) {
          const opts = []; for (const a in D) for (let d = 1; d <= maxD; d++) { const q = [p[0] + D[a][0] * d, p[1] + D[a][1] * d];
            if (q[0] >= 0 && q[0] < n && q[1] >= 0 && q[1] < n && (!steps.length || steps[steps.length - 1][0] !== a)) opts.push([a, d, q]); }
          const [a, d, q] = pick(opts); steps.push([a, d]); p = q;
        }
        end = p; if (end.join() !== start.join()) break;
      }
      const idx = ([x, y]) => y * n + x;
      const cand = new Set();
      steps.forEach((_, k) => { let p = start.slice(); steps.forEach(([a, d], j) => { const v = D[a].map(x => x * (j === k ? -d : d)); p = [p[0] + v[0], p[1] + v[1]]; });
        if (p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n) cand.add(idx(p)); });
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const q = [end[0] + dx, end[1] + dy]; if (q[0] >= 0 && q[0] < n && q[1] >= 0 && q[1] < n) cand.add(idx(q)); });
      cand.delete(idx(end)); cand.delete(idx(start));
      const wrong = shuffle([...cand]).slice(0, 4);
      let g = ""; for (let i = 0; i < n * n; i++) g += i === idx(start) ? `<span class="start">Start</span>` : `<span>${L[i]}</span>`;
      stage.insertAdjacentHTML("beforeend", `<div class="steps">${steps.map(([a, d]) => `<span>${d} ${a}</span>`).join("")}</div><div class="route" style="--n:${n}">${g}</div>`);
      const opts = shuffle([idx(end), ...wrong]);
      api.choices(stage, opts.map(i => L[i]), opts.indexOf(idx(end)), { cols: 5, cls: "numopts" });
    } };
}

/* -- logic: balance scales -- */
const WT = ["square", "circle", "triangle", "star"];
function scaleSVG(left, right) {
  const items = (arr, cx) => arr.map((t, i) => { const row = Math.floor(i / 4), inRow = Math.min(4, arr.length - row * 4), k = i % 4;
    const x = cx + (k - (inRow - 1) / 2) * 17, y = 84 - row * 16; return shapeSVG(WT[t], x, y, 7.5, "w" + t); }).join("");
  return `<svg viewBox="0 0 220 124" aria-hidden="true">
    <rect class="bal-post" x="106" y="36" width="8" height="74" rx="2"/><rect class="bal-post" x="80" y="108" width="60" height="8" rx="3"/>
    <line class="bal-beam" x1="20" y1="36" x2="200" y2="36"/><circle class="bal-post" cx="110" cy="36" r="5"/>
    <path class="bal-pan" d="M50 36 L18 94 M50 36 L82 94 M170 36 L138 94 M170 36 L202 94"/>
    <path class="bal-pan" d="M14 94 Q50 108 86 94 Z M134 94 Q170 108 206 94 Z"/>
    ${items(left, 50)}${items(right, 170)}</svg>`;
}
function logBalance(hard, b, limit) {
  return { cat: "log", type: "Waage", b, c: 1 / 5, limit, prompt: "",
    mount(stage, api) {
      const rep = (t, n) => Array(n).fill(t);
      let scales, ask, ans;
      if (!hard) {
        const a = pick([2, 3]); const [k1, k2] = pick([[1, 2], [2, 3], [1, 3]]);
        if ((k2 * a) % k1) return this.mount(stage, api);
        scales = [[[1], rep(0, a)], [rep(2, k1), rep(1, k2)]];
        ask = 2; ans = k2 * a / k1;
      } else {
        const a = pick([2, 3]), bb = pick([1, 2]);
        scales = [[[1], rep(0, a)], [[2], [1, ...rep(0, bb)]], [[3, 0], [2, 2]]];
        ask = 3; ans = 2 * (a + bb) - 1;
      }
      api.setPrompt(`Alle Waagen sind im Gleichgewicht. <b>Wie viele ${icon("square", "w0", 18)} wiegen so viel wie ${ask === 2 ? "ein" : "ein"} ${icon(WT[ask], "w" + ask, 18)}?</b>`);
      stage.insertAdjacentHTML("beforeend", `<div class="balances">${scales.map(([l, r]) => scaleSVG(l, r)).join("")}</div>`);
      const vals = near(ans, 5, 1);
      api.choices(stage, vals.map(String), vals.indexOf(ans), { cols: 5, cls: "numopts" });
    } };
}

/* -- mathematics -- */
const numIn = v => Number(String(v).replace(/\s|€|%|km\/h|min|jahre|uhr/gi, "").replace(",", "."));
const mthIn = (type, b, limit, prompt, ans, pre = "", o = {}) => inputItem("mth", type, b, limit, prompt,
  pre || "", v => Math.abs(numIn(v) - ans) < 1e-9, { placeholder: o.placeholder || "Zahl", label: o.label });
const eqBox = t => `<div class="eqs"><div>${t}</div></div>`;
function mthAdd(b) {
  const a = 23 + rnd(60), c = 18 + rnd(50), d = 7 + rnd(30);
  return mthIn("Kopfrechnen", b, 35, "<b>Rechne im Kopf.</b>", a + c - d, eqBox(`${a} + ${c} − ${d} = ?`));
}
function mthMul(b) {
  const a = 12 + rnd(14), c = 4 + rnd(6), d = 3 + rnd(20);
  return mthIn("Kopfrechnen", b, 45, "<b>Rechne im Kopf.</b>", a * c + d, eqBox(`${a} × ${c} + ${d} = ?`));
}
function mthPercent(b) {
  const price = [40, 60, 80, 120, 160, 240][rnd(6)], pct = [10, 15, 20, 25, 30][rnd(5)];
  const ans = price * (100 - pct) / 100;
  return mthIn("Prozente", b, 60, `Ein Fahrrad kostet <b>${price} €</b>. Im Angebot ist es <b>${pct} %</b> günstiger. <b>Was kostet es im Angebot?</b>`, ans, "", { placeholder: "Euro" });
}
function mthRule3(b) {
  const w = [2, 3, 4, 6][rnd(4)], t = [12, 18, 24, 36][rnd(4)];
  const w2 = [w * 2, w * 3, w === 6 ? 4 : w + 2][rnd(3)], ans = w * t / w2;
  if (!Number.isInteger(ans)) return mthRule3(b);
  return mthIn("Dreisatz", b, 70, `<b>${w} Maschinen</b> brauchen für einen Auftrag <b>${t} Stunden</b>. Wie viele Stunden brauchen <b>${w2} gleich schnelle Maschinen</b> für denselben Auftrag?`, ans, "", { placeholder: "Stunden" });
}
function mthEq(hard, b) {
  if (!hard) { const x = 3 + rnd(12), a = 2 + rnd(6), c = 4 + rnd(20);
    return mthIn("Gleichung", b, 60, "<b>Welchen Wert hat x?</b>", x, eqBox(`${a}x + ${c} = ${a * x + c}`)); }
  const x = 4 + rnd(10), a = 3 + rnd(4), c = 2 + rnd(6), d = 1 + rnd(9);
  // a(x − c) = x + r  ->  r = a(x − c) − x
  const r = a * (x - c) - x;
  if (r <= 0) return mthEq(true, b);
  return mthIn("Gleichung", b, 80, "<b>Welchen Wert hat x?</b>", x, eqBox(`${a} · (x − ${c}) = x + ${r}`));
}
function mthFrac(b) {
  const base = [120, 180, 240, 360][rnd(4)], [p1, q1] = [[2, 3], [3, 4], [1, 2]][rnd(3)], [p2, q2] = [[3, 4], [2, 3], [5, 6]][rnd(3)];
  const ans = base * p1 / q1 * p2 / q2;
  if (!Number.isInteger(ans)) return mthFrac(b);
  return mthIn("Brüche", b, 70, "<b>Rechne im Kopf.</b>", ans, eqBox(`${p2}/${q2} von ${p1}/${q1} von ${base} = ?`));
}
function mthAge(b) {
  const t = 4 + rnd(6);
  return mthIn("Textaufgabe", b, 90, `Lena ist heute <b>dreimal so alt</b> wie ihr Bruder. In <b>${t} Jahren</b> ist sie nur noch <b>doppelt so alt</b> wie er. <b>Wie alt ist Lena heute?</b>`, 3 * t, "", { placeholder: "Jahre" });
}
function mthMix(b) {
  const [l1, p1, l2, p2] = [[2, 10, 3, 20], [1, 30, 4, 10], [3, 20, 1, 40], [2, 15, 2, 25]][rnd(4)], ans = (l1 * p1 + l2 * p2) / (l1 + l2);
  return mthIn("Mischung", b, 90, `Du mischst <b>${l1} Liter</b> Saftschorle mit <b>${p1} %</b> Saftanteil und <b>${l2} Liter</b> mit <b>${p2} %</b> Saftanteil. <b>Wie viel Prozent Saft enthält die Mischung?</b>`, ans, "", { placeholder: "Prozent" });
}
function mthBack(b) {
  const [pct, orig] = [[25, 80], [20, 75], [40, 90], [30, 120]][rnd(4)], now = orig * (100 - pct) / 100;
  return mthIn("Prozente", b, 75, `Nach einem Rabatt von <b>${pct} %</b> kostet eine Jacke <b>${now} €</b>. <b>Wie viel hat sie vorher gekostet?</b>`, orig, "", { placeholder: "Euro" });
}
function mthWork(b) {
  const [a, c] = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24]][rnd(5)], ans = a * c / (a + c);
  return mthIn("Textaufgabe", b, 90, `Ein Wasserhahn füllt eine Wanne in <b>${a} Minuten</b>, ein zweiter in <b>${c} Minuten</b>. <b>Wie viele Minuten brauchen beide zusammen?</b>`, ans, "", { placeholder: "Minuten" });
}

/* -- numbers -- */
function numSeq(b, limit, seq, answer) {
  return inputItem("num", "Zahlenreihe", b, limit, "Welche Zahl setzt die Reihe <b>logisch fort</b>?",
    `<div class="seq">${seq.map(v => `<span>${v}</span>`).join("")}<span class="q">?</span></div>`,
    v => Number(v.replace(",", ".").trim()) === answer);
}
function numSymbols(level, b, limit) {
  const I = (t, c) => icon(t, c, 26);
  const S = I("star", "w3"), C = I("circle", "w1"), T = I("triangle", "w2");
  let rows, ans;
  if (level === 1) { const s = 3 + rnd(7), c = 2 + rnd(8); rows = [`${S} + ${S} = ${2 * s}`, `${S} + ${C} = ${s + c}`, `${C} = ?`]; ans = c; }
  else { const s = 2 + rnd(5), c = s + 1 + rnd(5), t = 2 + rnd(8); rows = [`${S} + ${S} + ${S} = ${3 * s}`, `${C} − ${S} = ${c - s}`, `${C} + ${T} = ${c + t}`, `${T} × ${S} = ?`]; ans = t * s; }
  return inputItem("num", "Symbolrechnung", b, limit, "Jedes Symbol steht für eine feste Zahl. <b>Welche Zahl gehört an die Stelle des Fragezeichens?</b>",
    `<div class="eqs">${rows.map(r => `<div>${r}</div>`).join("")}</div>`, v => Number(v.trim()) === ans);
}
function numMatrix(hard, b, limit) {
  const f = hard ? (a, c) => a * c - 1 : (a, c) => a + c;
  const rows = [0, 1, 2].map(() => { const a = 2 + rnd(hard ? 6 : 12), c = 1 + rnd(hard ? 6 : 12); return [a, c, f(a, c)]; });
  const ans = rows[2][2];
  return inputItem("num", "Zahlenmatrix", b, limit, "<b>Welche Zahl gehört an die Stelle des Fragezeichens?</b>",
    `<div class="nmatrix">${rows.map((r, i) => r.map((v, j) => i === 2 && j === 2 ? `<span class="q">?</span>` : `<span>${v}</span>`).join("")).join("")}</div>`,
    v => Number(v.trim()) === ans);
}

/* -- matrices & figures -- */
const MSHAPES = ["circle", "square", "triangle", "diamond", "hex"];
function cellSVG(cell, shapes) {
  const pos = { 1: [[45, 45]], 2: [[27, 45], [63, 45]], 3: [[45, 27], [26, 62], [64, 62]] }[cell.count + 1];
  const r = [24, 15, 14][cell.count];
  return `<svg viewBox="0 0 90 90" aria-hidden="true">${pos.map(([x, y]) => shapeSVG(shapes[cell.shape], x, y, r, `sh c${cell.color} f${cell.fill}`)).join("")}</svg>`;
}
function matrixItem(level, b, limit) {
  return { cat: "mat", type: "Matrix", b, c: 1 / 6, limit,
    prompt: "<b>Welche Figur gehört in das leere Feld?</b>",
    mount(stage, api) {
      const shapes = shuffle(MSHAPES.slice()).slice(0, 3);
      const P = { shape: shuffle([0, 1, 2]), count: shuffle([0, 1, 2]), fill: shuffle([0, 1, 2]), color: shuffle([0, 1, 2]) };
      const K = { shape: rnd(3), count: rnd(3), fill: rnd(3), color: rnd(3) };
      const latin = (attr, a, bb) => (r, c) => P[attr][(a * r + bb * c) % 3];
      const konst = attr => () => K[attr];
      const row = attr => (r) => P[attr][r];
      const col = attr => (r, c) => P[attr][c];
      let R, active;
      if (level === 1) { R = { shape: row("shape"), count: (r, c) => c, fill: konst("fill"), color: konst("color") }; active = ["shape", "count"]; }
      if (level === 2) { R = { shape: latin("shape", 1, 1), count: konst("count"), fill: col("fill"), color: konst("color") }; active = ["shape", "fill"]; }
      if (level === 3) { R = { shape: latin("shape", 1, 1), count: latin("count", 2, 1), fill: konst("fill"), color: row("color") }; active = ["shape", "count", "color"]; }
      if (level === 4) { R = { shape: latin("shape", 1, 1), count: latin("count", 2, 1), fill: latin("fill", 1, 2), color: konst("color") }; active = ["shape", "count", "fill"]; }
      if (level === 5) { R = { shape: latin("shape", 1, 2), count: latin("count", 1, 1), fill: latin("fill", 2, 1), color: latin("color", 1, 1) }; active = ["shape", "count", "fill", "color"]; }
      const cell = (r, c) => ({ shape: R.shape(r, c), count: R.count(r, c), fill: R.fill(r, c), color: R.color(r, c) });
      const ans = cell(2, 2);
      const key = x => [x.shape, x.count, x.fill, x.color].join("");
      const cands = [], seen = new Set([key(ans)]);
      const push = x => { const k = key(x); if (!seen.has(k)) { seen.add(k); cands.push(x); } };
      const singles = [];
      for (const a of active) for (let v = 0; v < 3; v++) if (v !== ans[a]) singles.push({ ...ans, [a]: v });
      shuffle(singles).forEach(push);
      shuffle([cell(2, 1), cell(1, 2), cell(2, 0), cell(0, 2)]).forEach(x => cands.length < 5 && push(x));
      const passive = ["shape", "count", "fill", "color"].filter(a => !active.includes(a));
      for (const a of passive) for (let v = 0; v < 3; v++) if (v !== ans[a]) push({ ...ans, [a]: v });
      const distract = shuffle(cands.slice(0, 7)).slice(0, 5);
      const m = el("div", { class: "matrix", role: "img", "aria-label": "3 mal 3 Figurenmatrix" });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const d = el("div"); if (r === 2 && c === 2) { d.className = "qcell"; d.textContent = "?"; } else d.innerHTML = cellSVG(cell(r, c), shapes);
        m.append(d);
      }
      stage.append(m);
      const opts = shuffle([ans, ...distract]);
      api.choices(stage, opts.map(x => cellSVG(x, shapes)), opts.indexOf(ans), { fig: true, cols: 6 });
    } };
}
function seriesSVG(f) {
  const CORN = [[22, 22], [68, 22], [68, 68], [22, 68]];
  const a = f.angle * Math.PI / 180, L = f.long ? 26 : 17;
  const x2 = 45 + L * Math.cos(a), y2 = 45 + L * Math.sin(a);
  const hx = (t, s) => [x2 + s * Math.cos(a + t), y2 + s * Math.sin(a + t)];
  const h1 = hx(Math.PI * .82, 10), h2 = hx(-Math.PI * .82, 10);
  const [cx, cy] = CORN[f.corner];
  return `<svg viewBox="0 0 90 90" aria-hidden="true"><rect class="fs-frame" x="6" y="6" width="78" height="78" rx="8"/>
    <line class="fs-arrow" x1="${(45 - 8 * Math.cos(a)).toFixed(1)}" y1="${(45 - 8 * Math.sin(a)).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>
    <polygon class="fs-head" points="${x2.toFixed(1)},${y2.toFixed(1)} ${h1.map(v => v.toFixed(1)).join(",")} ${h2.map(v => v.toFixed(1)).join(",")}"/>
    <circle class="fs-dot${f.hollow ? " hollow" : ""}" cx="${cx}" cy="${cy}" r="7"/></svg>`;
}
function matSeries(level, b, limit) {
  return { cat: "mat", type: "Figurenfolge", b, c: 1 / 5, limit,
    prompt: "Welches Bild setzt die Folge <b>logisch fort</b>?",
    mount(stage, api) {
      const a0 = rnd(8) * 45, da = pick(level === 1 ? [90, -90] : [45, 135, -45, -135]), c0 = rnd(4), dc = pick([1, 3]);
      const fr = k => ({ angle: (a0 + k * da) % 360, corner: (c0 + k * dc) % 4, hollow: level >= 2 ? k % 2 === 1 : false, long: level >= 3 ? k % 3 !== 2 : true });
      const ans = fr(4);
      const key = f => [((f.angle % 360) + 360) % 360, f.corner, f.hollow, f.long].join();
      const seen = new Set([key(ans)]); const d = [];
      const cand = [{ ...ans, angle: ans.angle + da }, { ...ans, angle: ans.angle - da }, { ...ans, corner: (ans.corner + 1) % 4 }, { ...ans, corner: (ans.corner + 2) % 4 },
        { ...ans, hollow: !ans.hollow }, { ...ans, long: !ans.long }, { ...ans, angle: ans.angle + 180, corner: (ans.corner + 1) % 4 }, { ...ans, angle: ans.angle + 90 }];
      for (const x of shuffle(cand)) { if (level < 2 && x.hollow !== ans.hollow) continue; if (level < 3 && x.long !== ans.long) continue; const k = key(x); if (!seen.has(k)) { seen.add(k); d.push(x); } if (d.length === 4) break; }
      stage.insertAdjacentHTML("beforeend", `<div class="series">${[0, 1, 2, 3].map(k => `<div>${seriesSVG(fr(k))}</div>`).join("")}<div class="qcell">?</div></div>`);
      const opts = shuffle([ans, ...d]);
      api.choices(stage, opts.map(seriesSVG), opts.indexOf(ans), { fig: true, cols: 5 });
    } };
}
function oddSVG(sides, dots, rotDeg, cls) {
  const pts = [...Array(sides)].map((_, k) => { const a = (rotDeg + k * 360 / sides - 90) * Math.PI / 180; return [45 + 34 * Math.cos(a), 46 + 34 * Math.sin(a)]; });
  const ds = dots === 1 ? [[45, 46]] : [...Array(dots)].map((_, k) => { const a = (k * 360 / dots - 90) * Math.PI / 180; return [45 + 11 * Math.cos(a), 46 + 11 * Math.sin(a)]; });
  return `<svg viewBox="0 0 90 90" aria-hidden="true"><polygon class="sh ${cls} f0" points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}"/>${ds.map(([x, y]) => `<circle class="${cls.replace("c", "dc")}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2"/>`).join("")}</svg>`;
}
function matOdd(b, limit) {
  return { cat: "mat", type: "Ausreißer", b, c: 1 / 5, limit,
    prompt: "<b>Welche Figur passt nicht zu den anderen?</b>",
    mount(stage, api) {
      const rule = pick([s => s, s => s - 2, s => s + 1]);
      const sides = shuffle([3, 4, 5, 6, 7]);
      const odd = rnd(5);
      const figs = sides.map((s, i) => { let d = rule(s); if (i === odd) d = d + pick([-1, 1]); if (d < 1) d = rule(s) + 1; return oddSVG(s, d, rnd(4) * 15, "c" + rnd(3)); });
      api.choices(stage, figs, odd, { fig: true, cols: 5 });
    } };
}

/* -- verbal -- */
function verLetters(b, limit, seq, ans) {
  return inputItem("ver", "Buchstabenreihe", b, limit, "Welcher Buchstabe setzt die Reihe <b>logisch fort</b>?",
    `<div class="seq">${seq.map(v => `<span>${v}</span>`).join("")}<span class="q">?</span></div>`,
    v => v.trim().toUpperCase() === ans, { placeholder: "Buchstabe", maxlength: 2, mode: "text" });
}

/* -- concentration -- */
const STROOP = [["ROT", "st-r"], ["BLAU", "st-b"], ["GRÜN", "st-g"], ["ORANGE", "st-o"]];
function attStroop(n, b, limit) {
  return { cat: "att", type: "Farbwörter", b, c: 0, limit,
    gate: `Gleich erscheinen <b>${n} Farbwörter</b> in einer anderen Farbe. Tippe so schnell wie möglich auf die <b>Farbe der Schrift</b>, nicht auf das Wort. Du hast ${limit} Sekunden.`,
    prompt: "Welche <b>Farbe hat die Schrift</b>? Das Wort selbst zählt nicht.",
    mount(stage, api) {
      const word = el("div", { class: "stroop-word", "aria-live": "polite" });
      const btns = el("div", { class: "stroop-btns" });
      const info = el("div", { class: "trial-count" });
      stage.append(word, btns, info);
      let k = 0, err = 0, ink = 0, lock = false;
      const next = () => {
        if (k >= n) return api.finish(err <= 1, { errors: err });
        const w = rnd(4); ink = (w + 1 + rnd(3)) % 4;
        word.textContent = STROOP[w][0]; word.style.color = `var(--${STROOP[ink][1]})`;
        info.textContent = `${k + 1} von ${n}`; lock = false;
      };
      STROOP.forEach(([name], i) => { const bt = el("button", { type: "button" }, `<span class="key">${i + 1}</span>${name.charAt(0) + name.slice(1).toLowerCase()}`);
        bt.onclick = () => { if (lock || !api.alive()) return; lock = true; if (i !== ink) err++; k++; word.textContent = ""; setTimeout(next, 180); }; btns.append(bt); });
      api.keys(i => btns.children[i] && btns.children[i].click());
      next();
    } };
}
function attFlank(n, b, limit) {
  return { cat: "att", type: "Pfeile", b, c: 0, limit,
    gate: `Gleich erscheinen <b>${n} Pfeilreihen</b> nacheinander. Die äußeren Pfeile lenken ab: Entscheide jedes Mal, wohin der <b>mittlere Pfeil</b> zeigt (oben, unten, links oder rechts). Nutze die Pfeiltasten oder die Knöpfe. Du hast nur ${limit} Sekunden.`,
    prompt: "Wohin zeigt der <b>mittlere Pfeil</b>?",
    mount(stage, api) {
      const row = el("div", { class: "flank", "aria-live": "polite" });
      const btns = el("div", { class: "flank-btns" });
      const info = el("div", { class: "trial-count" });
      stage.append(row, btns, info);
      let k = 0, err = 0, dir = 0, lock = false;
      const targets = [...Array(n)].map(() => rnd(4)); // fully random, unpredictable
      const next = () => {
        if (k >= n) return api.finish(err <= 1, { errors: err });
        dir = targets[k]; const A = ["←", "→", "↑", "↓"];
        const fl = Math.random() < .7 ? pick([0, 1, 2, 3].filter(d => d !== dir)) : dir;
        row.textContent = A[fl] + A[fl] + A[dir] + A[fl] + A[fl]; info.textContent = `${k + 1} von ${n}`; lock = false;
      };
      const press = i => { if (lock || !api.alive()) return; lock = true; if (i !== dir) err++; k++; row.textContent = ""; setTimeout(next, 160); };
      [["↑", 2, "oben", "u"], ["←", 0, "links", "l"], ["↓", 3, "unten", "d"], ["→", 1, "rechts", "r"]].forEach(([a, i, lbl, pos]) => {
        const bt = el("button", { type: "button", "aria-label": lbl, class: "fb-" + pos }, a); bt.onclick = () => press(i); btns.append(bt); });
      api.arrows(press);
      next();
    } };
}
function attSearch(cols, rows, target, others, b, limit) {
  return { cat: "att", type: "Zeichensuche", b, c: 1 / 5, limit,
    gate: `Gleich siehst du ein Feld aus Buchstaben. Zähle, <b>wie oft „${target}“</b> vorkommt. Achtung, ähnliche Buchstaben lenken ab. Du hast ${limit} Sekunden.`,
    prompt: `Wie oft kommt <b>„${target}“</b> vor?`,
    mount(stage, api) {
      const N = cols * rows, cnt = Math.round(N * (.13 + Math.random() * .07));
      const arr = shuffle([...Array(cnt).fill(target), ...[...Array(N - cnt)].map(() => pick(others))]);
      stage.insertAdjacentHTML("beforeend", `<div class="sgrid" style="--n:${cols}">${arr.map(c => `<span>${c}</span>`).join("")}</div><div style="height:16px"></div>`);
      const vals = near(cnt, 5, 1);
      api.choices(stage, vals.map(String), vals.indexOf(cnt), { cols: 5, cls: "numopts" });
    } };
}
function attDiff(size, b, limit) {
  return { cat: "att", type: "Unterschiede", b, c: 1 / 5, limit,
    gate: `Gleich siehst du zwei fast gleiche Zeichenfelder. Zähle, <b>an wie vielen Stellen</b> sie sich unterscheiden. Du hast ${limit} Sekunden.`,
    prompt: "An wie vielen Stellen <b>unterscheiden sich</b> die beiden Felder?",
    mount(stage, api) {
      const SY = ["○", "△", "□", "◇", "✕"];
      const A = [...Array(size * size)].map(() => pick(SY));
      const nd = 2 + rnd(4);
      const B = A.slice(); shuffle([...Array(size * size).keys()]).slice(0, nd).forEach(i => { B[i] = pick(SY.filter(s => s !== A[i])); });
      const g = arr => `<div class="sgrid" style="--n:${size}">${arr.map(c => `<span>${c}</span>`).join("")}</div>`;
      stage.insertAdjacentHTML("beforeend", `<div class="pair">${g(A)}${g(B)}</div>`);
      const vals = near(nd, 5, 0);
      api.choices(stage, vals.map(String), vals.indexOf(nd), { cols: 5, cls: "numopts" });
    } };
}

function matAnalogy(level, b, limit) {
  return { cat: "mat", type: "Figurenanalogie", b, c: 1 / 5, limit,
    prompt: "Aus dem ersten Bild wird das zweite. <b>Welches Bild entsteht auf dieselbe Weise aus dem dritten?</b>",
    mount(stage, api) {
      const da = pick([45, 90, 135, -45, -90]), dc = level > 1 ? pick([1, 2, 3]) : 0, th = level > 1 ? !!rnd(2) : false;
      const T = f => ({ ...f, angle: (f.angle + da + 360) % 360, corner: (f.corner + dc) % 4, hollow: th ? !f.hollow : f.hollow });
      const fA = { angle: rnd(8) * 45, corner: rnd(4), hollow: !!rnd(2), long: true };
      let fC; do { fC = { angle: rnd(8) * 45, corner: rnd(4), hollow: !!rnd(2), long: true }; } while (fC.angle === fA.angle && fC.corner === fA.corner);
      const ans = T(fC);
      const key = f => [((f.angle % 360) + 360) % 360, f.corner, f.hollow].join();
      const seen = new Set([key(ans)]), d = [];
      for (const x of shuffle([fC, { ...ans, angle: ans.angle + 90 }, { ...ans, angle: ans.angle - da - da }, { ...ans, corner: (ans.corner + 1) % 4 }, { ...ans, hollow: !ans.hollow }, { ...ans, corner: (ans.corner + 2) % 4 }, { ...ans, angle: ans.angle + 180 }])) {
        if (level < 2 && x.hollow !== ans.hollow) continue;
        const k = key(x); if (!seen.has(k)) { seen.add(k); d.push(x); } if (d.length === 4) break; }
      stage.insertAdjacentHTML("beforeend", `<div class="series analogy"><div>${seriesSVG(fA)}</div><span class="op">→</span><div>${seriesSVG(T(fA))}</div><span class="op sep">wie</span><div>${seriesSVG(fC)}</div><span class="op">→</span><div class="qcell">?</div></div>`);
      const opts = shuffle([ans, ...d]);
      api.choices(stage, opts.map(seriesSVG), opts.indexOf(ans), { fig: true, cols: 5 });
    } };
}

/* ---------- item bank: 7 categories x 5 difficulty slots, each slot draws one of its variants ---------- */
const T_ = (cat, type, b, limit, prompt, opts, ans, o = { text: true }) => () => mcItem(cat, type, b, limit, prompt, opts, ans, o);
const BANK = {
  mem: [
    [() => memDigits(5, false, -1.6), () => memWords(6, 12, -1.4),
     () => memCorsi(3, -1.3)],
    [() => memGrid(4, 5, 3000, -0.6), () => memCorsi(4, -0.6),
     () => memWords(6, 12, -0.5),
     () => memDigits(6, false, -0.4)],
    [() => memSymbols(0.2), () => memWords(8, 16, 0.4),
     () => memGrid(4, 6, 3000, 0.2)],
    [() => memGrid(5, 6, 3000, 0.7), () => memWords(7, 14, 0.6), () => memCorsi(5, 0.7),
     () => memDigits(4, true, 0.6)],
    [() => memDigits(5, true, 0.9), () => memCorsi(6, 1.1),
     () => memWords(9, 18, 1.1),
     () => memGrid(5, 7, 4000, 1.2)],
    [() => memGrid(5, 7, 3500, 1.6), () => memDigits(7, false, 1.5),
     () => memCorsi(6, 1.6),
     () => memDigits(5, true, 1.5)],
    [() => memDigits(8, false, 2.1), () => memDigits(6, true, 2.0), () => memCorsi(7, 2.2), () => memGrid(6, 9, 3500, 2.3)]
  ],
  spa: [
    [() => spaMirror(-1.2), () => spaRoute(3, 2, -1.1, 50),
     () => spaMirror(-1.0)],
    [() => spaRotate(5, 4, -0.2, 60), () => spaFold(1, -0.3, 50),
     () => spaRoute(4, 2, -0.3, 55),
     () => spaRotate(5, 4, -0.1, 60)],
    [() => spaCubes(3, 3, 0.5, 60), () => spaNet(0.6),
     () => spaFold(1, 0.4, 55)],
    [() => spaNet(0.8), () => spaCubes(3, 4, 0.8, 65), () => spaRotate(5, 5, 0.7, 60), () => spaRoute(5, 2, 0.7, 65)],
    [() => spaRotate(6, 5, 1.2, 75), () => spaRoute(6, 3, 1.1, 75),
     () => spaNet(1.2),
     () => spaCubes(4, 3, 1.2, 70)],
    [() => spaCubes(4, 4, 1.8, 75), () => spaFold(2, 1.7, 75),
     () => spaRotate(6, 6, 1.7, 75),
     () => spaRoute(6, 3, 1.7, 75)],
    [() => spaRotate(7, 6, 2.2, 70), () => spaRoute(7, 3, 2.1, 75), () => spaCubes(5, 4, 2.3, 80),
     () => spaFold(2, 2.2, 75)]
  ],
  log: [
    [T_("log", "Schlussfolgern", -1.6, 45, "Alle Katzen im Tierheim sind geimpft. Minka ist eine Katze aus dem Tierheim. <b>Was folgt daraus sicher?</b>",
        ["Minka ist geimpft.", "Alle geimpften Tiere sind Katzen.", "Minka ist nicht geimpft.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Schlussfolgern", -1.3, 45, "Alle Hunde auf dem Bauernhof tragen ein rotes Halsband. Rex trägt kein rotes Halsband. <b>Was folgt daraus sicher?</b>",
        ["Rex ist kein Hund vom Bauernhof.", "Rex ist ein Hund vom Bauernhof.", "Alle Tiere mit rotem Halsband sind Hunde.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Schlussfolgern", -1.2, 50, "Kein Fisch kann fliegen. Einige Tiere im Aquarium sind Fische. <b>Was folgt daraus sicher?</b>",
        ["Einige Tiere im Aquarium können nicht fliegen.", "Kein Tier im Aquarium kann fliegen.", "Alle Tiere im Aquarium sind Fische.", "Einige Tiere im Aquarium können fliegen."], 0),
     T_("log", "Schlussfolgern", -1.4, 45, "Jedes Buch in diesem Regal ist ein Krimi. Der Roman „Nachtzug“ steht in diesem Regal. <b>Was folgt daraus sicher?</b>", ["„Nachtzug“ ist ein Krimi.", "Alle Krimis stehen in diesem Regal.", "„Nachtzug“ ist kein Krimi.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Schlussfolgern", -1.5, 45, "Alle Äpfel in dieser Kiste sind rot. Dieser Apfel liegt in der Kiste. <b>Was folgt daraus sicher?</b>", ["Dieser Apfel ist rot.", "Alle roten Äpfel liegen in der Kiste.", "Dieser Apfel ist grün.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Rangfolge", -1.3, 45, "Tom ist größer als Ben. Ben ist größer als Lukas. <b>Wer ist am kleinsten?</b>", ["Lukas", "Ben", "Tom", "Das lässt sich nicht bestimmen."], 0, { text: true, cols: 2 })],
    [T_("log", "Rangfolge", -0.4, 60, "Lena ist älter als Jonas. Mia ist jünger als Jonas. Paul ist älter als Lena. <b>Wer ist am zweitjüngsten?</b>",
        ["Jonas", "Lena", "Mia", "Paul"], 0, { text: true, cols: 4 }),
     () => logBalance(false, -0.5, 60),
     T_("log", "Rangfolge", -0.3, 60, "Der Turm ist höher als die Kirche. Die Brücke ist niedriger als die Kirche. Das Hotel ist höher als der Turm. <b>Welches Bauwerk ist am niedrigsten?</b>", ["Die Brücke", "Die Kirche", "Der Turm", "Das Hotel"], 0, { text: true, cols: 2 }),
     T_("log", "Kalender", -0.4, 45, "Heute ist Donnerstag. <b>Welcher Wochentag ist in 10 Tagen?</b>", ["Sonntag", "Samstag", "Montag", "Freitag"], 0, { text: true, cols: 4 })],
    [T_("log", "Wenn-dann", 0.4, 60, "Wenn die Ampel rot zeigt, hält der Bus. Heute hält der Bus nicht. <b>Was folgt daraus sicher?</b>",
        ["Die Ampel zeigt nicht rot.", "Die Ampel zeigt grün.", "Der Bus fährt zu schnell.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Kalender", 0.3, 45, "Übermorgen ist Samstag. <b>Welcher Tag war vorgestern?</b>",
        ["Dienstag", "Mittwoch", "Montag", "Donnerstag"], 0, { text: true, cols: 4 }),
     T_("log", "Kalender", 0.4, 50, "Der 3. eines Monats ist ein Montag. <b>Auf welchen Wochentag fällt der 24. desselben Monats?</b>", ["Montag", "Sonntag", "Dienstag", "Mittwoch"], 0, { text: true, cols: 4 }),
     T_("log", "Wenn-dann", 0.2, 60, "Immer wenn Paul Fußball spielt, trägt er seine blauen Schuhe. Heute trägt Paul seine blauen Schuhe nicht. <b>Was folgt daraus sicher?</b>", ["Paul spielt heute nicht Fußball.", "Paul spielt heute Fußball.", "Paul besitzt keine blauen Schuhe.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Rangfolge", 0.4, 60, "Ina ist schneller als Ole, aber langsamer als Pia. Rita ist langsamer als Ole. <b>Wer ist am zweitschnellsten?</b>", ["Ina", "Pia", "Ole", "Rita"], 0, { text: true, cols: 4 })],
    [T_("log", "Schlussfolgern", 0.8, 60, "Alle Pilze im Korb sind essbar. Einige essbare Dinge sind rot. <b>Was folgt daraus sicher?</b>",
        ["Über die Farbe der Pilze im Korb folgt nichts Sicheres.", "Einige Pilze im Korb sind rot.", "Kein Pilz im Korb ist rot.", "Alle roten Dinge sind essbar."], 0),
     T_("log", "Wer war es?", 0.9, 90, "Genau einer von drei Freunden hat den Kuchen gegessen. Jan sagt: „Ich war es nicht.“ Kim sagt: „Jan war es.“ Lea sagt: „Ich war es nicht.“ <b>Genau einer sagt die Wahrheit. Wer hat den Kuchen gegessen?</b>",
        ["Lea", "Jan", "Kim", "Das lässt sich nicht bestimmen."], 0),
     T_("log", "Verwandtschaft", 1.0, 60, "Tims Vater ist der einzige Sohn meines Großvaters väterlicherseits. Ich habe keine Geschwister. <b>Wer ist Tim?</b>",
        ["Ich selbst", "Mein Bruder", "Mein Cousin", "Mein Onkel"], 0, { text: true, cols: 4 }),
     T_("log", "Wenn-dann", 0.8, 60, "Wenn es schneit, bleibt die Schule geschlossen. Heute ist die Schule geschlossen. <b>Was folgt daraus sicher?</b>", ["Über den Schnee folgt daraus nichts Sicheres.", "Es schneit.", "Es schneit nicht.", "Die Schule ist nur bei Schnee geschlossen."], 0),
     T_("log", "Verwandtschaft", 0.8, 60, "Lisa ist die Tochter von Marias einzigem Bruder. <b>Was ist Maria für Lisa?</b>", ["Ihre Tante", "Ihre Cousine", "Ihre Schwester", "Ihre Großmutter"], 0, { text: true, cols: 4 }),
     T_("log", "Kalender", 0.9, 60, "Der 1. März eines Jahres ist ein Dienstag. Das Jahr ist kein Schaltjahr. <b>Auf welchen Wochentag fiel der 1. Februar desselben Jahres?</b>", ["Dienstag", "Montag", "Sonntag", "Mittwoch"], 0, { text: true, cols: 4 }),
     T_("log", "Sitzordnung", 0.9, 75, "Nora, Olaf, Paula und Quentin sitzen an einem runden Tisch mit vier Plätzen. Nora sitzt Olaf gegenüber. Paula sitzt links neben Nora. <b>Wer sitzt rechts neben Nora?</b>", ["Quentin", "Paula", "Olaf", "Das lässt sich nicht bestimmen."], 0, { text: true, cols: 2 })],
    [T_("log", "Wahr oder gelogen", 1.1, 90, "Auf einer Insel leben Wahrsager, die immer die Wahrheit sagen, und Schwindler, die immer lügen. A sagt: „B ist ein Schwindler.“ B sagt: „A und ich gehören zur selben Gruppe.“ <b>Was sind A und B?</b>",
        ["A ist Wahrsager, B ist Schwindler.", "A ist Schwindler, B ist Wahrsager.", "Beide sind Wahrsager.", "Beide sind Schwindler."], 0),
     () => logBalance(true, 1.2, 90),
     T_("log", "Wer war es?", 1.2, 90, "Eine Vase ist zerbrochen, genau eine Person war es. Anna sagt: „Ben war es.“ Ben sagt: „Ich war es nicht.“ Clara sagt: „Anna war es.“ <b>Genau eine der drei lügt. Wer war es?</b>", ["Anna", "Ben", "Clara", "Das lässt sich nicht bestimmen."], 0),
     T_("log", "Schlussfolgern", 1.1, 60, "Alle Geiger im Orchester spielen auch Klavier. Niemand, der Klavier spielt, spielt Trompete. <b>Was folgt daraus sicher?</b>", ["Kein Geiger im Orchester spielt Trompete.", "Alle Klavierspieler sind Geiger.", "Einige Trompeter spielen Geige.", "Daraus folgt nichts Sicheres."], 0),
     T_("log", "Wer war es?", 1.3, 90, "Genau eine von vier Personen hat das Fenster eingeschlagen. Anna sagt: „Bernd war es.“ Bernd sagt: „Dora war es.“ Carl sagt: „Ich war es nicht.“ Dora sagt: „Bernd lügt.“ <b>Genau eine Person sagt die Wahrheit. Wer war es?</b>", ["Carl", "Anna", "Bernd", "Dora"], 0, { text: true, cols: 4 })],
    [T_("log", "Rätsel", 1.9, 100, "In genau einer von drei Kisten liegt Gold. Auf der roten steht: „Das Gold ist nicht hier.“ Auf der grünen: „Das Gold ist in der roten Kiste.“ Auf der blauen: „Das Gold ist nicht in der grünen Kiste.“ <b>Genau eine Aufschrift ist wahr. Wo liegt das Gold?</b>",
        ["In der grünen Kiste", "In der roten Kiste", "In der blauen Kiste", "Das lässt sich nicht bestimmen."], 0),
     T_("log", "Sitzordnung", 1.6, 90, "Ali, Bea, Cem und Dana sitzen nebeneinander auf einer Bank. Bea sitzt ganz links. Cem sitzt nicht neben Bea. Dana sitzt direkt rechts neben Ali. <b>Wer sitzt ganz rechts?</b>",
        ["Cem", "Dana", "Ali", "Bea"], 0, { text: true, cols: 4 }),
     T_("log", "Anordnung", 1.6, 90, "Fünf Häuser – rot, blau, grün, gelb und weiß – stehen in einer Reihe. Das rote steht ganz links, das blaue direkt daneben. Das grüne steht in der Mitte. Das gelbe steht nicht neben dem grünen. <b>Welche Farbe hat das Haus ganz rechts?</b>", ["Gelb", "Weiß", "Blau", "Grün"], 0, { text: true, cols: 4 }),
     T_("log", "Wahr oder gelogen", 1.8, 90, "Auf einer Insel leben Wahrsager, die immer die Wahrheit sagen, und Schwindler, die immer lügen. A sagt: „Wir beide, B und ich, sind Schwindler.“ <b>Was sind A und B?</b>", ["A ist Schwindler, B ist Wahrsager.", "Beide sind Schwindler.", "A ist Wahrsager, B ist Schwindler.", "Beide sind Wahrsager."], 0),
     T_("log", "Rangfolge", 1.9, 100, "Fünf Kinder stehen nach Größe in einer Reihe, das größte ganz vorne. Ben steht direkt hinter Carla. Dana ist größer als Ben, aber nicht das größte Kind. Emil steht ganz hinten. Anna steht vor Carla. <b>An welcher Stelle steht Dana?</b>", ["An 2. Stelle", "An 1. Stelle", "An 3. Stelle", "An 4. Stelle"], 0, { text: true, cols: 4 })],
    [T_("log", "Wahr oder gelogen", 2.3, 120, "Auf einer Insel leben Wahrsager, die immer die Wahrheit sagen, und Schwindler, die immer lügen. A sagt: „Genau zwei von uns dreien sind Schwindler.“ B sagt: „A ist ein Schwindler.“ C sagt: „B und ich gehören zur selben Gruppe.“ <b>Wer ist was?</b>",
        ["A ist Schwindler, B und C sind Wahrsager.", "A ist Wahrsager, B und C sind Schwindler.", "Alle drei sind Schwindler.", "A und C sind Schwindler, B ist Wahrsager."], 0),
     T_("log", "Schlussfolgern", 2.0, 75, "Einige Lehrer sind Musiker. Alle Musiker stehen früh auf. Niemand, der früh aufsteht, ist ein Nachtmensch. <b>Was folgt daraus sicher?</b>",
        ["Einige Lehrer sind keine Nachtmenschen.", "Kein Lehrer ist ein Nachtmensch.", "Alle, die früh aufstehen, sind Musiker.", "Einige Nachtmenschen sind Lehrer."], 0),
     T_("log", "Rangfolge", 1.7, 90, "Bei einem Lauf mit fünf Personen kam Anna nach Carla, aber vor Ben. Dirk kam direkt nach Ben ins Ziel. Emil war schneller als Carla. <b>Wer wurde Dritter?</b>",
        ["Anna", "Carla", "Ben", "Emil"], 0, { text: true, cols: 4 }),
     T_("log", "Schlussfolgern", 2.1, 80, "Kein Maler ist Pilot. Alle Piloten sind Frühaufsteher. Einige Frühaufsteher sind Maler. <b>Was folgt daraus sicher?</b>", ["Einige Frühaufsteher sind keine Piloten.", "Kein Maler steht früh auf.", "Einige Piloten sind Maler.", "Alle Frühaufsteher sind Piloten."], 0),
     T_("log", "Rätsel", 2.2, 110, "Drei Kisten sind mit „Äpfel“, „Birnen“ und „Gemischt“ beschriftet. Jede Aufschrift ist falsch. Aus der Kiste „Gemischt“ ziehst du eine Birne. <b>Was liegt in der Kiste mit der Aufschrift „Äpfel“?</b>", ["Gemischtes Obst", "Nur Äpfel", "Nur Birnen", "Das lässt sich nicht bestimmen."], 0, { text: true, cols: 2 })]
  ],
  num: [
    [() => numSeq(-1.8, 45, [4, 9, 14, 19], 24), () => numSymbols(1, -1.4, 50),
     () => numSeq(-1.6, 45, [3, 6, 12, 24], 48)],
    [() => numSeq(-0.3, 60, [2, 5, 11, 23], 47), () => numMatrix(false, -0.5, 50),
     T_("num", "Uhrzeit", -0.4, 45, "Ein Zug fährt um <b>9:40 Uhr</b> ab und ist <b>2 Stunden 35 Minuten</b> unterwegs. Wann kommt er an?", ["12:15 Uhr", "12:05 Uhr", "11:15 Uhr", "12:25 Uhr"], 0, { text: true, cols: 4 }),
     () => numSeq(-0.3, 60, [81, 27, 9, 3], 1),
     () => numSeq(-0.1, 60, [1, 2, 4, 7, 11, 16], 22)],
    [() => numSeq(0.4, 60, [7, 10, 16, 25, 37], 52), () => numSymbols(2, 0.6, 75),
     () => numSeq(0.4, 60, [1, 4, 9, 16, 25], 36),
     () => numMatrix(false, 0.3, 55)],
    [() => numSeq(0.6, 70, [3, 5, 9, 17, 33], 65), () => numSeq(0.7, 70, [100, 96, 88, 72], 40), () => numSymbols(2, 0.7, 75),
     () => numSeq(0.7, 70, [2, 3, 5, 8, 13], 21)],
    [() => numSeq(0.9, 75, [8, 3, 11, 6, 14, 9], 17), () => numMatrix(true, 1.0, 75),
     () => numSeq(1.0, 75, [2, 5, 10, 17, 26], 37),
     () => numSymbols(2, 1.0, 80)],
    [() => numSeq(1.7, 90, [1, 2, 6, 15, 31], 56), () => numSeq(1.5, 90, [2, 6, 3, 9, 6, 18], 15),
     () => numSeq(1.6, 90, [1, 4, 2, 8, 6, 24], 22)],
    [() => numSeq(2.0, 90, [5, 7, 11, 19, 35], 67), () => numSeq(2.2, 90, [3, 4, 8, 17, 33], 58), () => numSeq(2.1, 90, [1, 1, 2, 6, 24], 120), () => numSeq(2.5, 100, [2, 12, 36, 80], 150),
     () => numSeq(2.2, 95, [3, 7, 16, 35, 74], 153)]
  ],
  mat: [
    [() => matrixItem(1, -1.3, 50), () => matSeries(1, -1.2, 50),
     () => matOdd(-1.1, 50)],
    [() => matrixItem(2, -0.3, 60), () => matOdd(-0.2, 55),
     () => matSeries(1, -0.3, 55),
     () => matrixItem(2, -0.2, 60)],
    [() => matrixItem(3, 0.6, 75), () => matSeries(2, 0.5, 70), () => matAnalogy(1, 0.2, 60),
     () => matOdd(0.4, 55)],
    [() => matrixItem(3, 0.7, 75), () => matOdd(0.6, 55), () => matSeries(2, 0.7, 70)],
    [() => matrixItem(4, 1.3, 90), () => matSeries(3, 1.2, 80),
     () => matAnalogy(2, 1.2, 85),
     () => matOdd(1.2, 55)],
    [() => matrixItem(5, 2.0, 100), () => matAnalogy(2, 1.5, 90),
     () => matSeries(3, 1.7, 75),
     () => matrixItem(4, 1.8, 90)],
    [() => matrixItem(5, 2.4, 80), () => matSeries(3, 2.1, 65), () => matAnalogy(2, 2.0, 70)]
  ],
  mth: [
    [() => mthAdd(-1.6), () => mthAdd(-1.5),
     T_("mth", "Einkauf", -1.5, 45, "Ein Heft kostet <b>1,20 €</b>. <b>Wie viel kosten 5 Hefte?</b>", ["6,00 €", "5,20 €", "6,20 €", "5,00 €"], 0, { text: true, cols: 4 }),
     T_("mth", "Wechselgeld", -1.5, 45, "Du bezahlst <b>3,75 €</b> mit einem <b>5-€-Schein</b>. <b>Wie viel Wechselgeld bekommst du?</b>", ["1,25 €", "1,35 €", "2,25 €", "1,75 €"], 0, { text: true, cols: 4 }),
     T_("mth", "Uhrzeit", -1.4, 45, "Ein Film beginnt um <b>19:45 Uhr</b> und dauert <b>95 Minuten</b>. <b>Wann endet er?</b>", ["21:20 Uhr", "21:10 Uhr", "21:30 Uhr", "20:40 Uhr"], 0, { text: true, cols: 4 })],
    [() => mthMul(-0.7), () => mthPercent(-0.5),
     T_("mth", "Prozente", -0.6, 50, "Wie viel sind <b>15 %</b> von <b>80</b>?", ["12", "15", "10", "8"], 0, { text: true, cols: 4 }),
     T_("mth", "Prozente", -0.6, 50, "Wie viel sind <b>30 %</b> von <b>250</b>?", ["75", "70", "80", "65"], 0, { text: true, cols: 4 }),
     T_("mth", "Dreisatz", -0.5, 55, "<b>4 Brötchen</b> kosten <b>2,80 €</b>. <b>Was kosten 7 Brötchen?</b>", ["4,90 €", "4,20 €", "5,60 €", "4,70 €"], 0, { text: true, cols: 4 })],
    [() => mthRule3(0.2), () => mthEq(false, 0.0),
     T_("mth", "Dreisatz", 0.1, 60, "Ein Rezept für <b>4 Personen</b> braucht <b>300 g</b> Mehl. <b>Wie viel Mehl brauchst du für 6 Personen?</b>", ["450 g", "400 g", "500 g", "350 g"], 0, { text: true, cols: 4 }),
     T_("mth", "Gleichung", 0.2, 55, "Für welche Zahl <b>x</b> gilt <b>3x + 7 = 31</b>?", ["8", "7", "9", "6"], 0, { text: true, cols: 4 }),
     T_("mth", "Brüche", 0.3, 55, "Wie viel ist <b>3/4 von 2/3</b>?", ["1/2", "5/7", "6/7", "1/3"], 0, { text: true, cols: 4 })],
    [() => mthFrac(0.6), T_("mth", "Wachstum", 0.7, 60, "Eine Seerose verdoppelt ihre Fläche jeden Tag. Nach <b>20 Tagen</b> bedeckt sie den ganzen Teich. <b>Nach wie vielen Tagen war der Teich zur Hälfte bedeckt?</b>", ["Nach 19 Tagen", "Nach 10 Tagen", "Nach 15 Tagen", "Nach 18 Tagen"], 0, { text: true, cols: 2 }),
     T_("mth", "Rabatt", 0.7, 60, "Ein Pullover kostet nach <b>25 % Rabatt</b> noch <b>60 €</b>. <b>Was hat er vorher gekostet?</b>", ["80 €", "75 €", "85 €", "90 €"], 0, { text: true, cols: 4 }),
     T_("mth", "Geschwindigkeit", 0.8, 60, "Ein Radfahrer fährt gleichmäßig <b>18 km/h</b>. <b>Wie viele Meter legt er in einer Minute zurück?</b>", ["300 m", "180 m", "30 m", "360 m"], 0, { text: true, cols: 4 })],
    [() => mthAge(1.2), () => mthEq(true, 1.1), () => mthWork(1.3),
     T_("mth", "Textaufgabe", 1.2, 70, "Ein Heft und ein Stift kosten zusammen <b>3,40 €</b>. Das Heft kostet <b>2 € mehr</b> als der Stift. <b>Was kostet der Stift?</b>", ["0,70 €", "1,40 €", "1,20 €", "0,40 €"], 0, { text: true, cols: 4 }),
     T_("mth", "Anordnungen", 1.4, 60, "Auf wie viele verschiedene Arten kannst du <b>4 verschiedene Bücher</b> nebeneinander ins Regal stellen?", ["24", "16", "12", "10"], 0, { text: true, cols: 4 }),
     T_("mth", "Textaufgabe", 1.0, 75, "Ein Vater ist heute <b>4-mal</b> so alt wie sein Sohn. In <b>20 Jahren</b> ist er nur noch <b>doppelt</b> so alt. <b>Wie alt ist der Sohn heute?</b>", ["10", "5", "15", "20"], 0, { text: true, cols: 4 })],
    [T_("mth", "Durchschnitt", 1.6, 90, "Du fährst eine Strecke hin mit <b>60 km/h</b> und dieselbe Strecke zurück mit <b>40 km/h</b>. <b>Wie hoch ist deine Durchschnittsgeschwindigkeit</b> für Hin- und Rückweg?", ["48 km/h", "50 km/h", "45 km/h", "52 km/h"], 0, { text: true, cols: 2 }),
     T_("mth", "Wahrscheinlichkeit", 2.1, 75, "Du würfelst mit zwei gewöhnlichen Würfeln. <b>Wie wahrscheinlich ist es, dass die Augensumme genau 8 beträgt?</b>", ["5/36", "1/6", "1/9", "7/36"], 0, { text: true, cols: 2 }),
     () => mthMix(2.0), () => mthBack(1.6),
     T_("mth", "Uhr", 2.3, 75, "Welchen Winkel schließen der Stunden- und der Minutenzeiger einer Uhr um <b>3:30 Uhr</b> ein?", ["75°", "90°", "60°", "105°"], 0, { text: true, cols: 4 }),
     T_("mth", "Prozente", 1.5, 75, "Ein Preis steigt erst um <b>20 %</b> und sinkt danach um <b>20 %</b>. <b>Wie hat er sich insgesamt verändert?</b>", ["4 % niedriger", "Gleich geblieben", "4 % höher", "2 % niedriger"], 0, { text: true, cols: 2 }),
     T_("mth", "Maschinen", 1.8, 75, "<b>3 Maschinen</b> stellen in <b>3 Minuten 3 Teile</b> her. <b>Wie viele Teile stellen 6 Maschinen in 6 Minuten her?</b>", ["12", "6", "9", "18"], 0, { text: true, cols: 4 }),
     T_("mth", "Zusammenarbeit", 1.7, 75, "Eine Malerin streicht eine Wand allein in <b>6 Stunden</b>, ihr Kollege in <b>3 Stunden</b>. <b>Wie lange brauchen beide zusammen?</b>", ["2 Stunden", "4,5 Stunden", "3 Stunden", "1,5 Stunden"], 0, { text: true, cols: 4 }),
     T_("mth", "Prozente", 1.8, 80, "In einer Klasse sind <b>60 %</b> Mädchen. <b>Ein Drittel</b> der Mädchen und <b>die Hälfte</b> der Jungen tragen eine Brille. <b>Wie viel Prozent der Klasse tragen eine Brille?</b>", ["40 %", "42 %", "50 %", "38 %"], 0, { text: true, cols: 4 })]
  ],
  ver: [
    [T_("ver", "Analogie", -1.6, 40, "Vogel verhält sich zu Nest wie Biene zu …", ["Bienenstock", "Honig", "Blüte", "Stachel"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", -1.2, 40, "Kapitän verhält sich zu Schiff wie Dirigent zu …", ["Orchester", "Taktstock", "Bühne", "Konzertsaal"], 0, { text: true, cols: 4 }),
     T_("ver", "Oberbegriff", -1.5, 40, "Welcher Begriff fasst <b>Apfel, Kirsche und Pflaume</b> am besten zusammen?", ["Obst", "Baum", "Ernte", "Garten"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", -1.4, 40, "Hand verhält sich zu Handschuh wie Fuß zu …", ["Schuh", "Zeh", "Bein", "Ferse"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", -1.5, 40, "Hund verhält sich zu bellen wie Katze zu …", ["miauen", "fressen", "schlafen", "springen"], 0, { text: true, cols: 4 }),
     T_("ver", "Gegenteil", -1.3, 40, "Was ist das Gegenteil von <b>„schwer“</b> (Gewicht)?", ["leicht", "weich", "klein", "dünn"], 0, { text: true, cols: 4 })],
    [T_("ver", "Ausreißer", -0.5, 40, "Welches Wort passt <b>nicht</b> zu den anderen?", ["Trompete", "Geige", "Cello", "Harfe", "Bratsche"], 0, { text: true, cols: 3 }),
     T_("ver", "Buchstabensalat", -0.4, 50, "Ordne die Buchstaben <b>R · E · T · S · N · E · F</b> zu einem Wort. Was bezeichnet es?", ["einen Teil eines Gebäudes", "ein Tier", "ein Werkzeug", "einen Beruf"], 0),
     T_("ver", "Gegenteil", -0.6, 40, "Was ist das Gegenteil von <b>„großzügig“</b>?", ["geizig", "klein", "freundlich", "ärmlich"], 0, { text: true, cols: 4 }),
     T_("ver", "Oberbegriff", -0.5, 40, "Welcher Begriff fasst <b>Hammer, Säge und Zange</b> am besten zusammen?", ["Werkzeuge", "Maschinen", "Waffen", "Möbel"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", -0.4, 40, "Arzt verhält sich zu Krankenhaus wie Lehrer zu …", ["Schule", "Schüler", "Tafel", "Unterricht"], 0, { text: true, cols: 4 })],
    [T_("ver", "Bedeutung", 0.3, 40, "Welches Wort bedeutet am ehesten <b>„akribisch“</b>?", ["sorgfältig", "hastig", "ängstlich", "großzügig"], 0, { text: true, cols: 4 }),
     () => verLetters(0.4, 60, ["B", "D", "G", "K"], "P"),
     T_("ver", "Oberbegriff", 0.1, 40, "Welcher Begriff fasst <b>Ahorn, Buche und Eiche</b> am besten zusammen?", ["Laubbäume", "Nadelbäume", "Sträucher", "Wälder"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 0.3, 40, "Welches Wort bedeutet am ehesten <b>„pragmatisch“</b>?", ["sachlich-praktisch", "träumerisch", "übergenau", "unhöflich"], 0, { text: true, cols: 4 }),
     T_("ver", "Gegenteil", 0.4, 40, "Was ist das Gegenteil von <b>„optimistisch“</b>?", ["pessimistisch", "realistisch", "traurig", "ängstlich"], 0, { text: true, cols: 4 })],
    [T_("ver", "Gegenteil", 0.5, 40, "Was ist das Gegenteil von <b>„vage“</b>?", ["präzise", "ruhig", "langsam", "ehrlich"], 0, { text: true, cols: 4 }),
     () => verLetters(0.8, 60, ["A", "C", "F", "J"], "O"),
     T_("ver", "Redewendung", 0.4, 45, "Was bedeutet <b>„etwas auf die lange Bank schieben“</b>?", ["Eine Sache aufschieben", "Etwas sorgfältig aufbewahren", "Jemanden lange warten lassen, um ihn zu ärgern", "Eine Aufgabe an andere abgeben"], 0),
     T_("ver", "Bedeutung", 0.6, 40, "Welches Wort bedeutet am ehesten <b>„redundant“</b>?", ["überflüssig", "wichtig", "fehlerhaft", "veraltet"], 0, { text: true, cols: 4 }),
     T_("ver", "Redewendung", 0.7, 50, "Was bedeutet <b>„Tomaten auf den Augen haben“</b>?", ["Etwas Offensichtliches nicht bemerken", "Sehr müde sein", "Vor Scham rot werden", "Zu viel Gemüse essen"], 0),
     T_("ver", "Analogie", 0.8, 50, "Wort verhält sich zu Satz wie Ton zu …", ["Melodie", "Lautstärke", "Ohr", "Instrument"], 0, { text: true, cols: 4 })],
    [T_("ver", "Analogie", 1.0, 50, "Thermometer verhält sich zu Temperatur wie Seismograf zu …", ["Bodenerschütterung", "Luftdruck", "Windstärke", "Meereshöhe"], 0),
     T_("ver", "Redewendung", 0.9, 50, "Was bedeutet die Redewendung <b>„den Wald vor lauter Bäumen nicht sehen“</b>?",
        ["Über vielen Einzelheiten das Wesentliche übersehen", "Sich in einer fremden Gegend verirren", "Eine Sache absichtlich ignorieren", "Zu wenig Erfahrung mit der Natur haben"], 0),
     T_("ver", "Redewendung", 1.0, 50, "Was bedeutet <b>„jemandem einen Bären aufbinden“</b>?", ["Jemandem eine Lüge erzählen", "Jemandem eine schwere Last aufbürden", "Jemanden erschrecken", "Jemandem einen Gefallen tun"], 0),
     T_("ver", "Bedeutung", 1.1, 40, "Welches Wort bedeutet am ehesten <b>„kontrovers“</b>?", ["umstritten", "eindeutig", "vertraulich", "kompliziert"], 0, { text: true, cols: 4 }),
     T_("ver", "Redewendung", 1.2, 50, "Was bedeutet <b>„die Flinte ins Korn werfen“</b>?", ["Vorzeitig aufgeben", "Wütend werden", "Etwas verschwenden", "Einen Fehler verschweigen"], 0)],
    [T_("ver", "Beziehungen", 1.6, 60, "Welches Paar passt <b>nicht</b> zu den anderen?", ["Blatt – Ast", "Samen – Baum", "Raupe – Schmetterling", "Ei – Küken"], 0),
     () => verLetters(1.5, 75, ["Z", "X", "U", "Q"], "L"),
     T_("ver", "Analogie", 1.5, 50, "Chronologisch verhält sich zu Zeit wie alphabetisch zu …", ["Buchstaben", "Zahlen", "Sprache", "Lexikon"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 1.7, 40, "Welches Wort bedeutet am ehesten <b>„prätentiös“</b>?", ["anmaßend", "zurückhaltend", "vorausschauend", "anspruchslos"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", 1.8, 50, "Arzt verhält sich zu Diagnose wie Richter zu …", ["Urteil", "Gesetz", "Gericht", "Anwalt"], 0, { text: true, cols: 4 })],
    [T_("ver", "Bedeutung", 2.0, 40, "Welche Beschreibung trifft <b>„lakonisch“</b> am besten?", ["knapp und treffend", "traurig und schwer", "laut und auffällig", "langsam und träge"], 0, { text: true, cols: 2 }),
     T_("ver", "Bedeutung", 1.8, 40, "Welches Wort bedeutet am ehesten <b>„obsolet“</b>?", ["überholt", "verboten", "heimlich", "notwendig"], 0, { text: true, cols: 4 }),
     T_("ver", "Analogie", 1.9, 50, "Prolog verhält sich zu Epilog wie Präfix zu …", ["Suffix", "Infix", "Präposition", "Postskript"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 1.7, 40, "Welches Wort bedeutet am ehesten <b>„ambivalent“</b>?", ["zwiespältig", "eindeutig", "feindselig", "gleichgültig"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 2.0, 40, "Welches Wort bedeutet am ehesten <b>„eloquent“</b>?", ["redegewandt", "elegant", "eigensinnig", "großspurig"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 2.2, 40, "Welche Beschreibung trifft <b>„ephemer“</b> am besten?", ["vergänglich", "feierlich", "duftend", "unbedeutend"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 2.1, 40, "Welches Wort bedeutet am ehesten <b>„sukzessive“</b>?", ["nach und nach", "sofort", "erfolgreich", "gleichzeitig"], 0, { text: true, cols: 4 }),
     T_("ver", "Bedeutung", 2.3, 40, "Welche Beschreibung trifft <b>„apodiktisch“</b> am besten?", ["keinen Widerspruch duldend", "zweifelnd", "nebensächlich", "unbestimmt"], 0, { text: true, cols: 4 })]
  ],
  att: [
    [() => attStroop(8, -1.0, 25), () => attFlank(12, -1.0, 16),
     () => attSearch(7, 5, "b", ["d", "p"], -1.0, 35)],
    [() => attSearch(8, 6, "b", ["d", "p", "q"], -0.2, 35), () => attFlank(16, -0.2, 19),
     () => attStroop(10, -0.2, 26),
     () => attDiff(4, -0.1, 40)],
    [() => attDiff(5, 0.5, 40), () => attStroop(12, 0.5, 26),
     () => attFlank(16, 0.4, 17)],
    [() => attDiff(5, 0.6, 35), () => attSearch(9, 7, "d", ["b", "p", "q"], 0.7, 38), () => attStroop(12, 0.7, 22), () => attFlank(14, 0.7, 16)],
    [() => attSearch(10, 7, "q", ["p", "b", "d", "g"], 1.0, 40), () => attStroop(14, 1.0, 22),
     () => attFlank(18, 1.1, 15),
     () => attDiff(6, 1.1, 42)],
    [() => attDiff(6, 1.6, 45), () => attSearch(11, 8, "m", ["n", "r", "w", "u"], 1.5, 45),
     () => attStroop(16, 1.6, 21),
     () => attFlank(20, 1.6, 14)],
    [() => attStroop(16, 2.0, 20), () => attSearch(12, 9, "q", ["p", "b", "d", "g"], 2.1, 45), () => attFlank(18, 1.9, 14), () => attDiff(7, 2.2, 45)]
  ]
};
/* One run = 30 tasks. Per category the run takes PER_RUN[cat] tasks spread over the difficulty range,
   always preferring tasks this player has not seen yet (remembered in this browser), so a second run
   brings different tasks. The order mixes categories and roughly rises in difficulty. */
const PER_RUN = { mem: 4, spa: 4, log: 4, num: 4, mth: 3, mat: 4, ver: 4, att: 3 };
const SEEN_KEY = "kognia-seen-v1";
const POOL = Object.entries(BANK).flatMap(([cat, slots]) => slots.flatMap((vs, si) => vs.map((make, vi) => ({ id: `${cat}-${si}-${vi}`, cat, make, b: make().b }))));
function loadSeen() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {}; } catch (e) { return {}; } }
function markSeen(id) { try { const m = loadSeen(); m[id] = Date.now(); localStorage.setItem(SEEN_KEY, JSON.stringify(m)); } catch (e) {} }
/* Adaptive: buildTest only plans the order of categories. Each task is chosen when it is shown, as the
   unused task of that category whose difficulty lies closest to slightly above the player's current
   ability estimate. Strong players quickly reach the hard tasks, everyone works near their limit,
   and the estimate gets more precise. Unseen tasks are preferred, each task at most once per run. */
const TIME_FACTOR = 0.85; // time limits a bit tighter than the base values (not for speed tasks)
let runUsed = new Set();
function buildTest() {
  const left = { ...PER_RUN }, plan = [], n = Object.values(PER_RUN).reduce((a, v) => a + v, 0);
  for (let i = 0; i < n; i++) {
    const open = Object.keys(left).filter(c => left[c] > 0);
    const ok = open.filter(c => !plan.length || c !== plan[plan.length - 1].cat);
    const pool = ok.length ? ok : open, max = Math.max(...pool.map(c => left[c]));
    const top = pool.filter(c => left[c] >= max - 1), c = top[rnd(top.length)];
    left[c]--; plan.push({ cat: c, pending: true });
  }
  runUsed = new Set();
  return plan;
}
function pickAdaptive(cat) {
  const seen = loadSeen(), slot = id => id;
  const theta = S.resp.length ? eap(S.resp).theta : -0.2, target = theta + 0.35;
  const all = POOL.filter(x => x.cat === cat && !runUsed.has(slot(x.id)));
  const byDist = arr => arr.slice().sort((a, b) => Math.abs(a.b - target) - Math.abs(b.b - target));
  const fresh = byDist(all.filter(x => !seen[x.id]));
  const src = fresh.length && Math.abs(fresh[0].b - target) < 0.9 ? fresh : byDist(all);
  const best = src.slice(0, 3), x = best[rnd(best.length)];
  runUsed.add(slot(x.id));
  const it = x.make(); it.id = x.id;
  if (it.limit && cat !== "att") it.limit = Math.round(it.limit * TIME_FACTOR);
  return it;
}
function buildTestStatic() {
  const seen = loadSeen(), picked = [];
  for (const cat in PER_RUN) {
    const q = PER_RUN[cat];
    const all = POOL.filter(x => x.cat === cat);
    const fresh = all.filter(x => !seen[x.id]);
    // not enough unseen tasks: top up with the ones seen longest ago
    const src = fresh.length >= q ? fresh : [...fresh, ...all.filter(x => seen[x.id]).sort((x, y) => seen[x.id] - seen[y.id])];
    const sorted = src.slice().sort((x, y) => x.b - y.b);
    for (let k = 0; k < q; k++) { const lo = Math.floor(k * sorted.length / q), hi = Math.max(lo + 1, Math.floor((k + 1) * sorted.length / q)); picked.push(sorted[lo + rnd(hi - lo)]); }
  }
  const order = picked.map(x => ({ x, key: x.b + (Math.random() - .5) * 1.4 })).sort((u, v) => u.key - v.key).map(o => o.x);
  for (let i = 1; i < order.length; i++) if (order[i].cat === order[i - 1].cat) {
    const j = order.findIndex((o, k) => k > i && o.cat !== order[i - 1].cat);
    if (j > 0) [order[i], order[j]] = [order[j], order[i]];
  }
  return order.map(x => { const it = x.make(); it.id = x.id; return it; });
}
function freshCount() { const seen = loadSeen(); return POOL.filter(x => !seen[x.id]).length; }

/* ---------- test engine ---------- */
const S = { items: [], i: 0, resp: [], t0: 0, run: 0 };
let cur = null;
const stage = $("#stage"), okBtn = $("#okBtn"), skipBtn = $("#skipBtn");

let curView = "start", prevView = "start";
function show(id) { if (id !== curView) { if (!/^(imprint|privacy|terms|withdrawal)$/.test(curView)) prevView = curView; curView = id; } ["start", "test", "result", "terms", "withdrawal"].forEach(x => $("#" + x).hidden = x !== id); const ft = $("#kgFoot"); if (ft) ft.hidden = id !== "start"; ctx.running(id === "test"); window.scrollTo(0, 0); }

/* ---------- run limit: at most MAX_RUNS runs per player ----------
   Counted when a run starts; quitting via „Abbrechen“ gives the run back (closing the page does not). Kept in this browser and,
   for signed-in players, in their own score document, so another browser does not reset it. */
const MAX_RUNS = 2, RUNS_KEY = "kognia-runs-v1", LAST_KEY = "kognia-last-v1";
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let runsUsed = Number(lsGet(RUNS_KEY)) || 0;
let storeP = null;
let ownerMode = false; // the app's owner can test without the run limit

/* ---------- access: free / paid / creator ----------
   free:    1 run, short result (IQ, band, world percentile)
   paid:    2 runs, full result
   creator: unlimited runs, full result (creator code, e.g. for colleagues)
   PAY_DEMO: the checkout is simulated. Before launch it is replaced by a real payment provider
   (Stripe, PayPal), whose server confirms the payment and then grants "paid". */
const ACCESS_KEY = "kognia-access-v1", PRICE = "4,99\u00a0€", PAY_DEMO = true;
const RANK = { "": 0, paid: 1, creator: 2 };
const codeHash = c => { let h = 0x811c9dc5; for (const ch of c.trim().toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const CREATOR_CODES = {}; // Codes stehen nur noch in der Datenbank (Tabelle creators), nicht mehr im öffentlichen Quelltext
/* Universalcodes, solange config.js → zugang.aktiv aus ist (dann gibt es keine Datenbank-Prüfung).
   Im Quelltext steht nur der SHA-256-Wert von "pruefstand-creator:<code in Kleinbuchstaben>", nicht der Code selbst. */
const UNIVERSAL_CODES = { "5c04e918e51262a564d98d26c459c7b3593b079019c01cbb5512e55217f8accc": "Bennet10" };
async function universalCode(v) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pruefstand-creator:" + v.trim().toLowerCase()));
    return UNIVERSAL_CODES[[...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("")] || null;
  } catch (e) { return null; }
}
let access = RANK[lsGet(ACCESS_KEY)] ? lsGet(ACCESS_KEY) : "";
let rerender = null; // re-renders the current result after an unlock
/* Community: a streamer's code (db doc creators/<code>) unlocks the full result and a 2nd run for
   their viewers. The viewer picks a name; their score doc then carries ref (the code), nick and best,
   which the streamer's dashboard lists. */
const REF_KEY = "kognia-ref-v1", BEST_KEY = "kognia-best-v1";
const CODE_RE = /^[a-z0-9_-]{3,24}$/;
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let myRef = null; try { myRef = JSON.parse(lsGet(REF_KEY) || "null"); } catch (e) {}
let bestIQ = Number(lsGet(BEST_KEY)) || 0;
async function lookupCreator(code) {
  const st = await getStore(); if (!st) return {};
  try { const d = await st.db.doc("creators/" + code).get(); return d.exists ? { c: d.data() } : {}; } catch (e) { return { err: "offline" }; }
}
/* Mit Zugang (config.js → zugang.aktiv) entscheidet die Datenbank über Durchgänge und Vollversion (ctx.zugang);
   der Rahmen prüft vor jedem Start (Start-Knöpfe) und zeigt Kauf- und Code-Dialoge. Ohne Zugang gilt die alte Logik auf dem Gerät. */
const Z = () => !!(ctx.zugang && ctx.zugang.aktiv);
const hasFull = () => Z() ? ctx.zugang.voll() : ownerMode || access !== "";
const runLimit = () => Z() ? ctx.zugang.erlaubt() : ownerMode || access === "creator" ? Infinity : access === "paid" ? 2 : 1;
function grant(a, extra) {
  if (RANK[a] <= RANK[access]) return;
  access = a; lsSet(ACCESS_KEY, a); writeMine({ access: a, ...(extra || {}) });
  renderStartGate(); if (rerender && !$("#result").hidden) rerender();
}
function creatorHTML() {
  if (Z() || access === "creator") return "";
  if (myRef) return `<div class="creator"><label>Community von ${esc(myRef.name)}</label><p class="who">Du stehst in der Rangliste als <b>${esc(myRef.nick)}</b>${bestIQ ? ` mit deinem besten Ergebnis, IQ ${bestIQ}` : ""}.</p></div>`;
  return `<form class="creator" data-creator>
    <label for="cc-${++creatorN}">Creatorcode</label>
    <div class="row"><input id="cc-${creatorN}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Code eingeben"><button class="btn ghost" type="submit">Einlösen</button></div>
    <div class="msg" aria-live="polite"></div></form>`;
}
let creatorN = 0;
function wireAccess(root) {
  root.querySelectorAll("[data-creator]").forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    const inp = f.querySelector("input"), v = inp.value, msg = f.querySelector(".msg"), btn = f.querySelector("button");
    const say = (t, ok) => { msg.className = "msg " + (ok ? "ok" : "err"); msg.textContent = t; };
    if (!v.trim()) return say("Bitte gib einen Code ein.");
    const name = CREATOR_CODES[codeHash(v)] || await universalCode(v);
    if (name) { say(`Code ${name} eingelöst: Du hast jetzt vollen Zugriff.`, true); setTimeout(() => grant("creator", { creator: name }), 700); return; }
    const code = v.trim().toLowerCase();
    if (!CODE_RE.test(code)) return say("Dieser Code ist leider nicht gültig.");
    btn.disabled = true; msg.className = "msg"; msg.textContent = "Code wird geprüft …";
    const r = await lookupCreator(code); btn.disabled = false;
    if (r.err) return say("Codes lassen sich gerade nicht prüfen. Bitte versuche es gleich noch einmal.");
    if (!r.c) return say("Dieser Code ist leider nicht gültig.");
    const cname = String(r.c.name || code).slice(0, 40);
    msg.className = "msg ok"; msg.textContent = "";
    f.onsubmit = null; inp.disabled = true; btn.hidden = true;
    const s2 = el("div", { class: "step2" }, `<label for="nick-${creatorN}">Code von ${esc(cname)} erkannt. Unter welchem Namen möchtest du in der Rangliste erscheinen?</label>
      <div class="row"><input id="nick-${creatorN}" maxlength="24" autocomplete="nickname" placeholder="Dein Name oder Spitzname"><button class="btn" type="button">Beitreten</button></div>
      <p class="who">Dein Name und dein bestes Ergebnis sind für ${esc(cname)} und die Community sichtbar.</p><div class="msg" aria-live="polite"></div>`);
    f.append(s2);
    const ni = s2.querySelector("input"), nb = s2.querySelector("button"), nm = s2.querySelector(".msg"); ni.focus();
    const join = () => {
      const nick = ni.value.replace(/\s+/g, " ").trim();
      if (nick.length < 2) { nm.className = "msg err"; nm.textContent = "Bitte gib mindestens 2 Zeichen ein."; return; }
      myRef = { code, name: cname, nick }; lsSet(REF_KEY, JSON.stringify(myRef));
      const patch = { ref: code, nick, joined: Date.now(), ...(bestIQ ? { best: bestIQ } : {}) };
      nm.className = "msg ok"; nm.textContent = `Willkommen in der Community von ${cname}! Du hast jetzt die volle Auswertung und einen zweiten Durchgang.`;
      setTimeout(() => {
        if (RANK.paid > RANK[access]) grant("paid", patch);
        else { writeMine(patch); renderStartGate(); if (rerender && !$("#result").hidden) rerender(); }
      }, 900);
    };
    nb.onclick = join; ni.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); join(); } };
  });
  root.querySelectorAll("[data-buy]").forEach(b => b.onclick = openCheckout);
}
function openCheckout() {
  if (Z()) return ctx.zugang.kaufen();
  const m = $("#payModal"), box = $("#payBox");
  const close = () => { m.hidden = true; document.removeEventListener("keydown", esc); };
  const esc = e => { if (e.key === "Escape") close(); };
  box.innerHTML = `<div class="eyebrow">Kognia Vollzugang</div><h2 id="payTitle">Ausführliche Auswertung und zweiter Durchgang</h2>
    <ul class="incl" style="list-style:none;padding:0;margin:14px 0 0;display:grid;gap:6px;font-size:14.5px">
      <li>✓ Denktyp, Kennwerte und Stärkenprofil</li><li>✓ Vergleich mit Weltbevölkerung und anderen Spielern</li><li>✓ Persönliche Empfehlungen</li><li>✓ Zweiter Durchgang mit 30 neuen Aufgaben</li></ul>
    <div class="price" style="margin-top:16px">${PRICE}<small>Einmalzahlung inkl. MwSt., kein Abo</small></div>
    ${PAY_DEMO ? `<p class="demo">Demo-Modus: Es wird kein Geld abgebucht. Die echte Zahlung wird vor dem Start angebunden.</p>` : ""}
    <label class="paycheck"><input type="checkbox" id="payWaive"> <span>Ich verlange ausdrücklich, dass der Vollzugang sofort freigeschaltet wird. Mir ist bekannt, dass ich dadurch mein Widerrufsrecht verliere.</span></label>
    <div class="pay"><button class="btn" type="button" id="payGo" disabled>Zahlungspflichtig bestellen · ${PRICE}</button><button class="btn ghost" type="button" id="payNo">Abbrechen</button></div>
    <p class="legal-links">Es gelten unsere <button class="linkbtn" type="button" data-legal="terms">AGB</button>. Hinweise zum Widerruf findest du in der <button class="linkbtn" type="button" data-legal="withdrawal">Widerrufsbelehrung</button>, zum Datenschutz in der <button class="linkbtn" type="button" data-legal="privacy">Datenschutzerklärung</button>.</p>`;
  $("#payWaive").onchange = e => { $("#payGo").disabled = !e.target.checked; };
  m.hidden = false; document.addEventListener("keydown", esc);
  m.onclick = e => { if (e.target === m) close(); };
  $("#payNo").onclick = close;
  $("#payGo").onclick = () => {
    const b = $("#payGo"); b.disabled = true; b.textContent = "Zahlung wird verarbeitet …";
    setTimeout(() => {
      box.innerHTML = `<div class="done"><b>Danke, freigeschaltet!</b><p>Deine ausführliche Auswertung und dein zweiter Durchgang stehen bereit.</p><div class="pay"><button class="btn" type="button" id="payOk">Weiter</button></div></div>`;
      $("#payOk").onclick = close; $("#payOk").focus();
      grant("paid", { paidTs: Date.now(), waiver: { ts: Date.now(), text: "sofortige Freischaltung, Verlust Widerrufsrecht" } });
    }, 1200);
  };
  $("#payWaive").focus();
}
function getStore() { return Promise.resolve(null);

  if (storeP) return storeP;
  storeP = (async () => {
    if (!(window.claude && window.claude.use)) return null;
    const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
    try {
      const [db, user] = await Promise.race([Promise.all([window.claude.use("db"), window.claude.use("user")]), wait(10000, [null, null])]);
      if (!db) return null;
      const uid = user ? await user.id() : null;
      try { ownerMode = !!(user && await user.isOwner()); } catch (e) {}
      return { db, user, uid: uid && /^[A-Za-z0-9_\-.~:@+]{1,200}$/.test(uid) ? uid : null };
    } catch (e) { return null; }
  })();
  return storeP;
}
let writeQ = Promise.resolve(); const MINE_KEY = "kognia-mine-v1";
function writeMine(patch) {
  /* Lokal mitschreiben; die Übermittlung an den Betreiber übernimmt der Rahmen (ctx.saveResult) am Ende eines Durchgangs. */
  try { const old = JSON.parse(lsGet(MINE_KEY) || "{}") || {}; lsSet(MINE_KEY, JSON.stringify({ ...old, ...(typeof patch === "function" ? patch(old) : patch) })); } catch (e) {}
  return Promise.resolve(true);
  writeQ = writeQ.then(async () => {
    const st = await getStore(); if (!st || !st.uid) return false;
    try { const ref = st.db.doc("scores/" + st.uid); const cur = await ref.get(); const old = cur.exists ? cur.data() : {};
      await ref.set({ ...old, ...(typeof patch === "function" ? patch(old) : patch) }); return true; } catch (e) { return false; }
  });
  return writeQ;
}
function renderStartGate() {
  if (Z()) runsUsed = ctx.zugang.gemacht();
  const left = runLimit() - runsUsed, btn = $("#startBtn"), rn = $("#returnNote"), sc = $("#startCreator");
  let last = null; try { last = JSON.parse(lsGet(LAST_KEY) || "null"); } catch (e) {}
  const lastTxt = last ? ` Dein letztes Ergebnis: IQ ${last.iq}${last.band ? ` (${last.band})` : ""}.` : "";
  const needBuy = left <= 0 && !hasFull();
  btn.disabled = left <= 0 && !needBuy;
  btn.textContent = needBuy ? `Vollzugang freischalten · ${PRICE}` : left <= 0 ? "Alle Durchgänge abgeschlossen" : runsUsed >= 1 ? "Nächsten Durchgang starten" : "Test starten";
  btn.onclick = needBuy ? openCheckout : startTest;
  const ack = ackOK(), cons = $("#consent");
  cons.hidden = ack || needBuy || left <= 0;
  if (!ack && !needBuy && !($("#ckPrivacy").checked && $("#ckAge").checked)) btn.disabled = true;
  sc.innerHTML = needBuy ? creatorHTML() : ""; wireAccess(sc);
  const unbegrenzt = Z() ? ctx.zugang.unbegrenzt() : access === "creator";
  rn.hidden = runsUsed < 1 && !ownerMode && !unbegrenzt;
  if (ownerMode) rn.textContent = `Testmodus für dich als Besitzer: keine Begrenzung und volle Auswertung. Spieler haben 1 Gratis-Durchgang, mit Vollzugang 2. Bisher gestartet: ${runsUsed}.`;
  else if (unbegrenzt) rn.textContent = `Creatorcode aktiv: Du hast vollen Zugriff und unbegrenzt viele Durchgänge.${lastTxt}`;
  else if (needBuy) rn.textContent = `Dein Gratis-Durchgang ist abgeschlossen.${lastTxt} Mit dem Vollzugang bekommst du die ausführliche Auswertung und einen zweiten Durchgang mit neuen Aufgaben.`;
  else if (left <= 0) rn.textContent = `Du hast beide Durchgänge abgeschlossen.${lastTxt} Mehr Durchgänge sind nicht möglich.`;
  else if (runsUsed >= 1) rn.textContent = `Willkommen zurück! Dein Vollzugang ist aktiv, du hast noch einen Durchgang mit Aufgaben, die du noch nicht gesehen hast.${lastTxt}`;
}
if (ctx.zugang) ctx.zugang.on(() => { renderStartGate(); if (typeof rerender === "function" && !$("#result").hidden) rerender(); });
getStore().then(async st => {
  if (!st || !st.uid) return;
  try { const d = await st.db.doc("scores/" + st.uid).get(); const r = Number(d.exists && d.data().runs) || 0;
    if (r > runsUsed) { runsUsed = r; lsSet(RUNS_KEY, String(r)); }
    const a = d.exists && d.data().access; if (RANK[a] > RANK[access]) { access = a; lsSet(ACCESS_KEY, a); }
    const b = Number(d.exists && d.data().best) || 0; if (b > bestIQ) { bestIQ = b; lsSet(BEST_KEY, String(b)); } } catch (e) {}
  renderStartGate();
});

const ACK_KEY = "kognia-ack-v1", PRIVACY_VERSION = "2026-12-ki";
function ackOK() { return true; try { return (JSON.parse(lsGet(ACK_KEY) || "null") || {}).v === PRIVACY_VERSION; } catch (e) { return false; } }
function startTest() {
  if (!ackOK()) {
    if (!($("#ckPrivacy").checked && $("#ckAge").checked)) { renderStartGate(); return; }
    const a = { v: PRIVACY_VERSION, ts: Date.now() }; lsSet(ACK_KEY, JSON.stringify(a)); writeMine({ privacyAck: a, age16: true });
  }
  if (!Z() && runsUsed >= runLimit()) { show("start"); renderStartGate(); return; }
  runsUsed = Z() ? Math.max(ctx.zugang.gemacht(), 1) : runsUsed + 1; lsSet(RUNS_KEY, String(runsUsed)); writeMine({ runs: runsUsed });
  S.run++; S.items = buildTest(); S.i = 0; S.resp = []; S.t0 = Date.now();
  $("#qTotal").textContent = S.items.length;
  const t = $("#ticks"); t.innerHTML = "";
  S.items.forEach(it => { const i = el("i"); i.style.setProperty("--cc", CATS[it.cat].color); t.append(i); });
  show("test"); nextItem();
}
/* Abbrechen: ohne Wertung zurück zur Startseite, der Durchgang wird zurückgegeben */
function quitTest() {
  if (cur) { cur.done = true; clearInterval(cur.iv); cur = null; }
  S.run++;
  if (!Z()) { runsUsed = Math.max(0, runsUsed - 1); lsSet(RUNS_KEY, String(runsUsed)); writeMine({ runs: runsUsed }); }
  show("start"); renderStartGate();
}
$("#quitBtn").onclick = e => ctx.abbrechen(e.currentTarget, quitTest);

function setTimerUI(frac, txt, mode) {
  const tm = $("#timer");
  tm.classList.toggle("study", mode === "study");
  tm.classList.toggle("low", mode === "run" && frac < .2);
  $("#tbar").style.transform = `scaleX(${Math.max(0, frac)})`;
  $("#ttime").textContent = txt;
}

function nextItem() {
  if (cur) clearInterval(cur.iv);
  if (S.i >= S.items.length) return finishTest();
  if (S.items[S.i].pending) S.items[S.i] = pickAdaptive(S.items[S.i].cat);
  const it = S.items[S.i];
  const C = CATS[it.cat];
  if (it.id) markSeen(it.id);
  $("#qNum").textContent = S.i + 1;
  const chip = $("#chip"); chip.textContent = `${C.name} · ${it.type}`; chip.style.setProperty("--cc", C.color);
  [...$("#ticks").children].forEach((t, k) => { t.className = k < S.i ? "done" : k === S.i ? "now" : ""; });
  $("#prompt").innerHTML = it.prompt;
  $("#prompt").hidden = !it.prompt;
  stage.innerHTML = ""; stage.classList.remove("fade"); void stage.offsetWidth; stage.classList.add("fade");
  okBtn.disabled = true; skipBtn.disabled = false;
  const me = { it, done: false, confirm: null, select: null, arrow: null, go: null, iv: null, start: performance.now(), studying: false };
  cur = me;
  const alive = () => cur === me && !me.done;
  const api = {
    alive,
    ready(v) { if (alive()) okBtn.disabled = !v; },
    onConfirm(fn) { me.confirm = fn; },
    keys(fn) { me.select = fn; },
    arrows(fn) { me.arrow = fn; },
    setPrompt(h) { $("#prompt").innerHTML = h; $("#prompt").hidden = !h; },
    finish(correct, extra = {}) {
      if (!alive()) return; me.done = true; clearInterval(me.iv);
      S.resp.push({ id: it.id, cat: it.cat, type: it.type, b: it.b, c: it.c, correct: !!correct, time: (performance.now() - me.start) / 1000, limit: me.limit || 0, ...extra });
      S.i++; const run = S.run; setTimeout(() => { if (run === S.run) nextItem(); }, 180);
    },
    timer(sec) {
      me.studying = false; skipBtn.disabled = false; me.limit = sec; me.start = performance.now();
      $("#phase").textContent = "Zeit";
      clearInterval(me.iv);
      const t0 = performance.now();
      const tick = () => { const left = sec - (performance.now() - t0) / 1000;
        setTimerUI(left / sec, Math.ceil(Math.max(0, left)) + " s", "run");
        if (left <= 0) { clearInterval(me.iv);
          // time is up: an answer that is entered but not yet confirmed still counts
          if (!okBtn.disabled && me.confirm) me.confirm(); else api.finish(false, { timeout: true }); } };
      tick(); me.iv = setInterval(tick, 100);
    },
    study(ms) {
      me.studying = true; skipBtn.disabled = true; $("#phase").textContent = "Einprägen";
      clearInterval(me.iv); const t0 = performance.now();
      const tick = () => { const left = ms - (performance.now() - t0); setTimerUI(left / ms, Math.ceil(Math.max(0, left) / 1000) + " s", "study"); if (left <= 0) clearInterval(me.iv); };
      tick(); me.iv = setInterval(tick, 100);
    },
    choices(host, opts, correctIdx, o = {}) {
      const grid = el("div", { class: "opts" + (o.fig ? " fig" : "") + (o.text ? " text" : "") + (o.cls ? " " + o.cls : "") });
      grid.style.setProperty("--cols", o.cols || Math.min(opts.length, o.text ? 2 : 4));
      let sel = -1;
      const btns = opts.map((html, i) => {
        const bt = el("button", { type: "button", class: "opt", "aria-pressed": "false" }, `<span class="key">${i + 1}</span><span class="body">${html}</span>`);
        bt.onclick = () => { sel = i; btns.forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); api.ready(true); };
        grid.append(bt); return bt;
      });
      host.append(grid);
      me.select = i => btns[i] && btns[i].click();
      me.confirm = () => api.finish(sel === correctIdx, { answer: sel });
    },
    input(host, o) {
      const id = "ans" + S.i;
      const row = el("div", { class: "answer" }, `<label for="${id}">${o.label}</label>`);
      const inp = el("input", { id, type: "text", autocomplete: "off", autocapitalize: "characters", inputmode: o.mode === "text" ? "text" : "numeric", placeholder: o.placeholder || "", maxlength: o.maxlength || 10 });
      row.append(inp); host.append(row);
      inp.addEventListener("input", () => api.ready(inp.value.trim() !== ""));
      inp.addEventListener("keydown", e => { if (e.key === "Enter" && inp.value.trim()) { e.preventDefault(); me.confirm(); } });
      me.confirm = () => api.finish(o.check(inp.value), { answer: inp.value });
      setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
  };
  me.api = api;
  const run = () => { me.go = null; me.start = performance.now(); if (it.limit) api.timer(it.limit); else setTimerUI(1, "", "study"); it.mount(stage, api); };
  if (it.gate) {
    $("#phase").textContent = "Bereit?"; setTimerUI(1, "", "study");
    const r = el("div", { class: "ready" }, `<svg viewBox="0 0 36 36" aria-hidden="true">${CAT_ICONS[it.cat]}</svg><h3>Bereit?</h3><p>${it.gate}</p>`);
    const b = el("button", { class: "btn", type: "button" }, "Aufgabe starten");
    r.append(b, el("span", { class: "hint" }, "Die Zeit läuft erst, wenn du startest."));
    stage.append(r);
    me.go = () => { if (!alive() || !me.go) return; r.remove(); run(); };
    b.onclick = me.go;
    setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) {} }, 60);
  } else run();
}
okBtn.onclick = () => { if (cur && cur.confirm && !okBtn.disabled) cur.confirm(); };
skipBtn.onclick = () => { if (cur && !cur.studying) cur.api.finish(false, { skipped: true }); };
document.addEventListener("keydown", e => {
  if (!ctx.isActive() || $("#test").hidden || !cur || e.target.tagName === "INPUT") return;
  if (cur.go && e.key === "Enter") { e.preventDefault(); cur.go(); return; }
  const AK = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 };
  if (cur.arrow && e.key in AK) { e.preventDefault(); cur.arrow(AK[e.key]); return; }
  if (/^[1-6]$/.test(e.key) && cur.select) { cur.select(+e.key - 1); e.preventDefault(); }
  else if (e.key === "Enter" && !okBtn.disabled && cur.confirm) { e.preventDefault(); cur.confirm(); }
});

/* ---------- scoring ---------- */
const A_DISC = 1.3;
function eap(resps, mu = 0, sd = 1.25) {
  const grid = [], lp = [];
  for (let t = -4.5; t <= 4.5001; t += .02) {
    let l = -((t - mu) ** 2) / (2 * sd * sd);
    for (const r of resps) { const p = r.c + (1 - r.c) / (1 + Math.exp(-A_DISC * (t - r.b))); l += Math.log(r.correct ? p : 1 - p); }
    grid.push(t); lp.push(l);
  }
  const mx = Math.max(...lp); let sw = 0, sm = 0, ss = 0;
  grid.forEach((t, k) => { const w = Math.exp(lp[k] - mx); sw += w; sm += w * t; ss += w * t * t; });
  const m = sm / sw; return { theta: m, se: Math.sqrt(Math.max(0, ss / sw - m * m)) };
}
function Phi(z) { const t = 1 / (1 + .2316419 * Math.abs(z)); const d = .3989423 * Math.exp(-z * z / 2);
  const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
const clampIQ = v => Math.max(55, Math.min(160, Math.round(v)));
function band(iq) {
  if (iq >= 130) return { name: "Hochbegabung", range: "130 und mehr", key: 5 };
  if (iq >= 115) return { name: "Überdurchschnittlich", range: "115 bis 129", key: 4 };
  if (iq >= 100) return { name: "Oberer Durchschnitt", range: "100 bis 114", key: 3 };
  if (iq >= 85) return { name: "Durchschnitt", range: "85 bis 99", key: 2 };
  if (iq >= 70) return { name: "Unterdurchschnittlich", range: "70 bis 84", key: 1 };
  return { name: "Deutlich unterdurchschnittlich", range: "unter 70", key: 0 };
}
const level = v => v >= 130 ? "Sehr hoch" : v >= 115 ? "Hoch" : v >= 100 ? "Gut" : v >= 85 ? "Solide" : "Mit Potenzial";

/* ---------- charts ---------- */
function curveSVG(iq) {
  const W = 640, H = 230, x0 = 20, x1 = 620, yb = 180, top = iq ? 46 : 18, lo = 40, hi = 160;
  const X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
  const Y = v => yb - Math.exp(-(((v - 100) / 15) ** 2) / 2) * (yb - top);
  const path = (a, b) => { let d = `M${X(a).toFixed(1)},${yb}`; for (let v = a; v <= b + .001; v += 1) d += ` L${X(v).toFixed(1)},${Y(v).toFixed(1)}`; return d + ` L${X(b).toFixed(1)},${yb} Z`; };
  const zones = [[40, 70, .07], [70, 85, .14], [85, 115, .24], [115, 130, .14], [130, 160, .07]];
  let s = zones.map(([a, b, o]) => `<path class="z" opacity="${o}" d="${path(a, b)}"/>`).join("");
  let cv = `M${X(lo)},${Y(lo).toFixed(1)}`; for (let v = lo; v <= hi; v++) cv += ` L${X(v).toFixed(1)},${Y(v).toFixed(1)}`;
  s += `<path class="cv" d="${cv}"/><line class="ax" x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}"/>`;
  [70, 85, 100, 115, 130].forEach(v => s += `<line class="ax" x1="${X(v)}" y1="${yb}" x2="${X(v)}" y2="${yb + 6}"/><text x="${X(v)}" y="${yb + 24}" text-anchor="middle">${v}</text>`);
  s += `<text class="zl" x="${X(100)}" y="${yb + 44}" text-anchor="middle">68 % aller Menschen liegen zwischen 85 und 115</text>`;
  if (iq) {
    const x = X(iq), y = Y(iq);
    const lx = Math.min(Math.max(x, 60), W - 60);
    s += `<line class="mk" x1="${x}" y1="${yb}" x2="${x}" y2="${(y - 4).toFixed(1)}"/><circle class="mkd" cx="${x}" cy="${y.toFixed(1)}" r="7"/>`;
    s += `<text class="mkt" x="${lx}" y="${Math.max(18, y - 16).toFixed(1)}" text-anchor="middle">Du · ${iq}</text>`;
  }
  return `<svg class="curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="Normalverteilung der IQ-Werte${iq ? ", dein Wert " + iq : ""}">${s}</svg>`;
}
function histSVG(iqs, mine) {
  const lo = 55, hi = 160, w = 5, bins = [];
  for (let v = lo; v < hi; v += w) bins.push(0);
  iqs.forEach(v => { const k = Math.min(bins.length - 1, Math.max(0, Math.floor((v - lo) / w))); bins[k]++; });
  const mx = Math.max(...bins, 1), W = 420, H = 110, bw = W / bins.length;
  const myBin = Math.min(bins.length - 1, Math.max(0, Math.floor((mine - lo) / w)));
  let s = bins.map((n, k) => { const h = n / mx * (H - 26); return `<rect class="hb${k === myBin ? " me" : ""}" x="${(k * bw + 1).toFixed(1)}" y="${(H - 20 - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${Math.max(h, n ? 2 : 0).toFixed(1)}" rx="2"/>`; }).join("");
  [70, 100, 130].forEach(v => s += `<text x="${((v - lo) / (hi - lo) * W).toFixed(1)}" y="${H - 4}" text-anchor="middle">${v}</text>`);
  return `<svg class="hist" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verteilung der Spielerergebnisse">${s}</svg>`;
}

/* ---------- results ---------- */
/* ---------- Auswertung als HTML: live nach dem Test und für gespeicherte Ergebnisse (Übersicht → Ergebnis antippen) ----------
   D: berechnete Werte aus finishTest (reine Daten, werden lokal mitgespeichert). full: ausführliche Auswertung zeigen.
   saved: Ansicht eines früheren Ergebnisses – ohne Kauf-, Code- und Neustart-Bereiche. */
const RES_SUMMARIES = {
    5: "Ein außergewöhnliches Ergebnis. Du hast auch die schwersten Aufgaben gelöst und erkennst komplexe Zusammenhänge schnell und sicher.",
    4: "Ein starkes Ergebnis deutlich über dem Durchschnitt. Du erfasst neue Probleme zügig und findest auch versteckte Regeln.",
    3: "Ein solides Ergebnis im oberen Durchschnitt. Du löst die meisten Aufgabentypen sicher und hast klare Stärken.",
    2: "Ein Ergebnis im Durchschnittsbereich, in dem die meisten Menschen liegen. Du hast in mehreren Bereichen deutliche Stärken gezeigt.",
    1: "Du hast den Test vollständig bearbeitet und in einigen Bereichen gezeigt, was in dir steckt. Tagesform, Ruhe und Übung mit solchen Aufgaben machen hier oft einen spürbaren Unterschied.",
    0: "Du hast dich durch alle Aufgaben gearbeitet. Solche Tests hängen stark von Tagesform, Ruhe und Vertrautheit mit dem Aufgabenformat ab, ein zweiter Durchgang lohnt sich."
  };
function resultHTML(D, full, saved) {
  const { iq, lo90, hi90, pctTxt, correct, total, pace, theta, hard, prof, IDX, diff, traits, fields, recs, rarity } = D;
  const B = D.band, summaries = RES_SUMMARIES;
  const top = D.top.map(k => prof.find(p => p.k === k));
  const T1 = CATS[D.top[0]], T2 = CATS[D.top[1]];
  const mm = Math.floor(D.totalSec / 60), ss = D.totalSec % 60;
  const calcHTML = full => `
    <section class="section">
      <h2>So wird dein IQ berechnet</h2>
      <p class="sub">Kurz erklärt in vier Schritten, mit deinen eigenen Zahlen.</p>
      <ol class="calc">
        <li><div><b>Jede Aufgabe hat eine Schwierigkeit</b><span>Leichte Aufgaben lösen fast alle, schwere nur wenige. Eine gelöste schwere Aufgabe sagt deshalb mehr über dich aus als eine leichte. Der Test passt sich dir an wie professionelle adaptive Tests: Nach richtigen Antworten wird es schwerer, nach falschen leichter. So arbeitest du immer nahe an deiner Grenze. Du hast ${correct} von ${total} Aufgaben gelöst, davon ${hard.ok} der ${hard.all} schweren.</span></div></li>
        <li><div><b>Dein Antwortmuster wird ausgewertet</b><span>Ein statistisches Testmodell (Item-Response-Theorie, wie sie auch in Bildungsstudien wie PISA verwendet wird) sucht den Fähigkeitswert, der dein Muster aus richtigen und falschen Antworten am besten erklärt. Dabei wird berücksichtigt, dass man bei Auswahlaufgaben auch richtig raten kann. Dein Fähigkeitswert: <b class="mono">${theta.toFixed(2).replace(".", ",")}</b>. Der Wert 0 entspricht dem Durchschnitt.</span></div></li>
        <li><div><b>Umrechnung auf die IQ-Skala</b><span>Die IQ-Skala ist so festgelegt, dass der Durchschnitt bei 100 liegt und eine Standardabweichung 15 Punkte beträgt. Dein Fähigkeitswert wird deshalb so umgerechnet:</span><code class="formula">IQ = 100 + 15 × ${theta < 0 ? "(−" + Math.abs(theta).toFixed(2).replace(".", ",") + ")" : theta.toFixed(2).replace(".", ",")} ≈ ${iq}</code></div></li>
        <li><div>${full ? `<b>Vergleich und Genauigkeit</b><span>Weil IQ-Werte in der Bevölkerung normalverteilt sind (die Glockenkurve oben), lässt sich ablesen, wie viele Menschen unter deinem Wert liegen: bei ${iq} sind es ${pctTxt} %. Jede Messung hat eine gewisse Unschärfe, deshalb nennen wir zusätzlich den Bereich von ${lo90} bis ${hi90}, in dem dein Wert mit 90 % Sicherheit liegt.</span>` : `<b>Genauigkeit</b><span>Jede Messung hat eine gewisse Unschärfe. Deshalb nennen wir zusätzlich den Bereich von ${lo90} bis ${hi90}, in dem dein Wert mit 90 % Sicherheit liegt.</span>`}</div></li>
      </ol>
    </section>`;
  const left = () => runLimit() - runsUsed;
  const unlockHTML = () => `
    <section class="unlock">
      <div>
        <div class="eyebrow">Deine ausführliche Auswertung ist bereit</div>
        <h2>Entdecke, was hinter deinem IQ steckt</h2>
        <ul class="incl">
          <li>Dein Denktyp und was dich auszeichnet</li>
          <li>Stärkenprofil über alle 8 Denkbereiche und 4 Kennwerte</li>
          <li>Dein Platz im Vergleich zur Weltbevölkerung und zu anderen Spielern</li>
          <li>Persönliche Empfehlungen und passende Berufsfelder</li>
          <li>Dein Testverlauf nach Schwierigkeit</li>
          <li>Zweiter Durchgang mit 30 neuen Aufgaben</li>
        </ul>
      </div>
      <div>
        <div class="price">${PRICE}<small>Einmalzahlung inkl. MwSt., kein Abo</small></div>
        <button class="btn" type="button" data-buy>Vollzugang freischalten</button>
        <div class="teaser panel" aria-hidden="true"><div class="blur"><div class="profile">${prof.slice(0, 4).map(p => {
          const w = Math.max(4, Math.min(100, (p.idx - 55) / 90 * 100));
          return `<div class="prow" style="--cc:${CATS[p.k].color};grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)"><div class="nm">${CATS[p.k].name}</div><div class="ptrack"><i style="width:${w.toFixed(1)}%"></i></div></div>`; }).join("")}</div></div>
          <div class="lockmsg"><span>Dein Stärkenprofil</span></div></div>
      </div>
    </section>
    ${creatorHTML()}`;
  const actionsHTML = () => `
    <div class="res-actions">${left() > 0
      ? `<button class="btn" type="button" id="againBtn">${left() === Infinity ? "Neuen Durchgang starten" : "Zweiten Durchgang starten"}</button><span class="hint">${left() === Infinity ? "Unbegrenzte Durchgänge, bevorzugt mit Aufgaben, die du noch nicht gesehen hast." : "Du hast noch einen Durchgang mit neuen Aufgaben."}</span>`
      : `<p class="return-note" style="margin:0">Das war dein zweiter und letzter Durchgang. Danke fürs Mitmachen!</p>`}</div>
    ${creatorHTML()}`;
  return !full ? `
    <section class="res-head">
      <div class="iq-big"><small>Dein IQ</small>${iq}</div>
      <div>
        <span class="pill">${B.name}</span>
        <p class="sum">${summaries[B.key]}</p>
        <p>Mit 90 % Sicherheit liegt dein Wert zwischen <b>${lo90}</b> und <b>${hi90}</b>. IQ-Bereich „${B.name}“: ${B.range}.</p>
      </div>
    </section>

${calcHTML(false)}

    ${saved ? savedUnlockHTML() : unlockHTML()}
    <p class="disclaimer">Kognia ist kein klinisch normierter Intelligenztest und eignet sich nicht für Diagnosen oder Gutachten. Die Aufgabenschwierigkeiten werden mit wachsender Spielerzahl weiter kalibriert.</p>
    <p class="tiny">Deine Antworten und Ergebnisse werden gespeichert und zur Weiterentwicklung von Kognia ausgewertet.</p>` : `
    <section class="res-head">
      <div class="iq-big"><small>Dein IQ</small>${iq}</div>
      <div>
        <span class="pill">${B.name}</span>
        <p class="sum">${summaries[B.key]} Deine größte Stärke: <b>${T1.name}</b>.</p>
        <p>Mit 90 % Sicherheit liegt dein Wert zwischen <b>${lo90}</b> und <b>${hi90}</b>. IQ-Bereich „${B.name}“: ${B.range}.</p>
      </div>
    </section>

    <section class="section">
      <h2>Wo du auf der IQ-Skala stehst</h2>
      <p class="sub">IQ-Werte sind normalverteilt mit Mittelwert 100 und Standardabweichung 15.</p>
      <div class="panel">${curveSVG(iq)}</div>
      <div class="compare">
        <div class="panel">
          <div class="eyebrow">Im Vergleich zur Weltbevölkerung</div>
          <div class="big-pct">${pctTxt} <span>%</span></div>
          <p>Du schneidest besser ab als ${pctTxt} % der Menschen. ${rarity}</p>
        </div>
        <div class="panel" id="players">
          <div class="eyebrow">Im Vergleich zu anderen Spielern</div>
          <div class="big-pct" id="plPct">…</div>
          <p id="plTxt">Ergebnisse anderer Spieler werden geladen.</p>
          <div id="plHist"></div>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Dein Denktyp</h2>
      <div class="two">
        <div class="type-card" style="--cc:${T1.color}">
          <svg class="badge" viewBox="0 0 36 36" aria-hidden="true">${CAT_ICONS[top[0].k]}</svg>
          <div><div class="eyebrow">Du bist ein</div><h3>${T1.type}</h3><p class="tsub">mit ${T2.adj}</p><p>${T1.strong}</p></div>
        </div>
        <div class="panel">
          <div class="eyebrow" style="margin-bottom:12px">Was dich auszeichnet</div>
          <ul class="traits">${traits.map(([t, d]) => `<li><div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ul>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Deine Kennwerte</h2>
      <p class="sub">Vier zusammengefasste Bereiche, jeweils auf der IQ-Skala (Durchschnitt 100).</p>
      <div class="idx-grid">${IDX.map(x => `<div class="idx"><span>${x.name}</span><b>${x.v}</b><div class="lvl">${level(x.v)}</div><span>${x.sub}</span></div>`).join("")}</div>
    </section>

    <section class="section">
      <h2>Dein Stärkenprofil</h2>
      <p class="sub">Leistungsindex je Bereich. Die Linie markiert den Durchschnitt (100). Weil je Bereich nur 3 bis 5 Aufgaben gestellt werden, werden die Bereichswerte vorsichtig geschätzt und orientieren sich an deinem Gesamt-IQ. Auch mit allen Aufgaben eines Bereichs richtig liegt der Wert deshalb nur etwas über deinem Gesamt-IQ.</p>
      <div class="panel">
        <div class="profile">${prof.map(p => {
          const w = Math.max(4, Math.min(100, (p.idx - 55) / 90 * 100));
          return `<div class="prow" style="--cc:${CATS[p.k].color}"><div class="nm">${CATS[p.k].name}<small>${CATS[p.k].ability}</small></div><div class="ptrack"><i style="width:${w.toFixed(1)}%"></i><b></b></div><div class="val"><b>${p.idx}</b>${p.ok} von ${p.n} richtig</div></div>`; }).join("")}
        </div>
        <div class="prow legend"><span></span><div class="lg"><span>55</span><span>100</span><span>145</span></div><span></span></div>
      </div>
      <div class="cards">
        ${top.map(p => `<article class="card" style="--cc:${CATS[p.k].color}"><div class="eyebrow">Deine Stärke</div><h3>${CATS[p.k].ability}</h3><p>${CATS[p.k].strong}</p></article>`).join("")}
        <article class="card" style="--cc:var(--accent)"><div class="eyebrow">Hier sind deine Stärken gefragt</div><h3>Passende Felder</h3><p>Berufe und Interessen, in denen dein Profil besonders zur Geltung kommt:</p><div class="fields">${fields.map(f => `<span>${f}</span>`).join("")}</div></article>
      </div>
    </section>

    <section class="section">
      <h2>Deine Empfehlungen</h2>
      <p class="sub">Konkrete nächste Schritte, abgestimmt auf dein Ergebnis.</p>
      <div class="recs">${recs.map(r => `<div class="rec" style="--cc:${CATS[r.k].color}"><svg class="n" viewBox="0 0 36 36" aria-hidden="true">${CAT_ICONS[r.k]}</svg><div><h3>${r.title}</h3><p>${r.text}</p></div></div>`).join("")}</div>
    </section>

    <section class="section">
      <h2>Dein Testverlauf</h2>
      <div class="stats">
        <div class="stat"><b>${correct} / ${total}</b><span>Aufgaben gelöst</span></div>
        <div class="stat"><b>${mm}:${String(ss).padStart(2, "0")} min</b><span>Gesamtzeit</span></div>
        <div class="stat"><b>${pace < .45 ? "Zügig" : pace < .75 ? "Ausgewogen" : "Gründlich"}</b><span>Arbeitstempo (genutzte Zeit je Aufgabe: ${Math.round(pace * 100)} %)</span></div>
      </div>
      <div class="panel"><div class="eyebrow" style="margin-bottom:12px">Gelöst nach Schwierigkeit</div><div class="diff">${diff.map(d =>
        `<div class="drow"><span>${d.n}</span><div class="tr"><i style="width:${d.all ? (d.ok / d.all * 100).toFixed(0) : 0}%"></i></div><span class="v">${d.ok} / ${d.all}</span></div>`).join("")}</div></div>
    </section>

    ${calcHTML(true)}

    ${saved ? "" : actionsHTML()}
    <p class="disclaimer">Denktyp, Kennwerte und Empfehlungen leiten sich aus deinem Profil ab. Kognia ist kein klinisch normierter Intelligenztest und eignet sich nicht für Diagnosen oder Gutachten. Die Aufgabenschwierigkeiten werden mit wachsender Spielerzahl weiter kalibriert.</p>
    <p class="tiny">Deine Antworten und Ergebnisse werden gespeichert und zur Weiterentwicklung von Kognia ausgewertet.</p>`;
}
function savedUnlockHTML() {
  return `<section class="unlock saved-unlock"><div>
      <div class="eyebrow">Ausführliche Auswertung</div>
      <h2>Mehr zu diesem Durchgang</h2>
      <p>Denktyp, Stärkenprofil, Kennwerte, Vergleich mit anderen und Empfehlungen zu diesem Ergebnis siehst du, sobald du den Vollzugang freigeschaltet oder einen Creatorcode eingelöst hast. Danach erscheinen sie auch hier.</p>
      <button class="btn" type="button" data-open="iq">Zum IQ-Test</button>
    </div></section>`;
}

function finishTest() {
  cur = null;
  const R = S.resp;
  const { theta, se } = eap(R);
  const iq = clampIQ(100 + 15 * theta);
  const lo90 = clampIQ(100 + 15 * (theta - 1.645 * se)), hi90 = clampIQ(100 + 15 * (theta + 1.645 * se));
  const pct = Phi((iq - 100) / 15) * 100;
  const pctTxt = Math.max(1, Math.min(99.9, pct)).toLocaleString("de-DE", { maximumFractionDigits: pct > 99 ? 1 : 0 });
  const B = band(iq);
  const correct = R.filter(r => r.correct).length;
  const totalSec = Math.round((Date.now() - S.t0) / 1000);
  const timed = R.filter(r => r.limit && !r.timeout && !r.skipped && r.cat !== "att");
  const pace = timed.length ? timed.reduce((a, r) => a + r.time / r.limit, 0) / timed.length : 1;
  const skipped = R.filter(r => r.skipped || r.timeout).length;

  const prof = Object.keys(CATS).map(k => {
    const rs = R.filter(r => r.cat === k);
    const e = eap(rs, theta, .8);
    return { k, idx: clampIQ(100 + 15 * e.theta), n: rs.length, ok: rs.filter(r => r.correct).length };
  }).sort((a, b) => b.idx - a.idx || b.ok - a.ok);
  const top = prof.slice(0, 2), lowest = prof.slice(-2).reverse();
  const spread = prof[0].idx - prof[prof.length - 1].idx;

  const IDX = [
    { name: "Fluides Denken", sub: "Neue Probleme lösen: Logik, Zahlen, Mathe, Muster, Raum", cats: ["log", "num", "mth", "mat", "spa"] },
    { name: "Sprachliches Denken", sub: "Begriffe und Bedeutungen", cats: ["ver"] },
    { name: "Arbeitsgedächtnis", sub: "Informationen halten und nutzen", cats: ["mem"] },
    { name: "Verarbeitungstempo", sub: "Schnell und genau unter Zeitdruck", cats: ["att"] }
  ].map(x => ({ ...x, v: clampIQ(100 + 15 * eap(R.filter(r => x.cats.includes(r.cat)), theta, .8).theta) }));

  const diff = [["Leicht", r => r.b < -0.5], ["Mittel", r => r.b >= -0.5 && r.b < 0.8], ["Schwer", r => r.b >= 0.8]].map(([n, f]) => {
    const rs = R.filter(f); return { n, ok: rs.filter(r => r.correct).length, all: rs.length }; });
  const hard = diff[2];

  const rarity = iq >= 100
    ? `Etwa <b>1 von ${fmt(Math.max(2, Math.round(1 / Math.max(1e-6, 1 - Phi((iq - 100) / 15)))))}</b> Menschen erreicht ${iq} oder mehr.`
    : iq >= 85 ? "Der Durchschnittsbereich von 85 bis 115 umfasst rund zwei Drittel aller Menschen."
    : "Ein einzelner Durchgang ist eine Momentaufnahme. Bei Wiederholungen schwanken Werte oft um mehrere Punkte.";

  const T1 = CATS[top[0].k], T2 = CATS[top[1].k];
  const traits = [
    [T1.ability, T1.trait], [T2.ability, T2.trait],
    pace < .45 ? ["Schnelle Auffassung", `Du hast im Schnitt nur ${Math.round(pace * 100)} % der verfügbaren Zeit gebraucht und erfasst Aufgaben rasch.`]
      : pace < .75 ? ["Gutes Zeitgefühl", "Du hast Tempo und Genauigkeit gut ausbalanciert und deine Zeit klug eingeteilt."]
      : ["Gründlichkeit", "Du nimmst dir Zeit, prüfst sorgfältig und entscheidest erst, wenn du dir sicher bist."],
    hard.ok > 0 ? ["Biss bei schweren Aufgaben", `Du hast ${hard.ok} von ${hard.all} besonders schweren Aufgaben gelöst. Daran scheitern viele.`]
      : skipped === 0 ? ["Ausdauer", "Du hast keine Aufgabe übersprungen und bis zur letzten konzentriert mitgemacht."]
      : ["Durchhaltevermögen", `Du hast alle ${R.length} Aufgaben bis zum Ende bearbeitet.`],
    spread <= 14 ? ["Vielseitigkeit", "Deine Fähigkeiten sind gleichmäßig entwickelt. Du bist in vielen Situationen gut aufgestellt."]
      : ["Klares Profil", `Du hast ausgeprägte Schwerpunkte, besonders in ${T1.name} und ${T2.name}.`]
  ];
  const fields = [...new Set([...T1.fields.slice(0, 3), ...T2.fields.slice(0, 3)])];
  const recs = [
    ...lowest.map(p => ({ k: p.k, title: `${CATS[p.k].ability} ausbauen`, text: CATS[p.k].grow })),
    pace < .45 && hard.ok < hard.all / 2
      ? { k: top[0].k, title: "Bei schweren Aufgaben mehr Zeit nehmen", text: "Du arbeitest schnell. Bei kniffligen Aufgaben lohnt es sich, die Lösung noch einmal gegen alle Regeln zu prüfen, bevor du bestätigst. Die Zeit dafür hast du." }
      : pace >= .75
      ? { k: top[0].k, title: "Tempo trainieren", text: "Du arbeitest gründlich. Übe mit Zeitlimit, etwa mit kurzen Denksportrunden, damit sich Sicherheit und Schnelligkeit verbinden." }
      : { k: top[0].k, title: `Deine Stärke nutzen: ${T1.ability}`, text: `Setze deine Stärke bewusst ein, etwa bei ${T1.fields[0]}-Themen, Projekten oder Hobbys, in denen ${T1.ability.toLowerCase()} gefragt ist. Wer Stärken nutzt, lernt am schnellsten.` },
    { k: "log", title: "In 4 bis 6 Wochen erneut testen", text: "Dein nächster Durchgang enthält andere Aufgaben aus dem Kognia-Pool. So siehst du, wie sich Training und Tagesform auf dein Profil auswirken." }
  ];

  const D = { iq, lo90, hi90, pct: Math.round(pct * 10) / 10, pctTxt, band: { name: B.name, key: B.key, range: B.range }, correct, total: R.length, totalSec, pace, skipped, theta,
    hard: { ok: hard.ok, all: hard.all }, prof: prof.map(p => ({ k: p.k, idx: p.idx, n: p.n, ok: p.ok })), IDX: IDX.map(x => ({ name: x.name, sub: x.sub, v: x.v })),
    diff, traits, fields, recs, rarity, top: top.map(p => p.k) };
  rerender = () => {
  const full = hasFull();
  $("#result").innerHTML = resultHTML(D, full, false);
  if ($("#againBtn")) $("#againBtn").onclick = startTest;
  wireAccess($("#result"));
  if (full) compareWithPlayers(iq, correct);
  };
  if (iq > bestIQ) { bestIQ = iq; lsSet(BEST_KEY, String(iq)); writeMine({ bestTs: Date.now() }); }
  rerender();
  lsSet(LAST_KEY, JSON.stringify({ iq, band: B.name, ts: Date.now() }));
  const cats = Object.fromEntries(prof.map(p => [p.k, p.idx]));
  const ans = R.map(r => [r.id || r.type || "", r.correct ? 1 : 0, Math.round(r.time || 0)]);
  ctx.saveResult({ score: iq, display: String(iq), unit: "IQ", headline: `IQ ${iq} · ${B.name}`, lokal: { auswertung: D },
    parts: [["Gelöst", `${correct}/${R.length}`], ["90 %-Bereich", `${lo90}–${hi90}`], ["Durchgang", String(runsUsed)]],
    details: { iq, lo90, hi90, band: B.name, pct: Math.round(pct * 10) / 10, denktyp: `${T1.type} mit ${T2.adj}`, staerken: traits.map(t => t[0]),
      correct, total: R.length, totalSec, skipped, pace: Math.round(pace * 100), cats,
      bereiche: prof.map(p => ({ k: p.k, iq: p.idx, ok: p.ok, n: p.n })),
      kennwerte: IDX.map(x => ({ name: x.name, iq: x.v })), schwierigkeit: diff.map(d => ({ n: d.n, ok: d.ok, all: d.all })),
      ans: R.map(r => [r.id || r.type || "", r.correct ? 1 : 0, Math.round((r.time || 0) * 10) / 10, r.cat || "", r.type || "", r.skipped ? "skip" : r.timeout ? "zeit" : "", Math.round(r.limit || 0)]),
      run: runsUsed, access: Z() ? (ctx.zugang.unbegrenzt() ? "creator" : ctx.zugang.voll() ? "paid" : "free") : ownerMode ? "owner" : access || "free", creator: access === "creator" ? "universal" : (myRef ? myRef.code : null) } });
  writeMine(old => ({ iq, best: bestIQ, correct, ts: Date.now(), runs: runsUsed, cats, ans,
    history: [...(Array.isArray(old.history) ? old.history : []), { iq, correct, ts: Date.now() }].slice(-20) })).then(ok => {
    if (ok || $("#saveNote")) return;
    const n = el("div", { class: "info-card", id: "saveNote", style: "border:1px solid var(--warn)" },
      `<svg class="ii" viewBox="0 0 24 24" aria-hidden="true" style="stroke:var(--warn)"><circle cx="12" cy="12" r="10.5"/><path d="M12 7v6.5M12 16.8v.1"/></svg><p><b style="color:var(--ink)">Dein Ergebnis wurde nicht gespeichert.</b> Damit es gespeichert wird und in Übersichten und Ranglisten erscheint, musst du bei Claude angemeldet sein und Zugriff zum Mitmachen haben, nicht nur zum Ansehen. Deine Auswertung hier ist trotzdem vollständig.</p>`);
    const head = $("#result .res-head"); if (head) head.after(n);
  });
  show("result");
}

async function compareWithPlayers(iq, correct, root = ROOT) {
  const pctEl = $("#plPct", root), txt = $("#plTxt", root), hist = $("#plHist", root);
  const fail = msg => { pctEl.textContent = "–"; txt.textContent = msg; };
  const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
  if (!ctx.remote || !ctx.remote.enabled) return fail("Der Spielervergleich ist noch nicht eingerichtet.");
  try {
    const list = await Promise.race([ctx.remote.iqDistribution(), wait(10000, null)]);
    if (!list) return fail("Die Ergebnisse anderer Spieler sind gerade nicht erreichbar.");
    const iqs = list.map(Number).filter(v => Number.isFinite(v) && v >= 40 && v <= 170);
    if (iqs.length < 5) {
      pctEl.innerHTML = `${iqs.length} <span>Spieler</span>`;
      txt.textContent = "Bisher haben erst wenige Spieler den Test abgeschlossen. Ab 5 Ergebnissen siehst du hier deinen Rang.";
      return;
    }
    const below = iqs.filter(v => v < iq).length, avg = Math.round(iqs.reduce((a, b) => a + b, 0) / iqs.length);
    const p = Math.round(below / iqs.length * 100);
    pctEl.innerHTML = `${p} <span>%</span>`;
    txt.textContent = `Du liegst vor ${p} % von ${fmt(iqs.length)} Spielern. Der Durchschnitt aller Spieler liegt bei ${avg}.`;
    hist.innerHTML = histSVG(iqs, iq);
  } catch (e) { fail("Die Ergebnisse anderer Spieler sind gerade nicht erreichbar."); }
}

/* ---------- creator dashboard ---------- */
let dashUnsub = null, dashTimer = null;
const DASH_KEY = "kognia-dash-v1";
function fmtDate(ts) { try { return new Date(ts).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }); } catch (e) { return ""; } }
function openDash() {
  const m = $("#dash");
  m.innerHTML = `<div class="dash-head"><div><div class="eyebrow">Für Creator und Streamer</div><h1>Community-Dashboard</h1></div>
      <button class="btn ghost" type="button" id="dashBack">Zurück zum Test</button></div>
    <p class="sub" style="color:var(--muted);margin-top:8px;max-width:40em">Gib deinen Creatorcode ein. Du siehst live, wer aus deiner Community mitmacht, sortiert nach dem besten Ergebnis. So kannst du zum Beispiel unter den besten Spielern einen Preis vergeben.</p>
    <form class="dash-form" id="dashForm"><input id="dashCode" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Dein Creatorcode" aria-label="Creatorcode"><button class="btn" type="submit">Rangliste anzeigen</button></form>
    <div class="dash-msg" id="dashMsg" aria-live="polite"></div>
    <div id="dashBody"></div>
    <div id="dashAdmin"></div>`;
  $("#dashBack").onclick = () => { stopDash(); show("start"); renderStartGate(); };
  $("#dashForm").onsubmit = e => { e.preventDefault(); loadDash($("#dashCode").value); };
  show("dash");
  const last = lsGet(DASH_KEY); if (last) { $("#dashCode").value = last; loadDash(last); }
  getStore().then(() => { if (ownerMode) renderAdmin(); });
}
function stopDash() { if (dashUnsub) { dashUnsub(); dashUnsub = null; } clearTimeout(dashTimer); }
async function loadDash(raw) {
  stopDash();
  const code = String(raw || "").trim().toLowerCase(), msg = $("#dashMsg"), body = $("#dashBody");
  const say = (t, err) => { msg.className = "dash-msg" + (err ? " err" : ""); msg.textContent = t; };
  body.innerHTML = "";
  if (!CODE_RE.test(code)) return say("Bitte gib einen gültigen Creatorcode ein.", true);
  say("Wird geladen …");
  const st = await getStore(); if (!st) return say("Das Dashboard ist in dieser Ansicht nicht verfügbar. Bitte melde dich an.", true);
  const team = CREATOR_CODES[codeHash(code)];
  const r = team ? { c: { name: "Team " + team } } : await lookupCreator(code);
  if (r.err) return say("Das Dashboard ist gerade nicht erreichbar.", true);
  if (!r.c) return say("Zu diesem Code gibt es keine Community. Creatorcodes legt der Betreiber von Kognia an.", true);
  lsSet(DASH_KEY, code);
  const cname = String(r.c.name || code);
  dashTimer = setTimeout(() => say("Die Rangliste ist gerade nicht erreichbar. Sie erscheint, sobald die Verbindung steht.", true), 10000);
  dashUnsub = st.db.collection("scores").where(team ? "access" : "ref", "==", team ? "creator" : code).limit(1000).onSnapshot(async snap => {
    if (!snap.metadata || !snap.metadata.fromCache) clearTimeout(dashTimer);
    let names = {}; try { if (team && st.user && st.user.profiles) names = await st.user.profiles(snap.docs.map(d => d.id)) || {}; } catch (e) {}
    const rows = snap.docs.map(d => ({ ...(d.data() || {}), nick: (d.data() || {}).nick || (names[d.id] && names[d.id].name) || "Teammitglied" })).filter(x => Number.isFinite(Number(x.best)) && Number(x.best) > 0)
      .sort((a, b) => b.best - a.best || (a.bestTs || a.ts || 0) - (b.bestTs || b.ts || 0));
    say(`Live-Rangliste für ${cname}. Neue Ergebnisse erscheinen automatisch.`);
    const avg = rows.length ? Math.round(rows.reduce((a, x) => a + Number(x.best), 0) / rows.length) : 0;
    body.innerHTML = `<div class="stats">
        <div class="stat"><b>${rows.length}</b><span>Spieler in deiner Community</span></div>
        <div class="stat"><b>${rows.length ? Number(rows[0].best) : "–"}</b><span>Höchster IQ${rows.length ? `: ${esc(rows[0].nick || "Anonym")}` : ""}</span></div>
        <div class="stat"><b>${rows.length ? avg : "–"}</b><span>Durchschnitt deiner Community</span></div></div>
      <div class="panel lb-wrap">${rows.length ? `<table class="lb"><thead><tr><th>Rang</th><th>Name</th><th class="num">Bester IQ</th><th class="num hide-s">Durchgänge</th><th class="num hide-s">Zuletzt</th></tr></thead><tbody>${rows.map((x, i) =>
          `<tr class="${i < 3 ? "p" + (i + 1) : ""}"><td><span class="rk">${i + 1}</span></td><td class="nick">${esc(x.nick || "Anonym")}</td><td class="num iq">${Number(x.best)}</td><td class="num hide-s">${Number(x.runs) || 1}</td><td class="num hide-s">${esc(fmtDate(x.ts || x.joined))}</td></tr>`).join("")}</tbody></table>`
        : `<p>Noch niemand aus deiner Community hat den Code eingelöst. Teile deinen Code <b>${esc(code)}</b> mit deinen Zuschauern: Sie geben ihn am Ende ihrer Auswertung ein.</p>`}</div>
      <p class="hint" style="margin-top:10px">Gewertet wird das beste Ergebnis aus allen Durchgängen eines Spielers. Bei Gleichstand liegt vorn, wer sein Ergebnis früher erreicht hat.</p>`;
  }, () => { clearTimeout(dashTimer); say("Die Rangliste ist gerade nicht erreichbar.", true); });
}
async function renderAdmin() {
  const box = $("#dashAdmin"); if (!box) return;
  const st = await getStore(); if (!st) return;
  box.innerHTML = `<section class="admin section"><h2>Creatorcodes verwalten</h2><p class="sub">Nur für dich als Besitzer sichtbar. Jeder Code gibt den Zuschauern die volle Auswertung und einen zweiten Durchgang und füllt die Rangliste des Creators.</p>
    <form class="panel" id="adminForm"><div class="row"><input id="adCode" maxlength="24" placeholder="Code, z. B. lena10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Code"><input id="adName" maxlength="40" placeholder="Name des Creators" aria-label="Name des Creators"><button class="btn" type="submit">Code anlegen</button></div><div class="dash-msg" id="adMsg"></div></form>
    <div class="panel codes" id="adList">Codes werden geladen …</div></section>
    <section class="admin section"><h2>Alle Ergebnisse</h2><p class="sub">Nur für dich sichtbar: alle Teilnehmer mit Zugang, bestem und letztem IQ und ihrem stärksten Bereich.</p>
    <div class="panel lb-wrap allres" id="adAll">Ergebnisse werden geladen …</div></section>`;
  renderAll(st);
  const list = async () => {
    try {
      const [cs, ss] = await Promise.all([st.db.collection("creators").limit(500).get(), st.db.collection("scores").limit(1000).get()]);
      const cnt = {}; ss.docs.forEach(d => { const r = (d.data() || {}).ref; if (r) cnt[r] = (cnt[r] || 0) + 1; });
      $("#adList").innerHTML = cs.docs.length ? `<table class="lb"><thead><tr><th>Code</th><th>Creator</th><th class="num">Spieler</th><th></th></tr></thead><tbody>${cs.docs.map(d =>
        `<tr><td class="mono">${esc(d.id)}</td><td>${esc((d.data() || {}).name)}</td><td class="num">${cnt[d.id] || 0}</td><td class="num"><button class="linkbtn" type="button" data-open="${esc(d.id)}">Rangliste</button> · <button class="linkbtn" type="button" data-del="${esc(d.id)}">Löschen</button></td></tr>`).join("")}</tbody></table>`
        : "Noch keine Creatorcodes angelegt.";
      $("#adList").querySelectorAll("[data-open]").forEach(b => b.onclick = () => { $("#dashCode").value = b.dataset.open; loadDash(b.dataset.open); window.scrollTo(0, 0); });
      $("#adList").querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
        if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Wirklich löschen?"; return; }
        try { await st.db.doc("creators/" + b.dataset.del).delete(); } catch (e) {} list();
      });
    } catch (e) { $("#adList").textContent = "Die Codes sind gerade nicht erreichbar."; }
  };
  $("#adminForm").onsubmit = async e => {
    e.preventDefault();
    const code = $("#adCode").value.trim().toLowerCase(), name = $("#adName").value.replace(/\s+/g, " ").trim(), m = $("#adMsg");
    const say = (t, err) => { m.className = "dash-msg" + (err ? " err" : ""); m.textContent = t; };
    if (!CODE_RE.test(code)) return say("Der Code braucht 3 bis 24 Zeichen: Buchstaben, Ziffern, - oder _.", true);
    if (CREATOR_CODES[codeHash(code)]) return say("Dieser Code ist für dein Team reserviert.", true);
    if (name.length < 2) return say("Bitte gib den Namen des Creators ein.", true);
    try {
      const ref = st.db.doc("creators/" + code); const cur = await ref.get();
      if (cur.exists) return say("Diesen Code gibt es schon.", true);
      await ref.set({ name, ts: Date.now() }); say(`Code ${code} für ${name} angelegt.`);
      $("#adCode").value = ""; $("#adName").value = ""; list();
    } catch (err) { say("Speichern hat nicht geklappt. Bitte versuche es noch einmal.", true); }
  };
  list();
}
async function renderAll(st) {
  const box = $("#adAll"); if (!box) return;
  try {
    const snap = await st.db.collection("scores").limit(1000).get();
    const rows = snap.docs.map(d => ({ id: d.id, ...(d.data() || {}) })).filter(x => Number(x.best || x.iq) > 0)
      .sort((a, b) => (b.best || b.iq) - (a.best || a.iq));
    if (!rows.length) { box.textContent = "Noch keine Ergebnisse."; return; }
    let names = {}; try { if (st.user && st.user.profiles) names = await st.user.profiles(rows.map(r => r.id)) || {}; } catch (e) {}
    const accTxt = x => x.access === "creator" ? "Team" : x.ref ? `Community ${x.ref}` : x.access === "paid" ? "Vollzugang" : "Gratis";
    const topCat = x => { const c = x.cats && Object.entries(x.cats).sort((a, b) => b[1] - a[1])[0]; return c && CATS[c[0]] ? `${CATS[c[0]].name} (${Number(c[1])})` : "–"; };
    box.innerHTML = `<table class="lb"><thead><tr><th>Teilnehmer</th><th class="num">Bester IQ</th><th class="num hide-s">Letzter IQ</th><th class="num hide-s">Durchg.</th><th class="hide-s">Stärkster Bereich</th><th class="num hide-s">Zuletzt</th></tr></thead><tbody>${rows.map(x => {
      const nm = (names[x.id] && names[x.id].name) || x.nick || "Unbekannt";
      return `<tr><td class="nick">${esc(nm)}<small>${esc(accTxt(x))}${x.nick && names[x.id] && names[x.id].name ? ` · ${esc(x.nick)}` : ""}</small></td><td class="num iq">${Number(x.best || x.iq)}</td><td class="num hide-s">${Number(x.iq) || "–"}</td><td class="num hide-s">${Number(x.runs) || 1}</td><td class="hide-s">${esc(topCat(x))}</td><td class="num hide-s">${esc(fmtDate(x.ts))}</td></tr>`; }).join("")}</tbody></table>`;
  } catch (e) { box.textContent = "Die Ergebnisse sind gerade nicht erreichbar."; }
}

ROOT.addEventListener("click", e => {
  const l = e.target.closest("[data-legal]"), bk = e.target.closest("[data-back]");
  if (l && (Z() ? /^(privacy|imprint|terms|withdrawal)$/ : /^(privacy|imprint)$/).test(l.dataset.legal)) { e.preventDefault(); $("#payModal").hidden = true; ctx.openInfo(l.dataset.legal); }
  else if (l) { e.preventDefault(); $("#payModal").hidden = true; show(l.dataset.legal); }
  else if (bk) show(prevView);
});
ROOT.querySelectorAll(".consent input").forEach(c => c.onchange = renderStartGate);

/* ---------- start screen ---------- */
$("#heroCurve").innerHTML = curveSVG(null);
$("#catList").innerHTML = Object.entries(CATS).map(([k, c]) => `<div class="cat"><svg viewBox="0 0 36 36" aria-hidden="true">${CAT_ICONS[k]}</svg><div><h3>${c.name}</h3><p>${c.desc}</p></div></div>`).join("")
  + `<div class="cat result-tile"><svg viewBox="0 0 36 36" aria-hidden="true"><text x="18" y="24" text-anchor="middle" font-family="Sora,sans-serif" font-weight="700" font-size="14" fill="var(--accent-ink)">IQ</text></svg><div><h3>Deine Auswertung</h3><p>IQ, Rang, Denktyp, Kennwerte und Empfehlungen</p></div></div>`;
$("#poolSize").textContent = POOL.length;
renderStartGate();

/* ---------- frühere Ergebnisse (Übersicht → Ergebnis antippen) ----------
   Ausführlich nur mit Vollzugang, Creatorcode oder als Besitzer – sonst dieselbe Kurzauswertung wie direkt nach dem Test. */
return {
  renderSaved(box, entry) {
    const D = entry && entry.lokal && entry.lokal.auswertung;
    if (!D || !D.band || !Array.isArray(D.prof)) return false;
    const full = hasFull();
    box.innerHTML = `<div class="kg-c"><main class="kg-saved">${resultHTML(D, full, true)}</main></div>`;
    if (full) compareWithPlayers(D.iq, D.correct, box);
    return true;
  }
};
}
TestHub.define('iq', {
  mount(panel, ctx){
    panel.classList.add('kg');
    panel.innerHTML = MARKUP;
    this._ctx = ctx; this._panel = panel;
    this._api = kognia(panel, ctx);
  },
  // Frühere Ergebnisse: braucht den eingehängten Test (Zugang, Kategorien); der Rahmen hängt ihn vorher ein
  renderSaved(box, entry){
    if (!this._api) return false;
    box.classList.add('kg');
    return this._api.renderSaved(box, entry);
  },
  show(){ const t = this._panel && this._panel.querySelector('#test'); if (this._ctx) this._ctx.running(!!(t && !t.hidden)); }
});
})();
