-- Liste de prix de GCS. Déjà appliquée dans la base le 7 décembre 2026
-- (migration « gcs_tarifs_liste_de_prix »). Ce fichier la range dans le dépôt, sans rien changer.

create table public.gcs_tarifs (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  famille text not null default 'Accessoire',
  pa numeric,
  pv numeric,
  prime numeric not null default 0,
  statut text not null default 'en place',
  note text,
  ordre integer not null default 0,
  cree_par uuid,
  cree_le timestamptz not null default now(),
  modifie_par uuid,
  modifie_le timestamptz
);
comment on table public.gcs_tarifs is 'Liste de prix unique de GCS : prix d''achat (pa), prix de vente TTC (pv), prime du vendeur. pa vide = prix d''achat pas encore donné.';

insert into public.gcs_tarifs (nom, famille, pa, pv, prime, statut, note, ordre) values
 ('Hydrogel transparent', 'Hydrogel', 1.20, 14.90, 3, 'en place', '50 hydrogels pour environ 60 €', 10),
 ('Hydrogel anti-espion', 'Hydrogel', 1.20, 19.90, 4, 'en place', '50 hydrogels pour environ 60 €', 11),
 ('Coque', 'Coque', 2, 9.90, 0, 'en place', 'Prix d''achat moyen. Prime à décider.', 20),
 ('Carte SIM Free', 'Carte SIM', 3.50, 10, 1.50, 'en place', '200 Go, SMS et MMS illimités', 30),
 ('Carte SIM Orange', 'Carte SIM', 6, 10, 0.75, 'en place', null, 31),
 ('Carte SIM autre', 'Carte SIM', 4.50, 10, 0.75, 'en place', 'Achetée entre 4 et 5 €', 32),
 ('Chargeur', 'Chargeur', null, 14.90, 0, 'à confirmer', 'Achat entre 2 et 5 € : quel modèle ? Prix du site pour le Samsung 15W.', 40),
 ('Batterie externe petite', 'Batterie externe', null, 15, 0, 'à confirmer', 'Prix d''achat à retrouver', 50),
 ('Batterie externe grande', 'Batterie externe', null, 20, 0, 'à confirmer', 'Prix d''achat à retrouver', 51),
 ('Pack Écran neuf (transparent)', 'Pack', 3.20, 20, 3, 'en place', 'Coque + hydrogel transparent. 24,80 € pris séparément.', 60),
 ('Pack Écran neuf (anti-espion)', 'Pack', 3.20, 25, 4, 'proposition', 'Coque + hydrogel anti-espion. 29,80 € pris séparément.', 61),
 ('Pack Nouveau téléphone', 'Pack', null, 39, 4.50, 'proposition', 'SIM Free + hydrogel + coque + chargeur. 49,70 € pris séparément. Chargeur à choisir.', 62),
 ('Client amené', 'Prime', null, null, 5, 'en place', 'Payée au jeune quand le client a payé', 70);

alter table public.gcs_tarifs enable row level security;
create policy voir on public.gcs_tarifs for select using ((select prive.tout('gcs-stock'::text, 2)));
create policy ajouter on public.gcs_tarifs for insert with check ((select prive.tout('gcs-stock'::text, 2)));
create policy modifier on public.gcs_tarifs for update using ((select prive.tout('gcs-stock'::text, 2))) with check ((select prive.tout('gcs-stock'::text, 2)));
create policy supprimer on public.gcs_tarifs for delete using ((select prive.tout('gcs-stock'::text, 2)));
revoke all on public.gcs_tarifs from anon;

create trigger b_marque before insert or update on public.gcs_tarifs for each row execute function prive.marque();
create trigger c_journal after insert or update or delete on public.gcs_tarifs for each row execute function prive.journalise();
