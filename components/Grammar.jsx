"use client";
const rules = {
  A1: [
    "La phrase simple · sujet, verbe, complément",
    "Les pronoms sujets et le choix entre tu et vous",
    "Être et avoir au présent",
    "Le présent des verbes en -er",
    "Aller, faire, venir et prendre",
    "Pouvoir, vouloir et devoir + infinitif",
    "Les articles définis et indéfinis",
    "Les partitifs et les quantités",
    "Le genre et le pluriel des noms",
    "L’accord et la place des adjectifs",
    "Les possessifs et les démonstratifs",
    "C’est, il est et il y a",
    "À, de et les articles contractés",
    "Les prépositions de lieu et de destination",
    "La négation avec ne… pas",
    "L’interrogation par intonation et avec est-ce que",
    "Qui, quoi, où, quand, comment, pourquoi et combien",
    "Le futur proche",
  ],
  A2: [
    "On pour nous",
    "Les pronoms toniques",
    "Les verbes pronominaux",
    "Les verbes en -ir et -re au présent",
    "Savoir et connaître",
    "L’impératif affirmatif et négatif",
    "Le passé récent et le présent progressif",
    "Le passé composé avec avoir et être",
    "Les participes passés irréguliers",
    "L’imparfait de description et d’habitude",
    "Les pronoms COD et COI",
    "Les pronoms y et en",
    "Ne… plus, ne… jamais et ne… rien",
    "Les adverbes de fréquence",
    "Depuis, pendant, dans et il y a",
    "Le comparatif et le superlatif",
    "La cause et la conséquence · parce que, donc, alors",
    "Le conditionnel de politesse",
  ],
  B1: [
    "L’alternance imparfait et passé composé",
    "Le plus-que-parfait",
    "Le futur simple et les propositions de temps",
    "Le conditionnel présent",
    "Les hypothèses avec si + présent ou imparfait",
    "Les relatives avec qui, que, où et dont",
    "Les doubles pronoms compléments",
    "La place des pronoms à l’impératif et à l’infinitif",
    "Les verbes suivis de à ou de",
    "Les questions indirectes",
    "Le discours rapporté au présent",
    "Le subjonctif de nécessité et de volonté",
    "Le gérondif",
    "Le but avec pour et pour que",
    "La restriction avec ne… que",
    "Les connecteurs du récit et de l’opinion",
  ],
  B2: [
    "Le futur antérieur",
    "Le conditionnel passé et le regret",
    "Si + plus-que-parfait et l’irréel du passé",
    "Le subjonctif du doute et des émotions",
    "Le subjonctif passé",
    "L’opposition et la concession · alors que, même si, bien que",
    "La condition · à condition que, à moins que",
    "La concordance des temps au discours indirect",
    "Ce qui, ce que et ce dont",
    "Les relatifs composés",
    "La mise en relief avec c’est… qui et c’est… que",
    "La dislocation à gauche et à droite",
    "La voix passive et le causatif faire + infinitif",
    "Les articulateurs de l’argumentation",
  ],
  C1: [
    "Les hypothèses mixtes",
    "Le conditionnel de réserve et d’information non confirmée",
    "Les nuances de certitude et la modalisation",
    "L’indicatif et le subjonctif dans les relatives",
    "L’antériorité avec l’infinitif passé",
    "Le pronom neutre le et la reprise d’une proposition",
    "Les constructions impersonnelles",
    "La concession avec avoir beau et encore que",
    "La distinction entre but et conséquence avec de sorte que",
    "Les marqueurs de reformulation et de rectification",
    "Les incises et les reprises dans le débat",
    "L’ellipse dans la conversation",
  ],
  C2: [
    "La portée de la négation et de la restriction",
    "Le ne explétif",
    "Les concessions complexes · quoique, quoi que, quel que",
    "L’inversion après encore faut-il et toujours est-il",
    "Les nuances de cause · non que, sous prétexte que",
    "Les subordonnées hypothétiques sans si",
    "La polyphonie et les marques de distanciation",
    "Les valeurs modales des temps du passé",
    "La focalisation et les constructions pseudo-clivées",
    "Les sous-entendus et l’ironie par l’intonation",
    "Les variations syntaxiques selon le registre oral",
  ],
};
export default function Grammar() {
  return (
    <section
      className="panel routine-stack grammar"
      aria-label="Grammaire pour parler"
    >
      {Object.entries(rules).map(([level, titles]) => (
        <details key={level} className="chunk-entry" open={level === "A1"}>
          <summary>
            {level} · {titles.length} règles
          </summary>
          <ol>
            {titles.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}
