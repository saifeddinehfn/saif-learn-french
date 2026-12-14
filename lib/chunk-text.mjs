export function searchKey(value) {
  return value.normalize("NFD").toLowerCase().replace(/[\p{M}ـ]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function complete(prefix, value, suffix, kind) {
  const word = value.trim();
  // Elide de before an initial vowel (h depends on the word).
  if (/^([aâäeéèêëiîïoôuùûüœ])/iu.test(word)) prefix = prefix.replace(/ de $/, " d’");
  if (kind === "+" && /^les? /i.test(word) && / (à|de) $/.test(prefix)) {
    const plural = /^les /i.test(word);
    const article = prefix.endsWith("à ") ? (plural ? "aux " : "au ") : (plural ? "des " : "du ");
    return prefix.replace(/(à|de) $/, article) + word.replace(/^les? /i, "") + suffix;
  }
  return prefix + word + suffix;
}
