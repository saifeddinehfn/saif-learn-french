export const structureLabels = [
  ["patternFr", "قالب الجملة"],
  ["partsAr", "ممّ تتكوّن الجملة؟"],
  ["reuseAr", "كيف أبني جملة على النمط نفسه؟"],
  ["exampleOneFr", "المثال الأول"],
  ["exampleTwoFr", "المثال الثاني"],
  ["challengeAr", "حان دورك"],
  ["solutionFr", "جواب ممكن"],
];

export const guidanceFields = [
  ["senseFr", "المعنى بالفرنسية"],
  ["senseExampleFr", "مثال على المعنى بالفرنسية"],
  ["translation", "الترجمة حسب السياق"],
  ["meaning", "ما معناها؟"],
  ["tone", "النبرة والأسلوب"],
  ["usage", "متى تستعملها؟"],
  ["how", "كيف تستعملها؟"],
  ...structureLabels,
  ["time", "الزمن"],
  ["before", "بداية الحوار"],
  ["after", "متابعة الحوار"],
  ["variant", "مثال آخر"],
  ["variantMeaning", "معنى المثال"],
  ["pronunciation", "النطق"],
];

export function chunkNotes(guidance, previous = "") {
  const sections = guidanceFields.flatMap(([field, label]) => guidance[field]?.trim()
    ? [label + "\n" + guidance[field].trim()]
    : []);
  if (previous) sections.push(sections.length ? "Notes précédentes\n" + previous : previous);
  return sections.join("\n\n");
}

const previousLabels = new Map([
  ["كيفاش تركّبات الجملة؟", "partsAr"],
  ["كيفاش نبني جملة بحالها؟", "reuseAr"],
  ["دابا نوبتك", "challengeAr"],
]);
const headings = new RegExp("^(" + guidanceFields.map(([, label]) => label).join("|") + "|" + [...previousLabels.keys()].join("|") + "|Exemple|Notes précédentes)\n", "gm");

export function readChunkNotes(notes = "") {
  const sections = [...notes.matchAll(headings)];
  const values = {};
  for (const [index, match] of sections.entries()) {
    if (match[1] === "Notes précédentes") {
      values.previous = notes.slice(match.index + match[0].length);
      break;
    }
    const content = notes.slice(match.index + match[0].length, sections[index + 1]?.index).trim();
    const field = guidanceFields.find(([, label]) => label === match[1]);
    const key = field?.[0] || previousLabels.get(match[1]);
    if (key) values[key] = content;
  }
  if (!guidanceFields.some(([key]) => values[key])) values.previous = notes;
  return values;
}

export function voiceDirection({ tone, usage, before, meaning } = {}) {
  return [
    tone && "Registre et ton : " + tone.trim().slice(0, 140),
    usage && "Situation : " + usage.trim().slice(0, 180),
    before && "Réplique précédente : " + before.trim().slice(0, 160),
    !usage && meaning && "Intention : " + meaning.trim().slice(0, 150),
  ].filter(Boolean).join(". ");
}
