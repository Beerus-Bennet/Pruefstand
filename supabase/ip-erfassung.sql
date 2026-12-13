-- ============================================================
-- Prüfstand – IP-Adresse und Land je Ergebnis erfassen
-- ------------------------------------------------------------
-- Einmal im Supabase-Dashboard unter „SQL Editor“ → „New query“ einfügen und „Run“ drücken.
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
--
-- Was passiert:
--   • Die Tabelle ergebnisse bekommt die Spalten ip und ip_land.
--   • Ein Trigger trägt beim Speichern die IP-Adresse ein, die Supabase beim Aufruf sieht,
--     und das Land, das der vorgeschaltete Proxy mitliefert (falls vorhanden).
--     Die Website selbst schickt keine IP mit und fragt keinen fremden Dienst – ein mitgeschickter
--     Wert würde ohnehin überschrieben, ist also nicht fälschbar.
--   • Den genauen Ort (Stadt, Region) ermittelt die Admin-Ansicht aus der offenen DB-IP-Lite-Datenbank.
--   • Datenschutz: IP-Adressen werden nach 90 Tagen automatisch gelöscht (pg_cron, täglich 3:15 Uhr UTC).
--     Andere Frist: unten die Zahl „90 days“ ändern und das Skript erneut ausführen.
-- ============================================================

alter table public.ergebnisse add column if not exists ip text;
alter table public.ergebnisse add column if not exists ip_land text;

create or replace function public.ergebnis_ip_setzen()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  h   json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  xff text := h ->> 'x-forwarded-for';
  roh text;
begin
  -- cf-connecting-ip setzt der Proxy selbst; bei x-forwarded-for zählt nur der letzte Eintrag
  -- (den hängt der Proxy an, alles davor könnte der Browser frei erfinden).
  roh := coalesce(
    nullif(trim(h ->> 'cf-connecting-ip'), ''),
    nullif(trim(h ->> 'x-real-ip'), ''),
    nullif(trim(regexp_replace(coalesce(xff, ''), '^.*,', '')), '')
  );
  begin
    new.ip := host(roh::inet);          -- nur gültige IPv4/IPv6-Adressen übernehmen
  exception when others then
    new.ip := null;
  end;
  new.ip_land := case when upper(h ->> 'cf-ipcountry') ~ '^[A-Z]{2}$' and upper(h ->> 'cf-ipcountry') not in ('XX', 'T1')
                      then upper(h ->> 'cf-ipcountry') end;
  return new;
end;
$$;

drop trigger if exists ergebnis_ip on public.ergebnisse;
create trigger ergebnis_ip before insert on public.ergebnisse
  for each row execute function public.ergebnis_ip_setzen();

-- Besucher dürfen die beiden Spalten nicht selbst befüllen (der Trigger überschreibt sie ohnehin)
revoke insert on public.ergebnisse from anon, authenticated;
grant insert (id, erstellt, teilnehmer_id, name, test, wert, einheit, kurzfazit, teile, details, version, client_zeit)
  on public.ergebnisse to anon, authenticated;

-- IP-Adressen nach 90 Tagen automatisch entfernen (Ergebnisse bleiben)
create extension if not exists pg_cron with schema pg_catalog;
select cron.unschedule(jobid) from cron.job where jobname = 'ip_nach_90_tagen_loeschen';
select cron.schedule('ip_nach_90_tagen_loeschen', '15 3 * * *',
  $$update public.ergebnisse set ip = null where ip is not null and erstellt < now() - interval '90 days'$$);
