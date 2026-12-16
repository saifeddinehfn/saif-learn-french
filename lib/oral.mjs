import { lessonBlocks, construction, advancedUsage } from "./usage.mjs";
import A1 from "./oral-A1.mjs";
import A2 from "./oral-A2.mjs";
import B1 from "./oral-B1.mjs";
import B2 from "./oral-B2.mjs";
import C1 from "./oral-C1.mjs";
import { everydayExpressions, everydayModels } from "./everyday-chunks.mjs";
import { complete, searchKey } from "./chunk-text.mjs";

const tenses = {
  n: "الحاضر · présent", i: "الأمر · impératif", p: "الماضي المركب · passé composé",
  f: "المستقبل · futur", m: "الماضي الناقص · imparfait", a: "الماضي الأسبق · plus-que-parfait",
  r: "الماضي القريب · passé récent", u: "المستقبل السابق · futur antérieur",
  c: "الشرطي · conditionnel", h: "الشرطي الماضي · conditionnel passé",
  s: "صيغة · subjonctif",
};

export function assemble(model, input) {
  let value = input.trim();
  let { prefix, suffix } = model;
  if (!prefix || /[.?!] $/.test(prefix)) value = value.charAt(0).toUpperCase() + value.slice(1);
  if (/^[aeéiouyâèêîôûœ]/iu.test(value)) prefix = prefix.replace(/que $/, "qu’");
  if (/^ils?\b/.test(value)) prefix = prefix.replace(/([Ss])i $/, "$1’");
  return complete(prefix, value, suffix, "+");
}

// Each block has a situation, compatible complements and one line per speaking goal.
// Rotate goals and topics so neighbouring prompts require different responses.
function build(level, source) {
  const expressions = [], models = [];
  const lessons = lessonBlocks(level);
  const groups = source.split("\n\n");
  groups.forEach((block, group) => {
    const [header, words, ...lines] = block.split("\n");
    const [topic, context, slot] = header.split("|");
    const values = words.split("|");
    lines.forEach((line, index) => {
      const [instruction, tense = "n"] = line.split("|");
      const [cue, pattern] = instruction.split(":");
      const [prefix, suffix] = pattern.split("_");
      const label = prefix + "[" + slot + "]" + suffix;
      const model = { level, topic, cue, slot, prefix, suffix, values, label,
        time: tenses[tense] };
      const examples = values.map((value, position) => {
        const front = assemble(model, value);
        const key = searchKey(front);
        const guide = lessons[group](topic, pattern, value);
        const how = construction(pattern, slot, value);
        const search = searchKey([front, guide.meaning, guide.usage, label, topic, cue, context, level, model.time].join(" "));
        const round = position * lines.length + (index + lines.length - position % lines.length) % lines.length;
        return { ...model, ...guide, how, value, front, key, search, order: round * groups.length + group };
      });
      examples.forEach((example, i) => {
        const next = examples[(i + 1) % examples.length];
        example.variant = next.front;
        example.variantMeaning = next.meaning;
      });
      expressions.push(...examples);
      models.push({ ...examples[0], search: examples.map(e => e.search).join(" ") });
    });
  });
  return [expressions, models].map(list => list.sort((a,b) => a.order - b.order));
}

const sources = { A1, A2, B1, B2, C1 };
const cache = new Map();
export function oralCatalog(level) {
  if (!cache.has(level)) {
    if (level === "C2") {
      cache.set(level, [everydayExpressions, everydayModels].map((list, kind) =>
        list.filter(row => row.level === level).map((row, i) => ({
          ...row, ...advancedUsage(kind * 2 + i), key: searchKey(row.front), search: searchKey(Object.values(row).join(" ")),
        }))));
    } else if (Object.hasOwn(sources, level)) cache.set(level, build(level, sources[level]));
    else return [[], []];
  }
  return cache.get(level);
}

export function savedExample(level, front) {
  const key = searchKey(front);
  return oralCatalog(level).flat().find(row => row.key === key);
}
