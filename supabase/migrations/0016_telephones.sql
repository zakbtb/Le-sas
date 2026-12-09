-- Page « Téléphones » de GCS : tous les téléphones de la table, rangés par pile.
-- On ajoute. Rien n'est supprimé ni renommé. Aucune ligne saisie n'est modifiée.

-- 1. La page et qui y a droit
insert into public.pages (id, espace, nom, ordre) values ('gcs-telephones','gcs','Téléphones',24);
insert into public.roles_droits (role_id, page_id, niveau, portee) values
  ('gerant-gcs','gcs-telephones',2,'tout'), ('reparateur','gcs-telephones',2,'tout'), ('vendeur','gcs-telephones',1,'tout');

-- 2. Les téléphones
create table public.telephones (
  id uuid primary key default gen_random_uuid(),
  etiquette text unique,
  modele text not null, couleur text,
  pile text not null check (pile in ('pieces','vendre','rendre','reparer','diagnostic','depot')),
  origine text, etat text, a_faire text,
  icloud text check (icloud in ('libre','bloqué','à retirer')),
  urgent boolean not null default false,
  pv numeric,
  client_id uuid references public.clients(id) on delete set null,
  statut text not null default 'là' check (statut in ('là','vendu','rendu','démonté')),
  sorti_le date, notes text,
  -- le lien avec le stock : un téléphone compte dans le stock s'il est dans la pile « à vendre » et encore là
  en_stock boolean generated always as (pile = 'vendre' and statut = 'là') stored,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
create index telephones_pile on public.telephones (pile, etiquette);
alter table public.telephones enable row level security;
create policy voir on public.telephones for select to authenticated using ((select prive.acces('gcs-telephones', 1)) or (en_stock and (select prive.acces('gcs-stock', 1))));
create policy ajouter on public.telephones for insert to authenticated with check ((select prive.tout('gcs-telephones', 2)));
create policy modifier on public.telephones for update to authenticated using ((select prive.tout('gcs-telephones', 2))) with check ((select prive.tout('gcs-telephones', 2)));
create policy supprimer on public.telephones for delete to authenticated using ((select prive.tout('gcs-parametres', 2)));
revoke all on public.telephones from anon;
create trigger b_marque before insert or update on public.telephones for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.telephones for each row execute function prive.journalise();

-- 3. Le prix d'achat, à part : réservé au patron et au gérant
create table public.telephones_achats (
  telephone_id uuid primary key references public.telephones(id) on delete cascade,
  pa numeric,
  cree_par uuid, cree_le timestamptz not null default now(), modifie_par uuid, modifie_le timestamptz
);
alter table public.telephones_achats enable row level security;
create policy voir on public.telephones_achats for select to authenticated using ((select prive.tout('gcs-parametres', 2)));
create policy ajouter on public.telephones_achats for insert to authenticated with check ((select prive.tout('gcs-parametres', 2)));
create policy modifier on public.telephones_achats for update to authenticated using ((select prive.tout('gcs-parametres', 2))) with check ((select prive.tout('gcs-parametres', 2)));
create policy supprimer on public.telephones_achats for delete to authenticated using ((select prive.tout('gcs-parametres', 2)));
revoke all on public.telephones_achats from anon;
create trigger b_marque before insert or update on public.telephones_achats for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.telephones_achats for each row execute function prive.journalise();

-- 4. Mise à jour en direct
alter publication supabase_realtime add table public.telephones, public.telephones_achats;
