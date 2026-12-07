-- Page « Tarifs » de GCS, lecture vendeur sans prix d'achat, lien vente → tarif.

insert into public.pages (id, espace, nom, ordre) values ('gcs-tarifs','gcs','Tarifs',21);
insert into public.roles_droits (role_id, page_id, niveau, portee) values
  ('gerant-gcs','gcs-tarifs',2,'tout'), ('vendeur','gcs-tarifs',1,'tout');

alter policy voir on public.gcs_tarifs to authenticated
  using ((select prive.tout('gcs-stock',2)) or (select prive.tout('gcs-tarifs',2)));
alter policy ajouter on public.gcs_tarifs to authenticated
  with check ((select prive.tout('gcs-stock',2)) or (select prive.tout('gcs-tarifs',2)));
alter policy modifier on public.gcs_tarifs to authenticated
  using ((select prive.tout('gcs-stock',2)) or (select prive.tout('gcs-tarifs',2)))
  with check ((select prive.tout('gcs-stock',2)) or (select prive.tout('gcs-tarifs',2)));
alter policy supprimer on public.gcs_tarifs to authenticated
  using ((select prive.tout('gcs-stock',2)) or (select prive.tout('gcs-tarifs',2)));

create function public.tarifs_vente()
returns table (id uuid, nom text, famille text, pv numeric, prime numeric, statut text, ordre integer)
language sql stable security definer set search_path = '' as $$
  select t.id, t.nom, t.famille, t.pv, t.prime, t.statut, t.ordre
  from public.gcs_tarifs t where (select prive.acces('gcs-tarifs',1)) order by t.ordre
$$;
revoke all on function public.tarifs_vente() from public, anon;
grant execute on function public.tarifs_vente() to authenticated;

alter table public.ventes add column tarif_id uuid references public.gcs_tarifs(id) on delete set null;
alter publication supabase_realtime add table public.gcs_tarifs;
