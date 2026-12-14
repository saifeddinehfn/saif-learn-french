"""Generate study order and tense hints from the French examples.

Inputs are two or more Universal Dependencies CoNLL-U corpora and a subtitle
word-frequency list with one "word count" pair per line. Corpus text is used
for counting and is not copied into the app. Requires ufal.udpipe and a French-GSD model.
"""

import argparse
from collections import Counter
from dataclasses import dataclass
import json
import math
from pathlib import Path
import re
import subprocess
import unicodedata

from ufal.udpipe import Model, Pipeline


ROOT = Path(__file__).resolve().parent.parent
WORD = re.compile(r"[^\W\d_]+", re.UNICODE)

# Reference: EAQUALS / France Éducation international inventory of CEFR forms.
MIN_LEVEL = {
    "imp": 0, "pc": 1, "recent": 1, "near": 0, "progress": 1,
    "imparfait": 1, "future": 1, "conditional": 2, "subjunctive": 2,
    "pluperfect": 2, "futurePast": 2, "futurePerfect": 3,
    "pastConditional": 3, "pastHistoric": 4, "pastInfinitive": 2,
    "recentPast": 2, "pastSubjunctive": 3,
}


# Reviewed examples for forms that a tagger can mistake for homographs.
REVIEWED = {
    phrase: scope.split(",")
    for scope, phrases in {
        "present": """Tu en penses quoi ?
Tu plaisantes ?
Et toi, comment tu vas ?
Tu t’appelles comment ?
Je ne vois pas les choses comme ça.
Je vois mieux maintenant.
Tu en as pour longtemps ?
Tu exagères un peu.
Tu finis à quelle heure ?
Tu me manques.
Depuis quand tu travailles ici ?
Jusqu’à quand tu restes à Paris ?
De temps en temps, je sors le soir.
Ces derniers temps, je dors mal.
Je ne vois pas l’intérêt de mentir.
Je vois ça comme une chance.
Je n’exclus pas de revenir.
Pour quelle raison tu refuses ?
Comment tu fais pour rester calme ?
À quoi tu penses ?
De quoi tu parles ?
Avec qui tu voyages ?
Tu parles de quel film ?
Tu vas où après le cours ?
À quel moment tu préfères partir ?
Lequel tu préfères ?
Quel genre de musique tu écoutes ?
Tu me laisses passer ?
Tu me montres comment faire ?
Tu me donnes un coup de main pour porter ça ?
Tu m’autorises à entrer ?
Je n’y vois pas d’inconvénient si tu restes.
Pourquoi pas, si tu insistes.
Je ne vois pas le rapport avec la question.
Tu oublies de compter le trajet.
Je ne vois pas comment expliquer ça.
Tu vois la différence entre les deux ?
Rien que de voir ça, je souris.
À une condition : tu conduis.
Je me réjouis de vous rencontrer.
Tu me passes le sel ?
Je règle par carte.
Tu me déposes à la gare ?
Je bloque sur la dernière question.
Au juste, tu cherches quoi ?
À part ça, tu vas bien ?""",
        "imp": """Attends-moi deux minutes.
Passe une bonne soirée !
Bonne nuit, dors bien !
Rentre bien !
Fais attention sur la route.
Laisse-moi finir.
Envoie-moi ta position.
Tiens-moi au courant.
Avant de sortir, ferme à clé.
Fais-moi penser à rappeler Lina.
Essaie de venir tôt.
Évite de faire du bruit.
Laisse-moi réfléchir.
Donne-moi le temps de finir.
Rappelle-moi de payer le loyer.
Fais attention à la marche.
Au lieu de râler, aide-moi.
En cas de retard, préviens-moi.
Compte sur moi pour t’aider.""",
        "pc": """Tu l’as bien mérité.
Tu en as déjà entendu parler, de ce festival ?""",
        "present,imp": """Aussitôt que tu arrives, appelle-moi.
Je t’en prie, assieds-toi.""",
        "futurePerfect,imp": "Quand tu auras fini, préviens-moi.",
        "imp,future": "Dis-moi quand tu seras libre.",
        "future": "À défaut de voiture, on ira à pied.",
        "imparfait": "À tel point que je ne dormais plus.",
    }.items()
    for phrase in phrases.splitlines()
}


def words(text):
    return WORD.findall(unicodedata.normalize("NFC", text).lower())


def observed_grams(corpora):
    counts = Counter()
    for corpus in corpora:
        for path in sorted(corpus.glob("*.conllu")):
            for line in path.read_text(encoding="utf-8").splitlines():
                if line.startswith("# text = "):
                    tokens = words(line.removeprefix("# text = "))
                    for n in range(2, 6):
                        counts.update(zip(*(tokens[i:] for i in range(n))))
    if not counts:
        raise ValueError("No annotated sentences were found in the supplied corpora.")
    return counts


@dataclass
class Token:
    text: str
    lemma: str
    pos: str
    features: dict
    head: int
    relation: str


def parse(pipeline, phrase):
    blocks = pipeline.process(phrase.replace("’", "'")).strip().split("\n\n")
    for block in blocks:
        sentence = []
        for line in block.splitlines():
            if not line or line.startswith("#"):
                continue
            index, text, lemma, pos, _, features, head, relation, *_ = line.split("\t")
            if not index.isdigit():
                continue
            form = dict(f.split("=", 1) for f in features.split("|")) if features != "_" else {}
            sentence.append(Token(text.lower(), lemma, pos, form, int(head) - 1, relation))
        if sentence:
            yield sentence


def frame_times(frame):
    """Frames from the original expression generator have fixed tense and selected slots."""
    infinitive = frame.startswith("Pourquoi ne pas")
    imperative = frame.startswith(("Attends", "N’oublie"))
    near = re.search(r"\b(?:je vais|on va |tu vas )", frame, re.I)
    recent = "vient de " in frame
    past = re.search(
        r"\b(?:ai|as|a) (?:oublié|décidé|prévu|laissé|eu|réglé|parlé|aimé|pensé|pris|vu|mis|choisi|beaucoup aimé)\b", frame
    )
    conditional = re.search(r"\b(voudrais|voudrait|aimerais|pourrais|pourrait|faudrait|devrais|devrait|ferais|ferait)\b", frame)
    future = re.search(r"\b(serai|seras)\b", frame)
    imperfect = re.search(r"\b(voulais|pensait|connaissais)\b", frame)
    if frame.startswith(("Je crois que", "Tu sais où")):
        return ["present", "pc"]
    if frame.startswith("Je me demande si"):
        return ["present", "conditional"]
    return (["imp", "near"] if imperative and near else ["imp"] if imperative
            else ["fixed"] if infinitive else ["near"] if near else ["recent"] if recent
            else ["pc"] if past else ["conditional"] if conditional else ["future"] if future
            else ["imparfait"] if imperfect else ["present"])


def tense_codes(sentences):
    tags = []
    for tokens in sentences:
        for i, token in enumerate(tokens):
            form = token.features.get("VerbForm")
            mood = token.features.get("Mood")
            tense = token.features.get("Tense")
            following = tokens[i + 1:i + 6]
            next_inf = next((j for j, t in enumerate(following) if t.features.get("VerbForm") == "Inf"), None)
            if token.text in {"vais", "vas", "va", "allons", "allez", "vont", "allais", "allait"} and next_inf is not None:
                if all(t.pos in {"PRON", "ADV", "PART"} or t.text.endswith("'") for t in following[:next_inf]):
                    tags.append("futurePast" if token.text in {"allais", "allait"} else "near")
                    continue
            if token.pos not in {"AUX", "VERB"} or token.text.endswith("'"):
                continue
            if form == "Inf":
                if token.lemma in {"avoir", "être"} and any(
                    t.features.get("VerbForm") == "Part" for t in following[:2]
                ):
                    tags.append("pastInfinitive")
                continue
            if form in {"Part", "Ger"} or not (form or mood or tense):
                continue
            if token.lemma == "venir" and next_inf is not None and any(t.text in {"de", "d'"} for t in following[:3]):
                tags.append("recentPast" if tense == "Imp" else "recent")
                continue
            if token.lemma == "être" and " ".join(t.text for t in following[:3]) in {"en train de", "en train d'"}:
                tags.append("imparfait" if tense == "Imp" else "progress")
                continue
            heads_participle = token.head >= 0 and tokens[token.head].features.get("VerbForm") == "Part"
            pronominal = i > 0 and tokens[i - 1].text in {"me", "m'", "te", "t'", "se", "s'", "nous", "vous"}
            compound = (token.lemma in {"avoir", "être"} and heads_participle
                        and (token.relation == "aux:tense" or (token.relation == "aux:pass" and pronominal)))
            if mood == "Imp":
                code = "imp"
            elif mood == "Sub":
                code = "pastSubjunctive" if compound else "subjunctive"
            elif mood == "Cnd":
                code = "pastConditional" if compound else "conditional"
            elif tense == "Fut":
                code = "futurePerfect" if compound else "future"
            elif tense == "Imp":
                code = "pluperfect" if compound else "imparfait"
            elif tense == "Past" and not compound:
                code = "pastHistoric"
            else:
                code = "pc" if compound else "present"
            tags.append(code)
    return list(dict.fromkeys(tags)) or ["fixed"]


def annotate(rows, pipeline, ranks, grams):
    output = []
    for entry in rows:
        if entry.get("frame"):
            tags = frame_times(entry["frame"])
        else:
            tags = REVIEWED.get(entry["front"]) or tense_codes(parse(pipeline, entry["front"]))
        if entry.get("kind") == "^" and not any(t in tags for t in ("subjunctive", "pastSubjunctive")):
            tags = [tag for tag in tags if tag != "fixed"] + ["subjunctive"]
        tokens = words(entry["front"])
        ranks_in_phrase = sorted(ranks.get(w, 30000) for w in tokens if len(w) > 2)
        lexical_rank = ranks_in_phrase[int((len(ranks_in_phrase) - 1) * .75)] if ranks_in_phrase else 1
        observed = max(
            (math.log1p(grams[gram]) * (n - 1)
             for n in range(2, 6) for gram in zip(*(tokens[i:] for i in range(n)))),
            default=0,
        )
        level = max(MIN_LEVEL.get(tag, 0) for tag in tags)
        if len(tokens) > 8 or lexical_rank > 1500:
            level = max(level, 1)
        if len(tokens) > 13 or lexical_rank > 4500:
            level = max(level, 2)
        if len(tokens) > 17 or lexical_rank > 16000:
            level = max(level, 3)
        if len(tokens) > 13 and level >= 3 and lexical_rank > 18000:
            level = max(level, 4)
        if len(tokens) > 16 and level >= 4 and lexical_rank > 23000 and len(tags) >= 3:
            level = 5
        score = round(100 * (observed + 3 / (1 + math.log1p(lexical_rank))) - 65 * len(tokens))
        output.append([level, score, ",".join(tags)])
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("frequencies", type=Path)
    parser.add_argument("corpora", nargs="+", type=Path)
    args = parser.parse_args()
    ranks = {}
    for i, line in enumerate(args.frequencies.read_text(encoding="utf-8").splitlines(), 1):
        word, count = line.rsplit(maxsplit=1)
        if count.isdigit():
            ranks.setdefault(word, i)
    source = subprocess.check_output(
        ["node", "--input-type=module", "-e", """
         import { models } from './lib/chunk-models.mjs';
         import { templates } from './lib/spoken-templates.mjs';
         import { everydayExpressions, everydayModels } from './lib/everyday-chunks.mjs';
         const groups = [models, templates, everydayExpressions, everydayModels];
         console.log(JSON.stringify(groups.map(rows => rows.map(({front, frame, kind}) => ({front, frame, kind})))));
         """],
        cwd=ROOT,
    )
    groups = json.loads(source)
    model = Model.load(str(args.model))
    if model is None:
        raise ValueError("Cannot load the French UDPipe model.")
    pipeline = Pipeline(model, "tokenize", Pipeline.DEFAULT, Pipeline.DEFAULT, "conllu")
    grams = observed_grams(args.corpora)
    result = [annotate(rows, pipeline, ranks, grams) for rows in groups]
    groups = []
    for rows in result:
        lines = [json.dumps(rows[i:i + 20], separators=(",", ":"))[1:-1] for i in range(0, len(rows), 20)]
        groups.append("[\n" + ",\n".join(lines) + "\n]")
    (ROOT / "lib/chunk-ranks.json").write_text("[\n" + ",\n".join(groups) + "\n]\n", encoding="utf-8")


if __name__ == "__main__":
    main()
