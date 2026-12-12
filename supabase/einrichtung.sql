-- ============================================================
-- Prüfstand – Datenbank für die Ergebnisse aller Teilnehmer
-- ------------------------------------------------------------
-- Einmal im Supabase-Dashboard unter „SQL Editor“ → „New query“ einfügen und „Run“ drücken.
-- Danach ganz unten DEINE E-Mail-Adresse eintragen und die letzte Zeile ausführen.
--
-- Zugriffsregeln (Row Level Security):
--   • Besucher der Website dürfen nur NEUE Ergebnisse eintragen – nicht lesen, ändern oder löschen.
--   • Lesen und löschen darf nur, wer angemeldet ist UND in der Tabelle admins steht (also du).
--   • Für den IQ-Vergleich gibt es eine Funktion, die nur anonyme IQ-Zahlen liefert (keine Namen).
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
-- ============================================================

create table if not exists public.ergebnisse (
  id            uuid primary key,
  erstellt      timestamptz not null default now(),
  teilnehmer_id uuid not null,
  name          text not null check (char_length(name) between 1 and 60),
  test          text not null check (test ~ '^[a-z0-9_-]{2,30}$'),
  wert          numeric check (wert is null or wert between -1000 and 1000),
  einheit       text check (einheit is null or char_length(einheit) <= 12),
  kurzfazit     text check (kurzfazit is null or char_length(kurzfazit) <= 200),
  teile         jsonb not null default '[]'::jsonb,
  details       jsonb not null default '{}'::jsonb,
  version       text check (version is null or char_length(version) <= 20),
  client_zeit   timestamptz,
  constraint details_groesse check (pg_column_size(details) < 40000 and pg_column_size(teile) < 4000)
);
create index if not exists ergebnisse_erstellt_idx on public.ergebnisse (erstellt desc);
create index if not exists ergebnisse_teilnehmer_idx on public.ergebnisse (teilnehmer_id);

create table if not exists public.admins (
  email text primary key
);

alter table public.ergebnisse enable row level security;
alter table public.admins enable row level security;   -- keine Regeln = über die Website nicht lesbar

-- Ist der angemeldete Nutzer Admin?
create or replace function public.ist_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Rechte: Besucher (anon) nur eintragen, Admin lesen/löschen
revoke all on public.ergebnisse from anon, authenticated;
revoke all on public.admins from anon, authenticated;
grant insert on public.ergebnisse to anon, authenticated;
grant select, delete on public.ergebnisse to authenticated;

drop policy if exists "Eintragen fuer alle" on public.ergebnisse;
drop policy if exists "Lesen nur Admin" on public.ergebnisse;
drop policy if exists "Loeschen nur Admin" on public.ergebnisse;
create policy "Eintragen fuer alle" on public.ergebnisse for insert to anon, authenticated with check (true);
create policy "Lesen nur Admin" on public.ergebnisse for select to authenticated using (public.ist_admin());
create policy "Loeschen nur Admin" on public.ergebnisse for delete to authenticated using (public.ist_admin());

-- Anonyme IQ-Verteilung für den Spielervergleich im Test (nur Zahlen, keine Namen)
create or replace function public.iq_verteilung()
returns setof integer
language sql stable security definer
set search_path = public
as $$
  select round(wert)::int from public.ergebnisse
  where test = 'iq' and wert between 40 and 170
  order by erstellt desc
  limit 5000;
$$;
revoke all on function public.iq_verteilung() from public;
grant execute on function public.iq_verteilung() to anon, authenticated;
revoke all on function public.ist_admin() from public;
grant execute on function public.ist_admin() to authenticated;

-- ------------------------------------------------------------
-- ZULETZT: deine E-Mail-Adresse als Admin eintragen (dieselbe wie beim Nutzer unter Authentication → Users)
-- ------------------------------------------------------------
-- insert into public.admins (email) values ('deine@email.de') on conflict do nothing;
