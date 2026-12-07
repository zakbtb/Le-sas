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
