import { complete } from "./chunk-text.mjs";

// Each expression has an original example and an idiomatic meaning in Modern Standard Arabic.
const expressions = `Saluer et prendre congé
Ça va ?|Salut, ça va ?|مرحبًا، كيف حالك؟|للتحية والسؤال عن الحال في لقاء غير رسمي.|تأتي وحدها أو بعد Salut، ويمكن الردّ بـ Ça va, merci.|الحاضر (présent).
Ça fait longtemps !|Ah, ça fait longtemps ! Comment tu vas ?|مضى وقت طويل منذ آخر لقاء! كيف حالك؟|عند لقاء شخص لم تره منذ مدة.|تأتي وحدها، أو أضف que ثم اذكر ما انقطع منذ مدة.|الحاضر (présent)، والفترة تمتد من الماضي إلى الآن.
Quoi de neuf ?|Salut, quoi de neuf depuis la dernière fois ?|مرحبًا، ما أخبارك منذ آخر لقاء؟|للسؤال بصورة ودّية عن آخر أخبار شخص تعرفه.|سؤال جاهز، ويمكن إضافة depuis لتحديد الفترة.|عبارة بلا فعل مصرّف، وتسأل عن المستجدّات حتى الآن.
À tout à l’heure !|Je dois y aller. À tout à l’heure !|عليّ الذهاب الآن. أراك لاحقًا اليوم!|عند الوداع إذا كنت ستلتقي الشخص ثانية في اليوم نفسه.|قلها وحدها عند انتهاء الحديث.|صيغة وداع ثابتة تشير إلى وقت لاحق اليوم.
À bientôt !|Merci pour le café. À bientôt !|شكرًا على القهوة. أراك قريبًا!|عند الوداع إذا توقّعت لقاءً قريبًا أو أردت التعبير عن ذلك بلطف.|تأتي وحدها في نهاية الحديث أو الرسالة.|صيغة ثابتة تشير إلى المستقبل من دون تحديد موعد.
Je te laisse.|Bon, je te laisse, j’ai un appel.|حسنًا، أستأذنك الآن، لديّ مكالمة.|لإنهاء حديث أو مكالمة مع شخص تخاطبه بـ tu.|قل Je vous laisse لمن تخاطبه بـ vous أو لمجموعة.|الحاضر (présent)، لإنهاء الحديث الآن.
Bonne journée !|Merci, bonne journée à vous !|شكرًا، أتمنّى لك يومًا طيبًا!|للوداع خلال النهار، حتى مع شخص لا تعرفه.|قلها وحدها أو أضف à vous.|أمنية ثابتة لبقية اليوم.

Demander et s’organiser
Ça marche !|On se retrouve à huit heures ? Ça marche !|نلتقي في الثامنة؟ اتفقنا!|للموافقة على ترتيب أو اقتراح في حديث يومي.|تأتي جوابًا مستقلًا، مثل D’accord.|الحاضر (présent) في جواب عن ترتيب قد يكون لاحقًا.
Ça te dit ?|On va boire un café ? Ça te dit ?|ما رأيك أن نذهب لشرب القهوة؟|لاقتراح نشاط على شخص تخاطبه بـ tu.|قلها بعد الاقتراح، أو قل Ça te dit de + مصدر.|الحاضر (présent) للاقتراح الآن.
Ça te va ?|On se retrouve vers sept heures. Ça te va ?|نلتقي نحو السابعة. هل يناسبك ذلك؟|للتأكّد من أن موعدًا أو خيارًا يناسب الطرف الآخر.|اذكر الاقتراح أولًا. مع vous قل Ça vous va ?|الحاضر (présent) للسؤال عن الموافقة.
Tiens-moi au courant.|Si tu as une réponse, tiens-moi au courant.|إذا تلقيت ردًّا، فأبلغني بالمستجدّات.|حين تريد أن يخبرك الطرف الآخر بتطور أمر لاحقًا.|مع vous قل Tenez-moi au courant. ويمكن إضافة de ثم الموضوع.|الأمر (impératif)، والطلب يتعلّق بما سيحدث لاحقًا.
Je te tiens au courant.|Dès que j’ai une réponse, je te tiens au courant.|سأخبرك حالما يصلني ردّ.|لطمأنة شخص بأنك ستطلعه على المستجدّات.|استبدل te بـ vous بحسب المخاطَب، وأضف شرطًا أو وقتًا عند الحاجة.|الحاضر (présent) في وعد يتعلق بالمستقبل.
J’y vais.|Bon, j’y vais, mon train part bientôt.|حسنًا، سأغادر الآن، سيغادر قطاري قريبًا.|لإعلان أنك ستغادر الآن أو ستتوجّه إلى المكان المذكور.|تُقال وحدها، ويُفهم المقصود من السياق.|الحاضر (présent) لفعل يبدأ الآن.
Je suis en route.|Ne t’inquiète pas, je suis en route.|لا تقلق، أنا في الطريق.|لإخبار من ينتظرك بأنك انطلقت وما زلت في الطريق.|أضف pour ثم الوجهة إذا أردت تحديدها.|الحاضر (présent)، وأنت في الطريق الآن.
Excusez-moi.|Excusez-moi, vous savez où est la gare ?|عذرًا، هل تعرف أين تقع محطة القطار؟|لجذب انتباه شخص بأدب قبل طلب المساعدة.|ابدأ بها ثم اطرح سؤالك. مع tu قل Excuse-moi.|صيغة الأمر (impératif)، تُستعمل للطلب أو الاعتذار الآن.

Se faire comprendre
Je n’ai pas compris.|Désolé, je n’ai pas compris la dernière partie.|عذرًا، لم أفهم الجزء الأخير.|إذا لم تفهم كلامًا سمعته للتوّ وتريد أن يوضّحه الطرف الآخر.|يمكن أن تأتي وحدها، أو أن تذكر ما لم تفهمه. قد تسمع J’ai pas compris في الكلام العفوي.|الماضي المركّب المنفي (passé composé) لما سمعته قبل الآن.
Ça veut dire quoi ?|Au fait, ça veut dire quoi, « ça roule » ?|بالمناسبة، ماذا تعني عبارة « ça roule »؟|للسؤال عن معنى كلمة أو تعبير في حديث يومي.|اذكر الكلمة بعد السؤال، أو اتركها مفهومة. الصيغة المحايدة: Qu’est-ce que ça veut dire ?|الحاضر (présent) للسؤال عن المعنى.
C’est quoi ?|C’est quoi, ce bruit ?|ما هذا الصوت؟|للسؤال عمّا يكونه شيء في حديث يومي.|إذا كان الشيء ظاهرًا، قل C’est quoi ? فقط. ويمكن تحديده بعد السؤال.|الحاضر (présent) للتعرّف على شيء الآن.
Vous pouvez répéter ?|Pardon, vous pouvez répéter la dernière phrase ?|عذرًا، هل يمكنك إعادة الجملة الأخيرة؟|لطلب إعادة ما فاتك بأدب.|قل Vous pouvez répéter ? وحدها أو سمِّ ما تريد سماعه ثانية. مع tu قل Tu peux répéter ?|الحاضر (présent) للطلب الآن.
Comment ça ?|Comment ça, le magasin est fermé ?|ماذا تقصد بأنّ المتجر مغلق؟|لطلب توضيح أو إظهار الاستغراب من خبر.|تأتي وحدها، أو أتبعها بما تريد أن يوضحه المتحدّث.|سؤال ثابت بلا فعل، وزمنه يتبع الكلام المذكور.

Réagir et répondre
D’accord.|On commence sans moi ? D’accord, je vous rejoins après.|هل تبدأون من دوني؟ حسنًا، سألتحق بكم لاحقًا.|لقبول ترتيب أو لتأكيد أنك فهمت ما اتُّفق عليه.|تأتي وحدها. وللتصريح بموافقتك على رأي، قل Je suis d’accord avec toi.|ردّ ثابت بلا فعل، وقد يخصّ ترتيبًا قائمًا أو مقبلًا.
Ah bon ?|Tu déménages ? Ah bon ?|ستنتقل إلى بيت آخر؟ حقًّا؟|عند سماع خبر لم تتوقّعه أو لم تكن تعرفه.|قلها وحدها بنبرة استفهام قبل طلب تفاصيل.|ردّ ثابت بلا فعل، ويصحّ مع خبر عن أي وقت.
Je vois.|Ah, je vois pourquoi tu as refusé.|آه، فهمت الآن لماذا رفضت.|عندما تتضح لك فكرة أو تسمع تفسيرًا.|تأتي وحدها، أو أتبعها بـ pourquoi أو ce que ثم أكمل.|الحاضر (présent) للفهم الآن، ولو كان السبب في الماضي.
C’est clair.|Il faut réserver d’avance. Ah oui, c’est clair.|علينا الحجز مسبقًا. أجل، هذا مؤكّد.|لإبداء موافقة قوية على كلام واضح لك، خاصة في الحوار غير الرسمي.|تأتي وحدها للموافقة، أو قل C’est clair que ثم أكمل الفكرة.|الحاضر (présent) في التعليق.
Ça dépend.|Ça dépend. Tu veux partir quand ?|الأمر يتوقّف على الظروف. متى تريد أن تغادر؟|إذا اختلف الجواب بحسب الحالة أو الشرط.|تأتي وحدها، أو قل Ça dépend de ثم اذكر العامل الحاسم.|الحاضر (présent)، للتعبير عن شرط أو اختلاف بين الحالات.
Je ne sais pas trop.|Je ne sais pas trop quoi lui répondre.|لست متأكّدًا ممّا ينبغي أن أقوله له.|للتعبير عن التردّد أو عدم اليقين بلطف.|يمكن قولها وحدها، أو إكمالها بـ quoi أو si أو pourquoi. في الكلام العفوي قد تسمع Je sais pas trop.|الحاضر (présent) لعدم اليقين الآن.
Aucune idée.|Tu sais où sont les clés ? Aucune idée.|هل تعرف أين المفاتيح؟ ليست لديّ أي فكرة.|للردّ باختصار عندما تجهل الإجابة تمامًا.|صيغة مختصرة من Je n’en ai aucune idée، و en تعود على الموضوع المطروح.|عبارة ثابتة بلا فعل، وتشير إلى ما تعرفه الآن.
Tant mieux !|Tu te sens mieux ? Tant mieux !|هل تشعر بتحسّن؟ هذا جيّد!|ردًّا على خبر إيجابي أو نتيجة أفضل ممّا توقّعت.|تأتي وحدها بعد الخبر، وغالبًا بنبرة سارّة.|ردّ ثابت بلا فعل، ولا يفرض زمنًا على الخبر.
C’est dommage.|Ah, c’est dommage que tu ne puisses pas venir.|من المؤسف أنك لا تستطيع المجيء.|للتعبير عن الأسف على فرصة ضائعة أو خبر مخيّب.|قلها وحدها أو أتبعها بـ que ثم فعل في صيغة subjonctif.|الحاضر (présent) للتعليق الآن، وقد يكون الأمر ماضيًا أو منتظرًا.
Pas forcément.|Ça veut dire qu’il est fâché ? Pas forcément.|هل يعني هذا أنه غاضب؟ ليس بالضرورة.|عندما تكون نتيجة ما ممكنة ولا يمكنك الجزم بها.|تأتي جوابًا قصيرًا في حد ذاتها، أو بعد C’est.|جواب ثابت بلا فعل، وزمنه يتبع الفكرة التي تردّ عليها.

Remercier et rassurer
Merci quand même.|Je vais chercher ailleurs. Merci quand même !|سأبحث في مكان آخر. شكرًا لك على أيّ حال!|لشكر شخص حاول المساعدة حتى إن لم تحصل على ما أردت.|تأتي في نهاية الحديث أو بعد الاعتذار عن عدم القدرة على المساعدة.|صيغة شكر ثابتة بلا فعل مصرّف.
Pas de souci.|Tu peux me le rendre demain. Pas de souci.|يمكنك إعادته إليّ غدًا. لا مشكلة.|لقبول طلب بسيط أو طمأنة شخص يعتذر.|تأتي وحدها. وفي موقف رسمي يمكنك قول Aucun problème.|ردّ ثابت بلا فعل، وفهم وقته يتبع الموقف.
Avec plaisir !|Tu peux m’aider à réviser ? Avec plaisir !|هل تساعدني في المراجعة؟ بكل سرور!|لقبول طلب أو دعوة بحماس، أو للردّ على الشكر.|تأتي وحدها جوابًا مباشرًا.|جواب ثابت بلا فعل، ويصحّ قبل تقديم المساعدة وبعدها.
Ce n’est pas grave.|Tu as oublié ? Ce n’est pas grave, on peut le faire demain.|هل نسيت؟ لا بأس، يمكننا فعل ذلك غدًا.|للتخفيف من وقع هفوة أو مشكلة بسيطة.|تأتي وحدها، وتُسمع كثيرًا بصيغة C’est pas grave في الكلام العفوي.|الحاضر (présent) لتقييم الموقف الآن ولو وقع من قبل.
Ne t’en fais pas.|Ne t’en fais pas, je m’en occupe.|لا تقلق، سأتولّى الأمر.|لطمأنة شخص تخاطبه بـ tu.|مع vous قل Ne vous en faites pas. وفي الكلام العفوي قد تسمع T’en fais pas.|الأمر المنفي (impératif) لطمأنة المخاطَب الآن.
Ça arrive.|Tu t’es trompé de jour ? Ça arrive.|هل أخطأت في اليوم؟ هذا أمر وارد.|لطمأنة شخص وقع في خطأ عادي يمكن أن يقع فيه أيّ أحد.|تأتي وحدها، أو قل Ça arrive à tout le monde.|الحاضر العام (présent) للتعبير عن أمر وارد.

Expliquer et raconter
En fait…|En fait, je ne pourrai pas venir ce soir.|في الحقيقة، لن أتمكّن من المجيء هذا المساء.|لتصحيح انطباع أو لتوضيح ما يحدث فعلًا.|ضع En fait في بداية التوضيح ثم أكمل بجملة.|أداة ربط بلا زمن ثابت، والمثال في المستقبل (futur simple).
Du coup…|J’ai raté le bus. Du coup, je vais être en retard.|فاتتني الحافلة، لذلك سأتأخّر.|لربط نتيجة مباشرة بما حدث، خاصة في الحديث غير الرسمي.|اذكر السبب ثم ابدأ النتيجة بـ Du coup، ويمكن قول Donc في سياق أوسع.|لا تفرض زمنًا. في المثال السبب في الماضي المركّب والنتيجة في المستقبل القريب.
Par contre…|Le resto est sympa. Par contre, il ferme tôt.|المطعم لطيف، لكنه يغلق مبكرًا.|لإضافة نقطة تقابل ما ذكرته للتوّ.|تأتي غالبًا في بداية الجملة الثانية.|أداة ربط تصلح مع أي زمن، والمثال في الحاضر.
Au fait…|Au fait, tu as appelé le médecin ?|بالمناسبة، هل اتّصلت بالطبيب؟|لتذكّر سؤال أو للانتقال إلى موضوع آخر في الحديث.|ابدأ بها ثم اطرح السؤال أو اذكر ما تذكّرته.|لا تحمل زمنًا، والسؤال في المثال في الماضي المركّب (passé composé).
En tout cas…|En tout cas, merci d’être venu.|على أيّ حال، شكرًا على حضورك.|لإبراز نقطة تريد تأكيدها مهما كانت بقية التفاصيل.|ضعها في بداية الخلاصة أو التعليق.|أداة ربط بلا زمن ثابت، والمثال يشكر على حدث وقع.
On verra.|Je ne sais pas si on aura le temps. On verra demain.|لا أعرف إن كان سيتّسع لنا الوقت. سنرى غدًا.|لتأجيل قرار أو انتظار ما سيحدث.|تأتي وحدها، ويمكن إضافة وقت مثل demain.|المستقبل البسيط (futur simple).
Ça s’est bien passé ?|Alors, ça s’est bien passé, ton entretien ?|حسنًا، هل سارت مقابلتك على ما يرام؟|للسؤال عن نتيجة حدث انتهى، مثل مقابلة أو امتحان.|استعمل ça إذا كان الحدث معروفًا، أو اذكره بعد السؤال كما في المثال.|الماضي المركّب (passé composé) لحدث انتهى.
Je m’en doutais.|Il a encore oublié ? Je m’en doutais.|هل نسي مرّة أخرى؟ كنت أتوقّع ذلك.|عندما يؤكّد الخبر أمرًا كنت تتوقّعه من قبل.|تأتي وحدها بعد الخبر، و en تعود عليه.|الماضي الناقص (imparfait)، لأن التوقّع كان قائمًا قبل سماع الخبر.
J’ai oublié.|Ah mince, j’ai oublié de te répondre !|يا للأسف، نسيت الردّ عليك!|للاعتراف بأنك نسيت شيئًا أو لم تفعل ما كان مطلوبًا.|أضف اسمًا للشيء، أو de ثم المصدر للفعل المنسيّ.|الماضي المركّب (passé composé) لما حصل أو انكشف الآن.
Je ne l’ai pas fait exprès.|Pardon, je ne l’ai pas fait exprès.|آسف، لم أفعل ذلك عن قصد.|للشرح أو الاعتذار بعد تصرّف غير مقصود.|الضمير l’ يعود إلى ما فعلته، و exprès تعني عن قصد.|الماضي المركّب (passé composé) لفعل وقع.
Ça me fait plaisir.|Ça me fait plaisir de te revoir !|يسرّني أن أراك مجدّدًا!|عند التعبير عن الفرح بلقاء أو تصرّف لطيف.|تأتي وحدها أو قبل de ثم مصدر يبيّن سبب السرور.|الحاضر (présent) للشعور الآن.
J’en ai marre.|J’en ai marre d’attendre sous la pluie.|لقد سئمت الانتظار تحت المطر.|للتعبير عن الضيق أو نفاد الصبر في كلام غير رسمي.|تأتي وحدها، أو قل en avoir marre de ثم اسمًا أو مصدرًا.|الحاضر (présent) للشعور الآن.`;

// In a model, brackets mark the part the learner can replace.
const constructions = `Parler du temps
Je viens de [rentrer].|عدتُ للتوّ.|للحديث عن فعل وقع قبل لحظات.|صرّف venir في الحاضر، ثم de + مصدر. قبل حركة: Je viens d’arriver.|ماضٍ قريب (passé récent)، رغم أنّ viens مصرّف في الحاضر.
Je suis en train de [préparer le dîner].|أنا أُحضّر العشاء الآن.|لتوضيح أن العمل جارٍ الآن.|صرّف être، ثم en train de + مصدر.|الحاضر المستمر في المعنى (présent)، ويمكن قول J’étais en train de… للماضي.
Je vais [te rappeler].|سأعاود الاتصال بك بعد قليل.|لإعلان نيّة أو إجراء تتوقّع القيام به قريبًا.|صرّف aller في الحاضر، ثم أضف مصدر الفعل. يسبق te ذلك المصدر.|المستقبل القريب (futur proche)، وفعل aller في الحاضر.
J’allais [t’appeler].|كنت على وشك الاتصال بك.|لذكر ما كنت تنوي فعله أو أوشكت أن تفعله عند وقوع أمر آخر.|صرّف aller في الماضي الناقص، ثم أضف المصدر.|الماضي الناقص (imparfait) لفعل كان قريب الوقوع في الماضي.
Je travaille ici depuis [six mois].|أعمل هنا منذ ستة أشهر.|للتعبير عن مدة أمر بدأ في الماضي وما زال قائمًا.|أضف depuis ثم مدّة أو نقطة بداية مثل janvier.|الحاضر (présent) لأن العمل ما زال قائمًا.
Ça fait [deux ans] que je vis ici.|أعيش هنا منذ سنتين.|لإبراز مدّة أمر مستمرّ حتى الآن.|قل Ça fait + مدة + que، ثم جملة تصف الوضع المستمرّ.|الحاضر (présent) في الجملتين، والمدّة بدأت في الماضي.
J’ai déjà [envoyé le message].|أرسلت الرسالة بالفعل.|لتقول إن الأمر تمّ قبل الآن.|ضع déjà بين الفعل المساعد واسم المفعول في passé composé.|الماضي المركّب (passé composé) لإجراء اكتمل.
Je n’ai pas encore [fini].|لم أنته بعد.|لتقول إنّ الأمر المتوقع لم يحدث حتى اللحظة.|ضع n’ قبل الفعل المساعد و pas encore بعده، ثم اسم المفعول.|الماضي المركّب المنفي، وحالة عدم الاكتمال قائمة حتى الآن.
Je [prenais le bus] tous les matins.|كنت أستقلّ الحافلة كل صباح.|لوصف عادة تكرّرت في الماضي.|أكمل بعد Je بفعل في imparfait وما يحتاجه من كلمات، مثل faisais du sport.|الماضي الناقص (imparfait) لعادة قديمة.
Quand [tu auras fini], appelle-moi.|اتصل بي عندما تنتهي.|لطلب شيء بعد اكتمال فعل آخر في المستقبل.|بعد quand ضع الفاعل ثم الفعل في futur antérieur، وبعد الفاصلة ضع الطلب.|المستقبل السابق (futur antérieur) للفعل الأول، والأمر (impératif) للطلب.
Dès que [j’ai cinq minutes], je te rappelle.|سأعاود الاتصال بك حالما أجد خمس دقائق.|لربط وعد قريب بأوّل فرصة متاحة في الكلام اليومي.|ضع بعد Dès que جملة تحدّد الفرصة، ثم اذكر ما ستفعله.|الحاضر (présent) في هذا المثال، والسياق يدلّ على المستقبل. ويمكن استخدام المستقبل الصريح أيضًا.

Demander et proposer
Je voudrais [prendre rendez-vous].|أودّ حجز موعد.|لطلب شيء بأدب، مثل الاتصال بعيادة أو إدارة.|أضف مصدرًا لما ترغب في فعله، أو اسمًا لما تريد طلبه.|الشرطي الحاضر (conditionnel présent) للتلطيف، والطلب يُقدَّم الآن.
Est-ce que je peux [m’asseoir ici] ?|هل يمكنني الجلوس هنا؟|لاستئذان شخص في موقف عادي.|ضع Est-ce que أولًا، ثم je peux + مصدر.|الحاضر (présent) للاستئذان الآن.
Vous pourriez [parler un peu plus lentement] ?|هل يمكنك التحدّث ببطء أكثر قليلًا؟|لطلب مساعدة بأدب ممّن تخاطبه بـ vous.|أضف مصدرًا بعد pourriez. مع شخص قريب قل Tu pourrais…|الشرطي الحاضر (conditionnel présent) لتلطيف طلب قد يُنفَّذ فورًا.
Ça te dit de [prendre un café] ?|ما رأيك أن نشرب قهوة؟|لدعوة شخص تعرفه إلى نشاط بصورة ودّية.|أضف de ثم مصدر النشاط. مع vous قل Ça vous dit de…|الحاضر (présent)، والنشاط المقترح قد يكون لاحقًا.
On peut [en parler demain] ?|هل يمكننا الحديث عن الأمر غدًا؟|لاقتراح خيار والتحقّق من إمكانية تنفيذه.|أضف إلى On peut فعلًا في المصدر، وارفع النبرة في السؤال الشفهي.|الحاضر (présent) للإمكان، و demain يحدّد وقت الفعل.
On pourrait [se retrouver devant la gare].|يمكننا أن نلتقي أمام محطة القطار.|لاقتراح خيار مع ترك القرار للطرف الآخر.|أضف مصدرًا بعد pourrait، واستعمل on للإشارة إليك وإلى من معك.|الشرطي الحاضر (conditionnel présent) للاقتراح.
Tu veux que [je t’aide] ?|هل تريد أن أساعدك؟|لعرض مساعدة يكون فيها الفاعل مختلفًا عن المخاطَب.|بعد que ضع الفاعل الجديد ثم فعلًا في subjonctif، مثل je vienne.|الحاضر (présent) في veux، و subjonctif présent بعد que.
Ça vous dérange si [j’ouvre la fenêtre] ?|هل تمانع أن أفتح النافذة؟|لاستئذان شخص بلطف حين قد يؤثر الفعل عليه.|بعد si ضع جملة في الحاضر تذكر الفعل المقترح. مع tu قل Ça te dérange si…|الحاضر (présent) في الطلب، وإن كان الفعل سيقع بعد الجواب.
Tu sais où [on peut acheter des billets] ?|هل تعرف أين يمكننا شراء التذاكر؟|للسؤال عن مكان بطريقة طبيعية مع شخص تعرفه.|بعد où ضع جملة بترتيبها العادي ثم ارفع النبرة في نهاية السؤال. مع vous قل Vous savez où…|الحاضر (présent) للسؤال عمّا يعرفه المخاطَب الآن.
Tu me dis quand [tu arrives] ?|هل تخبرني حين تصل؟|لطلب رسالة أو مكالمة عند تحقق أمر قريب.|أكمل بعد quand بحدث متوقّع. Tu me dis مع نبرة السؤال تجعل الطلب ودّيًا.|الحاضر (présent) في الحديث اليومي؛ الوصول متوقّع في المستقبل القريب.
Il faut [réserver à l’avance].|من الضروري الحجز مسبقًا.|للتعبير عن ضرورة عامة أو توجيه عملي.|بعد Il faut ضع فعلًا في المصدر. ويمكن تحديد الفاعل بـ Il faut que + subjonctif.|الحاضر (présent) للتعبير عن ضرورة قائمة.
Il vaut mieux [attendre un peu].|من الأفضل أن ننتظر قليلًا.|لترجيح خيار أو تقديم نصيحة.|أضف إلى Il vaut mieux فعلًا في المصدر.|الحاضر (présent) في التقييم، والنصيحة عادة لفعل لاحق.

Donner son avis et expliquer
Je pense que [c’est une bonne idée].|أظنّ أنّها فكرة جيّدة.|للتعبير عن رأيك الشخصي في موضوع مطروح.|بعد que ضع جملة تامّة، وغالبًا في indicatif عندما تكون Je pense مثبتة.|الحاضر (présent) في pense، وزمن الجملة التالية بحسب المعنى.
Je trouve que [ça fait un peu cher].|أرى أنّ السعر مرتفع قليلًا.|لذكر انطباع شخصي أو تقييم.|بعد que اذكر ما تعتقده بجملة تامّة. ويمكن التلطيف بكلمات مثل un peu.|الحاضر (présent) للرأي الآن.
Je ne pense pas que [ce soit possible].|لا أظنّ أنّ ذلك ممكن.|لإبداء شكّ أو عدم موافقة بصورة لطيفة.|بعد Je ne pense pas que يُستعمل غالبًا subjonctif، مثل ce soit أو il puisse.|الحاضر (présent) في pense، و subjonctif présent في المثال.
Je ne suis pas sûr que [ce soit ouvert].|لست متأكّدًا من أنّ المكان مفتوح.|حين ترغب في توضيح أنك غير واثق من معلومة.|بعد que استعمل subjonctif. تقول المتكلّمة Je ne suis pas sûre…|الحاضر (présent) للشكّ، و subjonctif présent بعد que.
Ça dépend de [ton budget].|الأمر يتوقّف على ميزانيتك.|لذكر عامل يغيّر الإجابة أو القرار.|أضف اسمًا أو عبارة بعد de. مع le budget تصبح du budget.|الحاضر (présent) للشرط أو العامل المؤثّر.
J’ai besoin de [me reposer].|أحتاج إلى بعض الراحة.|للإخبار عن حاجة أو طلب وقت لنفسك.|أضف اسمًا أو مصدرًا بعد de. قبل حركة تصبح d’، مثل besoin d’aide.|الحاضر (présent) لحاجة تشعر بها الآن.
Je n’arrive pas à [me connecter].|لا أتمكّن من تسجيل الدخول.|عندما تحاول فعل شيء وتواجه صعوبة.|ضع بعد à مصدر الفعل. وللحديث عن محاولة ماضية قل Je n’ai pas réussi à…|الحاضر (présent) لصعوبة قائمة أو متكرّرة.
J’ai oublié de [te prévenir].|نسيت أن أخبرك.|للاعتراف بأنك نسيت فعل شيء معيّن.|أضف de ثم مصدر الفعل الذي نسيته. قبل حركة تصبح d’.|الماضي المركّب (passé composé) للنسيان.
Je voulais juste [te dire merci].|أردت فقط أن أشكرك.|لتمهيد كلام أو طلب بلطف.|أكمل بمصدر بعد voulais juste. ويمكن قول Je voulais juste vous demander…|الماضي الناقص (imparfait)، ويُستخدم أيضًا لتلطيف قصدك الحالي.
Je suis désolé de [t’avoir fait attendre].|أعتذر لأنني جعلتك تنتظر.|للاعتذار عن تصرّف سبق لحظة الكلام.|بعد de أضف مصدرًا ماضيًا مثل avoir oublié أو être arrivé en retard. تقول المتكلّمة désolée.|الحاضر (présent) للاعتذار، والمصدر الماضي (infinitif passé) للفعل السابق.
Merci de [m’avoir prévenu].|شكرًا لإخباري.|لشكر شخص على أمر أنجزه.|أضف بعد de مصدرًا ماضيًا، مثل m’avoir aidé. وقبل اسم، استعمل غالبًا Merci pour…|صيغة شكر بلا فعل مصرّف، والمصدر الماضي يدلّ على الفعل الذي حصل.
N’hésite pas à [m’appeler].|لا تتردّد في الاتصال بي.|لتشجيع شخص على القيام بشيء أو طلب مساعدة.|أَتبع à بمصدر. مع vous قل N’hésitez pas à…|الأمر المنفي (impératif)، والفعل المقترح لاحق.

Relier ses idées
Au fait, [tu as eu des nouvelles] ?|بالمناسبة، هل وصلتك أخبار؟|لإدخال سؤال جانبي أو موضوع تذكّرته للتوّ.|ضع Au fait في البداية ثم اطرح سؤالك بالطريقة المعتادة.|التعبير بلا زمن ثابت، والسؤال في المثال في الماضي المركّب.
En fait, [je ne suis pas libre ce soir].|في الواقع، لست متفرّغًا هذا المساء.|لتوضيح حقيقة ربما فهمها الآخر بصورة مختلفة.|ابدأ بـ En fait ثم ضع جملة تامّة توضّح الحقيقة.|يمكن استعماله مع أي زمن. في المثال حاضر يتعلّق بهذا المساء.
Du coup, [je vais rentrer à pied].|لذلك سأعود مشيًا.|لذكر نتيجة سبب مفهوم من الكلام السابق في محادثة غير رسمية.|اذكر السبب أولًا، مثل Le métro est fermé، ثم قل Du coup وأكمل النتيجة.|لا زمن ثابتًا له، والنتيجة هنا في المستقبل القريب.
Par contre, [je suis libre demain].|لكنني متفرّغ غدًا.|لإضافة خيار أو معلومة تقابل ما سبق.|ضع Par contre بعد الفكرة الأولى ثم اذكر المقابل بجملة تامّة.|لا يفرض زمنًا، والمثال في الحاضر بمرجع مستقبلي.
Si [tu veux], on en parle demain.|يمكننا الحديث عن ذلك غدًا إن أردت.|لعرض خيار مع ترك القرار للطرف الآخر.|بعد si استعمل الحاضر في هذا النوع من الشروط، ثم اذكر الاقتراح.|الحاضر (présent) في الشرط، والمقترَح للمستقبل بفضل demain.`;

export function chunkNotes({ usage, time, how, front }) {
  return [`متى تستعملها؟\n${usage}`, `كيف تستعملها؟\n${how}`,
    `الزمن\n${time}`, `Exemple\n${front}`].join("\n\n");
}

function read(source, isModel = false) {
  return source.split("\n\n").flatMap(group => {
    const [topic, ...rows] = group.split("\n");
    return rows.map(row => {
      const [label, ...fields] = row.split("|");
      const [back, usage, how, time] = isModel ? fields : fields.slice(1);
      if (!isModel) {
        const entry = { topic, label, front: fields[0], back, usage, how, time };
        return { ...entry, notes: chunkNotes(entry) };
      }
      const [, prefix, value, suffix] = label.match(/^(.*)\[([^\]]+)\](.*)$/u);
      const front = complete(prefix, value, suffix, "+");
      const entry = { topic, label: prefix + "[…]" + suffix, front, back, usage, how, time, prefix, value, suffix };
      return { ...entry, notes: chunkNotes(entry) };
    });
  });
}

export const everydayExpressions = read(expressions);
export const everydayModels = read(constructions, true);
