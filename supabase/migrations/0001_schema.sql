-- Le sas de Zak : schéma, droits page par page, journal.
create schema if not exists prive;

-- ---------- équipe ----------
create table public.roles (
  id text primary key, nom text not null, description text not null default '', systeme boolean not null default false
);
create table public.pages (
  id text primary key, espace text not null, nom text not null, ordre int not null default 0
);
create table public.profils (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null, email text not null default '',
  role_id text not null references public.roles(id),
  espace text, alias text,            -- alias : prénom utilisé dans « qui » des stagiaires
  taux_commission numeric,            -- vendeur : vide = taux général
  actif boolean not null default true,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.roles_droits (
  role_id text references public.roles(id) on delete cascade, page_id text references public.pages(id) on delete cascade,
  niveau smallint not null check (niveau between 0 and 2), portee text not null default 'tout' check (portee in ('tout','moi')),
  primary key (role_id, page_id)
);
create table public.droits (
  profil_id uuid references public.profils(id) on delete cascade, page_id text references public.pages(id) on delete cascade,
  niveau smallint not null check (niveau between 0 and 2), portee text not null default 'tout' check (portee in ('tout','moi')),
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (profil_id, page_id)
);
create table public.journal (
  id bigint generated always as identity primary key, quand timestamptz not null default now(),
  qui uuid, table_nom text not null, action text not null, ligne_id text, donnees jsonb
);
create index on public.journal (quand desc);
create table public.archives (
  id bigint generated always as identity primary key, nom text not null, contenu jsonb not null, cree_le timestamptz not null default now()
);
create table public.reglages (
  cle text primary key, valeur jsonb not null, page_id text not null references public.pages(id),
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);

-- ---------- fonctions de droits (hors API) ----------
create function prive.niveau(p text) returns int language sql stable security definer set search_path = '' as $$
  select case when pr.id is null or not pr.actif then 0 when pr.role_id = 'patron' then 2
    else coalesce((select d.niveau from public.droits d where d.profil_id = pr.id and d.page_id = p), 0) end
  from (select 1) x left join public.profils pr on pr.id = (select auth.uid())
$$;
create function prive.est_patron() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profils where id = (select auth.uid()) and actif and role_id = 'patron')
$$;
create function prive.acces(p text, n int) returns boolean language sql stable security definer set search_path = '' as $$
  select prive.niveau(p) >= n
$$;
create function prive.tout(p text, n int) returns boolean language sql stable security definer set search_path = '' as $$
  select prive.est_patron() or (prive.niveau(p) >= n and exists (
    select 1 from public.droits d where d.profil_id = (select auth.uid()) and d.page_id = p and d.portee = 'tout'))
$$;
create function prive.alias() returns text language sql stable security definer set search_path = '' as $$
  select alias from public.profils where id = (select auth.uid()) and actif
$$;
create function prive.page_tache(esp text, typ text) returns text language sql immutable as $$
  select case when esp = 'gcs' then case when typ = 'fond' then 'gcs-fond' else 'gcs-jour' end else esp || '-taches' end
$$;
create function prive.page_plan(plan text) returns text language sql immutable as $$
  select case when plan = 'martin' then 'martin-plan' else 'perso-cap' end
$$;

-- ---------- commun ----------
create table public.taches (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  texte text not null, espace text not null check (espace in ('gcs','marche','martin','location','perso')),
  type text not null default 'tache' check (type in ('jour','fond','tache')),
  importance smallint not null default 2 check (importance between 1 and 3),
  fait boolean not null default false, date date not null default current_date, fait_le date,
  outil text, assigne_a uuid references public.profils(id) on delete set null,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.previsions (
  espace text not null check (espace in ('gcs','marche','martin','location')),
  scenario text not null check (scenario in ('reel','cible')),
  ca numeric not null default 0, marge numeric not null default 0, charges numeric not null default 0, part numeric not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (espace, scenario)
);
create table public.previsions_notes (
  espace text primary key, note text not null default '',
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.plan_semaines (
  id uuid primary key default gen_random_uuid(), plan text not null check (plan in ('martin','cap')), ancien_id text not null,
  nom text not null, dates text not null default '', debut date, fin date, prio text not null default '', ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  unique (plan, ancien_id)
);
create table public.plan_taches (
  id uuid primary key default gen_random_uuid(), plan text not null check (plan in ('martin','cap')), ancien_id text not null,
  semaine_id uuid references public.plan_semaines(id) on delete cascade,
  texte text not null, ordre int not null default 0, fait boolean not null default false, fait_le date,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  unique (plan, ancien_id)
);

-- ---------- GCS ----------
create table public.boites (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, cat text not null default 'Autres', tel text not null default '',
  statut text not null default 'a' check (statut in ('a','nr','rap','int','rdv','cli','non')),
  contact text not null default '', nb text not null default '', note text not null default '', rappel date, der date,
  ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.atelier_primes (
  id text primary key, nom text not null, prime numeric not null default 0, ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.atelier_jours (
  id uuid primary key default gen_random_uuid(), reparateur_id uuid references public.profils(id) on delete set null,
  date date not null, venu boolean not null default true, valide boolean not null default false, fixe numeric not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  unique nulls not distinct (reparateur_id, date)
);
create table public.atelier_lignes (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  jour_id uuid not null references public.atelier_jours(id) on delete cascade,
  modele text not null default '', rep text not null, nom text not null default '', prime numeric not null default 0,
  statut text not null default 'ok' check (statut in ('ok','ko','gar')), ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.clients (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  client text not null, tel text not null default '', appareil text not null default '', demande text not null default '',
  afaire text not null default '', echeance date,
  statut text not null default 'À faire' check (statut in ('À faire','En cours','Client à rappeler','Fait')),
  prix text not null default '', notes text not null default '', recu date not null default current_date,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.colis (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, tel text not null default '',
  statut text not null default 'À appeler' check (statut in ('À appeler','Prévenu','Récupéré','Retourné')),
  note text not null default '', date date not null default current_date,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.stag_jours (
  jour date primary key, titre text not null default '',
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.stag_taches (
  id uuid primary key default gen_random_uuid(), ancien_id text not null,
  jour date references public.stag_jours(jour) on delete cascade,   -- vide = routine de tous les jours
  texte text not null, qui text not null default 'Les deux', ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  unique nulls not distinct (jour, ancien_id)
);
create table public.stag_coches (
  jour date not null, tache_id uuid not null references public.stag_taches(id) on delete cascade,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (jour, tache_id)
);
create table public.ventes (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  vendeur_id uuid references public.profils(id) on delete set null,
  date date not null default current_date, quoi text not null default '', type text not null default 'Autre', marge numeric not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.rachats (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  vendeur_id uuid references public.profils(id) on delete set null,
  date date not null default current_date, modele text not null, qui text not null default '',
  prix numeric not null default 0, plafond numeric not null default 0,
  statut text not null default 'stock' check (statut in ('stock','vendu')), revente numeric not null default 0, date_vente date,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);

-- ---------- Marché ----------
create table public.fournisseurs (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, rayon text not null default 'Viande',
  prix smallint not null default 0 check (prix between 0 and 5), qualite smallint not null default 0 check (qualite between 0 and 5),
  fiab smallint not null default 0 check (fiab between 0 and 5),
  repere text not null default '', note text not null default '', contact text not null default '', ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.produits (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, rayon text not null default 'Viande',
  fournisseur_id uuid references public.fournisseurs(id) on delete set null, four_nom text not null default 'Autre',
  pa numeric not null default 0, pv numeric not null default 0, stock numeric not null default 0, u text not null default 'kg', ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.factures (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  fournisseur_id uuid references public.fournisseurs(id) on delete set null, four_nom text not null default 'Autre',
  num text not null default '', date date, montant numeric not null default 0, paye boolean not null default false, note text not null default '',
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.courses (
  id uuid primary key default gen_random_uuid(), ancien_id text unique, texte text not null, fait boolean not null default false,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.ventes_rayon (
  date date not null, rayon text not null, montant numeric not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (date, rayon)
);
create table public.planning_equipe (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, poste text not null default 'Autre' check (poste in ('Caisse','Boucherie','Autre')), note text not null default '',
  profil_id uuid references public.profils(id) on delete set null, ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.planning_creneaux (
  personne_id uuid not null references public.planning_equipe(id) on delete cascade,
  jour smallint not null check (jour between 0 and 6), code text not null check (code in ('M','A','J','R')),
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (personne_id, jour)
);

-- ---------- Martin Market ----------
create table public.releves (
  date date primary key, ca numeric not null default 0, clients numeric not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);

-- ---------- Location ----------
create table public.vehicules (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  nom text not null, cat text not null default 'Ajoutés', detail text not null default '', prix text not null default '',
  etat text not null default 'À préciser' check (etat in ('Disponible','Louée','Pas confirmée','À préciser')),
  note text not null default '', ordre int not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.reservations (
  id uuid primary key default gen_random_uuid(), ancien_id text unique,
  vehicule_id uuid references public.vehicules(id) on delete set null, veh_nom text not null default '',
  client text not null, debut date not null, fin date, montant numeric not null default 0, paye boolean not null default false,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);

-- ---------- qui et quand, journal ----------
create function prive.marque() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if (select auth.uid()) is not null then new.cree_par := (select auth.uid()); new.cree_le := now(); end if;
  else
    new.cree_par := old.cree_par; new.cree_le := old.cree_le;
    new.modifie_par := (select auth.uid()); new.modifie_le := now();
  end if;
  return new;
end $$;
create function prive.journalise() returns trigger language plpgsql security definer set search_path = '' as $$
declare l jsonb;
begin
  if (select auth.uid()) is null then return null; end if;   -- migration et maintenance : notées à part
  l := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.journal (qui, table_nom, action, ligne_id, donnees)
  values ((select auth.uid()), tg_table_name, lower(tg_op),
    coalesce(l->>'id', l->>'cle', l->>'date', l->>'jour', l->>'espace', l->>'profil_id'), l - 'cree_par' - 'cree_le' - 'modifie_par' - 'modifie_le');
  return null;
end $$;
-- Sans le droit « modifier tout », on ne peut que cocher une tâche.
create function prive.garde_tache() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not prive.tout(prive.page_tache(old.espace, old.type), 2)
     and (to_jsonb(new) - 'fait' - 'fait_le' - 'modifie_par' - 'modifie_le') <> (to_jsonb(old) - 'fait' - 'fait_le' - 'modifie_par' - 'modifie_le') then
    raise exception 'Tu peux seulement cocher cette tâche.';
  end if;
  return new;
end $$;
create trigger a_garde before update on public.taches for each row execute function prive.garde_tache();

do $$
declare t text;
begin
  foreach t in array array['profils','droits','reglages','taches','previsions','previsions_notes','plan_semaines','plan_taches','boites',
    'atelier_primes','atelier_jours','atelier_lignes','clients','colis','stag_jours','stag_taches','stag_coches','ventes','rachats',
    'fournisseurs','produits','factures','courses','ventes_rayon','planning_equipe','planning_creneaux','releves','vehicules','reservations']
  loop
    execute format('create trigger b_marque before insert or update on public.%I for each row execute function prive.marque()', t);
    execute format('create trigger c_journal after insert or update or delete on public.%I for each row execute function prive.journalise()', t);
  end loop;
end $$;
