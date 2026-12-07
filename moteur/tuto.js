
/* ---------- tuto de première connexion, langue, réglages du compte ---------- */
var LANGUES=[['fr','Français'],['en','English'],['ar','العربية'],['es','Español'],['pt','Português'],['tr','Türkçe']];
var TUTO={
 fr:{suiv:'Suivant',prec:'Retour',fin:'C\'est parti',passer:'Passer',etape:'Étape',choix:'Choisis ta langue',
  pas:[['Bienvenue dans le sas','C\'est ton outil de travail. Tout ce que tu fais ici est enregistré, avec ton nom. Choisis la langue qui t\'aide le mieux à comprendre.'],
   ['Le menu','En bas : Accueil, Retour, Menu, Évolution. Le bouton ☰ ouvre toutes tes pages. Sous le logo, les onglets passent d\'une page à l\'autre.'],
   ['Tes tâches','Sur l\'accueil, tu vois ce que tu dois faire. Quand c\'est fait, coche la case. C\'est tout.'],
   ['C\'est un jeu','Chaque tâche cochée donne 10 à 40 points. Les points te font monter de niveau. Travaille chaque jour pour garder ta série de jours d\'affilée.'],
   ['Un jeu qui rapporte','Plus tu fais, plus tu gagnes. Tes ventes, tes réparations et tes tâches comptent. Ta page « Mon évolution » montre tes points, tes badges et ce que tu as gagné.'],
   ['Ton compte','Dans « Mon compte », tu peux changer ton mot de passe, ton adresse e-mail et ta langue. Tu peux aussi revoir ce tuto quand tu veux.']]},
 en:{suiv:'Next',prec:'Back',fin:'Let\'s go',passer:'Skip',etape:'Step',choix:'Choose your language',
  pas:[['Welcome to the sas','This is your work tool. Everything you do here is saved with your name. Choose the language that helps you understand best.'],
   ['The menu','At the bottom: Home, Back, Menu, Progress. The ☰ button opens all your pages. Under the logo, the tabs move from one page to another.'],
   ['Your tasks','On the home page you see what you have to do. When it is done, tick the box. That is all.'],
   ['It is a game','Each ticked task gives 10 to 40 points. Points raise your level. Work every day to keep your streak.'],
   ['A game that pays','The more you do, the more you earn. Your sales, your repairs and your tasks count. The page “Mon évolution” shows your points, your badges and what you earned.'],
   ['Your account','In “Mon compte” you can change your password, your e-mail address and your language. You can also watch this guide again any time.']]},
 ar:{suiv:'التالي',prec:'رجوع',fin:'هيا نبدأ',passer:'تخطي',etape:'الخطوة',choix:'اختر لغتك',
  pas:[['مرحبا بك في الـ sas','هذه أداة عملك. كل ما تفعله هنا يُحفظ باسمك. اختر اللغة التي تساعدك على الفهم.'],
   ['القائمة','في الأسفل: الرئيسية، رجوع، القائمة، التطور. الزر ☰ يفتح كل صفحاتك. تحت الشعار، التبويبات تنقلك من صفحة إلى أخرى.'],
   ['مهامك','في الصفحة الرئيسية ترى ما يجب أن تفعله. عندما تنتهي، ضع علامة في المربع. هذا كل شيء.'],
   ['إنها لعبة','كل مهمة تُنجزها تعطيك من 10 إلى 40 نقطة. النقاط ترفع مستواك. اعمل كل يوم لتحافظ على سلسلة أيامك.'],
   ['لعبة تربح منها','كلما عملت أكثر، ربحت أكثر. مبيعاتك وإصلاحاتك ومهامك كلها تُحسب. صفحة « Mon évolution » تعرض نقاطك وشاراتك وما ربحته.'],
   ['حسابك','في « Mon compte » يمكنك تغيير كلمة السر والبريد الإلكتروني واللغة. ويمكنك مشاهدة هذا الشرح من جديد متى شئت.']]},
 es:{suiv:'Siguiente',prec:'Atrás',fin:'Vamos',passer:'Saltar',etape:'Paso',choix:'Elige tu idioma',
  pas:[['Bienvenido al sas','Es tu herramienta de trabajo. Todo lo que haces aquí se guarda con tu nombre. Elige el idioma que mejor te ayuda a entender.'],
   ['El menú','Abajo: Inicio, Atrás, Menú, Evolución. El botón ☰ abre todas tus páginas. Debajo del logo, las pestañas pasan de una página a otra.'],
   ['Tus tareas','En el inicio ves lo que tienes que hacer. Cuando está hecho, marca la casilla. Eso es todo.'],
   ['Es un juego','Cada tarea marcada da de 10 a 40 puntos. Los puntos te suben de nivel. Trabaja cada día para mantener tu racha.'],
   ['Un juego que paga','Cuanto más haces, más ganas. Tus ventas, tus reparaciones y tus tareas cuentan. La página « Mon évolution » muestra tus puntos, tus insignias y lo que has ganado.'],
   ['Tu cuenta','En « Mon compte » puedes cambiar tu contraseña, tu correo y tu idioma. También puedes volver a ver esta guía cuando quieras.']]},
 pt:{suiv:'Seguinte',prec:'Voltar',fin:'Vamos lá',passer:'Saltar',etape:'Passo',choix:'Escolhe a tua língua',
  pas:[['Bem-vindo ao sas','É a tua ferramenta de trabalho. Tudo o que fazes aqui fica guardado com o teu nome. Escolhe a língua que te ajuda mais a perceber.'],
   ['O menu','Em baixo: Início, Voltar, Menu, Evolução. O botão ☰ abre todas as tuas páginas. Por baixo do logótipo, os separadores passam de uma página para outra.'],
   ['As tuas tarefas','No início vês o que tens de fazer. Quando estiver feito, marca a caixa. É só isso.'],
   ['É um jogo','Cada tarefa marcada dá 10 a 40 pontos. Os pontos fazem-te subir de nível. Trabalha todos os dias para manter a tua sequência.'],
   ['Um jogo que rende','Quanto mais fazes, mais ganhas. As tuas vendas, as tuas reparações e as tuas tarefas contam. A página « Mon évolution » mostra os teus pontos, os teus emblemas e o que ganhaste.'],
   ['A tua conta','Em « Mon compte » podes mudar a palavra-passe, o e-mail e a língua. Também podes rever este guia quando quiseres.']]},
 tr:{suiv:'İleri',prec:'Geri',fin:'Başlayalım',passer:'Geç',etape:'Adım',choix:'Dilini seç',
  pas:[['Sas\'a hoş geldin','Bu senin iş aracın. Burada yaptığın her şey adınla kaydedilir. En iyi anladığın dili seç.'],
   ['Menü','Altta: Ana sayfa, Geri, Menü, Gelişim. ☰ düğmesi bütün sayfalarını açar. Logonun altındaki sekmeler bir sayfadan diğerine geçirir.'],
   ['Görevlerin','Ana sayfada yapman gerekenleri görürsün. Bitince kutuyu işaretle. Hepsi bu.'],
   ['Bu bir oyun','İşaretlenen her görev 10 ile 40 puan verir. Puanlar seviyeni yükseltir. Serini korumak için her gün çalış.'],
   ['Kazandıran bir oyun','Ne kadar çok yaparsan o kadar çok kazanırsın. Satışların, tamirlerin ve görevlerin sayılır. « Mon évolution » sayfası puanlarını, rozetlerini ve kazandığını gösterir.'],
   ['Hesabın','« Mon compte » içinde şifreni, e-posta adresini ve dilini değiştirebilirsin. Bu rehberi istediğin zaman tekrar izleyebilirsin.']]}
};
var BARRE_L={fr:['Accueil','Retour','Menu','Évolution'],en:['Home','Back','Menu','Progress'],ar:['الرئيسية','رجوع','القائمة','التطور'],es:['Inicio','Atrás','Menú','Evolución'],pt:['Início','Voltar','Menu','Evolução'],tr:['Ana sayfa','Geri','Menü','Gelişim']};
var tutoPas=0, tutoFerme=false, tutoForce=false;
function langue(){var l=ctx.profil.langue||'fr';return TUTO[l]?l:'fr'}
function fermerTuto(){
  var t=document.getElementById('tuto');if(t)t.remove();
  tutoFerme=true;tutoForce=false;
  if(!ctx.profil.tuto_vu){ctx.profil.tuto_vu=true;ctx.api.reglage(null,true).catch(function(){})}
}
function montrerTuto(){
  var l=langue(), T=TUTO[l], n=T.pas.length, i=Math.max(0,Math.min(n-1,tutoPas)), pas=T.pas[i];
  var vieux=document.getElementById('tuto');if(vieux)vieux.remove();
  var kids=[
    h('div',{class:'tu-pts','aria-hidden':'true'},T.pas.map(function(_,k){return h('i',{class:k===i?'ici':(k<i?'vu':'')})})),
    h('p',{class:'tu-e',text:T.etape+' '+(i+1)+' / '+n}),
    h('h2',{class:'tu-t',text:pas[0]}),
    h('p',{class:'tu-x',text:pas[1]})
  ];
  if(i===0){
    kids.push(h('p',{class:'tu-e',text:T.choix}));
    kids.push(h('div',{class:'tu-l'},LANGUES.map(function(L){return h('button',{type:'button',lang:L[0],text:L[1],'aria-pressed':String(l===L[0]),onclick:function(){
      ctx.profil.langue=L[0];ctx.api.reglage(L[0],null).catch(function(){});montrerTuto();rendre();
    }})})));
  }
  kids.push(h('div',{class:'tu-b'},[
    i>0?h('button',{class:'btn sec',type:'button',text:T.prec,onclick:function(){tutoPas=i-1;montrerTuto()}}):h('button',{class:'btn sec',type:'button',text:T.passer,onclick:fermerTuto}),
    h('button',{class:'btn',type:'button',text:i===n-1?T.fin:T.suiv,onclick:function(){if(i===n-1)fermerTuto();else{tutoPas=i+1;montrerTuto()}}})
  ]));
  var boite=h('div',{class:'tu-boite',role:'dialog','aria-modal':'true','aria-label':pas[0],dir:l==='ar'?'rtl':'ltr',lang:l},kids);
  document.body.appendChild(h('div',{id:'tuto'},[boite]));
  var b=boite.querySelector('.tu-b .btn:not(.sec)');if(b)try{b.focus({preventScroll:true})}catch(e){}
}
function tutoSiBesoin(){
  if(document.getElementById('tuto'))return;
  if(tutoForce||(!ctx.profil.tuto_vu&&!tutoFerme))montrerTuto();
}
var entete2=entete;
entete=function(esp){
  var el=entete2(esp), L=BARRE_L[langue()];
  setTimeout(function(){
    document.querySelectorAll('#barre-bas button span').forEach(function(s,k){if(L[k])s.textContent=L[k]});
    tutoSiBesoin();
  },0);
  return el;
};
function pCompte(){
  var m1=h('input',{class:'in',type:'password',placeholder:'Nouveau mot de passe',autocomplete:'new-password'});
  var mail=h('input',{class:'in',type:'email',placeholder:'nouvelle@adresse.fr',autocomplete:'email',autocapitalize:'none'});
  var err=h('p',{class:'hint',text:cpMsg});cpMsg='';
  var sel=h('select',{class:'in','aria-label':'Langue du tuto et du menu du bas'},LANGUES.map(function(L){return h('option',{value:L[0],text:L[1]})}));
  sel.value=langue();
  sel.addEventListener('change',function(){ctx.profil.langue=sel.value;ctx.api.reglage(sel.value,null).then(function(){cpMsg='Langue enregistrée.';rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})});
  return [
    h('section',{class:'hero'},[h('p',{class:'lab',text:'Mon compte'}),h('p',{class:'mt long',text:ctx.profil.nom}),h('p',{class:'det',text:nomRole(ctx.profil.role_id)+' · '+ctx.profil.email})]),
    err,
    h('section',{class:'card form'},[h('h2',{text:'Le tuto'}),h('p',{class:'note',text:'Il explique le menu, les tâches et le jeu en six étapes.'}),h('button',{class:'btn',type:'button',text:'Revoir le tuto',onclick:function(){tutoPas=0;tutoForce=true;montrerTuto()}})]),
    h('section',{class:'card form'},[h('h2',{text:'Ma langue'}),h('label',{},['Langue du tuto et du menu du bas',sel]),h('p',{class:'note',text:'Le reste du sas est en français pour le moment.'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();var v=mail.value.trim().toLowerCase();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){err.textContent='Écris une adresse e-mail valable.';return}
      if(!confirm('Changer ton adresse pour '+v+' ? Tu te connecteras avec cette adresse la prochaine fois.'))return;
      statut('Enregistrement…');
      ctx.api.monEmail(v).then(function(){ctx.profil.email=v;cpMsg='Adresse changée. Connecte-toi avec '+v+' la prochaine fois.';return ctx.recharger()}).then(function(){rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})}},
      [h('h2',{text:'Changer mon adresse e-mail'}),h('p',{class:'note',text:'Aujourd\'hui : '+ctx.profil.email}),mail,h('button',{class:'btn',type:'submit',text:'Changer l\'adresse'})]),
    h('form',{class:'card form',onsubmit:function(e){e.preventDefault();if(m1.value.length<8){err.textContent='8 caractères au moins.';return}
      ctx.api.monMotDePasse(m1.value).then(function(){cpMsg='Mot de passe changé.';rendre()},function(x){cpMsg='Refusé : '+((x&&x.message)||x);rendre()})}},
      [h('h2',{text:'Changer mon mot de passe'}),m1,h('button',{class:'btn',type:'submit',text:'Changer'})]),
    h('button',{class:'btn sec',type:'button',text:'Me déconnecter',onclick:function(){ctx.api.deconnexion()}})
  ];
}
