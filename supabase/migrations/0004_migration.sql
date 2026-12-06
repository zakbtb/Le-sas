-- Migration de l'ancien sas : charge « etat » et « graine ». Peut être relancée : chaque ligne est retrouvée par son ancien identifiant.
create or replace function prive.d(t text) returns date language sql immutable as $$ select nullif(t, '')::date $$;
create or replace function prive.n(t text) returns numeric language sql immutable as $$ select coalesce(nullif(replace(t, ',', '.'), '')::numeric, 0) $$;

create or replace function prive.migrer(e jsonb, g jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.archives (nom, contenu) values ('etat', e), ('graine', g);

  insert into public.taches (ancien_id, texte, espace, type, importance, fait, date, fait_le, outil)
  select x->>'id', x->>'t', coalesce(x->>'esp', 'gcs'), coalesce(x->>'type', 'tache'), coalesce((x->>'imp')::int, 2),
         coalesce((x->>'fait')::boolean, false), coalesce(prive.d(x->>'date'), current_date), prive.d(x->>'faitLe'), x->>'outil'
  from jsonb_array_elements(e->'taches') x
  on conflict (ancien_id) do update set texte = excluded.texte, espace = excluded.espace, type = excluded.type, importance = excluded.importance,
    fait = excluded.fait, date = excluded.date, fait_le = excluded.fait_le, outil = excluded.outil;

  insert into public.boites (ancien_id, nom, cat, tel, statut, contact, nb, note, rappel, der, ordre)
  select x->>'id', x->>'nom', coalesce(x->>'cat', 'Autres'), coalesce(x->>'tel', ''), coalesce(x->>'statut', 'a'), coalesce(x->>'contact', ''),
         coalesce(x->>'nb', ''), coalesce(x->>'note', ''), prive.d(x->>'rappel'), prive.d(x->>'der'), o
  from jsonb_array_elements(e->'boites') with ordinality a(x, o)
  on conflict (ancien_id) do update set nom = excluded.nom, cat = excluded.cat, tel = excluded.tel, statut = excluded.statut, contact = excluded.contact,
    nb = excluded.nb, note = excluded.note, rappel = excluded.rappel, der = excluded.der, ordre = excluded.ordre;

  insert into public.reglages (cle, valeur, page_id) values
    ('atelier.fixe', e->'atelier'->'fixe', 'gcs-atelier'), ('atelier.pct', e->'atelier'->'pct', 'gcs-atelier'), ('vendeur.taux', e->'vendeur'->'taux', 'gcs-vendeur')
  on conflict (cle) do update set valeur = excluded.valeur;

  insert into public.atelier_primes (id, nom, prime, ordre)
  select x->>'id', x->>'nom', prive.n(x->>'prime'), o from jsonb_array_elements(e->'atelier'->'primes') with ordinality a(x, o)
  on conflict (id) do update set nom = excluded.nom, prime = excluded.prime, ordre = excluded.ordre;

  insert into public.atelier_jours (reparateur_id, date, venu, valide, fixe)
  select null, k::date, coalesce((v->>'venu')::boolean, false), coalesce((v->>'valide')::boolean, false), prive.n(v->>'fixe')
  from jsonb_each(e->'atelier'->'jours') j(k, v)
  on conflict (reparateur_id, date) do update set venu = excluded.venu, valide = excluded.valide, fixe = excluded.fixe;
  insert into public.atelier_lignes (ancien_id, jour_id, modele, rep, nom, prime, statut, ordre)
  select x->>'id', aj.id, coalesce(x->>'modele', ''), x->>'rep', coalesce(x->>'nom', ''), prive.n(x->>'prime'), coalesce(x->>'statut', 'ok'), o
  from jsonb_each(e->'atelier'->'jours') j(k, v)
  join public.atelier_jours aj on aj.date = k::date and aj.reparateur_id is null,
  jsonb_array_elements(v->'lignes') with ordinality a(x, o)
  on conflict (ancien_id) do update set modele = excluded.modele, rep = excluded.rep, nom = excluded.nom, prime = excluded.prime, statut = excluded.statut;

  insert into public.clients (ancien_id, client, tel, appareil, demande, afaire, echeance, statut, prix, notes, recu)
  select x->>'id', x->>'client', coalesce(x->>'tel', ''), coalesce(x->>'appareil', ''), coalesce(x->>'demande', ''), coalesce(x->>'afaire', ''),
         prive.d(x->>'echeance'), coalesce(x->>'statut', 'À faire'), coalesce(x->>'prix', ''), coalesce(x->>'notes', ''), coalesce(prive.d(x->>'recu'), current_date)
  from jsonb_array_elements(e->'clients') x
  on conflict (ancien_id) do update set client = excluded.client, tel = excluded.tel, appareil = excluded.appareil, demande = excluded.demande,
    afaire = excluded.afaire, echeance = excluded.echeance, statut = excluded.statut, prix = excluded.prix, notes = excluded.notes, recu = excluded.recu;

  insert into public.colis (ancien_id, nom, tel, statut, note, date)
  select x->>'id', x->>'nom', coalesce(x->>'tel', ''), coalesce(x->>'statut', 'À appeler'), coalesce(x->>'note', ''), coalesce(prive.d(x->>'date'), current_date)
  from jsonb_array_elements(e->'colis') x
  on conflict (ancien_id) do update set nom = excluded.nom, tel = excluded.tel, statut = excluded.statut, note = excluded.note, date = excluded.date;

  insert into public.stag_jours (jour, titre)
  select (x->>'d')::date, coalesce(x->>'titre', '') from jsonb_array_elements(e->'stagiaires'->'jours') x
  on conflict (jour) do update set titre = excluded.titre;
  insert into public.stag_taches (ancien_id, jour, texte, qui, ordre)
  select x->>'id', null, x->>'t', coalesce(x->>'qui', 'Les deux'), o from jsonb_array_elements(e->'stagiaires'->'routine') with ordinality a(x, o)
  union all
  select x->>'id', (j->>'d')::date, x->>'t', coalesce(x->>'qui', 'Les deux'), o
  from jsonb_array_elements(e->'stagiaires'->'jours') j, jsonb_array_elements(j->'taches') with ordinality a(x, o)
  on conflict (jour, ancien_id) do update set texte = excluded.texte, qui = excluded.qui, ordre = excluded.ordre;
  insert into public.stag_coches (jour, tache_id)
  select split_part(k, '|', 1)::date, t.id
  from jsonb_each(e->'stagiaires'->'fait') f(k, v)
  join lateral (select id from public.stag_taches s where s.ancien_id = split_part(k, '|', 2)
                and (s.jour = split_part(k, '|', 1)::date or s.jour is null) order by s.jour nulls last limit 1) t on true
  where v = 'true'::jsonb
  on conflict do nothing;

  insert into public.ventes (ancien_id, date, quoi, type, marge)
  select x->>'id', coalesce(prive.d(x->>'date'), current_date), coalesce(x->>'quoi', ''), coalesce(x->>'type', 'Autre'), prive.n(x->>'marge')
  from jsonb_array_elements(e->'vendeur'->'ventes') x
  on conflict (ancien_id) do update set date = excluded.date, quoi = excluded.quoi, type = excluded.type, marge = excluded.marge;
  insert into public.rachats (ancien_id, date, modele, qui, prix, plafond, statut, revente, date_vente)
  select x->>'id', coalesce(prive.d(x->>'date'), current_date), x->>'modele', coalesce(x->>'qui', ''), prive.n(x->>'prix'), prive.n(x->>'plafond'),
         coalesce(x->>'statut', 'stock'), prive.n(x->>'revente'), prive.d(x->>'dateVente')
  from jsonb_array_elements(e->'vendeur'->'rachats') x
  on conflict (ancien_id) do update set date = excluded.date, modele = excluded.modele, qui = excluded.qui, prix = excluded.prix, plafond = excluded.plafond,
    statut = excluded.statut, revente = excluded.revente, date_vente = excluded.date_vente;

  insert into public.fournisseurs (ancien_id, nom, rayon, prix, qualite, fiab, repere, note, contact, ordre)
  select x->>'id', x->>'nom', coalesce(x->>'rayon', 'Viande'), prive.n(x->>'prix'), prive.n(x->>'qualite'), prive.n(x->>'fiab'),
         coalesce(x->>'repere', ''), coalesce(x->>'note', ''), coalesce(x->>'contact', ''), o
  from jsonb_array_elements(e->'marche'->'fours') with ordinality a(x, o)
  on conflict (ancien_id) do update set nom = excluded.nom, rayon = excluded.rayon, prix = excluded.prix, qualite = excluded.qualite, fiab = excluded.fiab,
    repere = excluded.repere, note = excluded.note, contact = excluded.contact, ordre = excluded.ordre;
  insert into public.produits (ancien_id, nom, rayon, fournisseur_id, four_nom, pa, pv, stock, u, ordre)
  select x->>'id', x->>'nom', coalesce(x->>'rayon', 'Viande'), (select f.id from public.fournisseurs f where f.nom = x->>'four' limit 1),
         coalesce(x->>'four', 'Autre'), prive.n(x->>'pa'), prive.n(x->>'pv'), prive.n(x->>'stock'), coalesce(x->>'u', 'kg'), o
  from jsonb_array_elements(e->'marche'->'produits') with ordinality a(x, o)
  on conflict (ancien_id) do update set nom = excluded.nom, rayon = excluded.rayon, fournisseur_id = excluded.fournisseur_id, four_nom = excluded.four_nom,
    pa = excluded.pa, pv = excluded.pv, stock = excluded.stock, u = excluded.u, ordre = excluded.ordre;
  insert into public.factures (ancien_id, fournisseur_id, four_nom, num, date, montant, paye, note)
  select x->>'id', (select f.id from public.fournisseurs f where f.nom = x->>'four' limit 1), coalesce(x->>'four', 'Autre'), coalesce(x->>'num', ''),
         prive.d(x->>'date'), prive.n(x->>'montant'), coalesce((x->>'paye')::boolean, false), coalesce(x->>'note', '')
  from jsonb_array_elements(e->'marche'->'factures') x
  on conflict (ancien_id) do update set fournisseur_id = excluded.fournisseur_id, four_nom = excluded.four_nom, num = excluded.num, date = excluded.date,
    montant = excluded.montant, paye = excluded.paye, note = excluded.note;
  insert into public.courses (ancien_id, texte, fait)
  select x->>'id', x->>'t', coalesce((x->>'fait')::boolean, false) from jsonb_array_elements(e->'marche'->'courses') x
  on conflict (ancien_id) do update set texte = excluded.texte, fait = excluded.fait;
  insert into public.ventes_rayon (date, rayon, montant)
  select k::date, r, prive.n(m) from jsonb_each(e->'marche'->'ventes') j(k, v), jsonb_each_text(v) rr(r, m)
  on conflict (date, rayon) do update set montant = excluded.montant;

  insert into public.planning_equipe (ancien_id, nom, poste, note, ordre)
  select x->>'id', x->>'nom', coalesce(x->>'poste', 'Autre'), coalesce(x->>'note', ''), o
  from jsonb_array_elements(e->'planning'->'equipe') with ordinality a(x, o)
  on conflict (ancien_id) do update set nom = excluded.nom, poste = excluded.poste, note = excluded.note, ordre = excluded.ordre;
  insert into public.planning_creneaux (personne_id, jour, code)
  select p.id, jr::int, c from jsonb_each(e->'planning'->'semaine') s(pid, v)
  join public.planning_equipe p on p.ancien_id = pid, jsonb_each_text(v) cc(jr, c) where c <> ''
  on conflict (personne_id, jour) do update set code = excluded.code;

  insert into public.releves (date, ca, clients)
  select k::date, prive.n(v->>'ca'), prive.n(v->>'clients') from jsonb_each(e->'martin'->'releves') j(k, v)
  on conflict (date) do update set ca = excluded.ca, clients = excluded.clients;

  insert into public.plan_semaines (plan, ancien_id, nom, dates, debut, fin, prio, ordre)
  select pl, x->>'id', x->>'nom', coalesce(x->>'dates', ''), prive.d(x->>'from'), prive.d(x->>'to'), coalesce(x->>'prio', ''), o
  from (values ('martin', g->'semaines'), ('cap', g->'capSemaines')) p(pl, arr), jsonb_array_elements(arr) with ordinality a(x, o)
  on conflict (plan, ancien_id) do update set nom = excluded.nom, dates = excluded.dates, debut = excluded.debut, fin = excluded.fin, prio = excluded.prio, ordre = excluded.ordre;
  insert into public.plan_taches (plan, ancien_id, semaine_id, texte, ordre, fait)
  select pl, t->>0, ps.id, t->>1, o, coalesce((faits->>(t->>0))::boolean, false)
  from (values ('martin', g->'semaines', e->'martin'->'plan'), ('cap', g->'capSemaines', e->'cap'->'fait')) p(pl, arr, faits) cross join lateral jsonb_array_elements(arr) x
  join public.plan_semaines ps on ps.plan = pl and ps.ancien_id = x->>'id',
       jsonb_array_elements(x->'taches') with ordinality a(t, o)
  on conflict (plan, ancien_id) do update set semaine_id = excluded.semaine_id, texte = excluded.texte, ordre = excluded.ordre, fait = excluded.fait;

  insert into public.vehicules (ancien_id, nom, cat, detail, prix, etat, note, ordre)
  select x->>'id', x->>'nom', coalesce(x->>'cat', 'Ajoutés'), coalesce(x->>'detail', ''), coalesce(x->>'prix', ''), coalesce(x->>'etat', 'À préciser'), coalesce(x->>'note', ''), o
  from jsonb_array_elements(e->'location'->'flotte') with ordinality a(x, o)
  on conflict (ancien_id) do update set nom = excluded.nom, cat = excluded.cat, detail = excluded.detail, prix = excluded.prix, etat = excluded.etat, note = excluded.note, ordre = excluded.ordre;
  insert into public.reservations (ancien_id, vehicule_id, veh_nom, client, debut, fin, montant, paye)
  select x->>'id', (select v.id from public.vehicules v where v.nom = x->>'veh' limit 1), coalesce(x->>'veh', ''), x->>'client',
         prive.d(x->>'debut'), prive.d(x->>'fin'), prive.n(x->>'montant'), coalesce((x->>'paye')::boolean, false)
  from jsonb_array_elements(e->'location'->'resas') x
  on conflict (ancien_id) do update set vehicule_id = excluded.vehicule_id, veh_nom = excluded.veh_nom, client = excluded.client, debut = excluded.debut,
    fin = excluded.fin, montant = excluded.montant, paye = excluded.paye;

  insert into public.previsions (espace, scenario, ca, marge, charges, part)
  select k, sc, prive.n(v->sc->>'ca'), prive.n(v->sc->>'marge'), prive.n(v->sc->>'charges'), prive.n(v->sc->>'part')
  from jsonb_each(e->'prev') j(k, v), (values ('reel'), ('cible')) s(sc)
  on conflict (espace, scenario) do update set ca = excluded.ca, marge = excluded.marge, charges = excluded.charges, part = excluded.part;
  insert into public.previsions_notes (espace, note)
  select k, coalesce(v->>'note', '') from jsonb_each(e->'prev') j(k, v)
  on conflict (espace) do update set note = excluded.note;
end $$;
revoke all on function prive.migrer(jsonb, jsonb) from public, authenticated, anon;
