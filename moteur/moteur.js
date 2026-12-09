/* Généré par scripts/porter.py à partir de l'ancien sas. Ne pas modifier à la main. */
/* eslint-disable */
// @ts-nocheck
export function demarrer(ctx){
'use strict';
var TITRE='Le sas de Zak';
var CLE='sas-zak-v1';
var MODELES=[["iPhone 18 Pro Max",2026],["iPhone 18 Pro",2026],["iPhone 17e",2026],["iPhone 17 Pro Max",2025],["iPhone 17 Pro",2025],["iPhone Air",2025],["iPhone 17",2025],["iPhone 16 Pro Max",2024],["iPhone 16 Pro",2024],["iPhone 16 Plus",2024],["iPhone 16",2024],["iPhone 16e",2025],["iPhone 15 Pro Max",2023],["iPhone 15 Pro",2023],["iPhone 15 Plus",2023],["iPhone 15",2023],["iPhone 14 Pro Max",2022],["iPhone 14 Pro",2022],["iPhone 14 Plus",2022],["iPhone 14",2022],["iPhone 13 Pro Max",2021],["iPhone 13 Pro",2021],["iPhone 13",2021],["iPhone 13 mini",2021],["iPhone 12 Pro Max",2020],["iPhone 12 Pro",2020],["iPhone 12",2020],["iPhone 12 mini",2020],["iPhone 11 Pro Max",2019],["iPhone 11 Pro",2019],["iPhone 11",2019],["iPhone XS Max",2018],["iPhone XS",2018],["iPhone XR",2018],["iPhone X",2017],["iPhone SE (2022)",2022],["iPhone SE (2020)",2020],["iPhone 8 Plus",2017],["iPhone 8",2017]];
var STATUTS=[['a','À appeler'],['nr','Pas de réponse'],['rap','À rappeler'],['int','Intéressé'],['rdv','Rendez-vous pris'],['cli','Client signé'],['non','Pas intéressé']];
var FILTRES=[['tout','Toutes'],['a','À appeler'],['rap','À rappeler'],['chaud','Intéressés']];
var ESPACES=[['gcs','GCS'],['marche','Marché de Saint-Martin'],['martin','Martin Market'],['location','Location'],['perso','Perso']];
var BIENTOT={
  perso:{nom:'Perso',txt:'Ton pilotage à toi. Les widgets sont à choisir ensemble.',pts:['Classement de mes projets','Planning de la semaine']}
};

var NOMS={previsions:'Prévisionnel',gcs:'GCS',marche:'Marché de Saint-Martin',martin:'Martin Market',location:'Location',perso:'Perso'};
var RAYONS=['Viande','Volaille','Fruits et légumes','Épicerie'];
var app=ctx.app;
var etat=ctx.etat;
var LOGOSDIV=document.createElement('div');LOGOSDIV.innerHTML=ctx.logos;
function logo(e){var n=LOGOSDIV.querySelector('[data-l="'+e+'"]');return n?n.innerHTML:''}

var IMP={3:'Important',2:'Normal',1:'Peut attendre'};
var GRAINE=ctx.graine;

/* ---------- droits ---------- */
function niv(p){return ctx.niveau(p)}
function tout(p){return ctx.tout(p)}
function pageTache(esp,type){return esp==='gcs'?(type==='fond'?'gcs-fond':'gcs-jour'):esp+'-taches'}
function permis(v){
  if(v==='accueil')return true;
  if(v==='equipe'||v==='journal'||v==='agents')return ctx.patron;
  if(v==='compte'||v==='evolution')return true;
  if(v==='jarvis')return mesMags().length>0;
  if(/^(gcs|marche|martin|location|perso)$/.test(v))return ctx.patron||ctx.pages.some(function(p){return p.split('-')[0]===v&&niv(p)>0});
  return niv(v)>0;
}
var artifact, enAttente=false, minuteur=null;
var filtre='tout', recapTexte='', primesOuvertes=false, rayonF='Tous', rayonP='Tous';

function pad(n){return n<10?'0'+n:''+n}
function cle(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function deCle(k){var p=k.split('-');return new Date(+p[0],+p[1]-1,+p[2],12)}
function decale(k,n){var d=deCle(k);d.setDate(d.getDate()+n);return cle(d)}
function lundi(k){var d=deCle(k);d.setDate(d.getDate()-(d.getDay()+6)%7);return cle(d)}
function eur(n){n=Math.round(n*100)/100;return n.toLocaleString('fr-FR',{minimumFractionDigits:n%1===0?0:2,maximumFractionDigits:2})+' €'}
function nb(v){var n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?n:0}
function id(){return crypto.randomUUID()}
function jm(k){if(!k)return '';var p=k.split('-');return p[2]+'/'+p[1]}
function pl(n,s,p){return n+' '+(n>1?p:s)}

var AUJ=cle(new Date());
var jour=AUJ;
var vue='accueil';
function vueValide(v){return permis(v)&&vueValide0(v)}
function vueValide0(v){return v==='agents'||v==='jarvis'||v==='equipe'||v==='journal'||v==='compte'||v==='evolution'||v==='accueil'||v==='previsions'||v==='perso-cap'||v==='perso-vehicules'||v==='martin-stock'||/^(gcs|marche|martin)-(parametres|inventaire)$/.test(v)||v==='marche-planning'||/^gcs-(vendeur|rachats|clients|colis|stagiaires)$/.test(v)||/^(gcs|marche|martin|location|perso)$/.test(v)||/^gcs-(jour|fond|appels|stats|stock|atelier|tarifs|telephones)$/.test(v)||/^marche-(fours|produits|achats|argent|boutique)$/.test(v)||/^martin-(releve|plan)$/.test(v)||/^location-(flotte|resas)$/.test(v)||/^(marche|martin|location|perso)-taches$/.test(v)}
try{
  var hv=(location.hash||'').slice(1), sv=sessionStorage.getItem(CLE+'-vue');
  if(vueValide(hv))vue=hv;else if(sv&&vueValide(sv))vue=sv;
  var sj=sessionStorage.getItem(CLE+'-jour');if(sj&&/^\d{4}-\d\d-\d\d$/.test(sj))jour=sj;
  var sf=sessionStorage.getItem(CLE+'-filtre');if(sf)filtre=sf;
}catch(e){}

function h(tag,attrs,kids){
  var el=document.createElement(tag),k;
  for(k in attrs||{}){
    var v=attrs[k];
    if(v==null||v===false)continue;
    if(k==='text')el.textContent=v;
    else if(k==='html')el.innerHTML=v;
    else if(k.slice(0,2)==='on')el.addEventListener(k.slice(2),v);
    else if(k==='class')el.className=v;
    else if(k==='value')el.value=v;
    else if(k==='checked'||k==='open'||k==='selected')el[k]=!!v;
    else el.setAttribute(k,v===true?'':v);
  }
  (kids||[]).forEach(function(c){if(c!=null&&c!==false)el.appendChild(typeof c==='string'?document.createTextNode(c):c)});
  return el;
}

/* ---------- enregistrement ---------- */
function statut(t){var e=document.getElementById('statut');if(e)e.textContent=t}
function enSaisie(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='checkbox'}
function sauver(){ctx.sauver(etat)}
function change(){sauver();rendre()}
if(!vueValide(vue))vue='accueil';

function aller(v){
  if(!vueValide(v))v='accueil';
  vue=v;recapTexte='';
  try{sessionStorage.setItem(CLE+'-vue',v)}catch(e){}
  try{if(location.hash.slice(1)!==v)location.hash=v}catch(e){}
  rendre();window.scrollTo(0,0);
}
window.addEventListener('hashchange',function(){var v=location.hash.slice(1);if(vueValide(v)&&v!==vue){vue=v;rendre();window.scrollTo(0,0)}});

/* ---------- calculs ---------- */
var repSel=ctx.repDefaut(etat);
var A=function(){var a=etat.atelier;a.jours=a.parRep[repSel]||(a.parRep[repSel]={});return a};
var moiRep=!tout('gcs-atelier');
function paie(j){
  var r={fixe:0,primes:0,total:0,ok:0,ko:0,gar:0};
  if(!j)return r;
  if(j.venu)r.fixe=j.fixe;
  j.lignes.forEach(function(l){if(l.statut==='ok'){r.ok++;r.primes+=l.prime}else if(l.statut==='ko')r.ko++;else r.gar++});
  r.total=r.fixe+r.primes;return r;
}
function cumul(test){
  var r={ok:0,total:0,gar:0},k;
  for(k in A().jours)if(test(k)){var p=paie(A().jours[k]);r.ok+=p.ok;r.total+=p.total;r.gar+=p.gar}
  return r;
}
function semaineDe(k){var l=lundi(k),f=decale(l,6);return cumul(function(x){return x>=l&&x<=f})}
function moisDe(k){var m=k.slice(0,7);return cumul(function(x){return x.slice(0,7)===m})}
function compte(s){return etat.boites.filter(function(b){return b.statut===s}).length}
function rappelsDus(){return etat.boites.filter(function(b){return b.statut==='rap'&&b.rappel&&b.rappel<=AUJ}).length}
function tachesJour(){return etat.taches.filter(function(t){return t.type==='jour'&&(!t.fait||t.faitLe===AUJ)})}
function resteJour(){return etat.taches.filter(function(t){return t.type==='jour'&&!t.fait}).length}
function fond(){return etat.taches.filter(function(t){return t.type==='fond'})}
function pctFond(){var f=fond();if(!f.length)return 0;return Math.round(100*f.filter(function(t){return t.fait}).length/f.length)}
function anneeDe(nom){var n=String(nom).trim().toLowerCase();for(var i=0;i<MODELES.length;i++)if(MODELES[i][0].toLowerCase()===n)return MODELES[i][1];return null}
function primeDe(r){for(var i=0;i<A().primes.length;i++)if(A().primes[i].id===r)return A().primes[i];return null}
function lib(s){for(var i=0;i<STATUTS.length;i++)if(STATUTS[i][0]===s)return STATUTS[i][1];return s}

/* ---------- cadre ---------- */
function rendre(){
  var blocs=[];locEsp=vue==='perso-vehicules'?'perso':'location';
  var esp=vue==='accueil'?'':vue.split('-')[0];
  if(!vueValide(vue)){vue='accueil';esp=''}
  document.documentElement.setAttribute('data-th',MARQUES.indexOf(esp)>=0?esp:'zak');
  blocs.push(entete(esp));
  if(vue==='accueil')blocs=blocs.concat(accueil());
  else if(vue==='gcs')blocs=blocs.concat(espaceGcs());
  else if(vue==='marche')blocs=blocs.concat(espaceMarche());
  else if(vue==='martin')blocs=blocs.concat(espaceMartin());
  else if(vue==='location')blocs=blocs.concat(espaceLocation());
  else if(vue==='perso')blocs=blocs.concat(espacePerso());
  else if(vue==='previsions')blocs.push(h('div',{class:'panel'},pPrev()));
  else if(BIENTOT[vue])blocs=blocs.concat(bientot(vue));
  else if(vue==='equipe')blocs.push(h('div',{class:'panel'},pEquipe()));
  else if(vue==='journal')blocs.push(h('div',{class:'panel'},pJournal()));
  else if(vue==='agents')blocs.push(h('div',{class:'panel'},pAgents()));
  else if(vue==='jarvis')blocs.push(h('div',{class:'panel'},pJarvis()));
  else if(vue==='compte')blocs.push(h('div',{class:'panel'},pCompte()));
  else if(vue==='evolution')blocs.push(h('div',{class:'panel'},pEvolution()));
  else if(/-parametres$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pParametres())));
  else if(/-inventaire$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pInventaire())));
  else if(vue==='martin-stock')blocs.push(h('div',{class:'panel'},enrichir(vue,pStockSoc())));
  else if(/-taches$/.test(vue))blocs.push(h('div',{class:'panel'},enrichir(vue,pTaches(esp))));
  else{
    var p={'gcs-jour':pJour,'gcs-fond':pFond,'gcs-appels':pAppels,'gcs-stats':pStats,'gcs-stock':pStockSoc,'gcs-telephones':pTelephones,'gcs-tarifs':pTarifs,'gcs-atelier':pAtelier,'marche-fours':pFours,'marche-produits':pProduits,'marche-achats':pAchats,'marche-argent':pArgent,'marche-boutique':pBoutique,'martin-releve':pReleve,'martin-plan':pPlanMartin,'location-flotte':pFlotte,'perso-vehicules':pMesVehicules,'location-resas':pResas,'gcs-vendeur':pVendeur,'gcs-rachats':pRachats,'perso-cap':pCap,'gcs-clients':pClients,'gcs-colis':pColis,'gcs-stagiaires':pStagiaires,'marche-planning':pPlanning}[vue];
    blocs.push(h('div',{class:'panel'},enrichir(vue,p())));
  }
  blocs=blocs.concat(apresPage(vue,esp));
  blocs.push(h('p',{id:'statut'}));
  app.textContent='';
  blocs.forEach(function(b){app.appendChild(b)});
  if(vue.indexOf('-')>0&&niv(vue)===1&&!ctx.patron)Array.prototype.forEach.call(app.querySelectorAll('.panel input,.panel select,.panel textarea,.panel button.btn,.panel button.x,.panel .seg button,.panel .etoiles button'),function(e){if(!e.closest('.libre'))e.disabled=true});
  if(LISTE_PAGE[vue])appliqueFiltre();
  ctx.rendu&&ctx.rendu(vue);
}
function entete0(esp){
  var d=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  var haut=h('div',{class:'haut'},[]);
  if(esp==='equipe'||esp==='journal'||esp==='compte'||esp==='agents'||esp==='jarvis'){haut.appendChild(h('button',{class:'retour',type:'button','aria-label':'Retour',text:'‹',onclick:function(){aller('accueil')}}));haut.appendChild(h('h1',{class:'sas',text:{equipe:'Équipe et droits',journal:'Journal',compte:'Mon compte',agents:'Agents',jarvis:'Jarvis'}[esp]}))}
  else if(vue==='accueil'){
    haut.appendChild(h('div',{},[h('h1',{class:'sas',text:'Le sas'}),h('p',{class:'sous',text:d})]));
  }else{
    var parent=vue.indexOf('-')>0?esp:'accueil';
    haut.appendChild(h('button',{class:'retour',type:'button','aria-label':'Retour',text:'‹',onclick:function(){aller(parent)}}));
    if(logo(esp))haut.appendChild(h('div',{class:'logo',html:logo(esp)}));
    else haut.appendChild(h('h1',{class:'sas',text:NOMS[esp]}));
  }
  var nav=h('nav',{class:'bandeau','aria-label':'Espaces'},[h('button',{type:'button',text:'Accueil','aria-current':String(vue==='accueil'),onclick:function(){aller('accueil')}})].concat(ESPACES.filter(function(e){return permis(e[0])}).map(function(e){
    return h('button',{type:'button',text:e[1],'aria-current':String(esp===e[0]),onclick:function(){aller(e[0])}});
  })).concat([['evolution','Mon évolution'],['previsions','Prévisionnel'],['equipe','Équipe'],['jarvis','Jarvis'],['journal','Journal'],['agents','Agents'],['compte',ctx.profil.nom]].filter(function(x){return permis(x[0])}).map(function(x){return h('button',{type:'button',text:x[1],'aria-current':String(vue===x[0]),onclick:function(){aller(x[0])}})})));
  return h('header',{class:'cadre'},[haut,nav]);
}
function tuile(o){
  if(o.vers&&!permis(o.vers))return null;
  var kids=[h('p',{class:'t-nom',text:o.nom})];
  if(o.logo)kids=[h('div',{class:'t-logo',html:logo(o.logo)})];
  if(o.chiffre!=null)kids.push(h('p',{class:'t-ch'+(String(o.chiffre).length>6?' long':''),text:o.chiffre}));
  if(o.texte)kids.push(h('p',{class:'t-tx',text:o.texte}));
  if(o.barre!=null)kids.push(h('div',{class:'barre'},[h('i',{style:'width:'+o.barre+'%'})]));
  if(o.lignes)kids.push(h('ul',{class:'t-li'},o.lignes.map(function(l){return h('li',{},[h('b',{text:String(l[0])}),' '+l[1]])})));
  if(o.tag)kids.push(h('span',{class:'t-tag',text:o.tag}));
  return h('button',{type:'button',class:'tuile'+(o.cls?' '+o.cls:''),'data-th':o.th,onclick:function(){aller(o.vers)}},kids);
}

/* ---------- accueil ---------- */
function ouvertes(esp){return etat.taches.filter(function(t){return !t.fait&&(!esp||t.esp===esp)})}
function importantes(esp){return ouvertes(esp).filter(function(t){return t.imp===3}).length}
function ligneImp(esp){var n=importantes(esp);return [n,n>1?'tâches importantes':'tâche importante']}
function accueil(){
  var s=semaineDe(AUJ), aAppeler=compte('a')+rappelsDus(), ouv=ouvertes(), i3=ouv.filter(function(t){return t.imp===3}), i2=ouv.filter(function(t){return t.imp===2}), i1=ouv.filter(function(t){return t.imp===1});
  var prio=h('section',{class:'card prio-c'},[h('h2',{text:'Tes priorités'})]);
  if(!i3.length)prio.appendChild(h('p',{class:'vide',text:ouv.length?'Aucune tâche marquée importante. Touche « Normal » sur une tâche pour la monter.':(ctx.patron?'Aucune tâche pour l\'instant. Ajoute la première juste en dessous.':'Aucune tâche pour l\'instant.')}));
  trier(i3).forEach(function(t){prio.appendChild(ligneTache(t,true))});
  function replie(titre,items){
    if(!items.length)return null;
    var d=h('details',{class:'sous-t'},[h('summary',{text:titre+' · '+items.length})]);
    trier(items).forEach(function(t){d.appendChild(ligneTache(t,true))});return d;
  }
  [replie('Normal',i2),replie('Peut attendre',i1)].forEach(function(d){if(d)prio.appendChild(d)});
  var g=h('div',{class:'grille marques'},[
    tuile({vers:'gcs',th:'gcs',logo:'gcs',lignes:[ligneImp('gcs'),[aAppeler,aAppeler>1?'appels à passer':'appel à passer'],[s.ok,s.ok>1?'téléphones réparés cette semaine':'téléphone réparé cette semaine']]}),
    tuile({vers:'marche',th:'marche',logo:'marche',lignes:[ligneImp('marche'),[M().fours.length,'fournisseurs classés'],[impayes().length,impayes().length>1?'factures à payer':'facture à payer']]}),
    tuile({vers:'martin',th:'martin',logo:'martin-m',lignes:[ligneImp('martin'),[trousReleve(),trousReleve()>1?'soirs sans relevé cette semaine':'soir sans relevé cette semaine']]}),
    tuile({vers:'location',th:'location',logo:'location',lignes:[ligneImp('location'),[resasAVenir(),resasAVenir()>1?'réservations à venir':'réservation à venir']]}),
    tuile({vers:'perso',nom:'Perso',lignes:[ligneImp('perso'),[ouvertes('perso').length,'tâches en tout']]})
  ]);
  return [carteJeu(),h('div',{class:'deux'},[h('div',{class:'col'},[ajoutTache('gcs',null,'Une tâche à ne pas oublier',true),prio]),g]),h('div',{class:'deux bas'},[permis('previsions')?cartePrev():null,courbe('Tâches terminées par jour, 14 jours',tachesFaites14())])];
}
function tuileTaches(esp){var o=ouvertes(esp).length;return tuile({vers:esp+'-taches',nom:'Tâches',chiffre:String(o),texte:importantes(esp)?importantes(esp)+(importantes(esp)>1?' importantes':' importante'):(o>1?'tâches à faire':'tâche à faire')})}
function espacePerso(){return [h('div',{class:'grille'},[tuileTaches('perso'),tuileGarage(),tuile({vers:'perso-cap',cls:'vive',nom:'Cap 31 décembre',chiffre:capFait()+' / '+capTotal(),barre:Math.round(100*capFait()/capTotal()),texte:'tâches du plan cochées'})])].concat(bientot('perso'))}
function pTaches(esp){
  var it=etat.taches.filter(function(t){return t.esp===esp&&(!t.fait||t.faitLe===AUJ)}), o=ouvertes(esp).length;
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Tâches · '+NOMS[esp]}),h('p',{class:'mt',text:String(o)}),h('p',{class:'det',text:o?(importantes(esp)+' importantes sur '+o+' à faire'):'Rien à faire pour l\'instant.'})]),
    ajoutTache(esp,null,'Une tâche pour '+NOMS[esp]),
    listeTaches(it,'Ajoute la première tâche.')
  ];
}
function bientot(v){
  var b=BIENTOT[v];
  return [h('div',{class:'panel'},[h('section',{class:'card'},[
    h('h2',{text:'Pas encore branché'}),
    h('p',{class:'grand',text:b.txt}),
    h('ul',{class:'offre'},b.pts.map(function(x){return h('li',{text:x})}))
  ])])];
}

/* ---------- espace GCS ---------- */
function espaceGcs(){
  var pj=paie(A().jours[AUJ]), s=semaineDe(AUJ), reste=resteJour(), aApp=compte('a'), rap=rappelsDus();
  return [h('div',{class:'grille'},[
    tuile({vers:'gcs-jour',cls:'vive',nom:'Aujourd\'hui',chiffre:String(reste),texte:reste>1?'tâches à faire':'tâche à faire'}),
    tuile({vers:'gcs-appels',nom:'Appels',chiffre:String(aApp+rap),texte:rap?pl(rap,'rappel prévu','rappels prévus')+' aujourd\'hui':'boîtes à appeler'}),
    tuile({vers:'gcs-atelier',nom:'Atelier',chiffre:eur(pj.total),texte:'Paie du jour · '+pl(pj.ok,'téléphone réparé','téléphones réparés')}),
    tuile({vers:'gcs-fond',nom:'Améliorer GCS',chiffre:pctFond()+' %',barre:pctFond(),texte:pl(fond().filter(function(t){return !t.fait}).length,'chantier ouvert','chantiers ouverts')}),
    tuile({vers:'gcs-stats',nom:'Stats',chiffre:String(s.ok),texte:s.ok>1?'téléphones réparés cette semaine':'téléphone réparé cette semaine'}),
    tuile({vers:'gcs-clients',nom:'Clients',chiffre:String(clientsOuverts().length),texte:clientsOuverts().length>1?'demandes à traiter':'demande à traiter'}),
    tuile({vers:'gcs-colis',nom:'Colis',chiffre:String(colisAFaire()),texte:'à rendre à leur destinataire'}),
    tuileStag(),
    tuile({vers:'gcs-vendeur',nom:'Vendeur',chiffre:eur(gainVendeurJour(AUJ)),texte:'gagné par le vendeur aujourd\'hui'}),
    tuile({vers:'gcs-rachats',nom:'Rachats',chiffre:String(enStock().length),texte:enStock().length>1?'téléphones rachetés en stock':'téléphone racheté en stock'}),
    tuilePrev('gcs'),
    tuileStock('gcs'),
    tuileTel(),
    tuileTarifs(),
    tuileInv('gcs'),
    tuileParam('gcs')
  ])];
}

/* ---------- tâches ---------- */
function trier(a){return a.slice().sort(function(x,y){return (x.fait-y.fait)||(y.imp-x.imp)||String(x.date).localeCompare(String(y.date))})}
var OUTILS={'gcs-stagiaires':'Stagiaires','gcs-clients':'Clients','gcs-colis':'Colis','marche-planning':'Planning','gcs-jour':'Aujourd\'hui','gcs-appels':'Appels','gcs-atelier':'Atelier','gcs-vendeur':'Vendeur','gcs-rachats':'Rachats','gcs-stats':'Stats','gcs-stock':'Stock','gcs-telephones':'Téléphones','gcs-tarifs':'Tarifs','gcs-parametres':'Paramètres GCS','gcs-inventaire':'Inventaire GCS','marche-parametres':'Paramètres Marché','marche-inventaire':'Inventaire Marché','martin-stock':'Stock Martin Market','martin-parametres':'Paramètres Martin Market','martin-inventaire':'Inventaire Martin Market','marche-fours':'Fournisseurs','marche-produits':'Produits','marche-achats':'Achats','marche-argent':'Argent','martin-releve':'Relevé du soir','martin-plan':'Les six semaines','location-flotte':'Flotte','location-resas':'Réservations','perso-cap':'Cap 31 décembre','perso-vehicules':'Mes véhicules','previsions':'Prévisionnel'};
var REGLES=[
  ['gcs',/stagiaire|moussa|samy|catalogue/,'gcs-stagiaires'],
  ['gcs',/colis/,'gcs-colis'],
  ['gcs',/suivi clients|demandes? clients?|t[âa]ches clients/,'gcs-clients'],
  ['marche',/emplois? du temps|planning|horaires/,'marche-planning'],
  ['gcs',/appel|bo[iî]tes? pros?|prospect|accroche/,'gcs-appels'],
  ['gcs',/vendeur|vente|hydrogel|coque|commission/,'gcs-vendeur'],
  ['gcs',/rachat|rachet|t[ée]l[ée]phones? promis|iphone|vitrine|leboncoin/,'gcs-rachats'],
  ['gcs',/r[ée]parateur|prime|atelier|r[ée]paration|bar[èe]me/,'gcs-atelier'],
  ['gcs',/stock|inventaire|tilko|pi[èe]ces/,'gcs-stock'],
  ['gcs',/chiffre|statistique|r[ée]sultat/,'gcs-stats'],
  ['marche',/fournisseur|catalogue|asdin|alazard|benz|distripro|metro/,'marche-fours'],
  ['marche',/facture|dette|payer|pay[ée]|alimentbarna|courses|commande/,'marche-achats'],
  ['marche',/[ée]tiquette|code|bocaux|bocal|affiche|produit/,'marche-produits'],
  ['marche',/tva|caisse|chiffre|sumup|total|cat[ée]gorie|ramadan|comptable/,'marche-argent'],
  ['marche',/prix|marge|stock/,'marche-produits'],
  ['martin',/relev[ée]|chiffre|clients|panier/,'martin-releve'],
  ['martin',/enseigne|cuisine|friteuse|pain|sauce|pub|mairie|plan|semaine/,'martin-plan'],
  ['location',/partage|investisseur|part\b|rapporte/,'previsions'],
  ['location',/r[ée]servation|whatsapp|client|louer|location du/,'location-resas'],
  ['location',/clio|20 m|photo|v[ée]hicule|flotte|van|golf|prix/,'location-flotte'],
  ['perso',/m[ée]gane|20 m|utilitaire|v[ée]hicule/,'perso-vehicules'],['perso',/\bcap\b|plan/,'perso-cap'],
  [null,/pr[ée]visionnel|rapporte|rentab|hypoth[èe]se/,'previsions']
];
function outilPour(t){
  if(t.outil==='aucun')return '';
  if(t.outil&&OUTILS[t.outil])return t.outil;
  var x=String(t.t).toLowerCase();
  for(var i=0;i<REGLES.length;i++){var r=REGLES[i];if((r[0]===null||r[0]===t.esp)&&r[1].test(x))return r[2]}
  return '';
}
function ligneTache1(t,avecEsp){
  var el=ligneTache0(t,avecEsp);
  if(ctx.patron&&ctx.equipe().length){var s=h('select',{class:'in','aria-label':'Donner cette tâche à'},[h('option',{value:'',text:'Donnée à : personne'})].concat(ctx.equipe().map(function(p){return h('option',{value:p.id,text:'Donnée à : '+p.nom})})));s.value=t.assigne||'';s.style.flexBasis='100%';s.addEventListener('change',function(){t.assigne=s.value||null;change()});el.appendChild(s)}
  return el;
}
function ligneTache0(t,avecEsp){
  var o=outilPour(t), T=tout(pageTache(t.esp,t.type));
  return h('div',{class:'tache i'+t.imp+(t.fait?' faite':'')},[
    h('label',{},[h('input',{type:'checkbox',checked:t.fait,onchange:function(e){t.fait=e.target.checked;t.faitLe=t.fait?AUJ:'';change()}}),h('span',{},[t.t,avecEsp?h('small',{class:'t-esp',text:NOMS[t.esp]}):null])]),
    !T?null:h('button',{class:'imp',type:'button',text:IMP[t.imp],'aria-label':'Importance : '+IMP[t.imp]+'. Touche pour changer.',onclick:function(){t.imp=t.imp===3?2:(t.imp===2?1:3);change()}}),
    !T?null:h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+t.t,onclick:function(){etat.taches=etat.taches.filter(function(x){return x!==t});change()}}),
    (o&&o!==vue&&permis(o))?h('button',{class:'outil',type:'button',text:'Ouvrir l\'outil : '+OUTILS[o]+' ›','aria-label':'Ouvrir l\'outil '+OUTILS[o]+' pour cette tâche',onclick:function(){aller(o)}}):null,
    !T?null:h('button',{class:'outil2',type:'button',text:o?'Changer d\'outil':'Choisir un outil',onclick:function(e){
      var sel=h('select',{class:'in','aria-label':'Outil pour cette tâche'},[h('option',{value:'aucun',text:'Aucun outil'})].concat(Object.keys(OUTILS).map(function(k){return h('option',{value:k,text:(NOMS[k.split('-')[0]]||'')+' · '+OUTILS[k]})})));
      sel.value=o||'aucun';sel.style.flexBasis='100%';
      sel.addEventListener('change',function(){t.outil=sel.value;change()});
      e.target.replaceWith(sel);sel.focus();
    }})
  ]);
}
function listeTaches(items,vide){
  var sec=h('section',{class:'card'},[]);
  if(!items.length)sec.appendChild(h('p',{class:'vide',text:vide}));
  trier(items).forEach(function(t){sec.appendChild(ligneTache(t,false))});
  return sec;
}
function ajoutTache(esp,type,ph,choixEsp){
  var espOk=ESPACES.filter(function(e){return tout(pageTache(e[0],type))});
  if(choixEsp){if(!espOk.length)return null;if(!espOk.some(function(e){return e[0]===esp}))esp=espOk[0][0]}else if(!tout(pageTache(esp,type)))return null;
  var imp=2, i=h('input',{class:'in',type:'text',placeholder:ph,enterkeyhint:'done','aria-label':ph});
  var seg=h('div',{class:'seg impseg',role:'group','aria-label':'Importance'},[3,2,1].map(function(n){
    return h('button',{type:'button',text:IMP[n],'aria-pressed':String(n===imp),onclick:function(){imp=n;Array.prototype.forEach.call(seg.children,function(b,k){b.setAttribute('aria-pressed',String([3,2,1][k]===imp))})}});
  }));
  var sel=choixEsp?selectDe(espOk.map(function(e){return e[1]}),NOMS[esp],'Espace'):null;
  return h('form',{class:'card form',onsubmit:function(e){e.preventDefault();var v=i.value.trim();if(!v)return;
    var ou=esp;if(sel)ESPACES.forEach(function(x){if(x[1]===sel.value)ou=x[0]});
    etat.taches.push({id:id(),t:v,type:ou==='gcs'?(type||'jour'):'tache',esp:ou,imp:imp,fait:false,date:AUJ,faitLe:''});change()}},
    [i,sel?h('label',{},['Pour quel espace',sel]):null,seg,h('button',{class:'btn',type:'submit',text:'Ajouter la tâche'})]);
}
function pJour(){
  var it=tachesJour(), reste=resteJour();
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Aujourd\'hui'}),h('p',{class:'mt',text:String(reste)}),h('p',{class:'det',text:reste?(reste>1?'tâches à faire':'tâche à faire'):(it.length?'Tout est fait.':'Rien de noté pour aujourd\'hui.')})]),
    ajoutTache('gcs','jour','Ce que tu dois faire aujourd\'hui'),
    listeTaches(it,'Ajoute ta première tâche du jour.')
  ];
}
function pFond(){
  var f=fond(), p=pctFond();
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Améliorer GCS'}),h('p',{class:'mt',text:p+' %'}),h('div',{class:'barre grande'},[h('i',{style:'width:'+p+'%'})]),h('p',{class:'det',text:f.filter(function(t){return t.fait}).length+' sur '+pl(f.length,'chantier terminé','chantiers terminés')})]),
    h('p',{class:'note2',text:'Les premiers chantiers viennent de ce qu\'on s\'est dit aujourd\'hui. Supprime ceux que tu ne veux pas.'}),
    ajoutTache('gcs','fond','Un chantier pour faire avancer GCS'),
    listeTaches(f,'Aucun chantier.')
  ];
}

/* ---------- appels ---------- */
function visible(b){
  if(filtre==='tout')return true;
  if(filtre==='chaud')return b.statut==='int'||b.statut==='rdv'||b.statut==='cli';
  return b.statut===filtre;
}
function pAppels(){
  var total=etat.boites.length, faites=total-compte('a'), chauds=compte('int')+compte('rdv')+compte('cli');
  var blocs=[];
  blocs.push(h('section',{class:'hero'},[
    h('p',{class:'lab',text:'Boîtes appelées'}),
    h('p',{class:'mt'},[String(faites),h('small',{text:' / '+total})]),
    h('div',{class:'chips'},[
      h('span',{class:'chip ok',text:pl(chauds,'intéressé','intéressés')}),
      h('span',{class:'chip',text:compte('rdv')+' rendez-vous'}),
      h('span',{class:'chip',text:compte('rap')+' à rappeler'}),
      h('span',{class:'chip',text:pl(compte('cli'),'client signé','clients signés')})
    ])
  ]));
  blocs.push(h('details',{class:'card'},[
    h('summary',{text:'Ton accroche et ton offre'}),
    h('p',{class:'accroche',text:accrocheGcs()}),
    h('ul',{class:'offre'},offreGcs().map(function(x){return h('li',{text:x})}))
  ]));
  blocs.push(h('div',{class:'filtres',role:'group','aria-label':'Filtrer'},FILTRES.map(function(f){
    return h('button',{type:'button',text:f[1],'aria-pressed':String(filtre===f[0]),onclick:function(){filtre=f[0];try{sessionStorage.setItem(CLE+'-filtre',filtre)}catch(e){}rendre()}});
  })));
  var liste=etat.boites.filter(visible), cat='';
  if(!liste.length)blocs.push(h('p',{class:'vide',text:'Aucune boîte dans ce filtre.'}));
  liste.forEach(function(b){
    if(b.cat!==cat){cat=b.cat;blocs.push(h('h2',{class:'cat',text:cat}))}
    blocs.push(carteBoite(b));
  });
  var nom=h('input',{class:'in',type:'text',placeholder:'Nom de la boîte'}), tel=h('input',{class:'in',type:'tel',placeholder:'Téléphone'}), ct=h('input',{class:'in',type:'text',placeholder:'Métier (BTP, taxi…)'}), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){
    e.preventDefault();
    if(!nom.value.trim()){err.textContent='Écris le nom de la boîte.';return}
    etat.boites.push({id:id(),nom:nom.value.trim(),cat:ct.value.trim()||'Autres',tel:tel.value.trim(),statut:'a',contact:'',nb:'',note:'',rappel:'',der:''});
    change();
  }},[h('h2',{text:'Ajouter une boîte'}),h('label',{},['Nom',nom]),h('label',{},['Téléphone',tel]),h('label',{},['Métier',ct]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  return blocs;
}
function carteBoite(b){
  var sel=h('select',{class:'in st','aria-label':'Statut de '+b.nom},STATUTS.map(function(s){return h('option',{value:s[0],text:s[1]})}));
  sel.value=b.statut;
  sel.addEventListener('change',function(){b.statut=sel.value;b.der=AUJ;change()});
  function champ(lab,k,type,ph){
    var i=h(type==='area'?'textarea':'input',{class:'in',value:b[k]||'',placeholder:ph,'aria-label':lab+' · '+b.nom});
    if(type!=='area')i.type=type;else i.rows=2;
    i.addEventListener('change',function(){b[k]=i.value;sauver()});
    return h('label',{},[lab,i]);
  }
  var tel=b.tel?h('a',{class:'tel',href:'tel:'+b.tel.replace(/\s/g,''),text:b.tel}):h('span',{class:'tel vide',text:'Numéro à chercher'});
  return h('article',{class:'card bo s-'+b.statut},[
    h('div',{class:'bh'},[h('div',{class:'bn'},[b.nom,h('small',{text:b.der?lib(b.statut)+' · '+jm(b.der):'Pas encore appelée'})]),tel]),
    sel,
    h('div',{class:'g2'},[champ('Contact','contact','text','Nom, poste'),champ('Téléphones','nb','text','Combien ?')]),
    h('div',{class:'g2'},[champ('Rappeler le','rappel','date',''),champ('Note','note','area','Ce qu\'il a dit')])
  ]);
}

/* ---------- stats ---------- */
function pStats(){
  var j=paie(A().jours[AUJ]), s=semaineDe(AUJ), m=moisDe(AUJ), total=etat.boites.length, faites=total-compte('a');
  var max=1, jours=[];
  for(var i=6;i>=0;i--){var k=decale(AUJ,-i), p=paie(A().jours[k]);jours.push([k,p.ok]);if(p.ok>max)max=p.ok}
  function stat(lab,val,sous){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val}),sous?h('p',{class:'s-s',text:sous}):null])}
  return [
    courbe('Téléphones réparés par jour, 30 jours',serie(30,function(k){return paie(A().jours[k]).ok})),
    h('section',{class:'card'},[h('h2',{text:'Atelier'}),h('div',{class:'stats'},[
      stat('Aujourd\'hui',String(j.ok),'réparés'),stat('Cette semaine',String(s.ok),'réparés'),stat('Ce mois',String(m.ok),'réparés'),
      stat('Paie semaine',eur(s.total),'réparateur'),stat('Paie mois',eur(m.total),'réparateur'),stat('Retours garantie',String(m.gar),'ce mois')
    ])]),
    h('section',{class:'card'},[h('h2',{text:'Clients pros'}),h('div',{class:'stats'},[
      stat('Boîtes appelées',faites+' / '+total),stat('Intéressés',String(compte('int'))),stat('Rendez-vous',String(compte('rdv'))),
      stat('Clients signés',String(compte('cli'))),stat('À rappeler',String(compte('rap'))),stat('Pas intéressés',String(compte('non')))
    ])]),
    barresH('Paie du réparateur par semaine',[5,4,3,2,1,0].map(function(n){var k=decale(lundi(AUJ),-7*n);return ['Sem. du '+jm(k),semaineDe(k).total]}),eur,'Aucune session notée sur six semaines.'),
    barresH('Où en sont les appels pros',STATUTS.map(function(x){return [x[1],compte(x[0])]})),
    h('p',{class:'note2',text:'Ces chiffres viennent de ce qui est noté dans Atelier et Appels. Le chiffre d\'affaires arrivera avec les exports Tilko.'})
  ];
}

/* ---------- stock ---------- */
function pStock(){
  return [h('section',{class:'card'},[
    h('h2',{text:'Catalogue prêt pour Tilko'}),
    h('p',{class:'grand',text:'Le fichier « Catalogue GCS pour Tilko » contient 698 articles : 389 réparations, 2 hydrogels, 218 produits de la boutique et 89 références du comptoir.'}),
    h('ul',{class:'offre'},['Les stagiaires scannent les codes-barres et recomptent les lignes douteuses.','Tu leur donnes les prix d\'achat et de vente du comptoir.','Le fichier rempli s\'importe dans Tilko, qui devient ton stock.','Les pièces entrent dans Tilko avec tes factures Utopya.'].map(function(x){return h('li',{text:x})})),
    h('p',{class:'note2',text:'Le fichier est dans notre discussion du 6 décembre. Le programme jour par jour est dans Stagiaires.'}),
    h('button',{class:'btn',type:'button',text:'Ouvrir Stagiaires',onclick:function(){aller('gcs-stagiaires')}})
  ])];
}

/* ---------- atelier ---------- */
function leJour(creer){var j=A().jours[jour];if(!j&&creer)j=A().jours[jour]={venu:true,valide:false,fixe:A().fixe,lignes:[]};return j}
function allerJour(k){jour=k;recapTexte='';try{sessionStorage.setItem(CLE+'-jour',k)}catch(e){}rendre()}
function ajouterTel(modele,repId,mo){
  modele=String(modele).trim();
  if(!modele)return 'Écris le modèle du téléphone.';
  var prime,nom;
  if(repId==='devis'){
    if(!nb(mo))return 'Écris la main-d\'œuvre du devis.';
    prime=Math.round(nb(mo)*A().pct)/100;nom='Sur devis ('+A().pct+' % de '+eur(nb(mo))+')';
  }else{var p=primeDe(repId);if(!p)return 'Choisis la réparation.';prime=p.prime;nom=p.nom}
  var j=leJour(true);
  j.lignes.push({id:id(),modele:modele,rep:repId,nom:nom,prime:prime,statut:'ok'});j.venu=true;
  change();return '';
}
function recap(){
  var l=lundi(jour),t=0,lignes=[];
  for(var i=0;i<7;i++){var k=decale(l,i),j=A().jours[k],p=paie(j);
    if(j&&(j.venu||j.lignes.length)){t+=p.total;lignes.push(deCle(k).toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'2-digit'})+' : '+p.ok+' tél. réparés, fixe '+eur(p.fixe)+' + primes '+eur(p.primes)+' = '+eur(p.total))}}
  var f=function(k){return deCle(k).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})};
  return 'GCS · Atelier de réparation\nSemaine du '+f(l)+' au '+f(decale(l,6))+'\n\n'+(lignes.join('\n')||'Aucune session.')+'\n\nTotal à facturer : '+eur(t);
}
function pAtelier(){
  var j=A().jours[jour],p=paie(j),bloque=!!(j&&j.valide),d=deCle(jour),blocs=[];
  if(!moiRep&&ctx.reparateurs().length){var cs=h('select',{class:'in','aria-label':'Réparateur'},[h('option',{value:'',text:'Réparateur sans compte'})].concat(ctx.reparateurs().map(function(r){return h('option',{value:r.id,text:r.nom})})));cs.value=repSel;cs.addEventListener('change',function(){repSel=cs.value;rendre()});blocs.push(h('label',{class:'card form'},['Feuille de',cs]))}
  blocs.push(h('div',{class:'nav'},[
    h('button',{class:'fl',text:'‹','aria-label':'Jour précédent',onclick:function(){allerJour(decale(jour,-1))}}),
    h('div',{class:'dt'},[d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),h('small',{text:jour===AUJ?'Aujourd\'hui':d.getFullYear()+''})]),
    h('button',{class:'fl',text:'›','aria-label':'Jour suivant',onclick:function(){allerJour(decale(jour,1))}})
  ]));
  if(jour!==AUJ)blocs.push(h('button',{class:'auj',text:'Revenir à aujourd\'hui',onclick:function(){allerJour(AUJ)}}));
  var chips=[h('span',{class:'chip ok',text:pl(p.ok,'téléphone réparé','téléphones réparés')})];
  if(p.gar)chips.push(h('span',{class:'chip',text:pl(p.gar,'retour garantie','retours garantie')}));
  if(p.ko)chips.push(h('span',{class:'chip',text:pl(p.ko,'non réparé','non réparés')}));
  blocs.push(h('section',{class:'hero'},[h('p',{class:'lab',text:moiRep?'Ta paie, ce jour':'Paie du réparateur, ce jour'}),h('p',{class:'mt',text:eur(p.total)}),h('p',{class:'det',text:'Fixe '+eur(p.fixe)+' + primes '+eur(p.primes)}),h('div',{class:'chips'},chips)]));
  if(!bloque)blocs.push(formTel());
  var liste=h('section',{class:'card'},[h('h2',{text:'Téléphones du jour'})]);
  if(!j||!j.lignes.length)liste.appendChild(h('p',{class:'vide',text:'Aucun téléphone pour l\'instant.'}));
  else j.lignes.forEach(function(l){liste.appendChild(ligneTel(j,l,bloque))});
  blocs.push(liste);
  if(j){
    var bas=h('section',{class:'card stack'},[]);
    if(bloque)bas.appendChild(h('div',{class:'val'},['Journée validée : '+eur(p.total),h('button',{text:'Rouvrir',onclick:function(){j.valide=false;change()}})]));
    else{
      bas.appendChild(h('label',{class:'sw'},[h('input',{type:'checkbox',checked:j.venu,onchange:function(e){j.venu=e.target.checked;change()}}),'Session faite (fixe de '+eur(j.fixe)+')']));
      bas.appendChild(h('button',{class:'btn',text:'Valider la journée',onclick:function(){j.valide=true;change()}}));
    }
    blocs.push(bas);
  }
  blocs.push(semaineTel());
  blocs.push(primesTel());
  blocs.push(blocRegles());
  return blocs;
}
function formTel(){
  var err=h('p',{class:'hint'});
  var modele=h('input',{class:'in',type:'text',list:'modeles',placeholder:'iPhone 13, Samsung A54…',autocomplete:'off',enterkeyhint:'done'});
  var rep=h('select',{class:'in'},A().primes.map(function(p){return h('option',{value:p.id,text:p.nom+' · '+eur(p.prime)})}).concat([h('option',{value:'devis',text:'Sur devis · '+A().pct+' % de la main-d\'œuvre'})]));
  rep.value='ecran14';
  var mo=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Main-d\'œuvre du devis en €'});
  var moBloc=h('label',{},['Main-d\'œuvre du devis',mo]);moBloc.hidden=true;
  var hint=h('p',{class:'hint'});
  function maj(){
    var a=anneeDe(modele.value);
    if(a&&(rep.value==='ecran14'||rep.value==='ecran15'))rep.value=a>2022?'ecran15':'ecran14';
    moBloc.hidden=rep.value!=='devis';
    var pr=rep.value==='devis'?Math.round(nb(mo.value)*A().pct)/100:(primeDe(rep.value)||{prime:0}).prime;
    hint.textContent='';hint.appendChild(document.createTextNode(moiRep?'Prime pour toi : ':'Prime pour lui : '));hint.appendChild(h('b',{text:eur(pr)}));
  }
  modele.addEventListener('input',maj);rep.addEventListener('change',maj);mo.addEventListener('input',maj);maj();
  return h('form',{class:'card form',onsubmit:function(e){e.preventDefault();var m=ajouterTel(modele.value,rep.value,mo.value);if(m)err.textContent=m}},[
    h('h2',{text:'Ajouter un téléphone'}),h('label',{},['Modèle',modele]),
    h('datalist',{id:'modeles'},MODELES.map(function(m){return h('option',{value:m[0]})})),
    h('label',{},['Réparation',rep]),moBloc,hint,h('button',{class:'btn',type:'submit',text:'Ajouter'}),err
  ]);
}
function ligneTel(j,l,bloque){
  var zero=l.statut!=='ok';
  var mo=h('div',{class:'mo'},[l.modele,h('small',{text:l.nom})]);
  var hd=h('div',{class:'hd'},[mo,h('span',{class:'pr',text:zero?'0 €':eur(l.prime)})]);
  if(!bloque)hd.appendChild(h('button',{class:'x',text:'×','aria-label':'Supprimer '+l.modele,onclick:function(){j.lignes=j.lignes.filter(function(x){return x!==l});change()}}));
  var el=h('div',{class:'lg'+(zero?' zero':'')},[hd]);
  if(!bloque)el.appendChild(h('div',{class:'seg',role:'group','aria-label':'Statut'},[['ok','Réparé'],['ko','Non réparé'],['gar','Garantie']].map(function(s){
    return h('button',{type:'button',text:s[1],'aria-pressed':String(l.statut===s[0]),onclick:function(){l.statut=s[0];change()}});
  })));
  else if(zero)hd.insertBefore(h('span',{class:'tag',text:l.statut==='ko'?'non réparé':'garantie'}),hd.lastChild);
  return el;
}
function semaineTel(){
  var l=lundi(jour),t=0,sec=h('section',{class:'card sem'},[h('h2',{text:moiRep?'Ta semaine':'Sa semaine'})]);
  for(var i=0;i<7;i++){(function(k){
    var j=A().jours[k],p=paie(j);t+=p.total;
    var jl=h('span',{class:'j'},[deCle(k).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})]);
    if(j&&j.valide)jl.appendChild(h('span',{class:'v',text:'  validé'}));
    sec.appendChild(h('button',{type:'button','aria-current':String(k===jour),onclick:function(){allerJour(k)}},[jl,h('span',{class:'n',text:p.ok?p.ok+' tél.':''}),h('span',{class:'m',text:j?eur(p.total):'–'})]));
  })(decale(l,i))}
  sec.appendChild(h('div',{class:'tot'},[h('span',{text:'À facturer'}),h('b',{text:eur(t)})]));
  sec.appendChild(h('button',{class:'btn sec',type:'button',text:'Copier le récap de la semaine',onclick:function(){
    recapTexte=recap();
    var fin=function(ok){rendre();statut(ok?'Récap copié':'Copie refusée : le texte est affiché, sélectionne-le')};
    try{navigator.clipboard.writeText(recapTexte).then(function(){fin(true)},function(){fin(false)})}catch(e){fin(false)}
  }}));
  if(recapTexte)sec.appendChild(h('textarea',{class:'recap',readonly:true,value:recapTexte,'aria-label':'Récap de la semaine'}));
  return sec;
}
function primesTel(){
  if(moiRep)return null;
  var g=h('div',{class:'pg'},[]);
  function champ(lab,val,pose){
    g.appendChild(h('span',{text:lab}));
    g.appendChild(h('input',{class:'in',type:'text',inputmode:'decimal',value:String(val).replace('.',','),'aria-label':lab,onchange:function(e){pose(nb(e.target.value));primesOuvertes=true;change()}}));
  }
  champ('Fixe par session (€)',A().fixe,function(v){A().fixe=v});
  A().primes.forEach(function(p){champ(p.nom+' (€)',p.prime,function(v){p.prime=v})});
  champ('Sur devis (% main-d\'œuvre)',A().pct,function(v){A().pct=v});
  var d=h('details',{class:'card',open:primesOuvertes},[h('summary',{text:'Primes et fixe'}),h('p',{class:'note',text:'Un changement s\'applique aux prochains téléphones, pas à ceux déjà notés.'}),g]);
  d.addEventListener('toggle',function(){primesOuvertes=d.open});
  return d;
}


/* ---------- Marché de Saint-Martin ---------- */
function M(){return etat.marche}
function score(f){var n=[f.prix,f.qualite,f.fiab].filter(function(x){return x>0});if(!n.length)return 0;return Math.round(10*n.reduce(function(a,b){return a+b},0)/n.length)/10}
function impayes(){return M().factures.filter(function(x){return !x.paye})}
function totalImpaye(){return impayes().reduce(function(a,x){return a+nb(x.montant)},0)}
function ventesJour(k){var v=M().ventes[k];if(!v)return 0;return RAYONS.reduce(function(a,r){return a+nb(v[r]||0)},0)}
function ventesPeriode(test){var t=0,k;for(k in M().ventes)if(test(k))t+=ventesJour(k);return t}
function margePct(p){var pv=nb(p.pv),pa=nb(p.pa);if(!pv||!pa)return null;var ht=pv/1.055;return Math.round(100*(ht-pa)/ht)}
function puces(liste,val,pose){
  return h('div',{class:'filtres',role:'group','aria-label':'Rayon'},liste.map(function(r){
    return h('button',{type:'button',text:r,'aria-pressed':String(val===r),onclick:function(){pose(r);rendre()}});
  }));
}
function selectDe(liste,val,lab){
  var s=h('select',{class:'in','aria-label':lab},liste.map(function(x){return h('option',{value:x,text:x})}));
  if(val)s.value=val;return s;
}
function espaceMarche(){
  var sansPv=M().produits.filter(function(p){return !nb(p.pv)}).length, imp=impayes().length, notes=M().fours.filter(function(f){return score(f)>0}).length;
  return [h('div',{class:'grille'},[
    tuile({vers:'marche-fours',cls:'vive',nom:'Fournisseurs',chiffre:String(M().fours.length),texte:notes+' notés sur '+M().fours.length}),
    tuile({vers:'marche-produits',nom:'Produits',chiffre:String(M().produits.length),texte:sansPv?pl(sansPv,'prix de vente à saisir','prix de vente à saisir'):'Tous les prix de vente sont saisis'}),
    tuile({vers:'marche-achats',nom:'Achats',chiffre:eur(totalImpaye()),texte:'à payer · '+pl(imp,'facture','factures')}),
    tuile({vers:'marche-argent',nom:'Argent',chiffre:eur(ventesJour(AUJ)),texte:'chiffre noté aujourd\'hui'}),
    tuile({vers:'marche-planning',nom:'Planning',chiffre:planningRempli()?String(trous().length):'–',texte:planningRempli()?'créneaux sans personne':'Planning de l\'équipe à remplir'}),
    tuileTaches('marche'),
    tuilePrev('marche'),
    tuileInv('marche'),
    tuileParam('marche'),
    tuile({vers:'marche-boutique',nom:'Boutique',texte:'Balance, jeu des avis, affiches.',tag:'À brancher'})
  ])];
}
function etoiles(f,k,lab){
  return h('div',{class:'etoiles'},[h('span',{text:lab})].concat([1,2,3,4,5].map(function(i){
    return h('button',{type:'button',text:'★','aria-label':lab+' : '+i+' sur 5','aria-pressed':String((f[k]||0)>=i),onclick:function(){f[k]=(f[k]===i?0:i);change()}});
  })));
}
function pFours(){
  var liste=M().fours.filter(function(f){return rayonF==='Tous'||f.rayon===rayonF});
  liste.sort(function(a,b){return score(b)-score(a)});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Fournisseurs'}),h('p',{class:'mt',text:String(M().fours.length)}),h('p',{class:'det',text:'Note chacun sur le prix, la qualité et la fiabilité : le classement se fait tout seul, rayon par rayon.'})]),
    puces(['Tous'].concat(RAYONS),rayonF,function(r){rayonF=r})
  ];
  if(!liste.length)blocs.push(h('p',{class:'vide',text:'Aucun fournisseur dans ce rayon. Ajoute le premier en bas.'}));
  liste.forEach(function(f,i){
    var sc=score(f);
    var note=h('textarea',{class:'in',rows:2,value:f.note||'',placeholder:'Ta note sur ce fournisseur','aria-label':'Note · '+f.nom});
    note.addEventListener('change',function(){f.note=note.value;sauver()});
    blocs.push(h('article',{class:'card bo'+(sc?' s-int':'')},[
      h('div',{class:'bh'},[h('span',{class:'rang',text:sc?String(i+1):'–'}),h('div',{class:'bn'},[f.nom,h('small',{text:f.rayon})]),h('span',{class:sc?'pr':'pr zero0',text:sc?String(sc).replace('.',',')+' / 5':'À noter'})]),
      f.repere?h('p',{class:'repere',text:f.repere}):null,
      etoiles(f,'prix','Prix'),etoiles(f,'qualite','Qualité'),etoiles(f,'fiab','Fiabilité'),
      note,
      f.contact?h('p',{class:'hint',text:f.contact}):null
    ]));
  });
  var nom=h('input',{class:'in',type:'text',placeholder:'Nom du fournisseur'}), ray=selectDe(RAYONS,rayonF==='Tous'?'Viande':rayonF,'Rayon'), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le nom du fournisseur.';return}
    M().fours.push({id:id(),nom:nom.value.trim(),rayon:ray.value,prix:0,qualite:0,fiab:0,repere:'',note:'',contact:''});change()}},
    [h('h2',{text:'Ajouter un fournisseur'}),h('label',{},['Nom',nom]),h('label',{},['Rayon',ray]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  return blocs;
}
function pProduits(){
  var liste=M().produits.filter(function(p){return rayonP==='Tous'||p.rayon===rayonP});
  var sansPv=M().produits.filter(function(p){return !nb(p.pv)}).length;
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Produits suivis'}),h('p',{class:'mt',text:String(M().produits.length)}),h('p',{class:'det',text:sansPv?pl(sansPv,'prix de vente à saisir','prix de vente à saisir')+' pour voir la marge':'Toutes les marges sont calculées.'})]),
    puces(['Tous'].concat(RAYONS),rayonP,function(r){rayonP=r})
  ];
  var cherche=h('input',{class:'in',type:'search',placeholder:'Chercher un produit','aria-label':'Chercher un produit'});
  var sec=h('section',{class:'card prods'},[cherche,h('div',{class:'pl pl-t'},[h('span',{text:'Produit'}),h('span',{text:'Achat'}),h('span',{text:'Vente'}),h('span',{text:'Marge'}),h('span',{text:'Stock'})])]);
  var lignes=[];
  if(!liste.length)sec.appendChild(h('p',{class:'vide',text:'Aucun produit dans ce rayon.'}));
  liste.forEach(function(p){
    var mg=h('span',{class:'mg'});
    function majMg(){var m=margePct(p);mg.textContent=m==null?'–':m+' %';mg.className='mg'+(m==null?'':(m<0?' perte':(m<20?' faible':' ok')))}
    function champ(k,lab){
      var i=h('input',{class:'in',type:'text',inputmode:'decimal',value:p[k]?String(p[k]).replace('.',','):'',placeholder:'–','aria-label':lab+' · '+p.nom});
      i.addEventListener('change',function(){p[k]=nb(i.value);majMg();sauver()});return i;
    }
    majMg();
    var l=h('div',{class:'pl'},[h('span',{class:'pn'},[p.nom,h('small',{text:p.four+' · '+(p.u||'kg')})]),champ('pa','Prix d\'achat'),champ('pv','Prix de vente'),mg,champ('stock','Stock')]);
    lignes.push([p.nom.toLowerCase(),l]);sec.appendChild(l);
  });
  cherche.addEventListener('input',function(){var q=cherche.value.trim().toLowerCase();lignes.forEach(function(x){x[1].hidden=!!q&&x[0].indexOf(q)<0})});
  blocs.push(sec);
  blocs.push(h('p',{class:'note2',text:'Achat hors taxe, vente TTC. Marge calculée hors taxe, TVA de 5,5 % retirée du prix de vente, sans le transport ni les pertes. Moins de 20 % : marge faible.'}));
  var nom=h('input',{class:'in',type:'text',placeholder:'Nom du produit'}), ray=selectDe(RAYONS,rayonP==='Tous'?'Viande':rayonP,'Rayon'), four=selectDe(M().fours.map(function(f){return f.nom}).concat(['Autre']),'','Fournisseur'), un=selectDe(['kg','pièce','colis','botte','barquette'],'kg','Unité'), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le nom du produit.';return}
    M().produits.push({id:id(),nom:nom.value.trim(),rayon:ray.value,four:four.value,pa:0,pv:0,stock:0,u:un.value});rayonP=ray.value;change()}},
    [h('h2',{text:'Ajouter un produit'}),h('label',{},['Nom',nom]),h('div',{class:'g2'},[h('label',{},['Rayon',ray]),h('label',{},['Unité',un])]),h('label',{},['Fournisseur',four]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  return blocs;
}
function pAchats(){
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Reste à payer aux fournisseurs'}),h('p',{class:'mt',text:eur(totalImpaye())}),h('p',{class:'det',text:pl(impayes().length,'facture non payée','factures non payées')})])];
  var fs=h('section',{class:'card'},[h('h2',{text:'Factures'})]);
  if(!M().factures.length)fs.appendChild(h('p',{class:'vide',text:'Aucune facture rangée.'}));
  M().factures.slice().sort(function(a,b){return (a.paye-b.paye)||String(b.date).localeCompare(String(a.date))}).forEach(function(x){
    fs.appendChild(h('div',{class:'fac'+(x.paye?' payee':'')},[
      h('div',{class:'hd'},[h('div',{class:'mo'},[x.four,h('small',{text:(x.num?'n° '+x.num+' · ':'')+(x.date?deCle(x.date).toLocaleDateString('fr-FR'):'date à compléter')})]),h('span',{class:'pr',text:eur(nb(x.montant))})]),
      x.note?h('p',{class:'hint',text:x.note}):null,
      h('label',{class:'sw'},[h('input',{type:'checkbox',checked:x.paye,onchange:function(e){x.paye=e.target.checked;change()}}),x.paye?'Payée':'Pas encore payée'])
    ]));
  });
  blocs.push(fs);
  var four=selectDe(M().fours.map(function(f){return f.nom}).concat(['Autre']),'','Fournisseur'), num=h('input',{class:'in',type:'text',placeholder:'Numéro'}), dt=h('input',{class:'in',type:'date',value:AUJ}), mt=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Montant en €'}), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nb(mt.value)){err.textContent='Écris le montant.';return}
    M().factures.push({id:id(),four:four.value,num:num.value.trim(),date:dt.value,montant:nb(mt.value),paye:false,note:''});change()}},
    [h('h2',{text:'Ranger une facture'}),h('label',{},['Fournisseur',four]),h('div',{class:'g2'},[h('label',{},['Numéro',num]),h('label',{},['Date',dt])]),h('label',{},['Montant',mt]),h('button',{class:'btn',type:'submit',text:'Ranger'}),err]));
  blocs.push(h('p',{class:'note2',text:'Plus rapide : envoie la photo de la facture dans le chat. Je la range ici et je mets à jour les prix d\'achat des produits.'}));
  var ci=h('input',{class:'in',type:'text',placeholder:'Ce qu\'il faut acheter',enterkeyhint:'done'});
  blocs.push(h('h2',{class:'cat',text:'Courses à faire'}));
  blocs.push(h('form',{class:'card ligne',onsubmit:function(e){e.preventDefault();var v=ci.value.trim();if(!v)return;M().courses.push({id:id(),t:v,fait:false});change()}},[ci,h('button',{class:'btn',type:'submit',text:'Ajouter'})]));
  var cs=h('section',{class:'card'},[]);
  if(!M().courses.length)cs.appendChild(h('p',{class:'vide',text:'Rien à acheter pour l\'instant.'}));
  M().courses.forEach(function(t){
    cs.appendChild(h('div',{class:'tache'+(t.fait?' faite':'')},[
      h('label',{},[h('input',{type:'checkbox',checked:t.fait,onchange:function(e){t.fait=e.target.checked;change()}}),h('span',{text:t.t})]),
      h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+t.t,onclick:function(){M().courses=M().courses.filter(function(x){return x!==t});change()}})
    ]));
  });
  blocs.push(cs);
  return blocs;
}
function pArgent(){
  var v=M().ventes[jour]||{}, l=lundi(jour), f=decale(l,6), mo=jour.slice(0,7);
  var sem=ventesPeriode(function(k){return k>=l&&k<=f}), mois=ventesPeriode(function(k){return k.slice(0,7)===mo});
  var max=1, jours=[];
  for(var i=6;i>=0;i--){var k=decale(jour,-i), t=ventesJour(k);jours.push([k,t]);if(t>max)max=t}
  var g=h('div',{class:'pg'},[]);
  RAYONS.forEach(function(r){
    g.appendChild(h('span',{text:r}));
    g.appendChild(h('input',{class:'in',type:'text',inputmode:'decimal',value:v[r]?String(v[r]).replace('.',','):'',placeholder:'0','aria-label':'Chiffre '+r,onchange:function(e){if(!M().ventes[jour])M().ventes[jour]={};M().ventes[jour][r]=nb(e.target.value);change()}}));
  });
  function stat(lab,val){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val})])}
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Chiffre du jour'}),h('p',{class:'mt',text:eur(ventesJour(jour))}),h('p',{class:'det',text:'Note le chiffre de chaque rayon en fin de journée, d\'après la balance et SumUp.'})]),
    h('section',{class:'card'},[h('h2',{text:(jour===AUJ?'Aujourd\'hui':'Le '+jm(jour))+', par rayon (€)'}),g]),
    courbe('Chiffre par jour, 30 jours',serie(30,ventesJour),eur),
    barresH('Chiffre du mois par rayon',RAYONS.map(function(r){var t=0,k;for(k in M().ventes)if(k.slice(0,7)===mo)t+=nb(M().ventes[k][r]||0);return [r,t]}),eur),
    barresH('Marge moyenne par rayon',RAYONS.map(function(r){var ms=M().produits.filter(function(p){return p.rayon===r&&margePct(p)!=null}).map(margePct);return [r,ms.length?Math.round(ms.reduce(function(a,b){return a+b},0)/ms.length):0]}),function(v){return v+' %'},'Saisis des prix de vente dans Produits pour voir les marges.'),
    barresH('Valeur du stock par rayon, au prix d\'achat',RAYONS.map(function(r){return [r,M().produits.filter(function(p){return p.rayon===r}).reduce(function(a,p){return a+nb(p.stock)*nb(p.pa)},0)]}),eur,'Saisis les stocks dans Produits pour voir leur valeur.'),
    barresH('Reste à payer par fournisseur',(function(){var o={};impayes().forEach(function(x){o[x.four]=(o[x.four]||0)+nb(x.montant)});return Object.keys(o).map(function(k){return [k,o[k]]}).sort(function(a,b){return b[1]-a[1]})})(),eur,'Aucune facture à payer.'),
    h('section',{class:'card'},[h('h2',{text:'Où tu en es'}),h('div',{class:'stats'},[stat('Cette semaine',eur(sem)),stat('Ce mois',eur(mois)),stat('À payer',eur(totalImpaye()))])]),
    h('p',{class:'note2',text:'Les dettes en détail (équipe, loyer, État, banque) restent pour l\'instant dans ton Plan dettes du Marché. Ici, « à payer » compte seulement les factures fournisseurs rangées dans Achats.'})
  ];
}
function pBoutique(){
  return [h('section',{class:'card'},[
    h('h2',{text:'Pas encore branché'}),
    h('p',{class:'grand',text:'Trois outils de la boutique restent pour l\'instant à part.'}),
    h('ul',{class:'offre'},['Fiche balance boucherie : les noms et les prix des touches, à valider avec le boucher.','Jeu des avis : il reste sur la tablette de la caisse, pour les clients.','Affiches promo du Marché.'].map(function(x){return h('li',{text:x})}))
  ])];
}

/* ---------- Martin Market ---------- */
function MM(){return etat.martin}
function releve(k){return MM().releves[k]||null}
function trousReleve(){var l=lundi(AUJ),n=0;for(var i=0;i<7;i++){var k=decale(l,i);if(k>AUJ)break;var r=releve(k);if(!r||!nb(r.ca))n++}return n}
function planTotal(){return GRAINE.semaines.reduce(function(a,w){return a+w.taches.length},0)}
function planFait(){var n=0,k;for(k in MM().plan)if(MM().plan[k])n++;return n}
function espaceMartin(){
  var r=releve(AUJ)||{}, ca=nb(r.ca), cl=nb(r.clients);
  return [h('div',{class:'grille'},[
    tuile({vers:'martin-releve',cls:'vive',nom:'Relevé du soir',chiffre:eur(ca),texte:ca?('chiffre du jour · '+pl(cl,'client','clients')):'Pas encore noté aujourd\'hui'}),
    tuile({vers:'martin-plan',nom:'Les six semaines',chiffre:planFait()+' / '+planTotal(),barre:Math.round(100*planFait()/planTotal()),texte:'tâches du plan cochées'}),
    tuileTaches('martin'),
    tuilePrev('martin'),
    tuileStock('martin'),
    tuileInv('martin'),
    tuileParam('martin')
  ])];
}
function barres7(jours,max,lab){
  return h('div',{class:'barres',role:'img','aria-label':lab},jours.map(function(x){
    return h('div',{class:'b'},[h('span',{class:'bv',text:String(Math.round(x[1]))}),h('i',{style:'height:'+Math.max(4,Math.round(100*x[1]/max))+'%'+(x[1]?'':';opacity:.25')}),h('span',{class:'bj',text:deCle(x[0]).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')})]);
  }));
}
function pReleve(){
  var r=releve(jour)||{}, ca=nb(r.ca), cl=nb(r.clients), panier=cl?ca/cl:0;
  var l=lundi(jour), totS=0, clS=0, max=1, jours=[], i, k;
  for(i=0;i<7;i++){k=decale(l,i);var x=releve(k)||{};totS+=nb(x.ca);clS+=nb(x.clients)}
  for(i=6;i>=0;i--){k=decale(jour,-i);var t=nb((releve(k)||{}).ca);jours.push([k,t]);if(t>max)max=t}
  function pose(champ){return function(e){if(!MM().releves[jour])MM().releves[jour]={ca:0,clients:0};MM().releves[jour][champ]=nb(e.target.value);change()}}
  function stat(lab,val){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val})])}
  var g=h('div',{class:'pg'},[
    h('span',{text:'Chiffre d\'affaires (€)'}),h('input',{class:'in',type:'text',inputmode:'decimal',value:ca?String(ca).replace('.',','):'',placeholder:'0','aria-label':'Chiffre d\'affaires du jour',onchange:pose('ca')}),
    h('span',{text:'Nombre de clients'}),h('input',{class:'in',type:'text',inputmode:'numeric',value:cl?String(cl):'',placeholder:'0','aria-label':'Nombre de clients du jour',onchange:pose('clients')})
  ]);
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Panier moyen du jour'}),h('p',{class:'mt',text:eur(panier)}),h('p',{class:'det',text:ca?eur(ca)+' avec '+pl(cl,'client','clients'):(jour===AUJ?'Note les chiffres de ce soir à la fermeture.':'Aucun chiffre noté pour le '+jm(jour)+'.')})]),
    h('section',{class:'card'},[h('h2',{text:'Ce soir'}),g]),
    courbe('Chiffre par jour, 30 jours',serie(30,function(k){return nb((releve(k)||{}).ca)}),eur),
    courbe('Panier moyen par jour, 30 jours',serie(30,function(k){var x=releve(k)||{};return nb(x.clients)?nb(x.ca)/nb(x.clients):0}),eur),
    h('section',{class:'card'},[h('h2',{text:'Cette semaine'}),h('div',{class:'stats'},[stat('Chiffre',eur(totS)),stat('Panier moyen',eur(clS?totS/clS:0)),stat('Soirs sans relevé',String(trousReleve()))])]),
    h('details',{class:'card'},[h('summary',{text:'Les cinq règles'}),h('ul',{class:'offre regles5'},['Trois chiffres par jour : chiffre d\'affaires, clients, panier moyen, notés chaque soir.','Une seule priorité par semaine, pour faire monter un des trois chiffres.','Une routine fixe : 15 minutes à l\'ouverture, 10 minutes à la fermeture.','Le point de la semaine : 30 minutes avec Zak.','Si ça ne fait bouger aucun des trois chiffres, ça attend.'].map(function(x){return h('li',{text:x})}))])
  ];
}
function pPlanMartin(){
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Cap 31 décembre · Martin Market'}),h('p',{class:'mt'},[String(planFait()),h('small',{text:' / '+planTotal()})]),h('div',{class:'barre grande'},[h('i',{style:'width:'+Math.round(100*planFait()/planTotal())+'%'})]),h('p',{class:'det',text:'Une seule priorité par semaine. Plan préparé le 21 novembre.'})])];
  GRAINE.semaines.forEach(function(w){
    var enCours=AUJ>=w.from&&AUJ<=w.to, fait=w.taches.filter(function(t){return MM().plan[t[0]]}).length;
    var d=h('details',{class:'card',open:enCours},[h('summary',{},[h('span',{},[w.nom,h('small',{class:'sm',text:w.dates+' · '+fait+' / '+w.taches.length+(enCours?' · en cours':'')})])]),h('p',{class:'repere prio',text:'Priorité : '+w.prio})]);
    w.taches.forEach(function(t){
      d.appendChild(h('div',{class:'tache'+(MM().plan[t[0]]?' faite':'')},[h('label',{},[h('input',{type:'checkbox',checked:!!MM().plan[t[0]],onchange:function(e){MM().plan[t[0]]=e.target.checked;sauver();e.target.closest('.tache').classList.toggle('faite',e.target.checked)}}),h('span',{text:t[1]})])]));
    });
    blocs.push(d);
  });
  return blocs;
}

/* ---------- Location ---------- */
var ETATS_V=['Disponible','Louée','Pas confirmée','À préciser'];
function resasAVenir(){return LOC().resas.filter(function(r){return (r.fin||r.debut)>=AUJ}).length}
function caLocMois(){var m=AUJ.slice(0,7);return LOC().resas.filter(function(r){return String(r.debut).slice(0,7)===m}).reduce(function(a,r){return a+nb(r.montant)},0)}
function espaceLocation(){
  var dispo=LOC().flotte.filter(function(v){return v.etat==='Disponible'}).length;
  return [h('div',{class:'grille'},[
    tuile({vers:'location-flotte',cls:'vive',nom:'Flotte',chiffre:String(LOC().flotte.length),texte:pl(dispo,'véhicule disponible','véhicules disponibles')}),
    tuile({vers:'location-resas',nom:'Réservations',chiffre:String(resasAVenir()),texte:'à venir · '+eur(caLocMois())+' ce mois'}),
    tuileTaches('location'),
    tuilePrev('location')
  ])];
}
function pFlotte0(){
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Flotte Prestige Loc 34'}),h('p',{class:'mt',text:String(LOC().flotte.length)}),h('p',{class:'det',text:'Prix et cautions repris de ta planche flotte. Change l\'état de chaque véhicule ici.'})])];
  var cat='';
  LOC().flotte.forEach(function(v){
    if(v.cat!==cat){cat=v.cat;blocs.push(h('h2',{class:'cat',text:cat}))}
    var sel=selectDe(ETATS_V,v.etat,'État de '+v.nom);sel.className='in st';
    sel.addEventListener('change',function(){v.etat=sel.value;change()});
    var note=h('textarea',{class:'in',rows:2,value:v.note||'',placeholder:'Note','aria-label':'Note · '+v.nom});
    note.addEventListener('change',function(){v.note=note.value;sauver()});
    blocs.push(h('article',{class:'card bo'+(v.etat==='Disponible'?' s-int':'')},[
      h('div',{class:'bh'},[h('div',{class:'bn'},[v.nom,h('small',{text:v.detail||''})]),h('span',{class:v.prix?'pr':'pr zero0',text:v.prix||'Prix à fixer'})]),
      sel,note
    ]));
  });
  var nom=h('input',{class:'in',type:'text',placeholder:'Modèle'}), prix=h('input',{class:'in',type:'text',placeholder:'Prix (ex. 110 € les 24 h)'}), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le modèle.';return}
    LOC().flotte.push({id:id(),nom:nom.value.trim(),cat:'Ajoutés',detail:'',prix:prix.value.trim(),etat:'À préciser',note:''});change()}},
    [h('h2',{text:'Ajouter un véhicule'}),h('label',{},['Modèle',nom]),h('label',{},['Prix',prix]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  return blocs;
}
function pResas(){
  var R=LOC().resas;
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Réservations à venir'}),h('p',{class:'mt',text:String(resasAVenir())}),h('p',{class:'det',text:eur(caLocMois())+' de locations ce mois'})])];
  var veh=selectDe(LOC().flotte.map(function(v){return v.nom}),'','Véhicule'), cli=h('input',{class:'in',type:'text',placeholder:'Nom du client'}), d1=h('input',{class:'in',type:'date',value:AUJ}), d2=h('input',{class:'in',type:'date',value:AUJ}), mt=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Montant en €'}), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!cli.value.trim()){err.textContent='Écris le nom du client.';return}
    R.push({id:id(),veh:veh.value,client:cli.value.trim(),debut:d1.value,fin:d2.value||d1.value,montant:nb(mt.value),paye:false});change()}},
    [h('h2',{text:'Noter une réservation'}),h('label',{},['Véhicule',veh]),h('label',{},['Client',cli]),h('div',{class:'g2'},[h('label',{},['Du',d1]),h('label',{},['Au',d2])]),h('label',{},['Montant',mt]),h('button',{class:'btn',type:'submit',text:'Noter'}),err]));
  var sec=h('section',{class:'card'},[h('h2',{text:'Toutes les réservations'})]);
  if(!R.length)sec.appendChild(h('p',{class:'vide',text:'Aucune réservation notée.'}));
  R.slice().sort(function(a,b){return String(b.debut).localeCompare(String(a.debut))}).forEach(function(r){
    sec.appendChild(h('div',{class:'fac'+(r.paye?' payee':'')},[
      h('div',{class:'hd'},[h('div',{class:'mo'},[r.veh,h('small',{text:r.client+' · du '+jm(r.debut)+' au '+jm(r.fin)})]),h('span',{class:'pr',text:eur(nb(r.montant))}),h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer la réservation de '+r.client,onclick:function(){LOC().resas=R.filter(function(x){return x!==r});change()}})]),
      h('label',{class:'sw'},[h('input',{type:'checkbox',checked:r.paye,onchange:function(e){r.paye=e.target.checked;change()}}),r.paye?'Payée':'Pas encore payée'])
    ]));
  });
  blocs.push(sec);
  blocs.push(barresH('Locations encaissées par mois',[5,4,3,2,1,0].map(function(n){var d=deCle(AUJ);d.setDate(1);d.setMonth(d.getMonth()-n);var m=cle(d).slice(0,7);return [d.toLocaleDateString('fr-FR',{month:'short',year:'2-digit'}),R.filter(function(r){return String(r.debut).slice(0,7)===m}).reduce(function(a,r){return a+nb(r.montant)},0)]}),eur,'Aucune location notée sur six mois.'));
  blocs.push(barresH('Locations par véhicule',LOC().flotte.map(function(v){return [v.nom,R.filter(function(r){return r.veh===v.nom}).reduce(function(a,r){return a+nb(r.montant)},0)]}).filter(function(x){return x[1]>0}),eur,'Aucune location notée.'));
  return blocs;
}

/* ---------- graphiques ---------- */
function ns(tag,attrs){var e=document.createElementNS('http://www.w3.org/2000/svg',tag),k;for(k in attrs)e.setAttribute(k,attrs[k]);return e}
function fmtN(v){return (Math.round(v*10)/10).toLocaleString('fr-FR')}
function jourCourt(k){return deCle(k).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})}
function serie(n,fn){var a=[];for(var i=n-1;i>=0;i--){var k=decale(AUJ,-i);a.push([k,fn(k)])}return a}
/* courbe : une seule série dans le temps. pts = [[cléJour, valeur ou null]] */
function courbe(titre,pts,fmt){
  fmt=fmt||fmtN;
  var W=320,H=132,x0=6,x1=314,y0=12,y1=100, vals=pts.map(function(p){return p[1]==null?0:p[1]}), max=Math.max.apply(null,vals.concat([1]));
  var pas=Math.pow(10,Math.floor(Math.log(max)/Math.LN10)), haut=Math.ceil(max/pas)*pas; if(haut/2>=max)haut=haut/2;
  function X(i){return pts.length<2?(x0+x1)/2:x0+(x1-x0)*i/(pts.length-1)} function Y(v){return y1-(y1-y0)*v/haut}
  var svg=ns('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':titre,class:'g-svg'});
  [0,.5,1].forEach(function(f){var y=Y(haut*f);svg.appendChild(ns('line',{x1:x0,x2:x1,y1:y,y2:y,class:'g-grille'}));var t=ns('text',{x:x0,y:y-3,class:'g-axe','text-anchor':'start'});t.textContent=fmt(haut*f);svg.appendChild(t)});
  var d='',aire='',dernier=-1;
  pts.forEach(function(p,i){if(p[1]!=null){d+=(d?' L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1);dernier=i}});
  var rien=dernier<0||max===1&&vals.every(function(v){return !v});
  if(!rien){
    aire=d+' L'+X(dernier).toFixed(1)+' '+y1+' L'+X(pts.findIndex(function(p){return p[1]!=null})).toFixed(1)+' '+y1+' Z';
    svg.appendChild(ns('path',{d:aire,class:'g-aire'}));svg.appendChild(ns('path',{d:d,class:'g-ligne'}));
    svg.appendChild(ns('circle',{cx:X(dernier),cy:Y(pts[dernier][1]),r:4,class:'g-point'}));
  }
  [0,Math.floor((pts.length-1)/2),pts.length-1].forEach(function(i,n){var t=ns('text',{x:X(i),y:H-8,class:'g-axe','text-anchor':n===0?'start':(n===1?'middle':'end')});t.textContent=deCle(pts[i][0]).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});svg.appendChild(t)});
  var guide=ns('line',{x1:0,x2:0,y1:y0,y2:y1,class:'g-guide',visibility:'hidden'});svg.appendChild(guide);
  var tip=h('p',{class:'g-tip',text:rien?'Pas encore de chiffres notés.':'Dernier jour noté : '+fmt(pts[dernier][1])+' · touche la courbe pour voir un jour'});
  var zone=ns('rect',{x:x0,y:0,width:x1-x0,height:H,fill:'transparent'});
  function vise(e){var r=svg.getBoundingClientRect(), px=(e.clientX-r.left)/r.width*W, i=Math.max(0,Math.min(pts.length-1,Math.round((px-x0)/(x1-x0)*(pts.length-1))));
    guide.setAttribute('x1',X(i));guide.setAttribute('x2',X(i));guide.setAttribute('visibility','visible');
    tip.textContent=jourCourt(pts[i][0])+' : '+(pts[i][1]==null?'rien de noté':fmt(pts[i][1]))}
  if(!rien){zone.addEventListener('pointermove',vise);zone.addEventListener('pointerdown',vise)}
  svg.appendChild(zone);
  var kids=[h('h2',{text:titre}),tip,svg];
  if(!rien){
    var tb=h('table',{class:'g-table'},[h('tr',{},[h('th',{text:'Jour'}),h('th',{text:'Valeur'})])]);
    pts.forEach(function(p){if(p[1])tb.appendChild(h('tr',{},[h('td',{text:jourCourt(p[0])}),h('td',{text:fmt(p[1])})]))});
    kids.push(h('details',{class:'g-det'},[h('summary',{text:'Voir les chiffres'}),tb]));
  }
  return h('section',{class:'card gr'},kids);
}
/* barres horizontales : une grandeur par catégorie. items = [[libellé, valeur]] */
function barresH(titre,items,fmt,vide){
  fmt=fmt||fmtN;
  var max=Math.max.apply(null,items.map(function(x){return x[1]}).concat([0]));
  var sec=h('section',{class:'card gr'},[h('h2',{text:titre})]);
  if(!items.length||max<=0){sec.appendChild(h('p',{class:'g-tip',text:vide||'Pas encore de chiffres notés.'}));return sec}
  items.forEach(function(x){
    sec.appendChild(h('div',{class:'bh-l'},[h('span',{class:'bh-n',text:x[0]}),h('div',{class:'bh-p'},[h('i',{style:'width:'+Math.max(x[1]>0?1.5:0,100*x[1]/max)+'%'})]),h('span',{class:'bh-v',text:fmt(x[1])})]));
  });
  return sec;
}
/* deux scénarios par société. items = [[libellé, aujourd'hui, possible, rempli]] */
function barresDuo(items,fmt){
  var max=Math.max.apply(null,items.map(function(x){return Math.max(x[1],x[2],0)}).concat([1]));
  var bloc=h('div',{class:'duo'},[h('div',{class:'g-leg'},[h('span',{class:'lg-a',text:'Aujourd\'hui'}),h('span',{class:'lg-b',text:'Haut'})])]);
  items.forEach(function(x){
    function barre(v,cls,ok){return h('div',{class:'duo-b'},[h('div',{class:'bh-p'},[h('i',{class:cls,style:'width:'+Math.max(v>0?1.5:0,100*Math.max(v,0)/max)+'%'})]),h('span',{class:'bh-v',text:ok?fmt(v):'à remplir'})])}
    bloc.appendChild(h('div',{class:'duo-l'},[h('span',{class:'bh-n',text:x[0]}),h('div',{class:'duo-c'},[barre(x[1],'a',x[3]),barre(x[2],'b',x[4])])]));
  });
  return bloc;
}

/* ---------- prévisionnel ---------- */
var MARQUES=['gcs','marche','martin','location'];
function joursDuMois(k){var d=deCle(k);return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()}
function projette(lu){var mo=AUJ.slice(0,7),t=0,n=0,k;for(k in lu.src)if(k.slice(0,7)===mo){var v=lu.val(k);if(v>0){t+=v;n++}}return {total:n?t/n*joursDuMois(AUJ):0,jours:n}}
function autoCA(esp){
  if(esp==='marche')return projette({src:M().ventes,val:ventesJour});
  if(esp==='martin')return projette({src:MM().releves,val:function(k){return nb(MM().releves[k].ca)}});
  if(esp==='location')return {total:caLocMois(),jours:-1};
  return {total:0,jours:0};
}
function rapporte(esp,sc){
  var v=etat.prev[esp][sc], auto=sc==='reel'?autoCA(esp):{total:0,jours:0}, ca=nb(v.ca)||auto.total;
  var ok=ca>0&&nb(v.marge)>0&&nb(v.part)>0;
  return {ca:ca,auto:!nb(v.ca)&&auto.total>0,jours:auto.jours,ok:ok,res:ok?(ca*nb(v.marge)/100-nb(v.charges))*nb(v.part)/100:0};
}
function totalPrev(sc){var t=0,n=0;MARQUES.forEach(function(e){var r=rapporte(e,sc);if(r.ok){t+=r.res;n++}});return {t:t,n:n}}
function cartePrev(){
  var a=totalPrev('reel'), b=totalPrev('cible');
  return h('section',{class:'card gr'},[
    h('h2',{text:'Ce que tes sociétés te rapportent par mois'}),
    h('div',{class:'prev-t'},[h('div',{},[h('p',{class:'s-l',text:'Aujourd\'hui'}),h('p',{class:'s-v',text:a.n?eur(Math.round(a.t)):'à remplir'})]),h('div',{},[h('p',{class:'s-l',text:'Haut'}),h('p',{class:'s-v grand-v',text:b.n?eur(Math.round(b.t)):'à remplir'})])]),
    barresDuo(MARQUES.map(function(e){var r=rapporte(e,'reel'),c=rapporte(e,'cible');return [NOMS[e],r.res,c.res,r.ok,c.ok]}),function(v){return eur(Math.round(v))}),
    h('p',{class:'g-tip',text:'Calculé avec tes hypothèses, sur '+b.n+' société'+(b.n>1?'s':'')+' remplie'+(b.n>1?'s':'')+' sur 4. Avant impôts et cotisations.'}),
    h('button',{class:'btn sec',type:'button',text:'Régler mes hypothèses',onclick:function(){aller('previsions')}})
  ]);
}
function tuilePrev(esp){var c=rapporte(esp,'cible');return tuile({vers:'previsions',nom:'Ce que ça te rapporte',chiffre:c.ok?eur(Math.round(c.res)):'–',texte:c.ok?'par mois si tu fais tout':'Hypothèses à remplir'})}
function pPrev(){
  var a=totalPrev('reel'), b=totalPrev('cible');
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Si tu fais tout, par mois'}),h('p',{class:'mt',text:b.n?eur(Math.round(b.t)):'–'}),h('p',{class:'det',text:(a.n?'Aujourd\'hui : '+eur(Math.round(a.t))+'. ':'')+'Compté sur '+b.n+' société'+(b.n>1?'s':'')+' sur 4. Les autres attendent tes chiffres.'})]),
    h('section',{class:'card gr'},[h('h2',{text:'Par société'}),barresDuo(MARQUES.map(function(e){var r=rapporte(e,'reel'),c=rapporte(e,'cible');return [NOMS[e],r.res,c.res,r.ok,c.ok]}),function(v){return eur(Math.round(v))})]),
    h('p',{class:'note2',text:'Le calcul : chiffre du mois × marge après achats, moins les charges fixes, fois ta part. Ce sont tes hypothèses, pas une promesse. Avant impôts et cotisations.'})
  ];
  MARQUES.forEach(function(e){
    var P=etat.prev[e], g=h('div',{class:'pv'},[h('span',{}),h('span',{class:'pv-h',text:'Aujourd\'hui'}),h('span',{class:'pv-h',text:'Haut'})]);
    [['ca','Chiffre par mois (€)'],['marge','Marge après achats (%)'],['charges','Charges fixes par mois (€)'],['part','Ta part (%)']].forEach(function(c){
      g.appendChild(h('span',{text:c[1]}));
      ['reel','cible'].forEach(function(sc){
        var auto=(c[0]==='ca'&&sc==='reel')?autoCA(e):null;
        g.appendChild(h('input',{class:'in',type:'text',inputmode:'decimal',value:P[sc][c[0]]?String(P[sc][c[0]]).replace('.',','):'',placeholder:auto&&auto.total?String(Math.round(auto.total)):'–','aria-label':c[1]+' · '+(sc==='reel'?'aujourd\'hui':'si je fais tout')+' · '+NOMS[e],onchange:function(ev){P[sc][c[0]]=nb(ev.target.value);change()}}));
      });
    });
    var r=rapporte(e,'reel'), c=rapporte(e,'cible');
    g.appendChild(h('span',{class:'pv-r',text:'Pour toi, par mois'}));g.appendChild(h('span',{class:'pv-v',text:r.ok?eur(Math.round(r.res)):'à remplir'}));g.appendChild(h('span',{class:'pv-v',text:c.ok?eur(Math.round(c.res)):'à remplir'}));
    var kids=[h('h2',{text:NOMS[e]}),g];
    if(r.auto)kids.push(h('p',{class:'g-tip',text:r.jours>0?'Chiffre d\'aujourd\'hui : projection sur le mois d\'après les '+r.jours+' jours notés dans le sas.':'Chiffre d\'aujourd\'hui : les locations notées ce mois dans le sas.'}));
    if(P.note)kids.push(h('p',{class:'repere',text:P.note}));
    blocs.push(h('section',{class:'card','data-th':e},kids));
  });
  return blocs;
}
function tachesFaites14(){return serie(14,function(k){return etat.taches.filter(function(t){return t.fait&&t.faitLe===k}).length})}

/* ---------- vendeur et rachats (GCS) ---------- */
var TYPES_V=[['Réparation amenée',36],['Hydrogel',14],['Coque',8],['Téléphone vendu',0],['Autre',0]];
function VD(){return etat.vendeur}
function margeRachat(r){return r.statut==='vendu'&&nb(r.revente)?nb(r.revente)-nb(r.prix):0}
function margeVendeurJour(k){
  var t=0;VD().ventes.forEach(function(v){if(v.date===k)t+=nb(v.marge)});
  VD().rachats.forEach(function(r){if(r.statut==='vendu'&&r.dateVente===k)t+=margeRachat(r)});
  return t;
}
function margeVendeurEntre(a,b){var t=0;for(var k=a;k<=b;k=decale(k,1))t+=margeVendeurJour(k);return t}
function com(m){return Math.max(0,m)*nb(VD().taux)/100}
function enStock(){return VD().rachats.filter(function(r){return r.statut!=='vendu'})}
function pVendeur(){
  var mj=margeVendeurJour(jour), l=lundi(jour), ms=margeVendeurEntre(l,decale(l,6)), d1=jour.slice(0,8)+'01', mm=margeVendeurEntre(d1,jour);
  function stat(lab,val,sous){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val}),sous?h('p',{class:'s-s',text:sous}):null])}
  var quoi=h('input',{class:'in',type:'text',placeholder:tout('gcs-vendeur')?'Ce qu\'il a vendu':'Ce que tu as vendu',enterkeyhint:'done'});
  var type=selectDe(TYPES_V.map(function(x){return x[0]}),'','Type de vente');
  var marge=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Ta marge sur cette vente, en €'});
  function pre(){TYPES_V.forEach(function(x){if(x[0]===type.value)marge.value=x[1]?String(x[1]):''})}
  type.addEventListener('change',pre);pre();
  var err=h('p',{class:'hint'});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:jour===AUJ?'Marge ramenée aujourd\'hui':'Marge ramenée le '+jm(jour)}),h('p',{class:'mt',text:eur(mj)}),h('p',{class:'det',text:tout('gcs-vendeur')?'Sa commission à '+nb(VD().taux)+' % : '+eur(com(mj))+' · il te reste '+eur(mj-com(mj)):'Ta commission à '+nb(VD().taux)+' % : '+eur(com(mj))})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nb(marge.value)){err.textContent='Écris la marge de cette vente.';return}
      VD().ventes.push({id:id(),date:jour,quoi:quoi.value.trim()||type.value,type:type.value,marge:nb(marge.value)});change()}},
      [h('h2',{text:'Noter une vente'}),h('label',{},['Type',type]),h('label',{},['Détail',quoi]),h('label',{},['Marge',marge]),h('button',{class:'btn',type:'submit',text:'Noter'}),err])
  ];
  var auj=VD().ventes.filter(function(v){return v.date===jour}), sec=h('section',{class:'card'},[h('h2',{text:'Ventes du jour'})]);
  if(!auj.length)sec.appendChild(h('p',{class:'vide',text:(jour===AUJ?'Aucune vente notée aujourd\'hui.':'Aucune vente notée ce jour-là.')}));
  auj.forEach(function(v){sec.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[v.quoi,h('small',{text:v.type})]),h('span',{class:'pr',text:eur(nb(v.marge))}),h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer la vente : '+v.quoi,onclick:function(){VD().ventes=VD().ventes.filter(function(x){return x!==v});change()}})])]))});
  VD().rachats.filter(function(r){return r.statut==='vendu'&&r.dateVente===jour}).forEach(function(r){sec.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[r.modele,h('small',{text:'Téléphone racheté puis revendu'})]),h('span',{class:'pr',text:eur(margeRachat(r))})])]))});
  blocs.push(sec);
  blocs.push(h('section',{class:'card'},[h('h2',{text:tout('gcs-vendeur')?'Ce qu\'il rapporte':'Ce que tu gagnes'}),h('div',{class:'stats'},[
    stat('Marge, semaine',eur(ms)),stat(tout('gcs-vendeur')?'Sa commission':'Ta commission',eur(com(ms)),'semaine'),tout('gcs-vendeur')?stat('Pour toi',eur(ms-com(ms)),'semaine'):null,
    stat('Marge, mois',eur(mm)),stat(tout('gcs-vendeur')?'Sa commission':'Ta commission',eur(com(mm)),'mois'),tout('gcs-vendeur')?stat('Pour toi',eur(mm-com(mm)),'mois'):null])]));
  blocs.push(courbe('Marge ramenée par jour, 30 jours',serie(30,margeVendeurJour),eur));
  var taux=h('input',{class:'in',type:'text',inputmode:'decimal',value:String(VD().taux),'aria-label':'Taux de commission en %',onchange:function(e){VD().taux=nb(e.target.value);change()}});
  if(tout('gcs-vendeur'))blocs.push(h('section',{class:'card'},[h('h2',{text:'Sa règle'}),h('div',{class:'pg'},[h('span',{text:'Commission sur la marge (%)'}),taux]),h('p',{class:'note',text:'Pendant son stage, la commission affichée sert à mesurer ce qu\'il rapporte, pas à le payer. La marge d\'un téléphone racheté puis revendu vient toute seule de l\'onglet Rachats.'})]));
  return blocs;
}
function pRachats(){
  var st=enStock(), immobilise=st.reduce(function(a,r){return a+nb(r.prix)},0), d1=AUJ.slice(0,8)+'01';
  var vendus=VD().rachats.filter(function(r){return r.statut==='vendu'&&r.dateVente>=d1}), mm=vendus.reduce(function(a,r){return a+margeRachat(r)},0);
  var eco=VD().rachats.reduce(function(a,r){return a+(nb(r.plafond)?Math.max(0,nb(r.plafond)-nb(r.prix)):0)},0);
  function stat(lab,val){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val})])}
  var modele=h('input',{class:'in',type:'text',list:'modeles',placeholder:'iPhone 12, Samsung A54…',autocomplete:'off'});
  var qui=h('input',{class:'in',type:'text',placeholder:'Nom de la personne qui vend'});
  var prix=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Prix payé, en €'});
  var plaf=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Prix proposé par Tilko, en €'});
  var test=h('input',{type:'checkbox'}), piece=h('input',{type:'checkbox'}), err=h('p',{class:'hint'});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Téléphones rachetés en stock'}),h('p',{class:'mt',text:String(st.length)}),h('p',{class:'det',text:eur(immobilise)+' d\'argent dedans'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();
      if(!modele.value.trim()||!nb(prix.value)){err.textContent='Écris le modèle et le prix payé.';return}
      if(!test.checked||!piece.checked){err.textContent='Coche le test et la pièce d\'identité avant de noter le rachat.';return}
      if(nb(plaf.value)&&nb(prix.value)>nb(plaf.value)){err.textContent='Le prix dépasse le plafond Tilko. Baisse le prix ou demande l\'accord de Zak.';return}
      VD().rachats.push({id:id(),date:jour,modele:modele.value.trim(),qui:qui.value.trim(),prix:nb(prix.value),plafond:nb(plaf.value),statut:'stock',revente:0,dateVente:''});change()}},
      [h('h2',{text:'Noter un rachat'}),h('label',{},['Modèle',modele]),h('datalist',{id:'modeles'},MODELES.map(function(m){return h('option',{value:m[0]})})),
       h('label',{},['Vendu par',qui]),h('div',{class:'g2'},[h('label',{},['Prix payé',prix]),h('label',{},['Plafond Tilko',plaf])]),
       h('label',{class:'sw'},[test,'Téléphone testé devant le vendeur']),h('label',{class:'sw'},[piece,'Pièce d\'identité vérifiée']),
       h('button',{class:'btn',type:'submit',text:'Noter le rachat'}),err]),
    h('section',{class:'card'},[h('h2',{text:'Ce mois'}),h('div',{class:'stats'},[stat('Revendus',String(vendus.length)),stat('Marge',eur(mm)),stat('Négocié sous le plafond',eur(eco))])])
  ];
  var sec=h('section',{class:'card'},[h('h2',{text:'Tous les rachats'})]);
  if(!VD().rachats.length)sec.appendChild(h('p',{class:'vide',text:'Aucun rachat noté.'}));
  VD().rachats.slice().sort(function(a,b){return (a.statut==='vendu')-(b.statut==='vendu')||String(b.date).localeCompare(String(a.date))}).forEach(function(r){
    var sel=selectDe(['En stock','Vendu'],r.statut==='vendu'?'Vendu':'En stock','Statut de '+r.modele);sel.className='in st';
    var rev=h('input',{class:'in',type:'text',inputmode:'decimal',value:r.revente?String(r.revente).replace('.',','):'',placeholder:'Prix de revente','aria-label':'Prix de revente · '+r.modele});
    sel.addEventListener('change',function(){r.statut=sel.value==='Vendu'?'vendu':'stock';r.dateVente=r.statut==='vendu'?jour:'';change()});
    rev.addEventListener('change',function(){r.revente=nb(rev.value);change()});
    sec.appendChild(h('div',{class:'fac'+(r.statut==='vendu'?' payee':'')},[
      h('div',{class:'hd'},[h('div',{class:'mo'},[r.modele,h('small',{text:'Racheté le '+jm(r.date)+(r.qui?' à '+r.qui:'')+(r.plafond?' · plafond '+eur(r.plafond):'')})]),h('span',{class:'pr',text:eur(nb(r.prix))}),h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer le rachat : '+r.modele,onclick:function(){VD().rachats=VD().rachats.filter(function(x){return x!==r});change()}})]),
      h('div',{class:'g2'},[h('label',{},['Statut',sel]),h('label',{},['Revendu à',rev])]),
      r.statut==='vendu'&&nb(r.revente)?h('p',{class:'hint'},['Marge : ',h('b',{text:eur(margeRachat(r))})]):null
    ]));
  });
  blocs.push(sec);
  blocs.push(h('p',{class:'note2',text:'Le plafond, c\'est le prix que propose le générateur de Tilko. Tout ce qui est négocié en dessous, c\'est de la marge en plus.'}));
  return blocs;
}

/* ---------- plans à cocher (Martin Market, Cap 31 décembre) ---------- */
function planVue(titre,sous,semaines,fait){
  var total=semaines.reduce(function(a,w){return a+w.taches.length},0), n=0;
  semaines.forEach(function(w){w.taches.forEach(function(t){if(fait[t[0]])n++})});
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:titre}),h('p',{class:'mt'},[String(n),h('small',{text:' / '+total})]),h('div',{class:'barre grande'},[h('i',{style:'width:'+Math.round(100*n/Math.max(1,total))+'%'})]),h('p',{class:'det',text:sous})])];
  semaines.forEach(function(w){
    var enCours=AUJ>=w.from&&AUJ<=w.to, f=w.taches.filter(function(t){return fait[t[0]]}).length;
    var d=h('details',{class:'card',open:enCours},[h('summary',{},[h('span',{},[w.nom,h('small',{class:'sm',text:w.dates+' · '+f+' / '+w.taches.length+(enCours?' · en cours':'')})])]),w.prio?h('p',{class:'repere prio',text:w.prio}):null]);
    w.taches.forEach(function(t){
      d.appendChild(h('div',{class:'tache'+(fait[t[0]]?' faite':'')},[h('label',{},[h('input',{type:'checkbox',checked:!!fait[t[0]],onchange:function(e){fait[t[0]]=e.target.checked;sauver();e.target.closest('.tache').classList.toggle('faite',e.target.checked)}}),h('span',{text:t[1]})])]));
    });
    blocs.push(d);
  });
  return blocs;
}
function capFait(){var n=0;GRAINE.capSemaines.forEach(function(w){w.taches.forEach(function(t){if(etat.cap.fait[t[0]])n++})});return n}
function capTotal(){return GRAINE.capSemaines.reduce(function(a,w){return a+w.taches.length},0)}
function pCap(){return planVue('Cap 31 décembre','Ton plan du 20 novembre au 31 décembre. Les coches déjà faites sont reprises.',GRAINE.capSemaines,etat.cap.fait)}

/* ---------- suivi clients (GCS) ---------- */
var ST_CLIENT=['À faire','En cours','Client à rappeler','Fait'];
function clientsOuverts(){return etat.clients.filter(function(c){return c.statut!=='Fait'})}
function pClients(){
  var ouv=clientsOuverts(), retard=ouv.filter(function(c){return c.echeance&&c.echeance<AUJ}).length;
  var nom=h('input',{class:'in',type:'text',placeholder:'Nom du client'}), tel=h('input',{class:'in',type:'tel',placeholder:'Téléphone'}), app=h('input',{class:'in',type:'text',placeholder:'Appareil'});
  var dem=h('input',{class:'in',type:'text',placeholder:'Ce qu\'il demande'}), af=h('input',{class:'in',type:'text',placeholder:'Ce qu\'il faut faire'}), ech=h('input',{class:'in',type:'date'}), err=h('p',{class:'hint'});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Demandes clients à traiter'}),h('p',{class:'mt',text:String(ouv.length)}),h('p',{class:'det',text:retard?pl(retard,'demande en retard','demandes en retard'):'Aucune demande en retard.'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()||!dem.value.trim()){err.textContent='Écris le nom du client et sa demande.';return}
      etat.clients.push({id:id(),client:nom.value.trim(),tel:tel.value.trim(),appareil:app.value.trim(),demande:dem.value.trim(),afaire:af.value.trim(),echeance:ech.value,statut:'À faire',prix:'',notes:'',recu:jour});change()}},
      [h('h2',{text:'Nouvelle demande'}),h('div',{class:'g2'},[h('label',{},['Client',nom]),h('label',{},['Téléphone',tel])]),h('label',{},['Appareil',app]),h('label',{},['Demande',dem]),h('label',{},['À faire',af]),h('label',{},['Pour le',ech]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err])
  ];
  var liste=etat.clients.slice().sort(function(a,b){return (a.statut==='Fait')-(b.statut==='Fait')||String(a.echeance||'9999').localeCompare(String(b.echeance||'9999'))});
  if(!liste.length)blocs.push(h('p',{class:'vide',text:'Aucune demande notée.'}));
  liste.forEach(function(c){
    var sel=selectDe(ST_CLIENT,c.statut,'Statut de '+c.client);sel.className='in st';
    sel.addEventListener('change',function(){c.statut=sel.value;change()});
    function champ(lab,k,type,ph){
      var i=h(type==='area'?'textarea':'input',{class:'in',value:c[k]||'',placeholder:ph,'aria-label':lab+' · '+c.client});
      if(type!=='area')i.type=type;else i.rows=2;
      i.addEventListener('change',function(){c[k]=i.value;sauver()});return h('label',{},[lab,i]);
    }
    var tel=c.tel?h('a',{class:'tel',href:'tel:'+String(c.tel).replace(/\s/g,''),text:c.tel}):null;
    var enRetard=c.statut!=='Fait'&&c.echeance&&c.echeance<AUJ;
    blocs.push(h('article',{class:'card bo'+(c.statut==='Fait'?' s-non':(enRetard?' s-int':''))},[
      h('div',{class:'bh'},[h('div',{class:'bn'},[c.client,h('small',{text:(c.appareil?c.appareil+' · ':'')+'reçu le '+jm(c.recu)+(enRetard?' · en retard':'')})]),tel]),
      h('p',{class:'grand',text:c.demande}),
      sel,
      h('div',{class:'g2'},[champ('À faire','afaire','area','Ce qu\'il faut faire'),champ('Notes','notes','area','Notes')]),
      h('div',{class:'g2'},[champ('Pour le','echeance','date',''),champ('Prix (€)','prix','text','–')])
    ]));
  });
  return blocs;
}

/* ---------- stagiaires (GCS) ---------- */
var QUI=['Les deux','Moussa','Samy'], jourStag=null, toutStag=tout('gcs-stagiaires');
ctx.alias().forEach(function(a){if(QUI.indexOf(a)<0)QUI.push(a)});
function S(){return etat.stagiaires}
function stagJour(){var j=S().jours, k=jourStag;if(k&&j.some(function(x){return x.d===k}))return k;
  var n=j.filter(function(x){return x.d>=AUJ})[0];return (n||j[j.length-1]||{d:AUJ}).d}
function stagListe(d){var j=S().jours.filter(function(x){return x.d===d})[0];
  return S().routine.map(function(r){return {k:d+'|'+r.id,t:r.t,qui:r.qui,src:r,rout:true}}).concat((j?j.taches:[]).map(function(t){return {k:d+'|'+t.id,t:t.t,qui:t.qui,src:t,jour:j}}))}
function stagFait(d){return stagListe(d).filter(function(x){return S().fait[x.k]}).length}
function nomJour(d){var p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
function courtJour(d){var p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')+' '+(+p[2])}
function tuileStag(){var d=stagJourTuile(), l=stagListe(d), f=stagFait(d);
  return tuile({vers:'gcs-stagiaires',nom:'Stagiaires',chiffre:f+' / '+l.length,barre:l.length?Math.round(f*100/l.length):0,texte:(d===AUJ?'tâches faites aujourd\'hui':'tâches prévues '+nomJour(d))})}
function stagJourTuile(){var j=S().jours, n=j.filter(function(x){return x.d>=AUJ})[0];return (n||j[j.length-1]||{d:AUJ}).d}
function pStagiaires(){
  var d=stagJour(), l=stagListe(d), f=stagFait(d), jr=S().jours.filter(function(x){return x.d===d})[0];
  var reste=S().jours.filter(function(x){return x.d>=AUJ}).length;
  var txt=h('input',{class:'in',type:'text',placeholder:'Nouvelle tâche pour ce jour'}), qui=selectDe(QUI,'Les deux','Pour qui'), err=h('p',{class:'hint'});
  function ligne(x){
    return h('div',{class:'tache'+(S().fait[x.k]?' faite':'')},[
      h('label',{},[h('input',{type:'checkbox',checked:!!S().fait[x.k],onchange:function(e){if(e.target.checked)S().fait[x.k]=true;else delete S().fait[x.k];change()}}),h('span',{},[x.t,h('small',{class:'t-esp',text:x.qui+(x.rout?' · tous les jours':'')})])]),
      !toutStag?null:h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer : '+x.t,onclick:function(){
        if(x.rout)S().routine=S().routine.filter(function(r){return r!==x.src});else x.jour.taches=x.jour.taches.filter(function(t){return t!==x.src});change()}})
    ]);
  }
  var duJour=l.filter(function(x){return !x.rout}), rout=l.filter(function(x){return x.rout});
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:nomJour(d)}),h('p',{class:'mt'},[String(f),h('small',{text:' / '+l.length})]),h('p',{class:'det',text:(jr&&jr.titre?jr.titre+'. ':'')+(reste?pl(reste,'jour de stage restant','jours de stage restants')+'.':'Stage terminé.')})]),
    h('div',{class:'jours','role':'group','aria-label':'Choisir le jour'},S().jours.map(function(j){var n=stagListe(j.d).length, k=stagFait(j.d);
      return h('button',{type:'button','aria-pressed':String(j.d===d),class:(n&&k===n?'ok':''),text:courtJour(j.d),'aria-label':nomJour(j.d)+', '+k+' sur '+n,onclick:function(){jourStag=j.d;rendre()}})})),
    h('section',{class:'card'},[h('h2',{text:toutStag?'À leur faire faire ce jour-là':'À faire ce jour-là'})].concat(duJour.length?duJour.map(ligne):[h('p',{class:'hint',text:'Rien de prévu ce jour-là.'})])),
    h('section',{class:'card'},[h('h2',{text:'Tous les jours'})].concat(rout.map(ligne))),
    (!toutStag||!jr)?null:h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!txt.value.trim()){err.textContent='Écris la tâche.';return}
      jr.taches.push({id:id(),t:txt.value.trim(),qui:qui.value});change()}},
      [h('h2',{text:'Ajouter une tâche'}),h('label',{},['Tâche',txt]),h('label',{},['Pour qui',qui]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]),
    barresH('Tâches faites, jour par jour',S().jours.map(function(j){return [courtJour(j.d),stagFait(j.d)]}),null,'Rien de coché pour l\'instant.'),
    h('p',{class:'note2',text:toutStag?'Moussa et Samy cochent leurs tâches depuis leur téléphone, avec leur compte. Les ventes de la journée se notent dans Vendeur.':'Coche chaque tâche dès qu\'elle est faite.'})
  ];
}

/* ---------- colis (GCS) ---------- */
var ST_COLIS=['À appeler','Prévenu','Récupéré','Retourné'];
function colisAFaire(){return etat.colis.filter(function(c){return c.statut==='À appeler'||c.statut==='Prévenu'}).length}
function pColis(){
  var n=etat.colis.length, rec=etat.colis.filter(function(c){return c.statut==='Récupéré'}).length;
  var nom=h('input',{class:'in',type:'text',placeholder:'Nom sur le colis'}), tel=h('input',{class:'in',type:'tel',placeholder:'Téléphone, si tu l\'as'}), err=h('p',{class:'hint'});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Colis à rendre'}),h('p',{class:'mt'},[String(colisAFaire()),h('small',{text:' / '+n})]),h('p',{class:'det',text:n?pl(rec,'colis récupéré','colis récupérés')+' sur '+n:'Note ici chaque colis retrouvé, puis appelle son destinataire.'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le nom qui est sur le colis.';return}
      etat.colis.push({id:id(),nom:nom.value.trim(),tel:tel.value.trim(),statut:'À appeler',note:'',date:jour});change()}},
      [h('h2',{text:'Ajouter un colis'}),h('label',{},['Nom',nom]),h('label',{},['Téléphone',tel]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]),
    barresH('Où en sont les colis',ST_COLIS.map(function(s){return [s,etat.colis.filter(function(c){return c.statut===s}).length]}),null,'Aucun colis noté.')
  ];
  etat.colis.slice().sort(function(a,b){return ST_COLIS.indexOf(a.statut)-ST_COLIS.indexOf(b.statut)}).forEach(function(c){
    var sel=selectDe(ST_COLIS,c.statut,'Statut du colis de '+c.nom);sel.className='in st';
    sel.addEventListener('change',function(){c.statut=sel.value;change()});
    var note=h('input',{class:'in',type:'text',value:c.note||'',placeholder:'Note','aria-label':'Note · '+c.nom});
    note.addEventListener('change',function(){c.note=note.value;sauver()});
    blocs.push(h('article',{class:'card bo'+(c.statut==='Récupéré'||c.statut==='Retourné'?' s-non':'')},[
      h('div',{class:'bh'},[h('div',{class:'bn'},[c.nom,h('small',{text:'Noté le '+jm(c.date)})]),c.tel?h('a',{class:'tel',href:'tel:'+String(c.tel).replace(/\s/g,''),text:c.tel}):null,h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer le colis de '+c.nom,onclick:function(){etat.colis=etat.colis.filter(function(x){return x!==c});change()}})]),
      sel,note
    ]));
  });
  return blocs;
}

/* ---------- planning de l'équipe (Marché) ---------- */
var JOURS=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
var CRENEAUX=[['','–',0],['M','Matin',6],['A','Après-midi',6],['J','Journée',12],['R','Repos',0]];
function heuresDe(pid){var s=etat.planning.semaine[pid]||{},t=0;for(var i=0;i<7;i++)CRENEAUX.forEach(function(c){if(c[0]===(s[i]||''))t+=c[2]});return t}
function trous(){
  var out=[];
  ['Caisse','Boucherie'].forEach(function(poste){
    var gens=etat.planning.equipe.filter(function(p){return p.poste===poste});
    for(var i=0;i<7;i++){
      var matin=gens.some(function(p){var v=(etat.planning.semaine[p.id]||{})[i];return v==='M'||v==='J'}), aprem=gens.some(function(p){var v=(etat.planning.semaine[p.id]||{})[i];return v==='A'||v==='J'});
      if(!matin)out.push(poste+' · '+JOURS[i]+' matin');
      if(!aprem)out.push(poste+' · '+JOURS[i]+' après-midi');
    }
  });
  return out;
}
function planningRempli(){var k,i;for(k in etat.planning.semaine)for(i in etat.planning.semaine[k])if(etat.planning.semaine[k][i])return true;return false}
function pPlanning(){
  var t=trous(), rempli=planningRempli();
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Créneaux sans personne'}),h('p',{class:'mt',text:rempli?String(t.length):'–'}),h('p',{class:'det',text:rempli?(t.length?'Sur 28 créneaux à couvrir, caisse et boucherie, 7 jours sur 7.':'Tout est couvert, caisse et boucherie, 7 jours sur 7.'):'Le planning est vide. Choisis un créneau pour chaque personne et chaque jour.'})])];
  ['Caisse','Boucherie','Autre'].forEach(function(poste){
    var gens=etat.planning.equipe.filter(function(p){return p.poste===poste});
    if(!gens.length)return;
    blocs.push(h('h2',{class:'cat',text:poste}));
    gens.forEach(function(p){
      if(!etat.planning.semaine[p.id])etat.planning.semaine[p.id]={};
      var hrs=heuresDe(p.id);
      var g=h('div',{class:'sem7'},JOURS.map(function(j,i){
        var s=h('select',{class:'in','aria-label':p.nom+' · '+j},CRENEAUX.map(function(c){return h('option',{value:c[0],text:c[1]})}));
        s.value=etat.planning.semaine[p.id][i]||'';
        s.addEventListener('change',function(){etat.planning.semaine[p.id][i]=s.value;change()});
        return h('label',{},[j,s]);
      }));
      blocs.push(h('article',{class:'card'},[
        h('div',{class:'bh'},[h('div',{class:'bn'},[p.nom,h('small',{text:p.note||poste})]),h('span',{class:hrs?'pr':'pr zero0',text:hrs+' h'}),h('button',{class:'x',type:'button',text:'×','aria-label':'Retirer '+p.nom+' du planning',onclick:function(){etat.planning.equipe=etat.planning.equipe.filter(function(x){return x!==p});delete etat.planning.semaine[p.id];change()}})]),
        g
      ]));
    });
  });
  if(rempli&&t.length)blocs.push(h('section',{class:'card'},[h('h2',{text:'À couvrir'}),h('ul',{class:'offre'},t.slice(0,28).map(function(x){return h('li',{text:x})}))]));
  blocs.push(barresH('Heures par personne, sur la semaine',etat.planning.equipe.map(function(p){return [p.nom,heuresDe(p.id)]}),function(v){return v+' h'},'Aucune heure posée.'));
  var nom=h('input',{class:'in',type:'text',placeholder:'Prénom'}), poste=selectDe(['Caisse','Boucherie','Autre'],'Caisse','Poste'), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le prénom.';return}
    etat.planning.equipe.push({id:id(),nom:nom.value.trim(),poste:poste.value,note:''});change()}},
    [h('h2',{text:'Ajouter quelqu\'un'}),h('label',{},['Prénom',nom]),h('label',{},['Poste',poste]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  blocs.push(h('p',{class:'note2',text:'Semaine type. Le magasin ouvre de 8 h à 20 h : matin et après-midi comptent 6 heures chacun, une journée 12 heures. Au-delà de 35 heures par semaine, vérifie le contrat de la personne.'}));
  return blocs;
}


/* ---------- équipe et droits (patron) ---------- */
var eqOuvert=null, eqMsg='';
var PAGES_MOI=['gcs-stagiaires','gcs-vendeur','gcs-rachats','gcs-atelier','gcs-jour','gcs-fond','marche-taches','martin-taches','location-taches','perso-taches'];
var NIVEAUX=[[0,'Rien'],[1,'Voir'],[2,'Modifier']];
function nomRole(r){var x=ctx.roles().filter(function(y){return y.id===r})[0];return x?x.nom:r}
function action(promesse,ok){
  statut('Enregistrement…');
  promesse.then(function(){eqMsg=ok||'';return ctx.recharger()},function(e){eqMsg='Refusé : '+((e&&e.message)||e);rendre()});
}
function pEquipe(){
  var eq=ctx.equipeTous(), actifs=eq.filter(function(p){return p.actif});
  var nom=h('input',{class:'in',type:'text',placeholder:'Prénom et nom',autocomplete:'off'});
  var mail=h('input',{class:'in',type:'email',placeholder:'adresse@exemple.fr',autocomplete:'off',autocapitalize:'none'});
  var mdp=h('input',{class:'in',type:'text',placeholder:'8 caractères au moins',autocomplete:'off',autocapitalize:'none'});
  var role=h('select',{class:'in'},ctx.roles().filter(function(r){return r.id!=='patron'}).map(function(r){return h('option',{value:r.id,text:r.nom})}));
  var err=h('p',{class:'hint',text:eqMsg});eqMsg='';
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Équipe'}),h('p',{class:'mt',text:String(actifs.length)}),h('p',{class:'det',text:pl(actifs.length,'compte actif','comptes actifs')+' sur '+eq.length+'. Toi seul peux créer un compte ou changer un droit.'})]),
    err,
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();
      if(!nom.value.trim()||!mail.value.trim()){err.textContent='Écris le nom et l\'e-mail.';return}
      if(mdp.value.length<8){err.textContent='Le mot de passe doit faire 8 caractères au moins.';return}
      action(ctx.api.creer({nom:nom.value.trim(),email:mail.value.trim().toLowerCase(),mot_de_passe:mdp.value,role_id:role.value}),'Compte créé. Donne-lui son e-mail et son mot de passe.')}},
      [h('h2',{text:'Créer un compte'}),h('label',{},['Nom',nom]),h('label',{},['E-mail',mail]),h('label',{},['Mot de passe de départ',mdp]),h('label',{},['Rôle',role]),h('button',{class:'btn',type:'submit',text:'Créer le compte'}),
       h('p',{class:'note',text:'Le rôle pré-coche les pages. Tu peux ensuite changer chaque page, compte par compte.'})])
  ];
  eq.slice().sort(function(a,b){return (b.actif-a.actif)||a.nom.localeCompare(b.nom)}).forEach(function(p){blocs.push(ficheMembre(p))});
  var nr=h('input',{class:'in',type:'text',placeholder:'Nom du nouveau rôle'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nr.value.trim())return;action(ctx.api.creerRole(nr.value.trim()),'Rôle créé. Règle les pages d\'un compte, puis enregistre-les comme modèle.')}},
    [h('h2',{text:'Créer un rôle'}),h('div',{class:'ligne'},[nr,h('button',{class:'btn',type:'submit',text:'Créer'})]),h('p',{class:'note',text:'Rôles : '+ctx.roles().map(function(r){return r.nom}).join(', ')+'.'})]));
  blocs.push(barresH('Comptes actifs par rôle',ctx.roles().map(function(r){return [r.nom,actifs.filter(function(p){return p.role_id===r.id}).length]}).filter(function(x){return x[1]>0}),null,'Aucun compte.'));
  return blocs;
}
function ficheMembre(p){
  var moi=p.id===ctx.profil.id, patron=p.role_id==='patron', ouvert=eqOuvert===p.id;
  var tete=h('div',{class:'bh'},[h('div',{},[h('p',{class:'bn',text:p.nom+(moi?' (toi)':'')}),h('p',{class:'hint',text:p.email})]),h('span',{class:'pr'+(p.actif?'':' zero0'),text:p.actif?nomRole(p.role_id):'Désactivé'})]);
  var kids=[tete];
  if(patron){kids.push(h('p',{class:'note',text:'Le patron voit et modifie tout.'}));return h('section',{class:'card bo s-cli'},kids)}
  kids.push(h('button',{class:'btn sec',type:'button',text:ouvert?'Fermer':'Régler ses droits',onclick:function(){eqOuvert=ouvert?null:p.id;rendre()}}));
  if(ouvert){
    var d=ctx.droitsDe(p.id);
    var selRole=h('select',{class:'in'},ctx.roles().filter(function(r){return r.id!=='patron'}).map(function(r){return h('option',{value:r.id,text:r.nom})}));selRole.value=p.role_id;
    selRole.addEventListener('change',function(){if(confirm('Changer de rôle remet ses pages comme le modèle du rôle. Continuer ?'))action(ctx.api.role(p.id,selRole.value),'Rôle changé.');else selRole.value=p.role_id});
    var alias=h('input',{class:'in',type:'text',value:p.alias||'',placeholder:'Moussa, Samy…','aria-label':'Prénom dans les tâches des stagiaires',onchange:function(e){action(ctx.api.majProfil(p.id,{alias:e.target.value.trim()||null}))}});
    var taux=h('input',{class:'in',type:'text',inputmode:'decimal',value:p.taux_commission==null?'':String(p.taux_commission),placeholder:'Taux général','aria-label':'Commission en %',onchange:function(e){action(ctx.api.majProfil(p.id,{taux_commission:e.target.value.trim()===''?null:nb(e.target.value)}))}});
    kids.push(h('div',{class:'form'},[h('label',{},['Rôle',selRole]),h('label',{},['Adresse e-mail',h('input',{class:'in',type:'email',value:p.email||'',autocapitalize:'none','aria-label':'Adresse e-mail de '+p.nom,onchange:function(e){var v=e.target.value.trim().toLowerCase();if(v&&v!==p.email&&confirm('Changer l\'adresse de '+p.nom+' pour '+v+' ?'))action(ctx.api.emailDe(p.id,v),'Adresse changée pour '+p.nom+'.');else e.target.value=p.email||''}})]),h('label',{},['Prénom dans les tâches des stagiaires',alias]),h('label',{},['Commission sur la marge (%), s\'il vend',taux])]));
    ESPACES.concat([['zak','Tout le sas']]).forEach(function(e){
      var pages=ctx.pagesListe().filter(function(x){return x.espace===e[0]&&x.id!=='equipe'&&x.id!=='journal'});
      if(!pages.length)return;
      kids.push(h('p',{class:'cat',text:e[1]}));
      pages.forEach(function(pg){
        var dr=d[pg.id]||{niveau:0,portee:'tout'};
        var seg=h('div',{class:'seg',role:'group','aria-label':pg.nom},NIVEAUX.map(function(n){
          return h('button',{type:'button',text:n[1],'aria-pressed':String(dr.niveau===n[0]),onclick:function(){action(ctx.api.droit(p.id,pg.id,n[0],dr.portee))}})}));
        var ligne=[h('p',{class:'bn',text:pg.nom}),seg];
        if(PAGES_MOI.indexOf(pg.id)>=0&&dr.niveau>0)ligne.push(h('label',{class:'sw'},[h('input',{type:'checkbox',checked:dr.portee==='moi',onchange:function(ev){action(ctx.api.droit(p.id,pg.id,dr.niveau,ev.target.checked?'moi':'tout'))}}),'Seulement ses lignes à lui']));
        kids.push(h('div',{class:'stack'},ligne));
      });
    });
    var nm=h('input',{class:'in',type:'text',placeholder:'Nouveau mot de passe',autocomplete:'off',autocapitalize:'none'});
    kids.push(h('p',{class:'cat',text:'Compte'}));
    kids.push(h('div',{class:'ligne'},[nm,h('button',{class:'btn sec',type:'button',text:'Changer',onclick:function(){if(nm.value.length<8){eqMsg='Le mot de passe doit faire 8 caractères au moins.';rendre();return}action(ctx.api.motDePasse(p.id,nm.value),'Mot de passe changé pour '+p.nom+'.')}})]));
    kids.push(h('button',{class:'btn sec',type:'button',text:'Enregistrer ses pages comme modèle du rôle « '+nomRole(p.role_id)+' »',onclick:function(){action(ctx.api.modele(p.id,p.role_id),'Modèle du rôle mis à jour.')}}));
    kids.push(h('button',{class:'btn'+(p.actif?' sec':''),type:'button',text:p.actif?'Désactiver ce compte':'Réactiver ce compte',onclick:function(){action(ctx.api.actif(p.id,!p.actif),p.actif?p.nom+' n\'a plus accès.':p.nom+' a de nouveau accès.')}}));
    if(p.actif)kids.push(h('p',{class:'note',text:'Un compte désactivé perd l\'accès tout de suite. Ses saisies restent.'}));
  }
  return h('section',{class:'card bo '+(p.actif?'s-int':'s-non')},kids);
}

/* ---------- journal (patron) ---------- */
var jrLignes=null, jrCharge=false;
var TABLES={taches:'une tâche',boites:'une boîte pro',clients:'une demande client',colis:'un colis',ventes:'une vente',rachats:'un rachat',atelier_jours:'une journée d\'atelier',atelier_lignes:'une réparation',atelier_primes:'une prime',stag_taches:'une tâche de stagiaire',stag_coches:'une coche de stagiaire',stag_jours:'un jour de stage',fournisseurs:'un fournisseur',produits:'un produit',factures:'une facture',courses:'une course',ventes_rayon:'les ventes d\'un rayon',planning_equipe:'une personne du planning',planning_creneaux:'un créneau du planning',releves:'un relevé du soir',vehicules:'un véhicule',reservations:'une réservation',previsions:'le prévisionnel',previsions_notes:'une note du prévisionnel',plan_taches:'une case d\'un plan',plan_semaines:'une semaine d\'un plan',reglages:'un réglage',profils:'un compte',droits:'un droit'};
var VERBES={insert:'a ajouté',update:'a modifié',delete:'a supprimé'};
function resumeJournal(l){var d=l.donnees||{};var t=d.texte||d.nom||d.client||d.modele||d.quoi||d.veh_nom||d.four_nom||d.page_id||d.cle||d.date||d.jour||'';return String(t).slice(0,90)}
function pJournal(){
  if(!jrCharge){jrCharge=true;ctx.api.journal().then(function(r){jrLignes=r;if(vue==='journal')rendre()},function(){jrLignes=[];if(vue==='journal')rendre()})}
  var noms={};ctx.equipeTous().forEach(function(p){noms[p.id]=p.nom});
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Journal'}),h('p',{class:'mt',text:jrLignes?String(jrLignes.length):'…'}),h('p',{class:'det',text:'Les dernières actions de toute l\'équipe, les plus récentes en premier.'})]),
    h('button',{class:'btn sec',type:'button',text:'Actualiser',onclick:function(){jrCharge=false;jrLignes=null;rendre()}})];
  if(!jrLignes)return blocs.concat([h('p',{class:'load',text:'Lecture du journal…'})]);
  var par={};jrLignes.forEach(function(l){var n=noms[l.qui]||'Compte supprimé';par[n]=(par[n]||0)+1});
  blocs.push(barresH('Actions par personne',Object.keys(par).map(function(n){return [n,par[n]]}).sort(function(a,b){return b[1]-a[1]}),null,'Rien pour l\'instant.'));
  var sec=h('section',{class:'card'},[h('h2',{text:'Dernières actions'})]);
  if(!jrLignes.length)sec.appendChild(h('p',{class:'vide',text:'Aucune action notée pour l\'instant.'}));
  jrLignes.forEach(function(l){var q=new Date(l.quand);
    sec.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[(noms[l.qui]||'Compte supprimé')+' '+(VERBES[l.action]||l.action)+' '+(TABLES[l.table_nom]||l.table_nom),h('small',{text:resumeJournal(l)})]),h('span',{class:'pr zero0',text:q.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' '+q.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})})])]))});
  blocs.push(sec);
  return blocs;
}

/* ---------- mon compte ---------- */
var cpMsg='';
function pCompte(){
  var m1=h('input',{class:'in',type:'password',placeholder:'Nouveau mot de passe',autocomplete:'new-password'});
  var err=h('p',{class:'hint',text:cpMsg});cpMsg='';
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Mon compte'}),h('p',{class:'mt long',text:ctx.profil.nom}),h('p',{class:'det',text:nomRole(ctx.profil.role_id)+' · '+ctx.profil.email})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(m1.value.length<8){err.textContent='8 caractères au moins.';return}
      ctx.api.monMotDePasse(m1.value).then(function(){cpMsg='Mot de passe changé.';rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})}},
      [h('h2',{text:'Changer mon mot de passe'}),m1,h('button',{class:'btn',type:'submit',text:'Changer'}),err]),
    h('button',{class:'btn sec',type:'button',text:'Me déconnecter',onclick:function(){ctx.api.deconnexion()}})
  ];
}

/* ---------- flotte : photo et plaque de chaque véhicule ---------- */
var photosVues={};
function photoReduite(fichier){
  return new Promise(function(ok,non){
    var url=URL.createObjectURL(fichier), im=new Image();
    im.onload=function(){
      var r=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
      var c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*r);c.height=Math.round(im.naturalHeight*r);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
      c.toBlob(function(b){b?ok(b):non(new Error('Image illisible.'))},'image/jpeg',0.84);
    };
    im.onerror=function(){URL.revokeObjectURL(url);non(new Error('Image illisible.'))};
    im.src=url;
  });
}
function cadrePhoto(v,ecrit){
  var zone=h('div',{class:'vphoto'});
  if(v.photo){
    var img=h('img',{alt:'Photo : '+v.nom,loading:'lazy'});
    zone.appendChild(img);
    if(photosVues[v.photo])img.src=photosVues[v.photo];
    else ctx.api.photoUrl(v.photo).then(function(u){photosVues[v.photo]=u;img.src=u},function(){img.remove();zone.appendChild(h('p',{class:'vvide',text:'La photo ne se charge pas.'}))});
  } else zone.appendChild(h('p',{class:'vvide',text:'Photo à ajouter'}));
  if(ecrit){
    var champ=h('input',{type:'file',accept:'image/*',class:'libre','aria-label':'Photo de '+v.nom});
    var bouton=h('label',{class:'vajout'},[champ,h('span',{text:v.photo?'Changer la photo':'Ajouter une photo'})]);
    champ.addEventListener('change',function(){
      var f=champ.files&&champ.files[0];if(!f)return;
      statut('Envoi de la photo…');
      photoReduite(f).then(function(b){return ctx.api.photoEnvoyer(v.id,b)}).then(function(chemin){
        var ancien=v.photo;v.photo=chemin;change();if(ancien)ctx.api.photoOter(ancien);
      },function(e){statut('Photo refusée : '+((e&&e.message)||e))});
    });
    zone.appendChild(bouton);
  }
  return zone;
}
var locEsp='location';
function LOC(){var g=etat[locEsp==='perso'?'garage':'location'];if(!g){g=etat.garage={flotte:[],resas:[]}}return g}
function tuileGarage(){var g=etat.garage||{flotte:[],resas:[]};return tuile({vers:'perso-vehicules',cls:'vive',nom:'Mes véhicules',chiffre:String(g.flotte.length),texte:pl(g.flotte.filter(function(v){return v.etat==='Disponible'}).length,'véhicule disponible','véhicules disponibles')})}
function pMesVehicules(){return pFlotte().concat(pResas().slice(1))}
function pFlotte(){
  var perso=locEsp==='perso', page=perso?'perso-vehicules':'location-flotte';
  var F=LOC().flotte, ecrit=niv(page)>=2, avec=F.filter(function(v){return v.photo}).length;
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:perso?'Mes véhicules':'Flotte Prestige Loc 34'}),h('p',{class:'mt',text:String(F.length)}),h('p',{class:'det',text:pl(avec,'véhicule a sa photo','véhicules ont leur photo')+' sur '+F.length+'. '+(perso?'Ils sont à toi : à part de Prestige Loc 34 pour le moment.':'Seules les vraies photos des voitures vont ici.')})])];
  var cat=perso?'Mes véhicules':'';
  F.forEach(function(v){
    if(v.cat!==cat){cat=v.cat;blocs.push(h('h2',{class:'cat',text:cat}))}
    var sel=selectDe(ETATS_V,v.etat,'État de '+v.nom);sel.className='in st';
    sel.addEventListener('change',function(){v.etat=sel.value;change()});
    var plaque=h('input',{class:'in',type:'text',value:v.plaque||'',placeholder:'Plaque : à remplir',autocapitalize:'characters','aria-label':'Plaque · '+v.nom});
    plaque.addEventListener('change',function(){v.plaque=plaque.value.trim().toUpperCase();sauver()});
    var note=h('textarea',{class:'in',rows:2,value:v.note||'',placeholder:'Note','aria-label':'Note · '+v.nom});
    note.addEventListener('change',function(){v.note=note.value;sauver()});
    blocs.push(h('article',{class:'card bo veh'+(v.etat==='Disponible'?' s-int':'')},[
      cadrePhoto(v,ecrit),
      h('div',{class:'bh'},[h('div',{class:'bn'},[v.nom,h('small',{text:v.detail||''})]),h('span',{class:v.prix?'pr':'pr zero0',text:v.prix||'Prix à fixer'})]),
      h('div',{class:'g2'},[sel,plaque]),note
    ]));
  });
  var nom=h('input',{class:'in',type:'text',placeholder:'Modèle'}), prix=h('input',{class:'in',type:'text',placeholder:'Prix (ex. 110 € les 24 h)'}), err=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le modèle.';return}
    F.push({id:id(),nom:nom.value.trim(),cat:perso?'Mes véhicules':'Ajoutés',detail:'',prix:prix.value.trim(),etat:'À préciser',note:'',photo:'',plaque:''});change()}},
    [h('h2',{text:'Ajouter un véhicule'}),h('label',{},['Modèle',nom]),h('label',{},['Prix',prix]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
  return blocs;
}

/* ---------- période, bilan, calendrier, export, recherche ---------- */
var per=(function(){try{return JSON.parse(sessionStorage.getItem(CLE+'-per'))}catch(e){return null}})()||{mode:'7j',du:'',au:''};
var perSrc={}, perMois='', fEsp='', fQui='', fSrc='', fTache='afaire', fTexte='', fPage={};
var MODES=[['auj','Aujourd\'hui'],['hier','Hier'],['7j','7 jours'],['mois','Ce mois'],['moisd','Mois dernier'],['perso','Du … au …']];
function gardePer(){try{sessionStorage.setItem(CLE+'-per',JSON.stringify(per))}catch(e){}}
function jourLong(k){return deCle(k).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function jourNum(k){return deCle(k).toLocaleDateString('fr-FR')}
function periode(){
  var du,au;
  if(per.mode==='auj')du=au=AUJ;
  else if(per.mode==='hier')du=au=decale(AUJ,-1);
  else if(per.mode==='mois'){du=AUJ.slice(0,8)+'01';au=AUJ}
  else if(per.mode==='moisd'){var d=deCle(AUJ.slice(0,8)+'01');d.setDate(0);au=cle(d);du=au.slice(0,8)+'01'}
  else if(per.mode==='perso'&&per.du&&per.au){du=per.du<per.au?per.du:per.au;au=per.du<per.au?per.au:per.du}
  else{du=decale(AUJ,-6);au=AUJ}
  var n=Math.round((deCle(au)-deCle(du))/864e5)+1;
  if(n>731){du=decale(au,-730);n=731}
  return {du:du,au:au,n:n,pdu:decale(du,-n),pau:decale(du,-1),lab:du===au?'le '+jourLong(du):'du '+jourNum(du)+' au '+jourNum(au)};
}
function choisirPer(m,du,au){per.mode=m;if(du){per.du=du;per.au=au}perMois='';gardePer();rendre()}
function barrePeriode(){
  var P=periode();
  var b=h('div',{class:'filtres',role:'group','aria-label':'Période'},MODES.map(function(m){
    return h('button',{type:'button',text:m[1],'aria-pressed':String(per.mode===m[0]),onclick:function(){if(m[0]==='perso')choisirPer('perso',P.du,P.au);else choisirPer(m[0])}});
  }));
  var kids=[h('h2',{text:'Période'}),b];
  if(per.mode==='perso'){
    var d1=h('input',{class:'in',type:'date',value:P.du,max:AUJ,'aria-label':'Du',onchange:function(e){if(e.target.value)choisirPer('perso',e.target.value,per.au||P.au)}});
    var d2=h('input',{class:'in',type:'date',value:P.au,max:AUJ,'aria-label':'Au',onchange:function(e){if(e.target.value)choisirPer('perso',per.du||P.du,e.target.value)}});
    kids.push(h('div',{class:'g2 dates'},[h('label',{},['Du',d1]),h('label',{},['Au',d2])]));
  }
  kids.push(h('p',{class:'note',text:'Chiffres '+P.lab+' ('+pl(P.n,'jour','jours')+').'}));
  return h('section',{class:'card per libre'},kids);
}

/* jour de saisie : pour noter ou corriger un autre jour qu'aujourd'hui */
function choixJour(){
  var i=h('input',{class:'in',type:'date',value:jour,max:AUJ,'aria-label':'Jour de saisie',onchange:function(e){if(e.target.value)allerJour(e.target.value>AUJ?AUJ:e.target.value)}});
  return h('section',{class:'card per libre'+(jour!==AUJ?' autre':'')},[h('h2',{text:'Jour de saisie'}),
    h('div',{class:'cj'},[
      h('button',{type:'button',class:'cj-b',text:'‹','aria-label':'Jour d\'avant',onclick:function(){allerJour(decale(jour,-1))}}),i,
      h('button',{type:'button',class:'cj-b',text:'›','aria-label':'Jour d\'après',disabled:jour>=AUJ,onclick:function(){allerJour(decale(jour,1))}})]),
    jour!==AUJ?h('button',{type:'button',class:'btn sec',text:'Revenir à aujourd\'hui',onclick:function(){allerJour(AUJ)}}):null,
    h('p',{class:'note',text:jour===AUJ?'Tu saisis pour aujourd\'hui. Change la date pour noter ou corriger un autre jour.':'Attention : tu saisis pour le '+jourLong(jour)+'.'})]);
}

/* sources : tout ce qui porte une date. Chaque ligne = {d:jour, v:valeur, t:texte, qui:compte, type:libellé} */
function nomDe(uid){if(!uid)return '';if(uid===ctx.profil.id)return ctx.profil.nom;var p=ctx.equipeTous().filter(function(x){return x.id===uid})[0];return p?p.nom:''}
function sources(){
  var L=[];
  function S(id,esp,page,nom,eu,fn){if(permis(page))L.push({id:id,esp:esp,page:page,nom:nom,eur:eu,lignes:fn})}
  S('marge','gcs','gcs-vendeur','Marge vendeur',true,function(){var r=[];
    VD().ventes.forEach(function(v){r.push({d:v.date,v:nb(v.marge),t:v.quoi||v.type,qui:v._v,type:v.type})});
    VD().rachats.forEach(function(x){if(x.statut==='vendu'&&x.dateVente)r.push({d:x.dateVente,v:margeRachat(x),t:x.modele+' revendu',qui:x._v,type:'Téléphone revendu'})});return r});
  S('rachats','gcs','gcs-rachats','Rachats, argent sorti',true,function(){return VD().rachats.map(function(x){return {d:x.date,v:nb(x.prix),t:x.modele,qui:x._v,type:x.statut==='vendu'?'Revendu':'En stock'}})});
  S('reparations','gcs','gcs-atelier','Téléphones réparés',false,function(){var r=[],P=etat.atelier.parRep,rep,k;
    for(rep in P)for(k in P[rep])P[rep][k].lignes.forEach(function(l){if(l.statut==='ok')r.push({d:k,v:1,t:(l.modele||'Téléphone')+' · '+(l.nom||''),qui:rep||null,type:l.nom||'Réparation'})});return r});
  S('paie','gcs','gcs-atelier','Paie atelier',true,function(){var r=[],P=etat.atelier.parRep,rep,k;
    for(rep in P)for(k in P[rep]){var p=paie(P[rep][k]);if(p.total)r.push({d:k,v:p.total,t:'Paie du jour · '+pl(p.ok,'téléphone réparé','téléphones réparés'),qui:rep||null,type:'Paie'})}return r});
  S('clients','gcs','gcs-clients','Demandes clients',false,function(){return etat.clients.map(function(c){return {d:c.recu||AUJ,v:1,t:c.client+(c.demande?' · '+c.demande:''),qui:c._par,type:c.statut}})});
  S('colis','gcs','gcs-colis','Colis reçus',false,function(){return etat.colis.map(function(c){return {d:c.date||AUJ,v:1,t:c.nom,qui:c._par,type:c.statut}})});
  S('stag','gcs','gcs-stagiaires','Tâches stagiaires cochées',false,function(){var r=[],T={},k;
    S0().routine.forEach(function(t){T[t.id]=t});S0().jours.forEach(function(j){j.taches.forEach(function(t){T[t.id]=t})});
    for(k in S0().fait)if(S0().fait[k]){var p=k.split('|'),t=T[p[1]];r.push({d:p[0],v:1,t:t?t.t:'Tâche',qui:(S0()._par||{})[k],type:t?t.qui:''})}return r});
  S('marche','marche','marche-argent','Chiffre du Marché',true,function(){var r=[],k;
    for(k in M().ventes)RAYONS.forEach(function(ry){var v=nb(M().ventes[k][ry]||0);if(v)r.push({d:k,v:v,t:ry,qui:null,type:ry})});return r});
  S('achats','marche','marche-achats','Achats fournisseurs',true,function(){return M().factures.filter(function(f){return f.date}).map(function(f){return {d:f.date,v:nb(f.montant),t:f.four+(f.num?' · n° '+f.num:''),qui:f._par,type:f.paye?'Payée':'À payer'}})});
  S('martin','martin','martin-releve','Chiffre Martin Market',true,function(){var r=[],k;
    for(k in MM().releves){var x=MM().releves[k];if(nb(x.ca))r.push({d:k,v:nb(x.ca),t:pl(nb(x.clients),'client','clients'),qui:x._par,type:'Relevé du soir'})}return r});
  S('martin-cl','martin','martin-releve','Clients Martin Market',false,function(){var r=[],k;
    for(k in MM().releves){var x=MM().releves[k];if(nb(x.clients))r.push({d:k,v:nb(x.clients),t:'Clients du jour',qui:x._par,type:'Relevé du soir'})}return r});
  S('location','location','location-resas','Locations',true,function(){return LOC().resas.filter(function(x){return x.debut}).map(function(x){return {d:x.debut,v:nb(x.montant),t:x.veh+(x.client?' · '+x.client:''),qui:x._par,type:x.paye?'Payée':'À encaisser'}})});
  ESPACES.forEach(function(e){
    var page=e[0]==='gcs'?(niv('gcs-jour')>0?'gcs-jour':'gcs-fond'):e[0]+'-taches';
    S('taches-'+e[0],e[0],page,'Tâches terminées · '+e[1],false,function(){return etat.taches.filter(function(t){return t.esp===e[0]&&t.fait&&t.faitLe}).map(function(t){return {d:t.faitLe,v:1,t:t.t,qui:t._par,type:'Tâche'}})});
  });
  return L;
}
function S0(){return etat.stagiaires}
var SRC_PAGE={'gcs-vendeur':['marge'],'gcs-rachats':['rachats'],'gcs-atelier':['reparations','paie'],'gcs-stats':['reparations','paie'],'gcs-clients':['clients'],'gcs-colis':['colis'],'gcs-stagiaires':['stag'],'marche-argent':['marche'],'marche-achats':['achats'],'martin-releve':['martin','martin-cl'],'location-resas':['location'],'gcs-jour':['taches-gcs'],'gcs-fond':['taches-gcs'],'marche-taches':['taches-marche'],'martin-taches':['taches-martin'],'location-taches':['taches-location'],'perso-taches':['taches-perso']};
var JOUR_PAGE={'gcs-vendeur':1,'gcs-rachats':1,'gcs-colis':1,'gcs-clients':1,'marche-argent':1,'martin-releve':1};
var LISTE_PAGE={'gcs-clients':1,'gcs-colis':1,'gcs-rachats':1,'gcs-appels':1,'marche-achats':1,'marche-fours':1,'marche-produits':1,'location-flotte':1,'location-resas':1};
function sourcesDe(v){
  var tous=sources();
  if(v==='accueil')return tous;
  if(SRC_PAGE[v])return tous.filter(function(s){return SRC_PAGE[v].indexOf(s.id)>=0});
  if(v.indexOf('-')<0)return tous.filter(function(s){return s.esp===v});
  return [];
}
function fmtDe(s){return s.eur?eur:fmtN}
function parJour(lg,du,au){var o={};lg.forEach(function(x){if(x.d>=du&&x.d<=au)o[x.d]=(o[x.d]||0)+x.v});return o}
function somme(o){var t=0,k;for(k in o)t+=o[k];return t}
function ecart(tot,avant,fmt){
  if(!avant&&!tot)return 'Rien non plus sur la période d\'avant.';
  if(!avant)return 'Rien sur la période d\'avant.';
  var d=tot-avant,p=Math.round(100*d/Math.abs(avant));
  return (d>=0?'+':'−')+fmt(Math.abs(d))+' ('+(d>=0?'+':'−')+Math.abs(p)+' %) par rapport à la période d\'avant : '+fmt(avant);
}
/* deux courbes : la période choisie et celle d'avant, jour pour jour */
function courbe2(titre,pts,avant,fmt){
  fmt=fmt||fmtN;
  var W=320,H=132,x0=6,x1=314,y0=12,y1=100, max=Math.max.apply(null,pts.concat(avant).map(function(p){return p[1]||0}).concat([1]));
  var pas=Math.pow(10,Math.floor(Math.log(max)/Math.LN10)), haut=Math.ceil(max/pas)*pas; if(haut/2>=max)haut=haut/2;
  function X(i){return pts.length<2?(x0+x1)/2:x0+(x1-x0)*i/(pts.length-1)} function Y(v){return y1-(y1-y0)*Math.max(0,v)/haut}
  function chemin(a){return a.map(function(p,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]||0).toFixed(1)}).join(' ')}
  var svg=ns('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':titre,class:'g-svg'});
  [0,.5,1].forEach(function(f){var y=Y(haut*f);svg.appendChild(ns('line',{x1:x0,x2:x1,y1:y,y2:y,class:'g-grille'}));var t=ns('text',{x:x0,y:y-3,class:'g-axe','text-anchor':'start'});t.textContent=fmt(haut*f);svg.appendChild(t)});
  var rien=!pts.concat(avant).some(function(p){return p[1]});
  if(!rien){
    svg.appendChild(ns('path',{d:chemin(avant),class:'g-ligne g-avant'}));
    var d=chemin(pts);
    svg.appendChild(ns('path',{d:d+' L'+X(pts.length-1).toFixed(1)+' '+y1+' L'+X(0).toFixed(1)+' '+y1+' Z',class:'g-aire'}));svg.appendChild(ns('path',{d:d,class:'g-ligne'}));
    if(pts.length<2)svg.appendChild(ns('circle',{cx:X(0),cy:Y(pts[0][1]||0),r:4,class:'g-point'}));
  }
  [0,Math.floor((pts.length-1)/2),pts.length-1].filter(function(i,n,a){return a.indexOf(i)===n}).forEach(function(i,n,a){var t=ns('text',{x:X(i),y:H-8,class:'g-axe','text-anchor':a.length<2?'middle':(n===0?'start':(n===a.length-1?'end':'middle'))});t.textContent=deCle(pts[i][0]).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});svg.appendChild(t)});
  var guide=ns('line',{x1:0,x2:0,y1:y0,y2:y1,class:'g-guide',visibility:'hidden'});svg.appendChild(guide);
  var tip=h('p',{class:'g-tip',text:rien?'Rien de noté sur cette période ni sur celle d\'avant.':'Touche la courbe pour voir un jour.'});
  var zone=ns('rect',{x:x0,y:0,width:x1-x0,height:H,fill:'transparent'});
  function vise(e){var r=svg.getBoundingClientRect(), px=(e.clientX-r.left)/r.width*W, i=Math.max(0,Math.min(pts.length-1,Math.round((px-x0)/(x1-x0)*(pts.length-1))));
    guide.setAttribute('x1',X(i));guide.setAttribute('x2',X(i));guide.setAttribute('visibility','visible');
    tip.textContent=jourCourt(pts[i][0])+' : '+fmt(pts[i][1]||0)+' · '+jourCourt(avant[i][0])+' : '+fmt(avant[i][1]||0)}
  if(!rien){zone.addEventListener('pointermove',vise);zone.addEventListener('pointerdown',vise)}
  svg.appendChild(zone);
  return h('section',{class:'card gr libre'},[h('h2',{text:titre}),h('div',{class:'g-leg'},[h('span',{class:'lg-b',text:'Période choisie'}),h('span',{class:'lg-a',text:'Période d\'avant'})]),tip,svg]);
}
function calendrier(s,lg,P){
  var mois=perMois||P.au.slice(0,7), d0=deCle(mois+'-01'), nbj=joursDuMois(mois+'-01'), dec=(d0.getDay()+6)%7, pj=parJour(lg,mois+'-01',mois+'-31'), fmt=fmtDe(s);
  function bouge(n){var d=deCle(mois+'-01');d.setMonth(d.getMonth()+n);perMois=cle(d).slice(0,7);rendre()}
  var g=h('div',{class:'cal'},JOURS.map(function(j){return h('span',{class:'cal-t',text:j})}));
  for(var i=0;i<dec;i++)g.appendChild(h('span',{}));
  for(i=1;i<=nbj;i++)(function(k){
    var v=pj[k];
    g.appendChild(h('button',{type:'button',class:'cal-j'+(k>=P.du&&k<=P.au?' dans':'')+(v?' plein':'')+(k===AUJ?' auj':''),disabled:k>AUJ,'aria-label':jourLong(k)+(v?' : '+fmt(v):' : rien'),onclick:function(){choisirPer('perso',k,k)}},[h('b',{text:String(+k.slice(8))}),h('small',{text:v?(s.eur?Math.round(v).toLocaleString('fr-FR'):fmtN(v)):''})]));
  })(mois+'-'+pad(i));
  return h('section',{class:'card libre'},[h('h2',{text:'Jour par jour'}),
    h('div',{class:'cj'},[h('button',{type:'button',class:'cj-b',text:'‹','aria-label':'Mois d\'avant',onclick:function(){bouge(-1)}}),h('p',{class:'cal-m',text:d0.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}),h('button',{type:'button',class:'cj-b',text:'›','aria-label':'Mois d\'après',disabled:mois>=AUJ.slice(0,7),onclick:function(){bouge(1)}})]),
    g,h('p',{class:'note',text:'Touche un jour pour voir tout ce qui a été noté ce jour-là.'})]);
}
function ligneDetail(x,s,avecSrc){
  var qui=nomDe(x.qui);
  return h('div',{class:'fac lp'},[h('div',{class:'hd'},[h('div',{class:'mo'},[x.t||s.nom,h('small',{text:jourCourt(x.d)+(avecSrc?' · '+s.nom:'')+(x.type?' · '+x.type:'')+(qui?' · par '+qui:'')})]),h('span',{class:'pr',text:fmtDe(s)(x.v)})])]);
}
function telecharge(nom,texte,type){
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texte],{type:type}));a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function exporter(lignes,P,format){
  var tete=['Date','Espace','Quoi','Détail','Type','Par','Valeur','Unité'];
  var rows=lignes.map(function(l){return [jourNum(l.x.d),NOMS[l.s.esp]||l.s.esp,l.s.nom,l.x.t||'',l.x.type||'',nomDe(l.x.qui),String(Math.round(l.x.v*100)/100).replace('.',','),l.s.eur?'€':'']});
  var nom='sas-'+P.du+(P.du===P.au?'':'-au-'+P.au);
  if(format==='csv'){
    function c(v){v=String(v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
    telecharge(nom+'.csv','﻿'+[tete].concat(rows).map(function(r){return r.map(c).join(';')}).join('\r\n'),'text/csv;charset=utf-8');return;
  }
  function e(v){return String(v).replace(/[&<>]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[m]})}
  var tot={};lignes.forEach(function(l){tot[l.s.id]=tot[l.s.id]||{s:l.s,t:0};tot[l.s.id].t+=l.x.v});
  var w=window.open('','_blank');if(!w){statut('Autorise les fenêtres pour créer le PDF.');return}
  w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>'+e(nom)+'</title><style>body{font:14px/1.4 system-ui,sans-serif;color:#111;margin:24px}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 14px;color:#555}table{border-collapse:collapse;width:100%;margin:0 0 18px}th,td{border-bottom:1px solid #ccc;padding:5px 8px;text-align:left;font-size:12px}th{background:#eee}td:nth-last-child(2),th:nth-last-child(2){text-align:right}</style></head><body><h1>Le sas · bilan '+e(P.lab)+'</h1><p>Édité le '+e(jourNum(AUJ))+' par '+e(ctx.profil.nom)+'. Document de suivi interne : ce n\'est ni un ticket ni une facture.</p><table><tr><th>Quoi</th><th>Total</th><th></th></tr>'+Object.keys(tot).map(function(k){return '<tr><td>'+e(tot[k].s.nom)+'</td><td>'+e(fmtDe(tot[k].s)(tot[k].t))+'</td><td></td></tr>'}).join('')+'</table><table><tr>'+tete.map(function(t){return '<th>'+e(t)+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(v){return '<td>'+e(v)+'</td>'}).join('')+'</tr>'}).join('')+'</table></body></html>');
  w.document.close();w.focus();setTimeout(function(){w.print()},300);
}
/* le bloc complet : période, totaux, bilan, comparaison, calendrier, détail, export */
function blocPeriode(v){
  var srcs=sourcesDe(v), acc=v==='accueil', P=periode(), out=[];
  if(!srcs.length)return out;
  out.push(h('h2',{class:'titre-b',text:acc?'Tout ce qui se passe':'Bilan sur une période'}));
  out.push(barrePeriode());
  var charge=srcs.map(function(s){return {s:s,lg:s.lignes().filter(function(x){return x.d})}});
  if(acc){
    var esps=ESPACES.filter(function(e){return charge.some(function(c){return c.s.esp===e[0]})}), gens={};
    charge.forEach(function(c){c.lg.forEach(function(x){if(x.qui&&nomDe(x.qui))gens[x.qui]=nomDe(x.qui)})});
    if(fEsp&&!esps.some(function(e){return e[0]===fEsp}))fEsp='';
    if(fQui&&!gens[fQui])fQui='';
    var dispo=charge.filter(function(c){return !fEsp||c.s.esp===fEsp});
    if(fSrc&&!dispo.some(function(c){return c.s.id===fSrc}))fSrc='';
    var sE=h('div',{class:'filtres',role:'group','aria-label':'Espace'},[['','Tous les espaces']].concat(esps).map(function(e){return h('button',{type:'button',text:e[1],'aria-pressed':String(fEsp===e[0]),onclick:function(){fEsp=e[0];rendre()}})}));
    var sS=h('select',{class:'in','aria-label':'Quoi',onchange:function(e){fSrc=e.target.value;rendre()}},[h('option',{value:'',text:'Tout'})].concat(dispo.map(function(c){return h('option',{value:c.s.id,text:c.s.nom,selected:fSrc===c.s.id})})));
    var sQ=h('select',{class:'in','aria-label':'Qui',onchange:function(e){fQui=e.target.value;rendre()}},[h('option',{value:'',text:'Tout le monde'})].concat(Object.keys(gens).map(function(k){return h('option',{value:k,text:gens[k],selected:fQui===k})})));
    var q=h('input',{class:'in',type:'search',value:fTexte,placeholder:'Chercher : un nom, un modèle, un statut…',enterkeyhint:'search','aria-label':'Chercher',onchange:function(e){fTexte=e.target.value.trim();rendre()}});
    out.push(h('section',{class:'card libre'},[h('h2',{text:'Filtres'}),sE,h('div',{class:'g2'},[h('label',{},['Quoi',sS]),Object.keys(gens).length>1?h('label',{},['Qui',sQ]):null]),h('form',{class:'cherche',onsubmit:function(e){e.preventDefault();fTexte=q.value.trim();rendre()}},[q,h('button',{class:'btn sec',type:'submit',text:'Chercher'})]),
      (fEsp||fSrc||fQui||fTexte)?h('button',{type:'button',class:'btn sec',text:'Enlever les filtres',onclick:function(){fEsp=fSrc=fQui=fTexte='';rendre()}}):null]));
    charge=dispo.filter(function(c){return !fSrc||c.s.id===fSrc});
    var bas=fTexte.toLowerCase();
    charge.forEach(function(c){c.lg=c.lg.filter(function(x){return (!fQui||x.qui===fQui)&&(!bas||(x.t+' '+x.type+' '+c.s.nom+' '+nomDe(x.qui)+' '+jourNum(x.d)).toLowerCase().indexOf(bas)>=0)})});
  }
  charge.forEach(function(c){c.pj=parJour(c.lg,P.du,P.au);c.tot=somme(c.pj);c.avant=somme(parJour(c.lg,P.pdu,P.pau))});
  var montre=acc?charge.filter(function(c){return c.tot||c.avant}):charge;
  var sel=montre.filter(function(c){return c.s.id===perSrc[v]})[0]||montre.filter(function(c){return c.tot})[0]||montre[0];
  if(!montre.length){out.push(h('section',{class:'card libre'},[h('p',{class:'vide',text:'Rien de noté '+P.lab+'.'})]))}
  else if(montre.length>1||acc){
    out.push(h('section',{class:'card libre'},[h('h2',{text:'Totaux '+P.lab}),h('div',{class:'stats totaux'},montre.map(function(c){
      var d=c.tot-c.avant;
      return h('button',{type:'button',class:'stat'+(c===sel?' choisi':''),'aria-pressed':String(c===sel),onclick:function(){perSrc[v]=c.s.id;rendre()}},[h('p',{class:'s-l',text:c.s.nom}),h('p',{class:'s-v',text:fmtDe(c.s)(c.tot)}),h('p',{class:'s-s'+(c.avant||c.tot?(d>=0?' plus':' moins'):''),text:c.avant?(d>=0?'+':'−')+Math.abs(Math.round(100*d/Math.abs(c.avant)))+' % · avant '+fmtDe(c.s)(c.avant):'avant : rien'})]);
    })),h('p',{class:'note',text:'Touche un total pour voir son détail juste en dessous.'})]));
  }
  if(sel){
    var s=sel.s, fmt=fmtDe(s), jours=Object.keys(sel.pj).sort(), meilleur=jours.slice().sort(function(a,b){return sel.pj[b]-sel.pj[a]})[0];
    function stat(lab,val,sous){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val}),sous?h('p',{class:'s-s',text:sous}):null])}
    out.push(h('section',{class:'card libre bilan'},[h('h2',{text:'Bilan · '+s.nom}),h('div',{class:'stats'},[
      stat('Total',fmt(sel.tot),P.lab),stat('Moyenne par jour',fmt(sel.tot/P.n),'sur '+pl(P.n,'jour','jours')),
      stat('Meilleur jour',meilleur?fmt(sel.pj[meilleur]):'à remplir',meilleur?jourCourt(meilleur):''),
      stat('Jours notés',jours.length+' / '+P.n),stat('Lignes',String(sel.lg.filter(function(x){return x.d>=P.du&&x.d<=P.au}).length)),stat('Période d\'avant',fmt(sel.avant),'du '+jm(P.pdu)+' au '+jm(P.pau))]),
      h('p',{class:'note',text:ecart(sel.tot,sel.avant,fmt)})]));
    var pts=[],av=[],i,n=Math.min(P.n,366),pa=parJour(sel.lg,P.pdu,P.pau);
    for(i=0;i<n;i++){var k=decale(P.du,i),ka=decale(P.pdu,i);pts.push([k,sel.pj[k]||0]);av.push([ka,pa[ka]||0])}
    out.push(courbe2(s.nom+', jour par jour',pts,av,fmt));
    var dans=sel.lg.filter(function(x){return x.d>=P.du&&x.d<=P.au}), pq={}, pt={};
    dans.forEach(function(x){var q=nomDe(x.qui);if(q)pq[q]=(pq[q]||0)+x.v;if(x.type)pt[x.type]=(pt[x.type]||0)+x.v});
    function tri(o){return Object.keys(o).map(function(k){return [k,o[k]]}).sort(function(a,b){return b[1]-a[1]})}
    if(Object.keys(pq).length>1||(ctx.patron&&Object.keys(pq).length))out.push(barresH('Par personne',tri(pq),fmt));
    if(Object.keys(pt).length>1)out.push(barresH('Par type',tri(pt).slice(0,8),fmt));
    out.push(calendrier(s,sel.lg,P));
  }
  var toutes=[];montre.forEach(function(c){c.lg.forEach(function(x){if(x.d>=P.du&&x.d<=P.au)toutes.push({x:x,s:c.s})})});
  toutes.sort(function(a,b){return b.x.d.localeCompare(a.x.d)});
  var det=h('section',{class:'card libre'},[h('h2',{text:'Détail · '+pl(toutes.length,'ligne','lignes')})]);
  if(!toutes.length)det.appendChild(h('p',{class:'vide',text:'Rien de noté '+P.lab+'.'}));
  toutes.slice(0,150).forEach(function(l){det.appendChild(ligneDetail(l.x,l.s,montre.length>1))});
  if(toutes.length>150)det.appendChild(h('p',{class:'note',text:'Seules les 150 dernières lignes sont affichées. Réduis la période'+(ctx.patron?' ou exporte pour tout voir.':'.')}));
  if(ctx.patron&&toutes.length)det.appendChild(h('div',{class:'g2 exp'},[h('button',{type:'button',class:'btn sec',text:'Télécharger en Excel',onclick:function(){exporter(toutes,P,'csv')}}),h('button',{type:'button',class:'btn sec',text:'Créer le PDF',onclick:function(){exporter(toutes,P,'pdf')}})]));
  out.push(det);
  if(acc){out.push(carteTaches());if(fTexte)out.push(fiches(fTexte))}
  return out;
}
/* accueil : les tâches avec leurs filtres */
function carteTaches(){
  var P=periode(), bas=fTexte.toLowerCase();
  var it=etat.taches.filter(function(t){return (!fEsp||t.esp===fEsp)&&(!fQui||t.assigne===fQui||t._par===fQui)&&(!bas||String(t.t).toLowerCase().indexOf(bas)>=0)});
  var aF=it.filter(function(t){return !t.fait}), fa=it.filter(function(t){return t.fait&&t.faitLe>=P.du&&t.faitLe<=P.au});
  var liste=fTache==='afaire'?aF:(fTache==='faites'?fa:aF.concat(fa));
  var sec=h('section',{class:'card libre'},[h('h2',{text:'Tâches'}),h('div',{class:'seg',role:'group','aria-label':'Tâches'},[['afaire','À faire · '+aF.length],['faites','Faites · '+fa.length],['toutes','Toutes']].map(function(x){return h('button',{type:'button',text:x[1],'aria-pressed':String(fTache===x[0]),onclick:function(){fTache=x[0];rendre()}})}))]);
  if(!liste.length)sec.appendChild(h('p',{class:'vide',text:fTache==='faites'?'Aucune tâche terminée '+P.lab+'.':'Aucune tâche.'}));
  var L=trier(liste);
  L.slice(0,8).forEach(function(t){sec.appendChild(ligneTache(t,true))});
  if(L.length>8){var d=h('details',{class:'sous-t'},[h('summary',{text:'Voir les '+(Math.min(L.length,120)-8)+' autres'})]);L.slice(8,120).forEach(function(t){d.appendChild(ligneTache(t,true))});sec.appendChild(d)}
  return sec;
}
/* recherche dans les fiches : clients, colis, rachats, factures, boîtes, réservations */
function fiches(q){
  var bas=q.toLowerCase(), r=[];
  function ok(){return Array.prototype.join.call(arguments,' ').toLowerCase().indexOf(bas)>=0}
  function F(page,titre,sous){if(permis(page))r.push([page,titre,sous])}
  etat.clients.forEach(function(c){if(ok(c.client,c.tel,c.appareil,c.demande,c.afaire,c.statut,jourNum(c.recu||AUJ)))F('gcs-clients',c.client,'Client · '+c.statut+(c.demande?' · '+c.demande:'')+' · reçu le '+jm(c.recu||AUJ))});
  etat.colis.forEach(function(c){if(ok(c.nom,c.tel,c.statut,c.note,jourNum(c.date||AUJ)))F('gcs-colis',c.nom,'Colis · '+c.statut+' · noté le '+jm(c.date||AUJ))});
  VD().rachats.forEach(function(x){if(ok(x.modele,x.qui,x.statut,jourNum(x.date)))F('gcs-rachats',x.modele,'Rachat · '+(x.statut==='vendu'?'revendu':'en stock')+' · '+eur(nb(x.prix))+' · le '+jm(x.date))});
  etat.boites.forEach(function(b){if(ok(b.nom,b.cat,b.tel,b.contact,b.note,lib(b.statut)))F('gcs-appels',b.nom,'Boîte pro · '+lib(b.statut))});
  M().factures.forEach(function(f){if(ok(f.four,f.num,f.note,f.paye?'payée':'à payer',f.date?jourNum(f.date):''))F('marche-achats',f.four+(f.num?' · n° '+f.num:''),'Facture · '+eur(nb(f.montant))+' · '+(f.paye?'payée':'à payer')+(f.date?' · le '+jm(f.date):''))});
  M().fours.forEach(function(f){if(ok(f.nom,f.rayon,f.contact,f.note))F('marche-fours',f.nom,'Fournisseur · '+f.rayon)});
  M().produits.forEach(function(p){if(ok(p.nom,p.rayon,p.four))F('marche-produits',p.nom,'Produit · '+p.rayon+' · '+p.four)});
  LOC().resas.forEach(function(x){if(ok(x.veh,x.client,x.paye?'payée':'à encaisser',x.debut?jourNum(x.debut):''))F('location-resas',x.veh+(x.client?' · '+x.client:''),'Réservation · du '+jm(x.debut)+' au '+jm(x.fin||x.debut)+' · '+eur(nb(x.montant)))});
  LOC().flotte.forEach(function(x){if(ok(x.nom,x.cat,x.etat,x.note))F('location-flotte',x.nom,'Véhicule · '+x.etat)});
  var sec=h('section',{class:'card libre'},[h('h2',{text:'Fiches trouvées · '+r.length})]);
  if(!r.length)sec.appendChild(h('p',{class:'vide',text:'Aucune fiche ne contient « '+q+' ».'}));
  r.slice(0,60).forEach(function(x){sec.appendChild(h('button',{type:'button',class:'fiche',onclick:function(){fPage[x[0]]=q;aller(x[0])}},[h('b',{text:x[1]}),h('small',{text:x[2]}),h('span',{text:'Ouvrir ›'})]))});
  return sec;
}
/* filtre d'une page : cache les fiches qui ne contiennent pas le texte */
function texteDe(el){
  var t='';
  (function va(n){
    if(n.nodeType===3){t+=n.nodeValue+' ';return}
    if(n.nodeType!==1)return;
    if(n.tagName==='SELECT'){var o=n.options[n.selectedIndex];t+=(o?o.text:'')+' ';return}
    if(n.tagName==='INPUT'||n.tagName==='TEXTAREA'){if(n.type!=='checkbox')t+=n.value+' ';return}
    for(var c=n.firstChild;c;c=c.nextSibling)va(c);
  })(el);
  return t.toLowerCase();
}
function rangees(){
  return Array.prototype.filter.call(app.querySelectorAll('.panel article.bo,.panel .fac,.panel .pl:not(.pl-t)'),function(el){return !el.closest('.libre')});
}
function appliqueFiltre(){
  var q=(fPage[vue]||'').toLowerCase().trim(), n=0, L=rangees();
  L.forEach(function(el){var ok=!q||texteDe(el).indexOf(q)>=0;el.style.display=ok?'':'none';if(ok)n++});
  var c=document.getElementById('f-compte');if(c)c.textContent=q?pl(n,'fiche trouvée','fiches trouvées')+' sur '+L.length+'.':'Tape un nom, une date ou un statut.';
}
function filtrePage(){
  var i=h('input',{class:'in',type:'search',value:fPage[vue]||'',placeholder:'Chercher dans cette page',enterkeyhint:'search','aria-label':'Chercher dans cette page',oninput:function(e){fPage[vue]=e.target.value;appliqueFiltre()}});
  return h('section',{class:'card per libre'},[h('h2',{text:'Chercher'}),i,h('p',{class:'note',id:'f-compte',text:''})]);
}
/* tâches : visibles sur la page de leur espace et sur la page de leur outil */
function tachesEspace(esp){
  var it=etat.taches.filter(function(t){return t.esp===esp&&(!t.fait||t.faitLe===AUJ)});
  var peutAjouter=tout(pageTache(esp,esp==='gcs'?'jour':null));
  if(!it.length&&!peutAjouter)return [];
  return [h('h2',{class:'titre-b',text:'Toutes les tâches · '+NOMS[esp]}),ajoutTache(esp,null,'Une tâche pour '+NOMS[esp]),listeTaches(it,'Aucune tâche à faire.')];
}
function tachesLiees(v){
  var it=etat.taches.filter(function(t){return !t.fait&&outilPour(t)===v});
  if(!it.length)return [];
  return [h('h2',{class:'titre-b',text:'Tâches liées à cette page'}),listeTaches(it,'')];
}
function enrichir(v,kids){
  kids=kids.filter(function(k){return k});
  var bloc=blocPeriode(v), n=1;
  if(bloc.length)kids.splice(n++,0,h('button',{type:'button',class:'btn sec libre saut',text:'Choisir une période et voir le bilan ↓',onclick:function(){var t=app.querySelector('.titre-b');if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}}));
  if(JOUR_PAGE[v])kids.splice(n++,0,choixJour());
  if(LISTE_PAGE[v])kids.splice(n++,0,filtrePage());
  return kids.concat(bloc);
}
function apresPage(v,esp){
  var k=[];
  if(v==='accueil')k=blocPeriode('accueil');
  else if(v.indexOf('-')<0&&NOMS[v]&&v!=='previsions')k=tachesEspace(v).concat(blocPeriode(v));
  else if(!/-taches$|^gcs-jour$|^gcs-fond$/.test(v)&&v.indexOf('-')>0)k=tachesLiees(v);
  return k.length?[h('div',{class:'panel libre'},k)]:[];
}

/* ---------- le jeu : points, niveaux, série, ce que ça rapporte ---------- */
var MOI=ctx.profil.id;
var NIVEAUX_J=['Débutant','Lancé','Régulier','Costaud','Machine','Boss','Légende'];
function calme(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function ptsTache(t){return (t.imp===3?30:(t.imp===2?20:10))+(t.gain!=null?10:0)}
function aMoi(t){return t._fp?t._fp===MOI:ctx.patron}
function mesFaites(){return etat.taches.filter(function(t){return t.fait&&t.faitLe&&aMoi(t)})}
function mesVentes(){return (etat.vendeur&&etat.vendeur.ventes||[]).filter(function(v){return v._v===MOI})}
function ptsJour(k){
  var p=0;mesFaites().forEach(function(t){if(t.faitLe===k)p+=ptsTache(t)});
  mesVentes().forEach(function(v){if(v.date===k)p+=5});
  var R=etat.atelier&&etat.atelier.parRep&&etat.atelier.parRep[MOI];if(R&&R[k])p+=5*paie(R[k]).ok;
  return p;
}
function ptsTotal(){
  var p=0;mesFaites().forEach(function(t){p+=ptsTache(t)});p+=5*mesVentes().length;
  var R=etat.atelier&&etat.atelier.parRep&&etat.atelier.parRep[MOI],k;if(R)for(k in R)p+=5*paie(R[k]).ok;
  return p;
}
function seuil(n){return 50*n*(n+1)}
function niveauDe(p){var n=0;while(p>=seuil(n+1))n++;return n}
function nomNiveau(n){return NIVEAUX_J[Math.min(n,NIVEAUX_J.length-1)]}
function serieJours(){
  var k=AUJ,n=0;if(!ptsJour(k))k=decale(k,-1);
  while(ptsJour(k)>0&&n<400){n++;k=decale(k,-1)}
  return n;
}
/* ce que la personne gagne elle-même : primes du réparateur, commission du vendeur, gains des tâches du patron */
function monMetier(){
  var R=etat.atelier&&etat.atelier.parRep&&etat.atelier.parRep[MOI];
  if(!ctx.patron&&R)return 'rep';
  if(!ctx.patron&&permis('gcs-vendeur')&&!tout('gcs-vendeur'))return 'vend';
  return ctx.patron?'patron':'';
}
function mesEurosJour(k){
  var m=monMetier();
  if(m==='rep'){var j=etat.atelier.parRep[MOI][k];return j?paie(j).total:0}
  if(m==='vend')return gainVendeurJour(k);
  if(m==='patron'){var t=0;etat.taches.forEach(function(x){if(x.fait&&x.faitLe===k&&nb(x.gain)>0)t+=nb(x.gain)});return t}
  return 0;
}
function mesEurosEntre(a,b){var t=0;for(var k=a;k<=b;k=decale(k,1))t+=mesEurosJour(k);return t}
function libEuros(){var m=monMetier();return m==='rep'?'Tes primes et ton fixe ce mois':(m==='vend'?'Ta commission ce mois':(m==='patron'?'Rapporté par tes tâches ce mois':''))}
function aGagner(){var t=0,n=0;etat.taches.forEach(function(x){if(!x.fait&&x.gain!=null){n++;t+=nb(x.gain)}});return {t:t,n:n}}

/* chiffre qui monte */
function monte(el,val,fmt){
  fmt=fmt||fmtN;
  if(calme()||!val||!window.requestAnimationFrame){el.textContent=fmt(val);return el}
  var t0=null,duree=700;el.textContent=fmt(0);
  function pas(t){if(t0==null)t0=t;var f=Math.min(1,(t-t0)/duree);f=1-Math.pow(1-f,3);el.textContent=fmt(Math.round(val*f));if(f<1)requestAnimationFrame(pas);else el.textContent=fmt(val)}
  requestAnimationFrame(pas);return el;
}
function jauge(pct,cls){
  var i=h('i',{style:'width:0%'}), b=h('div',{class:'barre grande jg'+(cls?' '+cls:'')},[i]);
  pct=Math.max(0,Math.min(100,pct));
  if(calme())i.style.width=pct+'%';else setTimeout(function(){i.style.width=pct+'%'},60);
  return b;
}
function fete(avant,t){
  var apres=ptsTotal(), n0=niveauDe(avant), n1=niveauDe(apres), gain=apres-avant;
  var vieux=document.getElementById('fete');if(vieux)vieux.remove();
  var lignes=[h('b',{text:'+'+gain+' points'})];
  if(nb(t.gain)>0)lignes.push(h('span',{text:'+'+eur(nb(t.gain))+(ctx.patron?' pour toi':' pour la boutique')}));
  if(n1>n0)lignes.push(h('strong',{text:'Niveau '+(n1+1)+' : '+nomNiveau(n1)+' !'}));
  var boite=h('div',{id:'fete',class:'fete'+(n1>n0?' niv':''),role:'status'},[h('div',{class:'fete-b'},lignes)]);
  if(!calme()){
    var coul=['var(--accent)','var(--accent-t)','#FFD23F','#FF5D73','#3EE6A8','#fff'];
    for(var i=0;i<(n1>n0?60:28);i++){
      boite.appendChild(h('i',{class:'conf',style:'left:'+(5+Math.random()*90)+'%;background:'+coul[i%coul.length]+';animation-delay:'+(Math.random()*.25)+'s;animation-duration:'+(1.1+Math.random()*.9)+'s;--dx:'+Math.round(Math.random()*160-80)+'px;--r:'+Math.round(Math.random()*720-360)+'deg'}));
    }
  }
  document.body.appendChild(boite);
  setTimeout(function(){boite.classList.add('part');setTimeout(function(){boite.remove()},400)},n1>n0?2800:1900);
}
function boutonGain(t){
  var T=tout(pageTache(t.esp,t.type));
  if(!T)return nb(t.gain)>0?h('span',{class:'gain',text:'+'+eur(nb(t.gain))}):null;
  var txt=t.gain==null?'Rapporte ?':(nb(t.gain)>0?'+'+eur(nb(t.gain)):'Rapporte : à chiffrer');
  return h('button',{class:'gain'+(t.gain==null?' vide':''),type:'button',text:txt,'aria-label':'Ce que rapporte cette tâche : '+txt+'. Touche pour changer.',onclick:function(e){
    var champ=h('input',{class:'in',type:'text',inputmode:'decimal',value:nb(t.gain)>0?String(t.gain).replace('.',','):'',placeholder:'Combien d\'euros ? Vide = à chiffrer','aria-label':'Ce que rapporte cette tâche, en euros'});
    var ok=h('button',{class:'btn',type:'button',text:'OK',onclick:function(){t.gain=champ.value.trim()===''?0:nb(champ.value);change()}});
    var non=h('button',{class:'btn sec',type:'button',text:'Ne rapporte pas',onclick:function(){t.gain=null;change()}});
    var l=h('div',{class:'ligne gain-l'},[champ,ok,non]);l.style.flexBasis='100%';
    champ.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ok.click()}});
    e.target.replaceWith(l);champ.focus();
  }});
}
function ligneTache(t,avecEsp){
  var el=ligneTache1(t,avecEsp), g=boutonGain(t);
  if(g){var lab=el.querySelector('label');if(lab&&lab.nextSibling)el.insertBefore(g,lab.nextSibling);else el.appendChild(g)}
  if(t.gain!=null)el.classList.add('paye');
  el.addEventListener('change',function(e){
    if(e.target&&e.target.type==='checkbox'&&e.target.closest('label')===el.querySelector('label')&&e.target.checked){
      var avant=ptsTotal();t._fp=MOI;setTimeout(function(){fete(avant,t)},30);
    }
  },true);
  return el;
}
function carteJeu(){
  var p=ptsTotal(), n=niveauDe(p), bas=seuil(n), haut=seuil(n+1), s=serieJours(), l=lundi(AUJ), sem=0, k;
  for(k=l;k<=AUJ;k=decale(k,1))sem+=ptsJour(k);
  var d1=AUJ.slice(0,8)+'01', e=mesEurosEntre(d1,AUJ), lib=libEuros(), ag=aGagner();
  var stats=[
    h('div',{class:'jeu-s'},[monte(h('b',{}),s),h('span',{text:pl(s,'jour d\'affilée','jours d\'affilée').replace(/^\d+ /,'')})]),
    h('div',{class:'jeu-s'},[monte(h('b',{}),sem),h('span',{text:'points cette semaine'})])
  ];
  if(lib)stats.push(h('div',{class:'jeu-s or'},[monte(h('b',{}),Math.round(e),function(v){return eur(v)}),h('span',{text:lib.toLowerCase()})]));
  if(ctx.patron&&ag.n)stats.push(h('div',{class:'jeu-s or'},[monte(h('b',{}),Math.round(ag.t),function(v){return eur(v)}),h('span',{text:'à gagner sur '+pl(ag.n,'tâche qui rapporte','tâches qui rapportent')})]));
  return h('section',{class:'card jeu'},[
    h('div',{class:'jeu-h'},[
      h('div',{class:'jeu-n','aria-hidden':'true'},[h('b',{text:String(n+1)})]),
      h('div',{class:'jeu-t'},[h('p',{class:'s-l',text:'Niveau '+(n+1)+' · '+nomNiveau(n)}),h('p',{class:'jeu-p'},[monte(h('b',{}),p),' points']),jauge(100*(p-bas)/(haut-bas)),h('p',{class:'g-tip',text:'Encore '+(haut-p)+' points pour le niveau '+(n+2)+'. Une tâche cochée = 10 à 40 points.'})])
    ]),
    h('div',{class:'jeu-g'},stats),
    h('button',{class:'btn sec',type:'button',text:'Voir mon évolution ›',onclick:function(){aller('evolution')}})
  ]);
}
var BADGES=[
  ['Premier pas','Coche ta première tâche',function(x){return x.n>=1}],
  ['Dix de faites','10 tâches cochées',function(x){return x.n>=10}],
  ['Vingt-cinq','25 tâches cochées',function(x){return x.n>=25}],
  ['Cinquante','50 tâches cochées',function(x){return x.n>=50}],
  ['Trois jours','3 jours d\'affilée',function(x){return x.s>=3}],
  ['Une semaine','7 jours d\'affilée',function(x){return x.s>=7}],
  ['Ça rapporte','Une tâche qui rapporte cochée',function(x){return x.g>=1}],
  ['Niveau 3','Atteins le niveau 3',function(x){return x.niv>=2}],
  ['Niveau 5','Atteins le niveau 5',function(x){return x.niv>=4}]
];
function pEvolution(){
  var p=ptsTotal(), n=niveauDe(p), bas=seuil(n), haut=seuil(n+1), F=mesFaites(), s=serieJours(), lib=libEuros();
  var x={n:F.length,s:s,g:F.filter(function(t){return t.gain!=null}).length,niv:n};
  var gagnes=BADGES.filter(function(b){return b[2](x)}).length;
  var blocs=[
    h('section',{class:'hero jeu-hero'},[h('p',{class:'lab',text:'Niveau '+(n+1)+' · '+nomNiveau(n)}),monte(h('p',{class:'mt'}),p),h('p',{class:'det',text:'points en tout. Encore '+(haut-p)+' pour le niveau '+(n+2)+'.'}),jauge(100*(p-bas)/(haut-bas))]),
    h('div',{class:'stats jeu-st'},[
      h('div',{class:'stat'},[h('p',{class:'s-l',text:'Série en cours'}),monte(h('p',{class:'s-v'}),s),h('p',{class:'s-s',text:s>1?'jours d\'affilée':'jour d\'affilée'})]),
      h('div',{class:'stat'},[h('p',{class:'s-l',text:'Tâches cochées'}),monte(h('p',{class:'s-v'}),F.length),h('p',{class:'s-s',text:'depuis le début'})]),
      h('div',{class:'stat'},[h('p',{class:'s-l',text:'Badges'}),h('p',{class:'s-v',text:gagnes+' / '+BADGES.length}),h('p',{class:'s-s',text:'gagnés'})])
    ]),
    courbe('Tes points par jour, 30 jours',serie(30,ptsJour))
  ];
  var cumul=0;
  blocs.push(courbe('Tes points cumulés, 30 jours',(function(){var av=p,i;for(i=0;i<30;i++)av-=ptsJour(decale(AUJ,-i));cumul=av;return serie(30,function(k){cumul+=ptsJour(k);return cumul})})()));
  if(lib){
    var d1=AUJ.slice(0,8)+'01';
    blocs.push(h('section',{class:'card jeu-or'},[h('h2',{text:lib}),monte(h('p',{class:'grand-v s-v'}),Math.round(mesEurosEntre(d1,AUJ)),function(v){return eur(v)}),h('p',{class:'g-tip',text:monMetier()==='patron'?'La somme des tâches qui rapportent que tu as cochées ce mois.':'Calculé avec ce qui est noté dans le sas ce mois.'})]));
    blocs.push(courbe(monMetier()==='patron'?'Ce que tes tâches rapportent par jour, 30 jours':'Ce que tu gagnes par jour, 30 jours',serie(30,mesEurosJour),function(v){return eur(Math.round(v))}));
  }
  blocs.push(h('section',{class:'card'},[h('h2',{text:'Tes badges'}),h('div',{class:'badges'},BADGES.map(function(b){var ok=b[2](x);return h('div',{class:'badge'+(ok?' ok':'')},[h('b',{text:b[0]}),h('small',{text:ok?'Gagné':b[1]})])}))]));
  if(ctx.patron){
    var d0=AUJ.slice(0,8)+'01', par={};
    etat.taches.forEach(function(t){if(t.fait&&t.faitLe>=d0){var q=t._fp||MOI;par[q]=(par[q]||0)+ptsTache(t)}});
    var noms={};ctx.equipeTous().forEach(function(q){noms[q.id]=q.nom});
    blocs.push(barresH('Points de l\'équipe ce mois (tâches)',Object.keys(par).map(function(q){return [noms[q]||'Ancien compte',par[q]]}).sort(function(a,b){return b[1]-a[1]}),null,'Personne n\'a encore coché de tâche ce mois.'));
    var qui=etat.taches.filter(function(t){return !t.fait&&t.gain!=null}).sort(function(a,b){return nb(b.gain)-nb(a.gain)});
    var sec=h('section',{class:'card'},[h('h2',{text:'Les tâches qui rapportent, à faire'})]);
    if(!qui.length)sec.appendChild(h('p',{class:'vide',text:'Aucune tâche marquée « rapporte ». Touche « Rapporte ? » sur une tâche.'}));
    qui.forEach(function(t){sec.appendChild(ligneTache(t,true))});
    blocs.push(sec);
  }
  blocs.push(h('p',{class:'note2',text:'Les points : 10 pour une tâche « peut attendre », 20 pour une normale, 30 pour une importante, 10 de plus si elle rapporte. 5 points par vente ou par téléphone réparé noté.'}));
  return blocs;
}

/* ---------- prévisionnel, plus réaliste ---------- */
function paliers(ca){return Math.min(ca,5000)*.20+Math.max(Math.min(ca,10000)-5000,0)*.25+Math.max(ca-10000,0)*.30}
function rapporte(esp,sc){
  var v=etat.prev[esp][sc], auto=sc==='reel'?autoCA(esp):{total:0,jours:0}, ca=nb(v.ca)||auto.total, brut, ok;
  if(v.mode==='paliers'){ok=ca>0||nb(v.fixe)>0;brut=paliers(ca)+nb(v.fixe)}
  else{ok=ca>0&&nb(v.marge)>0&&nb(v.part)>0;brut=(ca*nb(v.marge)/100-nb(v.charges))*nb(v.part)/100+nb(v.fixe)}
  var net=brut*(1-Math.min(nb(v.impots),100)/100);
  return {ca:ca,auto:!nb(v.ca)&&auto.total>0,jours:auto.jours,ok:ok,brut:ok?brut:0,res:ok?net:0,net:nb(v.impots)>0};
}
function MOY(e){var P=etat.prev[e];if(!P.moyen)P.moyen={ca:0,marge:0,charges:0,part:0,impots:0,fixe:0,mode:P.cible.mode||'part',mois:0};P.moyen.mode=P.cible.mode||'part';return P.moyen}
function toutNet(){return MARQUES.every(function(e){return !rapporte(e,'cible').ok||nb(etat.prev[e].cible.impots)>0})}
function projection(sc){
  sc=sc||'cible';
  var d=deCle(AUJ);d.setDate(1);var pts=[],i,manque=[];
  MARQUES.forEach(function(e){MOY(e);if(rapporte(e,sc).ok&&!nb(etat.prev[e][sc].mois||etat.prev[e].cible.mois))manque.push(NOMS[e])});
  for(i=0;i<=12;i++){
    var t=0;MARQUES.forEach(function(e){
      var r=rapporte(e,'reel'),c=rapporte(e,sc),m=nb(etat.prev[e][sc].mois||etat.prev[e].cible.mois);
      if(!c.ok||!m){t+=r.ok?r.res:0;return}
      var a=r.ok?r.res:0;t+=a+(c.res-a)*Math.min(1,i/m);
    });
    var k=new Date(d.getFullYear(),d.getMonth()+i,1,12);pts.push([cle(k),Math.round(t)]);
  }
  return {pts:pts,manque:manque};
}
function courbeMois(titre,pts,fmt){
  var c=courbe(titre,pts,fmt), tip=c.querySelector('.g-tip');
  if(tip)tip.textContent='Dans 12 mois : '+fmt(pts[pts.length-1][1])+' par mois · touche la courbe pour voir un mois';
  return c;
}
var SCN=[['reel','Aujourd\'hui','aujourd\'hui'],['moyen','Moyen','version moyenne'],['cible','Haut','version haute']];
function barresTrio(items,fmt){
  var max=Math.max.apply(null,items.map(function(x){return Math.max(x[1][0],x[1][1],x[1][2],0)}).concat([1]));
  var bloc=h('div',{class:'duo'},[h('div',{class:'g-leg'},[h('span',{class:'lg-a',text:'Aujourd\'hui'}),h('span',{class:'lg-m',text:'Moyen'}),h('span',{class:'lg-b',text:'Haut'})])]);
  items.forEach(function(x){
    function barre(v,cls,ok){return h('div',{class:'duo-b'},[h('div',{class:'bh-p'},[h('i',{class:cls,style:'width:'+Math.max(v>0?1.5:0,100*Math.max(v,0)/max)+'%'})]),h('span',{class:'bh-v',text:ok?fmt(v):'à remplir'})])}
    bloc.appendChild(h('div',{class:'duo-l'},[h('span',{class:'bh-n',text:x[0]}),h('div',{class:'duo-c'},[barre(x[1][0],'a',x[2][0]),barre(x[1][1],'m',x[2][1]),barre(x[1][2],'b',x[2][2])])]));
  });
  return bloc;
}
function pPrev(){
  MARQUES.forEach(MOY);
  var a=totalPrev('reel'), m=totalPrev('moyen'), b=totalPrev('cible'), net=toutNet(), pct=b.t>0?Math.round(100*Math.max(0,a.t)/b.t):0, ag=aGagner(), pr=projection('cible'), prm=projection('moyen');
  var eu=function(v){return eur(Math.round(v))};
  var blocs=[
    h('section',{class:'hero jeu-hero'},[h('p',{class:'lab',text:'Version haute, par mois'}),b.n?monte(h('p',{class:'mt'}),Math.round(b.t),function(v){return eur(v)}):h('p',{class:'mt',text:'–'}),
      h('div',{class:'chips'},[h('span',{class:'chip',text:'Aujourd\'hui : '+(a.n?eu(a.t):'à remplir')}),h('span',{class:'chip ok',text:'Moyen : '+(m.n?eu(m.t)+(m.n<b.n?' ('+m.n+' sur '+b.n+')':''):'à remplir')})]),
      h('p',{class:'det',text:'Tu en es à '+pct+' % de la version haute. Compté sur '+b.n+' société'+(b.n>1?'s':'')+' sur 4.'}),jauge(pct)]),
    h('section',{class:'card gr'},[h('h2',{text:'Par société'}),barresTrio(MARQUES.map(function(e){var r=SCN.map(function(s){return rapporte(e,s[0])});return [NOMS[e],r.map(function(x){return x.res}),r.map(function(x){return x.ok})]}),eu)]),
    courbeMois('Ta montée sur 12 mois · version haute',pr.pts,eu)
  ];
  if(m.n)blocs.push(courbeMois('Ta montée sur 12 mois · version moyenne',prm.pts,eu));
  else blocs.push(h('p',{class:'note2',text:'La version moyenne est vide. Remplis la colonne « Moyen » de chaque société plus bas : le sas n\'invente pas tes chiffres.'}));
  if(m.n&&m.n<b.n)blocs.push(h('p',{class:'note2',text:'Version moyenne remplie pour '+m.n+' société'+(m.n>1?'s':'')+' sur '+b.n+'. Le total « Moyen » ne compte que celles-là.'}));
  if(pr.manque.length)blocs.push(h('p',{class:'note2',text:'Pour une courbe juste, remplis « Mois pour y arriver » pour : '+pr.manque.join(', ')+'. Sans ça, la société reste à son niveau d\'aujourd\'hui dans la courbe.'}));
  if(ag.n)blocs.push(h('section',{class:'card jeu-or'},[h('h2',{text:'Les tâches qui rapportent'}),h('p',{class:'grand-v s-v',text:ag.t>0?eur(Math.round(ag.t)):'à chiffrer'}),h('p',{class:'g-tip',text:pl(ag.n,'tâche qui rapporte reste à faire','tâches qui rapportent restent à faire')+'. C\'est de l\'argent en une fois, en plus du mois.'}),h('button',{class:'btn sec',type:'button',text:'Les voir ›',onclick:function(){aller('evolution')}})]));
  blocs.push(h('p',{class:'note2',text:'Le calcul : chiffre du mois × marge après achats, moins les charges fixes, fois ta part, plus ton fixe, moins impôts et cotisations. '+(net?'':'Là où « Impôts et cotisations » est vide, le montant est avant impôts. ')+'Ce sont tes hypothèses, pas une promesse.'}));
  MARQUES.forEach(function(e){
    var P=etat.prev[e], pal=P.cible.mode==='paliers';
    var g=h('div',{class:'pv pv3'},SCN.map(function(s){return h('span',{class:'pv-h',text:s[1]})}));
    var champs=pal?[['ca','Locations apportées par mois (€)'],['fixe','Ton fixe par mois (€)'],['impots','Impôts et cotisations (%)']]
      :[['ca','Chiffre par mois (€)'],['marge','Marge après achats (%)'],['charges','Charges fixes par mois (€)'],['part','Ta part (%)'],['fixe','Ton fixe ou salaire par mois (€)'],['impots','Impôts et cotisations (%)']];
    champs.forEach(function(c){
      g.appendChild(h('span',{class:'pv-l',text:c[1]}));
      SCN.forEach(function(s){var sc=s[0];
        var auto=(c[0]==='ca'&&sc==='reel')?autoCA(e):null;
        g.appendChild(h('input',{class:'in',type:'text',inputmode:'decimal',value:P[sc][c[0]]?String(P[sc][c[0]]).replace('.',','):'',placeholder:auto&&auto.total?String(Math.round(auto.total)):'–','aria-label':c[1]+' · '+s[2]+' · '+NOMS[e],onchange:function(ev){P[sc][c[0]]=nb(ev.target.value);change()}}));
      });
    });
    var r=SCN.map(function(s){return rapporte(e,s[0])}), lab=nb(P.cible.impots)>0?'Dans ta poche, par mois':'Pour toi, par mois';
    g.appendChild(h('span',{class:'pv-l pv-r',text:lab}));r.forEach(function(x){g.appendChild(h('span',{class:'pv-v',text:x.ok?eur(Math.round(x.res)):'à remplir'}))});
    var mode=h('select',{class:'in','aria-label':'Comment tu es payé · '+NOMS[e]},[h('option',{value:'part',text:'Je touche une part du bénéfice'}),h('option',{value:'paliers',text:'Je touche une commission : 20 %, 25 % puis 30 %'})]);
    mode.value=P.cible.mode||'part';mode.addEventListener('change',function(){P.reel.mode=P.moyen.mode=P.cible.mode=mode.value;change()});
    var mois=h('input',{class:'in',type:'text',inputmode:'numeric',value:P.cible.mois?String(P.cible.mois):'',placeholder:'à remplir','aria-label':'Mois pour y arriver · '+NOMS[e],onchange:function(ev){P.cible.mois=nb(ev.target.value);change()}});
    var kids=[h('h2',{text:NOMS[e]}),r[2].ok?jauge(r[2].res>0?100*Math.max(0,r[0].res)/r[2].res:0):null,g,h('div',{class:'g2 pv-o'},[h('label',{},['Comment tu es payé',mode]),h('label',{},['Mois pour y arriver',mois])])];
    if(pal)kids.push(h('p',{class:'g-tip',text:'Commission par paliers : 20 % jusqu\'à 5 000 € de locations, 25 % de 5 000 à 10 000 €, 30 % au-delà.'}));
    if(r[0].auto)kids.push(h('p',{class:'g-tip',text:r[0].jours>0?'Chiffre d\'aujourd\'hui : projection sur le mois d\'après les '+r[0].jours+' jours notés dans le sas.':'Chiffre d\'aujourd\'hui : les locations notées ce mois dans le sas.'}));
    if(P.note)kids.push(h('p',{class:'repere',text:P.note}));
    blocs.push(h('section',{class:'card','data-th':e},kids));
  });
  return blocs;
}

/* ---------- menus : onglets de l'espace, menu complet, barre du bas, colonne sur grand écran ---------- */
var menuOuvert=false;
function pagesDe(esp){
  return ctx.pagesListe().filter(function(p){return p.espace===esp&&vueValide(p.id)}).sort(function(a,b){return a.ordre-b.ordre});
}
function autresPages(){
  return [['evolution','Mon évolution'],['jarvis','Jarvis'],['previsions','Prévisionnel'],['equipe','Équipe et droits'],['journal','Journal'],['agents','Agents'],['compte','Mon compte']].filter(function(x){return permis(x[0])});
}
function arbre(surClic,filtre){
  var f=(filtre||'').toLowerCase().trim(), blocs=[];
  function garde(nom){return !f||nom.toLowerCase().indexOf(f)>=0}
  function lien(v,nom,cls){return h('button',{type:'button',class:'m-l'+(cls?' '+cls:''),text:nom,'aria-current':String(vue===v),onclick:function(){surClic(v)}})}
  if(garde('Accueil'))blocs.push(lien('accueil','Accueil','m-e'));
  ESPACES.filter(function(e){return permis(e[0])}).forEach(function(e){
    var P=pagesDe(e[0]).filter(function(p){return garde(p.nom)||garde(e[1])});
    if(!P.length&&!garde(e[1]))return;
    blocs.push(h('div',{class:'m-g','data-th':e[0]},[lien(e[0],e[1],'m-e')].concat(P.map(function(p){return lien(p.id,p.nom)}))));
  });
  var A=autresPages().filter(function(x){return garde(x[1])});
  if(A.length)blocs.push(h('div',{class:'m-g'},[h('p',{class:'m-t',text:'Pour toi'})].concat(A.map(function(x){return lien(x[0],x[1])}))));
  if(!blocs.length)blocs.push(h('p',{class:'vide',text:'Aucune page ne correspond.'}));
  return blocs;
}
function fermerMenu(){menuOuvert=false;var m=document.getElementById('menu');if(m)m.remove();document.documentElement.classList.remove('menu-on')}
function ouvrirMenu(){
  fermerMenu();menuOuvert=true;document.documentElement.classList.add('menu-on');
  var liste=h('div',{class:'m-liste'},arbre(function(v){fermerMenu();aller(v)},''));
  var champ=h('input',{class:'in',type:'search',placeholder:'Chercher une page',enterkeyhint:'search','aria-label':'Chercher une page'});
  champ.addEventListener('input',function(){liste.textContent='';arbre(function(v){fermerMenu();aller(v)},champ.value).forEach(function(x){liste.appendChild(x)})});
  var boite=h('div',{class:'m-boite',role:'dialog','aria-modal':'true','aria-label':'Menu'},[
    h('div',{class:'m-haut'},[h('p',{class:'m-titre',text:'Menu'}),h('button',{class:'retour',type:'button','aria-label':'Fermer le menu',text:'×',onclick:fermerMenu})]),
    champ,liste,
    h('button',{class:'btn sec',type:'button',text:'Me déconnecter',onclick:function(){fermerMenu();ctx.api.deconnexion()}})
  ]);
  var fond=h('div',{id:'menu','data-th':document.documentElement.getAttribute('data-th'),onclick:function(e){if(e.target===fond)fermerMenu()}},[boite]);
  fond.addEventListener('keydown',function(e){if(e.key==='Escape')fermerMenu()});
  document.body.appendChild(fond);
}
function horsApp(id,el){var v=document.getElementById(id);if(v)v.remove();if(el){el.id=id;document.body.appendChild(el)}}
function entete(esp){
  var el=entete0(esp), haut=el.querySelector('.haut'), nav=el.querySelector('.bandeau');
  if(nav)nav.classList.add('princ');
  if(haut)haut.appendChild(h('button',{class:'retour b-menu',type:'button','aria-label':'Ouvrir le menu',text:'☰',onclick:ouvrirMenu}));
  var estEsp=ESPACES.some(function(e){return e[0]===esp});
  if(estEsp){
    var P=pagesDe(esp);
    if(P.length>1||vue!==esp){
      el.appendChild(h('nav',{class:'bandeau sous-b','aria-label':'Pages de '+NOMS[esp]},[h('button',{type:'button',text:'Vue d\'ensemble','aria-current':String(vue===esp),onclick:function(){aller(esp)}})].concat(P.map(function(p){
        return h('button',{type:'button',text:p.nom,'aria-current':String(vue===p.id),onclick:function(){aller(p.id)}});
      }))));
    }
  }
  var parent=vue==='accueil'?null:(estEsp&&vue!==esp?esp:'accueil');
  function bb(txt,ic,fn,actif){return h('button',{type:'button','aria-current':String(!!actif),onclick:fn},[h('i',{'aria-hidden':'true',text:ic}),h('span',{text:txt})])}
  horsApp('barre-bas',h('nav',{'aria-label':'Raccourcis','data-th':document.documentElement.getAttribute('data-th')},[
    bb('Accueil','⌂',function(){aller('accueil')},vue==='accueil'),
    bb('Retour','‹',function(){if(parent)aller(parent)},false),
    bb('Menu','☰',ouvrirMenu,false),
    bb('Évolution','★',function(){aller('evolution')},vue==='evolution')
  ]));
  var bRet=document.querySelector('#barre-bas button:nth-child(2)');if(bRet&&!parent)bRet.disabled=true;
  horsApp('cote',h('nav',{'aria-label':'Menu','data-th':document.documentElement.getAttribute('data-th')},[h('p',{class:'m-titre',text:'Le sas'})].concat(arbre(function(v){aller(v)},''))));
  document.documentElement.classList.add('sas-on');
  setTimeout(function(){
    document.querySelectorAll('.bandeau [aria-current=true], #cote [aria-current=true]').forEach(function(x){var c=x.closest('.bandeau')||document.getElementById('cote');if(!c)return;if(c.id==='cote')c.scrollTop=Math.max(0,x.offsetTop-c.clientHeight/2);else c.scrollLeft=Math.max(0,x.offsetLeft-c.clientWidth/2+x.offsetWidth/2)});
  },0);
  return el;
}

/* ---------- tuto de première connexion, langue, réglages du compte ---------- */
var LANGUES=[['fr','Français'],['en','English'],['ar','العربية'],['es','Español'],['pt','Português'],['tr','Türkçe']];
var TUTO={
 fr:{suiv:'Suivant',prec:'Retour',fin:'C\'est parti',passer:'Passer',etape:'Étape',choix:'Choisis ta langue',
  pas:[['Bienvenue dans le sas','C\'est ton outil de travail. Tout ce que tu fais ici est enregistré, avec ton nom. Choisis la langue qui t\'aide le mieux à comprendre.'],
   ['Le menu','En bas : Accueil, Retour, Menu, Évolution. Le bouton ☰ ouvre toutes tes pages. Sous le logo, les onglets passent d\'une page à l\'autre.'],
   ['Tes tâches','Sur l\'accueil, tu vois ce que tu dois faire. Quand c\'est fait, coche la case. C\'est tout.'],
   ['C\'est un jeu','Chaque tâche cochée donne 10 à 40 points. Les points te font monter de niveau. Travaille chaque jour pour garder ta série de jours d\'affilée.'],
   ['Un jeu qui rapporte','Plus tu fais, plus tu gagnes. Tes ventes, tes réparations et tes tâches comptent. Ta page « Mon évolution » montre tes points, tes badges et ce que tu as gagné.'],
   ['Ton compte','Dans « Mon compte », tu peux changer ton mot de passe, ton adresse e-mail et ta langue. Tu peux aussi revoir ce tuto quand tu veux.']]},
 en:{suiv:'Next',prec:'Back',fin:'Let\'s go',passer:'Skip',etape:'Step',choix:'Choose your language',
  pas:[['Welcome to the sas','This is your work tool. Everything you do here is saved with your name. Choose the language that helps you understand best.'],
   ['The menu','At the bottom: Home, Back, Menu, Progress. The ☰ button opens all your pages. Under the logo, the tabs move from one page to another.'],
   ['Your tasks','On the home page you see what you have to do. When it is done, tick the box. That is all.'],
   ['It is a game','Each ticked task gives 10 to 40 points. Points raise your level. Work every day to keep your streak.'],
   ['A game that pays','The more you do, the more you earn. Your sales, your repairs and your tasks count. The page “Mon évolution” shows your points, your badges and what you earned.'],
   ['Your account','In “Mon compte” you can change your password, your e-mail address and your language. You can also watch this guide again any time.']]},
 ar:{suiv:'التالي',prec:'رجوع',fin:'هيا نبدأ',passer:'تخطي',etape:'الخطوة',choix:'اختر لغتك',
  pas:[['مرحبا بك في الـ sas','هذه أداة عملك. كل ما تفعله هنا يُحفظ باسمك. اختر اللغة التي تساعدك على الفهم.'],
   ['القائمة','في الأسفل: الرئيسية، رجوع، القائمة، التطور. الزر ☰ يفتح كل صفحاتك. تحت الشعار، التبويبات تنقلك من صفحة إلى أخرى.'],
   ['مهامك','في الصفحة الرئيسية ترى ما يجب أن تفعله. عندما تنتهي، ضع علامة في المربع. هذا كل شيء.'],
   ['إنها لعبة','كل مهمة تُنجزها تعطيك من 10 إلى 40 نقطة. النقاط ترفع مستواك. اعمل كل يوم لتحافظ على سلسلة أيامك.'],
   ['لعبة تربح منها','كلما عملت أكثر، ربحت أكثر. مبيعاتك وإصلاحاتك ومهامك كلها تُحسب. صفحة « Mon évolution » تعرض نقاطك وشاراتك وما ربحته.'],
   ['حسابك','في « Mon compte » يمكنك تغيير كلمة السر والبريد الإلكتروني واللغة. ويمكنك مشاهدة هذا الشرح من جديد متى شئت.']]},
 es:{suiv:'Siguiente',prec:'Atrás',fin:'Vamos',passer:'Saltar',etape:'Paso',choix:'Elige tu idioma',
  pas:[['Bienvenido al sas','Es tu herramienta de trabajo. Todo lo que haces aquí se guarda con tu nombre. Elige el idioma que mejor te ayuda a entender.'],
   ['El menú','Abajo: Inicio, Atrás, Menú, Evolución. El botón ☰ abre todas tus páginas. Debajo del logo, las pestañas pasan de una página a otra.'],
   ['Tus tareas','En el inicio ves lo que tienes que hacer. Cuando está hecho, marca la casilla. Eso es todo.'],
   ['Es un juego','Cada tarea marcada da de 10 a 40 puntos. Los puntos te suben de nivel. Trabaja cada día para mantener tu racha.'],
   ['Un juego que paga','Cuanto más haces, más ganas. Tus ventas, tus reparaciones y tus tareas cuentan. La página « Mon évolution » muestra tus puntos, tus insignias y lo que has ganado.'],
   ['Tu cuenta','En « Mon compte » puedes cambiar tu contraseña, tu correo y tu idioma. También puedes volver a ver esta guía cuando quieras.']]},
 pt:{suiv:'Seguinte',prec:'Voltar',fin:'Vamos lá',passer:'Saltar',etape:'Passo',choix:'Escolhe a tua língua',
  pas:[['Bem-vindo ao sas','É a tua ferramenta de trabalho. Tudo o que fazes aqui fica guardado com o teu nome. Escolhe a língua que te ajuda mais a perceber.'],
   ['O menu','Em baixo: Início, Voltar, Menu, Evolução. O botão ☰ abre todas as tuas páginas. Por baixo do logótipo, os separadores passam de uma página para outra.'],
   ['As tuas tarefas','No início vês o que tens de fazer. Quando estiver feito, marca a caixa. É só isso.'],
   ['É um jogo','Cada tarefa marcada dá 10 a 40 pontos. Os pontos fazem-te subir de nível. Trabalha todos os dias para manter a tua sequência.'],
   ['Um jogo que rende','Quanto mais fazes, mais ganhas. As tuas vendas, as tuas reparações e as tuas tarefas contam. A página « Mon évolution » mostra os teus pontos, os teus emblemas e o que ganhaste.'],
   ['A tua conta','Em « Mon compte » podes mudar a palavra-passe, o e-mail e a língua. Também podes rever este guia quando quiseres.']]},
 tr:{suiv:'İleri',prec:'Geri',fin:'Başlayalım',passer:'Geç',etape:'Adım',choix:'Dilini seç',
  pas:[['Sas\'a hoş geldin','Bu senin iş aracın. Burada yaptığın her şey adınla kaydedilir. En iyi anladığın dili seç.'],
   ['Menü','Altta: Ana sayfa, Geri, Menü, Gelişim. ☰ düğmesi bütün sayfalarını açar. Logonun altındaki sekmeler bir sayfadan diğerine geçirir.'],
   ['Görevlerin','Ana sayfada yapman gerekenleri görürsün. Bitince kutuyu işaretle. Hepsi bu.'],
   ['Bu bir oyun','İşaretlenen her görev 10 ile 40 puan verir. Puanlar seviyeni yükseltir. Serini korumak için her gün çalış.'],
   ['Kazandıran bir oyun','Ne kadar çok yaparsan o kadar çok kazanırsın. Satışların, tamirlerin ve görevlerin sayılır. « Mon évolution » sayfası puanlarını, rozetlerini ve kazandığını gösterir.'],
   ['Hesabın','« Mon compte » içinde şifreni, e-posta adresini ve dilini değiştirebilirsin. Bu rehberi istediğin zaman tekrar izleyebilirsin.']]}
};
var BARRE_L={fr:['Accueil','Retour','Menu','Évolution'],en:['Home','Back','Menu','Progress'],ar:['الرئيسية','رجوع','القائمة','التطور'],es:['Inicio','Atrás','Menú','Evolución'],pt:['Início','Voltar','Menu','Evolução'],tr:['Ana sayfa','Geri','Menü','Gelişim']};
var tutoPas=0, tutoFerme=false, tutoForce=false;
function langue(){var l=ctx.profil.langue||'fr';return TUTO[l]?l:'fr'}
function fermerTuto(){
  var t=document.getElementById('tuto');if(t)t.remove();
  tutoFerme=true;tutoForce=false;
  if(!ctx.profil.tuto_vu){ctx.profil.tuto_vu=true;ctx.api.reglage(null,true).catch(function(){})}
}
function montrerTuto(){
  var l=langue(), T=TUTO[l], n=T.pas.length, i=Math.max(0,Math.min(n-1,tutoPas)), pas=T.pas[i];
  var vieux=document.getElementById('tuto');if(vieux)vieux.remove();
  var kids=[
    h('div',{class:'tu-pts','aria-hidden':'true'},T.pas.map(function(_,k){return h('i',{class:k===i?'ici':(k<i?'vu':'')})})),
    h('p',{class:'tu-e',text:T.etape+' '+(i+1)+' / '+n}),
    h('h2',{class:'tu-t',text:pas[0]}),
    h('p',{class:'tu-x',text:pas[1]})
  ];
  if(i===0){
    kids.push(h('p',{class:'tu-e',text:T.choix}));
    kids.push(h('div',{class:'tu-l'},LANGUES.map(function(L){return h('button',{type:'button',lang:L[0],text:L[1],'aria-pressed':String(l===L[0]),onclick:function(){
      ctx.profil.langue=L[0];ctx.api.reglage(L[0],null).catch(function(){});montrerTuto();rendre();
    }})})));
  }
  kids.push(h('div',{class:'tu-b'},[
    i>0?h('button',{class:'btn sec',type:'button',text:T.prec,onclick:function(){tutoPas=i-1;montrerTuto()}}):h('button',{class:'btn sec',type:'button',text:T.passer,onclick:fermerTuto}),
    h('button',{class:'btn',type:'button',text:i===n-1?T.fin:T.suiv,onclick:function(){if(i===n-1)fermerTuto();else{tutoPas=i+1;montrerTuto()}}})
  ]));
  var boite=h('div',{class:'tu-boite',role:'dialog','aria-modal':'true','aria-label':pas[0],dir:l==='ar'?'rtl':'ltr',lang:l},kids);
  document.body.appendChild(h('div',{id:'tuto'},[boite]));
  var b=boite.querySelector('.tu-b .btn:not(.sec)');if(b)try{b.focus({preventScroll:true})}catch(e){}
}
function tutoSiBesoin(){
  if(document.getElementById('tuto'))return;
  if(tutoForce||(!ctx.profil.tuto_vu&&!tutoFerme))montrerTuto();
}
var entete2=entete;
entete=function(esp){
  var el=entete2(esp), L=BARRE_L[langue()];
  setTimeout(function(){
    document.querySelectorAll('#barre-bas button span').forEach(function(s,k){if(L[k])s.textContent=L[k]});
    tutoSiBesoin();
  },0);
  return el;
};
function pCompte(){
  var m1=h('input',{class:'in',type:'password',placeholder:'Nouveau mot de passe',autocomplete:'new-password'});
  var mail=h('input',{class:'in',type:'email',placeholder:'nouvelle@adresse.fr',autocomplete:'email',autocapitalize:'none'});
  var err=h('p',{class:'hint',text:cpMsg});cpMsg='';
  var sel=h('select',{class:'in','aria-label':'Langue du tuto et du menu du bas'},LANGUES.map(function(L){return h('option',{value:L[0],text:L[1]})}));
  sel.value=langue();
  sel.addEventListener('change',function(){ctx.profil.langue=sel.value;ctx.api.reglage(sel.value,null).then(function(){cpMsg='Langue enregistrée.';rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})});
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Mon compte'}),h('p',{class:'mt long',text:ctx.profil.nom}),h('p',{class:'det',text:nomRole(ctx.profil.role_id)+' · '+ctx.profil.email})]),
    err,
    h('section',{class:'card form'},[h('h2',{text:'Le tuto'}),h('p',{class:'note',text:'Il explique le menu, les tâches et le jeu en six étapes.'}),h('button',{class:'btn',type:'button',text:'Revoir le tuto',onclick:function(){tutoPas=0;tutoForce=true;montrerTuto()}})]),
    h('section',{class:'card form'},[h('h2',{text:'Ma langue'}),h('label',{},['Langue du tuto et du menu du bas',sel]),h('p',{class:'note',text:'Le reste du sas est en français pour le moment.'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();var v=mail.value.trim().toLowerCase();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){err.textContent='Écris une adresse e-mail valable.';return}
      if(!confirm('Changer ton adresse pour '+v+' ? Tu te connecteras avec cette adresse la prochaine fois.'))return;
      statut('Enregistrement…');
      ctx.api.monEmail(v).then(function(){ctx.profil.email=v;cpMsg='Adresse changée. Connecte-toi avec '+v+' la prochaine fois.';return ctx.recharger()}).then(function(){rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})}},
      [h('h2',{text:'Changer mon adresse e-mail'}),h('p',{class:'note',text:'Aujourd\'hui : '+ctx.profil.email}),mail,h('button',{class:'btn',type:'submit',text:'Changer l\'adresse'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(m1.value.length<8){err.textContent='8 caractères au moins.';return}
      ctx.api.monMotDePasse(m1.value).then(function(){cpMsg='Mot de passe changé.';rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})}},
      [h('h2',{text:'Changer mon mot de passe'}),m1,h('button',{class:'btn',type:'submit',text:'Changer'})]),
    h('button',{class:'btn sec',type:'button',text:'Me déconnecter',onclick:function(){ctx.api.deconnexion()}})
  ];
}
/* ---------- liens entre les pages ---------- */
TABLES.gcs_tarifs='un tarif GCS';

/* planning : relier chaque personne à son compte du sas (patron) */
var pPlanning1=pPlanning;
pPlanning=function(){
  var blocs=pPlanning1();
  var gens=etat.planning.equipe, comptes=ctx.patron?ctx.equipe():[];
  if(!ctx.patron||!gens.length)return blocs;
  var sec=h('section',{class:'card'},[h('h2',{text:'Qui a un compte dans le sas'}),h('p',{class:'note2',text:comptes.length?'Relie chaque personne du planning à son compte. Le sas saura qui est là chaque jour.':'Aucun compte à relier pour l\'instant. Crée les comptes dans « Équipe et droits ».'})]);
  if(comptes.length)gens.forEach(function(p){
    var s=h('select',{class:'in','aria-label':'Compte de '+p.nom},[h('option',{value:'',text:'Pas de compte'})].concat(comptes.map(function(c){return h('option',{value:c.id,text:c.nom})})));
    s.value=p.profil||'';
    s.addEventListener('change',function(){p.profil=s.value||null;change()});
    sec.appendChild(h('label',{},[p.nom+' · '+p.poste,s]));
  });
  blocs.push(sec);
  return blocs;
};

/* ---------- tarifs GCS ---------- */
var STATUTS_T=['en place','proposition','à confirmer','arrêté'];
function T(){return etat.tarifs||(etat.tarifs=[])}
function tarifDe(i){return T().filter(function(t){return t.id===i})[0]||null}
function ecritTarifs(){return tout('gcs-tarifs')&&niv('gcs-tarifs')>=2}
function prixT(v){return v==null||v===''?'à remplir':eur(nb(v))}
function tuileTarifs(){var n=T().filter(function(t){return t.statut==='en place'}).length;return tuile({vers:'gcs-tarifs',nom:'Tarifs',chiffre:String(n),texte:n>1?'articles en place':'article en place'})}
function pTarifs(){
  var ecrit=ecritTarifs(), liste=T().slice().sort(function(a,b){return a.ordre-b.ordre});
  var aRemplir=liste.filter(function(t){return ecrit&&t.famille!=='Prime'&&(t.pa==null||t.pa==='')}).length;
  var aVoir=liste.filter(function(t){return t.statut!=='en place'&&t.statut!=='arrêté'}).length;
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Articles au tarif'}),h('p',{class:'mt',text:String(liste.length)}),
    h('div',{class:'chips'},[h('span',{class:'chip ok',text:liste.filter(function(t){return t.statut==='en place'}).length+' en place'}),aVoir?h('span',{class:'chip',text:aVoir+' à décider'}):null,aRemplir?h('span',{class:'chip',text:pl(aRemplir,'prix d\'achat à remplir','prix d\'achat à remplir')}):null])])];
  if(!liste.length){blocs.push(h('section',{class:'card'},[h('p',{class:'vide',text:'Aucun tarif à afficher.'})]));return blocs}
  var fams=[];liste.forEach(function(t){if(fams.indexOf(t.famille)<0)fams.push(t.famille)});
  fams.forEach(function(f){
    blocs.push(h('h2',{class:'cat',text:f}));
    liste.filter(function(t){return t.famille===f}).forEach(function(t){
      var kids=[h('div',{class:'bh'},[h('div',{class:'bn'},[t.nom,h('small',{text:t.statut+(t.note?' · '+t.note:'')})]),h('span',{class:'pr'+(t.pv==null?' zero0':''),text:t.pv==null?(t.famille==='Prime'?'prime':'à remplir'):eur(nb(t.pv))})])];
      if(!ecrit){
        kids.push(h('div',{class:'chips'},[h('span',{class:'chip ok',text:'Ta prime : '+eur(nb(t.prime))})]));
      }else{
        var champ=function(k,lab){
          var i=h('input',{class:'in',type:'text',inputmode:'decimal',value:t[k]==null||t[k]===''?'':String(t[k]).replace('.',','),placeholder:'à remplir','aria-label':lab+' · '+t.nom});
          i.addEventListener('change',function(){t[k]=i.value.trim()===''?(k==='prime'?0:null):nb(i.value);change()});
          return h('label',{},[lab,i]);
        };
        var st=selectDe(STATUTS_T,t.statut,'Statut de '+t.nom);st.addEventListener('change',function(){t.statut=st.value;change()});
        var note=h('input',{class:'in',type:'text',value:t.note||'',placeholder:'Note','aria-label':'Note · '+t.nom});note.addEventListener('change',function(){t.note=note.value.trim();change()});
        kids.push(h('div',{class:'g3t'},[champ('pa','Achat'),champ('pv','Vente'),champ('prime','Prime')]));
        kids.push(h('div',{class:'g2'},[h('label',{},['Statut',st]),h('label',{},['Note',note])]));
        if(t.pa!=null&&t.pa!==''&&t.pv!=null)kids.push(h('p',{class:'note2',text:'Il reste '+eur(nb(t.pv)-nb(t.pa)-nb(t.prime))+' après l\'achat et la prime.'}));
      }
      blocs.push(h('article',{class:'card'},kids));
    });
  });
  blocs.push(barresH(ecrit?'Prime du vendeur par article':'Ta prime par article',liste.filter(function(t){return t.statut!=='arrêté'}).map(function(t){return [t.nom,nb(t.prime)]}),eur,'Aucune prime notée.'));
  if(ecrit){
    var nom=h('input',{class:'in',type:'text',placeholder:'Nom de l\'article'}), fam=h('input',{class:'in',type:'text',placeholder:'Famille (Coque, Chargeur…)'}), err=h('p',{class:'hint'});
    blocs.push(h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(!nom.value.trim()){err.textContent='Écris le nom de l\'article.';return}
      var o=liste.reduce(function(a,t){return Math.max(a,t.ordre||0)},0)+1;
      T().push({id:id(),nom:nom.value.trim(),famille:fam.value.trim()||'Accessoire',pa:null,pv:null,prime:0,statut:'à confirmer',note:'',ordre:o});change()}},
      [h('h2',{text:'Ajouter un article'}),h('label',{},['Nom',nom]),h('label',{},['Famille',fam]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
    blocs.push(h('p',{class:'note2',text:'Prix de vente TTC. Un prix vide reste « à remplir ». Pour retirer un article sans l\'effacer, passe son statut sur « arrêté ». Le vendeur voit le prix de vente et sa prime, jamais le prix d\'achat.'}));
  }else{
    blocs.push(h('p',{class:'note2',text:'Les prix et les primes sont fixés par le patron.'}));
  }
  return blocs;
}

/* ---------- vendeur : les articles du tarif paient la prime de la table, le reste paie la commission sur la marge ---------- */
var TYPES_HT=[['Téléphone vendu',0],['Autre',0]];
function primesJour(k){var t=0;VD().ventes.forEach(function(v){if(v.date===k&&v.tarif)t+=nb(v.prime)});return t}
function primesEntre(a,b){var t=0;for(var k=a;k<=b;k=decale(k,1))t+=primesJour(k);return t}
function gainVendeurJour(k){return com(margeVendeurJour(k))+primesJour(k)}
function gainVendeurEntre(a,b){return com(margeVendeurEntre(a,b))+primesEntre(a,b)}
/* ce que les articles du tarif laissent au magasin : seulement quand le prix d'achat est connu (patron, gérant) */
function resteTarifEntre(a,b){var t=0,trou=0;VD().ventes.forEach(function(v){if(!v.tarif||v.date<a||v.date>b)return;var x=tarifDe(v.tarif);
  if(x&&x.pa!=null&&x.pa!==''&&x.pv!=null)t+=nb(x.pv)-nb(x.pa)-nb(v.prime);else trou++});return {v:t,trou:trou}}
pVendeur=function(){
  var chef=tout('gcs-vendeur'), l=lundi(jour), d1=jour.slice(0,8)+'01';
  var gj=gainVendeurJour(jour), gs=gainVendeurEntre(l,decale(l,6)), gm=gainVendeurEntre(d1,jour);
  var mj=margeVendeurJour(jour), ms=margeVendeurEntre(l,decale(l,6)), mm=margeVendeurEntre(d1,jour);
  function stat(lab,val,sous){return h('div',{class:'stat'},[h('p',{class:'s-l',text:lab}),h('p',{class:'s-v',text:val}),sous?h('p',{class:'s-s',text:sous}):null])}
  var dispo=T().filter(function(t){return t.statut==='en place'}).sort(function(a,b){return a.ordre-b.ordre});
  var art=h('select',{class:'in','aria-label':'Article vendu'},dispo.map(function(t){return h('option',{value:t.id,text:t.nom+(t.pv!=null?' · '+eur(nb(t.pv)):'')+' · prime '+eur(nb(t.prime))})}).concat([h('option',{value:'',text:'Autre vente (hors tarif)'})]));
  var quoi=h('input',{class:'in',type:'text',placeholder:chef?'Ce qu\'il a vendu':'Ce que tu as vendu',enterkeyhint:'done'});
  var type=selectDe(TYPES_HT.map(function(x){return x[0]}),'','Type de vente');
  var marge=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'La marge sur cette vente, en €'});
  function pre(){TYPES_HT.forEach(function(x){if(x[0]===type.value)marge.value=x[1]?String(x[1]):''})}
  type.addEventListener('change',pre);pre();
  var hors=h('div',{},[h('label',{},['Type',type]),h('label',{},['Détail',quoi]),h('label',{},['Marge',marge])]);
  var info=h('p',{class:'note2'});
  function bascule(){var t=tarifDe(art.value);hors.hidden=!!t;info.textContent=t?'Prime de cette vente : '+eur(nb(t.prime))+'.':'Hors tarif : commission de '+nb(VD().taux)+' % sur la marge.'}
  art.addEventListener('change',bascule);bascule();
  var err=h('p',{class:'hint'});
  var blocs=[
    h('section',{class:'hero'},[h('p',{class:'lab',text:(chef?'Ce qu\'il a gagné ':'Ce que tu as gagné ')+(jour===AUJ?'aujourd\'hui':'le '+jm(jour))}),h('p',{class:'mt',text:eur(gj)}),
      h('p',{class:'det',text:'Primes du tarif : '+eur(primesJour(jour))+' · commission à '+nb(VD().taux)+' % : '+eur(com(mj))})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();
      var t=tarifDe(art.value);
      if(t){VD().ventes.push({id:id(),date:jour,quoi:t.nom,type:t.famille,marge:0,tarif:t.id,prime:nb(t.prime)});change();return}
      if(!nb(marge.value)){err.textContent='Écris la marge de cette vente.';return}
      VD().ventes.push({id:id(),date:jour,quoi:quoi.value.trim()||type.value,type:type.value,marge:nb(marge.value),tarif:null,prime:null});change()}},
      [h('h2',{text:'Noter une vente'}),h('label',{},['Article',art]),info,hors,h('button',{class:'btn',type:'submit',text:'Noter'}),err])
  ];
  if(!dispo.length)blocs.push(h('p',{class:'note2',text:'Aucun article « en place » dans les tarifs. Tout passe en hors tarif pour l\'instant.'}));
  var auj=VD().ventes.filter(function(v){return v.date===jour}), sec=h('section',{class:'card'},[h('h2',{text:'Ventes du jour'})]);
  if(!auj.length)sec.appendChild(h('p',{class:'vide',text:(jour===AUJ?'Aucune vente notée aujourd\'hui.':'Aucune vente notée ce jour-là.')}));
  auj.forEach(function(v){sec.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[v.quoi,h('small',{text:v.tarif?'Tarif · prime':v.type+' · marge'})]),h('span',{class:'pr',text:eur(v.tarif?nb(v.prime):nb(v.marge))}),h('button',{class:'x',type:'button',text:'×','aria-label':'Supprimer la vente : '+v.quoi,onclick:function(){VD().ventes=VD().ventes.filter(function(x){return x!==v});change()}})])]))});
  VD().rachats.filter(function(r){return r.statut==='vendu'&&r.dateVente===jour}).forEach(function(r){sec.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[r.modele,h('small',{text:'Téléphone racheté puis revendu'})]),h('span',{class:'pr',text:eur(margeRachat(r))})])]))});
  blocs.push(sec);
  var rs=resteTarifEntre(l,decale(l,6)), rm=resteTarifEntre(d1,jour);
  function pourToi(m,r){return eur(m-com(m)+r.v)}
  blocs.push(h('section',{class:'card'},[h('h2',{text:chef?'Ce qu\'il rapporte':'Ce que tu gagnes'}),h('div',{class:'stats'},[
    stat(chef?'Ses gains':'Tes gains',eur(gs),'semaine'),stat('dont primes',eur(primesEntre(l,decale(l,6))),'semaine'),chef?stat('Pour toi',pourToi(ms,rs),'semaine'):null,
    stat(chef?'Ses gains':'Tes gains',eur(gm),'mois'),stat('dont primes',eur(primesEntre(d1,jour)),'mois'),chef?stat('Pour toi',pourToi(mm,rm),'mois'):null]),
    chef&&(rs.trou||rm.trou)?h('p',{class:'note2',text:'« Pour toi » ne compte pas '+pl(rm.trou,'vente dont le prix d\'achat est à remplir','ventes dont le prix d\'achat est à remplir')+' dans les tarifs.'}):null]));
  blocs.push(courbe(chef?'Ses gains par jour, 30 jours':'Tes gains par jour, 30 jours',serie(30,gainVendeurJour),eur));
  var taux=h('input',{class:'in',type:'text',inputmode:'decimal',value:String(VD().taux),'aria-label':'Taux de commission en %',onchange:function(e){VD().taux=nb(e.target.value);change()}});
  if(chef)blocs.push(h('section',{class:'card'},[h('h2',{text:'Sa règle'}),h('div',{class:'pg'},[h('span',{text:'Commission hors tarif, sur la marge (%)'}),taux]),h('p',{class:'note',text:'Un article du tarif paie la prime inscrite dans la page Tarifs, gardée au jour de la vente. Le reste paie la commission sur la marge. La marge d\'un téléphone racheté puis revendu vient toute seule de l\'onglet Rachats.'})]));
  return blocs;
};

/* ---------- paramètres de chaque société, stock, inventaire ---------- */
TABLES.societes_reglages='la fiche d\'une boutique';TABLES.presences='une présence';TABLES.articles='un article';TABLES.inventaires='un inventaire';TABLES.inventaires_lignes='une ligne d\'inventaire';
var SOCS={gcs:'GCS',marche:'Marché de Saint-Martin',martin:'Martin Market'};
var JOURS_L=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
var ACCROCHE_GCS='« Bonjour, Zakarya de GCS à Montpellier. Je répare les téléphones des entreprises : je passe les récupérer, je les rends sous 24 heures, avec un téléphone de prêt. Vous avez combien de téléphones dans l\'équipe ? »';
var OFFRE_GCS='Demande la personne qui gère les téléphones de l\'équipe.\nPrix du site, collecte et retour offerts dès 2 téléphones.\nUne seule facture en fin de mois, téléphone de prêt inclus.\nS\'il hésite : moins 10 % à partir de 5 réparations dans le mois.\nPropose un diagnostic gratuit de tous leurs téléphones, sur place.';
var REGLES_GCS='Retour garantie : refait sans prime.\nNon réparé : pas de prime.\nBarème : proposition de départ, pas encore validée avec le réparateur.';
function SOC(e){if(!etat.societe)etat.societe={};return etat.societe[e]||(etat.societe[e]={adresse:'',horaires:{},objJour:null,objMois:null,accroche:'',offre:'',regles:''})}
function accrocheGcs(){return SOC('gcs').accroche||ACCROCHE_GCS}
function offreGcs(){return (SOC('gcs').offre||OFFRE_GCS).split('\n').map(function(x){return x.trim()}).filter(Boolean)}
function reglesGcs(){return (SOC('gcs').regles||REGLES_GCS).split('\n').map(function(x){return x.trim()}).filter(Boolean)}
function blocRegles(){return h('div',{class:'regles'},reglesGcs().map(function(x){var i=x.indexOf(':');return i>0?h('p',{},[h('b',{text:x.slice(0,i+1)+' '}),x.slice(i+1).trim()]):h('p',{text:x})}))}
function vide(v){return v==null||v===''}
function ecritParam(e){return tout(e+'-parametres')&&niv(e+'-parametres')>=2}

/* les articles d'un magasin : produits pour le Marché, articles pour GCS et Martin Market */
function ARTS(e){if(e==='marche')return M().produits;if(!etat.articles)etat.articles=[];return etat.articles.filter(function(a){return a.esp===e})}
function FOURS(e){if(e==='marche')return M().fours;if(!etat.fours2)etat.fours2=[];return etat.fours2.filter(function(f){return f.esp===e})}
function enAlerte(e){return ARTS(e).filter(function(a){return !vide(a.seuil)&&!vide(a.stock)&&nb(a.stock)<=nb(a.seuil)})}
function sansSeuil(e){return ARTS(e).filter(function(a){return vide(a.seuil)})}
function PRES(e){if(!etat.presences)etat.presences=[];return etat.presences.filter(function(x){return x.esp===e})}
function equipeDe(e){
  return ctx.equipeTous().filter(function(p){if(!p.actif||p.role_id==='patron')return false;var d=ctx.droitsDe(p.id);return Object.keys(d).some(function(k){return k.split('-')[0]===e&&d[k].niveau>0})});
}
function equipeRemplie(e){return e==='marche'?planningRempli():PRES(e).length>0}
function inventaireFait(e){return (etat.inventaires||[]).some(function(i){return i.esp===e&&i.statut==='validé'})}

/* ce qui manque, et qui en a besoin */
function manques(e){
  var s=SOC(e), a=ARTS(e), m=[];
  function k(ok,quoi,pour,ong){m.push({ok:!!ok,quoi:quoi,pour:pour,ong:ong})}
  k(s.adresse,'L\'adresse de la boutique','Générateurs, documents','boutique');
  k(JOURS_L.every(function(_,i){return !vide((s.horaires||{})[i])}),'Les horaires des 7 jours','Agent Matin, résumé du soir','boutique');
  k(!vide(s.objJour)||!vide(s.objMois),'Un objectif de chiffre','Résumé du soir, prévisionnel','boutique');
  k(equipeRemplie(e),e==='marche'?'Le planning de l\'équipe':'Qui est là quel jour','Agent Matin','equipe');
  k(FOURS(e).length,'Au moins un fournisseur','Agent Stock','fours');
  k(a.length,'Les articles vendus','Agent Stock, Agent Vente, étiquettes','articles');
  if(a.length){
    if(e==='marche'||a.some(function(x){return !x._lu}))k(a.every(function(x){return nb(x.pa)>0}),'Le prix d\'achat de chaque article ('+a.filter(function(x){return !(nb(x.pa)>0)}).length+' à remplir)','Marges, liste de commande','articles');
    k(a.every(function(x){return nb(x.pv)>0}),'Le prix de vente de chaque article ('+a.filter(function(x){return !(nb(x.pv)>0)}).length+' à remplir)','Étiquettes, Agent Vente','articles');
    k(!sansSeuil(e).length,'Le seuil d\'alerte de chaque article ('+sansSeuil(e).length+' à remplir)','Agent Stock','articles');
    k(a.every(function(x){return x.code}),'Le code-barres de chaque article ('+a.filter(function(x){return !x.code}).length+' à remplir)','Inventaire au scan, étiquettes','articles');
    k(inventaireFait(e),'Un premier inventaire validé','Stock juste, Agent Stock','inventaire');
  }
  if(e==='gcs'){
    k(s.accroche&&s.offre,'Ton accroche et ton offre pour les appels (validées par toi)','Agent Appels','regles');
    k(s.regles,'Les règles de l\'atelier (validées par toi)','Jarvis','regles');
    k(T().every(function(t){return t.statut==='en place'||t.statut==='arrêté'}),'Les tarifs encore « à confirmer » ou en « proposition »','Agent Vente','tarifs');
  }
  return m;
}
function pctParam(e){var m=manques(e);return m.length?Math.round(100*m.filter(function(x){return x.ok}).length/m.length):0}
function tuileParam(e){var p=pctParam(e);return tuile({vers:e+'-parametres',nom:'Paramètres',chiffre:p+' %',barre:p,texte:p<100?'des bases sont remplies':'Toutes les bases sont remplies'})}
function tuileInv(e){var o=(etat.inventaires||[]).filter(function(i){return i.esp===e&&i.statut==='ouvert'}).length;return tuile({vers:e+'-inventaire',nom:'Inventaire',chiffre:String(o),texte:o>1?'comptages en cours':(o?'comptage en cours':'Aucun comptage en cours')})}
function tuileStock(e){var n=enAlerte(e).length, a=ARTS(e).length;return tuile({vers:e+'-stock',nom:e==='gcs'?'Stock':'Stock et commandes',chiffre:a?String(n):'–',texte:a?(n>1?'articles sous le seuil':'article sous le seuil'):'Aucun article saisi',tag:a?null:'À remplir'})}

var ongParam={};
function texteLong(val,pose,ph,lab){var t=h('textarea',{class:'in',rows:'4',placeholder:ph,'aria-label':lab});t.value=val||'';t.addEventListener('change',function(){pose(t.value.trim());sauver()});return t}
function champTexte(val,pose,ph,lab,mode){var i=h('input',{class:'in',type:'text',value:vide(val)?'':String(val),placeholder:ph||'à remplir','aria-label':lab});if(mode)i.setAttribute('inputmode',mode);i.addEventListener('change',function(){pose(i.value.trim());sauver()});return i}
function champNb(o,k,lab,apres){var i=h('input',{class:'in',type:'text',inputmode:'decimal',value:vide(o[k])?'':String(o[k]).replace('.',','),placeholder:'à remplir','aria-label':lab});i.addEventListener('change',function(){o[k]=i.value.trim()===''?null:nb(i.value);sauver();if(apres)apres()});return i}

function pParametres(e){
  e=e||vue.split('-')[0];
  var ecrit=ecritParam(e), s=SOC(e), m=manques(e), pct=pctParam(e), reste=m.filter(function(x){return !x.ok});
  var ongs=[['boutique','La boutique'],['equipe','L\'équipe'],['fours','Fournisseurs'],['articles','Articles et stock']];
  if(e==='gcs')ongs.push(['regles','Appels et atelier']);
  var o=ongParam[e]||'boutique';
  function va(x){if(x==='tarifs'){aller('gcs-tarifs');return}if(x==='inventaire'){aller(e+'-inventaire');return}ongParam[e]=x;rendre()}
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Paramètres remplis · '+SOCS[e]}),h('p',{class:'mt',text:pct+' %'}),h('div',{class:'jauge-p'},[h('i',{style:'width:'+pct+'%'})]),
    h('p',{class:'det',text:reste.length?pl(reste.length,'base à remplir','bases à remplir')+' pour que le sas et les agents travaillent bien.':'Toutes les bases sont là.'})])];
  if(reste.length)blocs.push(h('details',{class:'card'},[h('summary',{text:'Ce qui manque ('+reste.length+')'})].concat(reste.map(function(x){
    return h('button',{type:'button',class:'manque',onclick:function(){va(x.ong)}},[h('b',{text:x.quoi}),h('small',{text:'Sert à : '+x.pour})])}))));
  blocs.push(puces(ongs.map(function(x){return x[1]}),ongs.filter(function(x){return x[0]===o})[0][1],function(r){ongParam[e]=ongs.filter(function(x){return x[1]===r})[0][0]}));
  if(!ecrit)blocs.push(h('p',{class:'note2',text:'Tu peux lire ces paramètres. Seuls le patron et le gérant les modifient.'}));

  if(o==='boutique'){
    var hor=h('div',{class:'hor'},JOURS_L.map(function(j,i){
      var c=champTexte((s.horaires||{})[i],function(v){if(!s.horaires)s.horaires={};if(v)s.horaires[i]=v;else delete s.horaires[i]},'à remplir','Horaires du '+j.toLowerCase());c.disabled=!ecrit;
      return h('label',{},[j,c])}));
    var adr=champTexte(s.adresse,function(v){s.adresse=v},'à remplir','Adresse');adr.disabled=!ecrit;
    var oj=champNb(s,'objJour','Objectif par jour'), om=champNb(s,'objMois','Objectif par mois');oj.disabled=om.disabled=!ecrit;
    blocs.push(h('section',{class:'card form'},[h('h2',{text:'La boutique'}),h('label',{},['Adresse',adr]),h('h3',{class:'st',text:'Horaires d\'ouverture'}),hor,h('p',{class:'note2',text:'Écris par exemple « 9h-19h », « 9h-12h30 et 14h-19h » ou « fermé ».'})]));
    blocs.push(h('section',{class:'card form'},[h('h2',{text:'Objectifs de chiffre'}),h('div',{class:'g2'},[h('label',{},['Par jour, en €',oj]),h('label',{},['Par mois, en €',om])]),h('p',{class:'note2',text:'Laisse vide si tu n\'as pas encore décidé. Le sas n\'invente pas d\'objectif.'})]));
  }

  if(o==='equipe'){
    if(e==='marche'){
      blocs.push(h('section',{class:'card'},[h('h2',{text:'L\'équipe du Marché'}),h('p',{class:'grand',text:etat.planning.equipe.length?pl(etat.planning.equipe.length,'personne au planning','personnes au planning')+', '+etat.planning.equipe.filter(function(p){return p.profil}).length+' reliées à un compte.':'Personne au planning pour l\'instant.'}),h('button',{class:'btn',type:'button',text:'Ouvrir le planning',onclick:function(){aller('marche-planning')}})]));
    }else{
      var gens=equipeDe(e);
      var sec=h('section',{class:'card'},[h('h2',{text:'Qui est là quel jour'})]);
      if(!ctx.patron)sec.appendChild(h('p',{class:'note2',text:'Seul le patron voit tous les comptes de l\'équipe.'}));
      else if(!gens.length)sec.appendChild(h('p',{class:'vide',text:'Aucun compte n\'a accès à '+SOCS[e]+' pour l\'instant. Crée les comptes dans « Équipe et droits ».'}));
      gens.forEach(function(p){
        var g=h('div',{class:'sem7'},JOURS.map(function(j,i){
          var sel=h('select',{class:'in','aria-label':p.nom+' · '+j},CRENEAUX.map(function(c){return h('option',{value:c[0],text:c[1]})}));
          var l=PRES(e).filter(function(x){return x.qui===p.id&&x.jour===i})[0];sel.value=l?l.code:'';sel.disabled=!ecrit;
          sel.addEventListener('change',function(){etat.presences=etat.presences.filter(function(x){return !(x.esp===e&&x.qui===p.id&&x.jour===i)});if(sel.value)etat.presences.push({esp:e,qui:p.id,jour:i,code:sel.value});sauver()});
          return h('label',{},[j,sel]);
        }));
        sec.appendChild(h('div',{class:'pers'},[h('p',{class:'pn2',text:p.nom}),g]));
      });
      blocs.push(sec);
    }
  }

  if(o==='fours'){
    if(e==='marche'){
      var secm=h('section',{class:'card'},[h('h2',{text:'Livraison et minimum de commande'})]);
      if(!M().fours.length)secm.appendChild(h('p',{class:'vide',text:'Aucun fournisseur.'}));
      M().fours.forEach(function(f){var a=champTexte(f.livraison,function(v){f.livraison=v},'Jour de livraison','Jour de livraison · '+f.nom), b=champNb(f,'mini','Minimum de commande · '+f.nom);a.disabled=b.disabled=!ecrit;
        secm.appendChild(h('div',{class:'pers'},[h('p',{class:'pn2',text:f.nom}),h('div',{class:'g2'},[h('label',{},['Jour de livraison',a]),h('label',{},['Minimum, en €',b])])]))});
      secm.appendChild(h('button',{class:'btn',type:'button',text:'Ouvrir la page Fournisseurs',onclick:function(){aller('marche-fours')}}));
      blocs.push(secm);
    }else{
      var secf=h('section',{class:'card'},[h('h2',{text:'Fournisseurs de '+SOCS[e]})]);
      if(!FOURS(e).length)secf.appendChild(h('p',{class:'vide',text:'Aucun fournisseur saisi.'}));
      FOURS(e).forEach(function(f){
        function c(k,lab,ph){var x=champTexte(f[k],function(v){f[k]=v},ph,lab+' · '+f.nom);x.disabled=!ecrit;return h('label',{},[lab,x])}
        var mi=champNb(f,'mini','Minimum de commande · '+f.nom);mi.disabled=!ecrit;
        secf.appendChild(h('div',{class:'pers'},[h('div',{class:'bh'},[h('p',{class:'pn2',text:f.nom}),ecrit?h('button',{class:'x',type:'button',text:'×','aria-label':'Retirer '+f.nom,onclick:function(){if(ARTS(e).some(function(a){return a.four===f.nom})){statut('Ce fournisseur a encore des articles. Change-les d\'abord.');return}etat.fours2=etat.fours2.filter(function(x){return x!==f});change()}}):null]),
          c('rayon','Ce qu\'il vend','Pièces, accessoires…'),c('contact','Contact','Nom, téléphone'),h('div',{class:'g2'},[c('livraison','Jour de livraison','à remplir'),h('label',{},['Minimum, en €',mi])]),c('note','Note','')]));
      });
      blocs.push(secf);
      if(ecrit){var nf=h('input',{class:'in',type:'text',placeholder:'Nom du fournisseur'}), ef=h('p',{class:'hint'});
        blocs.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();var n=nf.value.trim();if(!n){ef.textContent='Écris le nom du fournisseur.';return}if(FOURS(e).some(function(f){return f.nom.toLowerCase()===n.toLowerCase()})){ef.textContent='Ce fournisseur existe déjà.';return}
          etat.fours2.push({id:id(),esp:e,nom:n,rayon:'',contact:'',note:'',livraison:'',mini:null});change()}},[h('h2',{text:'Ajouter un fournisseur'}),h('label',{},['Nom',nf]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),ef]))}
    }
  }

  if(o==='articles')blocs=blocs.concat(blocArticles(e,ecrit,true));

  if(o==='regles'&&e==='gcs'){
    var ta=texteLong(s.accroche||ACCROCHE_GCS,function(v){s.accroche=v},'','Accroche des appels'), to=texteLong(s.offre||OFFRE_GCS,function(v){s.offre=v},'','Offre des appels'), tr=texteLong(s.regles||REGLES_GCS,function(v){s.regles=v},'','Règles de l\'atelier');
    ta.disabled=to.disabled=tr.disabled=!ecrit;
    function valide(k,def){return ecrit&&!s[k]?h('button',{class:'btn fin',type:'button',text:'Je valide ce texte',onclick:function(){s[k]=def;change()}}):h('p',{class:'note2',text:s[k]?'Validé. Tu peux le changer quand tu veux.':''})}
    blocs.push(h('section',{class:'card form'},[h('h2',{text:'Ton accroche au téléphone'}),ta,valide('accroche',ACCROCHE_GCS)]));
    blocs.push(h('section',{class:'card form'},[h('h2',{text:'Ton offre aux entreprises'}),to,h('p',{class:'note2',text:'Une ligne par point.'}),valide('offre',OFFRE_GCS)]));
    blocs.push(h('section',{class:'card form'},[h('h2',{text:'Les règles de l\'atelier'}),tr,h('p',{class:'note2',text:'Une ligne par règle.'}),valide('regles',REGLES_GCS)]));
    blocs.push(h('section',{class:'card'},[h('h2',{text:'Les tarifs et les primes'}),h('button',{class:'btn',type:'button',text:'Ouvrir les tarifs',onclick:function(){aller('gcs-tarifs')}})]));
  }
  blocs.push(barresH('Ce qui est rempli, par sujet',[['Boutique','boutique'],['Équipe','equipe'],['Fournisseurs','fours'],['Articles et stock','articles']].concat(e==='gcs'?[['Appels, atelier, tarifs','regles']]:[]).map(function(x){
    var l=m.filter(function(y){return y.ong===x[1]||(x[1]==='articles'&&y.ong==='inventaire')||(x[1]==='regles'&&y.ong==='tarifs')});return [x[0],l.length?Math.round(100*l.filter(function(y){return y.ok}).length/l.length):0]}),function(v){return v+' %'},'Rien à mesurer.'));
  return blocs;
}

/* liste des articles : paramètres (tout) ou page stock (quantités) */
var cherArt={};
function blocArticles(e,ecrit,complet){
  var blocs=[], liste=ARTS(e), marche=e==='marche', voitPa=marche||liste.some(function(a){return !a._lu})||ecrit;
  var cherche=h('input',{class:'in',type:'search',placeholder:'Chercher un article','aria-label':'Chercher un article'});cherche.value=cherArt[e]||'';
  var sec=h('section',{class:'card'},[h('h2',{text:complet?'Articles de '+SOCS[e]:'Les quantités'}),cherche]), lignes=[];
  if(!liste.length)sec.appendChild(h('p',{class:'vide',text:'Aucun article saisi.'}));
  liste.forEach(function(a){
    var al=!vide(a.seuil)&&!vide(a.stock)&&nb(a.stock)<=nb(a.seuil);
    var etatS=h('span',{class:'pr'+(al?'':' zero0'),text:vide(a.stock)?'pas compté':(nb(a.stock)+' '+(a.u||''))});
    function maj(){var x=!vide(a.seuil)&&!vide(a.stock)&&nb(a.stock)<=nb(a.seuil);etatS.className='pr'+(x?'':' zero0');etatS.textContent=vide(a.stock)?'pas compté':(nb(a.stock)+' '+(a.u||''))}
    function n(k,lab){var c=champNb(a,k,lab+' · '+a.nom,maj);c.disabled=!ecrit||a._lu;return h('label',{},[lab,c])}
    function t(k,lab,ph){var c=champTexte(a[k],function(v){a[k]=v},ph,lab+' · '+a.nom,k==='code'?'numeric':null);c.disabled=!ecrit||a._lu;return h('label',{},[lab,c])}
    var kids=[h('div',{class:'bh'},[h('div',{class:'bn'},[a.nom,h('small',{text:[marche?a.rayon:a.famille,a.four,a.rangement].filter(Boolean).join(' · ')||'–'})]),etatS,
      complet&&ecrit&&!marche?h('button',{class:'x',type:'button',text:'×','aria-label':'Retirer '+a.nom,onclick:function(){etat.articles=etat.articles.filter(function(x){return x!==a});change()}}):null])];
    if(complet){
      if(!marche){var fs=selectDe(FOURS(e).map(function(f){return f.nom}).concat(['']),a.four||'','Fournisseur de '+a.nom);fs.lastChild.textContent='Pas de fournisseur';fs.value=a.four||'';fs.disabled=!ecrit;fs.addEventListener('change',function(){a.four=fs.value;sauver()});
        kids.push(h('div',{class:'g2'},[t('famille','Famille','Coque, chargeur…'),h('label',{},['Fournisseur',fs])]));
        kids.push(h('div',{class:'g2'},[voitPa&&!a._lu?n('pa','Achat, en €'):null,n('pv','Vente, en €')]));}
      kids.push(h('div',{class:'g2'},[n('stock','En stock'),n('seuil','Seuil d\'alerte')]));
      kids.push(h('div',{class:'g2'},[t('code','Code-barres','à remplir'),t('rangement','Rangement','Tiroir, rayon…')]));
    }else kids.push(h('div',{class:'g2'},[n('stock','En stock'),n('seuil','Seuil d\'alerte')]));
    var art=h('article',{class:'ligne-a'},kids);
    lignes.push([(a.nom+' '+(a.code||'')+' '+(a.famille||a.rayon||'')).toLowerCase(),art]);sec.appendChild(art);
  });
  function filtre(){var q=cherche.value.trim().toLowerCase();cherArt[e]=cherche.value;lignes.forEach(function(x){x[1].hidden=!!q&&x[0].indexOf(q)<0})}
  cherche.addEventListener('input',filtre);filtre();
  blocs.push(sec);
  if(complet&&ecrit&&!marche){
    var nom=h('input',{class:'in',type:'text',placeholder:'Nom de l\'article'}), fam=h('input',{class:'in',type:'text',placeholder:'Famille'}), err=h('p',{class:'hint'});
    blocs.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();var x=nom.value.trim();if(!x){err.textContent='Écris le nom de l\'article.';return}
      etat.articles.push({id:id(),esp:e,nom:x,famille:fam.value.trim(),four:'',pa:null,pv:null,code:'',stock:null,seuil:null,rangement:'',u:'pièce',tarif:null,ordre:ARTS(e).length+1});cherArt[e]='';change()}},
      [h('h2',{text:'Ajouter un article'}),h('label',{},['Nom',nom]),h('label',{},['Famille',fam]),h('button',{class:'btn',type:'submit',text:'Ajouter'}),err]));
    if(e==='gcs'){var pas=T().filter(function(t){return t.famille!=='Prime'&&t.famille!=='Pack'&&!ARTS('gcs').some(function(a){return a.tarif===t.id})});
      if(pas.length)blocs.push(h('section',{class:'card'},[h('h2',{text:'Reprendre les articles des tarifs'}),h('p',{class:'note2',text:pl(pas.length,'article des tarifs n\'est pas encore dans le stock','articles des tarifs ne sont pas encore dans le stock')+'. Les prix sont repris tels quels. Le stock et le seuil restent à remplir.'}),
        h('button',{class:'btn',type:'button',text:'Les ajouter au stock',onclick:function(){pas.forEach(function(t,i){etat.articles.push({id:id(),esp:'gcs',nom:t.nom,famille:t.famille,four:'',pa:vide(t.pa)?null:t.pa,pv:vide(t.pv)?null:t.pv,code:'',stock:null,seuil:null,rangement:'',u:'pièce',tarif:t.id,ordre:ARTS('gcs').length+i+1})});change()}})]))}
  }
  if(complet&&marche)blocs.push(h('p',{class:'note2',text:'Les noms, les prix et les fournisseurs se changent dans la page Produits.'}));
  if(complet)blocs.push(h('section',{class:'card'},[h('h2',{text:'Compter le stock'}),h('p',{class:'note2',text:'Un inventaire met les quantités à jour d\'un coup, avec le scan des codes-barres.'}),h('button',{class:'btn',type:'button',text:'Ouvrir l\'inventaire',onclick:function(){aller(e+'-inventaire')}})]));
  return blocs;
}

/* page stock (GCS, Martin Market) */
function pStockSoc(e){
  e=e||vue.split('-')[0];
  var a=ARTS(e), al=enAlerte(e), ss=sansSeuil(e), ecrit=tout(e+'-stock')&&niv(e+'-stock')>=2&&a.some(function(x){return !x._lu})||ecritParam(e);
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Articles sous le seuil'}),h('p',{class:'mt',text:a.length?String(al.length):'–'}),
    h('div',{class:'chips'},[h('span',{class:'chip',text:pl(a.length,'article suivi','articles suivis')}),ss.length?h('span',{class:'chip',text:pl(ss.length,'seuil à remplir','seuils à remplir')}):null,a.filter(function(x){return vide(x.stock)}).length?h('span',{class:'chip',text:a.filter(function(x){return vide(x.stock)}).length+' pas encore comptés'}):null])])];
  if(!a.length){blocs.push(h('section',{class:'card'},[h('h2',{text:'Pas encore de stock dans le sas'}),h('p',{class:'grand',text:'Aucun article n\'est saisi pour '+SOCS[e]+'. Ajoute-les dans les Paramètres.'}),permis(e+'-parametres')?h('button',{class:'btn',type:'button',text:'Ouvrir les Paramètres',onclick:function(){ongParam[e]='articles';aller(e+'-parametres')}}):null]));return blocs}
  if(al.length)blocs.push(h('section',{class:'card'},[h('h2',{text:'À recommander'})].concat(al.map(function(x){return h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[x.nom,h('small',{text:(x.four||'Fournisseur à remplir')+' · seuil '+nb(x.seuil)})]),h('span',{class:'pr',text:nb(x.stock)+' '+(x.u||'')})])])}))));
  blocs=blocs.concat(blocArticles(e,ecrit,false));
  blocs.push(barresH('Stock par article',a.filter(function(x){return !vide(x.stock)}).slice(0,30).map(function(x){return [x.nom,nb(x.stock)]}),function(v){return String(v)},'Aucune quantité saisie.'));
  if(ss.length)blocs.push(h('p',{class:'note2',text:'Un article sans seuil ne déclenche jamais d\'alerte. Le seuil est fixé par le patron ou le gérant.'}));
  return blocs;
}

/* ---------- inventaire ---------- */
var invOuvert=null, invFiltre='reste', arretScan=null;
function INV(e){if(!etat.inventaires)etat.inventaires=[];return etat.inventaires.filter(function(i){return i.esp===e})}
function ecartsInv(i){return i.lignes.filter(function(l){return !vide(l.compte)&&nb(l.compte)!==nb(l.attendu)})}
function stopScan(){if(arretScan){try{arretScan()}catch(x){}arretScan=null}}
function pInventaire(e){
  e=e||vue.split("-")[0];
  var chef=ecritParam(e), compte=niv(e+'-inventaire')>=2, tous=INV(e), i=tous.filter(function(x){return x.id===invOuvert})[0];
  if(!i){
    var enCours=tous.filter(function(x){return x.statut==='ouvert'});
    var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Inventaires · '+SOCS[e]}),h('p',{class:'mt',text:String(enCours.length)}),h('p',{class:'det',text:enCours.length?'en cours. Ouvre-le pour compter.':'Aucun comptage en cours.'})])];
    if(chef){
      var nom=h('input',{class:'in',type:'text',value:'Inventaire du '+jm(AUJ),'aria-label':'Nom de l\'inventaire'}), err=h('p',{class:'hint'});
      blocs.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();var a=ARTS(e).filter(function(x){return !x._lu||e==='marche'});
        if(!a.length){err.textContent='Aucun article à compter. Ajoute-les d\'abord dans les Paramètres.';return}
        var n={id:id(),esp:e,nom:nom.value.trim()||'Inventaire',date:AUJ,statut:'ouvert',validePar:null,valideLe:null,lignes:a.map(function(x){return {id:id(),source:e==='marche'?'produit':'article',ref:x.id,nom:x.nom,code:x.code||'',attendu:vide(x.stock)?null:nb(x.stock),compte:null}})};
        etat.inventaires.unshift(n);invOuvert=n.id;invFiltre='reste';change()}},
        [h('h2',{text:'Lancer un inventaire'}),h('label',{},['Nom',nom]),h('p',{class:'note2',text:pl(ARTS(e).length,'article à compter','articles à compter')+'. L\'équipe compte, tu valides à la fin.'}),h('button',{class:'btn',type:'submit',text:'Lancer'}),err]));
    }
    var sec=h('section',{class:'card'},[h('h2',{text:'Les inventaires'})]);
    if(!tous.length)sec.appendChild(h('p',{class:'vide',text:chef?'Aucun inventaire pour l\'instant.':'Aucun inventaire pour l\'instant. Le patron ou le gérant en lance un.'}));
    tous.forEach(function(x){var f=x.lignes.filter(function(l){return !vide(l.compte)}).length;
      sec.appendChild(h('button',{type:'button',class:'manque',onclick:function(){invOuvert=x.id;invFiltre=x.statut==='ouvert'?'reste':'ecarts';rendre()}},[h('b',{text:x.nom}),h('small',{text:(x.statut==='ouvert'?'En cours':'Validé')+' · '+f+' / '+x.lignes.length+' comptés · '+pl(ecartsInv(x).length,'écart','écarts')})]))});
    blocs.push(sec);
    blocs.push(barresH('Écarts par inventaire',tous.slice(0,10).map(function(x){return [x.nom,ecartsInv(x).length]}),function(v){return pl(v,'écart','écarts')},'Aucun inventaire.'));
    return blocs;
  }
  var ouvert=i.statut==='ouvert', faits=i.lignes.filter(function(l){return !vide(l.compte)}), ec=ecartsInv(i), pct=i.lignes.length?Math.round(100*faits.length/i.lignes.length):0;
  var b=[h('button',{class:'btn fin',type:'button',text:'← Tous les inventaires',onclick:function(){invOuvert=null;rendre()}}),
    h('section',{class:'hero'},[h('p',{class:'lab',text:i.nom+(ouvert?'':' · validé')}),h('p',{class:'mt'},[String(faits.length),h('small',{text:' / '+i.lignes.length})]),h('div',{class:'jauge-p'},[h('i',{style:'width:'+pct+'%'})]),h('p',{class:'det',text:pl(ec.length,'écart','écarts')+' avec le stock du sas'})])];
  if(ouvert&&compte){
    var code=h('input',{class:'in',type:'text',inputmode:'numeric',placeholder:'Code à taper','aria-label':'Code-barres à taper',enterkeyhint:'search'}), qte=h('input',{class:'in',type:'text',inputmode:'decimal',placeholder:'Quantité','aria-label':'Quantité comptée',enterkeyhint:'done'});
    var msg=h('p',{class:'hint'}), cible=null, nomCible=h('p',{class:'grand',text:'Scanne ou tape un code, ou touche un article dans la liste.'});
    var video=h('video',{class:'scan',playsinline:'',muted:''});video.hidden=true;
    var bScan=h('button',{class:'btn',type:'button',text:'Scanner avec l\'appareil photo'});
    function choisir(l,parCode){cible=l;nomCible.textContent=l.nom+(vide(l.attendu)?'':' · attendu '+nb(l.attendu));qte.value=vide(l.compte)?'':String(l.compte).replace('.',',');msg.textContent=parCode?'':'';qte.focus()}
    function trouve(c){c=String(c).trim();if(!c)return;code.value=c;var l=i.lignes.filter(function(x){return x.code===c})[0];
      if(l){choisir(l,true);msg.textContent='Trouvé.'}else{cible=null;nomCible.textContent='Code inconnu : '+c;msg.textContent='Touche l\'article dans la liste : le code lui sera attaché.'}}
    code.addEventListener('change',function(){trouve(code.value)});
    bScan.addEventListener('click',function(){
      if(arretScan){stopScan();video.hidden=true;bScan.textContent='Scanner avec l\'appareil photo';return}
      if(!ctx.api||!ctx.api.scanner){msg.textContent='Le scan n\'est pas disponible ici. Tape le code.';return}
      video.hidden=false;bScan.textContent='Arrêter le scan';msg.textContent='Vise le code-barres.';
      var dernier='';
      ctx.api.scanner(video,function(c){if(c===dernier)return;dernier=c;setTimeout(function(){dernier=''},2500);trouve(c)}).then(function(stop){arretScan=stop}).catch(function(){video.hidden=true;bScan.textContent='Scanner avec l\'appareil photo';msg.textContent='Appareil photo refusé ou absent. Tape le code à la main.'});
    });
    b.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();
      if(!cible){msg.textContent='Choisis d\'abord un article.';return}
      if(qte.value.trim()===''){msg.textContent='Écris la quantité comptée.';return}
      cible.compte=nb(qte.value);var c=code.value.trim();if(c&&!cible.code&&!i.lignes.some(function(x){return x.code===c}))cible.code=c;
      stopScan();change()}},
      [h('h2',{text:'Compter'}),bScan,video,h('label',{},['Code-barres',code]),nomCible,h('label',{},['Quantité comptée',qte]),h('button',{class:'btn',type:'submit',text:'Enregistrer'}),msg]));
    var choisirLigne=choisir;
  }
  var filtres=[['reste','À compter'],['faits','Comptés'],['ecarts','Écarts'],['tous','Tous']];
  b.push(puces(filtres.map(function(x){return x[1]}),filtres.filter(function(x){return x[0]===invFiltre})[0][1],function(r){invFiltre=filtres.filter(function(x){return x[1]===r})[0][0]}));
  var vus=i.lignes.filter(function(l){return invFiltre==='tous'||(invFiltre==='reste'&&vide(l.compte))||(invFiltre==='faits'&&!vide(l.compte))||(invFiltre==='ecarts'&&!vide(l.compte)&&nb(l.compte)!==nb(l.attendu))});
  var cherche=h('input',{class:'in',type:'search',placeholder:'Chercher un article','aria-label':'Chercher un article'});
  var secL=h('section',{class:'card'},[h('h2',{text:filtres.filter(function(x){return x[0]===invFiltre})[0][1]+' ('+vus.length+')'}),cherche]), els=[];
  if(!vus.length)secL.appendChild(h('p',{class:'vide',text:'Rien ici.'}));
  vus.forEach(function(l){var d=vide(l.compte)?null:nb(l.compte)-nb(l.attendu);
    var el=h('button',{type:'button',class:'manque',onclick:function(){if(choisirLigne)choisirLigne(l)}},[h('b',{text:l.nom}),h('small',{text:(vide(l.attendu)?'Stock du sas : pas compté':'Stock du sas : '+nb(l.attendu))+(vide(l.compte)?'':' · compté : '+nb(l.compte)+(d?' · écart '+(d>0?'+':'')+Math.round(d*100)/100:' · juste'))+(l.code?' · '+l.code:'')})]);
    els.push([l.nom.toLowerCase(),el]);secL.appendChild(el)});
  cherche.addEventListener('input',function(){var q=cherche.value.trim().toLowerCase();els.forEach(function(x){x[1].hidden=!!q&&x[0].indexOf(q)<0})});
  b.push(secL);
  if(ouvert&&chef){
    var reste=i.lignes.length-faits.length;
    b.push(h('section',{class:'card'},[h('h2',{text:'Valider l\'inventaire'}),h('p',{class:'note2',text:'Le stock du sas prend les quantités comptées ('+faits.length+'). '+(reste?pl(reste,'article pas compté garde','articles pas comptés gardent')+' son stock actuel. ':'')+'Les codes-barres relevés sont attachés aux articles.'}),
      h('button',{class:'btn',type:'button',text:'Valider et mettre le stock à jour',onclick:function(ev){
        if(ev.target.getAttribute('data-sur')!=='1'){ev.target.setAttribute('data-sur','1');ev.target.textContent='Confirmer : mettre '+pl(faits.length,'quantité','quantités')+' à jour';return}
        var src=e==='marche'?M().produits:etat.articles;
        faits.forEach(function(l){var a=src.filter(function(x){return x.id===l.ref})[0];if(!a)return;a.stock=nb(l.compte);if(l.code&&!a.code)a.code=l.code});
        i.statut='validé';i.validePar=MOI;i.valideLe=new Date().toISOString();invFiltre='ecarts';change()}})]));
  }
  b.push(barresH('Les plus gros écarts',ec.slice().sort(function(x,y){return Math.abs(nb(y.compte)-nb(y.attendu))-Math.abs(nb(x.compte)-nb(x.attendu))}).slice(0,10).map(function(l){return [l.nom,Math.abs(Math.round((nb(l.compte)-nb(l.attendu))*100)/100)]}),function(v){return String(v)},'Aucun écart pour l\'instant.'));
  return b;
}

/* le scan s'arrête dès qu'on change d'écran, et rien ne recharge la page pendant qu'on scanne */
var rendreP=rendre;rendre=function(){stopScan();return rendreP.apply(this,arguments)};
var enSaisieP=enSaisie;enSaisie=function(){return !!arretScan||enSaisieP()};

/* ---------- Agents : réglages, interrupteurs, dépense, journal (patron) ---------- */
var AGENTS=[['jarvis','Jarvis','Répond aux questions de l\'équipe avec les vraies données.'],['matin','Agent Matin','Prépare les tâches avant l\'ouverture.'],['appels','Agent Appels','Prépare la démarche vers les entreprises.'],['stock','Agent Stock','Signale ce qui passe sous le seuil.'],['vente','Agent Vente','Donne un conseil au vendeur.'],['patron','Agent Patron','Écrit le résumé du soir à 22 h.']];
var MAGS=[['tous','Tous'],['gcs','GCS'],['marche','Marché de Saint-Martin'],['martin','Martin Market']];
var PLAFOND_MAX=60;
var agD=null, agCharge=false, agErr='';
function magFiltre(){var v='tous';try{v=sessionStorage.getItem('sas-mag')||'tous'}catch(x){}return MAGS.some(function(m){return m[0]===v})?v:'tous'}
function poseMag(v){try{sessionStorage.setItem('sas-mag',v)}catch(x){}}
/* le filtre par magasin : 4 choix pour qui voit plusieurs magasins, rien pour qui n'en a qu'un */
function mesMags(){return ['gcs','marche','martin'].filter(function(e){return ctx.patron||permis(e)})}
function filtreMag(){var m=mesMags();if(m.length<2)return null;var l=MAGS.filter(function(x){return x[0]==='tous'||m.indexOf(x[0])>=0});
  return puces(l.map(function(x){return x[1]}),l.filter(function(x){return x[0]===magFiltre()})[0][1],function(r){poseMag(l.filter(function(x){return x[1]===r})[0][0])})}
function jourParis(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
function chargeAgents(){agCharge=true;ctx.api.agents().then(function(r){agD=r;agErr='';if(vue==='agents')rendre()},function(e){agErr=e&&e.message||'Lecture impossible.';agD=null;if(vue==='agents')rendre()})}
function plafondDuJour(g){var j=jourParis();return Math.min(PLAFOND_MAX,g.exception_jour===j&&g.plafond_exception!=null?nb(g.plafond_exception):nb(g.plafond_jour))}
function pAgents(){
  if(!agCharge)chargeAgents();
  if(agErr)return [h('section',{class:'card'},[h('h2',{text:'Les agents ne répondent pas'}),h('p',{class:'grand',text:agErr}),h('button',{class:'btn',type:'button',text:'Réessayer',onclick:function(){agCharge=false;agErr='';rendre()}})])];
  if(!agD||!agD.general)return [h('p',{class:'load',text:'Lecture des réglages…'})];
  var g=agD.general, J=jourParis(), mag=magFiltre(), plaf=plafondDuJour(g);
  var duJour=agD.journal.filter(function(l){return l.jour===J}), dep=duJour.reduce(function(s,l){return s+nb(l.cout)},0), pct=plaf?Math.min(100,Math.round(100*dep/plaf)):100;
  var allumes=agD.reglages.filter(function(r){return r.actif}).length;
  function maj(champs,apres){ctx.api.agentsGeneral(champs).then(function(){Object.keys(champs).forEach(function(k){g[k]=champs[k]});statut('Enregistré');if(apres)apres();rendre()},function(e){statut(e&&e.message||'Pas enregistré');rendre()})}
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Dépensé aujourd\'hui · tous magasins'}),h('p',{class:'mt'},[eur(dep),h('small',{text:' / '+eur(plaf)})]),h('div',{class:'jauge-p'},[h('i',{style:'width:'+pct+'%'})]),
    h('p',{class:'det',text:g.tout_coupe?'Tout est coupé. Aucun agent ne travaille.':(allumes?pl(allumes,'interrupteur allumé','interrupteurs allumés')+'.':'Tous les agents sont éteints.')+(dep>=plaf&&plaf?' Plafond atteint : les agents attendent demain.':'')})])];

  blocs.push(h('section',{class:'card'},[h('h2',{text:g.tout_coupe?'Tout est coupé':'Arrêt d\'urgence'}),h('p',{class:'note2',text:g.tout_coupe?'Aucun agent ne répond ni ne travaille, dans aucun magasin.':'Un seul bouton arrête tous les agents, dans tous les magasins, tout de suite.'}),
    h('button',{class:'btn'+(g.tout_coupe?'':' danger'),type:'button',text:g.tout_coupe?'Remettre en marche':'Tout couper',onclick:function(){maj({tout_coupe:!g.tout_coupe})}})]));

  /* interrupteurs */
  var sec=h('section',{class:'card'},[h('h2',{text:'Un interrupteur par agent et par magasin'})]);
  AGENTS.forEach(function(a){
    var lignes=agD.reglages.filter(function(r){return r.agent===a[0]&&(mag==='tous'||r.espace===mag)});
    if(!lignes.length)return;
    sec.appendChild(h('div',{class:'pers'},[h('p',{class:'pn2',text:a[1]}),h('p',{class:'note2',text:a[2]}),h('div',{class:'inters'},['gcs','marche','martin'].map(function(e){
      var r=lignes.filter(function(x){return x.espace===e})[0];if(!r)return null;
      var b=h('button',{type:'button',class:'inter','aria-pressed':String(!!r.actif),'aria-label':a[1]+' · '+SOCS[e]+' : '+(r.actif?'allumé':'éteint')},[h('span',{text:SOCS[e]}),h('b',{text:r.actif?'Allumé':'Éteint'})]);
      b.addEventListener('click',function(){var v=!r.actif;ctx.api.agentActif(a[0],e,v).then(function(){r.actif=v;statut('Enregistré');rendre()},function(x){statut(x&&x.message||'Pas enregistré')})});
      return b}))]));
  });
  var fm=filtreMag();
  blocs.push(h('p',{class:'lab2',text:'Magasin'}));if(fm)blocs.push(fm);
  blocs.push(sec);

  /* plafonds */
  function champ(val,lab,max,entier){var i=h('input',{class:'in',type:'text',inputmode:entier?'numeric':'decimal',value:val==null?'':String(val).replace('.',','),placeholder:'à remplir','aria-label':lab});i._max=max;return i}
  var cj=champ(g.plafond_jour,'Plafond normal par jour',PLAFOND_MAX), cq=champ(g.questions_par_jour,'Questions à Jarvis par personne et par jour',null,true), e1=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();var p=nb(cj.value), q=Math.round(nb(cq.value));
    if(cj.value.trim()===''||p<0){e1.textContent='Écris le plafond du jour, en euros.';return}
    if(p>PLAFOND_MAX){e1.textContent='Le maximum absolu est de '+PLAFOND_MAX+' € par jour.';return}
    if(cq.value.trim()===''||q<0){e1.textContent='Écris le nombre de questions par personne.';return}
    maj({plafond_jour:p,questions_par_jour:q})}},
    [h('h2',{text:'Le plafond de dépense'}),h('div',{class:'g2'},[h('label',{},['Par jour, en €',cj]),h('label',{},['Questions par personne',cq])]),h('p',{class:'note2',text:'Tous agents et tous magasins confondus. Quand le plafond est atteint, les agents s\'arrêtent jusqu\'au lendemain. 1 dollar est compté comme 1 euro.'}),h('button',{class:'btn',type:'submit',text:'Enregistrer'}),e1]));
  var exc=g.exception_jour===J&&g.plafond_exception!=null, ce=champ(exc?g.plafond_exception:null,'Plafond pour aujourd\'hui seulement',PLAFOND_MAX), e2=h('p',{class:'hint'});
  blocs.push(h('form',{class:'card form',onsubmit:function(ev){ev.preventDefault();var p=nb(ce.value);
    if(ce.value.trim()===''||p<0){e2.textContent='Écris le plafond pour aujourd\'hui, en euros.';return}
    if(p>PLAFOND_MAX){e2.textContent='Au-delà de '+PLAFOND_MAX+' €, tout se coupe quoi qu\'il arrive.';return}
    maj({plafond_exception:p,exception_jour:J})}},
    [h('h2',{text:'Monter le plafond pour aujourd\'hui'}),h('p',{class:'note2',text:exc?'Aujourd\'hui le plafond est monté à '+eur(nb(g.plafond_exception))+'. Demain il revient à '+eur(nb(g.plafond_jour))+'.':'Pour une seule journée, jusqu\'à '+PLAFOND_MAX+' € au maximum. Demain le plafond normal revient tout seul.'}),h('label',{},['Aujourd\'hui, en €',ce]),h('button',{class:'btn',type:'submit',text:'Monter pour aujourd\'hui'}),
     exc?h('button',{class:'btn sec',type:'button',text:'Revenir au plafond normal',onclick:function(){maj({plafond_exception:null,exception_jour:null})}}):null,e2]));

  /* dépense et journal, filtrés par magasin */
  var vus=agD.journal.filter(function(l){return mag==='tous'||l.espace===mag});
  var parAgent={};vus.filter(function(l){return l.jour===J}).forEach(function(l){parAgent[l.agent]=(parAgent[l.agent]||0)+nb(l.cout)});
  blocs.push(barresH('Dépense d\'aujourd\'hui par agent'+(mag==='tous'?'':' · '+SOCS[mag]),AGENTS.filter(function(a){return parAgent[a[0]]!=null}).map(function(a){return [a[1],Math.round(parAgent[a[0]]*10000)/10000]}),function(v){return eur(v)},'Aucune dépense aujourd\'hui.'));
  var parJour={};vus.forEach(function(l){parJour[l.jour]=(parJour[l.jour]||0)+nb(l.cout)});
  blocs.push(barresH('Dépense par jour, 30 derniers jours',Object.keys(parJour).sort().reverse().slice(0,30).map(function(k){return [jm(k),Math.round(parJour[k]*100)/100]}),function(v){return eur(v)},'Aucune dépense notée.'));
  var noms={};ctx.equipeTous().forEach(function(p){noms[p.id]=p.nom});
  var nomsA={};AGENTS.forEach(function(a){nomsA[a[0]]=a[1]});
  var sj=h('section',{class:'card'},[h('div',{class:'bh'},[h('h2',{text:'Journal des agents ('+vus.length+')'}),h('button',{class:'btn fin',type:'button',text:'Actualiser',onclick:function(){agCharge=false;rendre()}})])]);
  if(!vus.length)sj.appendChild(h('p',{class:'vide',text:'Aucune action d\'agent pour l\'instant.'}));
  vus.slice(0,100).forEach(function(l){var q=new Date(l.cree_le);
    sj.appendChild(h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[(nomsA[l.agent]||l.agent)+' · '+(l.espace?SOCS[l.espace]:'Tous magasins'),h('small',{text:[l.action,l.profil_id?(noms[l.profil_id]||'Compte supprimé'):null,l.statut!=='ok'?l.statut:null,eur(Math.round(nb(l.cout)*10000)/10000)].filter(Boolean).join(' · ')})]),
      h('span',{class:'pr zero0',text:q.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',timeZone:'Europe/Paris'})+' '+q.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})})])]))});
  blocs.push(sj);
  return blocs;
}

/* ---------- Jarvis : la page de questions ---------- */
var jvFil=[], jvAttend=false, jvEtat=null, jvCharge=false, jvReste=null, jvBrouillon='';
function pJarvis(){
  if(!jvCharge){jvCharge=true;ctx.api.agentsEtat().then(function(r){jvEtat=r;if(vue==='jarvis')rendre()},function(){jvEtat={reglages:[],general:null};if(vue==='jarvis')rendre()})}
  var mags=mesMags(), mag=magFiltre();if(mags.length===1)mag=mags[0];else if(mag!=='tous'&&mags.indexOf(mag)<0)mag='tous';
  var allumes=jvEtat?jvEtat.reglages.filter(function(r){return r.agent==='jarvis'&&r.actif&&mags.indexOf(r.espace)>=0}).map(function(r){return r.espace}):[];
  var coupe=jvEtat&&jvEtat.general&&jvEtat.general.tout_coupe, ici=mag==='tous'?allumes.length>0:allumes.indexOf(mag)>=0, marche=jvEtat&&!coupe&&ici;
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Jarvis'+(mag==='tous'?'':' · '+SOCS[mag])}),h('p',{class:'grand',text:'Pose ta question. Je réponds avec les vraies données du sas, lues à l\'instant.'}),
    h('p',{class:'det',text:!jvEtat?'…':coupe?'Les agents sont coupés par le patron.':!ici?'Jarvis est éteint pour '+(mag==='tous'?'tes magasins':SOCS[mag])+'.':(jvReste==null?'Je ne vois que ce que tu as le droit de voir.':pl(jvReste,'question restante aujourd\'hui','questions restantes aujourd\'hui')+'.')})])];
  var fm=filtreMag();if(fm)blocs.push(fm);
  var fil=h('section',{class:'card jv'},[h('h2',{text:'La discussion'})]);
  if(!jvFil.length)fil.appendChild(h('p',{class:'vide',text:'Exemples : « Qu\'est-ce qui est sous le seuil ? », « Combien de tâches restent à faire ? », « Quelle est la prime sur un hydrogel ? »'}));
  jvFil.forEach(function(m){
    if(m.role==='user'){fil.appendChild(h('p',{class:'jv-q',text:m.texte}));return}
    var kids=[h('p',{class:'jv-r'+(m.erreur?' err':''),text:m.texte})];
    if(m.sources&&m.sources.length)kids.push(h('p',{class:'jv-s',text:'Lu le '+jm(m.lu)+' dans : '+m.sources.map(function(s){return s.page+' ('+s.magasin+')'}).join(', ')+'.'}));
    else if(!m.erreur)kids.push(h('p',{class:'jv-s',text:'Aucune page lue pour cette réponse.'}));
    (m.taches||[]).forEach(function(t){
      var peut=tout(pageTache(t.espace,'jour'));
      kids.push(h('div',{class:'jv-a'},[h('p',{text:'Tâche préparée pour '+SOCS[t.espace]+' : « '+t.texte+' »'}),
        t.faite?h('p',{class:'note2',text:'Tâche créée.'}):peut?h('button',{class:'btn',type:'button',text:'Créer cette tâche',onclick:function(){etat.taches.push({id:id(),t:t.texte,type:t.espace==='gcs'?'jour':'tache',esp:t.espace,imp:2,fait:false,date:AUJ,faitLe:''});t.faite=true;change()}}):h('p',{class:'note2',text:'Tu n\'as pas le droit de créer une tâche ici. Montre-la au gérant.'})]))});
    fil.appendChild(h('div',{class:'jv-b'},kids));
  });
  if(jvAttend)fil.appendChild(h('p',{class:'load',text:'Jarvis lit le sas…'}));
  blocs.push(fil);
  var q=h('textarea',{class:'in',rows:'3',placeholder:marche?'Ta question':'Jarvis est éteint','aria-label':'Ta question à Jarvis',maxlength:'1000'});q.value=jvBrouillon;q.disabled=!marche||jvAttend;
  q.addEventListener('input',function(){jvBrouillon=q.value});
  var err=h('p',{class:'hint'});
  function envoyer(ev){if(ev)ev.preventDefault();var t=q.value.trim();if(!t){err.textContent='Écris ta question.';return}if(jvAttend||!marche)return;
    var avant=jvFil.filter(function(m){return !m.erreur}).slice(-6).map(function(m){return {role:m.role,texte:m.texte}});
    jvFil.push({role:'user',texte:t});jvBrouillon='';jvAttend=true;rendre();
    ctx.api.jarvis(t,mag==='tous'?null:mag,avant).then(function(r){jvFil.push({role:'assistant',texte:String(r.texte||'').replace(/\*\*/g,'').replace(/^#+\s*/gm,''),sources:r.sources,taches:r.taches,lu:r.lu_le});jvReste=r.reste;jvAttend=false;if(vue==='jarvis')rendre()},
      function(e){jvFil.push({role:'assistant',texte:e&&e.message||'Jarvis n\'a pas pu répondre.',erreur:true});jvAttend=false;if(vue==='jarvis')rendre()})}
  blocs.push(h('form',{class:'card form',onsubmit:envoyer},[h('label',{},['Ta question',q]),h('button',{class:'btn',type:'submit',text:jvAttend?'Jarvis cherche…':'Demander à Jarvis'}),err,
    h('p',{class:'note2',text:'Jarvis lit, il ne change rien. Il n\'a ni les noms des clients ni les numéros de téléphone.'}),
    jvFil.length?h('button',{class:'btn sec',type:'button',text:'Effacer la discussion',onclick:function(){jvFil=[];rendre()}}):null]));
  return blocs;
}

/* ---------- Agent Vente (GCS) : un conseil à la fois, dans la page Vendeur ---------- */
var avEtat=null, avCharge=false, avDerniers=null, avAttend=false, avMsg='';
function avLire(){ctx.api.agentVenteDerniers().then(function(l){avDerniers=l;if(vue==='gcs-vendeur')rendre()},function(){avDerniers=[];if(vue==='gcs-vendeur')rendre()})}
function blocAgentVente(){
  if(!avCharge){avCharge=true;ctx.api.agentsEtat().then(function(r){avEtat=r;if(vue==='gcs-vendeur')rendre()},function(){avEtat={reglages:[],general:null};if(vue==='gcs-vendeur')rendre()});avLire()}
  if(!avEtat||!avDerniers)return null;
  var allume=avEtat.reglages.some(function(r){return r.agent==='vente'&&r.espace==='gcs'&&r.actif}), coupe=avEtat.general&&avEtat.general.tout_coupe, chef=tout('gcs-vendeur');
  if(chef){
    if(!allume&&!avDerniers.length)return null;
    return h('section',{class:'card'},[h('h2',{text:'Conseils de l\'Agent Vente'}),h('p',{class:'note2',text:allume&&!coupe?'L\'agent donne un conseil au vendeur quand il le demande. Il ne change ni prix ni prime.':'L\'agent est éteint.'})].concat(
      avDerniers.length?avDerniers.map(function(l){var p=ctx.equipeTous().filter(function(x){return x.id===l.profil_id})[0];return h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[(p?p.nom:'Vendeur')+' · '+jm(l.jour),h('small',{text:l.detail||''})])])])}):[h('p',{class:'vide',text:'Aucun conseil donné pour l\'instant.'})]));
  }
  if(!allume||coupe)return null;
  var dernier=avDerniers.filter(function(l){return l.profil_id===ctx.profil.id})[0];
  var kids=[h('h2',{text:'Le conseil de l\'agent'})];
  if(avAttend)kids.push(h('p',{class:'load',text:'L\'agent regarde tes ventes…'}));
  else if(avMsg)kids.push(h('p',{class:'grand',text:avMsg}));
  else if(dernier)kids.push(h('p',{class:'grand',text:dernier.detail}),h('p',{class:'note2',text:'Conseil du '+jm(dernier.jour)+'.'}));
  else kids.push(h('p',{class:'vide',text:'Demande un conseil : l\'agent regarde tes ventes des 4 dernières semaines.'}));
  kids.push(h('button',{class:'btn libre',type:'button',text:avAttend?'Un instant…':(dernier?'Un autre conseil':'Demander un conseil'),disabled:avAttend,onclick:function(){if(avAttend)return;avAttend=true;avMsg='';rendre();
    ctx.api.agentVente().then(function(r){avAttend=false;avMsg=r.vide?r.texte:'';if(r.vide){if(vue==='gcs-vendeur')rendre()}else avLire()},function(e){avAttend=false;avMsg=e&&e.message||'L\'agent n\'a pas pu répondre.';if(vue==='gcs-vendeur')rendre()})}}));
  kids.push(h('p',{class:'note2',text:'C\'est un conseil. C\'est toi qui décides. Les prix et les primes viennent de la page Tarifs.'}));
  return h('section',{class:'card libre'},kids);
}
var pVendeur0=pVendeur;
pVendeur=function(){var blocs=pVendeur0(), b=blocAgentVente();if(b)blocs.splice(1,0,b);return blocs};

/* ---------- téléphones de GCS : tous les téléphones de la table, par pile, reliés au stock ---------- */
TABLES.telephones='un téléphone';TABLES.telephones_achats='le prix d\'achat d\'un téléphone';
var PILES=[['vendre','À vendre'],['reparer','Clients à réparer'],['rendre','Clients à rendre'],['diagnostic','À diagnostiquer'],['pieces','Pour pièces'],['depot','Dépôt']];
var PILE_NOM={};PILES.forEach(function(p){PILE_NOM[p[0]]=p[1]});
var STATUTS_TEL=['là','vendu','rendu','démonté'];
var telPile='tous', telCherche='', telSortis=false;
function TELS(){if(!etat.telephones)etat.telephones=[];return etat.telephones}
function telLa(){return TELS().filter(function(t){return t.statut==='là'})}
/* le lien avec le stock : à vendre et encore là */
function telStock(){return telLa().filter(function(t){return t.pile==='vendre'})}
function telNom(t){return t.modele+(t.couleur?' '+t.couleur:'')}
function ecritTel(){return tout('gcs-telephones')&&niv('gcs-telephones')>=2}
function tuileTel(){var n=telLa().length, s=telStock();return tuile({vers:'gcs-telephones',nom:'Téléphones',chiffre:n?String(n):'–',texte:n?'sur la table, dont '+s.length+' à vendre':'Aucun téléphone saisi'})}

function blocTelStock(){
  var s=telStock();if(!s.length)return null;
  var total=s.reduce(function(a,t){return a+nb(t.pv)},0), sansPrix=s.filter(function(t){return vide(t.pv)}).length;
  return h('section',{class:'card'},[h('h2',{text:'Téléphones à vendre'}),
    h('p',{class:'note2',text:pl(s.length,'téléphone','téléphones')+' · '+eur(total)+' au prix de vente'+(sansPrix?' · '+pl(sansPrix,'prix à fixer','prix à fixer'):'')+'. Ils viennent de la page Téléphones.'})]
    .concat(s.map(function(t){return h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[(t.eti?t.eti+' · ':'')+telNom(t),h('small',{text:t.icloud==='bloqué'?'iCloud bloqué, pas encore vendable':(t.icloud==='à retirer'?'iCloud à retirer':'Prêt ou à préparer')})]),h('span',{class:'pr',text:vide(t.pv)?'prix à fixer':eur(nb(t.pv))})])])}))
    .concat([permis('gcs-telephones')?h('button',{class:'btn sec',type:'button',text:'Ouvrir la page Téléphones',onclick:function(){telPile='vendre';aller('gcs-telephones')}}):null]));
}
var pStockSoc0=pStockSoc;
pStockSoc=function(e){
  e=e||vue.split('-')[0];
  var blocs=pStockSoc0(e), b=e==='gcs'?blocTelStock():null;
  if(b)blocs.splice(1,0,b);
  return blocs;
};

function ligneTel(t,ecrit,voitPa){
  function txt(k,lab,ph){var c=champTexte(t[k],function(v){t[k]=v},ph,lab+' · '+telNom(t));c.disabled=!ecrit;return h('label',{},[lab,c])}
  function sel(k,lab,opts){var s=h('select',{class:'in','aria-label':lab+' · '+telNom(t)},opts.map(function(o){return h('option',{value:o[0],text:o[1]})}));s.value=k==='urgent2'?(t.urgent?'oui':''):(t[k]||'');s.disabled=!ecrit;
    s.addEventListener('change',function(){if(k==='urgent2')t.urgent=s.value==='oui';else t[k]=s.value||null;if(k==='statut')t.sorti=t.statut==='là'?null:new Date().toISOString().slice(0,10);change()});return h('label',{},[lab,s])}
  function prix(k,lab){var c=champNb(t,k,lab+' · '+telNom(t),rendre);c.disabled=!ecrit&&k==='pv'||k==='pa'&&!voitPa;return h('label',{},[lab,c])}
  var enStock=t.pile==='vendre'&&t.statut==='là';
  var tete=h('div',{class:'bh'},[h('div',{class:'bn'},[
      (t.eti?t.eti+' · ':'')+telNom(t),
      t.urgent?h('span',{class:'tag',text:'Urgent'}):null,
      t.icloud?h('span',{class:'tag',text:'iCloud '+t.icloud}):null,
      enStock?h('span',{class:'tag',text:'Dans le stock'}):null,
      h('small',{text:[PILE_NOM[t.pile],t.origine,t.statut!=='là'?t.statut:null].filter(Boolean).join(' · ')})]),
    t.pile==='vendre'?h('span',{class:'pr'+(vide(t.pv)?' zero0':''),text:vide(t.pv)?'prix à fixer':eur(nb(t.pv))}):null,
    ecritParam('gcs')?h('button',{class:'x',type:'button',text:'×','aria-label':'Retirer '+telNom(t),onclick:function(){if(!confirm('Retirer '+telNom(t)+' de la liste ?'))return;etat.telephones=etat.telephones.filter(function(x){return x!==t});change()}}):null]);
  var kids=[tete];
  if(t.afaire)kids.push(h('p',{class:'grand',text:t.afaire}));
  var det=h('details',{},[h('summary',{text:ecrit?'Voir et modifier la fiche':'Voir la fiche'})]);
  det.appendChild(h('div',{class:'g2'},[sel('pile','Pile',PILES),sel('statut','Où il est',STATUTS_TEL.map(function(s){return [s,s==='là'?'Encore là':s.charAt(0).toUpperCase()+s.slice(1)]}))]));
  det.appendChild(h('div',{class:'g2'},[txt('afaire','À faire','à remplir'),txt('etat','État','à remplir')]));
  det.appendChild(h('div',{class:'g2'},[sel('icloud','iCloud',[['','Pas de souci'],['à retirer','À retirer'],['bloqué','Bloqué']]),sel('urgent2','Urgent',[['','Non'],['oui','Oui']])]));
  det.appendChild(h('div',{class:'g2'},[prix('pv','Prix de vente, en €'),voitPa?prix('pa','Prix d\'achat, en €'):null]));
  det.appendChild(h('div',{class:'g2'},[txt('origine','D\'où il vient','à remplir'),txt('notes','Note','')]));
  det.appendChild(h('div',{class:'g2'},[txt('modele','Modèle',''),txt('couleur','Couleur','')]));
  det.appendChild(h('div',{class:'g2'},[txt('eti','Étiquette','P01, V03…')]));
  if(t.client&&permis('gcs-clients'))det.appendChild(h('button',{class:'btn sec',type:'button',text:'Voir la fiche client',onclick:function(){aller('gcs-clients')}}));
  kids.push(det);
  return h('article',{class:'ligne-a'},kids);
}

function pTelephones(){
  var ecrit=ecritTel(), voitPa=ecritParam('gcs'), la=telLa(), s=telStock();
  var total=s.reduce(function(a,t){return a+nb(t.pv)},0), bloque=s.filter(function(t){return t.icloud==='bloqué'}).reduce(function(a,t){return a+nb(t.pv)},0);
  var blocs=[h('section',{class:'hero'},[h('p',{class:'lab',text:'Téléphones sur la table'}),h('p',{class:'mt',text:la.length?String(la.length):'–'}),
    h('p',{class:'det',text:s.length?eur(total)+' à vendre'+(bloque?', dont '+eur(bloque)+' en attente de déblocage iCloud':''):'Aucun téléphone à vendre.'}),
    h('div',{class:'chips'},PILES.map(function(p){var n=la.filter(function(t){return t.pile===p[0]}).length;return n?h('span',{class:'chip',text:n+' · '+p[1]}):null}))])];
  var urg=la.filter(function(t){return t.urgent});
  if(urg.length)blocs.push(h('section',{class:'card'},[h('h2',{text:'Urgent'})].concat(urg.map(function(t){return h('div',{class:'fac'},[h('div',{class:'hd'},[h('div',{class:'mo'},[(t.eti?t.eti+' · ':'')+telNom(t),h('small',{text:[t.origine,t.afaire].filter(Boolean).join(' · ')})])])])}))));

  var cherche=h('input',{class:'in',type:'search',placeholder:'Chercher un téléphone, un client, une étiquette','aria-label':'Chercher un téléphone'});cherche.value=telCherche;
  var choix=h('select',{class:'in','aria-label':'Choisir une pile'},[h('option',{value:'tous',text:'Toutes les piles ('+la.length+')'})].concat(PILES.map(function(p){return h('option',{value:p[0],text:p[1]+' ('+la.filter(function(t){return t.pile===p[0]}).length+')'})})));
  choix.value=telPile;choix.addEventListener('change',function(){telPile=choix.value;rendre()});
  var sec=h('section',{class:'card'},[h('h2',{text:telPile==='tous'?'Tous les téléphones':PILE_NOM[telPile]}),h('div',{class:'g2'},[choix,cherche])]);
  if(telPile==='vendre'||telPile==='tous')sec.appendChild(h('p',{class:'note2',text:'Un téléphone « à vendre » et encore là compte dans le stock. Change sa pile, ou marque-le vendu : il en sort tout seul.'}));
  var liste=(telSortis?TELS().filter(function(t){return t.statut!=='là'}):la).filter(function(t){return telPile==='tous'||t.pile===telPile});
  var ordre={};PILES.forEach(function(p,i){ordre[p[0]]=i});
  liste=liste.slice().sort(function(a,b){return (b.urgent?1:0)-(a.urgent?1:0)||ordre[a.pile]-ordre[b.pile]||String(a.eti||'zz').localeCompare(String(b.eti||'zz'))});
  var lignes=liste.map(function(t){var el=ligneTel(t,ecrit,voitPa);sec.appendChild(el);return [[t.eti,t.modele,t.couleur,t.origine,t.afaire,t.notes].join(' ').toLowerCase(),el]});
  var rien=h('p',{class:'vide',text:telSortis?'Aucun téléphone sorti.':'Aucun téléphone ici.'});sec.appendChild(rien);
  function filtre(){var f=cherche.value.toLowerCase().trim(), n=0;telCherche=cherche.value;lignes.forEach(function(l){var ok=!f||l[0].indexOf(f)>=0;l[1].hidden=!ok;if(ok)n++});rien.hidden=n>0}
  cherche.addEventListener('input',filtre);filtre();
  var sortis=TELS().length-la.length;
  if(sortis||telSortis)sec.appendChild(h('button',{class:'btn sec',type:'button',text:telSortis?'Revenir aux téléphones encore là':'Voir les '+sortis+' sortis (vendus, rendus, démontés)',onclick:function(){telSortis=!telSortis;rendre()}}));
  blocs.push(sec);

  if(ecrit){
    var m=h('input',{class:'in',type:'text',placeholder:'Modèle, par exemple iPhone 13','aria-label':'Modèle du nouveau téléphone'});
    var p=h('select',{class:'in','aria-label':'Pile du nouveau téléphone'},PILES.map(function(x){return h('option',{value:x[0],text:x[1]})}));
    if(telPile!=='tous')p.value=telPile;
    blocs.push(h('section',{class:'card libre'},[h('h2',{text:'Ajouter un téléphone'}),h('div',{class:'g2'},[m,p]),
      h('button',{class:'btn',type:'button',text:'Ajouter',onclick:function(){var v=m.value.trim();if(!v){m.focus();return}
        TELS().push({id:id(),eti:'',modele:v,couleur:'',pile:p.value,origine:'',etat:'',afaire:'',icloud:null,urgent:false,pv:null,pa:null,client:null,statut:'là',sorti:null,notes:''});change()}})]));
  }
  blocs.push(barresH('Téléphones par pile',PILES.map(function(x){return [x[1],la.filter(function(t){return t.pile===x[0]}).length]}).filter(function(x){return x[1]>0}),function(v){return String(v)},'Aucun téléphone.'));
  return blocs;
}

/* ---------- le stock dans le prévisionnel : théorique, et ce qu'on possède vraiment ---------- */
var MAGS_STOCK=['gcs','marche','martin'];
function valStock(e){
  var r={theo:0,poss:0,cout:0,marge:0,lignes:0,sansQte:0,sansPv:0,sansPa:0,tel:0,telBloq:0,bloq:0};
  ARTS(e).forEach(function(a){
    r.lignes++;var q=nb(a.stock);
    if(vide(a.stock)||!(q>0)){r.sansQte++;return}
    var pv=nb(a.pv), pa=nb(a.pa);
    if(pv>0){r.theo+=q*pv;r.poss+=q*pv}else r.sansPv++;
    if(pa>0){r.cout+=q*pa;if(pv>0)r.marge+=q*(pv-pa)}else r.sansPa++;
  });
  if(e==='gcs')telStock().forEach(function(t){
    r.tel++;var pv=nb(t.pv), pa=nb(t.pa);
    if(!(pv>0)){r.sansPv++;return}
    r.theo+=pv;if(t.icloud==='bloqué'){r.telBloq++;r.bloq+=pv}else r.poss+=pv;
    if(pa>0){r.cout+=pa;r.marge+=pv-pa}else r.sansPa++;
  });
  r.vide=!(r.theo>0)&&!(r.cout>0);
  return r;
}
function manqueStock(e,r){
  var m=[];
  if(r.sansQte)m.push(pl(r.sansQte,'article sans quantité','articles sans quantité'));
  if(r.sansPv)m.push(pl(r.sansPv,'prix de vente à remplir','prix de vente à remplir'));
  if(r.sansPa)m.push(pl(r.sansPa,'prix d\'achat à remplir','prix d\'achat à remplir'));
  return m;
}
function blocStockPrev(){
  var eu=function(v){return eur(Math.round(v))}, T={theo:0,poss:0,cout:0,marge:0}, kids=[h('h2',{text:'Ce que vaut ton stock'}),
    h('p',{class:'note2',text:'Théorique : tout le stock vendu au prix de vente. Ce qu\'on possède vraiment : seulement ce qui est compté et vendable aujourd\'hui. Les chiffres viennent des pages Stock, Produits, Inventaire et Téléphones : tu changes une quantité ou un prix là-bas, ça change ici.'})];
  var g=h('div',{class:'pv pv3'},[h('span',{class:'pv-h',text:'Théorique'}),h('span',{class:'pv-h',text:'Possédé'}),h('span',{class:'pv-h',text:'A coûté'})]);
  MAGS_STOCK.forEach(function(e){
    var r=valStock(e), m=manqueStock(e,r);T.theo+=r.theo;T.poss+=r.poss;T.cout+=r.cout;T.marge+=r.marge;
    g.appendChild(h('span',{class:'pv-l',text:NOMS[e]+(r.telBloq?' · '+pl(r.telBloq,'téléphone bloqué iCloud','téléphones bloqués iCloud')+' ('+eu(r.bloq)+')':'')+(m.length?' · '+m.join(', '):'')}));
    [r.theo,r.poss,r.cout].forEach(function(v){g.appendChild(h('span',{class:'pv-v',text:v>0?eu(v):'à remplir'}))});
  });
  g.appendChild(h('span',{class:'pv-l pv-r',text:'Total des trois magasins'}));
  [T.theo,T.poss,T.cout].forEach(function(v){g.appendChild(h('span',{class:'pv-v',text:v>0?eu(v):'à remplir'}))});
  kids.push(g);
  kids.push(h('p',{class:'g-tip',text:T.marge>0?'Marge possible sur ce qui a un prix d\'achat et un prix de vente : '+eu(T.marge)+'. C\'est de l\'argent en une fois, pas un revenu par mois.':'La marge du stock ne peut pas être calculée : il manque des prix d\'achat ou des quantités.'}));
  kids.push(h('div',{class:'g2'},MAGS_STOCK.map(function(e){var v=e==='marche'?'marche-inventaire':e+'-stock';return permis(v)?h('button',{class:'btn sec',type:'button',text:(e==='marche'?'Inventaire · ':'Stock · ')+NOMS[e],onclick:function(){aller(v)}}):null})));
  return h('section',{class:'card'},kids);
}
var pPrev0=pPrev;
pPrev=function(){var blocs=pPrev0();blocs.splice(Math.min(2,blocs.length),0,blocStockPrev());return blocs};

/* la même valeur, rappelée dans la page Stock */
var pStockSoc1=pStockSoc;
pStockSoc=function(e){
  e=e||vue.split('-')[0];
  var blocs=pStockSoc1(e), r=valStock(e), eu=function(v){return eur(Math.round(v))};
  if(!r.vide){
    var m=manqueStock(e,r), voitPa=ecritParam(e);
    blocs.splice(1,0,h('section',{class:'card'},[h('h2',{text:'Ce que vaut le stock'}),h('div',{class:'stats'},[
      h('div',{class:'stat'},[h('p',{class:'s-l',text:'Théorique'}),h('p',{class:'s-v',text:eu(r.theo)}),h('p',{class:'s-s',text:'tout vendu'})]),
      h('div',{class:'stat'},[h('p',{class:'s-l',text:'Possédé'}),h('p',{class:'s-v',text:eu(r.poss)}),h('p',{class:'s-s',text:'vendable aujourd\'hui'})]),
      voitPa&&r.cout>0?h('div',{class:'stat'},[h('p',{class:'s-l',text:'A coûté'}),h('p',{class:'s-v',text:eu(r.cout)}),h('p',{class:'s-s',text:'prix d\'achat connus'})]):null])].concat(
      m.length?[h('p',{class:'note2',text:'Il manque : '+m.join(', ')+'.'})]:[]).concat(permis('previsions')?[h('button',{class:'btn sec',type:'button',text:'Voir dans le prévisionnel',onclick:function(){aller('previsions')}})]:[])));
  }
  return blocs;
};

rendre();
return {rendre:rendre,remplacer:function(e,g){etat=e;GRAINE=g;rendre()},enSaisie:enSaisie,statut:statut,vue:function(){return vue}};
}
