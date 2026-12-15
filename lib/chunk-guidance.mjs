export const guidanceFields = [
  ["usage", "متى تستعملها؟"],
  ["how", "كيف تستعملها؟"],
  ["time", "الزمن"],
  ["pronunciation", "النطق"],
];

export function chunkNotes(guidance, previous = "") {
  const sections = guidanceFields.flatMap(([field, label]) => guidance[field]?.trim()
    ? [label + "\n" + guidance[field].trim()]
    : []);
  if (previous) sections.push(sections.length ? "Notes précédentes\n" + previous : previous);
  return sections.join("\n\n");
}

export function readChunkNotes(notes = "") {
  const sections = [...notes.matchAll(/^(متى تستعملها؟|كيف تستعملها؟|الزمن|النطق|Exemple|Notes précédentes)\n/gm)];
  const values = {};
  for (const [index, match] of sections.entries()) {
    const content = notes.slice(match.index + match[0].length, sections[index + 1]?.index).trim();
    const field = guidanceFields.find(([, label]) => label === match[1]);
    if (field) values[field[0]] = content;
    if (match[1] === "Notes précédentes") values.previous = content;
  }
  if (!guidanceFields.some(([key]) => values[key])) values.previous = notes;
  return values;
}
