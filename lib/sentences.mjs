import {createCard} from "./learning.mjs";
import {chunkNotes} from "./chunk-guidance.mjs";

export function sentences(text){
  const result=[];
  let buffer="";
  for(const part of text.trim().split(/(?<=[.!?…])\s+(?=[«“"\p{Lu}\d])/u)){
    buffer+=(buffer?" ":"")+part;
    if(/(?:^|\s)(?:M|Mme|Mlle|Dr|Pr|St|[A-Z])\.$/u.test(buffer)) continue;
    result.push(buffer);
    buffer="";
  }
  if(buffer)result.push(buffer);
  return result;
}

const canonical=s=>s.normalize("NFC").replace(/’/g,"'").replace(/\s+/g," ").trim().toLowerCase();
export function splitPlan(cards){
  const groups=cards.map(card=>({card,parts:sentences(card.front)}));
  const sources=groups.filter(g=>g.parts.length>1);
  const seen=new Set(groups.filter(g=>g.parts.length===1).map(g=>canonical(g.card.front)));
  const all=groups.flatMap(g=>g.parts.map(canonical));
  const rows=[];
  for(const {card,parts} of sources){
    let first=true;
    for(const front of parts){
      const key=canonical(front);
      // Keep the complete sentence if two overlapping book highlights also
      // contain a clipped beginning or end of the same sentence.
      const clipped=key.length>=22 && (/^[:;,\p{Ll}]/u.test(front)||!/[.!?…]$/.test(front))
        && all.some(other=>other.length>key.length && (other.startsWith(key+" ")||other.endsWith(" "+key)||other.includes(" "+key+" ")));
      if((clipped||seen.has(key)) && !(first && card.reviews))continue;
      rows.push({card,front,first});
      seen.add(key);
      first=false;
    }
  }
  return {sources,rows};
}

export function separateCards(cards,plan,meanings,now=Date.now()){
  if(meanings.length!==plan.rows.length||meanings.some(t=>!t.trim()))throw Error("Ajoute un sens par ligne.");
  const groups=new Map(plan.sources.map(({card})=>[card,[]]));
  plan.rows.forEach(({card,first,front},index)=>{
    const translation=meanings[index].trim();
    const {chunkLesson,spokenForms,...old}=card;
    const source=first?old:{level:card.level,deck:card.deck,sourceUrl:card.sourceUrl,suspended:card.suspended};
    const next=createCard({...source,front,back:translation,notes:chunkNotes({translation})},now);
    groups.get(card).push(first?{...old,...next}:next);
  });
  return cards.flatMap(c=>groups.get(c)??[c]);
}
