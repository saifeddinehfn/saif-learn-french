import {createCard} from './learning.mjs';

const normalize = text => text.normalize('NFKC').toLocaleLowerCase('fr').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

export function dialogueCards(transcript, corrections, level) {
  const spoken = normalize(transcript);
  return (Array.isArray(corrections) ? corrections : []).slice(0, 12).flatMap(item => {
    if (!item || !['original', 'corrected', 'meaning', 'why'].every(k => typeof item[k] === 'string' && item[k].trim() && item[k].length <= 1000)) return [];
    if (!spoken.includes(normalize(item.original)) || normalize(item.original) === normalize(item.corrected)) return [];
    return [createCard({front:item.corrected, back:item.meaning, notes:'Tu as dit : ' + item.original + '\n' + item.why, level, deck:'Conversation'})];
  });
}

export function mergeDialogueCards(existing, incoming) {
  const seen = new Set(existing.map(c => normalize(c.front)));
  const additions = incoming.filter(card => {
    const key = normalize(card.front);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...existing, ...additions];
}
