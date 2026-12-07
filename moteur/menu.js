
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
