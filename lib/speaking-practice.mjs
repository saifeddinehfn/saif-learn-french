import {sessionOrder} from "./chunk-plan.mjs";
import {readChunkNotes} from "./chunk-guidance.mjs";

export function reflexDeck(cards,ids=[],random=Math.random){
  const recent=new Set(ids);
  const eligible=cards.flatMap(c=>{
    if(c.suspended||!c.reviews||!c.front?.trim()||c.front.length>140)return [];
    const cue=[readChunkNotes(c.notes||"").translation,c.back].find(s=>s&&/\p{Script=Arabic}/u.test(s)&&!s.includes(c.front));
    return cue?[{id:c.id,answer:c.front,cue,priority:recent.has(c.id)?0:c.retryChunk?1:2}]:[];
  });
  const order=sessionOrder(eligible,random);
  const sorted=eligible.sort((a,b)=>a.priority-b.priority||order.get(a.id)-order.get(b.id));
  const unique=new Map();
  for(const item of sorted){
    const key=item.answer.toLowerCase().trim();
    if(!unique.has(key))unique.set(key,item);
    if(unique.size===10)break;
  }
  return [...unique.values()];
}

export const debates=[
  ["Faut-il limiter les voitures en centre-ville ?", "Les personnes qui habitent loin du centre n’ont pas toujours d’autre moyen de transport."],
  ["Devrait-on instaurer la semaine de quatre jours ?", "Les mêmes tâches en moins de temps risquent d’augmenter le stress."],
  ["L’école devrait-elle interdire les outils d’intelligence artificielle ?", "Les élèves auront besoin de savoir les utiliser dans leur vie professionnelle."],
  ["Le télétravail devrait-il devenir la règle ?", "Les nouveaux collègues apprennent souvent grâce aux échanges informels."],
  ["Faut-il rendre les transports publics gratuits ?", "Améliorer la fréquence des bus serait peut-être plus utile que supprimer les billets."],
  ["Les musées devraient-ils restituer les œuvres acquises pendant la colonisation ?", "Certains estiment qu’une collection internationale favorise les comparaisons entre cultures."],
  ["Faut-il encadrer les loyers dans les grandes villes ?", "Les propriétaires pourraient décider de retirer des logements du marché."],
  ["Peut-on se fier aux avis en ligne pour choisir un produit ?", "Les personnes les plus satisfaites ou les plus déçues s’expriment davantage."],
  ["Les réseaux sociaux devraient-ils imposer la vérification de l’identité ?", "L’anonymat protège aussi les personnes qui dénoncent des abus."],
  ["Faut-il renoncer aux vols courts quand il existe un train ?", "Le train coûte parfois beaucoup plus cher que l’avion."],
  ["Devrait-on supprimer les notes à l’école ?", "Les élèves et les familles ont besoin de repères pour mesurer les progrès."],
  ["Les villes devraient-elles limiter le tourisme ?", "De nombreux commerces dépendent des visiteurs pour survivre."]
];

export function loadCorrections(raw){
  try{
    const items=JSON.parse(raw);
    return Array.isArray(items)?items.filter(c=>c&&["before","after","why"].every(k=>typeof c[k]==="string")&&c.after.trim()).slice(0,30):[];
  }catch{return [];}
}
