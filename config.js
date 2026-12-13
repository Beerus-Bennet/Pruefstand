/* ============================================================
   Prüfstand – Angaben des Anbieters
   ------------------------------------------------------------
   Bei gewerblicher Nutzung ist ein Impressum Pflicht (§ 5 DDG).
   Trage hier deine Angaben ein und lade nur diese Datei neu hoch –
   Impressum und Datenschutzerklärung in der App werden daraus erzeugt.
   Leere Felder ('') werden nicht angezeigt.
   ============================================================ */
window.PRUEFSTAND_CONFIG = {
  // Name der Website (App-Leiste, Begrüßung, Info). Titel im Browser-Tab und manifest.json bitte mit anpassen.
  seite: {
    name: 'Prüfstand',
    tld: ''              // optional, z. B. '.net' – wird hinter dem Namen heller dargestellt
  },
  anbieter: {
    name: '',            // vollständiger Name bzw. Firmenname, z. B. 'Max Mustermann' oder 'Muster GmbH'
    zusatz: '',          // optional, z. B. 'Einzelunternehmen'
    vertreten: '',       // nur bei Gesellschaften, z. B. 'Geschäftsführer: Max Mustermann'
    strasse: '',         // Straße und Hausnummer (kein Postfach)
    ort: '',             // PLZ und Ort
    land: 'Deutschland',
    email: '',           // Pflicht: schnelle elektronische Kontaktaufnahme
    telefon: '',         // empfohlen
    register: '',        // falls eingetragen, z. B. 'Amtsgericht Hamburg, HRB 12345'
    ustId: '',           // falls vorhanden: USt-IdNr. nach § 27a UStG
    wirtschaftsId: '',   // falls vorhanden: Wirtschafts-Identifikationsnummer
    verantwortlich: ''   // optional: Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV (Name, Anschrift)
  },
  // Wo die Website liegt – erscheint in der Datenschutzerklärung (Server-Logdateien)
  hosting: {
    name: 'GitHub Pages',
    anbieter: 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA',
    datenschutz: 'https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement'
  },
  // Speicher für die Ergebnisse aller Teilnehmer (Supabase). Lesen kann nur der Betreiber nach Anmeldung
  // in der Admin-Ansicht (admin/). Einrichtung: siehe README.md und supabase/einrichtung.sql.
  // Beide Werte sind öffentlich (sie stehen ohnehin im Browser) – die Zugriffsregeln in der Datenbank schützen die Daten.
  speicher: {
    supabaseUrl: 'https://caxmkabpirkgophpmopo.supabase.co',
    supabaseKey: 'sb_publishable_D-TqIsl41TQez-G772yMXg__-RNiL8g',   // Publishable key – öffentlich, NIE den Secret-Key eintragen
    region: 'EU (Frankfurt am Main)',
    anbieter: 'Supabase Inc., 970 Toa Payoh North #07-04, Singapur 318992'
  },
  // Spielerkonten, Limits, Vollversion und Creatorcodes (Einrichtung: README → „Veröffentlichung“).
  // Solange aktiv: false ist, gibt es keine Limits und keine Anmeldung, und Ergebnisse gehen wie bisher an den Speicher.
  zugang: {
    aktiv: false,          // true, sobald supabase/zugang.sql ausgeführt und die Anmeldung in Supabase eingerichtet ist
    anmeldung: 'geraet',   // 'geraet' = ohne Anmeldung, je Gerät (anonym) · 'email' = Anmeldung mit Code per E-Mail (braucht eigenen Mailversand, README)
    preis: '4,99 €',       // nur die Anzeige – abgebucht wird, was in der Edge Function checkout steht (PREIS_CENT)
    bezahlung: false,      // true, sobald die Edge Functions checkout und stripe-webhook mit Stripe verbunden sind
    zahlungsanbieter: 'Stripe Payments Europe, Ltd., 1 Grand Canal Street Lower, Dublin 2, Irland'
  },
  // Stand der Datenschutzerklärung
  datenschutzStand: 'Dezember 2026'
};
