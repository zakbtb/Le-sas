-- Règles de droits, appliquées par la base à chaque lecture et à chaque écriture.
grant usage on schema prive to authenticated;
grant execute on all functions in schema prive to authenticated;
revoke all on all tables in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Tables simples : une page décide. Voir = niveau 1, écrire = niveau 2 sur toute la page.
do $$
declare r record;
begin
  for r in select * from (values
    ('boites','gcs-appels'),('clients','gcs-clients'),('colis','gcs-colis'),('atelier_primes','gcs-atelier'),
    ('fournisseurs','marche-fours'),('produits','marche-produits'),('factures','marche-achats'),('courses','marche-achats'),
    ('ventes_rayon','marche-argent'),('planning_equipe','marche-planning'),('planning_creneaux','marche-planning'),
    ('releves','martin-releve'),('vehicules','location-flotte'),('reservations','location-resas'),
    ('previsions','previsions'),('previsions_notes','previsions')) v(t, p)
  loop
    execute format('create policy voir on public.%I for select to authenticated using ((select prive.acces(%L, 1)))', r.t, r.p);
    execute format('create policy ajouter on public.%I for insert to authenticated with check ((select prive.tout(%L, 2)))', r.t, r.p);
    execute format('create policy modifier on public.%I for update to authenticated using ((select prive.tout(%L, 2))) with check ((select prive.tout(%L, 2)))', r.t, r.p, r.p);
    execute format('create policy supprimer on public.%I for delete to authenticated using ((select prive.tout(%L, 2)))', r.t, r.p);
  end loop;
end $$;

-- Lectures croisées : une page qui a besoin des données d'une autre.
create policy voir_aussi on public.fournisseurs for select to authenticated
  using ((select prive.acces('marche-produits', 1) or prive.acces('marche-achats', 1) or prive.acces('marche-argent', 1)));
create policy voir_aussi on public.produits for select to authenticated using ((select prive.acces('marche-argent', 1)));
create policy voir_aussi on public.factures for select to authenticated using ((select prive.acces('marche-argent', 1)));
create policy voir_aussi on public.boites for select to authenticated using ((select prive.acces('gcs-stats', 1)));

-- Réglages (fixe, pourcentage, taux général)
create policy voir on public.reglages for select to authenticated using (prive.acces(page_id, 1));
create policy ecrire on public.reglages for all to authenticated using (prive.tout(page_id, 2)) with check (prive.tout(page_id, 2));

-- Tâches : la page dépend de l'espace. Sans « tout », on ne voit que les tâches qu'on nous a données.
create policy voir on public.taches for select to authenticated
  using (prive.tout(prive.page_tache(espace, type), 1) or (prive.acces(prive.page_tache(espace, type), 1) and assigne_a = (select auth.uid())));
create policy ajouter on public.taches for insert to authenticated with check (prive.tout(prive.page_tache(espace, type), 2));
create policy modifier on public.taches for update to authenticated
  using (prive.tout(prive.page_tache(espace, type), 2) or (prive.acces(prive.page_tache(espace, type), 2) and assigne_a = (select auth.uid())))
  with check (prive.tout(prive.page_tache(espace, type), 2) or (prive.acces(prive.page_tache(espace, type), 2) and assigne_a = (select auth.uid())));
create policy supprimer on public.taches for delete to authenticated using (prive.tout(prive.page_tache(espace, type), 2));

-- Plans à cocher
create policy voir on public.plan_semaines for select to authenticated using (prive.acces(prive.page_plan(plan), 1));
create policy ecrire on public.plan_semaines for all to authenticated using (prive.tout(prive.page_plan(plan), 2)) with check (prive.tout(prive.page_plan(plan), 2));
create policy voir on public.plan_taches for select to authenticated using (prive.acces(prive.page_plan(plan), 1));
create policy ecrire on public.plan_taches for all to authenticated using (prive.tout(prive.page_plan(plan), 2)) with check (prive.tout(prive.page_plan(plan), 2));

-- Atelier : le réparateur ne voit et ne saisit que ses journées.
create policy voir on public.atelier_jours for select to authenticated
  using ((select prive.tout('gcs-atelier', 1)) or (select prive.acces('gcs-stats', 1)) or ((select prive.acces('gcs-atelier', 1)) and reparateur_id = (select auth.uid())));
create policy ajouter on public.atelier_jours for insert to authenticated
  with check ((select prive.tout('gcs-atelier', 2)) or ((select prive.acces('gcs-atelier', 2)) and reparateur_id = (select auth.uid())));
create policy modifier on public.atelier_jours for update to authenticated
  using ((select prive.tout('gcs-atelier', 2)) or ((select prive.acces('gcs-atelier', 2)) and reparateur_id = (select auth.uid())))
  with check ((select prive.tout('gcs-atelier', 2)) or ((select prive.acces('gcs-atelier', 2)) and reparateur_id = (select auth.uid())));
create policy supprimer on public.atelier_jours for delete to authenticated using ((select prive.tout('gcs-atelier', 2)));
create function prive.jour_a_moi(j uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.atelier_jours where id = j and reparateur_id = (select auth.uid()))
$$;
grant execute on function prive.jour_a_moi(uuid) to authenticated;
create policy voir on public.atelier_lignes for select to authenticated
  using ((select prive.tout('gcs-atelier', 1)) or (select prive.acces('gcs-stats', 1)) or ((select prive.acces('gcs-atelier', 1)) and prive.jour_a_moi(jour_id)));
create policy ecrire on public.atelier_lignes for all to authenticated
  using ((select prive.tout('gcs-atelier', 2)) or ((select prive.acces('gcs-atelier', 2)) and prive.jour_a_moi(jour_id)))
  with check ((select prive.tout('gcs-atelier', 2)) or ((select prive.acces('gcs-atelier', 2)) and prive.jour_a_moi(jour_id)));

-- Vendeur et rachats : chacun ses lignes.
do $$
declare r record;
begin
  for r in select * from (values ('ventes','gcs-vendeur'),('rachats','gcs-rachats')) v(t, p) loop
    execute format($f$create policy voir on public.%I for select to authenticated
      using ((select prive.tout(%L, 1)) or ((select prive.acces(%L, 1)) and vendeur_id = (select auth.uid())))$f$, r.t, r.p, r.p);
    execute format($f$create policy ecrire on public.%I for all to authenticated
      using ((select prive.tout(%L, 2)) or ((select prive.acces(%L, 2)) and vendeur_id = (select auth.uid())))
      with check ((select prive.tout(%L, 2)) or ((select prive.acces(%L, 2)) and vendeur_id = (select auth.uid())))$f$, r.t, r.p, r.p, r.p, r.p);
  end loop;
end $$;

-- Stagiaires : chacun voit ses tâches et « Les deux », et ne fait que cocher.
create policy voir on public.stag_jours for select to authenticated using ((select prive.acces('gcs-stagiaires', 1)));
create policy ecrire on public.stag_jours for all to authenticated using ((select prive.tout('gcs-stagiaires', 2))) with check ((select prive.tout('gcs-stagiaires', 2)));
create policy voir on public.stag_taches for select to authenticated
  using ((select prive.tout('gcs-stagiaires', 1)) or ((select prive.acces('gcs-stagiaires', 1)) and qui in ('Les deux', (select prive.alias()))));
create policy ecrire on public.stag_taches for all to authenticated using ((select prive.tout('gcs-stagiaires', 2))) with check ((select prive.tout('gcs-stagiaires', 2)));
create function prive.stag_tache_visible(t uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select prive.tout('gcs-stagiaires', 1) or exists (select 1 from public.stag_taches where id = t and qui in ('Les deux', prive.alias()))
$$;
grant execute on function prive.stag_tache_visible(uuid) to authenticated;
create policy voir on public.stag_coches for select to authenticated using ((select prive.acces('gcs-stagiaires', 1)) and prive.stag_tache_visible(tache_id));
create policy cocher on public.stag_coches for insert to authenticated with check ((select prive.acces('gcs-stagiaires', 2)) and prive.stag_tache_visible(tache_id));
create policy decocher on public.stag_coches for delete to authenticated using ((select prive.acces('gcs-stagiaires', 2)) and prive.stag_tache_visible(tache_id));

-- Équipe : chacun lit sa fiche et ses droits. Seul le patron écrit.
create policy voir on public.profils for select to authenticated using (id = (select auth.uid()) or (select prive.est_patron()));
create policy ecrire on public.profils for all to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
create policy voir on public.droits for select to authenticated using (profil_id = (select auth.uid()) or (select prive.est_patron()));
create policy ecrire on public.droits for all to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
create policy voir on public.roles for select to authenticated using ((select auth.uid()) is not null);
create policy ecrire on public.roles for all to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
create policy voir on public.pages for select to authenticated using ((select auth.uid()) is not null);
create policy ecrire on public.pages for all to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
create policy voir on public.roles_droits for select to authenticated using ((select prive.est_patron()));
create policy ecrire on public.roles_droits for all to authenticated using ((select prive.est_patron())) with check ((select prive.est_patron()));
create policy voir on public.journal for select to authenticated using ((select prive.est_patron()));
create policy voir on public.archives for select to authenticated using ((select prive.est_patron()));

-- Direct : les changements arrivent sur les autres écrans.
alter publication supabase_realtime add table public.taches, public.plan_taches, public.boites, public.atelier_jours, public.atelier_lignes,
  public.clients, public.colis, public.stag_taches, public.stag_coches, public.ventes, public.rachats, public.fournisseurs, public.produits,
  public.factures, public.courses, public.ventes_rayon, public.planning_equipe, public.planning_creneaux, public.releves, public.vehicules,
  public.reservations, public.previsions, public.droits, public.profils;
