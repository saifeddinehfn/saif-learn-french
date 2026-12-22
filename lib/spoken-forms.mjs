// Levels indicate a suggested learning order. Some entries are constructions,
// not additional grammatical tenses.
export const groups = [
  ["A1–A2 · Au quotidien", [
    ["present", "Présent", "حدث الآن أو عادة متكررة", "présent de l’indicatif"],
    ["progress", "Présent progressif", "فعل جارٍ في هذه اللحظة", "être en train de + infinitif"],
    ["recent", "Passé récent", "حدث انتهى للتوّ", "venir de + infinitif au présent"],
    ["near", "Futur proche", "خطة أو حدث قريب", "aller au présent + infinitif"],
    ["order", "Impératif", "طلب أو نصيحة أو تعليمات", "impératif présent, adapte la personne si nécessaire"],
  ]],
  ["A2–B1 · Récit et futur", [
    ["completed", "Passé composé", "حدث مكتمل في الماضي", "passé composé"],
    ["background", "Imparfait", "وصف أو عادة في الماضي", "imparfait de l’indicatif"],
    ["earlier", "Plus-que-parfait", "حدث سبق حدثًا آخر في الماضي", "plus-que-parfait avec repère passé"],
    ["future", "Futur simple", "توقّع أو وعد للمستقبل", "futur simple"],
    ["likely", "Si + présent", "شرط ممكن ونتيجته في المستقبل", "si + présent, résultat au futur simple"],
  ]],
  ["B1–B2 · Nuances", [
    ["polite", "Conditionnel présent", "طلب بلطف أو رغبة أو اقتراح", "conditionnel présent hors hypothèse"],
    ["possible", "Si + imparfait", "فرضية في الحاضر أو المستقبل", "si + imparfait, conditionnel présent"],
    ["wish", "Subjonctif présent", "رغبة أو ضرورة أو شكّ", "déclencheur naturel + que + subjonctif présent"],
    ["regret", "Conditionnel passé", "ندم أو احتمال لم يتحقق", "conditionnel passé sans si"],
    ["unreal", "Si + plus-que-parfait", "تخيّل نتيجة مختلفة في الماضي", "si + plus-que-parfait, conditionnel passé"],
  ]],
  ["B2–C1 · Temps avancés", [
    ["deadline", "Futur antérieur", "حدث سيكتمل قبل موعد آخر", "futur antérieur avec repère futur"],
    ["reported", "Futur dans le passé", "مستقبل من منظور شخص في الماضي", "discours indirect au passé + conditionnel présent de postériorité"],
    ["priorSubj", "Subjonctif passé", "ردّ فعل أو شكّ في حدث سابق", "déclencheur + que + subjonctif passé"],
    ["priorInf", "Infinitif passé", "حدث سابق مع بقاء الفاعل نفسه", "après avoir ou être + participe passé, même sujet"],
    ["gerund", "Gérondif présent", "فعلان متزامنان أو طريقة القيام بفعل", "en + participe présent, même sujet"],
  ]],
];
export const forms = groups.flatMap(([, rows]) => rows);

export function validForms(value) {
  if (!value || !forms.every(([id]) => {
    const row = value[id];
    return typeof row?.fr === "string" && row.fr.length <= 350 &&
      /\p{Script=Latin}/u.test(row.fr) && !/\p{Script=Arabic}/u.test(row.fr) &&
      typeof row.ar === "string" && row.ar.length <= 350 && /\p{Script=Arabic}/u.test(row.ar);
  })) return null;
  return Object.fromEntries(forms.map(([id]) =>
    [id, { fr: value[id].fr.trim(), ar: value[id].ar.trim() }]));
}
