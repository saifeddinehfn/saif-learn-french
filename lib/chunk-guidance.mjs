export const structureLabels = [
  ["patternFr", "قالب الجملة"],
  ["partsDarija", "كيفاش تركّبات الجملة؟"],
  ["reuseDarija", "كيفاش نبني جملة بحالها؟"],
  ["exampleOneFr", "المثال الأول"],
  ["exampleTwoFr", "المثال الثاني"],
  ["challengeDarija", "دابا نوبتك"],
  ["solutionFr", "جواب ممكن"],
];

export const guidanceFields = [
  ["translation", "الترجمة حسب السياق"],
  ["meaning", "ما معناها؟"],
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

const headings = new RegExp("^(" + guidanceFields.map(([, label]) => label).join("|") + "|Exemple|Notes précédentes)\n", "gm");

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
    if (field) values[field[0]] = content;
  }
  if (!guidanceFields.some(([key]) => values[key])) values.previous = notes;
  return values;
}
