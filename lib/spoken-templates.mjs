// One authored construction per row. The marker starts the replaceable span.
// # ends it before a fixed suffix. Otherwise it extends to the final punctuation.
const source = `Situer une action dans le temps
Je viens de *rentrer.|عدت للتو إلى البيت.
Je suis en train de *cuisiner.|أنا بصدد الطهي.
Je suis sur le point de *partir.|أنا على وشك المغادرة.
J’allais justement *t’appeler.|كنت على وشك الاتصال بك بالضبط.
Je venais à peine de *m’endormir.|كنت قد غفوت للتو.
Ça fait ~deux ans# que j’habite ici.|أسكن هنا منذ سنتين.
C’est la deuxième fois en ~un mois# que ça arrive.|هذه ثاني مرة يحدث فيها هذا خلال شهر.
Depuis quand tu =travailles ici ?|منذ متى تعمل هنا؟
Ça remonte à +mon enfance.|يعود ذلك إلى طفولتي.
À l’époque où =je vivais seul#, je sortais beaucoup.|حين كنت أعيش وحدي كنت أخرج كثيرًا.
La dernière fois que =je l’ai vu#, il allait bien.|آخر مرة رأيته فيها كان بخير.
C’est la première fois que =je viens ici.|هذه أول مرة آتي فيها إلى هنا.
Ça faisait longtemps que =je voulais te voir.|كنت أود رؤيتك منذ زمن.
Je n’ai plus de nouvelles de Paul depuis +la rentrée.|انقطعت أخبار بول عني منذ بداية العام الدراسي.
Je ne l’ai pas revu depuis que =j’ai changé de travail.|لم أره مجددًا منذ أن غيرت عملي.
Je travaille ici depuis ~six mois.|أعمل هنا منذ ستة أشهر.
J’ai vécu là-bas pendant ~un an.|عشت هناك سنة.
J’en ai eu pour ~deux heures.|استغرق الأمر مني ساعتين.
Il m’a fallu ~trois jours# pour comprendre.|احتجت إلى ثلاثة أيام لأفهم.
J’ai mis ~une heure# à finir.|استغرقت ساعة لأنتهي.
Le temps de *me changer# et j’arrive.|أبدّل ملابسي وآتي فورًا.
Dès que =je peux#, je passe.|سأمر بمجرد أن أستطيع.
Aussitôt que =tu arrives#, appelle-moi.|اتصل بي فور وصولك.
Quand =tu auras fini#, préviens-moi.|أخبرني عندما تنتهي.
Une fois que =tout est prêt#, on commence.|نبدأ بمجرد أن يصبح كل شيء جاهزًا.
En attendant de *partir#, je lis.|أقرأ ريثما أغادر.
D’ici à ce que ^tu reviennes#, j’aurai fini.|بحلول وقت عودتك سأكون قد انتهيت.
Avant de *sortir#, ferme à clé.|أقفل الباب بالمفتاح قبل الخروج.
Après avoir ~mangé#, je marche un peu.|أمشي قليلًا بعد الأكل.
Après être ~rentré#, je me suis reposé.|استرحت بعد عودتي.
Au moment où =je sortais#, il a appelé.|اتصل لحظة خروجي.
Juste avant que ^tu partes#, j’ai une question.|لدي سؤال قبل أن تغادر مباشرة.
Pendant que =tu dors#, je travaille.|أعمل بينما تنام.
Tant que =tu es là#, reste dîner.|ما دمت هنا فابق للعشاء.
Chaque fois que =je passe#, c’est fermé.|كلما مررت وجدته مغلقًا.
À partir de ~demain#, ça change.|سيتغير الأمر ابتداء من الغد.
D’ici ~jeudi#, ce sera prêt.|سيكون جاهزًا بحلول الخميس.
Au plus tard ~vendredi#, je te réponds.|سأرد عليك يوم الجمعة على أبعد تقدير.
Pas avant ~lundi#, ça te va ?|ليس قبل الاثنين، هل يناسبك ذلك؟
Il reste ~dix minutes# avant le départ.|بقيت عشر دقائق على المغادرة.
Il est presque ~minuit.|اقترب منتصف الليل.
Il est un peu tôt pour *juger.|ما زال من المبكر قليلًا الحكم.
Je n’ai pas encore ~fini.|لم أنته بعد.
J’ai déjà ~répondu.|لقد رددت بالفعل.
Je n’ai toujours pas ~reçu de réponse.|ما زلت لم أتلق ردًا.
Je ne fais plus +ce genre de choses.|لم أعد أفعل هذا النوع من الأشياء.
Ça date de +mes années de lycée.|يعود ذلك إلى سنوات الثانوية.
Jusqu’à quand tu =restes à Paris ?|إلى متى ستبقى في باريس؟
Combien de temps ça fait que =vous êtes mariés ?|منذ متى وأنتما متزوجان؟
Voilà bientôt ~un an# que ça dure.|قارب هذا الأمر على الاستمرار سنة.

Habitudes et changements
J’ai l’habitude de *me lever tôt.|اعتدت الاستيقاظ مبكرًا.
J’ai tendance à *parler vite.|أميل إلى الكلام بسرعة.
Il m’arrive de *travailler le dimanche.|أعمل أحيانًا أيام الأحد.
J’ai beau *chercher#, je ne trouve rien.|مهما بحثت لا أجد شيئًا.
Je passe mon temps à *courir.|أقضي وقتي كله في الركض.
Je n’arrête pas de *tousser.|لا أتوقف عن السعال.
Je ne fais que *répéter ce qu’il dit.|لا أفعل سوى تكرار كلامه.
Je fais en sorte de *rester calme.|أحرص على البقاء هادئًا.
Je prends le temps de *lire.|أخصص وقتًا للقراءة.
Je me débrouille pour *arriver à l’heure.|أدبّر أمري لأصل في الموعد.
Je commence à *comprendre.|بدأت أفهم.
Je me mets à *courir.|أشرع في الركض.
Je me suis lancé dans +la photo.|بدأت أخوض مجال التصوير.
J’ai arrêté de *fumer.|أقلعت عن التدخين.
J’ai fini de *ranger.|انتهيت من الترتيب.
J’ai fini par *accepter.|وافقت في نهاية المطاف.
Je continue à *chercher.|أواصل البحث.
Je me remets à *courir.|أعود لممارسة الركض.
J’ai repris +le sport.|عدت لممارسة الرياضة.
J’ai laissé tomber l’idée de *déménager.|تخليت عن فكرة الانتقال.
Je me suis habitué à *vivre ici.|اعتدت العيش هنا.
J’ai du mal à *me concentrer.|أجد صعوبة في التركيز.
Je m’y prends ~à l’avance.|أستعد لذلك مسبقًا.
D’habitude, =je rentre à pied.|عادة أعود سيرًا.
En général, =on mange ensemble.|عمومًا نأكل معًا.
La plupart du temps, =je suis seul.|أكون وحدي معظم الوقت.
De temps en temps, =je sors le soir.|أخرج مساء من حين لآخر.
Il ne se passe pas un jour sans que ^je pense à toi.|لا يمر يوم دون أن أفكر فيك.
Une fois par ~semaine#, je fais du vélo.|أركب الدراجة مرة في الأسبوع.
Tous les ~deux jours#, je l’appelle.|أتصل به كل يومين.
Un ~week-end# sur deux, je travaille.|أعمل في عطلة نهاية أسبوع من كل عطلتين.
Ces derniers temps, =je dors mal.|أنام بشكل سيئ في الآونة الأخيرة.
En ce moment, =je lis beaucoup.|أقرأ كثيرًا حاليًا.
Avant, je ~sortais plus souvent.|كنت أخرج أكثر في السابق.
Maintenant que =je travaille#, je sors moins.|الآن وقد بدأت العمل أخرج أقل.
Depuis que =j’ai déménagé#, je marche plus.|منذ أن انتقلت صرت أمشي أكثر.
Je suis de plus en plus ~occupé.|يزداد انشغالي يومًا بعد يوم.
J’ai de moins en moins de +temps.|يتناقص الوقت المتاح لي باستمرار.
Je ne suis plus aussi ~rapide# qu’avant.|لم أعد بالسرعة التي كنت عليها.
J’en suis à +mon troisième café.|أنا الآن في فنجان قهوتي الثالث.
Ce n’est pas tous les jours que =je sors.|لا أخرج كل يوم.
Ça devient ~compliqué.|بدأ الأمر يتعقد.
Ça change de +la routine.|هذا تغيير عن الروتين.
Ça me fait bizarre de *revenir ici.|أشعر بالغرابة لعودتي هنا.
Je ne suis pas du genre à *abandonner.|لست ممن يستسلمون.
Je ne peux pas m’empêcher de *rire.|لا أستطيع منع نفسي من الضحك.
Je fais de mon mieux pour *progresser.|أبذل قصارى جهدي لأتقدم.
Je garde toujours +un carnet# sur moi.|أحمل معي دفترًا دائمًا.
Il faut s’habituer à +la chaleur.|يجب التأقلم مع الحر.
Petit à petit, =je reprends confiance.|أستعيد ثقتي تدريجيًا.

Donner son avis et nuancer
Je trouve que =ça va trop vite.|أرى أن الأمور تسير بسرعة مفرطة.
Je pense que =tu as raison.|أعتقد أنك محق.
Je crois que =ça ira.|أظن أن الأمر سيكون بخير.
J’ai l’impression que =ça marche.|لدي انطباع بأن الأمر ينجح.
Je dirais que =c’est possible.|أقول إن ذلك ممكن.
Pour moi, =c’est essentiel.|بالنسبة لي هذا أساسي.
À mes yeux, =il a changé.|في نظري لقد تغير.
De mon côté, =tout va bien.|من جهتي كل شيء بخير.
En ce qui me concerne, =je reste.|أما أنا فسأبقى.
Personnellement, =je vote pour.|شخصيًا أصوّت بالموافقة.
Si tu veux mon avis, =attends.|إن أردت رأيي فانتظر.
Je ne sais pas pour toi, mais =je suis épuisé.|لا أدري ما حالك، لكنني منهك.
À vrai dire, =j’hésite.|في الحقيقة أنا متردد.
Pour être honnête, =j’ai peur.|بصراحة أنا خائف.
Franchement, =ça me dépasse.|بصراحة هذا يفوق فهمي.
Entre nous, =il exagère.|بيني وبينك إنه يبالغ.
Disons que =ça dépend.|لنقل إن الأمر نسبي.
Tout ce que je peux dire, c’est que =ça marche.|كل ما يمكنني قوله إنه يعمل.
Ce que j’aime, c’est +le calme.|ما أحبه هو الهدوء.
Ce qui me plaît, c’est +la simplicité.|ما يعجبني هو البساطة.
Ce qui me gêne, c’est +le bruit.|ما يزعجني هو الضجيج.
Ce que je reproche à Paul, c’est ~son retard.|ما أعيبه على بول تأخره.
Ce qui compte, c’est de *participer.|المهم هو المشاركة.
L’essentiel, c’est que ^tu sois là.|الأهم هو وجودك هنا.
Le plus dur, c’est de *commencer.|الأصعب هو البدء.
L’avantage, c’est que =c’est gratuit.|الميزة أنه مجاني.
Le problème, c’est que =je travaille.|المشكلة أنني أعمل.
Le mieux, ce serait de *patienter.|الأفضل أن ننتظر.
C’est surtout +le prix# qui me dérange.|ما يزعجني بالخصوص هو السعر.
J’aurais tendance à *dire oui.|أميل إلى الموافقة.
Je suis plutôt pour +cette solution.|أميل إلى تأييد هذا الحل.
Je suis contre +cette décision.|أنا ضد هذا القرار.
Je suis partagé entre +les deux options.|أنا متردد بين الخيارين.
Je ne vois pas l’intérêt de *mentir.|لا أرى فائدة من الكذب.
Je ne comprends pas pourquoi =il insiste.|لا أفهم لماذا يصر.
Je trouve ça ~injuste.|أجد ذلك ظالمًا.
Ça me paraît ~logique.|يبدو لي ذلك منطقيًا.
Ça ressemble à +une erreur.|يشبه هذا خطأً.
On dirait que =tu rêves.|يبدو أنك تحلم.
C’est ce que je pense de +ce projet.|هذا رأيي في هذا المشروع.
Je vois ça comme +une chance.|أرى ذلك فرصة.
Tout dépend de +la situation.|كل شيء يتوقف على الوضع.
Ça dépend si =tu es libre.|يتوقف ذلك على ما إذا كنت متفرغًا.
Je ne dirais pas que =c’est facile.|لا أقول إن الأمر سهل.
C’est un peu comme ~à la maison.|يشبه الأمر قليلًا ما في البيت.
Il y a du vrai dans +ce que tu dis.|في كلامك شيء من الصحة.
Ça se discute, surtout si =le prix change.|الأمر قابل للنقاش خصوصًا إن تغير السعر.
Je considère que =c’est fini.|أعتبر الأمر منتهيًا.
Je reste convaincu que =ça vaut la peine.|ما زلت مقتنعًا بأن الأمر يستحق العناء.
Je suis bien placé pour *le savoir.|أنا في موقع يسمح لي بمعرفة ذلك جيدًا.

Certitude et doute
Je suis sûr que =tu vas réussir.|أنا متأكد أنك ستنجح.
Je doute que ^ça suffise.|أشك في أن هذا يكفي.
Je ne pense pas que ^ce soit grave.|لا أعتقد أن الأمر خطير.
Je ne suis pas certain de *pouvoir venir.|لست متأكدًا من قدرتي على الحضور.
Je me demande si =elle viendra.|أتساءل إن كانت ستأتي.
Je me demande comment *faire.|أتساءل كيف أتصرف.
Je ne sais pas quoi *répondre.|لا أعرف بماذا أجيب.
Je n’ai aucune idée de +la date.|لا فكرة لدي عن التاريخ.
Je ne sais plus où =je l’ai mis.|لم أعد أعرف أين وضعته.
Je ne saurais pas te dire si =c’est vrai.|لا أستطيع أن أجزم لك إن كان صحيحًا.
Il me semble que =je le connais.|يبدو لي أنني أعرفه.
Il paraît que =ça va fermer.|يقال إن المكان سيغلق.
Apparemment, =ils sont partis.|على ما يبدو غادروا.
À première vue, =ça paraît simple.|للوهلة الأولى يبدو هذا بسيطًا.
D’après +Paul#, c’est bon.|حسب بول فالأمر على ما يرام.
D’après ce que =j’ai compris#, on attend.|حسب ما فهمت سننتظر.
Si je ne me trompe pas, =c’est demain.|إن لم أكن مخطئًا فذلك غدًا.
Je ne suis pas au courant de +ce changement.|لست على علم بهذا التغيير.
Je n’ai jamais entendu parler de +cet endroit.|لم أسمع بهذا المكان قط.
À ma connaissance, =rien n’a changé.|على حد علمي لم يتغير شيء.
De mémoire, =ça coûte dix euros.|حسب ما أتذكر ثمنه عشرة يوروهات.
Je suppose que =tu es au courant.|أفترض أنك على علم.
J’imagine que =tu es fatigué.|أتخيل أنك متعب.
Je parie que =tu vas aimer.|أراهن أن ذلك سيعجبك.
Je sens que =ça va mal finir.|أشعر بأن النهاية ستكون سيئة.
J’ai comme un doute sur +le prix.|يساورني شك بشأن الثمن.
Je crains que ^ce soit trop tard.|أخشى أن يكون الأوان قد فات.
Il se peut que ^je sois en retard.|قد أتأخر.
Il y a des chances que ^ça marche.|هناك احتمال أن ينجح الأمر.
Il y a peu de risques que ^ça arrive.|من المستبعد أن يحدث ذلك.
C’est possible que ^tu aies raison.|من الممكن أن تكون محقًا.
Ce serait étonnant que ^ça change.|سيكون مستغربًا أن يتغير ذلك.
Ça m’étonnerait que ^ça passe.|أستبعد أن يُقبل ذلك.
Rien ne dit que =ça va durer.|لا شيء يؤكد أن ذلك سيدوم.
Il n’est pas question de *reculer.|التراجع غير وارد.
Il n’y a aucun doute sur +son talent.|لا شك في موهبته.
C’est évident que =ça coûte cher.|من الواضح أنه مكلف.
Forcément, =ça prend du temps.|بطبيعة الحال يستغرق ذلك وقتًا.
Il y a forcément +une explication.|لا بد أن هناك تفسيرًا.
Normalement, =ça devrait aller.|في الأحوال العادية يفترض أن يسير الأمر بخير.
Peut-être que =j’ai tort.|ربما أكون مخطئًا.
Il doit y avoir +une raison.|لا بد من وجود سبب.
Ça doit être +le facteur.|لا بد أنه ساعي البريد.
Ça ne peut être que +lui.|لا يمكن أن يكون إلا هو.
Je n’exclus pas de *revenir.|لا أستبعد العودة.
Je n’ose pas *demander.|لا أجرؤ على السؤال.
Je ne garantis pas que ^ce soit prêt.|لا أضمن أن يكون جاهزًا.
Va savoir si =c’est vrai !|من يدري إن كان ذلك صحيحًا!
Qui sait si =on se reverra ?|من يدري إن كنا سنلتقي مجددًا؟
On verra bien si =ça tient.|سنرى إن كان سيصمد.

Poser des questions
Est-ce que =tu m’entends bien ?|هل تسمعني جيدًا؟
Qu’est-ce que tu ~fais là ?|ماذا تفعل هنا؟
Qu’est-ce qui =te fait rire ?|ما الذي يضحكك؟
Qui est-ce qui =vient ce soir ?|من سيأتي هذا المساء؟
C’est qui, +ce monsieur ?|من هذا السيد؟
C’est quoi, +ce bruit ?|ما هذا الصوت؟
Ça sert à quoi, +ce bouton ?|ما فائدة هذا الزر؟
C’est pour qui, +ce cadeau ?|لمن هذه الهدية؟
C’est à qui, +ce sac ?|لمن تعود هذه الحقيبة؟
Ça vient d’où, +cette odeur ?|من أين تأتي هذه الرائحة؟
Tu tiens +cette information# de qui ?|ممن حصلت على هذه المعلومة؟
Qui t’a dit que =je partais ?|من أخبرك أنني مغادر؟
Qu’est-ce qui te fait penser que =je mens ?|ما الذي يجعلك تظن أنني أكذب؟
Comment ça se fait que ^tu sois là ?|كيف حصل أنك هنا؟
Pourquoi est-ce que =tu ris ?|لماذا تضحك؟
Pour quelle raison tu ~refuses ?|لأي سبب ترفض؟
Qu’est-ce qui t’empêche de *venir ?|ما الذي يمنعك من الحضور؟
Comment tu fais pour *rester calme ?|كيف تنجح في البقاء هادئًا؟
Comment on fait quand =on est perdu ?|كيف نتصرف عندما نتوه؟
En quoi c’est ~différent ?|بأي معنى هذا مختلف؟
À quoi tu ~penses ?|فيم تفكر؟
De quoi tu ~parles ?|عمّ تتحدث؟
Avec qui tu ~voyages ?|مع من تسافر؟
Tu parles de +quel film ?|عن أي فيلم تتحدث؟
Tu vas où après +le cours ?|إلى أين تذهب بعد الدرس؟
Par où on ~passe ?|من أين نمر؟
À quelle heure est-ce que =ça ouvre ?|في أي ساعة يفتح المكان؟
À quel moment tu ~préfères partir ?|في أي وقت تفضّل المغادرة؟
C’est pour quand, +le déménagement ?|متى موعد الانتقال؟
Il faut combien de temps pour *y aller ?|كم يلزم من الوقت للذهاب إلى هناك؟
Tous les combien tu ~viens ici ?|كم مرة تأتي إلى هنا؟
Ça fait combien de fois que =tu viens ?|كم مرة أتيت حتى الآن؟
Vous êtes combien à *participer ?|كم عدد المشاركين منكم؟
Il y en a combien dans +la boîte ?|كم واحدة في العلبة؟
À partir de quel âge on peut *entrer ?|من أي سن يمكن الدخول؟
Tu prends lequel des +deux modèles ?|أي الطرازين ستأخذ؟
Lequel tu ~préfères ?|أيها تفضل؟
Quel genre de ~musique# tu écoutes ?|أي نوع من الموسيقى تستمع إليه؟
C’est comment, +la vie à Lyon ?|كيف هي الحياة في ليون؟
Ça ressemble à quoi, +ton quartier ?|كيف يبدو حيّك؟
Comment ça marche, +ce truc ?|كيف يعمل هذا الشيء؟
Il y a quoi dans +ce plat ?|ماذا يوجد في هذا الطبق؟
Tu sais si =c’est ouvert ?|هل تعرف إن كان مفتوحًا؟
Tu aurais une idée de +la durée ?|هل لديك فكرة عن المدة؟
Est-ce qu’il y a moyen de *payer en ligne ?|هل هناك طريقة للدفع عبر الإنترنت؟
Tu en as déjà entendu parler, de +ce festival ?|هل سبق أن سمعت عن هذا المهرجان؟
Tu as déjà ~pris l’avion ?|هل سبق أن ركبت الطائرة؟
C’est vrai que =tu pars demain ?|هل صحيح أنك تغادر غدًا؟
Et si =ça ne marche pas ?|وماذا لو لم ينجح الأمر؟
Quoi de prévu pour ~demain ?|ما المخطط له غدًا؟

Demandes et services
Ça te dérange de *fermer la fenêtre ?|هل يزعجك أن تغلق النافذة؟
Ça te dérange si =j’ouvre ?|هل تمانع إن فتحت؟
Tu veux bien *m’attendre ?|هل تتكرم بانتظاري؟
Tu aurais +une minute ?|هل لديك دقيقة؟
Tu aurais de quoi *écrire ?|هل لديك ما أكتب به؟
Tu me prêtes +ton stylo ?|هل تعيرني قلمك؟
Tu me laisses *passer ?|هل تسمح لي بالمرور؟
Tu me gardes +une place ?|هل تحجز لي مكانًا؟
Tu me montres comment *faire ?|هل تريني كيف أفعل ذلك؟
Tu me donnes un coup de main pour *porter ça ?|هل تساعدني في حمل هذا؟
Tu pourrais faire quelque chose pour +moi ?|هل يمكنك فعل شيء لأجلي؟
Tu pourrais me rendre +un petit service ?|هل يمكنك أن تسدي لي خدمة صغيرة؟
Tu veux bien que ^je reste ?|هل تقبل أن أبقى؟
Tu m’autorises à *entrer ?|هل تأذن لي بالدخول؟
Je peux te demander +un conseil ?|هل يمكنني طلب نصيحة منك؟
Je peux compter sur toi pour *venir ?|هل أعتمد عليك للحضور؟
Je te laisse *choisir.|أترك لك الاختيار.
Je te confie +les clés.|أأتمنك على المفاتيح.
Je te demande de *patienter.|أطلب منك الانتظار.
Je t’en prie, ~assieds-toi.|أرجوك اجلس.
Fais-moi penser à *rappeler Lina.|ذكّرني بمعاودة الاتصال بلينا.
Pense à *prendre du pain.|تذكّر أن تحضر الخبز.
N’hésite pas à *me contacter.|لا تتردد في التواصل معي.
Essaie de *venir tôt.|حاول أن تأتي مبكرًا.
Évite de *faire du bruit.|تجنّب إصدار الضجيج.
Arrête de *crier !|توقف عن الصراخ!
Laisse-moi *réfléchir.|دعني أفكر.
Donne-moi le temps de *finir.|أمهلني حتى أنتهي.
Attends que ^je sois prêt.|انتظر إلى أن أكون جاهزًا.
Préviens-moi si =tu changes d’avis.|أخبرني إذا غيرت رأيك.
Dis-moi quand =tu seras libre.|أخبرني متى ستكون متفرغًا.
Rappelle-moi de *payer le loyer.|ذكّرني بدفع الإيجار.
Fais attention à +la marche.|انتبه للدرجة.
Fais en sorte que ^tout soit prêt.|احرص على أن يكون كل شيء جاهزًا.
Il me faudrait +un reçu.|أحتاج إلى إيصال من فضلك.
Ce serait possible de *décaler l’heure ?|هل يمكن تغيير التوقيت؟
Est-ce que je pourrais avoir +un verre d’eau ?|هل يمكنني الحصول على كوب ماء؟
Vous permettez que ^je m’assoie ?|هل تسمحون لي بالجلوس؟
Je vous serais reconnaissant de *me répondre.|سأكون ممتنًا لكم إن رددتم عليّ.
Merci de *patienter.|شكرًا لانتظاركم.
Veuillez *signer ici.|يرجى التوقيع هنا.
Je vous laisse +mon numéro.|أترك لكم رقمي.
Je voudrais savoir si =vous livrez.|أود معرفة إن كنتم توفرون التوصيل.
J’aurais besoin d’un coup de main pour *déménager.|أحتاج إلى مساعدة في الانتقال.
Je viens pour +le rendez-vous.|جئت من أجل الموعد.
C’est pour *retirer un colis.|جئت لاستلام طرد.
Vous auriez la gentillesse de *répéter ?|هل تتكرمون بالتكرار؟
Un petit effort pour *finir !|جهد بسيط لننتهي!
À toi de *jouer !|حان دورك للعب!
Tu n’as qu’à *appeler.|ما عليك سوى الاتصال.

Proposer et organiser
Et si on ~sortait ce soir ?|ما رأيك لو خرجنا الليلة؟
Ça te tente, +une balade ?|هل تغريك نزهة؟
Ça vous dirait qu’on ^fasse une pause ?|ما رأيكم في أن نأخذ استراحة؟
Qui est partant pour +un café ?|من يرغب في قهوة؟
Je te propose de *partager.|أقترح عليك أن نتقاسم.
Je suggère qu’on ^attende.|أقترح أن ننتظر.
Je pensais à +un dîner dehors.|كنت أفكر في عشاء بالخارج.
J’avais en tête +un endroit calme.|كان في بالي مكان هادئ.
Je t’invite à *déjeuner.|أدعوك للغداء.
Je t’offre +un verre.|أدعوك لمشروب على حسابي.
Tu viens *manger avec nous ?|هل تأتي لتأكل معنا؟
Qui veut bien *m’accompagner ?|من يتفضل بمرافقتي؟
On se fait +un ciné ?|هل نذهب إلى السينما؟
Ça te va si =on partage ?|هل يناسبك أن نتقاسم؟
Ça vous convient, ~mardi ?|هل يناسبكم الثلاثاء؟
Quel jour vous arrange pour *passer ?|أي يوم يناسبكم للمرور؟
Tu serais libre vers ~midi ?|هل تكون متفرغًا قرابة الظهر؟
On se donne rendez-vous à +la gare.|نحدد موعدًا للقاء في المحطة.
Je te rejoins ~sur place.|سألحق بك في عين المكان.
On se retrouve chez +moi.|نلتقي في بيتي.
On se dit ~dix heures ?|هل نتفق على العاشرة؟
Ça te laisse le temps de *rentrer ?|هل يترك لك هذا وقتًا للعودة؟
On fixe ça à ~samedi ?|هل نحدد السبت لذلك؟
On garde +la même heure ?|هل نحتفظ بالتوقيت نفسه؟
On décale de ~trente minutes ?|هل نغيّر الموعد بنصف ساعة؟
On reporte à ~la semaine prochaine.|نؤجل إلى الأسبوع المقبل.
On avance la réunion à ~neuf heures.|نقدّم الاجتماع إلى التاسعة.
Je risque de *rater le début.|قد يفوتني الجزء الأول.
J’ai un empêchement ~ce soir.|لدي مانع هذا المساء.
Je ne pourrai pas être là pour +le déjeuner.|لن أستطيع الحضور للغداء.
Ça ne va pas être possible pour ~demain.|لن يكون ذلك ممكنًا غدًا.
Je suis pris jusqu’à ~midi.|أنا مشغول حتى الظهر.
Il me reste +un créneau# mardi.|تبقت لي فترة متاحة الثلاثاء.
Je peux me libérer ~après quatre heures.|يمكنني أن أتفرغ بعد الرابعة.
Je m’occupe de +la réservation.|أتولى الحجز.
Je me charge de *les prévenir.|أتكفل بإبلاغهم.
Qui s’occupe de *réserver ?|من سيتولى الحجز؟
On fait comment pour +le transport ?|كيف ندبر النقل؟
Le programme, c’est de *visiter le centre.|البرنامج هو زيارة وسط المدينة.
On avait dit qu’on ~partait tôt.|كنا قد اتفقنا أن ننطلق مبكرًا.
On s’était mis d’accord sur +le prix.|كنا قد اتفقنا على الثمن.
Je confirme pour ~demain.|أؤكد موعد الغد.
C’est noté pour ~vendredi.|سجلت موعد الجمعة.
Je te fais signe dès que =je suis prêt.|سأعطيك إشارة بمجرد أن أكون جاهزًا.
On s’appelle pour *confirmer.|نتصل ببعضنا للتأكيد.
Je passe par +chez toi# en rentrant.|أمر ببيتك في طريق عودتي.
Je peux te déposer ~en ville.|يمكنني أن أوصلك إلى المدينة.
Si ça te dit, =on y va ensemble.|إن رغبت نذهب معًا.
À moins que ^tu préfères rester#, on sort.|سنخرج إلا إذا فضلت البقاء.
Qu’est-ce que tu dirais de *faire une pause ?|ما رأيك في أخذ استراحة؟

Accord et désaccord
Je partage +ton avis.|أشاركك الرأي.
Je te rejoins sur +ce point.|أتفق معك في هذه النقطة.
Je suis du même avis que +toi.|أنا على رأيك.
Je suis d’accord pour *essayer.|أوافق على التجربة.
Je veux bien *participer.|يسرني أن أشارك.
Ça me va de *commencer tôt.|يناسبني البدء مبكرًا.
Ça me convient si =tu viens seul.|يناسبني أن تأتي وحدك.
Je n’ai rien contre +cette idée.|لا أعترض على هذه الفكرة.
Je n’y vois pas d’inconvénient si =tu restes.|لا أرى مانعًا من بقائك.
C’est exactement ce que =je voulais dire.|هذا بالضبط ما أردت قوله.
Tu as raison de *te méfier.|أنت محق في حذرك.
Sur ce point, =tu m’as convaincu.|في هذه النقطة أقنعتني.
J’avoue que =tu marques un point.|أعترف بأن لك حجة وجيهة.
Je reconnais que =j’ai eu tort.|أقر بأنني كنت مخطئًا.
Il faut reconnaître que =c’est réussi.|لا بد من الاعتراف بأنه ناجح.
Je comprends que ^tu sois déçu.|أتفهم خيبة أملك.
Je respecte +ton choix.|أحترم اختيارك.
Je veux bien croire que =c’est dur.|أصدق أن الأمر صعب.
D’accord, à condition de *partager.|موافق بشرط أن نتقاسم.
Pourquoi pas, si =tu insistes.|لم لا، إن كنت تصر.
Oui, mais =ça coûte cher.|نعم، لكنه مكلف.
Je vois ce que tu veux dire, mais =je ne suis pas convaincu.|أفهم قصدك لكنني غير مقتنع.
Je ne suis pas de ton avis sur +ce sujet.|أخالفك الرأي في هذا الموضوع.
Je ne suis pas convaincu par +ton argument.|لم تقنعني حجتك.
Là où je ne suis pas d’accord, c’est sur +le budget.|نقطة اختلافي هي الميزانية.
Ce n’est pas parce que =c’est cher# que c’est mieux.|كونه غاليًا لا يعني أنه أفضل.
Ce n’est pas une raison pour *crier.|هذا ليس سببًا للصراخ.
Ça ne veut pas dire que =tu as perdu.|هذا لا يعني أنك خسرت.
Rien à voir avec +ce que j’ai dit.|لا علاقة لذلك بما قلته.
Je ne vois pas le rapport avec +la question.|لا أرى علاقة ذلك بالسؤال.
Au contraire, =ça m’aide.|بالعكس، هذا يساعدني.
Je refuse de *mentir.|أرفض الكذب.
Pas question de *payer deux fois !|لن أدفع مرتين قطعًا!
Hors de question que ^je parte seul !|من المستحيل أن أغادر وحدي!
Ce n’est pas à toi de *décider.|ليس لك أن تقرر.
Tu te trompes sur +son compte.|أنت مخطئ بشأنه.
Je n’ai jamais dit que =c’était facile.|لم أقل أبدًا إنه سهل.
Ce que tu oublies, c’est que =je travaille.|ما تنساه هو أنني أعمل.
Tu oublies de *compter le trajet.|أنت تنسى احتساب وقت الطريق.
Il ne faut pas confondre +prix et qualité.|يجب عدم الخلط بين السعر والجودة.
Je maintiens que =c’est possible.|أتمسك برأيي أنه ممكن.
Je retire ce que =j’ai dit.|أتراجع عما قلته.
On est d’accord que =ça reste entre nous ?|متفقون على أن يبقى الأمر بيننا؟
On n’est pas obligés de *tout accepter.|لسنا ملزمين بقبول كل شيء.
Chacun a sa façon de *voir les choses.|لكل شخص طريقته في رؤية الأمور.
À chacun de *choisir.|لكل شخص أن يختار.
Ça ne sert à rien de *se disputer.|لا جدوى من الشجار.
Trouvons un compromis sur +les horaires.|لنجد حلًا وسطًا بخصوص المواعيد.
On coupe la poire en deux et ~on partage les frais.|لنلتق في منتصف الطريق ونتقاسم التكاليف.
On en reste à +notre premier choix.|نتمسك بخيارنا الأول.

Expliquer et reformuler
Ce que je veux dire, c’est que =je suis prêt.|قصدي أنني جاهز.
Je veux dire par là que =ça peut attendre.|أقصد بذلك أن الأمر يمكنه الانتظار.
Autrement dit, =on recommence.|بعبارة أخرى نبدأ من جديد.
En gros, =il faut choisir.|باختصار يجب الاختيار.
Pour faire simple, =tout est compris.|ببساطة كل شيء مشمول.
Pour résumer, =on est trois.|خلاصة القول أننا ثلاثة.
En clair, =c’est non.|بوضوح الجواب لا.
En fait, =je le connais déjà.|في الواقع أعرفه مسبقًا.
En réalité, =c’est plus simple.|الأمر أبسط في الحقيقة.
Dans le fond, =il est gentil.|هو طيب في أعماقه.
Plus précisément, =je travaille à Rabat.|بشكل أدق أعمل في الرباط.
C’est-à-dire que =je travaille de nuit.|أي إنني أعمل ليلًا.
Par exemple, =tu peux venir demain.|مثلًا يمكنك المجيء غدًا.
Prenons le cas de +mon frère.|لنأخذ حالة أخي.
C’est le cas de +beaucoup de gens.|هذا ينطبق على كثير من الناس.
Ça consiste à *trier les déchets.|يتمثل ذلك في فرز النفايات.
Il s’agit de *faire un choix.|المطلوب هو اتخاذ قرار.
Le but, c’est de *gagner du temps.|الهدف هو توفير الوقت.
L’idée, c’est que ^chacun participe.|الفكرة هي أن يشارك الجميع.
Le principe, c’est +le partage.|المبدأ هو المشاركة.
La différence, c’est que =je suis payé.|الفرق هو أنني أتقاضى أجرًا.
Ce n’est pas +un ordre#, c’est un conseil.|ليس هذا أمرًا بل نصيحة.
C’est plutôt +une question de temps.|الأمر بالأحرى مسألة وقت.
C’est une façon de *dire merci.|هذه طريقة لقول شكرًا.
Ça veut dire que =tu acceptes ?|هل يعني هذا أنك توافق؟
Tu veux dire que =tu le savais ?|هل تقصد أنك كنت تعرف؟
Qu’est-ce que tu entends par ~« bientôt » ?|ماذا تقصد بقولك «قريبًا»؟
Si j’ai bien compris, =tu restes.|إن فهمت جيدًا فأنت باق.
Donc, si je te suis, =on attend.|إذن إن كنت أتابعك جيدًا فعلينا الانتظار.
Je n’ai pas compris ce que =tu as dit.|لم أفهم ما قلت.
Je ne vois pas comment *expliquer ça.|لا أدري كيف أشرح هذا.
Comment dire ~ça autrement ?|كيف أصوغ هذا بطريقة أخرى؟
Je ne trouve pas le mot pour *décrire ça.|لا أجد الكلمة المناسبة لوصف ذلك.
Ça se dit, ~« à tantôt » ?|هل يقال «إلى اللقاء قريبًا»؟
Comment on appelle +cet outil ?|بماذا نسمّي هذه الأداة؟
On dit plutôt ~« chez moi »# ou « à la maison » ?|أيهما أنسب أن نقول «عندي» أم «في البيت»؟
Ça s’écrit avec +un accent ?|هل تكتب بعلامة نبر؟
Je confonds toujours +ces deux mots.|دائمًا أخلط بين هاتين الكلمتين.
Je parle de +la réunion d’hier.|أتحدث عن اجتماع الأمس.
Je fais référence à +ton message.|أشير إلى رسالتك.
Je ne parlais pas de +toi.|لم أكن أتحدث عنك.
Je voulais dire ~mardi#, pas lundi.|قصدت الثلاثاء لا الاثنين.
Pardon, j’ai dit ~quinze# au lieu de cinquante.|عذرًا قلت خمسة عشر بدل خمسين.
Pour être plus clair, =je pars seul.|لأكون أوضح سأغادر وحدي.
Je vais te montrer comment *faire.|سأريك كيف تفعل ذلك.
Voilà comment =ça se passe.|هكذا تسير الأمور.
Voilà ce que =je propose.|إليك ما أقترحه.
Tu vois la différence entre ~les deux ?|هل ترى الفرق بين الاثنين؟
Ce n’est pas tout à fait +la même chose.|ليس هذا الشيء نفسه تمامًا.
Je te rassure, =tout est normal.|أطمئنك، كل شيء طبيعي.

Raconter et rapporter
Tu sais ce qui =m’est arrivé ?|هل تعرف ماذا حدث لي؟
Figure-toi que =j’ai gagné !|تخيّل أنني فزت!
Devine qui =j’ai croisé !|خمّن من صادفت!
Tu ne vas pas le croire, mais =il est revenu.|لن تصدق لكنه عاد.
L’autre jour, =j’ai revu Paul.|قبل أيام رأيت بول مجددًا.
Un jour, =j’ai raté mon train.|ذات يوم فاتني القطار.
Au début, =j’étais perdu.|في البداية كنت تائهًا.
Tout a commencé par +un appel.|بدأ كل شيء بمكالمة.
J’étais là à *attendre.|كنت هناك أنتظر.
J’étais en plein ~travail# quand il est arrivé.|كنت منهمكًا في العمل حين وصل.
J’étais tranquillement en train de *lire# quand ça a sonné.|كنت أقرأ بهدوء حين رن الجرس.
Je m’apprêtais à *partir# quand il a plu.|كنت أتهيأ للرحيل حين أمطرت.
Et là, =tout s’arrête.|وهنا يتوقف كل شيء.
Tout à coup, =j’entends un bruit.|فجأة أسمع صوتًا.
D’un seul coup, =il a disparu.|اختفى دفعة واحدة.
La seconde d’après, =il riait.|في اللحظة التالية كان يضحك.
Sur le coup, =je n’ai rien compris.|في تلك اللحظة لم أفهم شيئًا.
Entre-temps, =le bus est passé.|في الأثناء مرت الحافلة.
C’est là que =j’ai compris.|عندها فهمت.
À partir de là, =tout a changé.|من تلك اللحظة تغير كل شيء.
Au bout de ~dix minutes#, il est sorti.|بعد مرور عشر دقائق خرج.
Le lendemain, =on est repartis.|في اليوم التالي انطلقنا مجددًا.
Par la suite, =on a gardé le contact.|لاحقًا بقينا على اتصال.
Au final, =tout s’est arrangé.|في النهاية استقر كل شيء.
Depuis ce jour-là, =je fais attention.|منذ ذلك اليوم وأنا أحترس.
Avec le recul, =je comprends mieux.|حين أنظر إلى الماضي أفهم أفضل.
J’ai appris que =tu partais.|علمت أنك ستغادر.
On m’a dit que =tu étais malade.|قيل لي إنك مريض.
J’ai entendu dire que =ça fermait.|سمعت أن المكان سيغلق.
Il s’est avéré que =j’avais raison.|اتضح أنني كنت محقًا.
Il m’a demandé si =j’étais libre.|سألني إن كنت متفرغًا.
Elle m’a demandé de *rester.|طلبت مني البقاء.
Il m’a conseillé de *patienter.|نصحني بالانتظار.
Elle m’a expliqué comment *venir.|شرحت لي كيف آتي.
Il m’a prévenu que =ça allait durer.|نبّهني إلى أن الأمر سيطول.
Il m’a promis de *revenir.|وعدني بالعودة.
Elle m’a fait comprendre que =je dérangeais.|أفهمتني أنني أزعجها.
Il m’a répondu que =c’était impossible.|أجابني أن ذلك مستحيل.
Il a fini par me dire que =tout allait bien.|قال لي في النهاية إن كل شيء بخير.
Je me suis dit que =ça valait le coup.|قلت في نفسي إن الأمر يستحق العناء.
Je me suis rendu compte que =j’avais oublié mon sac.|أدركت أنني نسيت حقيبتي.
Je suis tombé sur +un vieil ami.|صادفت صديقًا قديمًا.
J’ai failli *tomber.|كدت أسقط.
J’ai eu le temps de *tout voir.|تمكنت من رؤية كل شيء في الوقت المتاح.
Je n’ai même pas eu le temps de *réagir.|لم أجد حتى وقتًا للرد.
Sans faire exprès, =j’ai tout effacé.|مسحت كل شيء دون قصد.
Il s’est passé +quelque chose de bizarre.|حدث شيء غريب.
Le pire, c’est que =personne ne riait.|الأسوأ أن لا أحد كان يضحك.
Pour finir, =on a pris un taxi.|في النهاية أخذنا سيارة أجرة.
Bref, =j’ai dit oui.|باختصار قلت نعم.

Causes et conséquences
C’est parce que =je suis malade.|لأنني مريض.
Comme =il pleut#, on reste ici.|بما أن المطر يهطل سنبقى هنا.
Puisque =tu insistes#, je viens.|بما أنك تصر سآتي.
Vu que =tu es là#, aide-moi.|بما أنك هنا ساعدني.
Étant donné que =c’est loin#, partons tôt.|نظرًا لبعد المكان فلننطلق مبكرًا.
Sous prétexte que =je suis jeune#, on ne m’écoute pas.|لا يستمعون إلي بحجة أنني صغير السن.
Grâce à +toi#, j’ai réussi.|بفضلك نجحت.
À cause de +la pluie#, on a annulé.|ألغينا بسبب المطر.
À force de *répéter#, j’ai compris.|من كثرة التكرار فهمت.
Faute de ~temps#, on a arrêté.|توقفنا لضيق الوقت.
Par manque de ~place#, on est restés dehors.|بقينا بالخارج لضيق المكان.
Avec +ce bruit#, je n’entends rien.|مع هذه الضوضاء لا أسمع شيئًا.
Sans +ton aide#, j’étais perdu.|لولا مساعدتك لضعت.
C’est pour ça que =je t’appelle.|لهذا أتصل بك.
Voilà pourquoi =je préfère attendre.|لذلك أفضل الانتظار.
Du coup, =on a changé de plan.|ونتيجة لذلك غيّرنا الخطة.
Résultat, =on a tout perdu.|والنتيجة أننا خسرنا كل شيء.
Alors, =j’ai fait demi-tour.|لذلك عدت أدراجي.
Ça explique pourquoi =il est parti.|هذا يفسر لماذا رحل.
Ça vient du fait que =je dors mal.|يرجع ذلك إلى أنني أنام بشكل سيئ.
La raison, c’est que =je suis seul.|السبب أنني وحدي.
Si je te dis ça, c’est pour *t’aider.|إنما أقول لك هذا لأساعدك.
Ce qui fait que =je rentre tard.|مما يجعلني أعود متأخرًا.
Ça me donne envie de *voyager.|هذا يجعلني أرغب في السفر.
Ça me permet de *souffler.|هذا يتيح لي التقاط أنفاسي.
Ça m’empêche de *dormir.|هذا يمنعني من النوم.
Ça m’oblige à *rester.|هذا يجبرني على البقاء.
Ça m’évite de *payer deux fois.|هذا يجنبني الدفع مرتين.
Ça m’aide à *comprendre.|هذا يساعدني على الفهم.
Ça me fait penser à +mon père.|هذا يذكّرني بأبي.
Ça m’a appris à *patienter.|علّمني ذلك الصبر.
Ça m’a pris ~trois heures.|استغرق مني ذلك ثلاث ساعات.
J’ai tellement ~ri# que j’en ai pleuré.|ضحكت كثيرًا حتى بكيت.
Il fait trop ~chaud# pour sortir.|الجو حار جدًا بحيث لا يمكن الخروج.
C’est assez ~grand# pour deux.|إنه كبير بما يكفي لشخصين.
Il y avait tellement de ~monde# qu’on est partis.|كان الزحام شديدًا لدرجة أننا غادرنا.
À tel point que =je ne dormais plus.|لدرجة أنني لم أعد أنام.
Plus je ~lis#, plus je comprends.|كلما قرأت أكثر فهمت أكثر.
Moins je ~dors#, plus je mange.|كلما قل نومي زاد أكلي.
Pour que ^tu comprennes#, je vais dessiner.|سأرسم كي تفهم.
Histoire de *changer#, on sort ce soir.|سنخرج الليلة من باب التغيير.
Juste pour *voir#, j’ai essayé.|جربت فقط لأرى.
De peur de *rater le bus#, j’ai couru.|ركضت خوفًا من تفويت الحافلة.
Pour éviter de *perdre du temps#, appelle.|اتصل لتجنب تضييع الوقت.
Au lieu de *râler#, aide-moi.|ساعدني بدلًا من التذمر.
Quitte à *payer#, autant bien manger.|ما دمنا سندفع فلنأكل جيدًا.
Tant qu’à *faire#, restons dîner.|ما دمنا هنا فلنبق للعشاء.
Il suffit de *cliquer# pour ouvrir.|تكفي نقرة للفتح.
Rien que de *voir ça#, je souris.|مجرد رؤية ذلك تجعلني أبتسم.
Ça ne fait que *compliquer les choses.|لا يفعل هذا سوى تعقيد الأمور.

Conditions et hypothèses
Si =tu veux#, je t’accompagne.|إن شئت أرافقك.
Si jamais =tu passes#, appelle.|إن مررت يومًا فاتصل.
Si j’avais +le temps#, je viendrais.|لو كان لدي وقت لأتيت.
Si j’étais ~riche#, je voyagerais.|لو كنت غنيًا لسافرت.
Si j’avais su que =tu venais#, je serais resté.|لو علمت بقدومك لبقيت.
Si seulement je pouvais *partir !|ليتني أستطيع الرحيل!
Même si =tu refuses#, je reste.|حتى إن رفضت سأبقى.
Au cas où tu ~aurais faim#, j’ai du pain.|لدي خبز تحسبًا لشعورك بالجوع.
À condition que ^tu viennes#, j’accepte.|أوافق بشرط أن تأتي.
À moins de *courir#, on sera en retard.|سنتأخر ما لم نركض.
Sauf si =tu as mieux#, on garde ça.|سنحتفظ بهذا إلا إذا كان لديك أفضل.
Du moment que =tu es content#, ça me va.|ما دمت سعيدًا فهذا يناسبني.
Pourvu que ^ça marche !|آمل أن ينجح الأمر!
En cas de ~retard#, préviens-moi.|في حال التأخر أخبرني.
Dans ce cas, =je reste.|في تلك الحالة سأبقى.
Si ça ne tenait qu’à moi, =on resterait.|لو كان القرار لي وحدي لبقينا.
Sans ça, =je serais parti.|لولا ذلك لكنت غادرت.
À défaut de +voiture#, on ira à pied.|لعدم توفر سيارة سنذهب مشيًا.
Imaginons que ^tu sois seul.|لنتخيل أنك وحدك.
Supposons que ^ce soit vrai.|لنفترض أن ذلك صحيح.
Mettons que =tu gagnes#, tu fais quoi ?|لنفترض أنك فزت، ماذا ستفعل؟
Tu ferais quoi si =tu perdais tout ?|ماذا ستفعل لو خسرت كل شيء؟
Qu’est-ce qui se passerait si =on arrêtait ?|ماذا سيحدث لو توقفنا؟
Ça donnerait quoi avec +un peu de lait ?|كيف ستكون النتيجة مع قليل من الحليب؟
Ça serait bien si =tu pouvais venir.|سيكون رائعًا لو أمكنك المجيء.
Si j’en avais les moyens, je ~voyagerais.|لو كانت لدي الإمكانات لسافرت.
À une condition : =tu conduis.|بشرط واحد، أن تقود أنت.
Ça dépend de ce que =tu veux.|يتوقف ذلك على ما تريد.
Que tu le veuilles ou non, =ça change.|سواء أردت أم لا فالأمر يتغير.
Quoi qu’il arrive, =je serai là.|مهما حدث سأكون هناك.
Quoi que ^tu fasses#, je te soutiens.|مهما فعلت سأدعمك.
Où que ^tu sois#, écris-moi.|أينما كنت اكتب لي.
Peu importe si =ça prend du temps.|لا يهم إن استغرق وقتًا.
Peu importe +le prix#, je le prends.|مهما كان السعر سآخذه.
Dans tous les cas, =on te préviendra.|سنخبرك في جميع الأحوال.
Au pire, =on rentre à pied.|في أسوأ الأحوال نعود مشيًا.
Au mieux, =on gagne une heure.|في أحسن الأحوال نربح ساعة.
Dans le doute, =je préfère vérifier.|حين أشك أفضّل التحقق.
Si ça se trouve, =il dort.|ربما يكون نائمًا.
Il suffit que ^tu sois là.|يكفي أن تكون هنا.
Il faudrait que ^tu me dises quand.|ينبغي أن تخبرني متى.
Encore faut-il que ^ça marche.|لكن يجب أولًا أن ينجح الأمر.
Ça ne tient qu’à toi de *changer.|الأمر متروك لك وحدك لتتغير.
Ça ne dépend pas de +moi.|هذا لا يتوقف عليّ.
Ce serait dommage de *rater ça.|سيكون من المؤسف تفويت هذا.
Ce n’est pas impossible que ^ça arrive.|ليس مستحيلًا أن يحدث ذلك.
Je donnerais tout pour *le revoir.|سأعطي كل شيء لأراه مجددًا.
J’aurais pu *faire mieux.|كان بإمكاني أن أفعل أفضل.
Je m’en serais voulu de *partir.|كنت سألوم نفسي لو رحلت.
Je n’aurais jamais cru que =ça marcherait.|لم أكن لأصدق أن الأمر سينجح.

Sentiments et réactions
Je suis content de *te retrouver.|أنا سعيد بلقائك مجددًا.
Je suis heureux que ^tu sois là.|يسعدني وجودك هنا.
Ça me fait plaisir de *t’entendre.|يسرني أن أسمع صوتك.
Je suis ravi de +cette nouvelle.|أنا مسرور بهذا الخبر.
J’ai hâte de *te revoir.|أتوق لرؤيتك مجددًا.
Il me tarde de *rentrer.|أشتاق إلى العودة.
Je me réjouis de *vous rencontrer.|يسعدني أن ألتقي بكم.
Je suis fier de +toi.|أنا فخور بك.
Je suis soulagé de *savoir ça.|ارتحت لمعرفة ذلك.
Ça me fait du bien de *marcher.|المشي يريحني.
Ça me manque de *jouer au foot.|أفتقد لعب الكرة.
Ce qui me manque, c’est +la mer.|ما أفتقده هو البحر.
J’ai un faible pour +le chocolat.|لدي ولع بالشوكولاتة.
Je tiens beaucoup à +cette photo.|هذه الصورة عزيزة عليّ جدًا.
Je rêve de *faire le tour du monde.|أحلم بالسفر حول العالم.
Je suis tombé amoureux de +cette ville.|وقعت في حب هذه المدينة.
Je m’inquiète pour +ma sœur.|أقلق على أختي.
J’ai peur de *me tromper.|أخاف أن أخطئ.
J’ai peur que ^tu partes.|أخشى أن تغادر.
Ce qui m’inquiète, c’est +son silence.|ما يقلقني هو صمته.
Je stresse à l’idée de *parler en public.|أتوتر لفكرة التحدث أمام الجمهور.
Je suis gêné de *demander ça.|أشعر بالحرج من طلب هذا.
J’ai honte de +mon comportement.|أخجل من تصرفي.
Je m’en veux de *ne pas être venu.|ألوم نفسي لأنني لم أحضر.
Je regrette de *ne pas avoir insisté.|أندم على عدم إصراري.
Je suis déçu par +le résultat.|خاب أملي في النتيجة.
Ça me fait de la peine de *le voir comme ça.|يؤلمني أن أراه هكذا.
Je suis triste que ^ce soit fini.|يحزنني أن الأمر انتهى.
Je n’en peux plus de *courir partout.|لم أعد أتحمل الركض في كل اتجاه.
J’en ai assez de *faire la queue.|سئمت الانتظار في الطابور.
J’en ai marre de +ce bruit.|سئمت هذا الضجيج.
Je supporte mal +la chaleur.|يصعب علي تحمل الحر.
Je déteste *attendre.|أكره الانتظار.
Ça m’agace quand =on me coupe la parole.|يزعجني أن يقاطعني أحد.
Je suis en colère contre +lui.|أنا غاضب منه.
Je lui en veux de *ne rien dire.|أعتب عليه لأنه لا يقول شيئًا.
Ça me rend ~nerveux.|هذا يجعلني متوترًا.
Ça me fait peur de *conduire la nuit.|تخيفني القيادة ليلًا.
Je suis surpris de *te voir ici.|فوجئت برؤيتك هنا.
Je ne m’attendais pas à +ça.|لم أتوقع هذا.
C’est fou comme =le temps passe vite !|ما أسرع مرور الوقت!
Quelle chance de *vivre ici !|يا له من حظ أن نعيش هنا!
Quel plaisir de *vous revoir !|يا لسعادتي برؤيتكم مجددًا!
Heureusement que =tu es venu !|لحسن الحظ أنك أتيت!
Dommage que ^tu ne puisses pas rester.|مؤسف أنك لا تستطيع البقاء.
Ça me rassure de *t’entendre dire ça.|يطمئنني سماعك تقول هذا.
Je me sens ~à l’aise ici.|أشعر بالراحة هنا.
Je suis d’humeur à *danser.|مزاجي مناسب للرقص.
Je n’ai pas le cœur à *rire.|لا أجد في نفسي رغبة في الضحك.
J’ai le sentiment de *tourner en rond.|أشعر أنني أدور في حلقة مفرغة.

Relations et politesse
Tu as déjà rencontré +ma cousine ?|هل سبق أن التقيت بابنة عمي؟
Je te laisse faire connaissance avec +Lina.|أتركك تتعرف على لينا.
On s’est rencontrés ~au lycée.|التقينا في الثانوية.
On se connaît depuis +le collège.|نعرف بعضنا منذ المرحلة الإعدادية.
Je m’entends bien avec +mes voisins.|علاقتي جيدة بجيراني.
Je suis proche de +ma famille.|أنا قريب من عائلتي.
Je suis en contact avec +son frère.|أنا على تواصل مع أخيه.
J’ai perdu de vue +mes anciens collègues.|انقطعت صلتي بزملائي القدامى.
J’ai des nouvelles de +Samir.|لدي أخبار عن سمير.
Comment se porte +ta mère ?|كيف صحة والدتك؟
Qu’est-ce que devient +ta sœur ?|ما أخبار أختك؟
Tu diras à Paul que =je l’attends.|أخبر بول أنني أنتظره.
Embrasse +les enfants# pour moi.|قبّل الأطفال نيابة عني.
Je vous souhaite +un bon séjour.|أتمنى لكم إقامة طيبة.
Bonne chance pour +ton examen !|حظًا موفقًا في امتحانك!
Profite bien de +tes vacances !|استمتع بعطلتك!
Amuse-toi bien ~ce soir !|استمتع بوقتك هذا المساء!
Bienvenue à +Rabat !|مرحبًا بك في الرباط!
Installe-toi ~où tu veux.|اجلس حيث شئت.
Sers-toi de +ce que tu veux.|خذ ما تشاء.
Je peux vous proposer +du thé ?|هل أقدم لكم شايًا؟
Je vous en prie, ~entrez.|تفضلوا بالدخول.
Après vous, ~madame.|تفضلي قبلي يا سيدتي.
Merci pour +le cadeau.|شكرًا على الهدية.
Merci d’avoir ~pensé à moi.|شكرًا لأنك فكرت فيّ.
Je te remercie de *m’avoir prévenu.|أشكرك على تنبيهي.
C’est sympa de *m’attendre.|من اللطيف أن تنتظرني.
Tu as bien fait de *m’appeler.|أحسنت بالاتصال بي.
Je te dois +un café.|أنا مدين لك بقهوة.
C’est grâce à toi si =j’ai réussi.|نجحت بفضلك.
Je suis désolé de *te déranger.|آسف لإزعاجك.
Pardon pour +le bruit.|عذرًا على الضجيج.
Excuse-moi si =je t’ai blessé.|سامحني إن جرحتك.
Je m’excuse d’avoir ~oublié ton anniversaire.|أعتذر عن نسيان عيد ميلادك.
Je ne voulais pas *te vexer.|لم أرد إغضابك.
Ce n’était pas mon intention de *partir sans toi.|لم أكن أنوي المغادرة من دونك.
Je te demande pardon pour +mes paroles.|أطلب منك العفو عن كلامي.
Ne le prends pas mal, mais =je préfère partir.|لا تسئ فهمي لكنني أفضل الرحيل.
Je ne t’en veux pas si =tu refuses.|لن ألومك إن رفضت.
Ça ne me dérange pas de *rester.|لا يزعجني البقاء.
Tu n’as pas à *te justifier.|لا داعي لتبرير موقفك.
Compte sur moi pour *t’aider.|اعتمد علي لمساعدتك.
Je suis là si =tu as besoin de moi.|أنا هنا إن احتجت إليّ.
Tu peux me faire confiance pour +ça.|يمكنك أن تثق بي في هذا.
Je te promets que =je serai là.|أعدك أنني سأكون هناك.
Je garde +ton secret# pour moi.|سأحتفظ بسرك لنفسي.
Je tiens à *te remercier.|أحرص على شكرك.
Ça me touche que ^tu penses à moi.|يؤثر فيّ أنك تفكر فيّ.
Je suis de tout cœur avec +vous.|أنا معكم من كل قلبي.
N’oublie pas que =je suis là.|لا تنس أنني هنا.

Achats et repas
Je vais vous prendre +deux croissants.|سآخذ منكم قطعتي كرواسون.
Pour moi, ce sera +une salade.|بالنسبة لي سآخذ سلطة.
Je prendrai la même chose que +lui.|سآخذ مثل ما طلب.
Il vous reste +du pain ?|هل بقي لديكم خبز؟
Vous faites +des sandwichs ?|هل تحضّرون شطائر؟
Vous servez encore ~à cette heure-ci ?|هل ما زلتم تقدمون الطعام في هذه الساعة؟
Une table pour ~quatre#, s’il vous plaît.|طاولة لأربعة من فضلكم.
J’ai réservé au nom de +Martin.|حجزت باسم مارتان.
On peut s’installer ~dehors ?|هل يمكننا الجلوس بالخارج؟
Qu’est-ce que vous conseillez comme ~dessert ?|ماذا تنصحون للتحلية؟
C’est servi avec +des frites ?|هل يقدم مع بطاطس مقلية؟
Je le voudrais sans +oignons.|أريده بلا بصل.
Vous pouvez remplacer le riz par +des légumes ?|هل يمكنكم استبدال الأرز بالخضروات؟
Je suis allergique à +la noix de coco.|لدي حساسية من جوز الهند.
Je ne mange pas de ~viande.|لا آكل اللحم.
Je vais rester sur +le menu du jour.|سأكتفي بقائمة اليوم.
Il manque +une fourchette.|تنقصنا شوكة.
On attend encore +nos boissons.|ما زلنا ننتظر مشروباتنا.
Ce n’est pas ce que =j’ai commandé.|هذا ليس ما طلبت.
Je peux avoir un peu plus de ~sauce ?|هل يمكنني الحصول على مزيد من الصلصة؟
Il y en a assez pour ~trois ?|هل الكمية تكفي لثلاثة؟
Je t’en garde +une part ?|هل أترك لك حصة منه؟
J’en reprendrais bien ~un peu.|أود قليلًا آخر منه.
Tu me passes +le sel ?|هل تناولني الملح؟
Tu en veux encore, de +la soupe ?|هل تريد مزيدًا من الحساء؟
Ça a un goût de ~citron.|له نكهة الليمون.
C’est moi qui ~invite.|أنا من يدفع الحساب.
On partage +l’addition ?|هل نتقاسم الحساب؟
Je règle par ~carte.|سأدفع بالبطاقة.
Vous acceptez +les espèces ?|هل تقبلون الدفع نقدًا؟
Ça se vend par ~lot de trois ?|هل يباع في مجموعات من ثلاث؟
Ça revient à combien par ~personne ?|كم تبلغ التكلفة لكل شخص؟
C’est combien le ~kilo ?|كم سعر الكيلو؟
Il est à combien, +ce pull ?|كم ثمن هذه السترة؟
Vous avez ça en ~bleu ?|هل لديكم هذا باللون الأزرق؟
Je fais du ~quarante.|مقاسي أربعون.
Je trouve que ça me va ~bien.|أرى أنه يناسبني جيدًا.
Je peux l’essayer ~ici ?|هل يمكنني تجربته هنا؟
Je cherche quelque chose de ~moins cher.|أبحث عن شيء أرخص.
Vous avez autre chose à *me proposer ?|هل لديكم شيء آخر تقترحونه عليّ؟
C’est pour offrir à +mon frère.|هذه هدية لأخي.
Je vais réfléchir pour +la veste.|سأفكر في أمر السترة.
Je repars avec +celui-ci.|سآخذ هذا معي.
Il y a une réduction sur +cet article ?|هل يوجد تخفيض على هذه السلعة؟
C’est compris dans +le prix ?|هل هذا مشمول في الثمن؟
Il y a une erreur sur +le ticket.|هناك خطأ في الإيصال.
Je voudrais échanger +ces chaussures.|أود استبدال هذا الحذاء.
C’est garanti pendant ~deux ans ?|هل هو مضمون لسنتين؟
Je n’ai que +cinquante euros# sur moi.|ليس معي سوى خمسين يورو.
Vous avez la monnaie sur ~vingt euros ?|هل لديكم فكة عشرين يورو؟

Trajets et lieux
Je vais chez +le médecin.|أنا ذاهب إلى الطبيب.
Je reviens de +la piscine.|أعود من المسبح.
Je viens chercher +ma fille.|أتيت لاصطحاب ابنتي.
Je pars pour +Marrakech.|أنطلق إلى مراكش.
Je suis en route pour +la gare.|أنا في الطريق إلى المحطة.
Je suis à ~dix minutes# de chez toi.|أبعد عشر دقائق عن بيتك.
Je suis coincé ~dans le métro.|أنا عالق في المترو.
J’arrive dans ~cinq minutes.|أصل بعد خمس دقائق.
Je passe prendre +les enfants.|سأمر لاصطحاب الأطفال.
Je t’emmène ~au travail.|سأوصلك إلى العمل.
Tu me déposes à +la gare ?|هل تنزلني عند المحطة؟
Je te retrouve à +la sortie.|ألقاك عند المخرج.
Je t’attends à côté de +la banque.|أنتظرك بجانب البنك.
Je suis juste en face de +la mairie.|أنا مقابل البلدية مباشرة.
C’est entre +la poste et la banque.|يقع بين البريد والبنك.
C’est au bout de +la rue.|إنه في آخر الشارع.
C’est à gauche en ~sortant.|إنه يسارًا عند الخروج.
C’est par où pour aller à +la plage ?|من أين أذهب إلى الشاطئ؟
Où est-ce qu’on prend +le tram ?|من أين نستقل الترام؟
Quel bus va à +la gare ?|أي حافلة تذهب إلى المحطة؟
Ce train s’arrête à +Rabat ?|هل يتوقف هذا القطار في الرباط؟
Ça passe par +le centre ?|هل يمر بوسط المدينة؟
Je descends à +la prochaine station.|سأنزل في المحطة المقبلة.
Il faut changer à +Châtelet.|يجب تبديل الخط في شاتليه.
Il reste combien d’arrêts avant +la gare ?|كم محطة بقيت قبل محطة القطار؟
Il faut prévoir ~une heure# de trajet.|يجب تخصيص ساعة للطريق.
On y va en ~voiture ?|هل نذهب بالسيارة؟
On en a pour combien de temps jusqu’à +Paris ?|كم يستغرق وصولنا إلى باريس؟
J’ai raté +ma correspondance.|فاتتني رحلة الربط.
Je me suis trompé de ~ligne.|أخطأت في اختيار الخط.
J’ai pris +la mauvaise sortie.|سلكت المخرج الخطأ.
Je ne sais plus par où *passer.|لم أعد أعرف من أين أمر.
Je suis perdu dans +ce quartier.|تهت في هذا الحي.
On est dans le bon sens pour +Lyon ?|هل نحن في الاتجاه الصحيح نحو ليون؟
Vous allez jusqu’à +la gare ?|هل تذهبون حتى المحطة؟
Suivez +les panneaux.|اتبعوا اللافتات.
Prenez la première à ~droite.|اسلكوا أول طريق يمينًا.
Continuez jusqu’à +la place.|واصلوا حتى الساحة.
Tournez après +le pont.|انعطفوا بعد الجسر.
Il faut longer +la rivière.|عليكم السير بمحاذاة النهر.
Vous verrez +une pharmacie# sur votre droite.|سترون صيدلية على يمينكم.
Je peux me garer ~ici ?|هل يمكنني الركن هنا؟
Il y a un parking près de +l’hôtel ?|هل يوجد موقف قرب الفندق؟
Un aller simple pour +Tanger#, s’il vous plaît.|تذكرة ذهاب إلى طنجة من فضلكم.
C’est quel quai pour +Bordeaux ?|أي رصيف لقطار بوردو؟
Le départ est prévu à ~midi.|المغادرة مقررة ظهرًا.
Le train a ~vingt minutes# de retard.|القطار متأخر عشرين دقيقة.
J’ai une réservation pour ~deux nuits.|لدي حجز لليلتين.
À quelle heure faut-il rendre +la chambre ?|في أي ساعة يجب إخلاء الغرفة؟
Est-ce que le petit déjeuner est inclus dans +le tarif ?|هل الفطور مشمول في السعر؟

Travail et échanges pratiques
Je travaille dans +le commerce.|أعمل في التجارة.
Je travaille chez +un artisan.|أعمل لدى حرفي.
Je suis chargé de *former les nouveaux.|أنا مكلف بتدريب الجدد.
Je suis responsable de +cette équipe.|أنا مسؤول عن هذا الفريق.
Je travaille sur +un nouveau projet.|أعمل على مشروع جديد.
Je suis en congé jusqu’à ~lundi.|أنا في إجازة حتى الاثنين.
Je fais des études de ~droit.|أدرس القانون.
Je suis en première année de ~médecine.|أنا في السنة الأولى من دراسة الطب.
Je cherche du travail dans +la vente.|أبحث عن عمل في المبيعات.
Je postule pour +ce poste.|أتقدم لهذه الوظيفة.
J’ai de l’expérience en ~comptabilité.|لدي خبرة في المحاسبة.
Je suis disponible à partir de ~janvier.|أنا متاح ابتداء من يناير.
J’ai rendez-vous avec +la directrice.|لدي موعد مع المديرة.
Je suis là pour *voir Paul.|أنا هنا لمقابلة بول.
Je vous contacte suite à +votre annonce.|أتواصل معكم بخصوص إعلانكم.
Je reviens vers vous concernant +le devis.|أعاود التواصل معكم بخصوص عرض السعر.
Je vous écris pour *confirmer ma présence.|أكتب إليكم لتأكيد حضوري.
Je vous joins +le document.|أرفق لكم الوثيقة.
Vous trouverez ci-joint +mon CV.|ستجدون سيرتي الذاتية مرفقة.
Je vous confirme que =tout est prêt.|أؤكد لكم أن كل شيء جاهز.
Je vous remercie pour +votre retour.|أشكركم على ردكم.
Je reste disponible pour +toute question.|أبقى متاحًا لأي سؤال.
Je me permets de *vous relancer.|أسمح لنفسي بتذكيركم بطلبي.
Je fais suite à +notre échange.|أتابع معكم حديثنا السابق.
J’attends toujours +votre réponse.|ما زلت أنتظر ردكم.
Je n’ai pas reçu +le fichier.|لم أتلق الملف.
J’ai bien reçu +votre message.|وصلتني رسالتكم بالفعل.
Je vous envoie ça dès que =c’est prêt.|أرسل لكم ذلك فور جاهزيته.
Vous pouvez me joindre ~par téléphone.|يمكنكم التواصل معي هاتفيًا.
Je suis joignable jusqu’à ~dix-huit heures.|يمكن الاتصال بي حتى السادسة مساء.
Je voudrais parler à +la personne responsable.|أود التحدث إلى المسؤول.
C’est au sujet de +ma candidature.|الأمر يتعلق بترشحي.
Je vous passe +ma collègue.|أحوّلكم إلى زميلتي.
Je rappelle de la part de +Karim.|أعاود الاتصال نيابة عن كريم.
Je n’ai pas réussi à *vous joindre.|لم أتمكن من الاتصال بكم.
Je vous mets en relation avec +le service client.|أوصلكم بخدمة العملاء.
Où en est +le dossier ?|إلى أين وصل الملف؟
On en est à +la dernière étape.|وصلنا إلى المرحلة الأخيرة.
Il nous reste à *vérifier les chiffres.|بقي علينا التحقق من الأرقام.
Il nous faut encore +un document.|ما زلنا نحتاج إلى وثيقة.
C’est à rendre pour ~demain.|يجب تسليم هذا غدًا.
C’est à qui de *commencer ?|دور من أن يبدأ؟
Je n’ai pas accès à +mon compte.|لا أستطيع الدخول إلى حسابي.
Il faut fournir +un justificatif.|يجب تقديم وثيقة إثبات.
Je dois m’adresser à qui pour +le dossier ?|إلى من أتوجه بخصوص الملف؟
Je viens de la part de +Madame Leroy.|أتيت من طرف السيدة لوروا.
J’ai un souci pour *me connecter.|أواجه صعوبة في تسجيل الدخول.
Je vous tiens au courant de +la suite.|سأطلعكم على المستجدات.
Je vous fais suivre +le mail.|أعيد توجيه البريد الإلكتروني إليكم.
Je vous laisse le soin de *vérifier.|أترك لكم مهمة التحقق.

Comparer et préciser
C’est plus ~simple# que prévu.|إنه أبسط مما كان متوقعًا.
C’est moins cher que +le train.|هذا أرخص من القطار.
C’est aussi ~bon# qu’avant.|إنه بنفس جودة السابق.
Ce n’est pas aussi ~loin# que ça.|ليس بعيدًا إلى هذا الحد.
Ça coûte deux fois plus que +le mien.|ثمنه ضعف ثمن ما لدي.
J’en ai autant que +toi.|لدي منه بقدر ما لديك.
J’ai plus de ~temps# que toi.|لدي وقت أكثر منك.
Je préfère le thé à +la limonade.|أفضل الشاي على الليمونادة.
Je préfère *marcher# plutôt que de conduire.|أفضل المشي على القيادة.
J’aime mieux *rester ici.|أفضل البقاء هنا.
Je choisirais plutôt +celui-là.|أميل لاختيار ذاك.
Entre les deux, je prends +le premier.|من بين الاثنين آخذ الأول.
Je penche pour +la deuxième option.|أميل إلى الخيار الثاني.
Il n’y a rien de mieux que +le repos.|لا شيء أفضل من الراحة.
C’est ce qu’il y a de mieux pour *apprendre.|هذا أفضل ما يوجد للتعلم.
C’est le meilleur ~film# que j’aie vu.|هذا أفضل فيلم شاهدته.
C’est la seule chose qui =me dérange.|هذا الشيء الوحيد الذي يزعجني.
Ça vaut mieux que *ne rien faire.|هذا أفضل من عدم فعل شيء.
Ça revient au même que de *refuser.|هذا يعادل الرفض.
C’est pareil pour +moi.|الأمر نفسه بالنسبة إلي.
Contrairement à +toi#, je préfère le froid.|بخلافك أفضل البرد.
Par rapport à +hier#, ça va mieux.|بالمقارنة مع أمس تحسن الوضع.
À côté de +ça#, le reste est facile.|مقارنة بهذا فالباقي سهل.
Ça n’a rien à voir avec +avant.|الأمر مختلف تمامًا عن السابق.
C’est différent de +ce que j’imaginais.|هذا مختلف عما تخيلته.
Ça se rapproche de +mon idée.|هذا قريب من فكرتي.
C’est l’inverse de +ce que je veux.|هذا عكس ما أريد.
C’est tout le contraire de +ce qu’on m’a dit.|هذا عكس ما قيل لي تمامًا.
Ça fait à peu près ~dix euros.|المجموع عشرة يوروهات تقريبًا.
Il y en a au moins ~vingt.|يوجد منها عشرون على الأقل.
Il faut compter entre ~cinq et dix minutes.|ينبغي توقع ما بين خمس وعشر دقائق.
Il me manque ~deux euros.|ينقصني يوروان.
J’en ai pour ~cent euros# de courses.|تبلغ قيمة مشترياتي مئة يورو.
Il me reste à peine ~une heure.|بالكاد تبقت لي ساعة.
Je n’ai pas assez de ~place.|ليس لدي متسع كافٍ.
Il y a trop de ~bruit.|هناك ضجيج مفرط.
J’ai largement de quoi *payer.|لدي ما يكفي للدفع وزيادة.
Il y a de quoi *manger.|يوجد ما يؤكل.
Il n’y a plus de ~lait.|لم يعد هناك حليب.
Il n’y a que toi qui ~puisses m’aider.|أنت وحدك من يستطيع مساعدتي.
Il n’y a personne pour *répondre.|لا يوجد من يرد.
Je n’ai rien à *ajouter.|ليس لدي ما أضيفه.
Il n’y a rien à *faire.|لا يوجد ما يمكن فعله.
Tout le monde sait que =c’est faux.|الجميع يعلم أن هذا خاطئ.
Personne ne veut *partir.|لا أحد يريد المغادرة.
Chacun apporte +un plat.|كل شخص يحضر طبقًا.
La moitié de +mon salaire# y passe.|يذهب نصف راتبي في ذلك.
Il en faut combien pour *commencer ?|كم نحتاج منه لنبدأ؟
C’est une question de ~priorités.|إنها مسألة أولويات.
Ni +toi# ni moi ne le savons.|لا أنت ولا أنا نعرف ذلك.

Décisions et efforts
J’envisage de *changer de métier.|أفكر في تغيير مهنتي.
J’ai l’intention de *rester.|أنوي البقاء.
J’ai pour objectif de *parler couramment.|هدفي أن أتحدث بطلاقة.
Je me donne ~six mois# pour réussir.|أمهل نفسي ستة أشهر لأنجح.
Je suis prêt à *recommencer.|أنا مستعد للبدء مجددًا.
Je suis tenté de *dire oui.|أميل إلى قول نعم.
Je tiens à ce que ^tu viennes.|أصر على حضورك.
Je souhaite que ^tout se passe bien.|أتمنى أن يسير كل شيء بخير.
J’espère que =tu vas bien.|آمل أن تكون بخير.
Je voudrais que ^tu m’écoutes.|أريد منك أن تستمع إلي.
J’aimerais mieux que ^tu restes.|أفضل أن تبقى.
Je préférerais ne pas *répondre.|أفضل ألا أجيب.
Je ne sais pas si je vais *accepter.|لا أعرف إن كنت سأقبل.
J’hésite entre +deux offres.|أتردد بين عرضين.
Je me suis décidé à *partir.|حسمت أمري وقررت الرحيل.
J’ai choisi de *rester neutre.|اخترت البقاء محايدًا.
Je renonce à +ce voyage.|أتخلى عن هذه الرحلة.
J’ai changé d’avis sur +la question.|غيرت رأيي في المسألة.
J’ai laissé de côté +ce projet.|وضعت هذا المشروع جانبًا.
Je remets à plus tard +les détails.|أؤجل التفاصيل إلى وقت لاحق.
Je me laisse ~une semaine# pour réfléchir.|أمنح نفسي أسبوعًا للتفكير.
Je n’ai pas le choix, =je dois partir.|ليس لدي خيار، علي الرحيل.
J’ai dû me résoudre à *annuler.|اضطررت إلى اتخاذ قرار الإلغاء.
Je suis obligé de *refuser.|أنا مضطر للرفض.
Je suis libre de *choisir.|أنا حر في الاختيار.
Je peux me permettre de *ralentir.|أستطيع أن أسمح لنفسي بالإبطاء.
Je ne me sens pas capable de *continuer.|لا أشعر بأنني قادر على الاستمرار.
J’ai réussi à *le convaincre.|نجحت في إقناعه.
J’ai du mal à croire que =c’est fini.|يصعب علي تصديق أن الأمر انتهى.
J’ai essayé de *comprendre.|حاولت أن أفهم.
Je vais faire un effort pour *venir.|سأبذل جهدًا للحضور.
Je me suis donné du mal pour *réussir.|اجتهدت كثيرًا لأنجح.
Je fais tout pour *y arriver.|أفعل كل ما بوسعي لأنجح.
Je m’entraîne à *parler français.|أتدرب على التحدث بالفرنسية.
J’apprends à *conduire.|أتعلّم القيادة.
Je sais *nager.|أجيد السباحة.
Je me débrouille en ~français.|أدبّر أموري بالفرنسية.
Je suis doué pour *dessiner.|أنا موهوب في الرسم.
Je ne suis pas très fort en ~maths.|لست بارعًا كثيرًا في الرياضيات.
J’ai fait des progrès en ~cuisine.|تقدمت في الطهي.
Je m’améliore à force de *pratiquer.|أتحسن بكثرة الممارسة.
Il faut du temps pour *apprendre.|يتطلب التعلم وقتًا.
Je me suis trompé en ~faisant le calcul.|أخطأت أثناء الحساب.
Je bloque sur +la dernière question.|عجزت عن حل السؤال الأخير.
Je suis passé de débutant à ~intermédiaire.|انتقلت من المستوى المبتدئ إلى المتوسط.
Je me suis contenté de *regarder.|اكتفيت بالمشاهدة.
J’ai profité de +la pause# pour sortir.|استغللت الاستراحة للخروج.
J’ai eu la chance de *le rencontrer.|حظيت بفرصة لقائه.
Je suis passé à côté de +cette occasion.|فوّت هذه الفرصة.
Je ne suis pas loin de *réussir.|أوشكت على النجاح.

Faire vivre la conversation
Au fait, =tu as appelé Lina ?|بالمناسبة هل اتصلت بلينا؟
À propos de +Lina#, tu as son numéro ?|بخصوص لينا، هل لديك رقمها؟
En parlant de +voyage#, tu pars quand ?|بمناسبة الحديث عن السفر متى تغادر؟
Ça me rappelle +mes vacances.|هذا يذكّرني بعطلتي.
Maintenant que tu le dis, =je me souviens.|الآن وقد ذكرت ذلك تذكرت.
Tant que j’y pense, =voilà tes clés.|قبل أن أنسى، ها هي مفاتيحك.
Avant que ^j’oublie#, voici ton livre.|قبل أن أنسى، هذا كتابك.
Au passage, =merci pour hier.|بالمناسبة شكرًا على ما فعلت أمس.
D’ailleurs, =il vient aussi.|وبالمناسبة سيأتي هو أيضًا.
Au juste, =tu cherches quoi ?|ما الذي تبحث عنه بالضبط؟
À part ça, =tu vas bien ?|بخلاف ذلك هل أنت بخير؟
Et toi, =tu fais quoi ?|وأنت ماذا تفعل؟
Dis donc, =tu as changé !|يا إلهي، لقد تغيرت!
Dis-moi, =tu connais Paul ?|قل لي هل تعرف بول؟
Écoute, =on va trouver une solution.|اسمع سنجد حلًا.
Tu sais quoi ? =Je reste.|أتعرف ماذا؟ سأبقى.
Tu vois, =ce n’est pas si dur.|أترى؟ ليس الأمر بهذه الصعوبة.
Tu sais, =ça arrive.|أتعلم، هذا يحدث.
Tu te rends compte que =c’est demain ?|هل تدرك أن الموعد غدًا؟
Tu imagines si =on gagnait ?|هل تتخيل لو فزنا؟
Tu te rappelles quand =on était petits ?|هل تتذكر حين كنا صغارًا؟
Raconte-moi comment =ça s’est passé.|احك لي كيف جرى الأمر.
Et après, =tu as fait quoi ?|وماذا فعلت بعد ذلك؟
Qu’est-ce que ça a donné, +ton entretien ?|ما نتيجة مقابلتك؟
Alors, ça avance, +ton projet ?|هل يتقدم مشروعك إذن؟
J’en étais à +la fin# quand tu as appelé.|كنت قد بلغت النهاية حين اتصلت.
Pour revenir à +ta question#, je dirais oui.|عودة إلى سؤالك أقول نعم.
Revenons à +ta proposition.|لنعد إلى اقتراحك.
Comme je te disais, =je suis libre.|كما كنت أقول لك أنا متفرغ.
Je te dis ça parce que =je te connais.|أقول لك هذا لأنني أعرفك.
Si tu veux tout savoir, =j’ai refusé.|إن أردت معرفة كل شيء فقد رفضت.
Entre parenthèses, =c’était gratuit.|على الهامش كان ذلك مجانيًا.
À ce propos, =j’ai une question.|بهذا الخصوص لدي سؤال.
Pour ce qui est de +l’argent#, ça va.|أما بخصوص المال فالأمور بخير.
Côté ~travail#, ça va mieux.|على صعيد العمل تحسنت الأمور.
Quant à +moi#, je reste ici.|أما أنا فسأبقى هنا.
D’un côté, =ça me tente#, de l’autre, j’hésite.|من جهة يغريني الأمر ومن جهة أخرى أتردد.
Par contre, =ça ferme tôt.|لكن المكان يغلق مبكرًا.
En plus, =c’est gratuit.|وفوق ذلك فهو مجاني.
En même temps, =il est tard.|ومن ناحية أخرى الوقت متأخر.
Pourtant, =je l’avais prévenu.|ومع ذلك كنت قد نبهته.
Malgré +la pluie#, on est sortis.|خرجنا رغم المطر.
Cela dit, =tu as raison.|مع ذلك أنت محق.
Quand même, =c’est bizarre.|مع ذلك الأمر غريب.
De toute façon, =je dois y aller.|على أي حال علي الذهاب.
En tout cas, =merci beaucoup.|على كل حال شكرًا جزيلًا.
Quoi qu’il en soit, =je te rappelle.|مهما يكن سأعاود الاتصال بك.
Bon, on fait quoi de +ces cartons ?|حسنًا ماذا نفعل بهذه الصناديق؟
Sur ce, =je vous laisse.|وبهذا أستأذنكم.
Une dernière chose avant de *partir.|شيء أخير قبل المغادرة.`;

const labels = {
  "*": "infinitif", "+": "nom ou pronom", "=": "…",
  "~": "…", "^": "subjonctif"
};

export function complete(prefix, value, suffix, kind) {
  const word = value.trim();
  // Elide de before an initial vowel (h depends on the word).
  if (/^([aâäeéèêëiîïoôuùûüœ])/iu.test(word)) prefix = prefix.replace(/ de $/, " d’");
  if (kind === "+" && /^les? /i.test(word) && / (à|de) $/.test(prefix)) {
    const plural = /^les /i.test(word);
    const article = prefix.endsWith("à ") ? (plural ? "aux " : "au ") : (plural ? "des " : "du ");
    return prefix.replace(/(à|de) $/, article) + word.replace(/^les? /i, "") + suffix;
  }
  return prefix + word + suffix;
}

export const templates = source.split("\n\n").flatMap(group => {
  const [topic,...lines] = group.split("\n");
  return lines.map(line => {
    const [raw,back] = line.split("|");
    const [,prefix,kind,value,suffix] = raw.match(/^([^*+=~^]*)([*+=~^])([^#]+?)(?:#(.*)|(?= *[.?!]$) *[.?!])$/u);
    const end = suffix ?? raw.match(/ *[.?!]$/u)[0];
    const pattern = prefix + "[" + labels[kind] + "]" + end;
    const front = prefix + value + end;
    return { topic, kind, prefix, value, suffix:end, pattern, front, back,
      notes: topic + "\n\nConstruction de la phrase · بناء الجملة\n" + pattern + "\n→ " + value };
  });
});
