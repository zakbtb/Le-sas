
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
