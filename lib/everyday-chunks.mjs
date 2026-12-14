import { complete } from "./chunk-text.mjs";

// Each expression has an original example and usage notes in Modern Standard Arabic.
const expressions = `Saluer et prendre congé
Ça va ?|Salut, ça va ?|للتحية والسؤال عن الحال في لقاء غير رسمي.|تأتي وحدها أو بعد Salut، ويمكن الردّ بـ Ça va, merci.|الحاضر (présent).
Ça fait longtemps !|Ah, ça fait longtemps ! Comment tu vas ?|عند لقاء شخص لم تره منذ مدة.|تأتي وحدها، أو أضف que ثم اذكر ما انقطع منذ مدة.|الحاضر (présent)، والفترة تمتد من الماضي إلى الآن.
Quoi de neuf ?|Salut, quoi de neuf depuis la dernière fois ?|للسؤال بصورة ودّية عن آخر أخبار شخص تعرفه.|سؤال جاهز، ويمكن إضافة depuis لتحديد الفترة.|عبارة بلا فعل مصرّف، وتسأل عن المستجدّات حتى الآن.
À tout à l’heure !|Je dois y aller. À tout à l’heure !|عند الوداع إذا كنت ستلتقي الشخص ثانية في اليوم نفسه.|قلها وحدها عند انتهاء الحديث.|صيغة وداع ثابتة تشير إلى وقت لاحق اليوم.
À bientôt !|Merci pour le café. À bientôt !|عند الوداع إذا توقّعت لقاءً قريبًا أو أردت التعبير عن ذلك بلطف.|تأتي وحدها في نهاية الحديث أو الرسالة.|صيغة ثابتة تشير إلى المستقبل من دون تحديد موعد.
Je te laisse.|Bon, je te laisse, j’ai un appel.|لإنهاء حديث أو مكالمة مع شخص تخاطبه بـ tu.|قل Je vous laisse لمن تخاطبه بـ vous أو لمجموعة.|الحاضر (présent)، لإنهاء الحديث الآن.
Bonne journée !|Merci, bonne journée à vous !|للوداع خلال النهار، حتى مع شخص لا تعرفه.|قلها وحدها أو أضف à vous.|أمنية ثابتة لبقية اليوم.

Demander et s’organiser
Ça marche !|On se retrouve à huit heures ? Ça marche !|للموافقة على ترتيب أو اقتراح في حديث يومي.|تأتي جوابًا مستقلًا، مثل D’accord.|الحاضر (présent) في جواب عن ترتيب قد يكون لاحقًا.
Ça te dit ?|On va boire un café ? Ça te dit ?|لاقتراح نشاط على شخص تخاطبه بـ tu.|قلها بعد الاقتراح، أو قل Ça te dit de + مصدر.|الحاضر (présent) للاقتراح الآن.
Ça te va ?|On se retrouve vers sept heures. Ça te va ?|للتأكّد من أن موعدًا أو خيارًا يناسب الطرف الآخر.|اذكر الاقتراح أولًا. مع vous قل Ça vous va ?|الحاضر (présent) للسؤال عن الموافقة.
Tiens-moi au courant.|Si tu as une réponse, tiens-moi au courant.|حين تريد أن يخبرك الطرف الآخر بتطور أمر لاحقًا.|مع vous قل Tenez-moi au courant. ويمكن إضافة de ثم الموضوع.|الأمر (impératif)، والطلب يتعلّق بما سيحدث لاحقًا.
Je te tiens au courant.|Dès que j’ai une réponse, je te tiens au courant.|لطمأنة شخص بأنك ستطلعه على المستجدّات.|استبدل te بـ vous بحسب المخاطَب، وأضف شرطًا أو وقتًا عند الحاجة.|الحاضر (présent) في وعد يتعلق بالمستقبل.
J’y vais.|Bon, j’y vais, mon train part bientôt.|لإعلان أنك ستغادر الآن أو ستتوجّه إلى المكان المذكور.|تُقال وحدها، ويُفهم المقصود من السياق.|الحاضر (présent) لفعل يبدأ الآن.
Je suis en route.|Ne t’inquiète pas, je suis en route.|لإخبار من ينتظرك بأنك انطلقت وما زلت في الطريق.|أضف pour ثم الوجهة إذا أردت تحديدها.|الحاضر (présent)، وأنت في الطريق الآن.
Excusez-moi.|Excusez-moi, vous savez où est la gare ?|لجذب انتباه شخص بأدب قبل طلب المساعدة.|ابدأ بها ثم اطرح سؤالك. مع tu قل Excuse-moi.|صيغة الأمر (impératif)، تُستعمل للطلب أو الاعتذار الآن.

Se faire comprendre
Je n’ai pas compris.|Désolé, je n’ai pas compris la dernière partie.|إذا لم تفهم كلامًا سمعته للتوّ وتريد أن يوضّحه الطرف الآخر.|يمكن أن تأتي وحدها، أو أن تذكر ما لم تفهمه. قد تسمع J’ai pas compris في الكلام العفوي.|الماضي المركّب المنفي (passé composé) لما سمعته قبل الآن.
Ça veut dire quoi ?|Au fait, ça veut dire quoi, « ça roule » ?|للسؤال عن معنى كلمة أو تعبير في حديث يومي.|اذكر الكلمة بعد السؤال، أو اتركها مفهومة. الصيغة المحايدة: Qu’est-ce que ça veut dire ?|الحاضر (présent) للسؤال عن المعنى.
C’est quoi ?|C’est quoi, ce bruit ?|للسؤال عمّا يكونه شيء في حديث يومي.|إذا كان الشيء ظاهرًا، قل C’est quoi ? فقط. ويمكن تحديده بعد السؤال.|الحاضر (présent) للتعرّف على شيء الآن.
Vous pouvez répéter ?|Pardon, vous pouvez répéter la dernière phrase ?|لطلب إعادة ما فاتك بأدب.|قل Vous pouvez répéter ? وحدها أو سمِّ ما تريد سماعه ثانية. مع tu قل Tu peux répéter ?|الحاضر (présent) للطلب الآن.
Comment ça ?|Comment ça, le magasin est fermé ?|لطلب توضيح أو إظهار الاستغراب من خبر.|تأتي وحدها، أو أتبعها بما تريد أن يوضحه المتحدّث.|سؤال ثابت بلا فعل، وزمنه يتبع الكلام المذكور.

Réagir et répondre
D’accord.|On commence sans moi ? D’accord, je vous rejoins après.|لقبول ترتيب أو لتأكيد أنك فهمت ما اتُّفق عليه.|تأتي وحدها. وللتصريح بموافقتك على رأي، قل Je suis d’accord avec toi.|ردّ ثابت بلا فعل، وقد يخصّ ترتيبًا قائمًا أو مقبلًا.
Ah bon ?|Tu déménages ? Ah bon ?|عند سماع خبر لم تتوقّعه أو لم تكن تعرفه.|قلها وحدها بنبرة استفهام قبل طلب تفاصيل.|ردّ ثابت بلا فعل، ويصحّ مع خبر عن أي وقت.
Je vois.|Ah, je vois pourquoi tu as refusé.|عندما تتضح لك فكرة أو تسمع تفسيرًا.|تأتي وحدها، أو أتبعها بـ pourquoi أو ce que ثم أكمل.|الحاضر (présent) للفهم الآن، ولو كان السبب في الماضي.
C’est clair.|Il faut réserver d’avance. Ah oui, c’est clair.|لإبداء موافقة قوية على كلام واضح لك، خاصة في الحوار غير الرسمي.|تأتي وحدها للموافقة، أو قل C’est clair que ثم أكمل الفكرة.|الحاضر (présent) في التعليق.
Ça dépend.|Ça dépend. Tu veux partir quand ?|إذا اختلف الجواب بحسب الحالة أو الشرط.|تأتي وحدها، أو قل Ça dépend de ثم اذكر العامل الحاسم.|الحاضر (présent)، للتعبير عن شرط أو اختلاف بين الحالات.
Je ne sais pas trop.|Je ne sais pas trop quoi lui répondre.|للتعبير عن التردّد أو عدم اليقين بلطف.|يمكن قولها وحدها، أو إكمالها بـ quoi أو si أو pourquoi. في الكلام العفوي قد تسمع Je sais pas trop.|الحاضر (présent) لعدم اليقين الآن.
Aucune idée.|Tu sais où sont les clés ? Aucune idée.|للردّ باختصار عندما تجهل الإجابة تمامًا.|صيغة مختصرة من Je n’en ai aucune idée، و en تعود على الموضوع المطروح.|عبارة ثابتة بلا فعل، وتشير إلى ما تعرفه الآن.
Tant mieux !|Tu te sens mieux ? Tant mieux !|ردًّا على خبر إيجابي أو نتيجة أفضل ممّا توقّعت.|تأتي وحدها بعد الخبر، وغالبًا بنبرة سارّة.|ردّ ثابت بلا فعل، ولا يفرض زمنًا على الخبر.
C’est dommage.|Ah, c’est dommage que tu ne puisses pas venir.|للتعبير عن الأسف على فرصة ضائعة أو خبر مخيّب.|قلها وحدها أو أتبعها بـ que ثم فعل في صيغة subjonctif.|الحاضر (présent) للتعليق الآن، وقد يكون الأمر ماضيًا أو منتظرًا.
Pas forcément.|Ça veut dire qu’il est fâché ? Pas forcément.|عندما تكون نتيجة ما ممكنة ولا يمكنك الجزم بها.|تأتي جوابًا قصيرًا في حد ذاتها، أو بعد C’est.|جواب ثابت بلا فعل، وزمنه يتبع الفكرة التي تردّ عليها.

Remercier et rassurer
Merci quand même.|Je vais chercher ailleurs. Merci quand même !|لشكر شخص حاول المساعدة حتى إن لم تحصل على ما أردت.|تأتي في نهاية الحديث أو بعد الاعتذار عن عدم القدرة على المساعدة.|صيغة شكر ثابتة بلا فعل مصرّف.
Pas de souci.|Tu peux me le rendre demain. Pas de souci.|لقبول طلب بسيط أو طمأنة شخص يعتذر.|تأتي وحدها. وفي موقف رسمي يمكنك قول Aucun problème.|ردّ ثابت بلا فعل، وفهم وقته يتبع الموقف.
Avec plaisir !|Tu peux m’aider à réviser ? Avec plaisir !|لقبول طلب أو دعوة بحماس، أو للردّ على الشكر.|تأتي وحدها جوابًا مباشرًا.|جواب ثابت بلا فعل، ويصحّ قبل تقديم المساعدة وبعدها.
Ce n’est pas grave.|Tu as oublié ? Ce n’est pas grave, on peut le faire demain.|للتخفيف من وقع هفوة أو مشكلة بسيطة.|تأتي وحدها، وتُسمع كثيرًا بصيغة C’est pas grave في الكلام العفوي.|الحاضر (présent) لتقييم الموقف الآن ولو وقع من قبل.
Ne t’en fais pas.|Ne t’en fais pas, je m’en occupe.|لطمأنة شخص تخاطبه بـ tu.|مع vous قل Ne vous en faites pas. وفي الكلام العفوي قد تسمع T’en fais pas.|الأمر المنفي (impératif) لطمأنة المخاطَب الآن.
Ça arrive.|Tu t’es trompé de jour ? Ça arrive.|لطمأنة شخص وقع في خطأ عادي يمكن أن يقع فيه أيّ أحد.|تأتي وحدها، أو قل Ça arrive à tout le monde.|الحاضر العام (présent) للتعبير عن أمر وارد.

Expliquer et raconter
En fait…|En fait, je ne pourrai pas venir ce soir.|لتصحيح انطباع أو لتوضيح ما يحدث فعلًا.|ضع En fait في بداية التوضيح ثم أكمل بجملة.|أداة ربط بلا زمن ثابت، والمثال في المستقبل (futur simple).
Du coup…|J’ai raté le bus. Du coup, je vais être en retard.|لربط نتيجة مباشرة بما حدث، خاصة في الحديث غير الرسمي.|اذكر السبب ثم ابدأ النتيجة بـ Du coup، ويمكن قول Donc في سياق أوسع.|لا تفرض زمنًا. في المثال السبب في الماضي المركّب والنتيجة في المستقبل القريب.
Par contre…|Le resto est sympa. Par contre, il ferme tôt.|لإضافة نقطة تقابل ما ذكرته للتوّ.|تأتي غالبًا في بداية الجملة الثانية.|أداة ربط تصلح مع أي زمن، والمثال في الحاضر.
Au fait…|Au fait, tu as appelé le médecin ?|لتذكّر سؤال أو للانتقال إلى موضوع آخر في الحديث.|ابدأ بها ثم اطرح السؤال أو اذكر ما تذكّرته.|لا تحمل زمنًا، والسؤال في المثال في الماضي المركّب (passé composé).
En tout cas…|En tout cas, merci d’être venu.|لإبراز نقطة تريد تأكيدها مهما كانت بقية التفاصيل.|ضعها في بداية الخلاصة أو التعليق.|أداة ربط بلا زمن ثابت، والمثال يشكر على حدث وقع.
On verra.|Je ne sais pas si on aura le temps. On verra demain.|لتأجيل قرار أو انتظار ما سيحدث.|تأتي وحدها، ويمكن إضافة وقت مثل demain.|المستقبل البسيط (futur simple).
Ça s’est bien passé ?|Alors, ça s’est bien passé, ton entretien ?|للسؤال عن نتيجة حدث انتهى، مثل مقابلة أو امتحان.|استعمل ça إذا كان الحدث معروفًا، أو اذكره بعد السؤال كما في المثال.|الماضي المركّب (passé composé) لحدث انتهى.
Je m’en doutais.|Il a encore oublié ? Je m’en doutais.|عندما يؤكّد الخبر أمرًا كنت تتوقّعه من قبل.|تأتي وحدها بعد الخبر، و en تعود عليه.|الماضي الناقص (imparfait)، لأن التوقّع كان قائمًا قبل سماع الخبر.
J’ai oublié.|Ah mince, j’ai oublié de te répondre !|للاعتراف بأنك نسيت شيئًا أو لم تفعل ما كان مطلوبًا.|أضف اسمًا للشيء، أو de ثم المصدر للفعل المنسيّ.|الماضي المركّب (passé composé) لما حصل أو انكشف الآن.
Je ne l’ai pas fait exprès.|Pardon, je ne l’ai pas fait exprès.|للشرح أو الاعتذار بعد تصرّف غير مقصود.|الضمير l’ يعود إلى ما فعلته، و exprès تعني عن قصد.|الماضي المركّب (passé composé) لفعل وقع.
Ça me fait plaisir.|Ça me fait plaisir de te revoir !|عند التعبير عن الفرح بلقاء أو تصرّف لطيف.|تأتي وحدها أو قبل de ثم مصدر يبيّن سبب السرور.|الحاضر (présent) للشعور الآن.
J’en ai marre.|J’en ai marre d’attendre sous la pluie.|للتعبير عن الضيق أو نفاد الصبر في كلام غير رسمي.|تأتي وحدها، أو قل en avoir marre de ثم اسمًا أو مصدرًا.|الحاضر (présent) للشعور الآن.

Nuancer et argumenter
Ça se discute.|Tu dis que c’est la meilleure solution ? Ça se discute.|لتبيّن أن الرأي قابل للنقاش وأن المسألة تحتمل أكثر من وجه.|تأتي وحدها ردًّا على رأي، ويفهم من السياق ما يشير إليه ça.|الحاضر (présent) في التعليق على الرأي المطروح.|B1
Je vois où tu veux en venir.|Je vois où tu veux en venir, mais il nous manque encore un chiffre.|عندما تفهم الفكرة التي يمهّد لها شخص قبل أن يصرّح بها.|استعملها للموافقة على فهمك لمقصده، ثم اشرح اعتراضك إن وجد. مع vous قل Je vois où vous voulez en venir.|الحاضر (présent) لما فهمته الآن.|B2
Ça se tient.|Ton explication se tient, surtout si le train était en retard.|لقبول أن تفسيرًا أو حجة تبدو منطقية أو متماسكة.|يمكن أن تحلّ كلمة مثل ton explication أو ton raisonnement محلّ ça، مع الإبقاء على se tient.|الحاضر (présent) للتقييم، و était في الماضي الناقص لأن التأخّر وقع في الماضي.|B2
C’est discutable.|Affirmer que personne ne nous avait prévenus, c’est discutable.|للتحفّظ على ادّعاء تعتقد أن فيه مجالًا للأخذ والردّ.|اذكر الادّعاء ثم علّق عليه بـ C’est discutable، ويمكن توضيح سبب تحفظك في جملة تالية.|الحاضر (présent) في التعليق، والماضي الأسبق في الادّعاء لحدث سابق.|B2
Je n’en suis pas convaincu.|On dit que ça va tout régler, mais je n’en suis pas convaincu.|للتعبير عن الشك في كفاية الحلّ أو صحّة الكلام المطروح.|يعوّض en الفكرة التي قيلت للتوّ. تقول المتكلّمة convaincue، ويمكن استعمال convaincu que عند التصريح بالفكرة.|الحاضر (présent) لموقفك الآن.|B2
Dans une certaine mesure.|Je partage ton avis, dans une certaine mesure.|لإبداء موافقة جزئية مع ترك مجال للتحفّظ.|ضع التعبير بعد جملة الموافقة أو في بدايتها ثم وضّح حدود اتفاقك.|عبارة ظرفية بلا زمن خاصّ، والفعل الأساسي في الحاضر في المثال.|B2
Il faut voir les choses en face.|Il faut voir les choses en face, on a pris du retard.|للدعوة إلى الاعتراف بواقع لا يرغب الناس في مواجهته.|تأتي كمقدّمة، ثم اذكر الواقع بصراحة من غير تهويل.|الحاضر (présent) في Il faut، والماضي المركّب في on a pris du retard.|B2
Autant le dire tout de suite.|Autant le dire tout de suite, ce délai sera difficile à tenir.|للتمهيد لكلام صريح تفضّل قوله من البداية.|قل autant + مصدر لاقتراح ما يبدو أفضل في الموقف، ثم اذكر النقطة مباشرةً.|الصيغة الأولى بلا فعل مصرّف، و sera في المستقبل البسيط.|B2
J’aurais dû m’en douter.|Il a changé d’avis au dernier moment. J’aurais dû m’en douter.|عندما تدرك بعد وقوع أمر أنه كان من الممكن توقّعه.|يعوّض en الأمر الذي تتحدّث عنه. أضف مصدرًا بعد J’aurais dû إذا أردت ذكر تصرّف آخر كان ينبغي فعله.|الشرطي الماضي (conditionnel passé) للتعبير عن تقييم أو ندم بأثر رجعي.|B2
Ça ne m’avait même pas traversé l’esprit.|Prendre le train de nuit ? Ça ne m’avait même pas traversé l’esprit.|للتعليق على احتمال لم يخطر ببالك قبل أن يذكره شخص.|تأتي بعد الاقتراح، ويشير ça إليه. تضيف même مزيدًا من التأكيد.|الماضي الأسبق (plus-que-parfait) لما غاب عن ذهنك قبل لحظة الحديث عنه.|B2
Ça aurait pu passer.|Avec un peu plus de temps, ça aurait pu passer.|عندما تفكّر في نتيجة كانت ممكنة في الماضي لو اختلفت الظروف.|اذكر الشرط الذي كان سيغيّر النتيجة، ثم قل ça aurait pu وأضف فعلًا في المصدر.|الشرطي الماضي (conditionnel passé) لاحتمال لم يتحقّق.|B2
Je ne remets pas ça en question.|Ton travail n’est pas en cause. Je ne remets pas ça en question.|للتوضيح أن تحفّظك لا يتناول نقطة يظنّ الآخر أنك تعترض عليها.|استعمل remettre en question مع الفكرة التي تقبلها، واذكر ما تعترض عليه عند الحاجة.|الحاضر (présent) لموقفك الآن.|B2
Faute de mieux.|On a gardé l’ancien itinéraire, faute de mieux.|عندما تُبقي على خيار غير مثالي بسبب غياب بديل أفضل.|تأتي في آخر الجملة لتوضيح سبب اختيارك، ويمكن تقديمها قبل القرار.|تعبير ثابت بلا زمن خاصّ. الماضي المركّب في المثال للقرار الذي اتُّخذ.|B2
Ça n’a rien à voir.|Le problème vient du planning. Ça n’a rien à voir avec ton travail.|للتأكيد أن أمرين غير مرتبطين رغم وجود خلط بينهما.|أضف avec ثم اذكر الأمر المستبعَد. ويمكن حذف المكمّل إذا كان واضحًا.|الحاضر (présent) للعلاقة بين الأمرين.|B1
Ça ne change pas grand-chose.|On décale la réunion d’un quart d’heure ? Ça ne change pas grand-chose.|لتقدير أن تغييرًا مقترحًا لن يؤثّر كثيرًا في النتيجة.|قل العبارة وحدها، أو أضف à ثم جانب العمل الذي يتأثّر.|الحاضر (présent) لتقييم التغيير، وقد يتعلق التقييم بأثر مستقبلي.|B1
Sans aller jusque-là.|Sans aller jusque-là, je dirais qu’on a sous-estimé le problème.|للتراجع عن حكم مبالغ فيه مع الإبقاء على جانب من الرأي.|ابدأ بـ Sans aller jusque-là بعد سماع رأي قوي، ثم قدّم تقييمًا أخفّ.|مصدر في التعبير. dirais في الشرطي الحاضر لتلطيف الرأي، و a sous-estimé في الماضي المركّب.|C1
À y regarder de plus près.|À y regarder de plus près, l’écart n’est pas si important.|عندما تعدّل انطباعك الأول بعد النظر في التفاصيل.|ابدأ بالتعبير ثم اذكر ما اتّضح لك؛ يشير y إلى الأمر الذي تدرسه.|مصدر في التعبير، وزمن الاستنتاج يتحدّد في الجملة التالية. هنا الحاضر.|C1
On aurait tort de l’écarter.|L’idée mérite d’être examinée ; on aurait tort de l’écarter.|للدفاع عن دراسة اقتراح قبل استبعاده.|استعمل avoir tort de ثم مصدر الفعل الذي ترى أنه خطأ. ويمكن تعديل الفاعل ولا سيما في النقاش.|الشرطي الحاضر (conditionnel présent) لتقييم ما قد يفعله الطرف الآخر.|C1
Ce n’est pas faute d’avoir essayé.|Je n’ai pas réussi à les joindre, et ce n’est pas faute d’avoir essayé.|عندما لم تنجح في فعل شيء رغم محاولاتك؛ وقد يُقال بنبرة ساخرة.|اذكر النتيجة أولًا ثم استعمل Ce n’est pas faute de وأكمل بمصدر يدلّ على ما بذلته.|الحاضر في التعليق، والمصدر الماضي avoir essayé يشير إلى محاولات سابقة.|C1
Je ne saurais dire.|Je ne saurais dire à quel moment la situation a changé.|للقول بأسلوب مهذّب إنك لا تستطيع الجزم بتفصيل ما.|أتبع Je ne saurais dire بسؤال غير مباشر مثل à quel moment أو pourquoi.|الشرطي الحاضر (conditionnel présent) بصيغة تفيد عدم القدرة على الجزم.|C1
Reste à savoir.|Reste à savoir si on aura les moyens d’aller au bout.|للإشارة إلى سؤال لا يزال مفتوحًا بعد حلّ بقية النقاط.|ابدأ بـ Reste à savoir ثم جملة مثل si on aura…. ويمكن أن تتبعها أيضًا où أو quand.|الحاضر في reste، والمستقبل البسيط في aura في هذا المثال.|B2
Encore faut-il.|On peut avancer la date, encore faut-il que tout le monde soit disponible.|للتذكير بشرط لا بدّ منه بعد طرح اقتراح يبدو ممكنًا.|قل Encore faut-il que ثم استعمل فعلًا في صيغة subjonctif.|الحاضر في faut، و subjonctif présent في soit لشرط لم يُحسم بعد.|C1
Il va sans dire.|Il va sans dire qu’on te préviendra si le programme change.|للتأكيد أن الأمر بديهي أو مفروغ منه، في كلام محايد إلى رسمي.|أتبعه بـ que ثم جملة تامّة؛ حدّد مستقبل الالتزام أو ماضيه فيها بحسب السياق.|الحاضر في Il va sans dire، والمستقبل البسيط في préviendra في المثال.|C1
Si tant est que.|Si tant est qu’on ait le choix, je préférerais attendre demain.|لإبداء شك في تحقق شرط ذُكر وكأنه أمر مسلّم به. التعبير متأنٍ ويميل إلى الرسمية.|بعد Si tant est que استعمل subjonctif ثم اذكر النتيجة أو الموقف المتحفّظ.|الحاضر في التركيب، و subjonctif présent في ait والشرطي الحاضر في préférerais.|C2
À supposer même que.|À supposer même qu’il ait raison, ça ne réglerait pas le problème.|لقبول فرضية مؤقتًا بهدف توضيح أنها لا تغيّر الاستنتاج.|ابدأ بـ À supposer même que ثم ضع فرضية في subjonctif، وأتبعها بالنتيجة المفترضة.|subjonctif présent في ait، والشرطي الحاضر في réglerait.|C2
Le cas échéant.|Le cas échéant, on pourra organiser une deuxième rencontre.|للإشارة بصورة رسمية إلى ما سيحدث إن دعت الحاجة أو تحقق الشرط.|اذكر الموقف المحتمل قبل استعمال Le cas échéant ثم وضّح الإجراء.|تعبير ظرفي بلا زمن مصرّف. الإجراء في المستقبل البسيط في المثال.|C1`;

// In a model, brackets mark the part the learner can replace.
const constructions = `Parler du temps
Je viens de [rentrer].|للحديث عن فعل وقع قبل لحظات.|صرّف venir في الحاضر، ثم de + مصدر. قبل حركة: Je viens d’arriver.|ماضٍ قريب (passé récent)، رغم أنّ viens مصرّف في الحاضر.
Je suis en train de [préparer le dîner].|لتوضيح أن العمل جارٍ الآن.|صرّف être، ثم en train de + مصدر.|الحاضر المستمر في المعنى (présent)، ويمكن قول J’étais en train de… للماضي.
Je vais [te rappeler].|لإعلان نيّة أو إجراء تتوقّع القيام به قريبًا.|صرّف aller في الحاضر، ثم أضف مصدر الفعل. يسبق te ذلك المصدر.|المستقبل القريب (futur proche)، وفعل aller في الحاضر.
J’allais [t’appeler].|لذكر ما كنت تنوي فعله أو أوشكت أن تفعله عند وقوع أمر آخر.|صرّف aller في الماضي الناقص، ثم أضف المصدر.|الماضي الناقص (imparfait) لفعل كان قريب الوقوع في الماضي.
Je travaille ici depuis [six mois].|للتعبير عن مدة أمر بدأ في الماضي وما زال قائمًا.|أضف depuis ثم مدّة أو نقطة بداية مثل janvier.|الحاضر (présent) لأن العمل ما زال قائمًا.
Ça fait [deux ans] que je vis ici.|لإبراز مدّة أمر مستمرّ حتى الآن.|قل Ça fait + مدة + que، ثم جملة تصف الوضع المستمرّ.|الحاضر (présent) في الجملتين، والمدّة بدأت في الماضي.
J’ai déjà [envoyé le message].|لتقول إن الأمر تمّ قبل الآن.|ضع déjà بين الفعل المساعد واسم المفعول في passé composé.|الماضي المركّب (passé composé) لإجراء اكتمل.
Je n’ai pas encore [fini].|لتقول إنّ الأمر المتوقع لم يحدث حتى اللحظة.|ضع n’ قبل الفعل المساعد و pas encore بعده، ثم اسم المفعول.|الماضي المركّب المنفي، وحالة عدم الاكتمال قائمة حتى الآن.
Je [prenais le bus] tous les matins.|لوصف عادة تكرّرت في الماضي.|أكمل بعد Je بفعل في imparfait وما يحتاجه من كلمات، مثل faisais du sport.|الماضي الناقص (imparfait) لعادة قديمة.
Quand [tu auras fini], appelle-moi.|لطلب شيء بعد اكتمال فعل آخر في المستقبل.|بعد quand ضع الفاعل ثم الفعل في futur antérieur، وبعد الفاصلة ضع الطلب.|المستقبل السابق (futur antérieur) للفعل الأول، والأمر (impératif) للطلب.
Dès que [j’ai cinq minutes], je te rappelle.|لربط وعد قريب بأوّل فرصة متاحة في الكلام اليومي.|ضع بعد Dès que جملة تحدّد الفرصة، ثم اذكر ما ستفعله.|الحاضر (présent) في هذا المثال، والسياق يدلّ على المستقبل. ويمكن استخدام المستقبل الصريح أيضًا.

Demander et proposer
Je voudrais [prendre rendez-vous].|لطلب شيء بأدب، مثل الاتصال بعيادة أو إدارة.|أضف مصدرًا لما ترغب في فعله، أو اسمًا لما تريد طلبه.|الشرطي الحاضر (conditionnel présent) للتلطيف، والطلب يُقدَّم الآن.
Est-ce que je peux [m’asseoir ici] ?|لاستئذان شخص في موقف عادي.|ضع Est-ce que أولًا، ثم je peux + مصدر.|الحاضر (présent) للاستئذان الآن.
Vous pourriez [parler un peu plus lentement] ?|لطلب مساعدة بأدب ممّن تخاطبه بـ vous.|أضف مصدرًا بعد pourriez. مع شخص قريب قل Tu pourrais…|الشرطي الحاضر (conditionnel présent) لتلطيف طلب قد يُنفَّذ فورًا.
Ça te dit de [prendre un café] ?|لدعوة شخص تعرفه إلى نشاط بصورة ودّية.|أضف de ثم مصدر النشاط. مع vous قل Ça vous dit de…|الحاضر (présent)، والنشاط المقترح قد يكون لاحقًا.
On peut [en parler demain] ?|لاقتراح خيار والتحقّق من إمكانية تنفيذه.|أضف إلى On peut فعلًا في المصدر، وارفع النبرة في السؤال الشفهي.|الحاضر (présent) للإمكان، و demain يحدّد وقت الفعل.
On pourrait [se retrouver devant la gare].|لاقتراح خيار مع ترك القرار للطرف الآخر.|أضف مصدرًا بعد pourrait، واستعمل on للإشارة إليك وإلى من معك.|الشرطي الحاضر (conditionnel présent) للاقتراح.
Tu veux que [je t’aide] ?|لعرض مساعدة يكون فيها الفاعل مختلفًا عن المخاطَب.|بعد que ضع الفاعل الجديد ثم فعلًا في subjonctif، مثل je vienne.|الحاضر (présent) في veux، و subjonctif présent بعد que.
Ça vous dérange si [j’ouvre la fenêtre] ?|لاستئذان شخص بلطف حين قد يؤثر الفعل عليه.|بعد si ضع جملة في الحاضر تذكر الفعل المقترح. مع tu قل Ça te dérange si…|الحاضر (présent) في الطلب، وإن كان الفعل سيقع بعد الجواب.
Tu sais où [on peut acheter des billets] ?|للسؤال عن مكان بطريقة طبيعية مع شخص تعرفه.|بعد où ضع جملة بترتيبها العادي ثم ارفع النبرة في نهاية السؤال. مع vous قل Vous savez où…|الحاضر (présent) للسؤال عمّا يعرفه المخاطَب الآن.
Tu me dis quand [tu arrives] ?|لطلب رسالة أو مكالمة عند تحقق أمر قريب.|أكمل بعد quand بحدث متوقّع. Tu me dis مع نبرة السؤال تجعل الطلب ودّيًا.|الحاضر (présent) في الحديث اليومي؛ الوصول متوقّع في المستقبل القريب.
Il faut [réserver à l’avance].|للتعبير عن ضرورة عامة أو توجيه عملي.|بعد Il faut ضع فعلًا في المصدر. ويمكن تحديد الفاعل بـ Il faut que + subjonctif.|الحاضر (présent) للتعبير عن ضرورة قائمة.
Il vaut mieux [attendre un peu].|لترجيح خيار أو تقديم نصيحة.|أضف إلى Il vaut mieux فعلًا في المصدر.|الحاضر (présent) في التقييم، والنصيحة عادة لفعل لاحق.

Donner son avis et expliquer
Je pense que [c’est une bonne idée].|للتعبير عن رأيك الشخصي في موضوع مطروح.|بعد que ضع جملة تامّة، وغالبًا في indicatif عندما تكون Je pense مثبتة.|الحاضر (présent) في pense، وزمن الجملة التالية بحسب المعنى.
Je trouve que [ça fait un peu cher].|لذكر انطباع شخصي أو تقييم.|بعد que اذكر ما تعتقده بجملة تامّة. ويمكن التلطيف بكلمات مثل un peu.|الحاضر (présent) للرأي الآن.
Je ne pense pas que [ce soit possible].|لإبداء شكّ أو عدم موافقة بصورة لطيفة.|بعد Je ne pense pas que يُستعمل غالبًا subjonctif، مثل ce soit أو il puisse.|الحاضر (présent) في pense، و subjonctif présent في المثال.
Je ne suis pas sûr que [ce soit ouvert].|حين ترغب في توضيح أنك غير واثق من معلومة.|بعد que استعمل subjonctif. تقول المتكلّمة Je ne suis pas sûre…|الحاضر (présent) للشكّ، و subjonctif présent بعد que.
Ça dépend de [ton budget].|لذكر عامل يغيّر الإجابة أو القرار.|أضف اسمًا أو عبارة بعد de. مع le budget تصبح du budget.|الحاضر (présent) للشرط أو العامل المؤثّر.
J’ai besoin de [me reposer].|للإخبار عن حاجة أو طلب وقت لنفسك.|أضف اسمًا أو مصدرًا بعد de. قبل حركة تصبح d’، مثل besoin d’aide.|الحاضر (présent) لحاجة تشعر بها الآن.
Je n’arrive pas à [me connecter].|عندما تحاول فعل شيء وتواجه صعوبة.|ضع بعد à مصدر الفعل. وللحديث عن محاولة ماضية قل Je n’ai pas réussi à…|الحاضر (présent) لصعوبة قائمة أو متكرّرة.
J’ai oublié de [te prévenir].|للاعتراف بأنك نسيت فعل شيء معيّن.|أضف de ثم مصدر الفعل الذي نسيته. قبل حركة تصبح d’.|الماضي المركّب (passé composé) للنسيان.
Je voulais juste [te dire merci].|لتمهيد كلام أو طلب بلطف.|أكمل بمصدر بعد voulais juste. ويمكن قول Je voulais juste vous demander…|الماضي الناقص (imparfait)، ويُستخدم أيضًا لتلطيف قصدك الحالي.
Je suis désolé de [t’avoir fait attendre].|للاعتذار عن تصرّف سبق لحظة الكلام.|بعد de أضف مصدرًا ماضيًا مثل avoir oublié أو être arrivé en retard. تقول المتكلّمة désolée.|الحاضر (présent) للاعتذار، والمصدر الماضي (infinitif passé) للفعل السابق.
Merci de [m’avoir prévenu].|لشكر شخص على أمر أنجزه.|أضف بعد de مصدرًا ماضيًا، مثل m’avoir aidé. وقبل اسم، استعمل غالبًا Merci pour…|صيغة شكر بلا فعل مصرّف، والمصدر الماضي يدلّ على الفعل الذي حصل.
N’hésite pas à [m’appeler].|لتشجيع شخص على القيام بشيء أو طلب مساعدة.|أَتبع à بمصدر. مع vous قل N’hésitez pas à…|الأمر المنفي (impératif)، والفعل المقترح لاحق.

Relier ses idées
Au fait, [tu as eu des nouvelles] ?|لإدخال سؤال جانبي أو موضوع تذكّرته للتوّ.|ضع Au fait في البداية ثم اطرح سؤالك بالطريقة المعتادة.|التعبير بلا زمن ثابت، والسؤال في المثال في الماضي المركّب.
En fait, [je ne suis pas libre ce soir].|لتوضيح حقيقة ربما فهمها الآخر بصورة مختلفة.|ابدأ بـ En fait ثم ضع جملة تامّة توضّح الحقيقة.|يمكن استعماله مع أي زمن. في المثال حاضر يتعلّق بهذا المساء.
Du coup, [je vais rentrer à pied].|لذكر نتيجة سبب مفهوم من الكلام السابق في محادثة غير رسمية.|اذكر السبب أولًا، مثل Le métro est fermé، ثم قل Du coup وأكمل النتيجة.|لا زمن ثابتًا له، والنتيجة هنا في المستقبل القريب.
Par contre, [je suis libre demain].|لإضافة خيار أو معلومة تقابل ما سبق.|ضع Par contre بعد الفكرة الأولى ثم اذكر المقابل بجملة تامّة.|لا يفرض زمنًا، والمثال في الحاضر بمرجع مستقبلي.
Si [tu veux], on en parle demain.|لعرض خيار مع ترك القرار للطرف الآخر.|بعد si استعمل الحاضر في هذا النوع من الشروط، ثم اذكر الاقتراح.|الحاضر (présent) في الشرط، والمقترَح للمستقبل بفضل demain.

Nuancer une hypothèse
Si [j’avais su que tu étais là], je serais passé.|للتعبير عن ندم أو نتيجة كان من الممكن أن تقع في ظروف مختلفة في الماضي.|ضَع بعد Si الفعل في plus-que-parfait، ثم عبّر عن النتيجة المفترضة بـ conditionnel passé.|الماضي الأسبق في الشرط، والشرطي الماضي في النتيجة.|B2
À ta place, [je demanderais un délai].|لتقديم نصيحة من زاوية الطرف الآخر من غير إصدار أمر.|ابدأ بـ À ta place ثم ضع الجملة التي تصف ما كنت ستفعله. مع vous قل À votre place.|الشرطي الحاضر (conditionnel présent) لاقتراح تصرّف قابل للتنفيذ.|B1
Ce qui me gêne, c’est [qu’on n’ait pas fixé de date].|لتحديد النقطة التي تعترض عليها في نقاش أو ترتيب.|بعد c’est يمكن ذكر اسم أو جملة تبدأ بـ que. صيغة subjonctif مناسبة حين يثير الأمر شعورًا أو اعتراضًا.|الحاضر (présent) في gêne و c’est، والماضي في صيغة subjonctif في ait fixé.|B2
À moins que [tu n’aies une meilleure idée], je confirme la réservation.|لاتّخاذ قرار مشروط بعدم وجود بديل أفضل.|بعد À moins que استعمل subjonctif. يمكن أن تأتي ne هنا للتعبير المعياري، ولا تحمل معنى النفي.|subjonctif présent في aies، وحاضر في confirme لفعل سيقع وفق الشرط.|B2
Encore faut-il que [tout le monde soit au courant].|لإضافة شرط ضروري إلى اقتراح بدا قابلًا للتنفيذ.|بعد Encore faut-il que ضع الفاعل ثم فعلًا مصرّفًا في subjonctif.|الحاضر في faut، و subjonctif présent في soit.|C1
Je ne dis pas que [ce soit impossible].|حين تريد تحديد موقفك وتوضيح أنك لا تستبعد احتمالًا تمامًا.|استعمل Je ne dis pas que ثم اذكر الفكرة التي ترفض أن تنسب إليك. صيغة subjonctif هنا تفيد عدم الجزم.|الحاضر في dis، و subjonctif présent في soit.|B2
Quitte à [repartir de zéro], autant le faire ensemble.|للقبول بنتيجة مزعجة مع اختيار أفضل طريقة للتعامل معها.|ابدأ بـ Quitte à ثم ضع مصدر الفعل الذي تقبل تبعاته، وأضف القرار بعد الفاصلة.|المصدر في الشقّ الأول، وزمن القرار يتحدّد في الشقّ الثاني.|C1
Pour peu que [le métro soit bloqué], on ratera le début.|للتنبيه إلى أن تحقّق شرط واحد قد يكفي لوقوع نتيجة ما.|ضع بعد Pour peu que فرضية في subjonctif، ثم عبّر عن نتيجتها في جملة مستقلّة.|subjonctif présent في soit والمستقبل البسيط في ratera.|C2
Il n’en reste pas moins que [le délai est court].|للإقرار بجانب من كلام الآخر مع إبراز نقطة ما تزال مهمّة رغم ذلك.|بعد Il n’en reste pas moins que ضع جملة تصرّح فيها بالحقيقة التي تتمسّك بها.|الحاضر في reste. وما بعد que في صيغة indicatif، وزمنه تابع للمعنى.|C1
Non pas que [je doute de toi], mais j’aimerais vérifier les chiffres.|لنفي دافع قد ينسبه إليك الآخر وتوضيح دافعك الحقيقي.|أكمل Non pas que بفعل في subjonctif، ثم وضّح ما تريده بعد mais.|subjonctif présent في doute والشرطي الحاضر في aimerais لتلطيف الطلب.|C2
Ce serait dommage que [l’on abandonne maintenant].|للتعبير عن الأسف المتوقع من قرار مطروح لم يُتّخذ بعد.|بعد Ce serait dommage que استعمل فاعلًا ثم صيغة subjonctif. ويمكن إبدال l’on بـ on.|الشرطي الحاضر في serait، و subjonctif présent في abandonne.|B2
On peut [modifier l’itinéraire] sans pour autant repousser le départ.|لاقتراح تغيير مع التأكيد أنه لا يفرض تنازلًا أو تغييرًا آخر.|ضع مصدرًا بعد On peut، ثم استعمل sans pour autant مع مصدر الفعل الذي تبيّن أنه غير لازم.|الحاضر في peut، والمصدر بعد أداة الربط. يتعلّق الاقتراح بما قد يحدث لاحقًا.|C1`;

function read(source, isModel = false) {
  return source.split("\n\n").flatMap(group => {
    const [topic, ...rows] = group.split("\n");
    return rows.map(row => {
      const [label, ...fields] = row.split("|");
      const [usage, how, time, level] = isModel ? fields : fields.slice(1);
      if (!isModel) {
        return { topic, label, front: fields[0], usage, how, time, level };
      }
      const [, prefix, value, suffix] = label.match(/^(.*)\[([^\]]+)\](.*)$/u);
      const front = complete(prefix, value, suffix, "+");
      return { topic, label: prefix + "[…]" + suffix, front, usage, how, time, level, prefix, value, suffix, kind: "+" };
    });
  });
}

export const everydayExpressions = read(expressions);
export const everydayModels = read(constructions, true);
