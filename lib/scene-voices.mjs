import { splitSpeech } from "./oral-training.mjs";

const label = /^(?:[-–—]\s*)?([\p{L}][\p{L}\p{M} '’.-]{0,29}?)\s*:\s*(.+)$/u;
const dash = /^[-–—]\s+/;
export function conversation(text, mode = "auto") {
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const tags = lines.map((s) => s.match(label));
  const tagged =
    tags.every(Boolean) &&
    new Set(tags.map((t) => t[1].toLowerCase())).size === 2;
  const exchange =
    lines.length > 1 &&
    (mode === "dialogue" ||
      (mode === "auto" && (tagged || lines.every((s) => dash.test(s)))));
  if (!exchange) return [{ role: 0, text: text.trim() }];
  return lines.map((s, i) => ({
    role: tagged
      ? Number(tags[i][1].toLowerCase() !== tags[0][1].toLowerCase())
      : i % 2,
    text: tagged ? tags[i][2] : s.replace(dash, ""),
  }));
}
export function voiceClips(turns, level) {
  return turns.flatMap(({ role, text }, i) =>
    splitSpeech(text, level).map((part) => ({ role, text: part, line: i })),
  );
}
export function clipTurns(clips, start, length) {
  const out = [];
  let prev = -1;
  for (const part of clips.slice(start, start + length)) {
    if (part.line === prev) out.at(-1).text += " " + part.text;
    else out.push({ role: part.role, text: part.text });
    prev = part.line;
  }
  return out;
}
