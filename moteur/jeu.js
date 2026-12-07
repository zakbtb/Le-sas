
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
