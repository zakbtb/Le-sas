# Suite des retouches du moteur : Paramètres, Stock, Inventaire. Lu par porter.py (rep et s viennent de lui).
rep("'gcs-stock':pStock,'gcs-tarifs':pTarifs,", "'gcs-stock':pStockSoc,'gcs-tarifs':pTarifs,")
rep("    tuile({vers:'gcs-stock',nom:'Stock',texte:'Catalogue de 698 articles prêt pour Tilko, à compléter.',tag:'En cours'}),\n    tuileTarifs()\n  ])];",
    "    tuileStock('gcs'),\n    tuileTel(),\n    tuileTarifs(),\n    tuileInv('gcs'),\n    tuileParam('gcs')\n  ])];")
rep("    tuile({vers:'marche-boutique',nom:'Boutique',", "    tuileInv('marche'),\n    tuileParam('marche'),\n    tuile({vers:'marche-boutique',nom:'Boutique',")
rep("    tuile({vers:'martin',nom:'Stock et commandes',texte:'À construire ensemble.',tag:'À brancher'})", "    tuileStock('martin'),\n    tuileInv('martin'),\n    tuileParam('martin')")
rep("v==='perso-vehicules'||", "v==='perso-vehicules'||v==='martin-stock'||/^(gcs|marche|martin)-(parametres|inventaire)$/.test(v)||")
rep("  else if(/-taches$/.test(vue))",
    "  else if(/-parametres$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pParametres())));\n"
    "  else if(/-inventaire$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pInventaire())));\n"
    "  else if(vue==='martin-stock')blocs.push(h('div',{class:'panel'},enrichir(vue,pStockSoc())));\n"
    "  else if(/-taches$/.test(vue))")
rep("'gcs-stock':'Stock','gcs-tarifs':'Tarifs',",
    "'gcs-stock':'Stock','gcs-tarifs':'Tarifs','gcs-parametres':'Paramètres GCS','gcs-inventaire':'Inventaire GCS','marche-parametres':'Paramètres Marché','marche-inventaire':'Inventaire Marché','martin-stock':'Stock Martin Market','martin-parametres':'Paramètres Martin Market','martin-inventaire':'Inventaire Martin Market',")
rep("h('p',{class:'accroche',text:'« Bonjour, Zakarya de GCS à Montpellier. Je répare les téléphones des entreprises : je passe les récupérer, je les rends sous 24 heures, avec un téléphone de prêt. Vous avez combien de téléphones dans l\\'équipe ? »'})",
    "h('p',{class:'accroche',text:accrocheGcs()})")
rep("h('ul',{class:'offre'},['Demande la personne qui gère les téléphones de l\\'équipe.','Prix du site, collecte et retour offerts dès 2 téléphones.','Une seule facture en fin de mois, téléphone de prêt inclus.','S\\'il hésite : moins 10 % à partir de 5 réparations dans le mois.','Propose un diagnostic gratuit de tous leurs téléphones, sur place.'].map(",
    "h('ul',{class:'offre'},offreGcs().map(")
rep("blocs.push(h('div',{class:'regles'},[h('p',{},[h('b',{text:'Retour garantie : '}),'refait sans prime.']),h('p',{},[h('b',{text:'Non réparé : '}),'pas de prime.']),h('p',{},[h('b',{text:'Barème : '}),'proposition de départ, pas encore validée avec le réparateur.'])]));",
    "blocs.push(blocRegles());")

# Page Agents (patron seulement)
rep("  if(v==='equipe'||v==='journal')return ctx.patron;", "  if(v==='equipe'||v==='journal'||v==='agents')return ctx.patron;")
rep("function vueValide0(v){return v==='equipe'||", "function vueValide0(v){return v==='agents'||v==='equipe'||")
rep("  else if(vue==='journal')blocs.push(h('div',{class:'panel'},pJournal()));", "  else if(vue==='journal')blocs.push(h('div',{class:'panel'},pJournal()));\n  else if(vue==='agents')blocs.push(h('div',{class:'panel'},pAgents()));")
rep("['journal','Journal'],['compte',ctx.profil.nom]]", "['journal','Journal'],['agents','Agents'],['compte',ctx.profil.nom]]")
rep("if(esp==='equipe'||esp==='journal'||esp==='compte'){", "if(esp==='equipe'||esp==='journal'||esp==='compte'||esp==='agents'){")
rep("{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte'}[esp]", "{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte',agents:'Agents'}[esp]")

# Page Jarvis (toute personne qui a au moins un des trois magasins)
rep("  if(v==='compte'||v==='evolution')return true;", "  if(v==='compte'||v==='evolution')return true;\n  if(v==='jarvis')return mesMags().length>0;")
rep("function vueValide0(v){return v==='agents'||", "function vueValide0(v){return v==='agents'||v==='jarvis'||")
rep("  else if(vue==='agents')blocs.push(h('div',{class:'panel'},pAgents()));", "  else if(vue==='agents')blocs.push(h('div',{class:'panel'},pAgents()));\n  else if(vue==='jarvis')blocs.push(h('div',{class:'panel'},pJarvis()));")
rep("['journal','Journal'],['agents','Agents'],['compte',ctx.profil.nom]]", "['jarvis','Jarvis'],['journal','Journal'],['agents','Agents'],['compte',ctx.profil.nom]]")
rep("if(esp==='equipe'||esp==='journal'||esp==='compte'||esp==='agents'){", "if(esp==='equipe'||esp==='journal'||esp==='compte'||esp==='agents'||esp==='jarvis'){")
rep("{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte',agents:'Agents'}[esp]", "{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte',agents:'Agents',jarvis:'Jarvis'}[esp]")

# Prévisionnel : « Si je fais tout » devient « Haut » partout
s = s.replace("text:'Si je fais tout'", "text:'Haut'")

# Page Téléphones de GCS
rep("'gcs-stock':pStockSoc,'gcs-tarifs':pTarifs,", "'gcs-stock':pStockSoc,'gcs-telephones':pTelephones,'gcs-tarifs':pTarifs,")
rep("/^gcs-(jour|fond|appels|stats|stock|atelier|tarifs)$/.test(v)", "/^gcs-(jour|fond|appels|stats|stock|atelier|tarifs|telephones)$/.test(v)")
rep("'gcs-stock':'Stock','gcs-tarifs':'Tarifs','gcs-parametres'", "'gcs-stock':'Stock','gcs-telephones':'Téléphones','gcs-tarifs':'Tarifs','gcs-parametres'")
