import ranks from "./chunk-ranks.json" with { type: "json" };
import { models } from "./chunk-models.mjs";
import { templates } from "./spoken-templates.mjs";
import { everydayExpressions, everydayModels } from "./everyday-chunks.mjs";
import { searchKey } from "./chunk-text.mjs";

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
const tenses = {
  present: ["الحاضر (présent)", "للحال أو العادة، وقد يشير إلى المستقبل إذا حدّد السياق موعدًا آتيًا."],
  pc: ["الماضي المركّب (passé composé)", "لحدث وقع واكتمل أو لتسلسل أحداث في الماضي."],
  imparfait: ["الماضي الناقص (imparfait)", "لوصف حالة أو عادة ماضية أو فعل كان جاريًا."],
  future: ["المستقبل البسيط (futur simple)", "للحديث عمّا سيقع بعد لحظة الكلام."],
  near: ["المستقبل القريب (futur proche)", "فعل aller في الحاضر، والفعل المقصود سيقع لاحقًا."],
  futurePast: ["مستقبل في الماضي", "فعل aller في الماضي الناقص، والفعل المقصود كان منتظرًا وقتها."],
  recent: ["الماضي القريب (passé récent)", "فعل venir في الحاضر، والفعل المقصود وقع للتوّ."],
  recentPast: ["الماضي القريب من لحظة ماضية", "فعل venir في الماضي الناقص، والفعل المقصود وقع للتوّ آنذاك."],
  progress: ["الحاضر (présent)", "تركيب être en train de يوضح أن الفعل جارٍ الآن."],
  conditional: ["الشرطي الحاضر (conditionnel présent)", "لطلب مهذّب أو اقتراح أو نتيجة مرتبطة بشرط بحسب السياق."],
  pastConditional: ["الشرطي الماضي (conditionnel passé)", "لاحتمال ماضٍ أو ندم أو نتيجة كانت مشروطة."],
  subjunctive: ["صيغة subjonctif présent", "تأتي غالبًا بعد تعبير عن رغبة أو ضرورة أو شكّ، وقد تشير إلى الحال أو المستقبل."],
  pastSubjunctive: ["صيغة subjonctif passé", "للفعل الذي سبق أو اكتمل قبل ما تشير إليه الجملة الرئيسية."],
  imp: ["الأمر (impératif)", "لطلب أو نصيحة أو توجيه، وقد يُنفَّذ الطلب فورًا أو لاحقًا."],
  pluperfect: ["الماضي الأسبق (plus-que-parfait)", "لحدث وقع قبل حدث آخر في الماضي."],
  futurePerfect: ["المستقبل السابق (futur antérieur)", "لحدث سيكتمل قبل موعد أو حدث مستقبلي آخر."],
  pastHistoric: ["الماضي البسيط (passé simple)", "لأحداث مكتملة في السرد، ويشيع في الكتابة أكثر من الحديث اليومي."],
  pastInfinitive: ["المصدر الماضي (infinitif passé)", "للفعل الذي اكتمل قبل الفعل أو الموقف المرجعي."],
  fixed: ["عبارة من دون فعل مصرّف", "يُفهم الوقت من سياق الكلام."],
};

function describeTime(codes) {
  return [...new Set(codes.split(",").map(code => tenses[code].join(" — ")))].join(" ");
}

function annotate(rows, metadata, curated, asModels = false) {
  return rows.map((row, i) => {
    const [estimatedLevel, frequency, tense] = metadata[i];
    const difficulty = row.level ? levels.indexOf(row.level) : estimatedLevel;
    const label = row.label || (asModels ? row.pattern : row.front);
    const family = searchKey(asModels ? label.replace(/\[[^\]]*\]/g, "") : row.frame || row.front);
    const usage = row.usage;
    const how = row.how || `${row.hint}. الصيغة: ${label}`;
    const time = row.time || describeTime(tense);
    return {
      label, front: row.front, topic: row.topic, level: levels[difficulty], difficulty,
      frequency, time, family, curated, usage, how, prefix: row.prefix, suffix: row.suffix,
      kind: row.kind, value: row.value, key: searchKey(row.front),
      search: searchKey([label, row.front, row.topic, levels[difficulty], usage, how, time].join(" ")),
    };
  });
}

function progressive(entries, phrasesInUse, modelsOnly = false) {
  const familiesInUse = new Set();
  const distinct = entries.filter(entry => {
    if (phrasesInUse.has(entry.key) || (modelsOnly && familiesInUse.has(entry.family))) return false;
    phrasesInUse.add(entry.key);
    familiesInUse.add(entry.family);
    return true;
  });
  distinct.sort((a, b) => a.difficulty - b.difficulty
    || Number(b.curated) - Number(a.curated)
    || b.frequency - a.frequency);
  // Rotate constructions within each level before showing another example of the same frame.
  const rounds = new Map();
  return distinct.map(entry => {
    const family = entry.level + ":" + entry.family;
    const count = rounds.get(family) || 0;
    rounds.set(family, count + 1);
    return { ...entry, round: count };
  }).sort((a, b) => a.difficulty - b.difficulty || a.round - b.round);
}

const phrasesInUse = new Set();
const rankedModels = progressive([
  ...annotate(everydayModels, ranks[3], true, true),
  ...annotate(templates, ranks[1], false, true),
], phrasesInUse, true);

const rankedExpressions = progressive([
  ...annotate(everydayExpressions, ranks[2], true),
  ...annotate(models, ranks[0], false),
], phrasesInUse);

export const chunkCatalog = [rankedExpressions, rankedModels];
