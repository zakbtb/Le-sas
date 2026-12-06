-- Pages et rôles de départ.
insert into public.pages (id, espace, nom, ordre) values
 ('previsions','zak','Prévisionnel',1),
 ('gcs-jour','gcs','Aujourd''hui',10),('gcs-appels','gcs','Appels pros',11),('gcs-atelier','gcs','Atelier',12),('gcs-fond','gcs','Améliorer GCS',13),
 ('gcs-stats','gcs','Stats',14),('gcs-clients','gcs','Clients',15),('gcs-colis','gcs','Colis',16),('gcs-stagiaires','gcs','Stagiaires',17),
 ('gcs-vendeur','gcs','Vendeur',18),('gcs-rachats','gcs','Rachats',19),('gcs-stock','gcs','Stock',20),
 ('marche-fours','marche','Fournisseurs',30),('marche-produits','marche','Produits',31),('marche-achats','marche','Achats',32),('marche-argent','marche','Argent',33),
 ('marche-boutique','marche','Boutique',34),('marche-planning','marche','Planning',35),('marche-taches','marche','Tâches',36),
 ('martin-releve','martin','Relevé du soir',40),('martin-plan','martin','Les six semaines',41),('martin-taches','martin','Tâches',42),
 ('location-flotte','location','Flotte',50),('location-resas','location','Réservations',51),('location-taches','location','Tâches',52),
 ('perso-taches','perso','Tâches',60),('perso-cap','perso','Cap 31 décembre',61),
 ('equipe','zak','Équipe et droits',70),('journal','zak','Journal',71);

insert into public.roles (id, nom, description, systeme) values
 ('patron','Patron','Tout, partout.',true),
 ('stagiaire','Stagiaire','Sa page du jour, Clients et Colis.',false),
 ('vendeur','Vendeur','Ses ventes, ses rachats, Clients.',false),
 ('reparateur','Réparateur','Ses réparations et sa paie. Stock en lecture.',false),
 ('gerant-gcs','Gérant GCS','Tout GCS, sans le Prévisionnel.',false),
 ('gerant-marche','Gérant Marché','Tout le Marché, sans l''Argent ni le Prévisionnel.',false),
 ('gerant-martin','Gérant Martin Market','Tout Martin Market, sans le Prévisionnel.',false),
 ('gerant-location','Gérant Location','Toute la Location, sans le Prévisionnel.',false),
 ('employe-marche','Employé du Marché','Planning en lecture, ses tâches à cocher.',false);

insert into public.roles_droits (role_id, page_id, niveau, portee) values
 ('stagiaire','gcs-stagiaires',2,'moi'),('stagiaire','gcs-clients',2,'tout'),('stagiaire','gcs-colis',2,'tout'),
 ('vendeur','gcs-vendeur',2,'moi'),('vendeur','gcs-rachats',2,'moi'),('vendeur','gcs-clients',2,'tout'),
 ('reparateur','gcs-atelier',2,'moi'),('reparateur','gcs-stock',1,'tout'),
 ('employe-marche','marche-planning',1,'tout'),('employe-marche','marche-taches',2,'moi');
insert into public.roles_droits (role_id, page_id, niveau, portee)
 select 'gerant-' || espace, id, 2, 'tout' from public.pages where espace in ('gcs','marche','martin','location') and id <> 'marche-argent';
