-- Paramètres de chaque société : boutique, équipe, fournisseurs, articles, stock, inventaires.
-- On ajoute. Rien n'est supprimé ni renommé. Aucune ligne saisie n'est modifiée.

-- 1. Nouvelles pages (pour régler qui y a droit)
insert into public.pages (id, espace, nom, ordre) values
  ('gcs-parametres','gcs','Paramètres',22), ('gcs-inventaire','gcs','Inventaire',23),
  ('marche-parametres','marche','Paramètres',38), ('marche-inventaire','marche','Inventaire',39),
  ('martin-stock','martin','Stock',47), ('martin-parametres','martin','Paramètres',48), ('martin-inventaire','martin','Inventaire',49);
insert into public.roles_droits (role_id, page_id, niveau, portee) values
  ('gerant-gcs','gcs-parametres',2,'tout'), ('gerant-gcs','gcs-inventaire',2,'tout'),
  ('gerant-marche','marche-parametres',2,'tout'), ('gerant-marche','marche-inventaire',2,'tout'),
  ('gerant-martin','martin-stock',2,'tout'), ('gerant-martin','martin-parametres',2,'tout'), ('gerant-martin','martin-inventaire',2,'tout'),
  ('vendeur','gcs-inventaire',2,'tout'), ('stagiaire','gcs-inventaire',2,'tout'), ('employe-marche','marche-inventaire',2,'tout');

-- 2. La fiche de chaque boutique
create table public.societes_reglages (
  espace text primary key check (espace in ('gcs','marche','martin')),
  adresse text, horaires jsonb not null default '{}'::jsonb,
  objectif_jour numeric, objectif_mois numeric,
  accroche text, offre text, regles text,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
alter table public.societes_reglages enable row level security;
create policy voir on public.societes_reglages for select to authenticated using ((select prive.acces(espace || '-parametres', 1)));
create policy ajouter on public.societes_reglages for insert to authenticated with check ((select prive.tout(espace || '-parametres', 2)));
create policy modifier on public.societes_reglages for update to authenticated using ((select prive.tout(espace || '-parametres', 2))) with check ((select prive.tout(espace || '-parametres', 2)));
revoke all on public.societes_reglages from anon;
create trigger b_marque before insert or update on public.societes_reglages for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.societes_reglages for each row execute function prive.journalise();

-- 3. Qui est là quel jour (GCS et Martin Market ; le Marché garde son planning)
create table public.presences (
  espace text not null check (espace in ('gcs','martin')),
  profil_id uuid not null references public.profils(id) on delete cascade,
  jour smallint not null check (jour between 0 and 6),
  code text not null,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  primary key (espace, profil_id, jour)
);
alter table public.presences enable row level security;
create policy voir on public.presences for select to authenticated using ((select prive.acces(espace || '-parametres', 1)) or profil_id = (select auth.uid()));
create policy ajouter on public.presences for insert to authenticated with check ((select prive.tout(espace || '-parametres', 2)));
create policy modifier on public.presences for update to authenticated using ((select prive.tout(espace || '-parametres', 2))) with check ((select prive.tout(espace || '-parametres', 2)));
create policy supprimer on public.presences for delete to authenticated using ((select prive.tout(espace || '-parametres', 2)));
revoke all on public.presences from anon;
create trigger b_marque before insert or update on public.presences for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.presences for each row execute function prive.journalise();

-- 4. Fournisseurs : un magasin par fournisseur, jour de livraison, minimum de commande
alter table public.fournisseurs add column espace text not null default 'marche' check (espace in ('gcs','marche','martin'));
alter table public.fournisseurs add column jour_livraison text;
alter table public.fournisseurs add column minimum_commande numeric;
-- les règles actuelles ne valent plus que pour le Marché ; GCS et Martin Market passent par leurs Paramètres
alter policy voir on public.fournisseurs using (espace = 'marche' and (select prive.acces('marche-fours', 1)));
alter policy voir_aussi on public.fournisseurs using (espace = 'marche' and (select (prive.acces('marche-produits', 1) or prive.acces('marche-achats', 1) or prive.acces('marche-argent', 1))));
alter policy ajouter on public.fournisseurs with check (espace = 'marche' and (select prive.tout('marche-fours', 2)));
alter policy modifier on public.fournisseurs using (espace = 'marche' and (select prive.tout('marche-fours', 2))) with check (espace = 'marche' and (select prive.tout('marche-fours', 2)));
alter policy supprimer on public.fournisseurs using (espace = 'marche' and (select prive.tout('marche-fours', 2)));
create policy voir_parametres on public.fournisseurs for select to authenticated using ((select prive.acces(espace || '-parametres', 1)));
create policy ajouter_parametres on public.fournisseurs for insert to authenticated with check ((select prive.tout(espace || '-parametres', 2)));
create policy modifier_parametres on public.fournisseurs for update to authenticated using ((select prive.tout(espace || '-parametres', 2))) with check ((select prive.tout(espace || '-parametres', 2)));
create policy supprimer_parametres on public.fournisseurs for delete to authenticated using ((select prive.tout(espace || '-parametres', 2)));

-- 5. Produits du Marché : code-barres, seuil d'alerte, rangement
alter table public.produits add column code_barres text;
alter table public.produits add column seuil numeric;
alter table public.produits add column rangement text;

-- 6. Articles de GCS et de Martin Market (prix d'achat réservé au patron et au gérant)
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  espace text not null check (espace in ('gcs','martin')),
  nom text not null, famille text,
  fournisseur_id uuid references public.fournisseurs(id) on delete set null, four_nom text,
  pa numeric, pv numeric, code_barres text,
  stock numeric, seuil numeric, rangement text, u text not null default 'pièce',
  tarif_id uuid references public.gcs_tarifs(id) on delete set null,
  ordre integer not null default 0,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create index articles_espace on public.articles (espace, ordre);
alter table public.articles enable row level security;
create policy voir on public.articles for select to authenticated using ((select prive.tout(espace || '-parametres', 2)) or (select prive.tout(espace || '-stock', 2)));
create policy ajouter on public.articles for insert to authenticated with check ((select prive.tout(espace || '-parametres', 2)) or (select prive.tout(espace || '-stock', 2)));
create policy modifier on public.articles for update to authenticated using ((select prive.tout(espace || '-parametres', 2)) or (select prive.tout(espace || '-stock', 2))) with check ((select prive.tout(espace || '-parametres', 2)) or (select prive.tout(espace || '-stock', 2)));
create policy supprimer on public.articles for delete to authenticated using ((select prive.tout(espace || '-parametres', 2)) or (select prive.tout(espace || '-stock', 2)));
revoke all on public.articles from anon;
create trigger b_marque before insert or update on public.articles for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.articles for each row execute function prive.journalise();

-- lecture du stock sans prix d'achat, pour ceux qui voient le stock ou comptent l'inventaire
create function public.articles_lecture(p_espace text)
returns table (id uuid, espace text, nom text, famille text, pv numeric, code_barres text, stock numeric, seuil numeric, rangement text, u text, ordre integer)
language sql stable security definer set search_path = '' as $$
  select a.id, a.espace, a.nom, a.famille, a.pv, a.code_barres, a.stock, a.seuil, a.rangement, a.u, a.ordre
  from public.articles a
  where a.espace = p_espace and p_espace in ('gcs','martin')
    and ((select prive.acces(p_espace || '-stock', 1)) or (select prive.acces(p_espace || '-inventaire', 1)))
  order by a.ordre, a.nom
$$;
revoke all on function public.articles_lecture(text) from public, anon;
grant execute on function public.articles_lecture(text) to authenticated;

-- 7. Inventaires : une session de comptage et ses lignes
create table public.inventaires (
  id uuid primary key default gen_random_uuid(),
  espace text not null check (espace in ('gcs','marche','martin')),
  nom text not null, date date not null default current_date,
  statut text not null default 'ouvert' check (statut in ('ouvert','validé')),
  valide_par uuid, valide_le timestamptz,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create table public.inventaires_lignes (
  id uuid primary key default gen_random_uuid(),
  inventaire_id uuid not null references public.inventaires(id) on delete cascade,
  espace text not null check (espace in ('gcs','marche','martin')),
  source text not null check (source in ('produit','article')),
  ref_id uuid not null, nom text not null, code_barres text,
  attendu numeric, compte numeric,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz,
  unique (inventaire_id, source, ref_id)
);
alter table public.inventaires enable row level security;
alter table public.inventaires_lignes enable row level security;
create policy voir on public.inventaires for select to authenticated using ((select prive.acces(espace || '-inventaire', 1)));
create policy ajouter on public.inventaires for insert to authenticated with check ((select prive.tout(espace || '-parametres', 2)));
create policy modifier on public.inventaires for update to authenticated using ((select prive.tout(espace || '-parametres', 2))) with check ((select prive.tout(espace || '-parametres', 2)));
create policy supprimer on public.inventaires for delete to authenticated using ((select prive.tout(espace || '-parametres', 2)));
create policy voir on public.inventaires_lignes for select to authenticated using ((select prive.acces(espace || '-inventaire', 1)));
create policy ajouter on public.inventaires_lignes for insert to authenticated with check ((select prive.acces(espace || '-inventaire', 2)));
create policy modifier on public.inventaires_lignes for update to authenticated using ((select prive.acces(espace || '-inventaire', 2))) with check ((select prive.acces(espace || '-inventaire', 2)));
create policy supprimer on public.inventaires_lignes for delete to authenticated using ((select prive.tout(espace || '-parametres', 2)));
revoke all on public.inventaires from anon;
revoke all on public.inventaires_lignes from anon;
create trigger b_marque before insert or update on public.inventaires for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.inventaires for each row execute function prive.journalise();
create trigger b_marque before insert or update on public.inventaires_lignes for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.inventaires_lignes for each row execute function prive.journalise();

-- 8. Mise à jour en direct
alter publication supabase_realtime add table public.societes_reglages, public.presences, public.articles, public.inventaires, public.inventaires_lignes;
