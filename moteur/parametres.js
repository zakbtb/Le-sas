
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
