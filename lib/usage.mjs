import A1 from "./usage-A1.mjs";
import A2 from "./usage-A2.mjs";
import B1 from "./usage-B1.mjs";
import B2 from "./usage-B2.mjs";
import C1 from "./usage-C1.mjs";

const lessons = { A1, A2, B1, B2, C1 };

export function lessonBlocks(level) {
  return lessons[level].split("\n\n").map(block => {
    const [topic, ...lines] = block.split("\n");
    const translations = new Map(), situations = new Map();
    for (const line of lines) {
      const [key, ...parts] = line.split("|");
      if (parts.length === 1) translations.set(key, parts[0].split("/"));
      else situations.set(key, parts);
    }
    return (heading, pattern, value) => {
      if (heading !== topic || !situations.has(pattern) || !translations.has(value))
        throw Error([level, topic, heading, pattern, value].join(" / "));
      const [first, alternate = first] = translations.get(value);
      const [template, usage, before, after] = situations.get(pattern);
      const text = template.replace("_", first).replace("%", alternate)
        .replaceAll("لـال", "لل").replaceAll("ـ", "").replace("يا ليت نا", "يا ليتنا")
        .replace(/^أنا أيضًا، أنا /, "أنا أيضًا ");
      return { meaning: /[؟!.]$/.test(text) ? text : text + ".", usage,
        before: before.replace("_", value), after };
    };
  });
}

const tips = {
  "Je peux _ ?": "للاستئذان، ابدأ بعبارة «Je peux» ثم اذكر الفعل في المصدر وارفع نبرة صوتك في النهاية. في موقف رسمي يمكنك البدء بعبارة «Est-ce que je peux…» بعد التحية.",
  "Je voudrais _.": "اطلب الخدمة بعد التحية بعبارة «Je voudrais» ثم اذكر ما تريده مع أداة الاسم. اختم بعبارة «s’il vous plaît» لتلطيف الطلب.",
  "J’ai _.": "استعمل فعل «avoir» مع هذه الأحاسيس. عند الحديث عن شخص آخر قل «Il a» أو «Elle a» ثم أضف الإحساس.",
  "J’hésite encore à _.": "اذكر بعد «à» الفعل الذي تتردّد في القيام به. إذا كنت محتارًا بين خيارين فاستعمل «J’hésite entre… et…».",
  "Je suis d’accord avec toi sur un point, _.": "ابدأ بنقطة الاتفاق المحدّدة قبل عرض اعتراضك. بعد ذكرها يمكنك الانتقال إلى موضع الخلاف بعبارة «En revanche…».",
  "De là à affirmer que _, il y a un pas que je ne franchirais pas.": "أقرّ بالملاحظة أولًا، ثم ضع الاستنتاج الذي تتحفّظ عليه بعد «affirmer que». تُظهر الخاتمة أنك لا ترى الأدلّة كافية للجزم به.",
  "Je viens de _.": "اذكر الفعل في المصدر بعد «Je viens de» لتفيد أنك انتهيت منه منذ لحظات. تصبح «de» اختصارًا «d’» قبل صوت متحرّك.",
  "Moi aussi, _.": "استمع إلى ما يقوله الآخر ثم ابدأ بعبارة «Moi aussi» وأضف ما تشتركان فيه. إذا اتفقتما على نفي شيء فقل «Moi non plus».",
  "Non, en fait, _.": "ابدأ بنفي قصير، ثم استعمل «en fait» قبل المعلومة الصحيحة لتلطيف التصحيح.",
  "Si seulement _ !": "ابدأ بالتمنّي ثم استعمل الماضي الأسبق للتعبير عن الندم على أمر فات.",
};

export function construction(pattern, slot, value) {
  if (tips[pattern]) return tips[pattern];
  const rule = slot.includes("subjonctif") ? "صرّف الفعل في صيغة الالتزام (subjonctif) مع الفاعل الجديد."
    : slot === "infinitif" ? "أبقِ الفعل الجديد في المصدر، وغيّر مفعوله عند الحاجة."
    : slot.includes("conditionnel") ? "حافظ على صيغة الشرط عند نقل الخبر غير المؤكّد."
    : slot.includes("participe") ? "انتبه إلى مطابقة اسم المفعول عند تغيير الفاعل أو المفعول."
    : "عند تغيير الجزء بين القوسين، انتبه إلى الضمائر وأدوات التعريف.";
  const [start, end] = pattern.split("_").map(part => part.trim().replace(/[.?!]$/, "").trim());
  const opening = start ? "ابدأ بعبارة «" + start + "» ثم أضف " : "ابدأ بقول ";
  const closing = end ? "، واختم بعبارة «" + end + "»" : "";
  return opening + "«" + value + "»" + closing + ". " + rule;
}

const advanced = [
  ["إن كان لنا خيار أصلًا، فأفضّل الانتظار حتى الغد.", "Tu veux décider maintenant ?", "Vérifions si on peut attendre."],
  ["حتى لو افترضنا أنه محقّ، فلن يحلّ ذلك المشكلة.", "Et s’il avait raison ?", "Alors, quelle solution proposes-tu ?"],
  ["يكفي أن يتعطّل المترو حتى تفوتنا البداية.", "On a le temps de prendre le métro ?", "Partons tout de suite, alors."],
  ["لا أشكّ فيك، لكنني أودّ التحقّق من الأرقام.", "Tu ne me fais pas confiance ?", "Bien sûr, regardons-les ensemble."],
];
export function advancedUsage(index) {
  const [meaning, before, after] = advanced[index];
  return { meaning, before, after };
}
