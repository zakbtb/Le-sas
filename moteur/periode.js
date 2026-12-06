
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
  S('location','location','location-resas','Locations',true,function(){return etat.location.resas.filter(function(x){return x.debut}).map(function(x){return {d:x.debut,v:nb(x.montant),t:x.veh+(x.client?' · '+x.client:''),qui:x._par,type:x.paye?'Payée':'À encaisser'}})});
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
  etat.location.resas.forEach(function(x){if(ok(x.veh,x.client,x.paye?'payée':'à encaisser',x.debut?jourNum(x.debut):''))F('location-resas',x.veh+(x.client?' · '+x.client:''),'Réservation · du '+jm(x.debut)+' au '+jm(x.fin||x.debut)+' · '+eur(nb(x.montant)))});
  etat.location.flotte.forEach(function(x){if(ok(x.nom,x.cat,x.etat,x.note))F('location-flotte',x.nom,'Véhicule · '+x.etat)});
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
