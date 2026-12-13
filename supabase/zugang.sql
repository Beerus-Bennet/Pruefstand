-- ============================================================
-- Prüfstand – Spielerkonten, Limits, Vollversion und Creatorcodes
-- ------------------------------------------------------------
-- Einmal im Supabase-Dashboard unter „SQL Editor“ → „New query“ einfügen und „Run“ drücken.
-- Vorher müssen einrichtung.sql (und optional ip-erfassung.sql) gelaufen sein.
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
--
-- Was es einrichtet:
--   • spieler      – ein Eintrag je angemeldetem Spieler (Name, E-Mail, Creatorcode, Vollversion ja/nein)
--   • creators     – Creatorcodes. „unbegrenzt“ = Universalcode: keine Limits und Vollversion gratis.
--   • test_limits  – wie oft jeder Test gratis bzw. mit Vollversion gemacht werden darf ('*' = alle übrigen Tests)
--   • durchgaenge  – jeder gestartete Test. Gezählt wird beim Start (Abbrechen zählt mit).
--   • kaeufe       – bezahlte Vollversionen (trägt die Edge Function stripe-webhook ein)
--   • Ergebnisse dürfen nur noch angemeldete Spieler eintragen, und nur zu einem eigenen, gestarteten
--     Durchgang (je Durchgang ein Ergebnis). So lässt sich das Limit nicht im Browser umgehen.
--   • creator_uebersicht(): das Creator-Dashboard. Ein Creator sieht nur Spieler mit seinem Code
--     (Name, Test, Ergebnis, Datum) – keine E-Mail, keine IP, keine Antworten.
-- Lesen und verwalten darf alles nur der Admin (Tabelle admins).
-- ============================================================

-- ---------- Tabellen ----------
create table if not exists public.creators (
  code       text primary key check (code ~ '^[a-z0-9_-]{3,24}$'),
  name       text not null check (char_length(name) between 1 and 60),
  email      text check (email is null or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  unbegrenzt boolean not null default false,
  aktiv      boolean not null default true,
  notiz      text check (notiz is null or char_length(notiz) <= 300),
  erstellt   timestamptz not null default now()
);

create table if not exists public.spieler (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  name           text check (name is null or char_length(name) <= 60),
  email          text,
  creator_code   text references public.creators(code) on update cascade on delete set null,
  voll           boolean not null default false,       -- Vollversion gekauft (oder vom Admin geschenkt)
  voll_seit      timestamptz,
  voll_quelle    text,                                  -- 'stripe' | 'admin'
  code_fehler    int not null default 0,                -- falsche Code-Eingaben (Schutz vor Durchprobieren)
  code_fehler_ts timestamptz,
  erstellt       timestamptz not null default now()
);
create index if not exists spieler_creator_idx on public.spieler (creator_code);

create table if not exists public.test_limits (
  test   text primary key check (test ~ '^([a-z0-9_-]{2,30}|\*)$'),
  gratis int not null default 1 check (gratis between 0 and 1000),
  voll   int not null default 1 check (voll between 0 and 1000)
);
-- Standard: jeder Test einmal; beim IQ-Test gibt die Vollversion einen zweiten Durchgang mit neuen Aufgaben.
insert into public.test_limits (test, gratis, voll) values ('*', 1, 1), ('iq', 1, 2) on conflict (test) do nothing;

create table if not exists public.durchgaenge (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  test         text not null check (test ~ '^[a-z0-9_-]{2,30}$'),
  gestartet    timestamptz not null default now(),
  creator_code text,
  ergebnis_id  uuid
);
create index if not exists durchgaenge_user_idx on public.durchgaenge (user_id, test);

create table if not exists public.kaeufe (
  id             text primary key,                      -- Stripe Checkout Session (cs_…)
  user_id        uuid references auth.users(id) on delete set null,
  email          text,
  betrag_cent    int,
  waehrung       text,
  payment_intent text,
  status         text not null default 'bezahlt',       -- 'bezahlt' | 'erstattet'
  erstellt       timestamptz not null default now(),
  daten          jsonb not null default '{}'::jsonb
);
create index if not exists kaeufe_user_idx on public.kaeufe (user_id);

-- Ergebnisse: wem gehören sie, zu welchem Durchgang, über welchen Creatorcode
alter table public.ergebnisse add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete set null;
alter table public.ergebnisse add column if not exists durchgang_id uuid;
alter table public.ergebnisse add column if not exists creator_code text;
create index if not exists ergebnisse_creator_idx on public.ergebnisse (creator_code, test);
create index if not exists ergebnisse_user_idx on public.ergebnisse (user_id);
create unique index if not exists ergebnisse_durchgang_uidx on public.ergebnisse (durchgang_id) where durchgang_id is not null;

-- ---------- Hilfsfunktionen ----------
-- Erlaubte Durchgänge für einen Test
create or replace function public.limit_fuer(p_test text, p_voll boolean)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case when p_voll then voll else gratis end from public.test_limits where test = p_test),
    (select case when p_voll then voll else gratis end from public.test_limits where test = '*'),
    1);
$$;

-- Spieler-Eintrag anlegen (falls nötig) und E-Mail aktuell halten
create or replace function public._spieler_sichern()
returns void language plpgsql security definer set search_path = public as $$
declare em text := nullif(auth.jwt() ->> 'email', '');
begin
  if auth.uid() is null then raise exception 'nicht angemeldet' using errcode = '28000'; end if;
  insert into public.spieler (user_id, email) values (auth.uid(), em)
  on conflict (user_id) do update set email = coalesce(excluded.email, public.spieler.email);
end $$;

-- Gilt für den Spieler ein Universalcode?
create or replace function public._unbegrenzt(p_code text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select unbegrenzt from public.creators where code = p_code and aktiv), false);
$$;

-- ---------- Für Spieler (angemeldet, auch anonym) ----------
create or replace function public.mein_status()
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.spieler; c public.creators; u boolean; v boolean; em text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  perform public._spieler_sichern();
  select * into s from public.spieler where user_id = auth.uid();
  select * into c from public.creators where code = s.creator_code and aktiv;
  u := coalesce(c.unbegrenzt, false);
  v := s.voll or u;
  return jsonb_build_object(
    'voll', v, 'gekauft', s.voll, 'unbegrenzt', u, 'name', s.name,
    'email', nullif(auth.jwt() ->> 'email', ''),
    'creator', case when c.code is null then null else jsonb_build_object('code', c.code, 'name', c.name) end,
    'gemacht', coalesce((select jsonb_object_agg(test, n) from (select test, count(*) n from public.durchgaenge where user_id = auth.uid() group by test) x), '{}'::jsonb),
    'limits', coalesce((select jsonb_object_agg(test, case when v then voll else gratis end) from public.test_limits), '{}'::jsonb),
    'istCreator', em <> '' and exists (select 1 from public.creators where lower(email) = em and aktiv),
    'istAdmin', public.ist_admin());
end $$;

create or replace function public.name_setzen(p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._spieler_sichern();
  update public.spieler set name = left(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'), 40) where user_id = auth.uid();
end $$;

-- Creatorcode einlösen. Nach 10 falschen Versuchen ist für eine Stunde Pause.
create or replace function public.code_einloesen(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.spieler; c public.creators; k text := lower(trim(coalesce(p_code, '')));
begin
  perform public._spieler_sichern();
  select * into s from public.spieler where user_id = auth.uid() for update;
  if s.code_fehler >= 10 and s.code_fehler_ts > now() - interval '1 hour' then
    return jsonb_build_object('ok', false, 'grund', 'gesperrt');
  end if;
  select * into c from public.creators where code = k and aktiv;
  if c.code is null then
    update public.spieler set code_fehler = case when code_fehler_ts > now() - interval '1 hour' then code_fehler + 1 else 1 end, code_fehler_ts = now() where user_id = auth.uid();
    return jsonb_build_object('ok', false, 'grund', 'ungueltig');
  end if;
  update public.spieler set creator_code = c.code, code_fehler = 0 where user_id = auth.uid();
  return jsonb_build_object('ok', true, 'code', c.code, 'name', c.name, 'unbegrenzt', c.unbegrenzt);
end $$;

-- Test starten: prüft das Limit und legt einen Durchgang an. Nur mit dessen id lässt sich ein Ergebnis speichern.
create or replace function public.durchgang_starten(p_test text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.spieler; u boolean; n int; erlaubt int; did uuid;
begin
  if p_test is null or p_test !~ '^[a-z0-9_-]{2,30}$' then raise exception 'unbekannter Test'; end if;
  perform public._spieler_sichern();
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || ':' || p_test));
  select * into s from public.spieler where user_id = auth.uid();
  u := public._unbegrenzt(s.creator_code);
  select count(*) into n from public.durchgaenge where user_id = auth.uid() and test = p_test;
  if not u then
    erlaubt := public.limit_fuer(p_test, s.voll);
    if n >= erlaubt then
      return jsonb_build_object('ok', false, 'grund', 'limit', 'gemacht', n, 'erlaubt', erlaubt, 'voll', s.voll,
        'mitVoll', public.limit_fuer(p_test, true));
    end if;
  end if;
  insert into public.durchgaenge (user_id, test, creator_code) values (auth.uid(), p_test, s.creator_code) returning id into did;
  return jsonb_build_object('ok', true, 'id', did, 'nummer', n + 1, 'voll', s.voll or u, 'unbegrenzt', u);
end $$;

-- Darf dieses Ergebnis eingetragen werden? (eigener, offener Durchgang zum selben Test)
create or replace function public.durchgang_offen(p_id uuid, p_test text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.durchgaenge d where d.id = p_id and d.user_id = auth.uid() and d.test = p_test and d.ergebnis_id is null);
$$;

-- Beim Eintragen: Creatorcode aus dem Durchgang übernehmen, danach Durchgang als erledigt markieren
create or replace function public.ergebnis_zuordnen()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and tg_when = 'BEFORE' then
    new.user_id := coalesce(auth.uid(), new.user_id);
    select d.creator_code into new.creator_code from public.durchgaenge d where d.id = new.durchgang_id;
    return new;
  end if;
  update public.durchgaenge set ergebnis_id = new.id where id = new.durchgang_id and ergebnis_id is null;
  return null;
end $$;
drop trigger if exists ergebnis_zuordnen_vorher on public.ergebnisse;
drop trigger if exists ergebnis_zuordnen_danach on public.ergebnisse;
create trigger ergebnis_zuordnen_vorher before insert on public.ergebnisse for each row execute function public.ergebnis_zuordnen();
create trigger ergebnis_zuordnen_danach after insert on public.ergebnisse for each row execute function public.ergebnis_zuordnen();

-- Eigene Ergebnisse lesen (z. B. um sie später noch einmal anzusehen) – ohne IP
create or replace function public.meine_ergebnisse()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'test', test, 'wert', wert, 'einheit', einheit, 'kurzfazit', kurzfazit,
    'teile', teile, 'details', details, 'erstellt', erstellt) order by erstellt desc), '[]'::jsonb)
  from public.ergebnisse where user_id = auth.uid() and auth.uid() is not null;
$$;

-- ---------- Für Creator ----------
-- Alle Ergebnisse von Spielern mit dem eigenen Code. Admins können jeden Code ansehen.
create or replace function public.creator_uebersicht(p_code text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare em text := lower(coalesce(auth.jwt() ->> 'email', '')); codes text[]; adm boolean := public.ist_admin();
begin
  if auth.uid() is null then raise exception 'nicht angemeldet' using errcode = '28000'; end if;
  select array_agg(code) into codes from public.creators
   where (adm or (em <> '' and lower(email) = em and aktiv)) and (p_code is null or code = lower(p_code));
  if codes is null then
    return jsonb_build_object('creators', '[]'::jsonb, 'alleCodes', case when adm then (select coalesce(jsonb_agg(code order by code), '[]'::jsonb) from public.creators) else '[]'::jsonb end,
      'spieler', 0, 'ergebnisse', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'creators', (select jsonb_agg(jsonb_build_object('code', code, 'name', name, 'unbegrenzt', unbegrenzt) order by name) from public.creators where code = any(codes)),
    'alleCodes', case when adm then (select coalesce(jsonb_agg(code order by code), '[]'::jsonb) from public.creators) else '[]'::jsonb end,
    'spieler', (select count(*) from public.spieler where creator_code = any(codes)),
    'ergebnisse', coalesce((select jsonb_agg(jsonb_build_object(
        's', left(md5(coalesce(e.user_id::text, e.teilnehmer_id::text)), 12), 'name', e.name, 'test', e.test, 'wert', e.wert,
        'einheit', e.einheit, 'fazit', e.kurzfazit, 'teile', e.teile, 'zeit', e.erstellt, 'code', e.creator_code,
        'sek', coalesce(e.details ->> 'dauerSek', e.details ->> 'totalSec')) order by e.erstellt desc)
      from (select * from public.ergebnisse where creator_code = any(codes) order by erstellt desc limit 20000) e), '[]'::jsonb));
end $$;

-- ---------- Für die Bezahlung (nur die Edge Function stripe-webhook, mit service_role) ----------
create or replace function public.kauf_verbuchen(p_session text, p_user uuid, p_email text, p_cent int, p_waehrung text, p_intent text, p_daten jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.kaeufe (id, user_id, email, betrag_cent, waehrung, payment_intent, daten)
  values (p_session, p_user, p_email, p_cent, p_waehrung, p_intent, coalesce(p_daten, '{}'::jsonb))
  on conflict (id) do nothing;
  if p_user is not null then
    insert into public.spieler (user_id, email) values (p_user, p_email) on conflict (user_id) do nothing;
    update public.spieler set voll = true, voll_seit = coalesce(voll_seit, now()), voll_quelle = 'stripe' where user_id = p_user;
  end if;
end $$;

create or replace function public.kauf_erstatten(p_intent text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  update public.kaeufe set status = 'erstattet' where payment_intent = p_intent returning user_id into uid;
  if uid is not null and not exists (select 1 from public.kaeufe where user_id = uid and status = 'bezahlt') then
    update public.spieler set voll = false where user_id = uid and voll_quelle = 'stripe';
  end if;
end $$;

-- ---------- Rechte ----------
alter table public.creators    enable row level security;
alter table public.spieler     enable row level security;
alter table public.test_limits enable row level security;
alter table public.durchgaenge enable row level security;
alter table public.kaeufe      enable row level security;

revoke all on public.creators, public.spieler, public.test_limits, public.durchgaenge, public.kaeufe from anon, authenticated;
grant select, insert, update, delete on public.creators, public.test_limits to authenticated;
grant select, update, delete on public.spieler to authenticated;
grant select, delete on public.durchgaenge, public.kaeufe to authenticated;

drop policy if exists "Admin" on public.creators;    create policy "Admin" on public.creators    for all to authenticated using (public.ist_admin()) with check (public.ist_admin());
drop policy if exists "Admin" on public.test_limits; create policy "Admin" on public.test_limits for all to authenticated using (public.ist_admin()) with check (public.ist_admin());
drop policy if exists "Admin" on public.spieler;     create policy "Admin" on public.spieler     for all to authenticated using (public.ist_admin()) with check (public.ist_admin());
drop policy if exists "Admin" on public.durchgaenge; create policy "Admin" on public.durchgaenge for all to authenticated using (public.ist_admin());
drop policy if exists "Admin" on public.kaeufe;      create policy "Admin" on public.kaeufe      for all to authenticated using (public.ist_admin());

-- Ergebnisse: nur noch angemeldet und mit offenem Durchgang eintragen
revoke insert on public.ergebnisse from anon, authenticated;
grant insert (id, erstellt, teilnehmer_id, name, test, wert, einheit, kurzfazit, teile, details, version, client_zeit, durchgang_id)
  on public.ergebnisse to authenticated;
drop policy if exists "Eintragen fuer alle" on public.ergebnisse;
drop policy if exists "Eintragen mit Durchgang" on public.ergebnisse;
create policy "Eintragen mit Durchgang" on public.ergebnisse for insert to authenticated
  with check (durchgang_id is not null and public.durchgang_offen(durchgang_id, test));

revoke all on function public.limit_fuer(text, boolean), public._spieler_sichern(), public._unbegrenzt(text), public.mein_status(), public.name_setzen(text),
  public.code_einloesen(text), public.durchgang_starten(text), public.durchgang_offen(uuid, text), public.meine_ergebnisse(),
  public.creator_uebersicht(text), public.kauf_verbuchen(text, uuid, text, int, text, text, jsonb), public.kauf_erstatten(text),
  public.ergebnis_zuordnen() from public, anon;
grant execute on function public.mein_status(), public.name_setzen(text), public.code_einloesen(text), public.durchgang_starten(text),
  public.durchgang_offen(uuid, text), public.meine_ergebnisse(), public.creator_uebersicht(text) to authenticated;
revoke all on function public.kauf_verbuchen(text, uuid, text, int, text, text, jsonb), public.kauf_erstatten(text) from authenticated;
grant execute on function public.kauf_verbuchen(text, uuid, text, int, text, text, jsonb), public.kauf_erstatten(text) to service_role;
