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
