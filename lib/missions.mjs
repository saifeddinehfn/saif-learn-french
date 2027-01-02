// Each turn has an objective, a partner's line, a fallback model and two
// independent word cues for the offline rehearsal (never a pronunciation score).
export const missions=[
  ["table","Restaurant","Sauve la soirée","حجز طابلة لأربعة مع الثمنية ونص، حتى إلا المطعم عامر.",[
    ["Bonsoir, je vous écoute.","طلب طابلة لأربعة الليلة.","Je voudrais réserver une table pour quatre ce soir.",/reserv|table|place/,/quatre|4/],
    ["À vingt heures, on est complets. Je peux vous proposer vingt-deux heures.","رفض حيث الوقت معطّل واقترح الثمنية ونص.","C’est trop tard. Vous auriez une place à vingt heures trente ?",/tard|non|impossible|convient pas|tot/,/20\s*h?\s*30|vingt heures? trente|huit heures? et demie/],
    ["À vingt heures trente, j’ai une table en terrasse. Je la bloque à quel nom ?","وافق على التيراس وعطي سميتك.","La terrasse me va, au nom de Saif.",/terrasse|parfait|oui|accord/,/nom|appelle|c est|moi c/]
  ]],
  ["train","Voyage","Le dernier train","خاصك توصل للرباط قبل التسعود بلا ما تفوت مية درهم.",[
    ["Bonjour ! Vous allez où et à quelle heure vous devez arriver ?","قول الرباط وقبل التسعود.","Je dois arriver à Rabat avant neuf heures.",/rabat/,/avant (neuf|9)/],
    ["Le direct arrive à huit heures, mais le billet coûte cent cinquante dirhams.","شرح الميزانية وسول على شي حاجة رخيصة.","J’ai cent dirhams maximum. Vous avez moins cher ?",/cent|100/,/moins cher|autre|econom|abordable/],
    ["Avec une correspondance, c’est quatre-vingts dirhams. Arrivée à huit heures quarante.","قبل العرض وسول فين تبدل التران.","D’accord, je le prends. Où est-ce que je dois changer de train ?",/accord|prends|parfait|oui/,/ou.*chang|correspondance/]
  ]],
  ["call","Téléphone","La ligne coupe","فهم العنوان رغم الصوت اللي كيتقطع وأكّد فين غتلاقاو.",[
    ["On se retrouve rue des Lilas, au numéro… Tu m’entends ?","قول الصوت كيتقطع وطلب يعاود.","Ça coupe, tu peux répéter ?",/coup|entends.*mal|entends pas/,/repet|redire|redis/],
    ["C’est le quinze, pas le cinquante. Juste en face de la poste.","ثبّت الرقم الصحيح والمكان.","Donc, le quinze en face de la poste, c’est ça ?",/quinze|15/,/poste/],
    ["Oui. Et si tu ne trouves pas, appelle-moi.","طلب يصيفط ليك العنوان بميساج دابا.","Tu peux m’envoyer l’adresse par message maintenant ?",/adress|localisation/,/message|sms|whatsapp/]
  ]],
  ["refund","Achats","Un cadeau en panne","بدّل سماعات خاسرين ولا رجّع فلوسك.",[
    ["Bonjour, qu’est-ce qui ne va pas avec votre achat ?","قول السماعات ما خدامينش.","Mes écouteurs ne marchent pas.",/ecouteur|casque/,/pas|panne|casse|plus/],
    ["Vous avez encore le ticket de caisse ?","قول ضاع وعندك إثبات فالإيميل.","Je l’ai perdu, mais j’ai la facture par mail.",/perdu|plus|non|egare/,/mail|courriel/],
    ["Ça suffit. Le même modèle ne sera disponible que le mois prochain.","رفض الانتظار وطلب يرجعو ليك فلوسك.","Je ne peux pas attendre. Je voudrais un remboursement.",/attend|long|non|tard/,/rembours|argent/]
  ]],
  ["work","Travail","Une réunion impossible","بدّل موعد اجتماع بلا ما تعطّل الخدمة.",[
    ["On peut faire le point à quatorze heures ?","عتذر حيث عندك موعد.","Désolé, j’ai déjà un rendez-vous.",/desol|excus|navr/,/rendez vous|rdv|reunion/],
    ["Je pars à seize heures. Tu as une autre idée ?","اقترح مكالمة مع التلاتة.","On peut s’appeler à quinze heures ?",/appel|telephon|visio/,/quinze|15|trois/],
    ["Ça me va. Tu peux m’envoyer le dossier avant ?","أكد بلي غتصيفط الملف قبل المكالمة.","Oui, je t’envoie le dossier avant notre appel.",/envo|transmet|partag/,/avant/]
  ]],
  ["route","En ville","Le pont fermé","لقا طريق للمحطة على رجليك رغم القنطرة المسدودة.",[
    ["Bonjour, vous êtes perdu ?","سول بأدب على المحطة.","Excusez-moi, où est la gare, s’il vous plaît ?",/gare/,/excuse|plait|pourriez/],
    ["Le pont est fermé. Vous pouvez prendre le bus.","قول بغيتي تمشي على رجليك وسول على طريق أخرى.","Je préfère y aller à pied. Il y a un autre chemin ?",/pied|march/,/autre|detour|contourn/],
    ["Passez derrière le marché, puis tournez à droite.","عاود الجوج ديال التعليمات باش تتأكد.","Derrière le marché, puis à droite, c’est bien ça ?",/marche/,/droite/]
  ]],
  ["flat","Logement","La visite surprise","تأكّد من الثمن ومن الشروط قبل ما تحجز زيارة.",[
    ["L’appartement est toujours disponible. Qu’aimeriez-vous savoir ?","سول على الكرا فالشهر.","Quel est le loyer par mois ?",/loyer|prix|cout|combien/,/mois|mensuel/],
    ["C’est trois mille dirhams. Les charges sont à part.","سول واش الما والضو داخلين فالمصاريف.","Les charges comprennent l’eau et l’électricité ?",/eau/,/electricite|courant/],
    ["Seulement l’eau. Vous voulez le visiter demain ?","طلب زيارة السبت فالصباح.","On pourrait le visiter samedi matin ?",/samedi/,/matin/]
  ]],
  ["debate","Entre amis","Un désaccord","دافع على رأيك فموضوع الخدمة من الدار ولقا حل وسط.",[
    ["Je trouve que tout le monde devrait travailler au bureau. Et toi ?","عطي رأيك وفسر علاش.","À mon avis, le télétravail est utile parce qu’on gagne du temps.",/avis|pense|trouve|selon moi|je prefere/,/parce|car |puisque/],
    ["Et comment on garde un esprit d’équipe à distance ?","اعترف بالمشكل واقترح لقاءات منتظمة.","C’est vrai, mais on pourrait se retrouver chaque semaine.",/vrai|raison|comprends|accord/,/chaque|regulier|semaine/],
    ["Et si on venait au bureau tous les jours sauf le vendredi ?","اقترح جوج أيام فالدار مع شرط واضح.","Je propose deux jours à la maison, à condition de rester joignable.",/deux|2/,/condition|si |tant que/]
  ]]
].map(([id,theme,title,goal,rows])=>({id,theme,title,goal,turns:rows.map(([line,task,example,...checks])=>({line,task,example,checks}))}));

export function localCues(turn,text){
  const normalized=text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
  return turn.checks.filter(re=>re.test(normalized)).length;
}
export function readScores(raw){
  try{
    const obj=JSON.parse(raw);
    return Object.fromEntries(missions.flatMap(({id})=>Number.isInteger(obj?.[id])&&obj[id]>=0&&obj[id]<=3?[[id,obj[id]]]:[]));
  }catch{return {};}
}
export function nextMission(scores,skip){
  return missions.filter(m=>m.id!==skip).sort((a,b)=>(scores[a.id]??-1)-(scores[b.id]??-1))[0];
}
export function parseVerdict(value){
  if(!value||!["yes","retry"].includes(value.verdict)||!value.heardFr?.trim()||/\[(inaudible|silence)\]/i.test(value.heardFr))
    throw Error("Réponse peu claire. Réessaie ou utilise le clavier.");
  return value.verdict==="yes";
}

export const core=[
  ["Tu peux répéter plus lentement ?","تقدر تعاود بشوية؟"],
  ["Je voudrais une table pour deux.","بغيت طابلة لجوج."],
  ["Ça te dit de venir avec moi ?","واش بغيتي تجي معايا؟"],
  ["Je ne suis pas sûr d’avoir compris.","ما متأكدش واش فهمت."],
  ["On se retrouve devant la gare.","نتلاقاو قدام المحطة."],
  ["Je te rappelle dès que je peux.","نعاود نعيّط ليك ملي نقدر."],
  ["Ça dépend de ce que tu veux.","على حساب شنو بغيتي."],
  ["Ça ne me dérange pas du tout.","ما كيزعجنيش هادشي نهائيا."],
  ["Il me faut encore un peu de temps.","باقي خاصني شوية الوقت."],
  ["Tu veux dire quoi par là ?","شنو قصدك بهاد الهضرة؟"],
  ["Vous auriez quelque chose de moins cher ?","واش كاينة شي حاجة رخيصة كتر؟"],
  ["J’arrive dans un quart d’heure.","نوصل من هنا لربع ساعة."],
  ["Je suis en train de travailler.","أنا خدام دابا."],
  ["Je viens de rentrer chez moi.","عاد دخلت للدار."],
  ["Si tu veux, on peut reporter.","إلى بغيتي نقدروا نأجلو."],
  ["Je suis d’accord avec toi sur ce point.","متافق معاك فهاد النقطة."],
  ["Je n’ai pas fait exprès.","ما درتهاش بالعاني."],
  ["Tu peux me donner un exemple ?","تقدر تعطيني مثال؟"]
];
export const words=text=>text.replace(/[.!?,:;…«»"]/g," ").trim().split(/\s+/);
export function mix(items,random=Math.random){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  if(a.length>1&&a.every((v,i)=>v===items[i]))a.push(a.shift());
  return a;
}
export function echoDeck(cards,round,missed=[]){
  const learned=cards.filter(c=>c.reviews&&!c.suspended&&typeof c.front==="string"&&/\p{Script=Arabic}/u.test(c.back)&&words(c.front).length>=4&&words(c.front).length<=10)
    .sort((a,b)=>(b.lastReviewedAt||0)-(a.lastReviewedAt||0)).map(c=>[c.front,c.back]);
  const extras=learned.length?[learned[round%learned.length]]:[];
  const rotate=core.map((_,i)=>core[(i+2*round)%core.length]);
  const used=new Set();
  return [...missed.slice(0,1),rotate[0],...extras,...rotate.slice(1)].filter(([fr])=>{
    const k=words(fr).join(" ").toLowerCase();
    if(used.has(k))return false;
    used.add(k);return true;
  }).slice(0,3);
}
