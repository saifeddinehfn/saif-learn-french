// One authored construction per row. The marker starts the replaceable span.
// # ends it before a fixed suffix. Otherwise it extends to the final punctuation.
const source = `Situer une action dans le temps
Je viens de *rentrer.|عدتُ للتوّ إلى البيت.|فعلتُ ذلك للتوّ، أي قبل لحظات
Je suis en train de *cuisiner.|أنا بصدد الطهي.|أقوم بالفعل الآن ولم أنته منه
Je suis sur le point de *partir.|أنا على وشك المغادرة.|أوشكت على الفعل ولم أبدأ بعد
J’allais justement *t’appeler.|كنت على وشك الاتصال بك بالضبط.|كنت على وشك فعل ذلك بالذات
Je venais à peine de *m’endormir.|كنت قد غفوت للتو.|كنت قد انتهيت للتو حين حدث أمر آخر
Ça fait ~deux ans# que j’habite ici.|أسكن هنا منذ سنتين.|اذكر المدة التي مضت والفعل ما زال مستمرًا
C’est la deuxième fois en ~un mois# que ça arrive.|هذه ثاني مرة يحدث فيها هذا خلال شهر.|بيّن المدة التي تكرر فيها الحدث مرتين
Depuis quand tu =travailles ici ?|منذ متى تعمل هنا؟|اسأل عن بداية أمر مستمر
Ça remonte à +mon enfance.|يعود ذلك إلى طفولتي.|حدّد الزمن الذي يعود إليه الأمر
À l’époque où =je vivais seul#, je sortais beaucoup.|حين كنت أعيش وحدي كنت أخرج كثيرًا.|صف ما كان يحدث في فترة ماضية
La dernière fois que =je l’ai vu#, il allait bien.|آخر مرة رأيته فيها كان بخير.|استرجع آخر مناسبة وقع فيها الفعل
C’est la première fois que =je viens ici.|هذه أول مرة آتي فيها إلى هنا.|أخبر عن تجربة تخوضها لأول مرة
Ça faisait longtemps que =je voulais te voir.|كنت أود رؤيتك منذ زمن.|عبّر عن رغبة أو حالة استمرت طويلًا في الماضي
Je n’ai plus de nouvelles de Paul depuis +la rentrée.|انقطعت أخبار بول عني منذ بداية العام الدراسي.|حدّد متى انقطعت أخبار شخص
Je ne l’ai pas revu depuis que =j’ai changé de travail.|لم أره مجددًا منذ أن غيرت عملي.|اربط انقطاع اللقاء بحدث ماضٍ
Je travaille ici depuis ~six mois.|أعمل هنا منذ ستة أشهر.|اذكر مدة العمل المستمر حتى الآن
J’ai vécu là-bas pendant ~un an.|عشت هناك سنة.|اذكر مدة إقامة انتهت
J’en ai eu pour ~deux heures.|استغرق الأمر مني ساعتين.|حدّد الوقت الذي استغرقه الأمر منك
Il m’a fallu ~trois jours# pour comprendre.|احتجت إلى ثلاثة أيام لأفهم.|اذكر المدة التي احتجت إليها
J’ai mis ~une heure# à finir.|استغرقت ساعة لأنتهي.|حدّد كم استغرقت في إنجاز عمل
Le temps de *me changer# et j’arrive.|أبدّل ملابسي وآتي فورًا.|اطلب مهلة قصيرة لإنجاز شيء أولًا
Dès que =je peux#, je passe.|سأمر بمجرد أن أستطيع.|اربط الفعل بأول فرصة متاحة
Aussitôt que =tu arrives#, appelle-moi.|اتصل بي فور وصولك.|اطلب فعلًا فور وقوع حدث آخر
Quand =tu auras fini#, préviens-moi.|أخبرني عندما تنتهي.|حدّد ما ينبغي فعله عند اكتمال حدث
Une fois que =tout est prêt#, on commence.|نبدأ بمجرد أن يصبح كل شيء جاهزًا.|اشترط اكتمال خطوة للانتقال إلى التالية
En attendant de *partir#, je lis.|أقرأ ريثما أغادر.|اذكر ما تفعله ريثما يحين موعد آخر
D’ici à ce que ^tu reviennes#, j’aurai fini.|بحلول وقت عودتك سأكون قد انتهيت.|بيّن ما سيكون قد اكتمل بحلول وقت معين
Avant de *sortir#, ferme à clé.|أقفل الباب بالمفتاح قبل الخروج.|اذكر ما يجب فعله قبل عمل آخر
Après avoir ~mangé#, je marche un peu.|أمشي قليلًا بعد الأكل.|رتّب حدثين بعد اكتمال الأول مع avoir
Après être ~rentré#, je me suis reposé.|استرحت بعد عودتي.|رتّب حدثين بعد اكتمال الأول مع être
Au moment où =je sortais#, il a appelé.|اتصل لحظة خروجي.|حدّد اللحظة التي تزامن فيها حدثان
Juste avant que ^tu partes#, j’ai une question.|لدي سؤال قبل أن تغادر مباشرة.|اشر إلى ما يسبق الحدث مباشرة
Pendant que =tu dors#, je travaille.|أعمل بينما تنام.|صف فعلين متزامنين
Tant que =tu es là#, reste dîner.|ما دمت هنا فابق للعشاء.|اربط الأمر باستمرار حالة
Chaque fois que =je passe#, c’est fermé.|كلما مررت وجدته مغلقًا.|اذكر ما يتكرر كلما وقع حدث
À partir de ~demain#, ça change.|سيتغير الأمر ابتداء من الغد.|حدّد بداية سريان تغيير
D’ici ~jeudi#, ce sera prêt.|سيكون جاهزًا بحلول الخميس.|عيّن مهلة تنتهي عند الموعد المذكور
Au plus tard ~vendredi#, je te réponds.|سأرد عليك يوم الجمعة على أبعد تقدير.|حدّد آخر موعد مقبول
Pas avant ~lundi#, ça te va ?|ليس قبل الاثنين، هل يناسبك ذلك؟|حدّد أبكر موعد ممكن
Il reste ~dix minutes# avant le départ.|بقيت عشر دقائق على المغادرة.|اذكر الوقت المتبقي قبل حدث
Il est presque ~minuit.|اقترب منتصف الليل.|اذكر ساعة اقترب حلولها
Il est un peu tôt pour *juger.|ما زال من المبكر قليلًا الحكم.|بيّن أن الوقت ما زال مبكرًا لفعل شيء
Je n’ai pas encore ~fini.|لم أنته بعد.|لم أفعل ذلك بعد، وقد أفعله لاحقًا
J’ai déjà ~répondu.|لقد رددت بالفعل.|سبق أن فعلت ذلك
Je n’ai toujours pas ~reçu de réponse.|ما زلت لم أتلق ردًا.|شدّد على أن المنتظَر لم يحدث حتى الآن
Je ne fais plus +ce genre de choses.|لم أعد أفعل هذا النوع من الأشياء.|كنت أفعل ذلك ثم توقفت
Ça date de +mes années de lycée.|يعود ذلك إلى سنوات الثانوية.|حدّد الفترة التي يرجع إليها شيء
Jusqu’à quand tu =restes à Paris ?|إلى متى ستبقى في باريس؟|اسأل عن نهاية مدة
Combien de temps ça fait que =vous êtes mariés ?|منذ متى وأنتما متزوجان؟|اسأل عن مدة حالة ما زالت مستمرة
Voilà bientôt ~un an# que ça dure.|مضى على هذا الأمر نحو عام.|أشر إلى مدة أوشكت أن تكتمل

Habitudes et changements
J’ai l’habitude de *me lever tôt.|اعتدت الاستيقاظ مبكرًا.|صف فعلًا اعتدت عليه
J’ai tendance à *parler vite.|أميل إلى الكلام بسرعة.|عبّر عن ميل متكرر دون قصد بالضرورة
Il m’arrive de *travailler le dimanche.|أعمل أحيانًا أيام الأحد.|اذكر أمرًا تفعله أحيانًا
J’ai beau *chercher#, je ne trouve rien.|مهما بحثت لا أجد شيئًا.|مهما حاولت لا تتحقق النتيجة المرجوة
Je passe mon temps à *courir.|أقضي وقتي كله في الركض.|صف ما يستغرق معظم وقتك
Je n’arrête pas de *tousser.|لا أتوقف عن السعال.|شدّد على تكرار فعل بلا توقف
Je ne fais que *répéter ce qu’il dit.|لا أفعل سوى تكرار كلامه.|احصر ما تفعله في أمر واحد
Je fais en sorte de *rester calme.|أحرص على البقاء هادئًا.|بيّن ما تحرص على تحقيقه
Je prends le temps de *lire.|أخصص وقتًا للقراءة.|اذكر ما تخصّص له وقتًا كافيًا
Je me débrouille pour *arriver à l’heure.|أدبّر أمري لأصل في الموعد.|صف كيف تدبّر أمرك لتحقيق غاية
Je commence à *comprendre.|بدأت أفهم.|عبّر عن بداية فعل أو تحوّل
Je me mets à *courir.|أشرع في الركض.|صف الشروع الفعلي في العمل
Je me suis lancé dans +la photo.|بدأت أخوض مجال التصوير.|اذكر مجالًا بدأت تخوضه
J’ai arrêté de *fumer.|أقلعت عن التدخين.|اذكر عادة أقلعت عنها
J’ai fini de *ranger.|انتهيت من الترتيب.|أعلن إتمام العمل
J’ai fini par *accepter.|وافقت في نهاية المطاف.|اذكر النتيجة التي انتهيت إليها بعد محاولات
Je continue à *chercher.|أواصل البحث.|عبّر عن مواصلة الفعل
Je me remets à *courir.|أعود لممارسة الركض.|عد إلى فعل بعد انقطاع
J’ai repris +le sport.|عدت لممارسة الرياضة.|اذكر نشاطًا استأنفته
J’ai laissé tomber l’idée de *déménager.|تخليت عن فكرة الانتقال.|اذكر خطة صرفت النظر عنها
Je me suis habitué à *vivre ici.|اعتدت العيش هنا.|بيّن أنك تأقلمت مع وضع جديد
J’ai du mal à *me concentrer.|أجد صعوبة في التركيز.|اذكر ما تجد صعوبة في فعله
Je m’y prends ~à l’avance.|أستعد لذلك مسبقًا.|صف طريقة استعدادك أو توقيته
D’habitude, =je rentre à pied.|عادة أعود سيرًا.|صف ما تفعله عادةً
En général, =on mange ensemble.|عمومًا نأكل معًا.|صف القاعدة العامة مع احتمال استثناءات
La plupart du temps, =je suis seul.|أكون وحدي معظم الوقت.|صف ما يحدث في أغلب الأوقات
De temps en temps, =je sors le soir.|أخرج مساء من حين لآخر.|صف فعلًا يقع أحيانًا
Il ne se passe pas un jour sans que ^je pense à toi.|لا يمر يوم دون أن أفكر فيك.|شدّد على حدوث شيء يوميًا بلا انقطاع
Une fois par ~semaine#, je fais du vélo.|أركب الدراجة مرة في الأسبوع.|حدّد وحدة الزمن التي يتكرر فيها الفعل مرة
Tous les ~deux jours#, je l’appelle.|أتصل به كل يومين.|اذكر الفاصل المنتظم بين المرات
Un ~week-end# sur deux, je travaille.|أعمل في عطلة نهاية أسبوع من كل عطلتين.|صف التناوب، مرة من كل مرتين
Ces derniers temps, =je dors mal.|أنام بشكل سيئ في الآونة الأخيرة.|صف ما لاحظته في الفترة الأخيرة
En ce moment, =je lis beaucoup.|أقرأ كثيرًا حاليًا.|حدّد ما يحدث حاليًا
Avant, je ~sortais plus souvent.|كنت أخرج أكثر في السابق.|صف عادة ماضية بصيغة الماضي الناقص
Maintenant que =je travaille#, je sors moins.|الآن وقد بدأت العمل أخرج أقل.|اربط التغيير بوضع جديد قائم
Depuis que =j’ai déménagé#, je marche plus.|منذ أن انتقلت صرت أمشي أكثر.|حدّد الحدث الذي بدأ معه التغيّر
Je suis de plus en plus ~occupé.|يزداد انشغالي يومًا بعد يوم.|صف صفة تزداد تدريجيًا
J’ai de moins en moins de +temps.|يتناقص الوقت المتاح لي باستمرار.|اذكر كمية تتناقص تدريجيًا
Je ne suis plus aussi ~rapide# qu’avant.|لم أعد بالسرعة التي كنت عليها.|قارن صفتك الآن بما كانت عليه
J’en suis à +mon troisième café.|أنا الآن في فنجان قهوتي الثالث.|حدّد المرحلة أو العدد الذي بلغتَه
Ce n’est pas tous les jours que =je sors.|لا أخرج كل يوم.|شدّد على ندرة حدوث شيء
Ça devient ~compliqué.|بدأ الأمر يتعقد.|صف تحوّلًا جاريًا
Ça change de +la routine.|هذا تغيير عن الروتين.|أبرز اختلافًا عن المألوف
Ça me fait bizarre de *revenir ici.|أشعر بالغرابة لعودتي هنا.|صف شعورًا بالغرابة تجاه فعل
Je ne suis pas du genre à *abandonner.|لست ممن يستسلمون.|انفِ أن يكون التصرف من طبعك
Je ne peux pas m’empêcher de *rire.|لا أستطيع منع نفسي من الضحك.|عبّر عن فعل لا تستطيع مقاومته
Je fais de mon mieux pour *progresser.|أبذل قصارى جهدي لأتقدم.|اذكر ما تبذل أقصى جهدك لتحقيقه
Je garde toujours +un carnet# sur moi.|أحمل معي دفترًا دائمًا.|اذكر ما تحمله معك دائمًا
Il faut s’habituer à +la chaleur.|يجب التأقلم مع الحر.|حدّد ما يستلزم التأقلم
Petit à petit, =je reprends confiance.|أستعيد ثقتي تدريجيًا.|صف تغيّرًا يحدث بالتدريج

Donner son avis et nuancer
Je trouve que =ça va trop vite.|أرى أن الأمور تسير بسرعة مفرطة.|قدّم تقييمك الشخصي لشيء لاحظته
Je pense que =tu as raison.|أعتقد أنك محق.|عبّر عن رأيك مباشرة
Je crois que =ça ira.|أظن أن الأمر سيكون بخير.|عبّر عما تعتقده دون جزم
J’ai l’impression que =ça marche.|لدي انطباع بأن الأمر ينجح.|انقل انطباعًا قد لا يكون مؤكدًا
Je dirais que =c’est possible.|أقول إن ذلك ممكن.|اعرض تقديرك بتحفّظ
Pour moi, =c’est essentiel.|بالنسبة لي هذا أساسي.|بيّن ما يعنيه الأمر لك
À mes yeux, =il a changé.|في نظري لقد تغير.|اعرض وجهة نظرك
De mon côté, =tout va bien.|من جهتي كل شيء بخير.|تحدّث عن الوضع من جهتك
En ce qui me concerne, =je reste.|أما أنا فسأبقى.|حدّد موقفك أنت من الموضوع
Personnellement, =je vote pour.|شخصيًا أصوّت بالموافقة.|ميّز رأيك الشخصي عن رأي الجماعة
Si tu veux mon avis, =attends.|إن أردت رأيي فانتظر.|مهّد لنصيحة غير ملزمة
Je ne sais pas pour toi, mais =je suis épuisé.|لا أدري ما حالك، لكنني منهك.|اذكر موقفك مع ترك المجال للاختلاف
À vrai dire, =j’hésite.|في الحقيقة أنا متردد.|مهّد لمصارحة
Pour être honnête, =j’ai peur.|بصراحة أنا خائف.|عبّر بصدق عن موقف قد يصعب قوله
Franchement, =ça me dépasse.|بصراحة هذا يفوق فهمي.|أبدِ رأيك بصراحة مباشرة
Entre nous, =il exagère.|بيني وبينك إنه يبالغ.|قل شيئًا على سبيل الخصوصية
Disons que =ça dépend.|لنقل إن الأمر نسبي.|صغ جوابًا متحفّظًا أو تقريبيًا
Tout ce que je peux dire, c’est que =ça marche.|كل ما يمكنني قوله إنه يعمل.|احصر كلامك فيما تستطيع تأكيده
Ce que j’aime, c’est +le calme.|ما أحبه هو الهدوء.|أبرز الشيء الذي تحبّه
Ce qui me plaît, c’est +la simplicité.|ما يعجبني هو البساطة.|حدّد الجانب الذي يروق لك
Ce qui me gêne, c’est +le bruit.|ما يزعجني هو الضجيج.|حدّد مصدر انزعاجك
Ce que je reproche à Paul, c’est ~son retard.|ما أعيبه على بول تأخره.|حدّد ما تعيبه على شخص
Ce qui compte, c’est de *participer.|المهم هو المشاركة.|أبرز الفعل المهم
L’essentiel, c’est que ^tu sois là.|الأهم هو وجودك هنا.|حدّد ما تعتبره أساسيًا
Le plus dur, c’est de *commencer.|الأصعب هو البدء.|سمِّ أصعب خطوة
L’avantage, c’est que =c’est gratuit.|الميزة أنه مجاني.|اشرح الجانب الإيجابي
Le problème, c’est que =je travaille.|المشكلة أنني أعمل.|اعرض العقبة الأساسية
Le mieux, ce serait de *patienter.|الأفضل أن ننتظر.|اقترح الخيار الأفضل بلطف
C’est surtout +le prix# qui me dérange.|ما يزعجني بالخصوص هو السعر.|شدّد على مصدر الانزعاج الرئيسي
J’aurais tendance à *dire oui.|أميل إلى الموافقة.|عبّر عن ميل دون حسم
Je suis plutôt pour +cette solution.|أميل إلى تأييد هذا الحل.|أبدِ تأييدًا غير قاطع
Je suis contre +cette décision.|أنا ضد هذا القرار.|صرّح بمعارضتك
Je suis partagé entre +les deux options.|أنا متردد بين الخيارين.|عبّر عن الحيرة بين خيارين
Je ne vois pas l’intérêt de *mentir.|لا أرى فائدة من الكذب.|شكّك في جدوى الفعل
Je ne comprends pas pourquoi =il insiste.|لا أفهم لماذا يصر.|أبدِ استغرابك من السبب
Je trouve ça ~injuste.|أجد ذلك ظالمًا.|قيّم الأمر بصفة
Ça me paraît ~logique.|يبدو لي ذلك منطقيًا.|صف كيف يبدو لك الأمر
Ça ressemble à +une erreur.|يشبه هذا خطأً.|شبّه شيئًا بشيء آخر
On dirait que =tu rêves.|يبدو أنك تحلم.|استنتج من المظهر دون تأكيد
C’est ce que je pense de +ce projet.|هذا رأيي في هذا المشروع.|اختم رأيك في موضوع محدد
Je vois ça comme +une chance.|أرى ذلك فرصة.|بيّن كيف تنظر إلى الموقف
Tout dépend de +la situation.|كل شيء يتوقف على الوضع.|حدّد العامل الحاسم
Ça dépend si =tu es libre.|يتوقف ذلك على ما إذا كنت متفرغًا.|اربط الجواب بتحقّق شرط
Je ne dirais pas que =c’est facile.|لا أقول إن الأمر سهل.|خفّف اعتراضك على وصف
C’est un peu comme ~à la maison.|يشبه الأمر قليلًا ما في البيت.|قدّم تشبيهًا تقريبيًا
Il y a du vrai dans +ce que tu dis.|في كلامك شيء من الصحة.|أقرّ بصحة جزء من الكلام
Ça se discute, surtout si =le prix change.|الأمر قابل للنقاش خصوصًا إن تغير السعر.|بيّن متى يقبل الأمر النقاش
Je considère que =c’est fini.|أعتبر الأمر منتهيًا.|أصدر حكمًا شخصيًا واضحًا
Je reste convaincu que =ça vaut la peine.|ما زلت مقتنعًا بأن الأمر يستحق العناء.|أكّد استمرار قناعتك
Je suis bien placé pour *le savoir.|أنا في موقع يسمح لي بمعرفة ذلك جيدًا.|أشر إلى خبرة تخوّلك الحكم

Certitude et doute
Je suis sûr que =tu vas réussir.|أنا متأكد أنك ستنجح.|أكّد خبرًا تثق بصحته
Je doute que ^ça suffise.|أشك في أن هذا يكفي.|أبدِ شكّك في وقوع شيء
Je ne pense pas que ^ce soit grave.|لا أعتقد أن الأمر خطير.|عبّر عن اعتقادك أن الأمر غير صحيح
Je ne suis pas certain de *pouvoir venir.|لست متأكدًا من قدرتي على الحضور.|شكّك في قدرتك على فعل شيء
Je me demande si =elle viendra.|أتساءل إن كانت ستأتي.|اطرح سؤالًا على نفسك
Je me demande comment *faire.|أتساءل كيف أتصرف.|تساءل عن طريقة الفعل
Je ne sais pas quoi *répondre.|لا أعرف بماذا أجيب.|عبّر عن الحيرة فيما تفعله
Je n’ai aucune idée de +la date.|لا فكرة لدي عن التاريخ.|أقرّ بجهلك التام بالموضوع
Je ne sais plus où =je l’ai mis.|لم أعد أعرف أين وضعته.|عبّر عن نسيان المكان
Je ne saurais pas te dire si =c’est vrai.|لا أستطيع أن أجزم لك إن كان صحيحًا.|تجنّب الجزم بإجابة
Il me semble que =je le connais.|يبدو لي أنني أعرفه.|عبّر عن تقدير يحتمل الخطأ
Il paraît que =ça va fermer.|يقال إن المكان سيغلق.|انقل خبرًا متداولًا لم تتحقق منه
Apparemment, =ils sont partis.|على ما يبدو غادروا.|اذكر ما يبدو من القرائن
À première vue, =ça paraît simple.|للوهلة الأولى يبدو هذا بسيطًا.|أعطِ انطباعًا أوليًا
D’après +Paul#, c’est bon.|حسب بول فالأمر على ما يرام.|انسب الخبر إلى مصدره
D’après ce que =j’ai compris#, on attend.|حسب ما فهمت سننتظر.|ابنِ استنتاجك على ما فهمته
Si je ne me trompe pas, =c’est demain.|إن لم أكن مخطئًا فذلك غدًا.|اترك مجالًا لتصحيحك
Je ne suis pas au courant de +ce changement.|لست على علم بهذا التغيير.|انفِ علمك بمستجدّ
Je n’ai jamais entendu parler de +cet endroit.|لم أسمع بهذا المكان قط.|اذكر شيئًا لم تسمع به قط
À ma connaissance, =rien n’a changé.|على حد علمي لم يتغير شيء.|قيّد التأكيد بحدود علمك
De mémoire, =ça coûte dix euros.|حسب ما أتذكر ثمنه عشرة يوروهات.|أجب اعتمادًا على الذاكرة
Je suppose que =tu es au courant.|أفترض أنك على علم.|اعرض افتراضًا
J’imagine que =tu es fatigué.|أتخيل أنك متعب.|خمّن حال شخص أو موقف
Je parie que =tu vas aimer.|أراهن أن ذلك سيعجبك.|عبّر عن توقع قوي بأسلوب عفوي
Je sens que =ça va mal finir.|أشعر بأن النهاية ستكون سيئة.|صف حدسًا بشأن ما سيحدث
J’ai comme un doute sur +le prix.|يساورني شك بشأن الثمن.|عبّر بلطف عن شك يساورك
Je crains que ^ce soit trop tard.|أخشى أن يكون الأوان قد فات.|اذكر احتمالًا تخشاه
Il se peut que ^je sois en retard.|قد أتأخر.|اعرض احتمالًا دون ترجيح
Il y a des chances que ^ça marche.|هناك احتمال أن ينجح الأمر.|رجّح وقوع حدث
Il y a peu de risques que ^ça arrive.|من المستبعد أن يحدث ذلك.|استبعد وقوع أمر مقلق
C’est possible que ^tu aies raison.|من الممكن أن تكون محقًا.|أقرّ بإمكانية حدوث شيء
Ce serait étonnant que ^ça change.|سيكون مستغربًا أن يتغير ذلك.|صف احتمالًا ترى تحققه مستغربًا
Ça m’étonnerait que ^ça passe.|أستبعد أن يُقبل ذلك.|عبّر عن استبعادك الشخصي
Rien ne dit que =ça va durer.|لا شيء يؤكد أن ذلك سيدوم.|انفِ وجود ضمان أو دليل
Il n’est pas question de *reculer.|التراجع غير وارد.|استبعد خيارًا قطعًا
Il n’y a aucun doute sur +son talent.|لا شك في موهبته.|أكّد عدم وجود شك
C’est évident que =ça coûte cher.|من الواضح أنه مكلف.|اذكر ما تراه بديهيًا
Forcément, =ça prend du temps.|بطبيعة الحال يستغرق ذلك وقتًا.|قدّم نتيجة تراها حتمية
Il y a forcément +une explication.|لا بد أن هناك تفسيرًا.|أكّد ضرورة وجود شيء
Normalement, =ça devrait aller.|في الأحوال العادية يفترض أن يسير الأمر بخير.|اذكر المتوقع في الأحوال العادية
Peut-être que =j’ai tort.|ربما أكون مخطئًا.|اطرح فرضية ممكنة
Il doit y avoir +une raison.|لا بد من وجود سبب.|استنتج أن شيئًا ما لا بد أن يوجد
Ça doit être +le facteur.|لا بد أنه ساعي البريد.|خمّن هوية شخص أو شيء
Ça ne peut être que +lui.|لا يمكن أن يكون إلا هو.|احصر الاحتمال في خيار واحد
Je n’exclus pas de *revenir.|لا أستبعد العودة.|اترك خيارًا واردًا
Je n’ose pas *demander.|لا أجرؤ على السؤال.|صف ما تفتقر إلى الجرأة لفعله
Je ne garantis pas que ^ce soit prêt.|لا أضمن أن يكون جاهزًا.|امتنع عن ضمان النتيجة
Va savoir si =c’est vrai !|من يدري إن كان ذلك صحيحًا!|عبّر عاميًّا عن صعوبة معرفة الحقيقة
Qui sait si =on se reverra ?|من يدري إن كنا سنلتقي مجددًا؟|اترك السؤال مفتوحًا للمستقبل
On verra bien si =ça tient.|سنرى إن كان سيصمد.|أجّل الحكم إلى ظهور النتيجة

Poser des questions
Est-ce que =tu m’entends bien ?|هل تسمعني جيدًا؟|حوّل جملة خبرية إلى سؤال بنعم أو لا
Qu’est-ce que tu ~fais là ?|ماذا تفعل هنا؟|اسأل عمّا يفعله المخاطب
Qu’est-ce qui =te fait rire ?|ما الذي يضحكك؟|اسأل عن الشيء الذي أحدث الفعل
Qui est-ce qui =vient ce soir ?|من سيأتي هذا المساء؟|اسأل عن الشخص الذي قام بالفعل
C’est qui, +ce monsieur ?|من هذا السيد؟|اسأل عن هوية شخص في المحادثة
C’est quoi, +ce bruit ?|ما هذا الصوت؟|اطلب تعريف شيء بلغة يومية
Ça sert à quoi, +ce bouton ?|ما فائدة هذا الزر؟|اسأل عن وظيفة شيء
C’est pour qui, +ce cadeau ?|لمن هذه الهدية؟|حدّد المستفيد أو المتلقّي
C’est à qui, +ce sac ?|لمن تعود هذه الحقيبة؟|اسأل عن المالك
Ça vient d’où, +cette odeur ?|من أين تأتي هذه الرائحة؟|استفسر عن المصدر أو المنشأ
Tu tiens +cette information# de qui ?|ممن حصلت على هذه المعلومة؟|اسأل ممن أخذ الشخص المعلومة
Qui t’a dit que =je partais ?|من أخبرك أنني مغادر؟|استفسر عن ناقل الخبر
Qu’est-ce qui te fait penser que =je mens ?|ما الذي يجعلك تظن أنني أكذب؟|اطلب أساس الاعتقاد
Comment ça se fait que ^tu sois là ?|كيف حصل أنك هنا؟|اسأل عن سبب أمر يثير الاستغراب
Pourquoi est-ce que =tu ris ?|لماذا تضحك؟|اسأل مباشرة عن السبب
Pour quelle raison tu ~refuses ?|لأي سبب ترفض؟|اطلب سبب تصرّف محدد
Qu’est-ce qui t’empêche de *venir ?|ما الذي يمنعك من الحضور؟|استفسر عن العائق
Comment tu fais pour *rester calme ?|كيف تنجح في البقاء هادئًا؟|اسأل عن طريقة النجاح في عمل
Comment on fait quand =on est perdu ?|كيف نتصرف عندما نتوه؟|اطلب طريقة التصرف في حالة معينة
En quoi c’est ~différent ?|بأي معنى هذا مختلف؟|اسأل عن وجه الاختلاف أو الصفة
À quoi tu ~penses ?|فيم تفكر؟|اسأل عن متعلّق فعل يتطلب à
De quoi tu ~parles ?|عمّ تتحدث؟|اسأل عن موضوع فعل يتطلب de
Avec qui tu ~voyages ?|مع من تسافر؟|اسأل عن الشخص المرافق
Tu parles de +quel film ?|عن أي فيلم تتحدث؟|اطلب تحديد المقصود بالكلام
Tu vas où après +le cours ?|إلى أين تذهب بعد الدرس؟|اسأل عن الوجهة بعد حدث
Par où on ~passe ?|من أين نمر؟|استفسر عن المسار
À quelle heure est-ce que =ça ouvre ?|في أي ساعة يفتح المكان؟|اسأل عن الساعة المحددة
À quel moment tu ~préfères partir ?|في أي وقت تفضّل المغادرة؟|اسأل عن التوقيت المناسب
C’est pour quand, +le déménagement ?|متى موعد الانتقال؟|استفسر عن الموعد المنتظر
Il faut combien de temps pour *y aller ?|كم يلزم من الوقت للذهاب إلى هناك؟|اسأل عن الوقت اللازم للفعل
Tous les combien tu ~viens ici ?|كم مرة تأتي إلى هنا؟|اسأل عن وتيرة الفعل
Ça fait combien de fois que =tu viens ?|كم مرة أتيت حتى الآن؟|اسأل عن عدد المرات حتى الآن
Vous êtes combien à *participer ?|كم عدد المشاركين منكم؟|اسأل عن عدد المشاركين
Il y en a combien dans +la boîte ?|كم واحدة في العلبة؟|اسأل عن العدد داخل شيء
À partir de quel âge on peut *entrer ?|من أي سن يمكن الدخول؟|حدّد السن الدنيا المسموح بها
Tu prends lequel des +deux modèles ?|أي الطرازين ستأخذ؟|اطلب اختيار واحد من مجموعة
Lequel tu ~préfères ?|أيها تفضل؟|اسأل عن الخيار المذكر المفضّل
Quel genre de ~musique# tu écoutes ?|أي نوع من الموسيقى تستمع إليه؟|حدّد النوع المطلوب
C’est comment, +la vie à Lyon ?|كيف هي الحياة في ليون؟|اطلب وصف تجربة أو وضع
Ça ressemble à quoi, +ton quartier ?|كيف يبدو حيّك؟|اطلب وصف الشكل أو الهيئة
Comment ça marche, +ce truc ?|كيف يعمل هذا الشيء؟|اسأل عن طريقة التشغيل
Il y a quoi dans +ce plat ?|ماذا يوجد في هذا الطبق؟|اسأل عن المحتوى
Tu sais si =c’est ouvert ?|هل تعرف إن كان مفتوحًا؟|تحقّق مما يعرفه مخاطبك
Tu aurais une idée de +la durée ?|هل لديك فكرة عن المدة؟|اطلب تقديرًا بأدب
Est-ce qu’il y a moyen de *payer en ligne ?|هل هناك طريقة للدفع عبر الإنترنت؟|اسأل عن توفر وسيلة
Tu en as déjà entendu parler, de +ce festival ?|هل سبق أن سمعت عن هذا المهرجان؟|تحقّق من معرفة سابقة بالموضوع
Tu as déjà ~pris l’avion ?|هل سبق أن ركبت الطائرة؟|اسأل عن تجربة سابقة
C’est vrai que =tu pars demain ?|هل صحيح أنك تغادر غدًا؟|تحقّق من صحة خبر
Et si =ça ne marche pas ?|وماذا لو لم ينجح الأمر؟|اطرح احتمالًا أو تخوّفًا
Quoi de prévu pour ~demain ?|ما المخطط له غدًا؟|اسأل عن الخطط لموعد معين

Demandes et services
Ça te dérange de *fermer la fenêtre ?|هل يزعجك أن تغلق النافذة؟|اطلب خدمة بلطف من المخاطب
Ça te dérange si =j’ouvre ?|هل تمانع إن فتحت؟|استأذن قبل القيام بفعل
Tu veux bien *m’attendre ?|هل تتكرم بانتظاري؟|اطلب تعاونًا بأسلوب ودّي
Tu aurais +une minute ?|هل لديك دقيقة؟|اسأل بلطف عما يتوفر لدى شخص
Tu aurais de quoi *écrire ?|هل لديك ما أكتب به؟|اطلب أداة تتيح فعلًا
Tu me prêtes +ton stylo ?|هل تعيرني قلمك؟|اطلب استعارة شيء
Tu me laisses *passer ?|هل تسمح لي بالمرور؟|اطلب السماح لك بفعل
Tu me gardes +une place ?|هل تحجز لي مكانًا؟|اطلب الاحتفاظ بشيء لك
Tu me montres comment *faire ?|هل تريني كيف أفعل ذلك؟|اطلب توضيح الطريقة عمليًا
Tu me donnes un coup de main pour *porter ça ?|هل تساعدني في حمل هذا؟|اطلب مساعدة في مهمة
Tu pourrais faire quelque chose pour +moi ?|هل يمكنك فعل شيء لأجلي؟|اطلب المساعدة لمصلحة شخص
Tu pourrais me rendre +un petit service ?|هل يمكنك أن تسدي لي خدمة صغيرة؟|اطلب خدمة على سبيل الاستئذان
Tu veux bien que ^je reste ?|هل تقبل أن أبقى؟|اطلب موافقة المخاطب على فعلك
Tu m’autorises à *entrer ?|هل تأذن لي بالدخول؟|اطلب إذنًا صريحًا
Je peux te demander +un conseil ?|هل يمكنني طلب نصيحة منك؟|استأذن قبل طرح طلب
Je peux compter sur toi pour *venir ?|هل أعتمد عليك للحضور؟|استفسر عن إمكانية الاعتماد على شخص
Je te laisse *choisir.|أترك لك الاختيار.|اترك القرار أو الفعل للمخاطب
Je te confie +les clés.|أأتمنك على المفاتيح.|ائتمن شخصًا على شيء
Je te demande de *patienter.|أطلب منك الانتظار.|وجّه طلبًا صريحًا
Je t’en prie, ~assieds-toi.|أرجوك اجلس.|ألحّ بأدب أو تفضّل بدعوة
Fais-moi penser à *rappeler Lina.|ذكّرني بمعاودة الاتصال بلينا.|اطلب من شخص أن يذكّرك
Pense à *prendre du pain.|تذكّر أن تحضر الخبز.|ذكّر المخاطب بمهمة
N’hésite pas à *me contacter.|لا تتردد في التواصل معي.|شجّعه على الفعل دون تردد
Essaie de *venir tôt.|حاول أن تأتي مبكرًا.|اطلب منه المحاولة
Évite de *faire du bruit.|تجنّب إصدار الضجيج.|انصحه بتجنّب تصرّف
Arrête de *crier !|توقف عن الصراخ!|اطلب وقف فعل جارٍ
Laisse-moi *réfléchir.|دعني أفكر.|اطلب أن يتركك تفعل شيئًا
Donne-moi le temps de *finir.|أمهلني حتى أنتهي.|اطلب مهلة
Attends que ^je sois prêt.|انتظر إلى أن أكون جاهزًا.|اطلب الانتظار حتى يتحقق شرط
Préviens-moi si =tu changes d’avis.|أخبرني إذا غيرت رأيك.|اطلب إشعارًا عند تغيّر الوضع
Dis-moi quand =tu seras libre.|أخبرني متى ستكون متفرغًا.|اطلب تحديد الوقت
Rappelle-moi de *payer le loyer.|ذكّرني بدفع الإيجار.|اطلب تذكيرًا بعمل لاحق
Fais attention à +la marche.|انتبه للدرجة.|نبّه إلى ما يقتضي الحذر
Fais en sorte que ^tout soit prêt.|احرص على أن يكون كل شيء جاهزًا.|كلّف شخصًا بضمان نتيجة
Il me faudrait +un reçu.|أحتاج إلى إيصال من فضلك.|اطلب شيئًا بأسلوب مهذّب
Ce serait possible de *décaler l’heure ?|هل يمكن تغيير التوقيت؟|اسأل عن إمكانية خدمة
Est-ce que je pourrais avoir +un verre d’eau ?|هل يمكنني الحصول على كوب ماء؟|اطلب الحصول على شيء بأدب
Vous permettez que ^je m’assoie ?|هل تسمحون لي بالجلوس؟|اطلب الإذن بصيغة الاحترام
Je vous serais reconnaissant de *me répondre.|سأكون ممتنًا لكم إن رددتم عليّ.|عبّر عن امتنان مسبق مقابل خدمة
Merci de *patienter.|شكرًا لانتظاركم.|صغ طلبًا مهذّبًا في صورة شكر
Veuillez *signer ici.|يرجى التوقيع هنا.|وجّه تعليمات رسمية بأدب
Je vous laisse +mon numéro.|أترك لكم رقمي.|اترك بيانات أو شيئًا لدى المخاطب
Je voudrais savoir si =vous livrez.|أود معرفة إن كنتم توفرون التوصيل.|اطلب معلومة بأسلوب مهذّب
J’aurais besoin d’un coup de main pour *déménager.|أحتاج إلى مساعدة في الانتقال.|اطلب مساعدة عملية بتحفّظ
Je viens pour +le rendez-vous.|جئت من أجل الموعد.|اذكر سبب حضورك باسم
C’est pour *retirer un colis.|جئت لاستلام طرد.|اشرح الغرض من الحضور بفعل
Vous auriez la gentillesse de *répéter ?|هل تتكرمون بالتكرار؟|اطلب لطفًا بصيغة رسمية
Un petit effort pour *finir !|جهد بسيط لننتهي!|شجّع على بذل جهد أخير
À toi de *jouer !|حان دورك للعب!|أعلن أن الدور للمخاطب
Tu n’as qu’à *appeler.|ما عليك سوى الاتصال.|اقترح حلًا بسيطًا وقد يبدو الكلام حادًا

Proposer et organiser
Et si on ~sortait ce soir ?|ما رأيك لو خرجنا الليلة؟|اقترح نشاطًا مشتركًا باستعمال الماضي الناقص
Ça te tente, +une balade ?|هل تغريك نزهة؟|اختبر رغبة صديق في نشاط
Ça vous dirait qu’on ^fasse une pause ?|ما رأيكم في أن نأخذ استراحة؟|قدّم اقتراحًا مشتركًا بأدب
Qui est partant pour +un café ?|من يرغب في قهوة؟|اسأل من يرغب في المشاركة
Je te propose de *partager.|أقترح عليك أن نتقاسم.|اعرض اقتراحًا مباشرًا
Je suggère qu’on ^attende.|أقترح أن ننتظر.|اقترح ما يمكن أن تفعله المجموعة
Je pensais à +un dîner dehors.|كنت أفكر في عشاء بالخارج.|اطرح فكرة بلطف
J’avais en tête +un endroit calme.|كان في بالي مكان هادئ.|اذكر ما كان يدور في ذهنك
Je t’invite à *déjeuner.|أدعوك للغداء.|ادعُ شخصًا إلى نشاط
Je t’offre +un verre.|أدعوك لمشروب على حسابي.|اعرض شيئًا على حسابك
Tu viens *manger avec nous ?|هل تأتي لتأكل معنا؟|ادعُ مخاطبك للانضمام إليك
Qui veut bien *m’accompagner ?|من يتفضل بمرافقتي؟|اطلب متطوعًا
On se fait +un ciné ?|هل نذهب إلى السينما؟|اقترح نشاطًا بأسلوب ودي غير رسمي
Ça te va si =on partage ?|هل يناسبك أن نتقاسم؟|تحقّق من قبول اقتراح
Ça vous convient, ~mardi ?|هل يناسبكم الثلاثاء؟|تحقّق من ملاءمة موعد بأدب
Quel jour vous arrange pour *passer ?|أي يوم يناسبكم للمرور؟|اسأل عن اليوم الأنسب
Tu serais libre vers ~midi ?|هل تكون متفرغًا قرابة الظهر؟|اسأل عن التفرغ في وقت تقريبي
On se donne rendez-vous à +la gare.|نحدد موعدًا للقاء في المحطة.|اتفق على مكان اللقاء
Je te rejoins ~sur place.|سألحق بك في عين المكان.|حدّد أين ستلحق بالشخص
On se retrouve chez +moi.|نلتقي في بيتي.|رتّب لقاءً في بيت شخص
On se dit ~dix heures ?|هل نتفق على العاشرة؟|اقترح ساعة للاتفاق عليها
Ça te laisse le temps de *rentrer ?|هل يترك لك هذا وقتًا للعودة؟|تحقّق من كفاية المهلة
On fixe ça à ~samedi ?|هل نحدد السبت لذلك؟|ثبّت موعدًا مقترحًا
On garde +la même heure ?|هل نحتفظ بالتوقيت نفسه؟|اقترح إبقاء الترتيب السابق
On décale de ~trente minutes ?|هل نغيّر الموعد بنصف ساعة؟|اقترح تغيير الموعد بمقدار محدد
On reporte à ~la semaine prochaine.|نؤجل إلى الأسبوع المقبل.|أجّل إلى موعد لاحق
On avance la réunion à ~neuf heures.|نقدّم الاجتماع إلى التاسعة.|قدّم الموعد إلى ساعة أبكر
Je risque de *rater le début.|قد يفوتني الجزء الأول.|نبّه إلى احتمال نتيجة غير مرغوبة
J’ai un empêchement ~ce soir.|لدي مانع هذا المساء.|اذكر عائقًا يمنع الحضور
Je ne pourrai pas être là pour +le déjeuner.|لن أستطيع الحضور للغداء.|اعتذر مسبقًا عن تعذّر الحضور
Ça ne va pas être possible pour ~demain.|لن يكون ذلك ممكنًا غدًا.|استبعد موعدًا بلطف
Je suis pris jusqu’à ~midi.|أنا مشغول حتى الظهر.|حدّد متى ينتهي انشغالك
Il me reste +un créneau# mardi.|تبقت لي فترة متاحة الثلاثاء.|اذكر الفترة التي لا تزال متاحة
Je peux me libérer ~après quatre heures.|يمكنني أن أتفرغ بعد الرابعة.|بيّن متى يمكنك التفرغ
Je m’occupe de +la réservation.|أتولى الحجز.|تولّ مسؤولية مهمة
Je me charge de *les prévenir.|أتكفل بإبلاغهم.|تعهّد بتنفيذ فعل
Qui s’occupe de *réserver ?|من سيتولى الحجز؟|اسأل من يتولّى المهمة
On fait comment pour +le transport ?|كيف ندبر النقل؟|ناقش طريقة تدبير أمر
Le programme, c’est de *visiter le centre.|البرنامج هو زيارة وسط المدينة.|اعرض الخطة
On avait dit qu’on ~partait tôt.|كنا قد اتفقنا أن ننطلق مبكرًا.|ذكّر بترتيب سابق
On s’était mis d’accord sur +le prix.|كنا قد اتفقنا على الثمن.|ذكّر بموضوع اتفاق سابق
Je confirme pour ~demain.|أؤكد موعد الغد.|أكّد التزامك بموعد
C’est noté pour ~vendredi.|سجلت موعد الجمعة.|أكّد تسجيل الموعد
Je te fais signe dès que =je suis prêt.|سأعطيك إشارة بمجرد أن أكون جاهزًا.|عِد بإشارة فور تحقق شرط
On s’appelle pour *confirmer.|نتصل ببعضنا للتأكيد.|اتفق على سبب مكالمة لاحقة
Je passe par +chez toi# en rentrant.|أمر ببيتك في طريق عودتي.|اذكر مكان مرورك في طريق العودة
Je peux te déposer ~en ville.|يمكنني أن أوصلك إلى المدينة.|اعرض توصيل شخص
Si ça te dit, =on y va ensemble.|إن رغبت نذهب معًا.|اترك قبول الدعوة لرغبة المخاطب
À moins que ^tu préfères rester#, on sort.|سنخرج إلا إذا فضلت البقاء.|اذكر استثناءً يغيّر الخطة
Qu’est-ce que tu dirais de *faire une pause ?|ما رأيك في أخذ استراحة؟|اسأل عن الرأي في اقتراح

Accord et désaccord
Je partage +ton avis.|أشاركك الرأي.|عبّر عن تبنّي الرأي نفسه
Je te rejoins sur +ce point.|أتفق معك في هذه النقطة.|اتفق على نقطة بعينها
Je suis du même avis que +toi.|أنا على رأيك.|حدّد من تشاطره الرأي
Je suis d’accord pour *essayer.|أوافق على التجربة.|وافق على القيام بفعل
Je veux bien *participer.|يسرني أن أشارك.|أبدِ قبولًا عن طيب خاطر
Ça me va de *commencer tôt.|يناسبني البدء مبكرًا.|بيّن أن فعلًا يناسبك
Ça me convient si =tu viens seul.|يناسبني أن تأتي وحدك.|اقبل ترتيبًا مشروطًا
Je n’ai rien contre +cette idée.|لا أعترض على هذه الفكرة.|انفِ اعتراضك
Je n’y vois pas d’inconvénient si =tu restes.|لا أرى مانعًا من بقائك.|أبدِ عدم الممانعة في حالة معينة
C’est exactement ce que =je voulais dire.|هذا بالضبط ما أردت قوله.|أكّد التطابق التام مع قصدك
Tu as raison de *te méfier.|أنت محق في حذرك.|أيّد تصرّف المخاطب
Sur ce point, =tu m’as convaincu.|في هذه النقطة أقنعتني.|احصر موافقتك في نقطة
J’avoue que =tu marques un point.|أعترف بأن لك حجة وجيهة.|اعترف بصحة حجة بتحفّظ
Je reconnais que =j’ai eu tort.|أقر بأنني كنت مخطئًا.|أقرّ بأمر صراحة
Il faut reconnaître que =c’est réussi.|لا بد من الاعتراف بأنه ناجح.|سلّم بحقيقة لا يمكن تجاهلها
Je comprends que ^tu sois déçu.|أتفهم خيبة أملك.|أبدِ تفهّمًا لشعور شخص
Je respecte +ton choix.|أحترم اختيارك.|احترم خيارًا دون اشتراط تأييده
Je veux bien croire que =c’est dur.|أصدق أن الأمر صعب.|تقبّل صدق ما يقوله الآخر
D’accord, à condition de *partager.|موافق بشرط أن نتقاسم.|اشترط فعلًا للموافقة
Pourquoi pas, si =tu insistes.|لم لا، إن كنت تصر.|أبدِ قبولًا مبدئيًا
Oui, mais =ça coûte cher.|نعم، لكنه مكلف.|اقبل جانبًا ثم اعترض
Je vois ce que tu veux dire, mais =je ne suis pas convaincu.|أفهم قصدك لكنني غير مقتنع.|اعترف بفهم الرأي قبل مخالفته
Je ne suis pas de ton avis sur +ce sujet.|أخالفك الرأي في هذا الموضوع.|حدّد موضوع خلافك
Je ne suis pas convaincu par +ton argument.|لم تقنعني حجتك.|اذكر ما لم يقنعك
Là où je ne suis pas d’accord, c’est sur +le budget.|نقطة اختلافي هي الميزانية.|ركّز على موضع الخلاف تحديدًا
Ce n’est pas parce que =c’est cher# que c’est mieux.|كونه غاليًا لا يعني أنه أفضل.|ارفض الاستنتاج من سبب غير كافٍ
Ce n’est pas une raison pour *crier.|هذا ليس سببًا للصراخ.|انفِ أن يكون الأمر مبرّرًا للتصرف
Ça ne veut pas dire que =tu as perdu.|هذا لا يعني أنك خسرت.|صحّح استنتاجًا متسرّعًا
Rien à voir avec +ce que j’ai dit.|لا علاقة لذلك بما قلته.|انفِ وجود صلة
Je ne vois pas le rapport avec +la question.|لا أرى علاقة ذلك بالسؤال.|اطلب توضيح الصلة ضمنًا
Au contraire, =ça m’aide.|بالعكس، هذا يساعدني.|اعرض عكس ما قيل
Je refuse de *mentir.|أرفض الكذب.|ارفض القيام بفعل
Pas question de *payer deux fois !|لن أدفع مرتين قطعًا!|استبعد خيارًا بحزم
Hors de question que ^je parte seul !|من المستحيل أن أغادر وحدي!|ارفض وقوع أمر رفضًا قاطعًا
Ce n’est pas à toi de *décider.|ليس لك أن تقرر.|بيّن أن الصلاحية ليست للمخاطب
Tu te trompes sur +son compte.|أنت مخطئ بشأنه.|صحّح حكمًا خاطئًا
Je n’ai jamais dit que =c’était facile.|لم أقل أبدًا إنه سهل.|انفِ قولًا منسوبًا إليك
Ce que tu oublies, c’est que =je travaille.|ما تنساه هو أنني أعمل.|الفت الانتباه إلى حقيقة مغفلة
Tu oublies de *compter le trajet.|أنت تنسى احتساب وقت الطريق.|ذكّر بخطوة أغفلها الآخر
Il ne faut pas confondre +prix et qualité.|يجب عدم الخلط بين السعر والجودة.|حذّر من الخلط بين أمرين
Je maintiens que =c’est possible.|أتمسك برأيي أنه ممكن.|تمسّك بموقفك
Je retire ce que =j’ai dit.|أتراجع عما قلته.|تراجع عن كلام سابق
On est d’accord que =ça reste entre nous ?|متفقون على أن يبقى الأمر بيننا؟|اطلب تأكيد تفاهم مشترك
On n’est pas obligés de *tout accepter.|لسنا ملزمين بقبول كل شيء.|انفِ وجود إلزام
Chacun a sa façon de *voir les choses.|لكل شخص طريقته في رؤية الأمور.|تقبّل اختلاف طرق التصرف
À chacun de *choisir.|لكل شخص أن يختار.|اترك الاختيار لكل شخص
Ça ne sert à rien de *se disputer.|لا جدوى من الشجار.|بيّن عدم جدوى تصرّف
Trouvons un compromis sur +les horaires.|لنجد حلًا وسطًا بخصوص المواعيد.|ادعُ إلى حل وسط
On coupe la poire en deux et ~on partage les frais.|لنلتق في منتصف الطريق ونتقاسم التكاليف.|اقترح تنازلًا متبادلًا
On en reste à +notre premier choix.|نتمسك بخيارنا الأول.|تمسّك بما سبق الاتفاق عليه

Expliquer et reformuler
Ce que je veux dire, c’est que =je suis prêt.|قصدي أنني جاهز.|أعد توضيح قصدك
Je veux dire par là que =ça peut attendre.|أقصد بذلك أن الأمر يمكنه الانتظار.|فسّر ما عنيته بكلامك السابق
Autrement dit, =on recommence.|بعبارة أخرى نبدأ من جديد.|أعد المعنى بصياغة أخرى
En gros, =il faut choisir.|باختصار يجب الاختيار.|قدّم خلاصة تقريبية بلغة يومية
Pour faire simple, =tout est compris.|ببساطة كل شيء مشمول.|بسّط فكرة معقدة
Pour résumer, =on est trois.|خلاصة القول أننا ثلاثة.|اختصر أهم ما سبق
En clair, =c’est non.|بوضوح الجواب لا.|صرّح بالنتيجة دون مواربة
En fait, =je le connais déjà.|في الواقع أعرفه مسبقًا.|صحّح انطباعًا أو أضف توضيحًا
En réalité, =c’est plus simple.|الأمر أبسط في الحقيقة.|قابل الظاهر بالحقيقة
Dans le fond, =il est gentil.|هو طيب في أعماقه.|اذكر جوهر الأمر
Plus précisément, =je travaille à Rabat.|بشكل أدق أعمل في الرباط.|انتقل إلى تفصيل أدق
C’est-à-dire que =je travaille de nuit.|أي إنني أعمل ليلًا.|فسّر عبارة سابقة
Par exemple, =tu peux venir demain.|مثلًا يمكنك المجيء غدًا.|قدّم مثالًا يوضّح كلامك
Prenons le cas de +mon frère.|لنأخذ حالة أخي.|اختر حالة للشرح
C’est le cas de +beaucoup de gens.|هذا ينطبق على كثير من الناس.|اذكر من ينطبق عليه الوصف
Ça consiste à *trier les déchets.|يتمثل ذلك في فرز النفايات.|اشرح ممّ يتألف عمل
Il s’agit de *faire un choix.|المطلوب هو اتخاذ قرار.|بيّن طبيعة المطلوب
Le but, c’est de *gagner du temps.|الهدف هو توفير الوقت.|حدّد الغاية من الفعل
L’idée, c’est que ^chacun participe.|الفكرة هي أن يشارك الجميع.|اشرح النتيجة المرجوّة
Le principe, c’est +le partage.|المبدأ هو المشاركة.|اذكر المبدأ الأساسي
La différence, c’est que =je suis payé.|الفرق هو أنني أتقاضى أجرًا.|حدّد الفارق بين أمرين
Ce n’est pas +un ordre#, c’est un conseil.|ليس هذا أمرًا بل نصيحة.|انفِ وصفًا واستبدل به آخر
C’est plutôt +une question de temps.|الأمر بالأحرى مسألة وقت.|قدّم وصفًا أقرب إلى الصواب
C’est une façon de *dire merci.|هذه طريقة لقول شكرًا.|اشرح الغرض التعبيري من فعل
Ça veut dire que =tu acceptes ?|هل يعني هذا أنك توافق؟|اسأل عن نتيجة ضمنية
Tu veux dire que =tu le savais ?|هل تقصد أنك كنت تعرف؟|تحقّق من قصد المتكلم
Qu’est-ce que tu entends par ~« bientôt » ?|ماذا تقصد بقولك «قريبًا»؟|اطلب توضيح معنى لفظ
Si j’ai bien compris, =tu restes.|إن فهمت جيدًا فأنت باق.|اعرض فهمك للتأكد منه
Donc, si je te suis, =on attend.|إذن إن كنت أتابعك جيدًا فعلينا الانتظار.|اختبر صحة تتبّعك للاستدلال
Je n’ai pas compris ce que =tu as dit.|لم أفهم ما قلت.|حدّد ما لم تفهمه
Je ne vois pas comment *expliquer ça.|لا أدري كيف أشرح هذا.|عبّر عن صعوبة إيجاد الطريقة
Comment dire ~ça autrement ?|كيف أصوغ هذا بطريقة أخرى؟|اطلب صياغة بديلة
Je ne trouve pas le mot pour *décrire ça.|لا أجد الكلمة المناسبة لوصف ذلك.|عبّر عن تعذّر إيجاد اللفظ
Ça se dit, ~« à tantôt » ?|هل يقال «إلى اللقاء قريبًا»؟|اسأل هل التعبير مستعمل طبيعيًا
Comment on appelle +cet outil ?|بماذا نسمّي هذه الأداة؟|اسأل عن اسم شيء
On dit plutôt ~« chez moi »# ou « à la maison » ?|أيهما أنسب أن نقول «عندي» أم «في البيت»؟|قارن بين صيغتين للاستعمال
Ça s’écrit avec +un accent ?|هل تكتب بعلامة نبر؟|استفسر عن طريقة الكتابة
Je confonds toujours +ces deux mots.|دائمًا أخلط بين هاتين الكلمتين.|اذكر ما تخلط بينه باستمرار
Je parle de +la réunion d’hier.|أتحدث عن اجتماع الأمس.|حدّد موضوع حديثك
Je fais référence à +ton message.|أشير إلى رسالتك.|حدّد المرجع المقصود
Je ne parlais pas de +toi.|لم أكن أتحدث عنك.|صحّح تحديد الشخص أو الموضوع
Je voulais dire ~mardi#, pas lundi.|قصدت الثلاثاء لا الاثنين.|استبدل اللفظ الخاطئ بالمقصود
Pardon, j’ai dit ~quinze# au lieu de cinquante.|عذرًا قلت خمسة عشر بدل خمسين.|اعتذر عن زلّة لسان
Pour être plus clair, =je pars seul.|لأكون أوضح سأغادر وحدي.|مهّد لشرح أكثر وضوحًا
Je vais te montrer comment *faire.|سأريك كيف تفعل ذلك.|اعرض توضيحًا عمليًا
Voilà comment =ça se passe.|هكذا تسير الأمور.|قدّم طريقة حدوث شيء
Voilà ce que =je propose.|إليك ما أقترحه.|اعرض ما تقترح أو تقصد
Tu vois la différence entre ~les deux ?|هل ترى الفرق بين الاثنين؟|تحقّق من إدراك الفرق
Ce n’est pas tout à fait +la même chose.|ليس هذا الشيء نفسه تمامًا.|انفِ التطابق الكامل
Je te rassure, =tout est normal.|أطمئنك، كل شيء طبيعي.|مهّد لخبر يبعث الطمأنينة

Raconter et rapporter
Tu sais ce qui =m’est arrivé ?|هل تعرف ماذا حدث لي؟|استهلّ قصة بسؤال مشوّق
Figure-toi que =j’ai gagné !|تخيّل أنني فزت!|قدّم خبرًا مفاجئًا لصديق
Devine qui =j’ai croisé !|خمّن من صادفت!|ادعُ المخاطب لتخمين هوية شخص
Tu ne vas pas le croire, mais =il est revenu.|لن تصدق لكنه عاد.|مهّد لما يصعب تصديقه
L’autre jour, =j’ai revu Paul.|قبل أيام رأيت بول مجددًا.|استرجع حدثًا وقع قبل أيام
Un jour, =j’ai raté mon train.|ذات يوم فاتني القطار.|ابدأ قصة في يوم غير محدد
Au début, =j’étais perdu.|في البداية كنت تائهًا.|صف الوضع في البداية
Tout a commencé par +un appel.|بدأ كل شيء بمكالمة.|اذكر أول ما أطلق الأحداث
J’étais là à *attendre.|كنت هناك أنتظر.|صوّر نفسك منهمكًا في فعل
J’étais en plein ~travail# quand il est arrivé.|كنت منهمكًا في العمل حين وصل.|اذكر نشاطًا قاطعه حدث آخر
J’étais tranquillement en train de *lire# quand ça a sonné.|كنت أقرأ بهدوء حين رن الجرس.|صوّر فعلًا هادئًا قطعه حدث مفاجئ
Je m’apprêtais à *partir# quand il a plu.|كنت أتهيأ للرحيل حين أمطرت.|صف ما كنت تستعد لفعله
Et là, =tout s’arrête.|وهنا يتوقف كل شيء.|انقل المستمع إلى لحظة حاسمة
Tout à coup, =j’entends un bruit.|فجأة أسمع صوتًا.|أدخل حدثًا مفاجئًا
D’un seul coup, =il a disparu.|اختفى دفعة واحدة.|صف تحوّلًا دفعة واحدة
La seconde d’après, =il riait.|في اللحظة التالية كان يضحك.|اذكر ما حدث مباشرة بعد ذلك
Sur le coup, =je n’ai rien compris.|في تلك اللحظة لم أفهم شيئًا.|صف ردّ فعلك اللحظي
Entre-temps, =le bus est passé.|في الأثناء مرت الحافلة.|اذكر حدثًا وقع في الفترة الفاصلة
C’est là que =j’ai compris.|عندها فهمت.|حدّد لحظة الإدراك
À partir de là, =tout a changé.|من تلك اللحظة تغير كل شيء.|اذكر نقطة انطلاق تغيّر
Au bout de ~dix minutes#, il est sorti.|بعد مرور عشر دقائق خرج.|حدّد المدة المنقضية قبل حدث
Le lendemain, =on est repartis.|في اليوم التالي انطلقنا مجددًا.|انتقل إلى اليوم التالي
Par la suite, =on a gardé le contact.|لاحقًا بقينا على اتصال.|تابع السرد بعد فترة
Au final, =tout s’est arrangé.|في النهاية استقر كل شيء.|اذكر المحصلة النهائية
Depuis ce jour-là, =je fais attention.|منذ ذلك اليوم وأنا أحترس.|اذكر أثرًا استمر منذ ذلك اليوم
Avec le recul, =je comprends mieux.|حين أنظر إلى الماضي أفهم أفضل.|أعد تقييم الماضي بعد مرور الوقت
J’ai appris que =tu partais.|علمت أنك ستغادر.|انقل خبرًا علمت به
On m’a dit que =tu étais malade.|قيل لي إنك مريض.|انقل قولًا دون تسمية قائله
J’ai entendu dire que =ça fermait.|سمعت أن المكان سيغلق.|انقل خبرًا سمعته دون تحقق
Il s’est avéré que =j’avais raison.|اتضح أنني كنت محقًا.|اذكر حقيقة اتضحت لاحقًا
Il m’a demandé si =j’étais libre.|سألني إن كنت متفرغًا.|انقل سؤالًا جوابه نعم أو لا
Elle m’a demandé de *rester.|طلبت مني البقاء.|انقل طلبًا موجّهًا إليك
Il m’a conseillé de *patienter.|نصحني بالانتظار.|انقل نصيحة تلقيتها
Elle m’a expliqué comment *venir.|شرحت لي كيف آتي.|انقل شرحًا لطريقة فعل
Il m’a prévenu que =ça allait durer.|نبّهني إلى أن الأمر سيطول.|انقل تنبيهًا مسبقًا
Il m’a promis de *revenir.|وعدني بالعودة.|انقل وعدًا تلقيته
Elle m’a fait comprendre que =je dérangeais.|أفهمتني أنني أزعجها.|انقل ما فهمته من تلميح
Il m’a répondu que =c’était impossible.|أجابني أن ذلك مستحيل.|انقل مضمون جواب
Il a fini par me dire que =tout allait bien.|قال لي في النهاية إن كل شيء بخير.|اذكر ما قيل أخيرًا بعد تردد
Je me suis dit que =ça valait le coup.|قلت في نفسي إن الأمر يستحق العناء.|انقل حديثك مع نفسك
Je me suis rendu compte que =j’avais oublié mon sac.|أدركت أنني نسيت حقيبتي.|اذكر حقيقة أدركتها
Je suis tombé sur +un vieil ami.|صادفت صديقًا قديمًا.|صف لقاءً أو اكتشافًا بالصدفة
J’ai failli *tomber.|كدت أسقط.|كدت أفعل ذلك لكنه لم يحدث
J’ai eu le temps de *tout voir.|تمكنت من رؤية كل شيء في الوقت المتاح.|أكّد أن الوقت سمح بالفعل
Je n’ai même pas eu le temps de *réagir.|لم أجد حتى وقتًا للرد.|أبرز انعدام الوقت حتى لردّ بسيط
Sans faire exprès, =j’ai tout effacé.|مسحت كل شيء دون قصد.|بيّن أن الفعل غير مقصود
Il s’est passé +quelque chose de bizarre.|حدث شيء غريب.|اذكر ما وقع من أحداث
Le pire, c’est que =personne ne riait.|الأسوأ أن لا أحد كان يضحك.|أبرز أسوأ جانب
Pour finir, =on a pris un taxi.|في النهاية أخذنا سيارة أجرة.|اذكر آخر خطوة
Bref, =j’ai dit oui.|باختصار قلت نعم.|اختم بخلاصة سريعة

Causes et conséquences
C’est parce que =je suis malade.|لأنني مريض.|فسّر السبب المباشر
Comme =il pleut#, on reste ici.|بما أن المطر يهطل سنبقى هنا.|قدّم السبب أولًا ثم النتيجة
Puisque =tu insistes#, je viens.|بما أنك تصر سآتي.|استند إلى سبب معروف للطرفين
Vu que =tu es là#, aide-moi.|بما أنك هنا ساعدني.|برّر أمرًا بحقيقة قائمة في الحديث اليومي
Étant donné que =c’est loin#, partons tôt.|نظرًا لبعد المكان فلننطلق مبكرًا.|قدّم معطًى يبرّر القرار بأسلوب رسمي
Sous prétexte que =je suis jeune#, on ne m’écoute pas.|لا يستمعون إلي بحجة أنني صغير السن.|اذكر ذريعة تشكّ في وجاهتها
Grâce à +toi#, j’ai réussi.|بفضلك نجحت.|انسب نتيجة طيبة إلى سببها
À cause de +la pluie#, on a annulé.|ألغينا بسبب المطر.|اذكر سببًا لنتيجة سيئة غالبًا
À force de *répéter#, j’ai compris.|من كثرة التكرار فهمت.|اربط النتيجة بتكرار الفعل
Faute de ~temps#, on a arrêté.|توقفنا لضيق الوقت.|اذكر ما حال نقصه دون الفعل
Par manque de ~place#, on est restés dehors.|بقينا بالخارج لضيق المكان.|علّل الأمر بنقص مورد
Avec +ce bruit#, je n’entends rien.|مع هذه الضوضاء لا أسمع شيئًا.|بيّن أثر ظرف محيط
Sans +ton aide#, j’étais perdu.|لولا مساعدتك لضعت.|تخيّل ما كان سيحدث لولا عامل ما
C’est pour ça que =je t’appelle.|لهذا أتصل بك.|اربط النتيجة بالسبب السابق
Voilà pourquoi =je préfère attendre.|لذلك أفضل الانتظار.|اختم التفسير بذكر النتيجة
Du coup, =on a changé de plan.|ونتيجة لذلك غيّرنا الخطة.|اذكر النتيجة في الكلام اليومي
Résultat, =on a tout perdu.|والنتيجة أننا خسرنا كل شيء.|أبرز المحصلة باختصار
Alors, =j’ai fait demi-tour.|لذلك عدت أدراجي.|انتقل من السبب إلى ما فعلته
Ça explique pourquoi =il est parti.|هذا يفسر لماذا رحل.|فسّر سبب تصرّف أو حدث
Ça vient du fait que =je dors mal.|يرجع ذلك إلى أنني أنام بشكل سيئ.|ردّ الأمر إلى أصله
La raison, c’est que =je suis seul.|السبب أنني وحدي.|حدّد السبب بوضوح
Si je te dis ça, c’est pour *t’aider.|إنما أقول لك هذا لأساعدك.|بيّن غرضك من إخبار المخاطب
Ce qui fait que =je rentre tard.|مما يجعلني أعود متأخرًا.|أضف نتيجة مترتبة على ما سبق
Ça me donne envie de *voyager.|هذا يجعلني أرغب في السفر.|اذكر رغبة يثيرها شيء
Ça me permet de *souffler.|هذا يتيح لي التقاط أنفاسي.|حدّد ما يتيحه لك أمر
Ça m’empêche de *dormir.|هذا يمنعني من النوم.|حدّد ما يحول دون فعلك
Ça m’oblige à *rester.|هذا يجبرني على البقاء.|اذكر ما تُضطر إليه
Ça m’évite de *payer deux fois.|هذا يجنبني الدفع مرتين.|اذكر ما يعفيك منه شيء
Ça m’aide à *comprendre.|هذا يساعدني على الفهم.|بيّن ما يسهّله لك أمر
Ça me fait penser à +mon père.|هذا يذكّرني بأبي.|اذكر ما يذكّرك به الشيء
Ça m’a appris à *patienter.|علّمني ذلك الصبر.|اذكر مهارة تعلّمتها من تجربة
Ça m’a pris ~trois heures.|استغرق مني ذلك ثلاث ساعات.|حدّد الوقت الذي استغرقه العمل
J’ai tellement ~ri# que j’en ai pleuré.|ضحكت كثيرًا حتى بكيت.|اربط شدة الفعل بنتيجته
Il fait trop ~chaud# pour sortir.|الجو حار جدًا بحيث لا يمكن الخروج.|صف طقسًا يمنع شدته القيام بفعل
C’est assez ~grand# pour deux.|إنه كبير بما يكفي لشخصين.|صف درجة تكفي لغرض
Il y avait tellement de ~monde# qu’on est partis.|كان الزحام شديدًا لدرجة أننا غادرنا.|اربط كثرة شيء بنتيجة
À tel point que =je ne dormais plus.|لدرجة أنني لم أعد أنام.|بيّن مدى الشدة بذكر أثرها
Plus je ~lis#, plus je comprends.|كلما قرأت أكثر فهمت أكثر.|اربط ازدياد أمر بازدياد آخر
Moins je ~dors#, plus je mange.|كلما قل نومي زاد أكلي.|اربط تناقص أمر بازدياد آخر
Pour que ^tu comprennes#, je vais dessiner.|سأرسم كي تفهم.|اذكر غاية يتحقق فيها فعل شخص آخر
Histoire de *changer#, on sort ce soir.|سنخرج الليلة من باب التغيير.|اذكر غرضًا بسيطًا بأسلوب ودّي
Juste pour *voir#, j’ai essayé.|جربت فقط لأرى.|احصر الدافع في غرض واحد
De peur de *rater le bus#, j’ai couru.|ركضت خوفًا من تفويت الحافلة.|اذكر ما فعلته خشية نتيجة
Pour éviter de *perdre du temps#, appelle.|اتصل لتجنب تضييع الوقت.|بيّن ما أردت تفاديه
Au lieu de *râler#, aide-moi.|ساعدني بدلًا من التذمر.|اقترح بديلًا عن فعل
Quitte à *payer#, autant bien manger.|ما دمنا سندفع فلنأكل جيدًا.|اختر الأنسب ما دام أصل الفعل واقعًا
Tant qu’à *faire#, restons dîner.|ما دمنا هنا فلنبق للعشاء.|اقترح استغلال الفرصة ما دمت ستفعل الأمر
Il suffit de *cliquer# pour ouvrir.|تكفي نقرة للفتح.|بيّن أبسط فعل يكفي لتحقيق الغاية
Rien que de *voir ça#, je souris.|مجرد رؤية ذلك تجعلني أبتسم.|أبرز أثر مجرد القيام بفعل
Ça ne fait que *compliquer les choses.|لا يفعل هذا سوى تعقيد الأمور.|احصر الأثر في نتيجة غير مرغوبة

Conditions et hypothèses
Si =tu veux#, je t’accompagne.|إن شئت أرافقك.|قدّم عرضًا مشروطًا بالرغبة
Si jamais =tu passes#, appelle.|إن مررت يومًا فاتصل.|استعدّ لاحتمال قد يحدث
Si j’avais +le temps#, je viendrais.|لو كان لدي وقت لأتيت.|افترض امتلاك شيء غير متاح
Si j’étais ~riche#, je voyagerais.|لو كنت غنيًا لسافرت.|تخيّل نفسك في وضع مختلف
Si j’avais su que =tu venais#, je serais resté.|لو علمت بقدومك لبقيت.|تخيّل نتيجة ماضية لو عرفت الحقيقة
Si seulement je pouvais *partir !|ليتني أستطيع الرحيل!|عبّر عن أمنية يصعب تحقيقها
Même si =tu refuses#, je reste.|حتى إن رفضت سأبقى.|أكّد ثبات القرار رغم شرط
Au cas où tu ~aurais faim#, j’ai du pain.|لدي خبز تحسبًا لشعورك بالجوع.|استعدّ لاحتمال باستعمال صيغة الشرط الفرنسية
À condition que ^tu viennes#, j’accepte.|أوافق بشرط أن تأتي.|اربط الموافقة بشرط صريح
À moins de *courir#, on sera en retard.|سنتأخر ما لم نركض.|اذكر الفعل الوحيد الذي يغيّر النتيجة
Sauf si =tu as mieux#, on garde ça.|سنحتفظ بهذا إلا إذا كان لديك أفضل.|استثنِ حالة محددة من القاعدة
Du moment que =tu es content#, ça me va.|ما دمت سعيدًا فهذا يناسبني.|اعتبر شرطًا واحدًا كافيًا
Pourvu que ^ça marche !|آمل أن ينجح الأمر!|عبّر عن رجاء شديد
En cas de ~retard#, préviens-moi.|في حال التأخر أخبرني.|حدّد التصرّف عند وقوع طارئ
Dans ce cas, =je reste.|في تلك الحالة سأبقى.|اذكر نتيجة للحالة المطروحة
Si ça ne tenait qu’à moi, =on resterait.|لو كان القرار لي وحدي لبقينا.|تخيّل لو انفردت بالقرار
Sans ça, =je serais parti.|لولا ذلك لكنت غادرت.|اذكر ما كان سيحدث لولا ذلك
À défaut de +voiture#, on ira à pied.|لعدم توفر سيارة سنذهب مشيًا.|اقترح بديلًا عند غياب شيء
Imaginons que ^tu sois seul.|لنتخيل أنك وحدك.|ادعُ إلى تخيّل وضع
Supposons que ^ce soit vrai.|لنفترض أن ذلك صحيح.|ضع فرضية للنقاش
Mettons que =tu gagnes#, tu fais quoi ?|لنفترض أنك فزت، ماذا ستفعل؟|افترض حالة بلغة يومية
Tu ferais quoi si =tu perdais tout ?|ماذا ستفعل لو خسرت كل شيء؟|اسأل عن تصرّف في وضع افتراضي
Qu’est-ce qui se passerait si =on arrêtait ?|ماذا سيحدث لو توقفنا؟|اسأل عن نتيجة فرضية
Ça donnerait quoi avec +un peu de lait ?|كيف ستكون النتيجة مع قليل من الحليب؟|استكشف أثر إضافة أو تغيير
Ça serait bien si =tu pouvais venir.|سيكون رائعًا لو أمكنك المجيء.|عبّر عن رغبة بلطف
Si j’en avais les moyens, je ~voyagerais.|لو كانت لدي الإمكانات لسافرت.|اذكر ما كنت ستفعله لو توفرت الإمكانات
À une condition : =tu conduis.|بشرط واحد، أن تقود أنت.|اشترط أمرًا واحدًا
Ça dépend de ce que =tu veux.|يتوقف ذلك على ما تريد.|اربط النتيجة بما يريده الشخص
Que tu le veuilles ou non, =ça change.|سواء أردت أم لا فالأمر يتغير.|بيّن أن الرغبة لا تغيّر النتيجة
Quoi qu’il arrive, =je serai là.|مهما حدث سأكون هناك.|أكّد التزامًا في كل الظروف
Quoi que ^tu fasses#, je te soutiens.|مهما فعلت سأدعمك.|أكّد ثبات موقفك مهما كان الفعل
Où que ^tu sois#, écris-moi.|أينما كنت اكتب لي.|عمّم الحكم على كل مكان
Peu importe si =ça prend du temps.|لا يهم إن استغرق وقتًا.|انفِ أهمية تحقّق شرط
Peu importe +le prix#, je le prends.|مهما كان السعر سآخذه.|اذكر عاملًا لا يؤثر في القرار
Dans tous les cas, =on te préviendra.|سنخبرك في جميع الأحوال.|حدّد ما يسري في جميع الحالات
Au pire, =on rentre à pied.|في أسوأ الأحوال نعود مشيًا.|اذكر أسوأ احتمال
Au mieux, =on gagne une heure.|في أحسن الأحوال نربح ساعة.|اذكر أفضل احتمال
Dans le doute, =je préfère vérifier.|حين أشك أفضّل التحقق.|اقترح احتياطًا عند الشك
Si ça se trouve, =il dort.|ربما يكون نائمًا.|اطرح تخمينًا عفويًا
Il suffit que ^tu sois là.|يكفي أن تكون هنا.|حدّد شرطًا يكفي وحده
Il faudrait que ^tu me dises quand.|ينبغي أن تخبرني متى.|اطلب فعلًا بطريقة غير مباشرة
Encore faut-il que ^ça marche.|لكن يجب أولًا أن ينجح الأمر.|نبّه إلى شرط لازم ربما أُغفل
Ça ne tient qu’à toi de *changer.|الأمر متروك لك وحدك لتتغير.|اجعل القرار بيد المخاطب وحده
Ça ne dépend pas de +moi.|هذا لا يتوقف عليّ.|انفِ سلطة شخص على النتيجة
Ce serait dommage de *rater ça.|سيكون من المؤسف تفويت هذا.|نبّه إلى فرصة قد يؤسف تفويتها
Ce n’est pas impossible que ^ça arrive.|ليس مستحيلًا أن يحدث ذلك.|اترك احتمالًا قائمًا بتحفّظ
Je donnerais tout pour *le revoir.|سأعطي كل شيء لأراه مجددًا.|عبّر عن شدة التمنّي
J’aurais pu *faire mieux.|كان بإمكاني أن أفعل أفضل.|اذكر فرصة ماضية لم تستغلها
Je m’en serais voulu de *partir.|كنت سألوم نفسي لو رحلت.|تخيّل ندمك لو فعلت شيئًا
Je n’aurais jamais cru que =ça marcherait.|لم أكن لأصدق أن الأمر سينجح.|أظهر الدهشة من نتيجة لم تتوقعها قط

Sentiments et réactions
Je suis content de *te retrouver.|أنا سعيد بلقائك مجددًا.|عبّر عن سرورك بفعل تقوم به
Je suis heureux que ^tu sois là.|يسعدني وجودك هنا.|أظهر سعادتك بحدث يخصّ غيرك
Ça me fait plaisir de *t’entendre.|يسرني أن أسمع صوتك.|اذكر فعلًا يسعدك
Je suis ravi de +cette nouvelle.|أنا مسرور بهذا الخبر.|عبّر عن فرح كبير بخبر أو أمر
J’ai hâte de *te revoir.|أتوق لرؤيتك مجددًا.|عبّر عن شوق لفعل قريب
Il me tarde de *rentrer.|أشتاق إلى العودة.|أظهر نفاد صبرك شوقًا
Je me réjouis de *vous rencontrer.|يسعدني أن ألتقي بكم.|عبّر عن التطلّع بسرور
Je suis fier de +toi.|أنا فخور بك.|اذكر من أو ما تفخر به
Je suis soulagé de *savoir ça.|ارتحت لمعرفة ذلك.|صف ارتياحك بعد قلق
Ça me fait du bien de *marcher.|المشي يريحني.|اذكر ما يمنحك راحة نفسية أو جسدية
Ça me manque de *jouer au foot.|أفتقد لعب الكرة.|اذكر نشاطًا تفتقد القيام به
Ce qui me manque, c’est +la mer.|ما أفتقده هو البحر.|أبرز ما تشتاق إليه
J’ai un faible pour +le chocolat.|لدي ولع بالشوكولاتة.|عبّر عن ولع خاص
Je tiens beaucoup à +cette photo.|هذه الصورة عزيزة عليّ جدًا.|حدّد شيئًا عزيزًا عليك
Je rêve de *faire le tour du monde.|أحلم بالسفر حول العالم.|اذكر طموحًا تحلم به
Je suis tombé amoureux de +cette ville.|وقعت في حب هذه المدينة.|صف تعلّقًا شديدًا بشخص أو مكان
Je m’inquiète pour +ma sœur.|أقلق على أختي.|عبّر عن قلقك على شخص
J’ai peur de *me tromper.|أخاف أن أخطئ.|اذكر فعلًا تخشى القيام به
J’ai peur que ^tu partes.|أخشى أن تغادر.|اذكر حدثًا تخشى وقوعه
Ce qui m’inquiète, c’est +son silence.|ما يقلقني هو صمته.|حدّد مصدر القلق
Je stresse à l’idée de *parler en public.|أتوتر لفكرة التحدث أمام الجمهور.|صف توترك لمجرد التفكير في فعل
Je suis gêné de *demander ça.|أشعر بالحرج من طلب هذا.|اذكر ما يسبب لك حرجًا
J’ai honte de +mon comportement.|أخجل من تصرفي.|بيّن ما تخجل منه
Je m’en veux de *ne pas être venu.|ألوم نفسي لأنني لم أحضر.|لُم نفسك على تصرّف
Je regrette de *ne pas avoir insisté.|أندم على عدم إصراري.|عبّر عن ندم على ما فعلت أو تركت
Je suis déçu par +le résultat.|خاب أملي في النتيجة.|اذكر مصدر خيبة أملك
Ça me fait de la peine de *le voir comme ça.|يؤلمني أن أراه هكذا.|صف ما يؤلمك نفسيًا
Je suis triste que ^ce soit fini.|يحزنني أن الأمر انتهى.|عبّر عن حزنك لحدوث شيء
Je n’en peux plus de *courir partout.|لم أعد أتحمل الركض في كل اتجاه.|بيّن أنك بلغت حدّ الاحتمال
J’en ai assez de *faire la queue.|سئمت الانتظار في الطابور.|عبّر عن السأم من فعل متكرر
J’en ai marre de +ce bruit.|سئمت هذا الضجيج.|عبّر عن الضيق بلغة غير رسمية
Je supporte mal +la chaleur.|يصعب علي تحمل الحر.|اذكر ما يصعب عليك تحمّله
Je déteste *attendre.|أكره الانتظار.|صرّح بكراهية فعل
Ça m’agace quand =on me coupe la parole.|يزعجني أن يقاطعني أحد.|صف موقفًا يثير انزعاجك
Je suis en colère contre +lui.|أنا غاضب منه.|حدّد من تغضب منه
Je lui en veux de *ne rien dire.|أعتب عليه لأنه لا يقول شيئًا.|عاتب شخصًا على تصرّفه
Ça me rend ~nerveux.|هذا يجعلني متوترًا.|اذكر الأثر النفسي لشيء عليك
Ça me fait peur de *conduire la nuit.|تخيفني القيادة ليلًا.|اذكر الفعل الذي يخيفك
Je suis surpris de *te voir ici.|فوجئت برؤيتك هنا.|أبدِ دهشتك من وقوع أمر
Je ne m’attendais pas à +ça.|لم أتوقع هذا.|اذكر ما خالف توقّعاتك
C’est fou comme =le temps passe vite !|ما أسرع مرور الوقت!|تعجّب من شدة أمر
Quelle chance de *vivre ici !|يا له من حظ أن نعيش هنا!|عبّر عن حسن الحظ
Quel plaisir de *vous revoir !|يا لسعادتي برؤيتكم مجددًا!|رحّب بفعل يسرّك
Heureusement que =tu es venu !|لحسن الحظ أنك أتيت!|أبدِ ارتياحًا لحدوث ما أنقذ الموقف
Dommage que ^tu ne puisses pas rester.|مؤسف أنك لا تستطيع البقاء.|عبّر عن الأسف لواقع
Ça me rassure de *t’entendre dire ça.|يطمئنني سماعك تقول هذا.|اذكر ما يبعث الطمأنينة
Je me sens ~à l’aise ici.|أشعر بالراحة هنا.|صف شعورك الحالي
Je suis d’humeur à *danser.|مزاجي مناسب للرقص.|حدّد ما تميل إليه في مزاجك الحالي
Je n’ai pas le cœur à *rire.|لا أجد في نفسي رغبة في الضحك.|بيّن افتقاد الرغبة بسبب حالتك النفسية
J’ai le sentiment de *tourner en rond.|أشعر أنني أدور في حلقة مفرغة.|عبّر عن إحساسك بما تفعله

Relations et politesse
Tu as déjà rencontré +ma cousine ?|هل سبق أن التقيت بابنة عمي؟|اسأل عن لقاء سابق بشخص
Je te laisse faire connaissance avec +Lina.|أتركك تتعرف على لينا.|اترك شخصين ليتعارفا
On s’est rencontrés ~au lycée.|التقينا في الثانوية.|اذكر ظروف التعارف
On se connaît depuis +le collège.|نعرف بعضنا منذ المرحلة الإعدادية.|حدّد بداية المعرفة المستمرة
Je m’entends bien avec +mes voisins.|علاقتي جيدة بجيراني.|صف علاقة يسودها التفاهم
Je suis proche de +ma famille.|أنا قريب من عائلتي.|عبّر عن قرب عاطفي
Je suis en contact avec +son frère.|أنا على تواصل مع أخيه.|اذكر من تتواصل معه
J’ai perdu de vue +mes anciens collègues.|انقطعت صلتي بزملائي القدامى.|اذكر من انقطعت صلتك به
J’ai des nouvelles de +Samir.|لدي أخبار عن سمير.|أخبر بوصول أخبار شخص
Comment se porte +ta mère ?|كيف صحة والدتك؟|اسأل بأدب عن الصحة والحال
Qu’est-ce que devient +ta sœur ?|ما أخبار أختك؟|اسأل عن مستجدات شخص غائب
Tu diras à Paul que =je l’attends.|أخبر بول أنني أنتظره.|اطلب نقل رسالة
Embrasse +les enfants# pour moi.|قبّل الأطفال نيابة عني.|اطلب تبليغ مودّتك بالنيابة عنك
Je vous souhaite +un bon séjour.|أتمنى لكم إقامة طيبة.|قدّم أمنية بأسلوب مهذّب
Bonne chance pour +ton examen !|حظًا موفقًا في امتحانك!|تمنّ التوفيق في مناسبة
Profite bien de +tes vacances !|استمتع بعطلتك!|شجّع على الاستمتاع بفرصة
Amuse-toi bien ~ce soir !|استمتع بوقتك هذا المساء!|تمنّ وقتًا ممتعًا
Bienvenue à +Rabat !|مرحبًا بك في الرباط!|رحّب بشخص في مكان
Installe-toi ~où tu veux.|اجلس حيث شئت.|ادعُ الضيف إلى الجلوس براحة
Sers-toi de +ce que tu veux.|خذ ما تشاء.|دع الضيف يأخذ بنفسه ما يشاء
Je peux vous proposer +du thé ?|هل أقدم لكم شايًا؟|اعرض ضيافة بأدب
Je vous en prie, ~entrez.|تفضلوا بالدخول.|ادعُ شخصًا للتفضّل بفعل
Après vous, ~madame.|تفضلي قبلي يا سيدتي.|أعطِ الأولوية لغيرك في المرور
Merci pour +le cadeau.|شكرًا على الهدية.|اشكر على شيء
Merci d’avoir ~pensé à moi.|شكرًا لأنك فكرت فيّ.|اشكر على فعل اكتمل
Je te remercie de *m’avoir prévenu.|أشكرك على تنبيهي.|وجّه شكرًا شخصيًا عن فعل
C’est sympa de *m’attendre.|من اللطيف أن تنتظرني.|أثنِ على لطف شخص
Tu as bien fait de *m’appeler.|أحسنت بالاتصال بي.|أيّد قرارًا اتُّخذ بالفعل
Je te dois +un café.|أنا مدين لك بقهوة.|اذكر ما تدين به لشخص
C’est grâce à toi si =j’ai réussi.|نجحت بفضلك.|انسب الفضل للمخاطب
Je suis désolé de *te déranger.|آسف لإزعاجك.|اعتذر عن فعل
Pardon pour +le bruit.|عذرًا على الضجيج.|اطلب العذر عن إزعاج
Excuse-moi si =je t’ai blessé.|سامحني إن جرحتك.|اعتذر عن أذى محتمل
Je m’excuse d’avoir ~oublié ton anniversaire.|أعتذر عن نسيان عيد ميلادك.|اعتذر عن فعل ماضٍ محدّد
Je ne voulais pas *te vexer.|لم أرد إغضابك.|انفِ قصد الإساءة
Ce n’était pas mon intention de *partir sans toi.|لم أكن أنوي المغادرة من دونك.|وضّح أن الفعل لم يكن مقصودًا
Je te demande pardon pour +mes paroles.|أطلب منك العفو عن كلامي.|اطلب الصفح بوضوح
Ne le prends pas mal, mais =je préfère partir.|لا تسئ فهمي لكنني أفضل الرحيل.|لطّف كلامًا قد يُفهم خطأ
Je ne t’en veux pas si =tu refuses.|لن ألومك إن رفضت.|طمئن مخاطبك إلى أنك لن تلومه
Ça ne me dérange pas de *rester.|لا يزعجني البقاء.|أبدِ استعدادًا دون انزعاج
Tu n’as pas à *te justifier.|لا داعي لتبرير موقفك.|طمئن شخصًا إلى أنه غير ملزم
Compte sur moi pour *t’aider.|اعتمد علي لمساعدتك.|اعرض مساعدة مؤكّدة
Je suis là si =tu as besoin de moi.|أنا هنا إن احتجت إليّ.|أكّد استعدادك للمساندة عند الحاجة
Tu peux me faire confiance pour +ça.|يمكنك أن تثق بي في هذا.|طمئن شخصًا إلى إمكان الوثوق بك
Je te promets que =je serai là.|أعدك أنني سأكون هناك.|التزم بوعد صريح
Je garde +ton secret# pour moi.|سأحتفظ بسرك لنفسي.|تعهّد بكتمان أمر
Je tiens à *te remercier.|أحرص على شكرك.|عبّر عن اهتمام خاص بفعل
Ça me touche que ^tu penses à moi.|يؤثر فيّ أنك تفكر فيّ.|أظهر تأثّرك بمبادرة
Je suis de tout cœur avec +vous.|أنا معكم من كل قلبي.|عبّر عن التضامن الصادق
N’oublie pas que =je suis là.|لا تنس أنني هنا.|ذكّر بحقيقة مهمة

Achats et repas
Je vais vous prendre +deux croissants.|سآخذ منكم قطعتي كرواسون.|اطلب سلعة من بائع بأسلوب طبيعي
Pour moi, ce sera +une salade.|بالنسبة لي سآخذ سلطة.|حدّد طلبك عند أخذ الطلبات
Je prendrai la même chose que +lui.|سآخذ مثل ما طلب.|اطلب مثل اختيار شخص آخر
Il vous reste +du pain ?|هل بقي لديكم خبز؟|اسأل عمّا تبقّى لدى البائع
Vous faites +des sandwichs ?|هل تحضّرون شطائر؟|اسأل إن كان المحل يقدّم منتجًا
Vous servez encore ~à cette heure-ci ?|هل ما زلتم تقدمون الطعام في هذه الساعة؟|تحقّق من استمرار الخدمة
Une table pour ~quatre#, s’il vous plaît.|طاولة لأربعة من فضلكم.|اطلب طاولة وحدّد عدد الأشخاص
J’ai réservé au nom de +Martin.|حجزت باسم مارتان.|اذكر الاسم المسجّل في الحجز
On peut s’installer ~dehors ?|هل يمكننا الجلوس بالخارج؟|استأذن في الجلوس بمكان
Qu’est-ce que vous conseillez comme ~dessert ?|ماذا تنصحون للتحلية؟|اطلب توصية ضمن صنف معين
C’est servi avec +des frites ?|هل يقدم مع بطاطس مقلية؟|استفسر عمّا يرافق الطبق
Je le voudrais sans +oignons.|أريده بلا بصل.|اطلب حذف مكوّن
Vous pouvez remplacer le riz par +des légumes ?|هل يمكنكم استبدال الأرز بالخضروات؟|اطلب بديلًا لأحد مكونات الطبق
Je suis allergique à +la noix de coco.|لدي حساسية من جوز الهند.|نبّه إلى مادة تسبب لك الحساسية
Je ne mange pas de ~viande.|لا آكل اللحم.|حدّد طعامًا لا تتناوله
Je vais rester sur +le menu du jour.|سأكتفي بقائمة اليوم.|أكّد تمسّكك باختيارك
Il manque +une fourchette.|تنقصنا شوكة.|نبّه إلى شيء ناقص على المائدة
On attend encore +nos boissons.|ما زلنا ننتظر مشروباتنا.|ذكّر بطلب لم يصل
Ce n’est pas ce que =j’ai commandé.|هذا ليس ما طلبت.|أشر إلى خطأ فيما قُدّم لك
Je peux avoir un peu plus de ~sauce ?|هل يمكنني الحصول على مزيد من الصلصة؟|اطلب كمية إضافية صغيرة
Il y en a assez pour ~trois ?|هل الكمية تكفي لثلاثة؟|اسأل إن كانت الكمية تكفي لعدد معيّن
Je t’en garde +une part ?|هل أترك لك حصة منه؟|اعرض الاحتفاظ بحصة لشخص
J’en reprendrais bien ~un peu.|أود قليلًا آخر منه.|اطلب المزيد بلطف
Tu me passes +le sel ?|هل تناولني الملح؟|اطلب من جليسك مناولتك شيئًا
Tu en veux encore, de +la soupe ?|هل تريد مزيدًا من الحساء؟|اعرض كمية إضافية
Ça a un goût de ~citron.|له نكهة الليمون.|صف النكهة
C’est moi qui ~invite.|الحساب عليّ.|أكّد أنك أنت من يقوم بالفعل، والمقصود هنا أنك تتكفّل بالحساب
On partage +l’addition ?|هل نتقاسم الحساب؟|اقترح تقاسم شيء
Je règle par ~carte.|سأدفع بالبطاقة.|حدّد وسيلة الدفع
Vous acceptez +les espèces ?|هل تقبلون الدفع نقدًا؟|تحقّق من قبول وسيلة دفع
Ça se vend par ~lot de trois ?|هل يباع في مجموعات من ثلاث؟|اسأل عن وحدة البيع
Ça revient à combien par ~personne ?|كم تبلغ التكلفة لكل شخص؟|استفسر عن حصة الواحد من التكلفة
C’est combien le ~kilo ?|كم سعر الكيلو؟|اسأل عن سعر الوحدة
Il est à combien, +ce pull ?|كم ثمن هذه السترة؟|اسأل عن سعر سلعة مذكّرة
Vous avez ça en ~bleu ?|هل لديكم هذا باللون الأزرق؟|اسأل عن لون أو مقاس آخر
Je fais du ~quarante.|مقاسي أربعون.|اذكر مقاسك بالأرقام
Je trouve que ça me va ~bien.|أرى أنه يناسبني جيدًا.|قيّم مدى ملاءمة اللباس
Je peux l’essayer ~ici ?|هل يمكنني تجربته هنا؟|استأذن بتجربة السلعة
Je cherche quelque chose de ~moins cher.|أبحث عن شيء أرخص.|اذكر صفة ما تبحث عنه
Vous avez autre chose à *me proposer ?|هل لديكم شيء آخر تقترحونه عليّ؟|اطلب اقتراح بديل
C’est pour offrir à +mon frère.|هذه هدية لأخي.|حدّد متلقّي الهدية
Je vais réfléchir pour +la veste.|سأفكر في أمر السترة.|أجّل قرار الشراء للتفكير
Je repars avec +celui-ci.|سآخذ هذا معي.|أعلن اختيار السلعة نهائيًا
Il y a une réduction sur +cet article ?|هل يوجد تخفيض على هذه السلعة؟|استفسر عن تخفيض
C’est compris dans +le prix ?|هل هذا مشمول في الثمن؟|تحقّق من شمول السعر لخدمة
Il y a une erreur sur +le ticket.|هناك خطأ في الإيصال.|حدّد موضع خطأ في الحساب
Je voudrais échanger +ces chaussures.|أود استبدال هذا الحذاء.|اطلب استبدال سلعة
C’est garanti pendant ~deux ans ?|هل هو مضمون لسنتين؟|تحقّق من مدة الضمان
Je n’ai que +cinquante euros# sur moi.|ليس معي سوى خمسين يورو.|حدّد المبلغ الوحيد بحوزتك
Vous avez la monnaie sur ~vingt euros ?|هل لديكم فكة عشرين يورو؟|اطلب صرف ورقة نقدية

Trajets et lieux
Je vais chez +le médecin.|أنا ذاهب إلى الطبيب.|حدّد وجهتك إلى شخص أو مكان عمله
Je reviens de +la piscine.|أعود من المسبح.|اذكر المكان الذي تعود منه
Je viens chercher +ma fille.|أتيت لاصطحاب ابنتي.|اذكر من جئت لاصطحابه أو ما جئت لأخذه
Je pars pour +Marrakech.|أنطلق إلى مراكش.|أعلن وجهة السفر
Je suis en route pour +la gare.|أنا في الطريق إلى المحطة.|حدّد وجهتك وأنت في الطريق
Je suis à ~dix minutes# de chez toi.|أبعد عشر دقائق عن بيتك.|قدّر المسافة بالوقت
Je suis coincé ~dans le métro.|أنا عالق في المترو.|اذكر أين تعذّرت عليك الحركة
J’arrive dans ~cinq minutes.|أصل بعد خمس دقائق.|حدّد المدة الباقية لوصولك
Je passe prendre +les enfants.|سأمر لاصطحاب الأطفال.|اذكر من ستمرّ لاصطحابه
Je t’emmène ~au travail.|سأوصلك إلى العمل.|اعرض اصطحاب شخص إلى مكان
Tu me déposes à +la gare ?|هل تنزلني عند المحطة؟|اطلب النزول في مكان محدّد
Je te retrouve à +la sortie.|ألقاك عند المخرج.|اتفق على نقطة التلاقي
Je t’attends à côté de +la banque.|أنتظرك بجانب البنك.|حدّد موقع انتظارك بجوار معلم
Je suis juste en face de +la mairie.|أنا مقابل البلدية مباشرة.|اذكر المعلم المقابل لك مباشرة
C’est entre +la poste et la banque.|يقع بين البريد والبنك.|حدّد موقعًا بين معلمين
C’est au bout de +la rue.|إنه في آخر الشارع.|دلّ على نهاية الطريق
C’est à gauche en ~sortant.|إنه يسارًا عند الخروج.|حدّد اليسار بحسب اتجاه الحركة
C’est par où pour aller à +la plage ?|من أين أذهب إلى الشاطئ؟|اطلب إرشادات للوصول
Où est-ce qu’on prend +le tram ?|من أين نستقل الترام؟|اسأل عن نقطة ركوب وسيلة نقل
Quel bus va à +la gare ?|أي حافلة تذهب إلى المحطة؟|اسأل عن خط الحافلة المناسب
Ce train s’arrête à +Rabat ?|هل يتوقف هذا القطار في الرباط؟|تحقّق من توقف القطار بمحطة
Ça passe par +le centre ?|هل يمر بوسط المدينة؟|اسأل عن مكان يمر به الخط
Je descends à +la prochaine station.|سأنزل في المحطة المقبلة.|حدّد محطة نزولك
Il faut changer à +Châtelet.|يجب تبديل الخط في شاتليه.|أرشد إلى محطة تبديل الخط
Il reste combien d’arrêts avant +la gare ?|كم محطة بقيت قبل محطة القطار؟|اسأل عن عدد المحطات المتبقية
Il faut prévoir ~une heure# de trajet.|يجب تخصيص ساعة للطريق.|حدّد الوقت الواجب تخصيصه للرحلة
On y va en ~voiture ?|هل نذهب بالسيارة؟|اقترح وسيلة نقل
On en a pour combien de temps jusqu’à +Paris ?|كم يستغرق وصولنا إلى باريس؟|اسأل عن مدة الرحلة إلى وجهة
J’ai raté +ma correspondance.|فاتتني رحلة الربط.|اذكر رحلة فاتتك
Je me suis trompé de ~ligne.|أخطأت في اختيار الخط.|أخبر عن خطأ في اختيار الطريق أو الخط
J’ai pris +la mauvaise sortie.|سلكت المخرج الخطأ.|اذكر المسار الذي سلكته
Je ne sais plus par où *passer.|لم أعد أعرف من أين أمر.|عبّر عن الحيرة في اختيار الطريق
Je suis perdu dans +ce quartier.|تهت في هذا الحي.|حدّد المكان الذي تهت فيه
On est dans le bon sens pour +Lyon ?|هل نحن في الاتجاه الصحيح نحو ليون؟|تحقّق من صحة الاتجاه
Vous allez jusqu’à +la gare ?|هل تذهبون حتى المحطة؟|اسأل عن أبعد وجهة تصل إليها الوسيلة
Suivez +les panneaux.|اتبعوا اللافتات.|وجّه شخصًا لاتباع علامات
Prenez la première à ~droite.|اسلكوا أول طريق يمينًا.|حدّد جهة أول منعطف
Continuez jusqu’à +la place.|واصلوا حتى الساحة.|دلّ على نقطة انتهاء السير
Tournez après +le pont.|انعطفوا بعد الجسر.|حدّد معلمًا يليه الانعطاف
Il faut longer +la rivière.|عليكم السير بمحاذاة النهر.|وجّه إلى السير بمحاذاة معلم
Vous verrez +une pharmacie# sur votre droite.|سترون صيدلية على يمينكم.|اذكر علامة ستظهر على اليمين
Je peux me garer ~ici ?|هل يمكنني الركن هنا؟|استأذن بركن السيارة
Il y a un parking près de +l’hôtel ?|هل يوجد موقف قرب الفندق؟|اسأل عن موقف قريب من معلم
Un aller simple pour +Tanger#, s’il vous plaît.|تذكرة ذهاب إلى طنجة من فضلكم.|اطلب تذكرة ذهاب دون عودة
C’est quel quai pour +Bordeaux ?|أي رصيف لقطار بوردو؟|اسأل عن رصيف قطار وجهة محددة
Le départ est prévu à ~midi.|المغادرة مقررة ظهرًا.|اذكر موعد المغادرة المخطّط
Le train a ~vingt minutes# de retard.|القطار متأخر عشرين دقيقة.|حدّد مدة تأخر القطار
J’ai une réservation pour ~deux nuits.|لدي حجز لليلتين.|اذكر مدة الحجز
À quelle heure faut-il rendre +la chambre ?|في أي ساعة يجب إخلاء الغرفة؟|اسأل عن موعد إخلاء الغرفة
Est-ce que le petit déjeuner est inclus dans +le tarif ?|هل الفطور مشمول في السعر؟|تحقّق من شمول السعر للفطور

Travail et échanges pratiques
Je travaille dans +le commerce.|أعمل في التجارة.|حدّد قطاع عملك
Je travaille chez +un artisan.|أعمل لدى حرفي.|اذكر الجهة التي تعمل لديها
Je suis chargé de *former les nouveaux.|أنا مكلف بتدريب الجدد.|اذكر مهمة كُلّفت بها
Je suis responsable de +cette équipe.|أنا مسؤول عن هذا الفريق.|حدّد نطاق مسؤوليتك
Je travaille sur +un nouveau projet.|أعمل على مشروع جديد.|اذكر المشروع الذي تعمل عليه
Je suis en congé jusqu’à ~lundi.|أنا في إجازة حتى الاثنين.|حدّد نهاية إجازتك
Je fais des études de ~droit.|أدرس القانون.|اذكر تخصص دراستك
Je suis en première année de ~médecine.|أنا في السنة الأولى من دراسة الطب.|عرّف بتخصصك في السنة الأولى
Je cherche du travail dans +la vente.|أبحث عن عمل في المبيعات.|حدّد مجال العمل المطلوب
Je postule pour +ce poste.|أتقدم لهذه الوظيفة.|اذكر الوظيفة التي تتقدم إليها
J’ai de l’expérience en ~comptabilité.|لدي خبرة في المحاسبة.|اذكر مجال خبرتك
Je suis disponible à partir de ~janvier.|أنا متاح ابتداء من يناير.|حدّد بداية توفّرك للعمل
J’ai rendez-vous avec +la directrice.|لدي موعد مع المديرة.|اذكر الشخص الذي لديك موعد معه
Je suis là pour *voir Paul.|أنا هنا لمقابلة بول.|وضّح غرض حضورك
Je vous contacte suite à +votre annonce.|أتواصل معكم بخصوص إعلانكم.|اربط اتصالك بإعلان أو حدث سابق
Je reviens vers vous concernant +le devis.|أعاود التواصل معكم بخصوص عرض السعر.|عاود التواصل بشأن موضوع محدد
Je vous écris pour *confirmer ma présence.|أكتب إليكم لتأكيد حضوري.|وضّح غرض المراسلة
Je vous joins +le document.|أرفق لكم الوثيقة.|أشر إلى ملف ترفقه
Vous trouverez ci-joint +mon CV.|ستجدون سيرتي الذاتية مرفقة.|نبّه إلى مرفق بصيغة رسمية
Je vous confirme que =tout est prêt.|أؤكد لكم أن كل شيء جاهز.|أكّد معلومة للمخاطب
Je vous remercie pour +votre retour.|أشكركم على ردكم.|اشكر على رد أو خدمة بأدب
Je reste disponible pour +toute question.|أبقى متاحًا لأي سؤال.|اعرض استعدادك للمتابعة
Je me permets de *vous relancer.|أسمح لنفسي بتذكيركم بطلبي.|مهّد بلطف لمبادرة قد تزعج المخاطب
Je fais suite à +notre échange.|أتابع معكم حديثنا السابق.|اربط رسالتك بمحادثة سابقة
J’attends toujours +votre réponse.|ما زلت أنتظر ردكم.|ذكّر بأنك ما زلت تنتظر
Je n’ai pas reçu +le fichier.|لم أتلق الملف.|أبلغ بعدم وصول شيء
J’ai bien reçu +votre message.|وصلتني رسالتكم بالفعل.|أكّد الاستلام
Je vous envoie ça dès que =c’est prêt.|أرسل لكم ذلك فور جاهزيته.|عِد بالإرسال عند تحقق شرط
Vous pouvez me joindre ~par téléphone.|يمكنكم التواصل معي هاتفيًا.|حدّد وسيلة التواصل معك
Je suis joignable jusqu’à ~dix-huit heures.|يمكن الاتصال بي حتى السادسة مساء.|حدّد آخر وقت يمكن الاتصال بك فيه
Je voudrais parler à +la personne responsable.|أود التحدث إلى المسؤول.|اطلب التحدث إلى شخص بأدب
C’est au sujet de +ma candidature.|الأمر يتعلق بترشحي.|حدّد موضوع الاتصال
Je vous passe +ma collègue.|أحوّلكم إلى زميلتي.|حوّل المكالمة إلى شخص آخر
Je rappelle de la part de +Karim.|أعاود الاتصال نيابة عن كريم.|اذكر من تعاود الاتصال باسمه
Je n’ai pas réussi à *vous joindre.|لم أتمكن من الاتصال بكم.|أخبر عن محاولة لم تنجح
Je vous mets en relation avec +le service client.|أوصلكم بخدمة العملاء.|اربط المتصل بالجهة المعنية
Où en est +le dossier ?|إلى أين وصل الملف؟|استفسر عن تقدّم ملف أو مهمة
On en est à +la dernière étape.|وصلنا إلى المرحلة الأخيرة.|حدّد المرحلة التي وصلت إليها المجموعة
Il nous reste à *vérifier les chiffres.|بقي علينا التحقق من الأرقام.|اذكر الخطوة المتبقية
Il nous faut encore +un document.|ما زلنا نحتاج إلى وثيقة.|حدّد ما لا يزال مطلوبًا
C’est à rendre pour ~demain.|يجب تسليم هذا غدًا.|حدّد مهلة التسليم
C’est à qui de *commencer ?|دور من أن يبدأ؟|اسأل من عليه الدور
Je n’ai pas accès à +mon compte.|لا أستطيع الدخول إلى حسابي.|بيّن تعذّر الوصول إلى مورد
Il faut fournir +un justificatif.|يجب تقديم وثيقة إثبات.|اذكر وثيقة مطلوبة
Je dois m’adresser à qui pour +le dossier ?|إلى من أتوجه بخصوص الملف؟|استفسر عمّن ينبغي مراجعته
Je viens de la part de +Madame Leroy.|أتيت من طرف السيدة لوروا.|اذكر من أحالك أو أرسلك
J’ai un souci pour *me connecter.|أواجه صعوبة في تسجيل الدخول.|اشرح صعوبة عملية تواجهك
Je vous tiens au courant de +la suite.|سأطلعكم على المستجدات.|عِد بإطلاع المخاطب على المستجدات
Je vous fais suivre +le mail.|أعيد توجيه البريد الإلكتروني إليكم.|أبلغ بإعادة توجيه رسالة
Je vous laisse le soin de *vérifier.|أترك لكم مهمة التحقق.|فوّض مهمة بأسلوب مهذّب

Comparer et préciser
C’est plus ~simple# que prévu.|إنه أبسط مما كان متوقعًا.|قارن الواقع بما كان متوقعًا
C’est moins cher que +le train.|هذا أرخص من القطار.|اذكر ما يفوق الشيء سعرًا
C’est aussi ~bon# qu’avant.|إنه بنفس جودة السابق.|أكّد تساوي الصفة مع السابق
Ce n’est pas aussi ~loin# que ça.|ليس بعيدًا إلى هذا الحد.|خفّف تقدير درجة صفة
Ça coûte deux fois plus que +le mien.|ثمنه ضعف ثمن ما لدي.|قارن سعرًا بضعف آخر
J’en ai autant que +toi.|لدي منه بقدر ما لديك.|عبّر عن تساوي الكميتين
J’ai plus de ~temps# que toi.|لدي وقت أكثر منك.|قارن كمية أكبر بما لدى غيرك
Je préfère le thé à +la limonade.|أفضل الشاي على الليمونادة.|اذكر ما تفضّل الشاي عليه
Je préfère *marcher# plutôt que de conduire.|أفضل المشي على القيادة.|فضّل فعلًا على آخر صراحة
J’aime mieux *rester ici.|أفضل البقاء هنا.|اذكر ما تفضّل فعله
Je choisirais plutôt +celui-là.|أميل لاختيار ذاك.|قدّم اختيارًا شخصيًا بتحفّظ
Entre les deux, je prends +le premier.|من بين الاثنين آخذ الأول.|احسم الاختيار بين اثنين
Je penche pour +la deuxième option.|أميل إلى الخيار الثاني.|عبّر عن ميل قبل القرار
Il n’y a rien de mieux que +le repos.|لا شيء أفضل من الراحة.|امدح خيارًا بوصفه الأفضل
C’est ce qu’il y a de mieux pour *apprendre.|هذا أفضل ما يوجد للتعلم.|حدّد أنسب وسيلة لغاية
C’est le meilleur ~film# que j’aie vu.|هذا أفضل فيلم شاهدته.|قيّم شيئًا بأنه الأفضل في تجربتك
C’est la seule chose qui =me dérange.|هذا الشيء الوحيد الذي يزعجني.|احصر الصفة في أمر واحد
Ça vaut mieux que *ne rien faire.|هذا أفضل من عدم فعل شيء.|فضّل وضعًا على بديل أسوأ
Ça revient au même que de *refuser.|هذا يعادل الرفض.|بيّن تكافؤ النتيجة بين فعلين
C’est pareil pour +moi.|الأمر نفسه بالنسبة إلي.|حدّد من ينطبق عليه الأمر أيضًا
Contrairement à +toi#, je préfère le froid.|بخلافك أفضل البرد.|قدّم الطرف المخالف في المقارنة
Par rapport à +hier#, ça va mieux.|بالمقارنة مع أمس تحسن الوضع.|حدّد مرجع المقارنة
À côté de +ça#, le reste est facile.|مقارنة بهذا فالباقي سهل.|أبرز الفارق بالمقارنة مع أمر آخر
Ça n’a rien à voir avec +avant.|الأمر مختلف تمامًا عن السابق.|شدّد على الاختلاف الكبير
C’est différent de +ce que j’imaginais.|هذا مختلف عما تخيلته.|اذكر ما يختلف عنه الواقع
Ça se rapproche de +mon idée.|هذا قريب من فكرتي.|أشر إلى تشابه تقريبي
C’est l’inverse de +ce que je veux.|هذا عكس ما أريد.|بيّن التعارض مع المطلوب
C’est tout le contraire de +ce qu’on m’a dit.|هذا عكس ما قيل لي تمامًا.|شدّد على التناقض التام
Ça fait à peu près ~dix euros.|المجموع عشرة يوروهات تقريبًا.|أعطِ مجموعًا تقريبيًا
Il y en a au moins ~vingt.|يوجد منها عشرون على الأقل.|حدّد أدنى عدد ممكن
Il faut compter entre ~cinq et dix minutes.|ينبغي توقع ما بين خمس وعشر دقائق.|قدّر المقدار بين حدّين
Il me manque ~deux euros.|ينقصني يوروان.|اذكر المقدار الناقص
J’en ai pour ~cent euros# de courses.|تبلغ قيمة مشترياتي مئة يورو.|قدّر تكلفة المشتريات
Il me reste à peine ~une heure.|بالكاد تبقت لي ساعة.|أبرز ضآلة المتبقي
Je n’ai pas assez de ~place.|ليس لدي متسع كافٍ.|عبّر عن عدم كفاية الكمية
Il y a trop de ~bruit.|هناك ضجيج مفرط.|اذكر ما تجاوز الحد المطلوب
J’ai largement de quoi *payer.|لدي ما يكفي للدفع وزيادة.|أكّد وفرة الإمكانات
Il y a de quoi *manger.|يوجد ما يؤكل.|بيّن توفّر ما يكفي للفعل
Il n’y a plus de ~lait.|لم يعد هناك حليب.|أعلن نفاد شيء
Il n’y a que toi qui ~puisses m’aider.|أنت وحدك من يستطيع مساعدتي.|احصر القدرة أو الفعل في المخاطب
Il n’y a personne pour *répondre.|لا يوجد من يرد.|بيّن غياب من يؤدي المهمة
Je n’ai rien à *ajouter.|ليس لدي ما أضيفه.|انفِ وجود شيء لديك لتفعله
Il n’y a rien à *faire.|لا يوجد ما يمكن فعله.|انفِ وجود ما يمكن فعله
Tout le monde sait que =c’est faux.|الجميع يعلم أن هذا خاطئ.|قدّم معلومة معروفة للجميع
Personne ne veut *partir.|لا أحد يريد المغادرة.|انفِ رغبة الجميع في الفعل
Chacun apporte +un plat.|كل شخص يحضر طبقًا.|وزّع مساهمة على كل شخص
La moitié de +mon salaire# y passe.|يذهب نصف راتبي في ذلك.|حدّد نصف كمية
Il en faut combien pour *commencer ?|كم نحتاج منه لنبدأ؟|اسأل عن الكمية اللازمة لغاية
C’est une question de ~priorités.|إنها مسألة أولويات.|حدّد العامل الذي يدور عليه الأمر
Ni +toi# ni moi ne le savons.|لا أنت ولا أنا نعرف ذلك.|انفِ الحكم عن طرفين معًا

Décisions et efforts
J’envisage de *changer de métier.|أفكر في تغيير مهنتي.|اذكر خيارًا قيد التفكير
J’ai l’intention de *rester.|أنوي البقاء.|أعلن نية فعل شيء
J’ai pour objectif de *parler couramment.|هدفي أن أتحدث بطلاقة.|حدّد هدفًا تسعى إليه
Je me donne ~six mois# pour réussir.|أمهل نفسي ستة أشهر لأنجح.|حدّد لنفسك مهلة للنجاح
Je suis prêt à *recommencer.|أنا مستعد للبدء مجددًا.|أبدِ استعدادك للفعل
Je suis tenté de *dire oui.|أميل إلى قول نعم.|عبّر عن رغبة تجذبك دون حسم
Je tiens à ce que ^tu viennes.|أصر على حضورك.|شدّد على أهمية تحقق أمر لك
Je souhaite que ^tout se passe bien.|أتمنى أن يسير كل شيء بخير.|عبّر عن أمنية
J’espère que =tu vas bien.|آمل أن تكون بخير.|أعرب عن أمل في حدوث شيء
Je voudrais que ^tu m’écoutes.|أريد منك أن تستمع إلي.|عبّر بلطف عما تريده من غيرك
J’aimerais mieux que ^tu restes.|أفضل أن تبقى.|اذكر ما تفضّل أن يفعله غيرك
Je préférerais ne pas *répondre.|أفضل ألا أجيب.|اعتذر بلطف عن القيام بفعل
Je ne sais pas si je vais *accepter.|لا أعرف إن كنت سأقبل.|عبّر عن عدم حسم قرار قريب
J’hésite entre +deux offres.|أتردد بين عرضين.|اذكر الخيارات التي تتردّد بينها
Je me suis décidé à *partir.|حسمت أمري وقررت الرحيل.|أعلن حسم قرار بعد تردد
J’ai choisi de *rester neutre.|اخترت البقاء محايدًا.|اذكر ما اخترت فعله
Je renonce à +ce voyage.|أتخلى عن هذه الرحلة.|أعلن التخلي عن خيار
J’ai changé d’avis sur +la question.|غيرت رأيي في المسألة.|حدّد مسألة غيّرت رأيك فيها
J’ai laissé de côté +ce projet.|وضعت هذا المشروع جانبًا.|اذكر ما وضعته جانبًا
Je remets à plus tard +les détails.|أؤجل التفاصيل إلى وقت لاحق.|أجّل أمرًا إلى وقت لاحق
Je me laisse ~une semaine# pour réfléchir.|أمنح نفسي أسبوعًا للتفكير.|امنح نفسك مهلة للتفكير
Je n’ai pas le choix, =je dois partir.|ليس لدي خيار، علي الرحيل.|وضّح ما تفعله لانعدام البدائل
J’ai dû me résoudre à *annuler.|اضطررت إلى اتخاذ قرار الإلغاء.|اذكر قرارًا اضطررت لقبوله على مضض
Je suis obligé de *refuser.|أنا مضطر للرفض.|صرّح بإلزامك بفعل
Je suis libre de *choisir.|أنا حر في الاختيار.|أكّد حرية التصرف
Je peux me permettre de *ralentir.|أستطيع أن أسمح لنفسي بالإبطاء.|اذكر ما تسمح به ظروفك
Je ne me sens pas capable de *continuer.|لا أشعر بأنني قادر على الاستمرار.|عبّر عن شعورك بالعجز عن فعل
J’ai réussi à *le convaincre.|نجحت في إقناعه.|أعلن نجاحك في مهمة
J’ai du mal à croire que =c’est fini.|يصعب علي تصديق أن الأمر انتهى.|عبّر عن صعوبة تصديق خبر
J’ai essayé de *comprendre.|حاولت أن أفهم.|اذكر محاولة دون تأكيد نجاحها
Je vais faire un effort pour *venir.|سأبذل جهدًا للحضور.|عِد ببذل جهد
Je me suis donné du mal pour *réussir.|اجتهدت كثيرًا لأنجح.|اذكر غاية تكبّدت من أجلها عناء
Je fais tout pour *y arriver.|أفعل كل ما بوسعي لأنجح.|أكّد أنك تسخّر كل وسيلة لغاية
Je m’entraîne à *parler français.|أتدرب على التحدث بالفرنسية.|حدّد المهارة التي تتمرّن عليها
J’apprends à *conduire.|أتعلّم القيادة.|اذكر ما تتعلّم فعله
Je sais *nager.|أجيد السباحة.|عبّر عن إتقان مهارة
Je me débrouille en ~français.|أدبّر أموري بالفرنسية.|صف قدرة عملية تكفي لتدبير أمرك
Je suis doué pour *dessiner.|أنا موهوب في الرسم.|اذكر موهبة
Je ne suis pas très fort en ~maths.|لست بارعًا كثيرًا في الرياضيات.|اعترف بضعفك في مجال بلطف
J’ai fait des progrès en ~cuisine.|تقدمت في الطهي.|حدّد مجال تحسّن أدائك
Je m’améliore à force de *pratiquer.|أتحسن بكثرة الممارسة.|انسب التحسّن إلى تكرار الفعل
Il faut du temps pour *apprendre.|يتطلب التعلم وقتًا.|بيّن أن إتقان الفعل يحتاج وقتًا
Je me suis trompé en ~faisant le calcul.|أخطأت أثناء الحساب.|حدّد ما كنت تفعله حين أخطأت
Je bloque sur +la dernière question.|عجزت عن حل السؤال الأخير.|اذكر النقطة التي أعاقتك
Je suis passé de débutant à ~intermédiaire.|انتقلت من المستوى المبتدئ إلى المتوسط.|اذكر المستوى الذي بلغته بعد البداية
Je me suis contenté de *regarder.|اكتفيت بالمشاهدة.|حدّد أقل ما اكتفيت به
J’ai profité de +la pause# pour sortir.|استغللت الاستراحة للخروج.|اذكر فرصة استغللتها
J’ai eu la chance de *le rencontrer.|حظيت بفرصة لقائه.|عبّر عن حظك في خوض تجربة
Je suis passé à côté de +cette occasion.|فوّت هذه الفرصة.|اذكر فرصة فاتتك
Je ne suis pas loin de *réussir.|أوشكت على النجاح.|أشر إلى قرب بلوغ النتيجة

Faire vivre la conversation
Au fait, =tu as appelé Lina ?|بالمناسبة هل اتصلت بلينا؟|انتقل إلى سؤال خطر ببالك
À propos de +Lina#, tu as son numéro ?|بخصوص لينا، هل لديك رقمها؟|اربط كلامك بموضوع محدد
En parlant de +voyage#, tu pars quand ?|بمناسبة الحديث عن السفر متى تغادر؟|انتقل لموضوع متصل بما قيل
Ça me rappelle +mes vacances.|هذا يذكّرني بعطلتي.|اذكر ذكرى أثارها الحديث
Maintenant que tu le dis, =je me souviens.|الآن وقد ذكرت ذلك تذكرت.|أشِر إلى ما تذكّرته بفضل كلام المخاطب
Tant que j’y pense, =voilà tes clés.|قبل أن أنسى، ها هي مفاتيحك.|أضف ما خطر ببالك قبل نسيانه
Avant que ^j’oublie#, voici ton livre.|قبل أن أنسى، هذا كتابك.|نبّه إلى أمر تريد ذكره قبل أن تنسى
Au passage, =merci pour hier.|بالمناسبة شكرًا على ما فعلت أمس.|أضف ملاحظة عابرة
D’ailleurs, =il vient aussi.|وبالمناسبة سيأتي هو أيضًا.|عزّز الكلام بمعلومة إضافية
Au juste, =tu cherches quoi ?|ما الذي تبحث عنه بالضبط؟|اطلب تحديد المقصود بدقة
À part ça, =tu vas bien ?|بخلاف ذلك هل أنت بخير؟|انتقل إلى بقية الأخبار
Et toi, =tu fais quoi ?|وأنت ماذا تفعل؟|أعد السؤال إلى مخاطبك
Dis donc, =tu as changé !|يا إلهي، لقد تغيرت!|اجذب الانتباه بتعجّب ودّي
Dis-moi, =tu connais Paul ?|قل لي هل تعرف بول؟|مهّد لسؤال شخصي
Écoute, =on va trouver une solution.|اسمع سنجد حلًا.|اطلب الانتباه قبل عرض كلامك
Tu sais quoi ? =Je reste.|أتعرف ماذا؟ سأبقى.|شوّق المخاطب قبل إعلان مفاجأة
Tu vois, =ce n’est pas si dur.|أترى؟ ليس الأمر بهذه الصعوبة.|الفت الانتباه إلى نتيجة ملموسة
Tu sais, =ça arrive.|أتعلم، هذا يحدث.|مهّد لملاحظة ودّية
Tu te rends compte que =c’est demain ?|هل تدرك أن الموعد غدًا؟|اسأل عن إدراك أهمية حقيقة
Tu imagines si =on gagnait ?|هل تتخيل لو فزنا؟|ادعُ إلى تخيّل احتمال
Tu te rappelles quand =on était petits ?|هل تتذكر حين كنا صغارًا؟|استدعِ ذكرى مشتركة
Raconte-moi comment =ça s’est passé.|احك لي كيف جرى الأمر.|اطلب رواية ما جرى
Et après, =tu as fait quoi ?|وماذا فعلت بعد ذلك؟|اطلب متابعة القصة
Qu’est-ce que ça a donné, +ton entretien ?|ما نتيجة مقابلتك؟|استفسر عن حصيلة تجربة
Alors, ça avance, +ton projet ?|هل يتقدم مشروعك إذن؟|اسأل عن سير مشروع
J’en étais à +la fin# quand tu as appelé.|كنت قد بلغت النهاية حين اتصلت.|حدّد النقطة التي بلغتها قبل مقاطعة
Pour revenir à +ta question#, je dirais oui.|عودة إلى سؤالك أقول نعم.|ارجع إلى سؤال سابق
Revenons à +ta proposition.|لنعد إلى اقتراحك.|أعد الحوار إلى موضوع محدد
Comme je te disais, =je suis libre.|كما كنت أقول لك أنا متفرغ.|استأنف كلامًا سابقًا
Je te dis ça parce que =je te connais.|أقول لك هذا لأنني أعرفك.|وضّح دافعك لقول شيء
Si tu veux tout savoir, =j’ai refusé.|إن أردت معرفة كل شيء فقد رفضت.|مهّد لكشف تفاصيل إضافية
Entre parenthèses, =c’était gratuit.|على الهامش كان ذلك مجانيًا.|أضف تعليقًا جانبيًا
À ce propos, =j’ai une question.|بهذا الخصوص لدي سؤال.|اربط سؤالًا بما قيل للتو
Pour ce qui est de +l’argent#, ça va.|أما بخصوص المال فالأمور بخير.|انتقل إلى جانب محدد
Côté ~travail#, ça va mieux.|على صعيد العمل تحسنت الأمور.|حدّد مجالًا من مجالات الحياة بإيجاز
Quant à +moi#, je reste ici.|أما أنا فسأبقى هنا.|خصّ شخصًا أو موضوعًا بالكلام
D’un côté, =ça me tente#, de l’autre, j’hésite.|من جهة يغريني الأمر ومن جهة أخرى أتردد.|وازن بين جانبين متعارضين
Par contre, =ça ferme tôt.|لكن المكان يغلق مبكرًا.|أضف وجهًا مخالفًا
En plus, =c’est gratuit.|وفوق ذلك فهو مجاني.|أضف سببًا أو ميزة
En même temps, =il est tard.|ومن ناحية أخرى الوقت متأخر.|أبرز اعتبارًا آخر يوازن الرأي
Pourtant, =je l’avais prévenu.|ومع ذلك كنت قد نبهته.|اذكر ما يخالف المتوقع
Malgré +la pluie#, on est sortis.|خرجنا رغم المطر.|اذكر عائقًا لم يمنع الحدث
Cela dit, =tu as raison.|مع ذلك أنت محق.|استدرك بعد كلام سابق
Quand même, =c’est bizarre.|مع ذلك الأمر غريب.|عبّر عن تحفّظ رغم ما سبق
De toute façon, =je dois y aller.|على أي حال علي الذهاب.|أكّد أن النتيجة لن تتغير
En tout cas, =merci beaucoup.|على كل حال شكرًا جزيلًا.|اختم بنقطة تظل صحيحة
Quoi qu’il en soit, =je te rappelle.|مهما يكن سأعاود الاتصال بك.|تجاوز الخلاف للانتقال إلى النتيجة
Bon, on fait quoi de +ces cartons ?|حسنًا ماذا نفعل بهذه الصناديق؟|اسأل كيف نتصرف في شيء
Sur ce, =je vous laisse.|وبهذا أستأذنكم.|مهّد لإنهاء الحديث
Une dernière chose avant de *partir.|شيء أخير قبل المغادرة.|أضف نقطة أخيرة قبل فعل آخر`;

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
    const [raw,back,usage] = line.split("|");
    const [,prefix,kind,value,suffix] = raw.match(/^([^*+=~^]*)([*+=~^])([^#]+?)(?:#(.*)|(?= *[.?!]$) *[.?!])$/u);
    const end = suffix ?? raw.match(/ *[.?!]$/u)[0];
    const pattern = prefix + "[" + labels[kind] + "]" + end;
    const front = prefix + value + end;
    const help = {
      "*": "ضع الفعل في المصدر مع ما يتمّم معناه",
      "+": "ضع اسمًا أو عبارة اسمية أو ضميرًا مناسبًا للسياق",
      "=": "أكمل المعنى مع مراعاة الفاعل وزمن الفعل",
      "~": "استبدل الجزء المتغيّر بتعبير يؤدي الوظيفة نفسها",
      "^": "صرّف الفعل بعد أداة الربط في صيغة subjonctif"
    }[kind];
    const hint = prefix === "Je viens de " ? help + "، وقبل صوت متحرّك تصبح de على صورة d’ مثل Je viens d’arriver" : help;
    return { usage, hint, topic, kind, prefix, value, suffix:end, pattern, front, back,
      notes: topic + "\n\nConstruction de la phrase · بناء الجملة\n" + pattern + "\n→ " + value + "\n\nالاستعمال\n" + usage + ".\n" + hint + "." };
  });
});
