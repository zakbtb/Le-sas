-- Socle des agents : réglages, interrupteurs, plafond de dépense, journal.
-- On ajoute. Rien n'est supprimé ni renommé. Aucune ligne saisie n'est modifiée.

-- 1. La page « Agents » (le patron seulement : aucun rôle ne la reçoit)
insert into public.pages (id, espace, nom, ordre)
select 'agents', 'zak', 'Agents', coalesce(max(ordre), 0) + 1 from public.pages where espace = 'zak';

-- 2. Réglages généraux : une seule ligne
create table public.agents_general (
  id smallint primary key default 1 check (id = 1),
  tout_coupe boolean not null default false,
  plafond_jour numeric not null default 3 check (plafond_jour >= 0 and plafond_jour <= 60),
  plafond_exception numeric check (plafond_exception is null or (plafond_exception >= 0 and plafond_exception <= 60)),
  exception_jour date,
  questions_par_jour integer not null default 30 check (questions_par_jour >= 0),
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
insert into public.agents_general (id) values (1);
alter table public.agents_general enable row level security;
create policy voir on public.agents_general for select to authenticated using (true);
create policy modifier on public.agents_general for update to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
revoke all on public.agents_general from anon;
create trigger b_marque before insert or update on public.agents_general for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.agents_general for each row execute function prive.journalise();

-- 3. Un interrupteur par agent et par magasin (tout est éteint au départ)
create table public.agents_reglages (
  agent text not null check (agent in ('jarvis','matin','appels','stock','vente','patron')),
  espace text not null check (espace in ('gcs','marche','martin')),
  actif boolean not null default false,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (agent, espace)
);
insert into public.agents_reglages (agent, espace)
select a, e from unnest(array['jarvis','matin','stock','patron']) a cross join unnest(array['gcs','marche','martin']) e
union all select a, 'gcs' from unnest(array['appels','vente']) a;
alter table public.agents_reglages enable row level security;
create policy voir on public.agents_reglages for select to authenticated using (true);
create policy modifier on public.agents_reglages for update to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
revoke all on public.agents_reglages from anon;
create trigger b_marque before insert or update on public.agents_reglages for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.agents_reglages for each row execute function prive.journalise();

-- 4. Le journal des agents : une ligne par action, avec le magasin et la dépense.
--    Seul le serveur écrit dedans. Personne ne le modifie ni ne l'efface depuis le sas.
create table public.agents_journal (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  jour date not null default ((now() at time zone 'Europe/Paris')::date),
  agent text not null check (agent in ('jarvis','matin','appels','stock','vente','patron')),
  espace text check (espace is null or espace in ('gcs','marche','martin')),
  profil_id uuid references public.profils(id),
  action text not null,
  detail text,
  statut text not null default 'ok' check (statut in ('en cours','ok','refusé','erreur')),
  modele text,
  jetons_entree integer not null default 0,
  jetons_sortie integer not null default 0,
  cout numeric not null default 0 check (cout >= 0)
);
create index agents_journal_jour on public.agents_journal (jour, agent);
create index agents_journal_profil on public.agents_journal (profil_id, jour);
alter table public.agents_journal enable row level security;
create policy voir on public.agents_journal for select to authenticated using ((select prive.est_patron()) or profil_id = (select auth.uid()));
revoke all on public.agents_journal from anon;
revoke insert, update, delete on public.agents_journal from authenticated;

-- 5. Mise à jour en direct
alter publication supabase_realtime add table public.agents_general, public.agents_reglages, public.agents_journal;
