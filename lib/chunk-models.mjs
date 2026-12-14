// Original bilingual practice material. Usage references, not a frequency ranking:
// https://www.francaisavecpierre.com/phrases-du-quotidien/
// https://orfeo.ortolang.fr/?f%5Btype%5D%5B%5D=conversation&locale=fr
const rows = s => s.split("\n").map(line => line.split("|"));
const expressions = rows(`Saluer et faire connaissance|التحية والتعارف
Salut, ça va ?|مرحبًا، كيف حالك؟
Comment ça se passe ?|كيف تسير الأمور؟
Ça va bien, merci.|أنا بخير، شكرًا.
Et toi, comment tu vas ?|وأنت، كيف حالك؟
Quoi de neuf ?|ما الجديد؟
Pas grand-chose, et toi ?|لا شيء يُذكر، وأنت؟
Ça fait longtemps !|مضى وقت طويل!
Ça fait plaisir de te voir !|تسرّني رؤيتك!
Tu deviens quoi ?|ما أخبارك هذه الأيام؟
Comment va ta famille ?|كيف حال عائلتك؟
Tu t’appelles comment ?|ما اسمك؟
Moi, c’est Saif.|أنا سيف.
On se connaît ?|هل نعرف بعضنا؟
On s’est déjà vus quelque part, non ?|سبق أن التقينا في مكان ما، أليس كذلك؟
Tu viens d’où ?|من أين أنت؟
J’habite juste à côté.|أسكن هنا بالجوار.
Tu fais quoi dans la vie ?|ما طبيعة عملك؟
Tu es là depuis longtemps ?|هل أنت هنا منذ وقت طويل؟
Je te présente ma sœur.|أعرّفك بأختي.
Bienvenue chez nous !|أهلًا بك في بيتنا!
Prendre congé|توديع شخص
Je dois y aller.|عليّ أن أذهب.
Je te laisse, j’ai un appel.|أستأذنك، لديّ مكالمة.
On se voit demain ?|هل نلتقي غدًا؟
À tout à l’heure !|أراك لاحقًا اليوم!
À tout de suite !|أراك بعد قليل!
À la prochaine !|إلى اللقاء في المرة القادمة!
Bonne journée !|أتمنى لك يومًا طيبًا!
Passe une bonne soirée !|أتمنى لك أمسية سعيدة!
Bonne nuit, dors bien !|تصبح على خير، نم جيدًا!
Bon week-end !|أتمنى لك عطلة نهاية أسبوع سعيدة!
Bon retour !|أتمنى لك رحلة عودة موفقة!
Rentre bien !|عد إلى البيت بالسلامة!
Prends soin de toi.|اعتنِ بنفسك.
Fais attention sur la route.|انتبه في الطريق.
Tu me dis quand tu arrives ?|هل تخبرني عند وصولك؟
On reste en contact.|لنبقَ على تواصل.
Passe le bonjour à tes parents.|بلّغ والديك سلامي.
Merci d’être passé.|شكرًا لأنك مررت لزيارتي.
Reviens quand tu veux.|عد متى شئت.
Tu vas me manquer.|سأفتقدك.
Remercier et s’excuser|الشكر والاعتذار
Merci beaucoup pour ton aide.|شكرًا جزيلًا على مساعدتك.
C’est gentil de ta part.|هذا لطف منك.
Je te remercie vraiment.|أشكرك حقًا.
Ça me touche beaucoup.|هذا يؤثر فيّ كثيرًا.
Je te dois une fière chandelle.|لك عليّ فضل كبير.
De rien !|عفوًا!
Avec plaisir !|بكل سرور!
Il n’y a pas de quoi.|لا شكر على واجب.
C’est la moindre des choses.|هذا أقل ما يمكنني فعله.
Merci quand même.|شكرًا على أي حال.
Désolé pour le retard.|أعتذر عن التأخير.
Excusez-moi de vous déranger.|عذرًا على إزعاجكم.
Je ne l’ai pas fait exprès.|لم أفعل ذلك عمدًا.
C’est ma faute.|هذا خطئي.
J’ai complètement oublié.|نسيت تمامًا.
Je me suis trompé de numéro.|أخطأت في الرقم.
Ça ne se reproduira plus.|لن يتكرر هذا.
Ce n’est pas grave.|لا بأس.
Ne t’en fais pas.|لا تقلق.
Ça arrive à tout le monde.|هذا يحدث للجميع.
Réagir à une nouvelle|التفاعل مع خبر
Ah bon ?|أحقًا؟
Tu plaisantes ?|هل تمزح؟
C’est pas vrai !|لا أصدّق!
Je n’en reviens pas.|لا أستطيع تصديق ما حدث.
Quelle bonne surprise !|يا لها من مفاجأة سارة!
C’est génial !|هذا رائع!
Tant mieux pour toi !|هذا خبر سارّ لك!
Tu l’as bien mérité.|لقد استحققت ذلك بجدارة.
Toutes mes félicitations !|أحرّ التهاني!
Ça me fait vraiment plaisir.|هذا يسعدني حقًا.
Quel soulagement !|يا لها من راحة!
C’est dommage.|هذا مؤسف.
C’est vraiment pas de chance.|هذا حقًا سوء حظ.
Je ne m’y attendais pas.|لم أكن أتوقع ذلك.
Ça ne m’étonne pas.|هذا لا يفاجئني.
Je m’en doutais.|كنت أتوقع ذلك.
Et alors, qu’est-ce qui s’est passé ?|وماذا حدث بعد ذلك؟
Comment tu l’as appris ?|كيف علمت بذلك؟
Ça s’est bien passé ?|هل سار الأمر على ما يرام؟
Tiens-moi au courant.|أبقني على اطلاع.
Donner son avis|إبداء الرأي
Tu en penses quoi ?|ما رأيك في ذلك؟
À mon avis, c’est trop tôt.|في رأيي، ما زال الوقت مبكرًا جدًا.
Je suis d’accord avec toi.|أوافقك الرأي.
Tu as tout à fait raison.|أنت محق تمامًا.
C’est exactement ça.|هذا بالضبط ما أعنيه.
Je pense la même chose.|هذا رأيي أيضًا.
Ça dépend des jours.|يختلف الأمر من يوم لآخر.
Je ne sais pas trop.|لست متأكدًا تمامًا.
Je n’en ai aucune idée.|ليست لديّ أدنى فكرة عن ذلك.
Je n’y avais pas pensé.|لم أفكر في ذلك من قبل.
C’est une bonne question.|هذا سؤال وجيه.
Je ne vois pas les choses comme ça.|لا أرى الأمور بهذه الطريقة.
Je ne suis pas d’accord.|لا أوافق.
Pas forcément.|ليس بالضرورة.
Ça n’a rien à voir.|لا علاقة لهذا بالأمر.
Tu exagères un peu.|أنت تبالغ قليلًا.
C’est toi qui vois.|القرار لك.
Comme tu veux.|كما تشاء.
Ça m’est égal.|الأمر سيّان عندي.
Ça vaut le coup.|الأمر يستحق العناء.
Mieux se comprendre|طلب التوضيح
Vous pouvez répéter, s’il vous plaît ?|هل يمكنكم التكرار من فضلكم؟
Tu peux parler moins vite ?|هل يمكنك التحدث ببطء أكثر؟
Je n’ai pas bien entendu.|لم أسمع جيدًا.
Je n’ai pas tout compris.|لم أفهم كل شيء.
Ça veut dire quoi ?|ماذا يعني هذا؟
Comment ça s’écrit ?|كيف تُكتب هذه الكلمة؟
Ça se prononce comment ?|كيف تُنطق هذه الكلمة؟
Comment on dit ça en français ?|كيف نقول هذا بالفرنسية؟
Tu peux me donner un exemple ?|هل يمكنك أن تعطيني مثالًا؟
Je cherche mes mots.|أحاول إيجاد الكلمات المناسبة.
J’ai le mot sur le bout de la langue.|الكلمة على طرف لساني.
Tu vois ce que je veux dire ?|هل تفهم ما أقصده؟
Je vois mieux maintenant.|فهمت بشكل أفضل الآن.
C’est plus clair comme ça.|الأمر أوضح هكذا.
Ce n’est pas ce que j’ai dit.|هذا ليس ما قلته.
Je me suis mal exprimé.|لم أُحسن التعبير.
Laisse-moi finir.|دعني أكمل.
Où est-ce qu’on en était ?|أين توقفنا؟
Je t’écoute.|أنا أستمع إليك.
Vas-y, raconte !|هيا، احكِ لي!
Organiser une sortie|تنظيم لقاء
Tu fais quoi ce soir ?|ماذا ستفعل هذا المساء؟
Tu es libre samedi ?|هل لديك وقت يوم السبت؟
Ça te dit de sortir ?|ما رأيك في أن نخرج؟
On se retrouve où ?|أين نلتقي؟
Vers quelle heure ?|في أي ساعة تقريبًا؟
Huit heures, ça te va ?|هل تناسبك الساعة الثامنة؟
Ça marche pour moi.|هذا يناسبني.
Je passe te prendre.|سأمرّ لآخذك معي.
Tu viens avec nous ?|هل ستأتي معنا؟
Qui d’autre sera là ?|من سيحضر أيضًا؟
Je peux venir avec un ami ?|هل يمكنني أن آتي مع صديق؟
J’apporte quelque chose ?|هل أحضر شيئًا معي؟
J’aurais bien aimé, mais je travaille.|كنت أودّ ذلك، لكنني أعمل.
J’ai déjà quelque chose de prévu.|لديّ خطط مسبقة.
On remet ça à demain ?|هل نؤجل ذلك إلى الغد؟
Ce sera pour une autre fois.|سنترك ذلك لمرة أخرى.
Je te confirme ça ce soir.|سأؤكد لك ذلك هذا المساء.
On fait comme ça.|اتفقنا على ذلك.
C’est toujours bon pour demain ?|هل ما زال موعد الغد قائمًا؟
J’ai hâte d’y être.|أتطلع إلى ذلك بشوق.
Se repérer dans le temps|الوقت والانتظار
Il est quelle heure ?|كم الساعة؟
Il est déjà midi.|حلّ الظهر بالفعل.
On a encore le temps.|لا يزال لدينا وقت.
On est en avance.|وصلنا قبل الموعد.
Je suis à la bourre.|أنا متأخر عن الموعد.
Dépêche-toi, on va être en retard !|أسرع، سنتأخر!
Attends-moi deux minutes.|انتظرني دقيقتين.
J’arrive tout de suite.|سآتي حالًا.
Je suis en route.|أنا في الطريق.
Je suis presque arrivé.|أوشكت على الوصول.
Je suis coincé dans les bouchons.|أنا عالق في ازدحام السير.
J’en ai pour cinq minutes.|سيستغرق الأمر مني خمس دقائق.
Tu en as pour longtemps ?|هل سيستغرق الأمر منك وقتًا طويلًا؟
Ça prend combien de temps ?|كم يستغرق ذلك؟
Ça fait une heure que j’attends.|أنتظر منذ ساعة.
Tu finis à quelle heure ?|في أي ساعة تنتهي؟
On y va ?|هل ننطلق؟
C’est maintenant ou jamais.|إما الآن وإما لن تتاح الفرصة مجددًا.
Rien ne presse.|لا داعي للعجلة.
Prends ton temps.|خذ وقتك.
Au téléphone|أثناء المكالمة
Allô, tu m’entends ?|ألو، هل تسمعني؟
Oui, je t’entends bien.|نعم، أسمعك جيدًا.
Ça coupe tout le temps.|الصوت يتقطع باستمرار.
Il n’y a pas de réseau ici.|لا توجد تغطية هنا.
Je te rappelle dans une minute.|سأعاود الاتصال بك بعد دقيقة.
Tu peux me rappeler plus tard ?|هل يمكنك معاودة الاتصال بي لاحقًا؟
Je suis en réunion.|أنا في اجتماع.
Je te dérange ?|هل أزعجك؟
C’est de la part de qui ?|من المتصل من فضلك؟
Ne quittez pas.|ابقوا على الخط.
Je vous le passe.|سأحوّلكم إليه.
Vous voulez laisser un message ?|هل تودون ترك رسالة؟
Il ne répond pas.|إنه لا يرد.
Je suis tombé sur sa messagerie.|حوّلتني المكالمة إلى بريده الصوتي.
Je n’ai plus de batterie.|نفد شحن هاتفي.
Tu as reçu mon message ?|هل تلقيت رسالتي؟
Je viens de voir ton appel.|رأيت للتو أنك اتصلت بي.
Envoie-moi ta position.|أرسل إليّ موقعك.
Je t’envoie ça tout de suite.|سأرسل لك ذلك حالًا.
On se rappelle demain.|لنتحدث هاتفيًا غدًا.
Exprimer un besoin ou une émotion|التعبير عن حاجة أو شعور
J’ai faim.|أنا جائع.
J’ai soif.|أنا عطشان.
J’ai un peu froid.|أشعر ببعض البرد.
Il fait trop chaud ici.|الحر شديد هنا.
J’ai sommeil.|أشعر بالنعاس.
Je suis crevé.|أنا مرهق جدًا.
J’ai mal à la tête.|أشعر بصداع.
Je ne me sens pas bien.|لا أشعر أنني بخير.
Ça va mieux ?|هل تشعر بتحسن؟
J’ai besoin de ton aide.|أحتاج إلى مساعدتك.
Qu’est-ce qui ne va pas ?|ما الخطب؟
Tu veux en parler ?|هل تريد التحدث عن الأمر؟
Je suis là pour toi.|أنا هنا من أجلك.
Ça va aller.|ستكون الأمور بخير.
Bon courage pour demain !|أتمنى لك التوفيق غدًا!
J’en ai marre.|لقد سئمت.
Ça m’énerve.|هذا يزعجني.
Tu me fais rire.|أنت تضحكني.
Tu me manques.|أشتاق إليك.
Je me sens beaucoup mieux.|أشعر بتحسن كبير.`);
const replies = rows(`Salut, Saif !|Je viens de commencer un nouveau travail.|Et la santé ?|Moi, ça va très bien.|On ne s’est pas parlé depuis janvier.|Quoi de neuf chez toi ?|Notre dernière rencontre remonte à deux ans.|Je passais dans le quartier.|Tu as quitté ton ancien travail, non ?|Chez moi, tout le monde va bien.|Je m’appelle Lina. Et toi ?|Et toi, comment tu t’appelles ?|Salut, tu te souviens de moi ?|Ton visage me dit quelque chose.|Tu as un petit accent.|Tu habites loin ?|Moi, je suis étudiant. Et toi ?|Tu attends depuis midi ?|Qui est la personne à côté de toi ?|Merci de nous recevoir !
Il se fait tard.|Tu as encore une minute ?|On continue cette discussion demain ?|On se retrouve cet après-midi.|J’arrive dans une minute.|Merci pour cette belle soirée.|Merci pour votre achat.|Je vais au théâtre ce soir.|Je vais me coucher.|On se retrouve lundi au bureau.|Je reprends le train pour Rabat.|Je retourne à la maison.|Je pars pour six mois.|Je pars en voiture.|Je t’écris en arrivant à Paris.|Je change d’école le mois prochain.|Je vais voir ma famille.|Je ne peux pas rester plus longtemps.|J’ai adoré cette visite.|Je déménage à l’étranger.
J’ai fini de porter tes cartons.|Je peux garder les enfants ce soir.|C’est réglé, tu n’as plus rien à faire.|On a préparé une surprise pour toi.|Sans toi, j’aurais raté mon train.|Merci pour le café !|Merci de m’avoir accompagné.|Merci de votre patience.|Merci d’avoir attendu avec moi.|Désolé, je ne peux pas t’aider.|On t’attend depuis vingt minutes.|Vous avez un instant ?|Tu m’as marché sur le pied !|Qui a oublié de fermer la porte ?|Tu devais m’appeler hier.|Il n’y a pas de Karim ici.|C’est la deuxième fois cette semaine.|Pardon, j’ai renversé un peu d’eau.|J’ai peur de ne pas y arriver.|J’ai oublié mon code, quelle honte !
Je pars vivre à Lyon.|Je viens de gagner une voiture !|On a gagné à la dernière seconde !|On a vendu mille billets en une minute !|Coucou, je suis de retour !|J’ai trouvé un travail !|Finalement, j’ai eu une place.|J’ai enfin eu ma promotion.|On va se marier !|Tout le monde a aimé ton gâteau.|On a retrouvé les clés !|Le spectacle est annulé.|Mon train est parti juste devant moi.|Ils m’ont choisi pour le poste.|Il a encore oublié son rendez-vous.|Ils préparent une fête en secret.|Soudain, la porte s’est ouverte.|Notre prof va changer d’école.|Je reviens de mon entretien.|J’attends encore leur réponse.
Voilà mon idée pour samedi.|On part à six heures ?|Je pense qu’il faut attendre.|Mieux vaut vérifier avant de payer.|Tu veux dire qu’il manque une page ?|Je trouve ce quartier agréable.|Tu rentres toujours tôt ?|Tu vas accepter leur offre ?|Où est passée la facture ?|On pourrait partager les frais.|Pourquoi les prix ont changé ?|Pour moi, il n’y a qu’une solution.|On devrait tout annuler.|Si ça coûte plus cher, c’est mieux ?|Tu dis ça parce que tu es fatigué ?|J’ai attendu au moins cent ans !|J’hésite entre ces deux vestes.|On mange ici ou dehors ?|Tu préfères le rouge ou le bleu ?|Le trajet est long, mais la vue est belle.
Le train part à vingt heures quinze.|Je vais te donner toutes les instructions.|Tu as entendu mon nom ?|Tu as compris les consignes ?|Il m’a dit que c’était facultatif.|Mon nom, c’est Lefèvre.|Je n’ai jamais vu ce mot.|Je connais le mot en arabe.|Cette règle est un peu compliquée.|Pourquoi tu hésites ?|Comment s’appelle cet outil déjà ?|Je voudrais que ça reste entre nous.|Je vais te faire un dessin.|J’ai reformulé la question.|Tu dis que je mens ?|Je pensais que tu voulais partir.|Mais attends, ce n’est pas vrai !|Reprenons après cette pause.|Je peux te parler un instant ?|J’ai une histoire incroyable !
J’ai deux places pour le concert.|Je prépare un petit repas samedi.|Il fait beau aujourd’hui.|On se voit en ville.|Je passe ce soir.|On dîne ensemble ?|Rendez-vous devant la gare à neuf heures.|Je n’ai pas de voiture.|On part à la plage.|Lina sera aussi de la partie.|Je t’invite à ma fête.|On fait un pique-nique dimanche.|Tu viens au cinéma demain ?|Tu es disponible ce soir ?|Il est tard pour commencer.|Désolé, je ne suis pas libre.|Tu peux venir samedi ou pas ?|Alors, on se rejoint à midi.|On avait prévu une balade demain.|Les vacances commencent lundi.
Mon téléphone est éteint.|C’est bientôt l’heure de manger ?|Le train part dans une heure.|La réunion commence dans vingt minutes.|Pourquoi tu cours ?|Je cherche encore mes affaires.|Je vais partir sans toi.|Le dîner est prêt !|Tu es déjà parti ?|Tu es encore loin ?|Pourquoi tu n’avances pas ?|Tu finis bientôt ?|Je peux t’attendre ici.|Il faut remplir tous ces papiers.|Tu attends depuis longtemps ?|On se voit après le travail ?|Tout le monde est prêt.|La dernière place est encore libre.|Je dois répondre tout de suite ?|Je suis désolé de te faire attendre.
Je viens de brancher mes écouteurs.|Tu m’entends maintenant ?|On peut continuer par téléphone ?|Pourquoi tu ne peux pas m’appeler ?|Je suis dans l’ascenseur.|Je ne peux pas parler maintenant.|Pourquoi tu parles tout bas ?|Salut, je t’appelle du bureau.|Je voudrais parler à Monsieur Martin.|Je peux parler à la directrice ?|Ton frère est là ?|Elle est absente pour le moment.|Tu as réussi à joindre Paul ?|Tu as pu lui parler ?|Pourquoi tu utilises mon téléphone ?|Je t’ai écrit ce matin.|J’ai essayé de te joindre.|Je ne trouve pas l’entrée.|Tu peux m’envoyer le document ?|On n’a pas le temps de tout dire.
On mange bientôt ?|Il reste de l’eau ?|Tu veux que je ferme la fenêtre ?|On ouvre un peu ?|Tu bâilles beaucoup.|Tu as travaillé toute la nuit ?|Pourquoi tu éteins la lumière ?|Tu veux rentrer ?|Tu avais mal ce matin.|Tu voulais me voir ?|Tu as l’air triste.|Je viens de recevoir une mauvaise nouvelle.|Je me sens seul.|J’ai peur pour mon entretien.|Je passe mon examen demain.|Encore une panne !|Le voisin fait du bruit tous les soirs.|Je vais te raconter une autre blague.|Ça fait des mois qu’on ne s’est pas vus.|Comment tu te sens après ta sieste ?`).flat();
const actions = rows(`À la maison|في المنزل
ouvrir la fenêtre|أفتح النافذة
fermer la porte|أغلق الباب
allumer la lumière|أشغّل الضوء
éteindre la télé|أطفئ التلفاز
baisser le son|أخفّض الصوت
monter le chauffage|أرفع درجة التدفئة
fermer les volets|أغلق مصاريع النوافذ
aérer la chambre|أهوّي الغرفة
ranger le salon|أرتّب غرفة الجلوس
faire le lit|أرتّب السرير
passer l’aspirateur|أكنس بالمكنسة الكهربائية
laver le sol|أغسل الأرضية
nettoyer la salle de bains|أنظّف الحمّام
sortir les poubelles|أُخرج القمامة
faire la lessive|أغسل الملابس
étendre le linge|أنشر الغسيل
plier les vêtements|أطوي الملابس
repasser la chemise|أكوي القميص
changer les draps|أغيّر أغطية السرير
arroser les plantes|أسقي النباتات
En cuisine|في المطبخ
préparer le petit déjeuner|أحضّر الفطور
faire du café|أحضّر القهوة
faire chauffer de l’eau|أسخّن بعض الماء
préparer le thé|أحضّر الشاي
couper le pain|أقطّع الخبز
laver les légumes|أغسل الخضروات
éplucher les pommes de terre|أقشّر البطاطس
préparer une salade|أحضّر سلطة
cuire le riz|أطهو الأرز
mettre la table|أجهّز المائدة
goûter la sauce|أتذوّق الصلصة
ajouter un peu de sel|أضيف قليلًا من الملح
réchauffer le dîner|أسخّن العشاء
sortir le gâteau du four|أُخرج الكعكة من الفرن
servir le dessert|أقدّم التحلية
garder le reste pour demain|أحتفظ بالباقي للغد
débarrasser la table|أرفع الأطباق عن المائدة
faire la vaisselle|أغسل الأطباق
vider le lave-vaisselle|أفرغ غسالة الأطباق
nettoyer le frigo|أنظّف الثلاجة
Courses|عند التسوق
faire les courses|أتسوّق لشراء الحاجيات
faire une liste|أكتب قائمة
acheter du pain|أشتري خبزًا
prendre du lait|أشتري بعض الحليب
passer à la boulangerie|أمرّ بالمخبز
acheter des fruits|أشتري فواكه
chercher une autre taille|أبحث عن مقاس آخر
essayer cette veste|أجرّب هذه السترة
regarder les prix|أطّلع على الأسعار
comparer les deux modèles|أقارن بين الطرازين
demander le prix|أسأل عن الثمن
profiter des soldes|أستفيد من التخفيضات
changer de couleur|أغيّر اللون
passer à la caisse|أتوجّه إلى صندوق الدفع
payer par carte|أدفع بالبطاقة
payer en espèces|أدفع نقدًا
garder le ticket de caisse|أحتفظ بإيصال الشراء
rapporter cet article|أعيد هذه السلعة إلى المتجر
demander un remboursement|أطلب استرداد المبلغ
récupérer la commande|أتسلّم الطلب
En ville|للتنقل في المدينة
prendre le bus|أستقلّ الحافلة
appeler un taxi|أطلب سيارة أجرة
prendre le métro|أستقلّ المترو
attendre le prochain train|أنتظر القطار التالي
changer de ligne|أغيّر الخط
descendre au prochain arrêt|أنزل في المحطة التالية
traverser la rue|أعبر الشارع
tourner à gauche|أنعطف يسارًا
continuer tout droit|أتابع السير في خط مستقيم
faire demi-tour|أعود أدراجي
passer par le centre-ville|أمرّ بوسط المدينة
éviter les bouchons|أتفادى الازدحام
chercher une place|أبحث عن مكان
garer la voiture|أركن السيارة
faire le plein|أملأ خزان الوقود
vérifier l’itinéraire|أتحقّق من مسار الرحلة
demander le chemin|أستفسر عن الطريق
rentrer à pied|أعود سيرًا على الأقدام
louer un vélo|أستأجر دراجة هوائية
prendre un raccourci|أسلك طريقًا مختصرًا
Voyage|في السفر
réserver un billet|أحجز تذكرة
vérifier les horaires|أتحقّق من المواعيد
changer la date du départ|أغيّر تاريخ المغادرة
annuler la réservation|ألغي الحجز
préparer la valise|أجهّز الحقيبة
imprimer les billets|أطبع التذاكر
prendre le premier train|أستقلّ أول قطار
arriver plus tôt|أصل في وقت أبكر
enregistrer les bagages|أسجّل الأمتعة
passer le contrôle|أمرّ بنقطة التفتيش
trouver la porte d’embarquement|أجد بوابة الصعود إلى الطائرة
changer de siège|أغيّر المقعد
récupérer les bagages|أستلم الأمتعة
changer de l’argent|أصرّف بعض النقود
louer une voiture|أستأجر سيارة
réserver une chambre|أحجز غرفة
laisser les valises à la réception|أترك الحقائب عند الاستقبال
prolonger le séjour|أمدّد الإقامة
rendre les clés|أعيد المفاتيح
reprendre la route|أستأنف الرحلة
Au travail|في العمل
commencer plus tôt|أبدأ في وقت أبكر
finir à cinq heures|أنتهي في الساعة الخامسة
travailler à distance|أعمل عن بُعد
prendre un jour de congé|آخذ يوم إجازة
demander une augmentation|أطلب زيادة في الراتب
changer de poste|أغيّر الوظيفة
envoyer un CV|أرسل سيرة ذاتية
préparer un entretien|أستعدّ لمقابلة
répondre aux clients|أردّ على الزبائن
rappeler le client|أعاود الاتصال بالزبون
organiser une réunion|أنظّم اجتماعًا
décaler le rendez-vous|أغيّر وقت الموعد
prévenir les collègues|أُبلغ الزملاء
préparer la présentation|أجهّز العرض
terminer le rapport|أنهي التقرير
vérifier les chiffres|أراجع الأرقام
corriger une erreur|أصحّح خطأً
respecter le délai|ألتزم بالمهلة المحددة
faire le point|أستعرض الوضع الحالي
faire une pause|آخذ استراحة
Études et français|في الدراسة وتعلّم الفرنسية
réviser la leçon|أراجع الدرس
faire les devoirs|أنجز الواجبات
lire le texte à voix haute|أقرأ النص بصوت مرتفع
relire la consigne|أعيد قراءة التعليمات
écouter le dialogue|أستمع إلى الحوار
répéter la phrase|أكرّر الجملة
noter les mots importants|أدوّن الكلمات المهمة
chercher la définition|أبحث عن التعريف
vérifier l’orthographe|أتحقّق من الإملاء
poser une question|أطرح سؤالًا
demander une explication|أطلب توضيحًا
donner un exemple|أعطي مثالًا
traduire ce passage|أترجم هذا المقطع
apprendre ce mot par cœur|أحفظ هذه الكلمة عن ظهر قلب
refaire l’exercice|أعيد التمرين
passer un examen|أجتاز اختبارًا
suivre un cours en ligne|أتابع درسًا عبر الإنترنت
parler en français|أتحدّث بالفرنسية
améliorer la prononciation|أحسّن النطق
pratiquer un peu chaque jour|أتدرّب قليلًا كل يوم
Téléphone et Internet|عند استخدام الهاتف والإنترنت
envoyer un message|أرسل رسالة
répondre au téléphone|أردّ على الهاتف
laisser un message vocal|أترك رسالة صوتية
passer un appel|أجري مكالمة
enregistrer le numéro|أحفظ الرقم
partager la photo|أشارك الصورة
envoyer le lien|أرسل الرابط
ouvrir la pièce jointe|أفتح المرفق
télécharger le fichier|أنزّل الملف
installer l’application|أثبّت التطبيق
faire la mise à jour|أجري التحديث
changer le mot de passe|أغيّر كلمة المرور
vérifier la connexion|أتحقّق من الاتصال
redémarrer le téléphone|أعيد تشغيل الهاتف
brancher le chargeur|أوصل الشاحن بالكهرباء
couper le micro|أكتم الميكروفون
activer la caméra|أشغّل الكاميرا
partager l’écran|أشارك الشاشة
sauvegarder les photos|أحفظ نسخة احتياطية من الصور
libérer de l’espace|أفرغ بعض المساحة
Démarches|لإنجاز المعاملات
prendre rendez-vous|أحجز موعدًا
confirmer le rendez-vous|أؤكّد الموعد
remplir le formulaire|أملأ الاستمارة
signer le document|أوقّع الوثيقة
faire une photocopie|أنسخ الوثيقة
envoyer le dossier|أرسل الملف
demander une attestation|أطلب شهادة
renouveler le passeport|أجدّد جواز السفر
changer l’adresse|أغيّر العنوان
mettre les informations à jour|أحدّث المعلومات
vérifier la date|أتحقّق من التاريخ
retirer de l’argent|أسحب بعض المال
ouvrir un compte|أفتح حسابًا
faire un virement|أجري تحويلًا مصرفيًا
payer la facture|أسدّد الفاتورة
demander un devis|أطلب عرض سعر
lire le contrat|أقرأ العقد
résilier l’abonnement|ألغي الاشتراك
poster la lettre|أرسل الرسالة بالبريد
récupérer le colis|أتسلّم الطرد
Famille et proches|مع العائلة والمقرّبين
appeler les parents|أتصل بالوالدين
rendre visite à mamie|أزور الجدّة
inviter les voisins|أدعو الجيران
organiser une fête|أنظّم حفلة
acheter un cadeau|أشتري هدية
choisir un prénom pour le bébé|أختار اسمًا للمولود
préparer le goûter|أحضّر وجبة خفيفة بعد الظهر
accompagner les enfants à l’école|أرافق الأطفال إلى المدرسة
aller chercher les enfants|أذهب لإحضار الأطفال
aider les enfants à faire leurs devoirs|أساعد الأطفال في إنجاز واجباتهم
lire une histoire|أقرأ قصة
coucher les enfants|أضع الأطفال في أسرّتهم للنوم
garder le bébé|أعتني بالرضيع
promener le chien|أصطحب الكلب في نزهة
donner à manger au chat|أقدّم الطعام للقط
prendre une photo de famille|ألتقط صورة عائلية
envoyer les invitations|أرسل الدعوات
prévenir tout le monde|أُخبر الجميع
passer du temps en famille|أقضي وقتًا مع العائلة
donner un coup de main|أقدّم يد المساعدة
Au café et au restaurant|في المقهى والمطعم
réserver une table|أحجز طاولة
manger en terrasse|أتناول الطعام في الشرفة الخارجية
changer de table|أنتقل إلى طاولة أخرى
demander la carte|أطلب قائمة الطعام
commander à boire|أطلب مشروبًا
prendre un café|أشرب قهوة
commander une pizza|أطلب بيتزا
prendre le plat du jour|أطلب طبق اليوم
goûter cette spécialité|أتذوّق هذا الطبق المميّز
partager une entrée|أتقاسم طبق مقبّلات
demander de l’eau|أطلب ماءً
prendre un dessert|أطلب تحلية
manger sur place|أتناول الطعام في المكان نفسه
commander un repas à emporter|أطلب وجبة لتناولها خارج المطعم
déjeuner dehors|أتناول الغداء خارج المنزل
inviter des amis à dîner|أدعو أصدقاء للعشاء
demander l’addition|أطلب الحساب
régler la note|أدفع الحساب
laisser un pourboire|أترك إكرامية
commander en ligne|أطلب عبر الإنترنت
Loisirs|في وقت الفراغ
aller au cinéma|أذهب إلى السينما
regarder un film|أشاهد فيلمًا
finir la série|أنهي مشاهدة المسلسل
écouter de la musique|أستمع إلى الموسيقى
lire un roman|أقرأ رواية
jouer au foot|ألعب كرة القدم
faire du sport|أمارس الرياضة
aller à la piscine|أذهب إلى المسبح
faire une balade|أتنزّه
sortir un peu|أخرج قليلًا
voir des amis|ألتقي بأصدقاء
visiter le musée|أزور المتحف
découvrir la ville|أستكشف المدينة
aller à la plage|أذهب إلى الشاطئ
faire un pique-nique|أتنزّه وأتناول الطعام في الهواء الطلق
passer la journée dehors|أقضي اليوم خارج البيت
prendre des photos|ألتقط صورًا
apprendre à nager|أتعلّم السباحة
essayer un nouveau restaurant|أجرّب مطعمًا جديدًا
rester à la maison|أبقى في المنزل
Vie quotidienne|في الحياة اليومية
dormir un peu|أنام قليلًا
prendre une douche|أستحمّ
changer de vêtements|أبدّل الملابس
boire un verre d’eau|أشرب كوب ماء
manger quelque chose|آكل شيئًا
prendre l’air|أستنشق بعض الهواء النقي
marcher un peu|أمشي قليلًا
faire une sieste|آخذ قيلولة
faire une pause de dix minutes|أستريح عشر دقائق
passer à la pharmacie|أمرّ بالصيدلية
voir un médecin|أراجع طبيبًا
prendre la température|أقيس درجة الحرارة
annuler la sortie|ألغي النزهة
rentrer plus tôt|أعود إلى البيت في وقت أبكر
acheter des lunettes|أشتري نظّارة
acheter du shampoing|أشتري شامبو
aller chez le coiffeur|أذهب إلى صالون الحلاقة
faire un peu de ménage|أقوم ببعض أعمال التنظيف
préparer les affaires pour demain|أجهّز الأغراض للغد
dormir plus longtemps|أنام مدة أطول
Logement et réparations|للسكن والإصلاحات
chercher un appartement|أبحث عن شقّة
visiter le logement|أعاين المسكن
contacter le propriétaire|أتصل بالمالك
payer le loyer|أدفع الإيجار
organiser le déménagement|أنظّم الانتقال إلى المسكن الجديد
faire les cartons|أوضّب الأغراض في الصناديق
monter les valises|أصعد بالحقائب
déplacer le canapé|أنقل الأريكة
monter le meuble|أركّب قطعة الأثاث
accrocher le tableau|أعلّق اللوحة
repeindre le mur|أعيد طلاء الجدار
changer l’ampoule|أغيّر المصباح الكهربائي
réparer la porte|أصلح الباب
appeler un plombier|أتصل بسبّاك
vérifier le compteur|أفحص العدّاد
faire réparer la machine|أطلب إصلاح الآلة
commander une nouvelle pièce|أطلب قطعة جديدة
mesurer la pièce|أقيس أبعاد الغرفة
installer les rideaux|أركّب الستائر
faire un double des clés|أصنع نسخة إضافية من المفاتيح
Décisions et échanges|لاتخاذ قرار أو مناقشة أمر
réfléchir un peu|أفكّر قليلًا
prendre une décision|أتّخذ قرارًا
changer de plan|أغيّر الخطّة
essayer autre chose|أجرّب شيئًا آخر
trouver une solution|أجد حلًا
régler le problème|أحلّ المشكلة
demander conseil|أطلب نصيحة
prendre le temps de réfléchir|أتمهّل للتفكير
parler au responsable|أتحدّث مع المسؤول
expliquer la situation|أشرح الوضع
dire la vérité|أقول الحقيقة
reconnaître cette erreur|أعترف بهذا الخطأ
demander de l’aide|أطلب المساعدة
proposer une autre date|أقترح تاريخًا آخر
attendre la réponse|أنتظر الردّ
vérifier avant de répondre|أتحقّق قبل الردّ
recommencer depuis le début|أبدأ من جديد
passer à autre chose|أنتقل إلى أمر آخر
changer de sujet|أغيّر الموضوع
en parler à quelqu’un|أتحدّث عن ذلك مع شخص ما`);
const patterns = rows(`Je vais ~.|س@.|Annoncer une intention|الإعلان عن نية
Je dois ~.|عليّ أن @.|Indiquer une obligation|التعبير عن واجب
Je voudrais ~.|أودّ أن @.|Exprimer un souhait poliment|التعبير عن رغبة بأدب
Je peux ~ ?|هل يمكنني أن @؟|Demander la permission|طلب الإذن
Je préfère ~.|أفضّل أن @.|Indiquer une préférence|تحديد تفضيل
J’aimerais bien ~.|أرغب كثيرًا في أن @.|Exprimer une envie|التعبير عن رغبة
Je n’ai pas le temps de ~.|ليس لديّ وقت كي @.|Expliquer son manque de temps|توضيح ضيق الوقت
Je suis censé ~.|من المفترض أن @.|Dire ce qui est attendu|توضيح ما هو متوقع
J’ai prévu de ~.|أخطّط لأن @.|Parler d’un projet|التحدث عن خطة
Je ferais mieux de ~.|من الأفضل لي أن @.|Envisager une meilleure option|التفكير في خيار أفضل
Je voulais juste ~.|كنت أريد فقط أن @.|Préciser son intention|توضيح القصد
Je n’ai pas envie de ~.|لا أرغب في أن @.|Dire ce qu’on ne souhaite pas|التعبير عن عدم الرغبة
Tu peux ~ ?|هل يمكنك أن #؟|Demander un service|طلب خدمة
Tu veux ~ ?|هل تريد أن #؟|S’informer d’une envie|السؤال عن الرغبة
Tu vas ~ ?|هل س#؟|Vérifier une intention|الاستفسار عن النية
Tu as le temps de ~ ?|هل لديك وقت كي #؟|Vérifier la disponibilité|السؤال عن توفر الوقت
Tu comptes ~ ?|هل تنوي أن #؟|Interroger sur un projet|السؤال عن خطة
Tu préfères ~ ?|هل تفضّل أن #؟|Demander une préférence|السؤال عن التفضيل
Tu pourrais ~ ?|هل بإمكانك أن #؟|Faire une demande polie|تقديم طلب بأدب
Tu as pensé à ~ ?|هل فكّرت في أن #؟|Faire un rappel|التذكير بأمر
Tu as besoin de ~ ?|هل تحتاج إلى أن #؟|Vérifier un besoin|الاستفسار عن حاجة
Tu as envie de ~ ?|هل ترغب في أن #؟|S’informer d’un désir|السؤال عن رغبة
Tu dois vraiment ~ ?|هل عليك حقًا أن #؟|Vérifier la nécessité|التحقق من الضرورة
Tu es sûr de vouloir ~ ?|هل أنت متأكد من أنك تريد أن #؟|Demander confirmation|طلب التأكيد
On va ~ ?|هل س%؟|Vérifier un projet commun|الاستفسار عن خطة مشتركة
On peut ~ ?|هل يمكننا أن %؟|Vérifier une possibilité|الاستفسار عن إمكانية
On devrait ~.|ينبغي أن %.|Donner un avis|إبداء رأي
On pourrait ~.|يمكننا أن %.|Suggérer une option|اقتراح خيار
On a le temps de ~ ?|هل لدينا وقت كي %؟|Vérifier le temps disponible|التحقق من الوقت المتاح
On ferait mieux de ~.|من الأفضل أن %.|Conseiller une action|تقديم نصيحة
On a décidé de ~.|قرّرنا أن %.|Annoncer une décision|الإعلان عن قرار
On pensait ~.|كنّا نفكّر في أن %.|Évoquer une idée|ذكر فكرة
On doit encore ~.|ما زال علينا أن %.|Rappeler une tâche|التذكير بمهمة
On a vraiment besoin de ~ ?|هل نحتاج فعلًا إلى أن %؟|Vérifier un besoin|التحقق من الحاجة
On va devoir ~.|سيكون علينا أن %.|Anticiper une obligation|توقّع ضرورة القيام بشيء
On est obligés de ~ ?|هل نحن مضطرون إلى أن %؟|Questionner une obligation|السؤال عن ضرورة
J’hésite à ~.|أتردّد في أن @.|Exprimer un doute|التعبير عن الشك
Je vais peut-être ~.|قد @.|Évoquer une possibilité|ذكر احتمال
Je n’arrive pas à ~.|لا أستطيع أن @.|Exprimer une difficulté|التعبير عن صعوبة
J’ai décidé de ~.|قرّرت أن @.|Annoncer un choix|الإعلان عن اختيار
Je compte ~.|أنوي أن @.|Présenter un projet|عرض خطة
Je peux déjà ~ ?|هل يمكنني أن @ من الآن؟|Vérifier si c’est le moment|الاستفسار عن التوقيت
Je me demande si je devrais ~.|أتساءل إن كان عليّ أن @.|Exprimer une hésitation|التعبير عن تردّد
Tu devrais peut-être ~.|ربما عليك أن #.|Donner un conseil|تقديم نصيحة
Tu es prêt à ~ ?|هل أنت مستعدّ لأن #؟|Vérifier si la personne est prête|السؤال عن الاستعداد
Tu pourrais peut-être ~.|ربما يمكنك أن #.|Suggérer une possibilité|اقتراح إمكانية
Pourquoi tu veux ~ ?|لماذا تريد أن #؟|Demander la raison|السؤال عن السبب
Quand est-ce que tu vas ~ ?|متى س#؟|Demander quand|السؤال عن الموعد
Tu veux toujours ~ ?|هل ما زلت تريد أن #؟|Confirmer une envie|التأكد من رغبة
Ça te dit de ~ ?|هل يروق لك أن #؟|Proposer une activité|اقتراح نشاط
Tu as prévu de ~ ?|هل تخطّط لأن #؟|Vérifier un projet|السؤال عن خطة
Il vaut mieux ~.|من المستحسن أن %.|Recommander une action|اقتراح تصرّف أفضل
Il faudrait ~.|ينبغي لنا أن %.|Suggérer une action nécessaire|اقتراح عمل ضروري
C’est le moment de ~.|حان الوقت لكي %.|Indiquer le bon moment|تحديد الوقت المناسب
Pourquoi ne pas ~ ?|لماذا لا %؟|Faire une suggestion|تقديم اقتراح
Il est encore possible de ~.|ما زال بإمكاننا أن %.|Évoquer une possibilité|ذكر إمكانية متاحة
C’est trop tard pour ~ ?|هل فات الأوان على أن %؟|Vérifier un délai|السؤال عن فوات الأوان
Il est temps de ~.|حان الوقت لأن %.|Indiquer qu’il faut agir|الإشارة إلى وقت العمل
Vous pensez qu’on peut ~ ?|هل تظنّون أن بإمكاننا أن %؟|Proposer avec prudence|تقديم اقتراح بتحفّظ
On a prévu de ~.|نخطّط لأن %.|Décrire un projet commun|وصف خطة مشتركة`);
const situations = rows(`Se repérer en ville|للسؤال عن مكان في المدينة
la gare|محطة القطار
la station de métro|محطة المترو
l’arrêt de bus|موقف الحافلة
l’aéroport|المطار
la gare routière|محطة الحافلات
le parking|موقف السيارات
la station de taxis|موقف سيارات الأجرة
le centre commercial|المركز التجاري
la poste|مكتب البريد
la mairie|مقر البلدية
la banque|البنك
le marché|السوق
le supermarché|السوبرماركت
la boulangerie|المخبز
la pharmacie|الصيدلية
l’hôpital|المستشفى
le cabinet du médecin|عيادة الطبيب
le commissariat|مركز الشرطة
la bibliothèque|المكتبة
l’université|الجامعة
l’école|المدرسة
le stade|الملعب
le musée|المتحف
le parc|المنتزه
la plage|الشاطئ
Trouver son chemin|للاهتداء إلى الطريق
la sortie|المخرج
l’entrée principale|المدخل الرئيسي
la réception|مكتب الاستقبال
l’ascenseur|المصعد
l’escalier|الدرج
la salle d’attente|قاعة الانتظار
le guichet|الشبّاك
la caisse|صندوق الدفع
le rayon des fruits et légumes|قسم الفواكه والخضروات
les cabines d’essayage|غرف قياس الملابس
les toilettes|دورات المياه
le distributeur de billets|الصرّاف الآلي
la salle de réunion|قاعة الاجتماعات
le bureau du directeur|مكتب المدير
la cantine|المطعم المدرسي
la cour|الساحة
la salle de sport|الصالة الرياضية
la piscine|المسبح
le restaurant de l’hôtel|مطعم الفندق
le quai numéro deux|الرصيف رقم اثنين
la porte d’embarquement|بوابة الصعود إلى الطائرة
le service des objets trouvés|مكتب المفقودات
le point de rendez-vous|نقطة اللقاء
la sortie de secours|مخرج الطوارئ
le comptoir d’information|مكتب الاستعلامات
Objets personnels|عند البحث عن الأغراض الشخصية
mon téléphone|هاتفي
mes clés|مفاتيحي
mon portefeuille|محفظتي
mon sac|حقيبتي
mes lunettes|نظّارتي
ma montre|ساعتي
mes écouteurs|سمّاعاتي
mon chargeur|شاحني
mon ordinateur|حاسوبي
ma tablette|جهازي اللوحي
mon passeport|جواز سفري
ma carte d’identité|بطاقة هويتي
mon permis de conduire|رخصة قيادتي
ma carte bancaire|بطاقتي البنكية
mon billet de train|تذكرة القطار الخاصة بي
mon badge|شارة التعريف الخاصة بي
ma valise|حقيبة سفري
mon parapluie|مظلّتي
ma veste|سترتي
mon manteau|معطفي
mes chaussures|حذائي
mes gants|قفّازيّ
mon cahier|دفتري
mon stylo|قلمي
mes papiers|أوراقي
Objets du quotidien|عند استعمال الأشياء اليومية
la télécommande|جهاز التحكّم
le câble|الكابل
les piles|البطاريات
la lampe|المصباح
les ciseaux|المقصّ
le ruban adhésif|الشريط اللاصق
la boîte à outils|صندوق الأدوات
le mètre|شريط القياس
les mouchoirs|المناديل
la serviette|المنشفة
le savon|الصابون
la brosse|الفرشاة
la couverture|البطانية
l’oreiller|الوسادة
le panier|السلّة
le sac de courses|حقيبة التسوّق
la bouteille d’eau|زجاجة الماء
les verres|كؤوس الشرب
les assiettes|الأطباق
les couverts|أدوات المائدة
la poêle|المقلاة
la casserole|القِدر
la boîte de thé|علبة الشاي
le paquet de café|عبوة القهوة
le plateau|الصينية
Fixer un moment|لتحديد وقت
demain matin|صباح الغد
ce soir|هذا المساء
cet après-midi|بعد ظهر اليوم
demain soir|مساء الغد
après-demain|بعد غد
lundi prochain|يوم الاثنين المقبل
mardi matin|صباح الثلاثاء
mercredi après-midi|بعد ظهر الأربعاء
jeudi soir|مساء الخميس
vendredi midi|ظهر الجمعة
samedi soir|مساء السبت
dimanche matin|صباح الأحد
ce week-end|في عطلة نهاية هذا الأسبوع
la semaine prochaine|الأسبوع المقبل
à la fin du mois|في نهاية الشهر
dans dix minutes|بعد عشر دقائق
dans une demi-heure|بعد نصف ساعة
dans une heure|بعد ساعة
vers midi|قرابة الظهر
à huit heures|في الساعة الثامنة
après le déjeuner|بعد الغداء
avant le dîner|قبل العشاء
après le travail|بعد العمل
pendant la pause|أثناء الاستراحة
après la réunion|بعد الاجتماع
Signaler un problème|للإبلاغ عن مشكلة
la connexion Internet|الاتصال بالإنترنت
le réseau|الشبكة
le Wi-Fi|الواي فاي
le site|الموقع الإلكتروني
l’application|التطبيق
le paiement|الدفع
la livraison|التوصيل
la commande|الطلب
la réservation|الحجز
la facture|الفاتورة
le contrat|العقد
le dossier|الملف
mon compte|حسابي
mon abonnement|اشتراكي
mon mot de passe|كلمة مروري
l’imprimante|الطابعة
le micro|الميكروفون
la caméra|الكاميرا
l’écran|الشاشة
la batterie|البطارية
la climatisation|التكييف
le chauffage|التدفئة
l’eau chaude|الماء الساخن
la serrure|القفل
la machine à laver|غسالة الملابس
Partager une impression|للتعبير عن انطباع
ce film|هذا الفيلم
cette série|هذا المسلسل
cette chanson|هذه الأغنية
ce livre|هذا الكتاب
cette histoire|هذه القصة
cette émission|هذا البرنامج
cette vidéo|هذا الفيديو
cette photo|هذه الصورة
ce dessin|هذا الرسم
cette couleur|هذا اللون
ce style|هذا الأسلوب
cette tenue|هذا الزي
cette idée|هذه الفكرة
cette proposition|هذا الاقتراح
cette méthode|هذه الطريقة
ce projet|هذا المشروع
ce cours|هذا الدرس
cette activité|هذا النشاط
ce jeu|هذه اللعبة
ce quartier|هذا الحي
cet endroit|هذا المكان
cette ville|هذه المدينة
ce restaurant|هذا المطعم
ce plat|هذا الطبق
ce dessert|هذه التحلية`);
const formats = `Où est ~ ?|أين ~؟
Je cherche ~.|أبحث عن ~.
C’est par là, ~ ?|هل ~ في هذا الاتجاه؟
Vous savez où se trouve ~ ?|هل تعرفون مكان ~؟
C’est loin d’ici, ~ ?|هل المسافة من هنا إلى ~ طويلة؟
Comment je fais pour aller à ~ ?|كيف أصل إلى ~؟
Je ne trouve pas ~.|لا أجد ~.
On se retrouve devant ~ ?|هل نلتقي أمام ~؟
Vous pouvez m’indiquer ~ ?|هل يمكنكم أن تدلّوني على ~؟
Je dois aller à ~.|عليّ الذهاب إلى ~.
On est près de ~ ?|هل نحن بالقرب من ~؟
Je suis juste devant ~.|أنا أمام ~ مباشرة.
C’est bien ici, ~ ?|هل هذا هو مكان ~ فعلًا؟
On vient de passer devant ~.|مررنا للتوّ أمام ~.
Je t’attends devant ~.|أنتظرك أمام ~.
Il faut tourner avant ~ ?|هل علينا أن ننعطف قبل ~؟
-
Tu as vu ~ ?|هل رأيت ~؟
Je ne retrouve plus ~.|لم أعد أجد ~.
Tu sais où j’ai mis ~ ?|هل تعرف أين وضعتُ ~؟
Je crois que j’ai oublié ~.|أظنّ أنني نسيت ~.
Tu peux me passer ~ ?|هل يمكنك أن تناولني ~؟
J’ai besoin de ~.|أحتاج إلى ~.
Tu as pris ~ ?|هل أخذتَ ~؟
Attends, je vais chercher ~.|انتظر، سأذهب لإحضار ~.
J’ai laissé ~ à la maison.|تركتُ ~ في المنزل.
Tu peux me rapporter ~ ?|هل يمكنك أن تعيد إليّ ~؟
Je vais prendre ~.|سآخذ ~.
Tu peux apporter ~ ?|هل يمكنك إحضار ~؟
Je cherche ~ partout.|أبحث عن ~ في كل مكان.
N’oublie pas ~ !|لا تنسَ ~!
Tu as pensé à prendre ~ ?|هل تذكّرت أن تأخذ ~؟
Où est-ce que tu as mis ~ ?|أين وضعتَ ~؟
-
On se voit ~ ?|هل نلتقي ~؟
Je te rappelle ~.|سأعاود الاتصال بك ~.
Je passe ~.|سأمرّ ~.
Tu es disponible ~ ?|هل أنت متفرّغ ~؟
Je te donne ma réponse ~.|سأعطيك جوابي ~.
Tu peux venir ~ ?|هل يمكنك أن تأتي ~؟
On en reparle ~ ?|هل نعود للحديث عن ذلك ~؟
Je serai là ~.|سأكون هناك ~.
On fait ça ~ ?|هل نفعل ذلك ~؟
Ça t’arrange si je viens ~ ?|هل يناسبك أن آتي ~؟
Je ne suis pas libre ~.|لست متفرّغًا ~.
On peut se téléphoner ~ ?|هل يمكننا التحدث هاتفيًا ~؟
Je t’envoie les détails ~.|سأرسل لك التفاصيل ~.
Tu seras chez toi ~ ?|هل ستكون في البيت ~؟
Je préfère venir ~.|أفضّل أن آتي ~.
Je peux passer te voir ~ ?|هل يمكنني أن أمرّ لزيارتك ~؟
-
J’ai un problème avec ~.|لديّ مشكلة في ~.
Il y a encore un souci avec ~ ?|هل ما زالت هناك مشكلة في ~؟
Vous pouvez vérifier ~ ?|هل يمكنكم التحقّق من ~؟
Tout va bien avec ~ ?|هل كل شيء على ما يرام بخصوص ~؟
Je vous appelle au sujet de ~.|أتصل بكم بخصوص ~.
On a réglé le problème avec ~.|حللنا المشكلة المتعلّقة بموضوع ~.
Tu peux vérifier ~ avant de partir ?|هل يمكنك التحقّق من ~ قبل المغادرة؟
Je voudrais signaler un problème avec ~.|أودّ الإبلاغ عن مشكلة في ~.
C’est à cause de ~ ?|هل هذا بسبب ~؟
Vous avez des nouvelles au sujet de ~ ?|هل لديكم أخبار بخصوص ~؟
On a eu un souci avec ~ hier.|واجهتنا مشكلة في ~ أمس.
Je vais vérifier ~ tout de suite.|سأتحقّق من ~ فورًا.
Pour ~, je dois contacter qui ?|بمن يجب أن أتصل بخصوص ~؟
Qu’est-ce qui se passe avec ~ ?|ما الذي يحدث بخصوص ~؟
Je n’ai pas de problème avec ~.|لا أواجه أيّ مشكلة في ~.
Tu as aussi des problèmes avec ~ ?|هل تواجه أنت أيضًا مشاكل في ~؟
-
Tu aimes bien ~ ?|هل تحبّ ~؟
J’adore ~ !|أحبّ ~ كثيرًا!
Tu penses quoi de ~ ?|ما رأيك في ~؟
Je n’aime pas trop ~.|لا أحبّ ~ كثيرًا.
Tu connais ~ ?|هل تعرف ~؟
Je préfère ~.|أفضّل ~.
Tu as aimé ~ ?|هل أحببتَ ~؟
Je me souviens de ~.|أتذكّر ~.
Je ne connaissais pas ~.|لم أكن أعرف ~.
Pourquoi tu aimes ~ ?|لماذا تحبّ ~؟
On m’a parlé de ~.|حدّثوني عن ~.
Pourquoi tu as choisi ~ ?|لماذا اخترتَ ~؟
J’ai beaucoup aimé ~.|أحببتُ ~ كثيرًا.
Je voulais te parler de ~.|أردت أن أحدّثك عن ~.
Tu te souviens de ~ ?|هل تتذكّر ~؟
Je ne suis pas fan de ~.|لست من محبّي ~.`.split("\n-\n").map(rows);

function joinFrench(pattern, value) {
  return pattern.replace("~", value)
    .replace(/ de (?=[aâeéèêiou])/u, " d’")
    .replace(" à le ", " au ").replace(" à les ", " aux ")
    .replace(" de le ", " du ").replace(" de les ", " des ")
    .replace("Où est les ", "Où sont les ")
    .replace("où se trouve les ", "où se trouvent les ");
}
function conjugate(verb, pattern) {
  const prefix = pattern.includes("#") ? "ت" : pattern.includes("%") ? "ن" : "أ";
  const form = prefix === "أ" ? verb : prefix + verb.replace(/^أ/, "").replace(/^آ/, "أ");
  return pattern.replace(/[@#%]/, form);
}
function select(pool, n, seed) {
  const choices = [...pool];
  for (let i = choices.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices.slice(0,n);
}
const range = (start, end) => Array.from({length:end-start}, (_,i) => start+i);
function build() {
  const result = [];
  function add(topic, front, back, model, explanation, usage = topic) {
    const notes = ["Contexte d’utilisation", ...usage, "Construction de la phrase · بناء الجملة", model].join("\n\n");
    result.push({ topic: topic[0], front, back, notes, ...explanation });
  }
  // Interleave topics so each page has a mix of conversational situations.
  for (let i=0;i<20;i++) {
    for (let t=0;t<10;t++) {
      const [fr,ar] = expressions[t*21+i+1];
      const topic = expressions[t*21];
      const cue = replies[t*20+i];
      add(topic,fr,ar,"— "+cue+"\n— "+fr, {
        usage: `تُستعمل في سياق ${topic[1]}.`,
        how: `يمكن استخدامها في حوار كهذا: «${cue}» — «${fr}»`,
      });
    }
  }
  const batches = [];
  for (let i=0;i<300;i++) {
    const topic = actions[Math.floor(i/20)*21];
    const [fr, ar] = actions[Math.floor(i/20)*21+i%20+1];
    const seed = (i+1)*7919;
    const personal = [43,44,45,46,47,50];
    const shared = [51,52,53,54,55,56,57,58,59];
    if ([11,12].includes(Math.floor(i/20))) personal.push(49);
    const indices = [
      ...select([...range(0,12),36,37,38,39,40,41,42],3,seed),
      ...select([...range(12,24),...personal],3,seed+15731),
      ...select([...range(24,36),...shared],2,seed+41537)
    ];
    batches.push(indices.map(k => () => {
      const [form,arabic,use,meaning] = patterns[k];
      const pattern = form.replace("~", "[infinitif]");
      add(topic,joinFrench(form,fr),conjugate(ar,arabic), pattern+"\n→ "+fr, {
        frame: pattern,
        usage: `تُستعمل من أجل ${meaning}. السياق: ${topic[1]}.`,
        how: `ضع مصدر الفعل المناسب في موضع [infinitif]. الصيغة: ${pattern}`,
      }, [topic[0]+" · "+use,topic[1]+" · "+meaning]);
    }));
  }
  for (let i=0;i<175;i++) {
    const t = Math.floor(i/25);
    const topic = situations[t*26];
    const [fr,ar] = situations[t*26+i%25+1];
    const group = [0,0,1,1,2,3,4][t];
    const choices = formats[group].filter((_,k) => {
      if(group===0 && t===1 && [7,13,14,15].includes(k)) return false;
      if(group===1 && t===2 && k===11) return false;
      if(group===4 && [9,15,16].includes(i%25) && k===11) return false;
      return true;
    });
    batches.push(select(choices,8,12347*(i+1)).map(([form,arabic]) => () => {
      const label = ["lieu","objet","moment","sujet","nom"][group];
      const pattern = form.replace("~", "["+label+"]");
      const slots = ["اسم مكان", "اسم شيء", "تعبير عن الوقت", "عبارة تدلّ على الموضوع", "اسم أو عبارة اسمية"];
      add(topic,joinFrench(form,fr),arabic.replace("~",ar), pattern+"\n→ "+fr, {
        frame: pattern,
        usage: `تُستعمل ${topic[1]}.`,
        how: `استبدل الجزء بين المعقوفين بـ${slots[group]} يناسب الموقف. الصيغة: ${pattern}`,
      });
    }));
  }
  for(let pass=0;pass<8;pass++) {
    for(const batch of select(batches,batches.length,9871+pass)) batch[pass]();
  }
  return result;
}
export const models = build();

export { searchKey } from "./chunk-text.mjs";
