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
var TYPES_HT=[['Réparation amenée',36],['Téléphone vendu',0],['Autre',0]];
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
