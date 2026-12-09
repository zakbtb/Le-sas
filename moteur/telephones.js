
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
