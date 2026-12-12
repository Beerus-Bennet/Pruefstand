# Prüfstand – IQ-Test und Farbsehtest

Eine Website mit zwei Tests im Browser:

- **Kognia IQ-Test** – 30 adaptive Aufgaben aus einem Pool von 139 in 8 Denkbereichen, IQ-Schätzung per Item-Response-Theorie. 1 Gratis-Durchgang mit Kurzauswertung, Vollzugang (ausführliche Auswertung + 2. Durchgang, Zahlung noch Demo). Creatorcode `Bennet10` = voller Zugriff und unbegrenzte Durchgänge.
- **Farbsehtest** – 17 Punkttafeln, Rot-, Grün- und Blau-Gelb-Sehen.

Vor dem ersten Test geben Teilnehmer einen Namen an und bestätigen Datenschutz und Mindestalter. Nach jedem abgeschlossenen Test gehen Name, Ergebnis und Antworten an eine Supabase-Datenbank, die **nur der Betreiber** lesen kann – in der Admin-Ansicht unter `/admin/`.

Rein statisch (HTML, CSS, JavaScript), läuft auf GitHub Pages, installierbar als App und offline nutzbar.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Rahmen: Übersicht, Tab-Leiste, Einstellungen, Info & Rechtliches, Teilnahme-Abfrage, Übermittlung der Ergebnisse |
| `config.js` | **Anbieterangaben (Impressum) und Supabase-Zugang** – hier trägst du deine Daten ein |
| `tests/tests.js` | Verzeichnis aller Tests |
| `tests/iq/` | Kognia IQ-Test |
| `tests/farbsehen/` | Farbsehtest |
| `admin/` | Admin-Ansicht (Anmeldung, alle Teilnehmer, Ergebnisse, CSV-Export, Löschen) |
| `supabase/einrichtung.sql` | Tabelle und Zugriffsregeln für Supabase |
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

## Vor dem öffentlichen Start

- `config.js → anbieter` ausfüllen (Name, Anschrift, E-Mail) – daraus entstehen Impressum und Datenschutzerklärung.
- AGB und Widerrufsbelehrung im IQ-Test (`tests/iq/iq.js`, orange Platzhalter) ergänzen.
- Bezahlung ist noch ein Demo (`PAY_DEMO`): echte Zahlung (z. B. Stripe) braucht einen Server-Teil, z. B. eine Supabase Edge Function.
- Rechtstexte anwaltlich prüfen lassen.

## Neue Version veröffentlichen

Bei Änderungen die Versionsnummer in `index.html` (`APP_VERSION`) und `sw.js` erhöhen, damit installierte Apps das Update laden.
