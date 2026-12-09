"""Transforme le code de l'ancien sas (sas.js) en moteur de l'application.
Usage : python3 -I scripts/porter.py source/sas.js source/logos.html moteur/extra.js moteur/"""
import sys, re, json
src, logos, extra, out = sys.argv[1:5]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)

def bloc(debut, fin, par):
    global s
    i, j = s.index(debut), s.index(fin)
    assert i < j
    s = s[:i] + par + s[j:]

rep("(function(){\n'use strict';", "export function demarrer(ctx){\n'use strict';")
rep("var app=document.getElementById('app');", "var app=ctx.app;")
rep("var etat=JSON.parse(document.getElementById('etat').textContent);", "var etat=ctx.etat;")
rep("var LOGOS=document.getElementById('logos').innerHTML;", "var LOGOSDIV=document.createElement('div');LOGOSDIV.innerHTML=ctx.logos;")
rep("document.querySelector('#logos [data-l=\"'+e+'\"]')", "LOGOSDIV.querySelector('[data-l=\"'+e+'\"]')")
rep("var POLICES=document.getElementById('polices').getAttribute('href');", "")
rep("var GRAINE=JSON.parse(document.getElementById('graine').textContent);", "var GRAINE=ctx.graine;")
i = s.index("function semer(){"); j = s.index("\n", s.index("semer();", i))
s = s[:i] + "@@DROITS@@" + s[j:]
rep("function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}", "function id(){return crypto.randomUUID()}")

DROITS = r"""
/* ---------- droits ---------- */
function niv(p){return ctx.niveau(p)}
function tout(p){return ctx.tout(p)}
function pageTache(esp,type){return esp==='gcs'?(type==='fond'?'gcs-fond':'gcs-jour'):esp+'-taches'}
function permis(v){
  if(v==='accueil')return true;
  if(v==='equipe'||v==='journal')return ctx.patron;
  if(v==='compte')return true;
  if(/^(gcs|marche|martin|location|perso)$/.test(v))return ctx.patron||ctx.pages.some(function(p){return p.split('-')[0]===v&&niv(p)>0});
  return niv(v)>0;
}"""
s = s.replace("@@DROITS@@", DROITS)

rep("function vueValide(v){return ", "function vueValide(v){return permis(v)&&vueValide0(v)}\nfunction vueValide0(v){return v==='equipe'||v==='journal'||v==='compte'||")

bloc("/* ---------- enregistrement ---------- */", "function aller(v){", r"""/* ---------- enregistrement ---------- */
function statut(t){var e=document.getElementById('statut');if(e)e.textContent=t}
function enSaisie(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='checkbox'}
function sauver(){ctx.sauver(etat)}
function change(){sauver();rendre()}
if(!vueValide(vue))vue='accueil';

""")
rep("function aller(v){\n  vue=v;", "function aller(v){\n  if(!vueValide(v))v='accueil';\n  vue=v;")

# atelier : une feuille par réparateur
rep("var A=function(){return etat.atelier};", "var repSel=ctx.repDefaut(etat);\nvar A=function(){var a=etat.atelier;a.jours=a.parRep[repSel]||(a.parRep[repSel]={});return a};\nvar moiRep=!tout('gcs-atelier');")
rep("text:'Paie du réparateur, ce jour'", "text:moiRep?'Ta paie, ce jour':'Paie du réparateur, ce jour'")
rep("document.createTextNode('Prime pour lui : ')", "document.createTextNode(moiRep?'Prime pour toi : ':'Prime pour lui : ')")
rep("h('h2',{text:'Sa semaine'})", "h('h2',{text:moiRep?'Ta semaine':'Sa semaine'})")
rep("function primesTel(){\n", "function primesTel(){\n  if(moiRep)return null;\n")
rep("function pAtelier(){\n  var j=A().jours[jour],p=paie(j),bloque=!!(j&&j.valide),d=deCle(jour),blocs=[];",
    "function pAtelier(){\n  var j=A().jours[jour],p=paie(j),bloque=!!(j&&j.valide),d=deCle(jour),blocs=[];\n  if(!moiRep&&ctx.reparateurs().length){var cs=h('select',{class:'in','aria-label':'Réparateur'},[h('option',{value:'',text:'Réparateur sans compte'})].concat(ctx.reparateurs().map(function(r){return h('option',{value:r.id,text:r.nom})})));cs.value=repSel;cs.addEventListener('change',function(){repSel=cs.value;rendre()});blocs.push(h('label',{class:'card form'},['Feuille de',cs]))}")

# cadre : pages en plus, menus selon les droits, lecture seule
rep("  else if(BIENTOT[vue])blocs=blocs.concat(bientot(vue));", "  else if(BIENTOT[vue])blocs=blocs.concat(bientot(vue));\n  else if(vue==='equipe')blocs.push(h('div',{class:'panel'},pEquipe()));\n  else if(vue==='journal')blocs.push(h('div',{class:'panel'},pJournal()));\n  else if(vue==='compte')blocs.push(h('div',{class:'panel'},pCompte()));")
rep("  document.documentElement.setAttribute('data-th',MARQUES.indexOf(esp)>=0?esp:'zak');", "  if(!vueValide(vue)){vue='accueil';esp=''}\n  document.documentElement.setAttribute('data-th',MARQUES.indexOf(esp)>=0?esp:'zak');")
rep("  blocs.forEach(function(b){app.appendChild(b)});\n}", "  blocs.forEach(function(b){app.appendChild(b)});\n  if(vue.indexOf('-')>0&&niv(vue)===1&&!ctx.patron)Array.prototype.forEach.call(app.querySelectorAll('.panel input,.panel select,.panel textarea,.panel button.btn,.panel button.x,.panel .seg button,.panel .etoiles button'),function(e){if(!e.closest('.libre'))e.disabled=true});\n  if(LISTE_PAGE[vue])appliqueFiltre();\n  ctx.rendu&&ctx.rendu(vue);\n}")
rep("[h('button',{type:'button',text:'Accueil','aria-current':String(vue==='accueil'),onclick:function(){aller('accueil')}})].concat(ESPACES.map(function(e){",
    "[h('button',{type:'button',text:'Accueil','aria-current':String(vue==='accueil'),onclick:function(){aller('accueil')}})].concat(ESPACES.filter(function(e){return permis(e[0])}).map(function(e){")
rep(".concat([h('button',{type:'button',text:'Prévisionnel','aria-current':String(vue==='previsions'),onclick:function(){aller('previsions')}})]));",
    ".concat([['previsions','Prévisionnel'],['equipe','Équipe'],['journal','Journal'],['compte',ctx.profil.nom]].filter(function(x){return permis(x[0])}).map(function(x){return h('button',{type:'button',text:x[1],'aria-current':String(vue===x[0]),onclick:function(){aller(x[0])}})})));")
rep("  var haut=h('div',{class:'haut'},[]);\n  if(vue==='accueil'){", "  var haut=h('div',{class:'haut'},[]);\n  if(esp==='equipe'||esp==='journal'||esp==='compte'){haut.appendChild(h('button',{class:'retour',type:'button','aria-label':'Retour',text:'‹',onclick:function(){aller('accueil')}}));haut.appendChild(h('h1',{class:'sas',text:{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte'}[esp]}))}\n  else if(vue==='accueil'){")
rep("function tuile(o){\n", "function tuile(o){\n  if(o.vers&&!permis(o.vers))return null;\n")
rep("h('div',{class:'deux bas'},[cartePrev(),", "h('div',{class:'deux bas'},[permis('previsions')?cartePrev():null,")

# tâches : on ne peut que cocher sans le droit « tout » ; le patron donne une tâche à quelqu'un
rep("function ligneTache(t,avecEsp){\n  var o=outilPour(t);", "function ligneTache(t,avecEsp){\n  var el=ligneTache0(t,avecEsp);\n  if(ctx.patron&&ctx.equipe().length){var s=h('select',{class:'in','aria-label':'Donner cette tâche à'},[h('option',{value:'',text:'Donnée à : personne'})].concat(ctx.equipe().map(function(p){return h('option',{value:p.id,text:'Donnée à : '+p.nom})})));s.value=t.assigne||'';s.style.flexBasis='100%';s.addEventListener('change',function(){t.assigne=s.value||null;change()});el.appendChild(s)}\n  return el;\n}\nfunction ligneTache0(t,avecEsp){\n  var o=outilPour(t), T=tout(pageTache(t.esp,t.type));")
rep("    h('button',{class:'imp',type:'button',text:IMP[t.imp],", "    !T?null:h('button',{class:'imp',type:'button',text:IMP[t.imp],")
rep("    h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+t.t,onclick:function(){etat.taches=", "    !T?null:h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+t.t,onclick:function(){etat.taches=")
rep("    h('button',{class:'outil2',type:'button',", "    !T?null:h('button',{class:'outil2',type:'button',")
rep("    (o&&o!==vue)?h('button',{class:'outil',", "    (o&&o!==vue&&permis(o))?h('button',{class:'outil',")
rep("function ajoutTache(esp,type,ph,choixEsp){\n", "function ajoutTache(esp,type,ph,choixEsp){\n  var espOk=ESPACES.filter(function(e){return tout(pageTache(e[0],type))});\n  if(choixEsp){if(!espOk.length)return null;if(!espOk.some(function(e){return e[0]===esp}))esp=espOk[0][0]}else if(!tout(pageTache(esp,type)))return null;\n")
rep("var sel=choixEsp?selectDe(ESPACES.map(function(e){return e[1]}),NOMS[esp],'Espace'):null;", "var sel=choixEsp?selectDe(espOk.map(function(e){return e[1]}),NOMS[esp],'Espace'):null;")

# stagiaires : chacun coche, seul le patron ajoute ou supprime
rep("var QUI=['Les deux','Moussa','Samy'], jourStag=null;", "var QUI=['Les deux','Moussa','Samy'], jourStag=null, toutStag=tout('gcs-stagiaires');\nctx.alias().forEach(function(a){if(QUI.indexOf(a)<0)QUI.push(a)});")
rep("return (n||j[j.length-1]).d}", "return (n||j[j.length-1]||{d:AUJ}).d}", 2)
rep("      h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+x.t,", "      !toutStag?null:h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+x.t,")
rep("    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!txt.value.trim()){err.textContent='Écris la tâche.';return}", "    (!toutStag||!jr)?null:h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!txt.value.trim()){err.textContent='Écris la tâche.';return}")
rep("h('h2',{text:'À leur faire faire ce jour-là'})", "h('h2',{text:toutStag?'À leur faire faire ce jour-là':'À faire ce jour-là'})")
rep("text:'Moussa et Samy n\\'ont pas accès au sas : c\\'est toi qui coches. Les ventes de la journée se notent dans Vendeur.'", "text:toutStag?'Moussa et Samy cochent leurs tâches depuis leur téléphone, avec leur compte. Les ventes de la journée se notent dans Vendeur.':'Coche chaque tâche dès qu\\'elle est faite.'")

# vendeur : le vendeur voit sa marge et sa commission à lui
rep("text:'Sa commission à '+nb(VD().taux)+' % : '+eur(com(mj))+' · il te reste '+eur(mj-com(mj))", "text:tout('gcs-vendeur')?'Sa commission à '+nb(VD().taux)+' % : '+eur(com(mj))+' · il te reste '+eur(mj-com(mj)):'Ta commission à '+nb(VD().taux)+' % : '+eur(com(mj))")
rep("h('h2',{text:'Ce qu\\'il rapporte'})", "h('h2',{text:tout('gcs-vendeur')?'Ce qu\\'il rapporte':'Ce que tu gagnes'})")
rep("stat('Marge, semaine',eur(ms)),stat('Sa commission',eur(com(ms)),'semaine'),stat('Pour toi',eur(ms-com(ms)),'semaine'),", "stat('Marge, semaine',eur(ms)),stat(tout('gcs-vendeur')?'Sa commission':'Ta commission',eur(com(ms)),'semaine'),tout('gcs-vendeur')?stat('Pour toi',eur(ms-com(ms)),'semaine'):null,")
rep("stat('Marge, mois',eur(mm)),stat('Sa commission',eur(com(mm)),'mois'),stat('Pour toi',eur(mm-com(mm)),'mois')])", "stat('Marge, mois',eur(mm)),stat(tout('gcs-vendeur')?'Sa commission':'Ta commission',eur(com(mm)),'mois'),tout('gcs-vendeur')?stat('Pour toi',eur(mm-com(mm)),'mois'):null])")
rep("'Aucune tâche pour l\\'instant. Ajoute la première juste en dessous.'", "(ctx.patron?'Aucune tâche pour l\\'instant. Ajoute la première juste en dessous.':'Aucune tâche pour l\\'instant.')")
rep("placeholder:'Ce qu\\'il a vendu'", "placeholder:tout('gcs-vendeur')?'Ce qu\\'il a vendu':'Ce que tu as vendu'")
rep("  blocs.push(h('section',{class:'card'},[h('h2',{text:'Sa règle'})", "  if(tout('gcs-vendeur'))blocs.push(h('section',{class:'card'},[h('h2',{text:'Sa règle'})")

# fin : pages en plus, puis ce que le moteur rend à l'application
# période, jour de saisie, tâches partout
rep("else if(/-taches$/.test(vue))blocs.push(h('div',{class:'panel'},pTaches(esp)));", "else if(/-taches$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pTaches(esp))));")
rep("    blocs.push(h('div',{class:'panel'},p()));\n  }", "    blocs.push(h('div',{class:'panel'},enrichir(vue,p())));\n  }\n  blocs=blocs.concat(apresPage(vue,esp));")
def dans(nom, a, b, n=None):
    """remplace a par b dans le corps d'une fonction du moteur"""
    global s
    i = s.index("\nfunction " + nom + "("); j = s.index("\nfunction ", i + 5)
    corps = s[i:j]
    assert (corps.count(a) == n) if n is not None else (corps.count(a) > 0), (nom, a, corps.count(a))
    s = s[:i] + corps.replace(a, b) + s[j:]
for f in ('pVendeur', 'pReleve', 'pArgent'):
    dans(f, "AUJ", "jour")
dans('pRachats', "date:AUJ", "date:jour", 1)
dans('pRachats', "r.dateVente=r.statut==='vendu'?AUJ:''", "r.dateVente=r.statut==='vendu'?jour:''", 1)
dans('pColis', "date:AUJ", "date:jour", 1)
dans('pClients', "recu:AUJ", "recu:jour", 1)
dans('pVendeur', "text:'Marge ramenée aujourd\\'hui'", "text:jour===AUJ?'Marge ramenée aujourd\\'hui':'Marge ramenée le '+jm(jour)", 1)
dans('pVendeur', "'Aucune vente notée aujourd\\'hui.'", "(jour===AUJ?'Aucune vente notée aujourd\\'hui.':'Aucune vente notée ce jour-là.')", 1)
dans('pArgent', "text:'Aujourd\\'hui, par rayon (€)'", "text:(jour===AUJ?'Aujourd\\'hui':'Le '+jm(jour))+', par rayon (€)'", 1)
dans('pReleve', "'Note les chiffres de ce soir à la fermeture.'", "(jour===AUJ?'Note les chiffres de ce soir à la fermeture.':'Aucun chiffre noté pour le '+jm(jour)+'.')", 1)
rep("text:'Flotte Loc Prestige 34'", "text:'Flotte Prestige Loc 34'")
rep("function pFlotte(){", "function pFlotte0(){")
rep("function entete(esp){", "function entete0(esp){")
# Le jeu : carte sur l'accueil, page « Mon évolution », gain sur les tâches.
rep("function ligneTache(t,avecEsp){\n  var el=ligneTache0(t,avecEsp);", "function ligneTache1(t,avecEsp){\n  var el=ligneTache0(t,avecEsp);")
rep("  if(v==='compte')return true;", "  if(v==='compte'||v==='evolution')return true;")
rep("v==='compte'||v==='accueil'||", "v==='compte'||v==='evolution'||v==='accueil'||")
rep("  else if(vue==='compte')blocs.push(h('div',{class:'panel'},pCompte()));", "  else if(vue==='compte')blocs.push(h('div',{class:'panel'},pCompte()));\n  else if(vue==='evolution')blocs.push(h('div',{class:'panel'},pEvolution()));")
rep("[['previsions','Prévisionnel'],", "[['evolution','Mon évolution'],['previsions','Prévisionnel'],")
rep("  return [h('div',{class:'deux'},[h('div',{class:'col'},[ajoutTache('gcs',null,'Une tâche à ne pas oublier',true),prio]),g]),", "  return [carteJeu(),h('div',{class:'deux'},[h('div',{class:'col'},[ajoutTache('gcs',null,'Une tâche à ne pas oublier',true),prio]),g]),")
# Mes véhicules passent dans l'espace Perso : même page, autre liste.
rep("v==='perso-cap'||", "v==='perso-cap'||v==='perso-vehicules'||")
rep("/^gcs-(jour|fond|appels|stats|stock|atelier)$/", "/^gcs-(jour|fond|appels|stats|stock|atelier|tarifs)$/")
rep("'gcs-stock':pStock,", "'gcs-stock':pStock,'gcs-tarifs':pTarifs,")
rep("'gcs-stock':'Stock',", "'gcs-stock':'Stock','gcs-tarifs':'Tarifs',")
rep("tag:'En cours'})\n  ])];", "tag:'En cours'}),\n    tuileTarifs()\n  ])];")
rep("chiffre:eur(margeVendeurJour(AUJ)),texte:'marge ramenée aujourd\\'hui'", "chiffre:eur(gainVendeurJour(AUJ)),texte:'gagné par le vendeur aujourd\\'hui'")
import os as _os
exec(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'porter_plus.py'), encoding='utf-8').read())
rep("'location-flotte':pFlotte,", "'location-flotte':pFlotte,'perso-vehicules':pMesVehicules,")
rep("'perso-cap':'Cap 31 décembre',", "'perso-cap':'Cap 31 décembre','perso-vehicules':'Mes véhicules',")
rep("function rendre(){\n  var blocs=[];", "function rendre(){\n  var blocs=[];locEsp=vue==='perso-vehicules'?'perso':'location';")
rep("[tuileTaches('perso'),", "[tuileTaches('perso'),tuileGarage(),")
rep("['perso',/\\bcap\\b|plan/,'perso-cap'],", "['perso',/m[ée]gane|20 m|utilitaire|v[ée]hicule/,'perso-vehicules'],['perso',/\\bcap\\b|plan/,'perso-cap'],")
fin = "\nrendre();\ntry{var y=+sessionStorage.getItem(CLE+'-y');if(y){sessionStorage.removeItem(CLE+'-y');window.scrollTo(0,y)}}catch(e){}\n})();"
assert s.rstrip().endswith(fin.strip()), s[-200:]
s = s.rstrip()[:-len(fin.strip())] + "\n" + open(extra, encoding='utf-8').read() + open(extra.replace('extra.js', 'periode.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'jeu.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'menu.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'tuto.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'liens.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'parametres.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'agents.js'), encoding='utf-8').read() + open(extra.replace('extra.js', 'telephones.js'), encoding='utf-8').read() + "\nrendre();\nreturn {rendre:rendre,remplacer:function(e,g){etat=e;GRAINE=g;rendre()},enSaisie:enSaisie,statut:statut,vue:function(){return vue}};\n}\n"
import re as _re
s = _re.sub(r"etat\.location(?=\.(?:flotte|resas)\b)", "LOC()", s)
open(out + '/moteur.js', 'w', encoding='utf-8').write("/* Généré par scripts/porter.py à partir de l'ancien sas. Ne pas modifier à la main. */\n/* eslint-disable */\n// @ts-nocheck\n" + s)
# Loc Prestige devient Prestige Loc 34 : on garde le dessin d'origine et on déplace les deux mots.
L = open(logos, encoding='utf-8').read()
i = L.index('<div data-l="location">'); j = L.index('</svg>', i)
bloc_loc = L[i:j]
k = bloc_loc.index('<!--c-->')
tete, traces = bloc_loc[:k], bloc_loc[k + 8:]
assert 'aria-label="Loc Prestige 34"' in tete and '</defs>' in tete
tete = tete.replace('aria-label="Loc Prestige 34"', 'aria-label="Prestige Loc 34"').replace('</defs>',
    '<clipPath id="pl-h"><rect x="254" y="698" width="1540" height="302"/></clipPath><clipPath id="pl-l"><rect x="254" y="1000" width="500" height="200"/></clipPath>'
    '<clipPath id="pl-p"><rect x="754" y="1000" width="1040" height="200"/></clipPath><clipPath id="pl-b"><rect x="254" y="1200" width="1540" height="138"/></clipPath>'
    '<g id="pl-t">' + traces + '</g></defs>')
neuf = (tete + '<use href="#pl-t" clip-path="url(#pl-h)"/><g transform="translate(-468)"><use href="#pl-t" clip-path="url(#pl-p)"/></g>'
        '<g transform="translate(1066)"><use href="#pl-t" clip-path="url(#pl-l)"/></g><use href="#pl-t" clip-path="url(#pl-b)"/>')
L = L[:i] + neuf + L[j:]
open(out + '/logos.js', 'w', encoding='utf-8').write("/* Logos repris de l'ancien sas. */\nexport const LOGOS = " + json.dumps(L, ensure_ascii=False) + ";\n")
print('moteur', len(s))
