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
