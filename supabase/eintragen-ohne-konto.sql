-- ============================================================
-- Prüfstand – Ergebnisse wieder ohne Spielerkonto eintragen lassen
-- ------------------------------------------------------------
-- Wofür: Solange in config.js  zugang.aktiv: false  steht, sendet die Website Ergebnisse ohne Anmeldung.
-- zugang.sql erlaubt das Eintragen aber nur noch angemeldeten Spielern – dann lehnt die Datenbank
-- jedes Ergebnis ab und im Admin erscheint niemand mehr.
--
-- Einmal im Supabase-Dashboard unter „SQL Editor“ → „New query“ einfügen und „Run“ drücken.
-- Gefahrlos mehrfach ausführbar, egal ob zugang.sql schon gelaufen ist.
-- Wenn du später zugang.aktiv: true setzt: zugang.sql erneut ausführen – das hebt diese Freigabe wieder auf.
-- ============================================================

do $$
declare
  spalten text := 'id, erstellt, teilnehmer_id, name, test, wert, einheit, kurzfazit, teile, details, version, client_zeit';
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'ergebnisse' and column_name = 'durchgang_id') then
    spalten := spalten || ', durchgang_id';
  end if;
  execute 'revoke insert on public.ergebnisse from anon, authenticated';
  execute format('grant insert (%s) on public.ergebnisse to anon, authenticated', spalten);
end $$;

drop policy if exists "Eintragen fuer alle" on public.ergebnisse;
create policy "Eintragen fuer alle" on public.ergebnisse for insert to anon, authenticated with check (true);

-- Kontrolle: hier sollte „Eintragen fuer alle“ mit {anon,authenticated} stehen
select policyname, roles, cmd from pg_policies where schemaname = 'public' and tablename = 'ergebnisse' order by policyname;
