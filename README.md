# Prüfstand – Tests im Browser

Eine Website mit sieben Tests im Browser:

- **Kognia IQ-Test** – 30 adaptive Aufgaben aus einem Pool von 242 in 8 Denkbereichen, IQ-Schätzung per Item-Response-Theorie. 1 Gratis-Durchgang mit Kurzauswertung, mit Vollversion ausführliche Auswertung + 2. Durchgang.
- **Farbsehtest** – 17 Punkttafeln (Rot-, Grün- und Blau-Gelb-Sehen).
- **Reaktionstest** – einfache Reaktion, Wahlreaktion mit Pfeilen in 8 Richtungen, Farbregeln mit verschieden großen Kreisen (Grün einmal, Rot nicht, Blau doppelt tippen, Gelb halten bis „Stopp“) und Ablenkung durch Nachbarpfeile; 20 Aktionen ergeben einen Reaktionswert von 0 bis 100 (Zeiten zusätzlich in Millisekunden). Nach jeder Aktion groß „Richtig“ oder „Falsch“, auf Android-Browsern mit Vibration (abschaltbar; iPhone/iPad erlauben Websites keine Vibration).
- **Gedächtnistest** – Zahlenspanne vorwärts und rückwärts, Blockspanne (4×4-Raster) und Wiedererkennen von 12 gelernten Wörtern (Wortpool 92).
- **Hörtest** – Hörschwelle je Ohr bei 0,5 bis 8 kHz, obere Hörgrenze und Tonhöhenunterscheidung (adaptiv, 12 Durchgänge), Töne live per Web Audio (Kopfhörer nötig).
- **Allgemeinwissen** und **Biologie** – je 20 Fragen aus einem Pool von 306 bzw. 305, sechs Themenbereiche, 25 Sekunden je Frage.

Vor dem ersten Test geben Teilnehmer einen Namen an und bestätigen Datenschutz und Mindestalter. Nach jedem abgeschlossenen Test gehen Name, Ergebnis und Antworten an eine Supabase-Datenbank, die **nur der Betreiber** lesen kann – in der Admin-Ansicht unter `/admin/`.

**Frühere Ergebnisse:** In der Übersicht unter „Deine Ergebnisse“ lässt sich jedes Ergebnis antippen und die vollständige Auswertung von damals erneut ansehen. Gespeichert wird sie nur auf dem Gerät (Momentaufnahme der Auswertung, beim IQ-Test die berechneten Werte). Beim IQ-Test gilt dieselbe Regel wie direkt nach dem Test: ausführlich nur mit Vollzugang oder Creatorcode.

**Abbrechen:** Jeder Test lässt sich oben rechts beenden (nach kurzer Rückfrage). Ein abgebrochener Test wird nicht gewertet und nicht gespeichert; im IQ-Test bekommt der Spieler seinen Durchgang zurück. Ausnahme: Mit `zugang.aktiv` zählt die Datenbank den Start weiterhin mit, der Hinweis sagt das dann auch.

Rein statisch (HTML, CSS, JavaScript), läuft auf GitHub Pages, installierbar als App und offline nutzbar.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Rahmen: Übersicht, Tab-Leiste, Einstellungen, Info & Rechtliches, Teilnahme-Abfrage, Übermittlung der Ergebnisse |
| `config.js` | **Anbieterangaben (Impressum) und Supabase-Zugang** – hier trägst du deine Daten ein |
| `tests/tests.js` | Verzeichnis aller Tests |
| `tests/iq/` | Kognia IQ-Test |
| `tests/farbsehen/` | Farbsehtest |
| `tests/gemeinsam/` | Gemeinsame Bausteine und Quiz-Ablauf für Reaktion, Gedächtnis, Hören, Wissen und Biologie |
| `tests/reaktion/`, `tests/gedaechtnis/`, `tests/hoeren/` | Reaktions-, Gedächtnis- und Hörtest |
| `tests/wissen/`, `tests/biologie/` | Fragen für Allgemeinwissen und Biologie (neue Fragen einfach in die Liste schreiben) |
| `admin/` | Admin-Ansicht (Anmeldung, alle Teilnehmer, Ergebnisse, CSV-Export, Löschen; `zugang-admin.js`: Creatorcodes, Spieler & Käufe, Limits) |
| `creator/` | Creator-Dashboard: Spieler mit dem eigenen Code, Rangliste je Test |
| `zugang/` | Anmeldung, Limit-Prüfung vor jedem Test, Vollversion, Creatorcodes |
| `supabase/zugang.sql`, `supabase/functions/` | Datenbankregeln für Zugang und die Stripe-Funktionen `checkout` und `stripe-webhook` |
| `supabase/einrichtung.sql` | Tabelle und Zugriffsregeln für Supabase |
| `supabase/ip-erfassung.sql` | IP-Adresse je Ergebnis erfassen (Trigger, Löschung nach 90 Tagen) |
| `tools/geo_bauen.py`, `.github/workflows/geo-daten.yml` | Standortdaten (DB-IP Lite) für die Admin-Ansicht aufbereiten |
| `start/` | Startbildschirm mit Lichtring |
| `sw.js` | Service Worker (Offline, Updates) |

## Einrichtung des Speichers (einmalig, ca. 10 Minuten)

1. Auf [supabase.com](https://supabase.com) kostenlos registrieren und ein **neues Projekt** anlegen. Region: **Central EU (Frankfurt)**. Das Datenbank-Passwort gut aufheben.
2. Im Projekt links **SQL Editor** → **New query**, den Inhalt von [`supabase/einrichtung.sql`](supabase/einrichtung.sql) einfügen und **Run** drücken.
3. **Authentication → Users → Add user → Create new user**: deine E-Mail und ein starkes Passwort, Haken bei **Auto Confirm User**. Das ist dein Admin-Login.
4. Zurück in den SQL Editor und diese Zeile mit deiner E-Mail ausführen:
   ```sql
   insert into public.admins (email) values ('deine@email.de') on conflict do nothing;
   ```
5. **Authentication → Sign In / Providers** (bzw. Settings): **Allow new users to sign up** ausschalten. So kann sich niemand sonst ein Konto anlegen.
6. **Project Settings → API Keys**: die **Project URL** und den **Publishable key** (`sb_publishable_…`, bei älteren Projekten der `anon`-Key) kopieren und in `config.js` unter `speicher` eintragen. **Niemals** den Secret- oder `service_role`-Key eintragen.
7. Änderung committen und pushen – fertig. Unter `https://<dein-name>.github.io/<repo>/admin/` meldest du dich mit E-Mail und Passwort aus Schritt 3 an.

Solange `config.js → speicher` leer ist, funktioniert die Website trotzdem; Ergebnisse bleiben dann nur auf dem Gerät des Teilnehmers.

### Wer kann was?

- Besucher: dürfen nur **neue** Ergebnisse eintragen – nicht lesen, ändern oder löschen.
- Du (angemeldet, E-Mail in `admins`): alle Ergebnisse lesen, exportieren, löschen.
- Für den Spielervergleich im IQ-Test liefert die Funktion `iq_verteilung()` nur anonyme IQ-Zahlen ohne Namen.

## IP-Adresse und Standort (optional, einmalig)

Die Admin-Ansicht kann zu jedem Ergebnis die IP-Adresse und den ungefähren Ort (Stadt, Region, Land) zeigen.

1. **SQL Editor → New query**: den Inhalt von [`supabase/ip-erfassung.sql`](supabase/ip-erfassung.sql) einfügen und **Run**. Ab jetzt trägt die Datenbank bei jedem neuen Ergebnis die IP-Adresse selbst ein (die Website schickt keine mit). Nach 90 Tagen wird sie automatisch gelöscht.
2. **Actions → „Geo-Daten aktualisieren“ → Run workflow**. Der Workflow lädt die offene Datenbank *DB-IP IP to City Lite* (CC BY 4.0), bereitet sie mit `tools/geo_bauen.py` auf und legt sie in den Branch `geo-daten`. Danach läuft er jeden Monat von selbst.

Den Ort schlägt die Admin-Ansicht im Browser nach: Sie lädt nur die kleine Teildatei aus `geo-daten`, in der die Adresse liegt. Die IP-Adresse geht an keinen fremden Dienst. Ältere Ergebnisse (vor Schritt 1) haben keine IP.

## Veröffentlichung: Limits, Vollversion und Creatorcodes

Ist `config.js → zugang.aktiv` eingeschaltet, gilt:

- **Jeder Test einmal gratis** mit Kurzauswertung. Gezählt wird in der Datenbank beim Start (Abbrechen zählt mit), nicht nur im Browser.
- **Vollversion** (4,99 €, ein Kauf für alle Tests): ausführliche Auswertung in allen Tests, auch rückwirkend, und im IQ-Test ein zweiter Durchgang. Bezahlt wird über Stripe Checkout.
- **Creatorcodes**: Spieler geben den Code vor dem ersten Test oder in den Einstellungen ein. Der Creator sieht unter `/creator/` alle Spieler mit seinem Code und eine Rangliste je Test (nur Name, Ergebnis, Datum). **Universalcodes** heben alle Limits auf und geben die Vollversion. Codes legst du im Admin unter **Creatorcodes** an – sie stehen nur in der Datenbank, nicht im öffentlichen Quelltext.
- Wie oft ein Test gratis bzw. mit Vollversion geht, stellst du im Admin unter **Limits** ein. Unter **Spieler & Käufe** kannst du Vollversionen verschenken und Durchgänge zurücksetzen.
- Anmeldung: `anmeldung: 'geraet'` (Standard) braucht keine E-Mail; Tests und Kauf gelten für Gerät und Browser. `anmeldung: 'email'` meldet Spieler mit einem Code per E-Mail an (gilt auf allen Geräten), braucht aber einen eigenen Mailversand (siehe unten).

### Einrichtung (einmalig)

1. **SQL Editor → New query**: [`supabase/zugang.sql`](supabase/zugang.sql) einfügen, **Run**. (Vorher müssen `einrichtung.sql` und `ip-erfassung.sql` gelaufen sein.)
2. **Authentication → Sign In / Providers**: **Allow anonymous sign-ins** einschalten (für `anmeldung: 'geraet'`). Empfohlen: unter **Attack Protection** ein Captcha (Cloudflare Turnstile) – ohne kann jemand per Skript beliebig viele Geräte-Konten anlegen.
3. Im Admin unter **Creatorcodes** deinen Universalcode und die Codes der Creator anlegen (bei Creatorn die E-Mail eintragen, mit der sie sich unter `/creator/` anmelden).
4. In `config.js → zugang` `aktiv: true` setzen, committen, pushen. Ab jetzt prüft die Website vor jedem Test das Limit, und nur noch Ergebnisse mit gültigem Durchgang werden gespeichert.

Creator melden sich unter `/creator/` mit einem Code per E-Mail an. Bis ein eigener Mailversand eingerichtet ist (Schritt E-Mail unten), schickt Supabase nur an Mitglieder deines Supabase-Teams – lege Creatorn so lange unter **Authentication → Users → Add user** ein Konto mit Passwort an (Haken „Auto Confirm“); die Seite hat „Mit Passwort anmelden“.

### Bezahlung mit Stripe

1. Konto auf [stripe.com](https://stripe.com) anlegen (zuerst im **Testmodus** arbeiten). Unter **Einstellungen → Zahlungsmethoden** gewünschte Methoden einschalten (Karte, PayPal, Apple Pay …), unter **Einstellungen → Rechnungen** dein Rechnungsprofil (Name, Anschrift, ggf. USt-Id; als Kleinunternehmer den Hinweis nach § 19 UStG).
2. **Entwickler → API-Schlüssel**: den **Geheimschlüssel** (`sk_test_…`, später `sk_live_…`) kopieren. Niemals in `config.js` oder ins Repository!
3. Supabase → **Edge Functions → Deploy a new function → Via Editor**: Name `checkout`, Inhalt von [`supabase/functions/checkout/index.ts`](supabase/functions/checkout/index.ts), **Deploy**. Danach genauso `stripe-webhook` mit [`supabase/functions/stripe-webhook/index.ts`](supabase/functions/stripe-webhook/index.ts) und bei dieser Function in den Details **Enforce JWT verification ausschalten** (Stripe hat kein Supabase-Login).
4. Supabase → **Edge Functions → Secrets**: `STRIPE_SECRET_KEY` = Geheimschlüssel, `SEITEN_URL` = `https://beerus-bennet.github.io/Pruefstand/`. Optional `PREIS_CENT` (Standard 499).
5. Stripe → **Entwickler → Webhooks → Endpunkt hinzufügen**: URL `https://<projekt>.supabase.co/functions/v1/stripe-webhook`, Ereignisse `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`. Das **Signaturgeheimnis** (`whsec_…`) als Secret `STRIPE_WEBHOOK_SECRET` in Supabase eintragen.
6. In `config.js → zugang` `bezahlung: true` setzen und pushen. Testkauf mit Karte `4242 4242 4242 4242`, beliebiges Datum in der Zukunft, beliebige Prüfziffer. Im Admin unter **Spieler & Käufe** erscheint der Kauf.
7. Für echtes Geld: Stripe-Konto aktivieren (Identität, Bankkonto), in Stripe in den Live-Modus wechseln, dort Webhook (Schritt 5) neu anlegen und beide Secrets durch die Live-Werte ersetzen.

### Später: Anmeldung per E-Mail-Code

1. Eigene Domain und einen Mailversand (z. B. Resend oder Brevo, beide mit Gratisstufe) einrichten und unter Supabase → **Authentication → Emails → SMTP Settings** eintragen.
2. Unter **Authentication → Emails → Templates** in „Magic Link“ und „Confirm signup“ den Code einbauen: `Dein Code: {{ .Token }}`.
3. **Allow new users to sign up** muss an sein (Admin-Rechte hängen ohnehin an der Tabelle `admins`).
4. In `config.js → zugang` `anmeldung: 'email'` setzen. Bisherige Geräte-Konten melden sich beim nächsten Test neu an.

## Vor dem öffentlichen Start

- `config.js → anbieter` ausfüllen (Name, Anschrift, E-Mail) – daraus entstehen Impressum und Datenschutzerklärung.
- AGB und Widerrufsbelehrung entstehen aus `config.js → anbieter` (Info & Rechtliches); bitte prüfen.
- Bezahlung mit Stripe einrichten (siehe oben) und mit einem Testkauf prüfen.
- Rechtstexte anwaltlich prüfen lassen.

## Neue Version veröffentlichen

Bei Änderungen die Versionsnummer in `index.html` (`APP_VERSION`) und `sw.js` erhöhen und in `sw.js` die `UPDATE_NOTES` (was ist neu) anpassen. Spieler sehen dann einen Update-Hinweis wie bei einem Spiel und laden das Update mit „Jetzt aktualisieren“ herunter. Ohne neue Versionsnummer kommt keine Änderung an, weil die Seite aus dem Speicher ihrer Version geladen wird.
