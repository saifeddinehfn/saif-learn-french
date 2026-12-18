// One line per conversation turn. Keep prompts independent of the transcript.
export const scenes = {
  A1: [
    [
      "À la boulangerie",
      "Bonjour, vous désirez ?|Je voudrais deux croissants, s’il vous plaît.|Avec ça ?|Une baguette aussi, merci.",
      "Que fait le client ?",
      "Il commande à manger",
      "Il demande son chemin",
      "Il réserve une table",
      "Combien de croissants ?",
      "Deux",
      "Trois",
      "Un",
      "Commande autre chose et demande le prix.",
    ],
    [
      "Premier contact",
      "Salut, moi c’est Lina. Et toi ?|Je m’appelle Sami, je viens de Fès.|Tu habites ici ?|Oui, près de la gare.",
      "Que font-ils ?",
      "Ils se présentent",
      "Ils cherchent un train",
      "Ils parlent du travail",
      "Où habite Sami ?",
      "Près de la gare",
      "Près du parc",
      "En face du marché",
      "Présente-toi et pose une question à Lina.",
    ],
    [
      "En ville",
      "Excusez-moi, la poste est loin ?|Non, allez tout droit.|Je tourne à gauche ?|Oui, juste après la banque.",
      "Que cherche la personne ?",
      "La poste",
      "Une banque",
      "Une pharmacie",
      "Quand faut-il tourner ?",
      "Après la banque",
      "Avant la banque",
      "À la gare",
      "Explique comment aller de chez toi à un magasin.",
    ],
  ],
  A2: [
    [
      "Un changement de programme",
      "On se retrouve à six heures devant le cinéma ?|Je finis tard, je peux venir à sept heures.|Ça marche, je t’attends devant l’entrée.|Super, à tout à l’heure !",
      "Que décident-ils ?",
      "De se voir plus tard",
      "D’annuler leur sortie",
      "De changer de cinéma",
      "À quelle heure vont-ils se retrouver ?",
      "À sept heures",
      "À six heures",
      "À huit heures",
      "Propose une autre heure et explique pourquoi.",
    ],
    [
      "Au café",
      "Vous avez choisi ?|Oui, je vais prendre le plat du jour.|Il reste seulement du poisson.|Alors, une salade et de l’eau, s’il vous plaît.",
      "Que fait la personne ?",
      "Elle change sa commande",
      "Elle paie",
      "Elle cherche une table",
      "Que prend-elle finalement ?",
      "Une salade",
      "Du poisson",
      "Une soupe",
      "Demande ce qui reste et choisis un plat.",
    ],
    [
      "Un appel",
      "Salut, tu peux passer demain ?|Le matin, je dois accompagner ma sœur.|Et après le déjeuner ?|Oui, je passe vers deux heures.",
      "Pourquoi cet appel ?",
      "Organiser une visite",
      "Réserver un repas",
      "Commander un taxi",
      "Qui faut-il accompagner ?",
      "La sœur",
      "Le frère",
      "La mère",
      "Propose de passer un autre jour et donne une raison.",
    ],
  ],
  B1: [
    [
      "Un imprévu",
      "Tu es déjà parti ?|J’allais sortir quand le livreur a sonné.|Tu veux que je t’attende ?|Non, commence sans moi, je vous rejoins dans vingt minutes.",
      "Pourquoi appelle-t-il ?",
      "Pour signaler un retard",
      "Pour annuler une commande",
      "Pour proposer une promenade",
      "Que doit faire l’autre personne ?",
      "Commencer sans lui",
      "Attendre devant la porte",
      "Rappeler le livreur",
      "Raconte ton dernier retard puis propose une solution.",
    ],
    [
      "Une réservation",
      "J’avais réservé une chambre pour deux nuits.|Je ne trouve qu’une nuit à votre nom.|Pourtant, j’ai reçu la confirmation lundi.|Montrez-la-moi et je vais vérifier.",
      "Quel est le problème ?",
      "La durée du séjour",
      "Le paiement",
      "Le bruit",
      "Que demande la réception ?",
      "La confirmation",
      "Les clés",
      "Un règlement",
      "Explique une erreur dans une réservation et demande une correction.",
    ],
    [
      "Un conseil",
      "Je voudrais progresser, mais je manque de temps.|Pourquoi tu n’écoutes pas un podcast dans le bus ?|Je l’ai déjà essayé, il y a trop de bruit.|Alors, essaie en marchant le matin.",
      "De quoi parlent-ils ?",
      "D’une habitude à prendre",
      "Du prix du bus",
      "Des horaires de bureau",
      "Quel obstacle rencontre la personne ?",
      "Le bruit",
      "Le coût",
      "La météo",
      "Conseille un ami et réponds à son objection.",
    ],
  ],
  B2: [
    [
      "Priorités",
      "On maintient la livraison vendredi ?|À condition de reporter les dernières modifications.|Le client tient à la nouvelle version.|Dans ce cas, négocions un délai de deux jours.",
      "Quel compromis cherche-t-on ?",
      "Concilier le délai et les changements",
      "Réduire le prix",
      "Changer de client",
      "Quelle prolongation est proposée ?",
      "Deux jours",
      "Une semaine",
      "Un mois",
      "Défends le délai initial puis propose une concession.",
    ],
    [
      "Un avis partagé",
      "Tu es pour la fermeture de la rue aux voitures ?|Sur le principe, oui, mais comment feront les commerçants ?|On pourrait autoriser les livraisons le matin.|Dans ce cas, ça me paraît raisonnable.",
      "Quelle réserve est exprimée ?",
      "L’accès des commerçants",
      "Le bruit du soir",
      "La largeur du trottoir",
      "Quelle exception est proposée ?",
      "Les livraisons le matin",
      "Les taxis le soir",
      "Le stationnement gratuit",
      "Donne ton avis, reconnais une limite et propose un compromis.",
    ],
    [
      "Retour sur un projet",
      "Qu’est-ce que tu changerais si c’était à refaire ?|J’impliquerais les clients plus tôt.|Tu penses que ça aurait évité les retards ?|Pas tous, mais on aurait détecté le problème dès le départ.",
      "Que font les interlocuteurs ?",
      "Ils évaluent un projet passé",
      "Ils fixent un tarif",
      "Ils recrutent",
      "Quelle piste est proposée ?",
      "Consulter les clients plus tôt",
      "Réduire les tests",
      "Changer de fournisseur",
      "Dis ce que tu aurais fait différemment dans un projet.",
    ],
  ],
  C1: [
    [
      "Lire les chiffres",
      "Les ventes ont doublé, c’est encourageant.|Certes, encore faudrait-il savoir si les marges ont suivi.|Les coûts de transport ont effectivement grimpé.|Attendons le bilan avant de parler de réussite.",
      "Pourquoi nuancer le constat ?",
      "Les ventes seules ne prouvent pas la rentabilité",
      "Les ventes ont chuté",
      "Le bilan est déjà définitif",
      "Quelle dépense a augmenté ?",
      "Le transport",
      "Les salaires",
      "Le loyer",
      "Nuance une bonne nouvelle et précise la donnée qui manque.",
    ],
    [
      "Une reformulation",
      "Si je vous suis, vous rejetez la proposition.|Je ne remets pas en cause le principe.|C’est donc la mise en œuvre qui vous inquiète ?|Exactement, surtout le manque de formation.",
      "Que corrige la personne ?",
      "Une interprétation trop catégorique",
      "Une faute de calcul",
      "Une date erronée",
      "Quel point précis l’inquiète ?",
      "La formation",
      "Les locaux",
      "La rémunération",
      "Reformule une objection sans déformer la position de l’autre.",
    ],
    [
      "Une décision provisoire",
      "Pourquoi ne pas étendre le dispositif dès maintenant ?|Pour prometteurs qu’ils soient, les résultats restent partiels.|Vous préconisez donc de suspendre le projet ?|Je propose plutôt de prolonger l’essai avant de le généraliser.",
      "Quelle approche est défendue ?",
      "Une adoption progressive",
      "Un abandon immédiat",
      "Une extension immédiate",
      "Pourquoi attendre ?",
      "Les résultats sont partiels",
      "Le projet est interdit",
      "Le budget est épuisé",
      "Résume les deux positions et formule ta recommandation.",
    ],
  ],
  C2: [
    [
      "Lire entre les lignes",
      "Ton intervention a fait l’unanimité, paraît-il.|Disons que personne n’a osé me contredire.|Tu y vois une forme de désaccord ?|Je me garderais bien de confondre silence et adhésion.",
      "Que sous-entend la réponse ?",
      "L’accord reste incertain",
      "Tout le monde a applaudi",
      "Le vote a été annulé",
      "Sur quoi repose le doute ?",
      "L’absence de contradiction",
      "Un vote négatif",
      "Une absence de public",
      "Réponds avec diplomatie, puis reformule sans sous-entendu.",
    ],
    [
      "Tempérer une critique",
      "Le rapport serait donc à refaire de fond en comble ?|De là à tout jeter, il y a un pas.|Que garderiez-vous, au juste ?|Le diagnostic tient la route, les conclusions beaucoup moins.",
      "Que refuse la personne ?",
      "Un rejet global",
      "Toute modification",
      "Une discussion publique",
      "Que juge-t-elle solide ?",
      "Le diagnostic",
      "Les conclusions",
      "La présentation",
      "Présente la même critique à un ami puis à un jury.",
    ],
    [
      "Un accord de façade",
      "Vous semblez acquis à cette réforme.|J’en partage l’ambition, pour autant qu’on s’en donne les moyens.|Autrement dit, vous doutez du financement ?|C’est un euphémisme, au vu des coupes annoncées.",
      "Quelle position est défendue ?",
      "Un soutien assorti de réserves",
      "Une approbation sans réserve",
      "Un refus de l’objectif",
      "Que suggère la dernière réponse ?",
      "Un doute très fort",
      "Une satisfaction discrète",
      "Une indifférence totale",
      "Défends l’ambition tout en contestant les moyens, puis inverse les rôles.",
    ],
  ],
};
export function lesson(row) {
  const [title, text, q, a, b, c, r, d, e, f, task] = row;
  return {
    title,
    text: text.replaceAll("|", "\n"),
    checks: [
      [q, a, b, c],
      [r, d, e, f],
    ],
    task,
  };
}

export function splitSpeech(text, level) {
  const limit = { A1: 6, A2: 8, B1: 10, B2: 12, C1: 15, C2: 18 }[level] || 10;
  const result = [];
  for (const sentence of text.trim().split(/\n+|(?<=[.!?…])\s+/u)) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    while (words.length > limit) {
      let n = words.slice(0, limit).findLastIndex((w) => /[,;:]$/.test(w)) + 1;
      if (n < 3)
        n = words.length <= limit + 2 ? Math.ceil(words.length / 2) : limit;
      result.push(words.splice(0, n).join(" "));
    }
    if (words.length) result.push(words.join(" "));
  }
  return result;
}
export function compareWords(a, b) {
  const clean = (s) =>
    s
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  return !!clean(b) && clean(a) === clean(b);
}
