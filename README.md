# Saif Learn French

Quatre ateliers composent la routine de 40 minutes. Écoute compréhensible, Shadowing, Mes chunks et Règles de français ont chacun un minuteur réglable de 1 à 240 minutes.

## Règles de français

Le nouveau parcours oral contient 120 leçons originales de A1 à C2. Chaque leçon comporte une explication en français, une aide en arabe standard moderne, un exemple résolu et trois défis (choix, reconstruction, dictée). Le premier défi réussi valide la leçon. Les étoiles indiquent les défis réussis pendant la visite. Les liens thématiques renvoient au [répertoire des exercices de FrançaisFacile](https://www.francaisfacile.com/exercices/). Les identifiants oral2 séparent ce parcours des anciennes réussites conservées dans le journal.

Les leçons fonctionnent sans clé. Le tutorat facultatif envoie à Gemini la question, le contenu de la leçon, la tentative et les six derniers échanges au maximum. La conversation se termine au changement de leçon.

## Écriture

Ce cahier indépendant du minuteur garde les pages et les corrections dans le stockage local du navigateur. Chaque page possède deux brouillons distincts pour le clavier et le stylet. La correction manuelle ou automatique utilise la clé personnelle Gemini. Seul le brouillon actif est envoyé, sous forme de texte ou d’image PNG. La correction automatique est désactivée à l’ouverture et attend 1,6 seconde de pause au clavier ou 2,8 secondes au stylet. Vérifier la transcription avant de retenir la correction.

## Calendrier des règles

La première ouverture de l’atelier dans la journée fixe la règle du jour. Le calendrier suit l’heure de Casablanca. Les jours sans ouverture ne font pas avancer le parcours. Après la dernière leçon, les révisions reprennent au début. Toutes les leçons restent accessibles. Le journal partagé conserve la règle du jour et les identifiants des exercices réussis avec les autres données de la journée. Les livres et l’historique de l’ancien atelier oral sont conservés.

## Développement

Avec Node 22.14 ou supérieur, exécuter `npm ci`, `npm test`, `npm run test:ui` et `npm run build`. Le Worker Cloudflare saif-flash-cards publie les fichiers de `out/` et gère le journal partagé. La clé personnelle Gemini reste dans le navigateur pour les ateliers qui utilisent la génération.

## Chunks et modèles

Dans Mes chunks, le niveau de travail sélectionne exactement un niveau pour le catalogue, les révisions et les cartes enregistrées. Les 4 000 exemples (800 par niveau de A1 à C1) se travaillent aussi sous forme de 424 modèles. Les deux vues partagent les mêmes exemples. Les fiches C2 existantes restent hors de ce décompte.

Chaque bloc dans `lib/oral-*.mjs` associe une situation à des compléments et à des intentions de communication. La consigne et le complément servent de déclencheurs dans « Réflexe oral ». La réponse reste cachée pendant l’essai. Le parcours fait un tour complet sans répétition tant que les filtres ne changent pas. Les tests vérifient les textes normalisés et les couples intention–complément. Des constructions grammaticales reviennent volontairement dans plusieurs contextes. Les niveaux sont des repères pédagogiques.

Dans Règles, la feuille de route propose une mission orale par étape et reprend au premier exercice non réussi du niveau choisi. Les missions sont des autoévaluations. Elles ne constituent pas une certification.

Repères pour les objectifs de communication et de progression

- [Inventaire linguistique du CECRL](https://www.france-education-international.fr/document/cecrl)
- [Aspects qualitatifs de l’oral · Conseil de l’Europe](https://www.coe.int/fr/web/common-european-framework-reference-languages/table-3-cefr-3.3-common-reference-levels-qualitative-aspects-of-spoken-language-use)
- [Interaction au DELF B1](https://www.france-education-international.fr/en/node/105) et [argumentation au DELF B2](https://www.france-education-international.fr/en/diplome/delf-tout-public/niveau-b2)
- [Exposé et débat au DALF C1](https://www.france-education-international.fr/document/dalfc1-tp-espacepro-ex4-examinateur-sc)

### Ancien catalogue et crédits

Le catalogue historique, conservé pour les scripts de classement, s’étudie du plus simple au plus avancé. Les niveaux sont des repères pédagogiques inspirés de l’[inventaire des contenus du CECRL](https://www.france-education-international.fr/document/cecrl). À chaque niveau, la priorité combine la fréquence du vocabulaire et la présence de groupes de mots dans des corpus oraux. Les exemples pédagogiques comprennent des variantes utiles, et l’ordre alterne leurs constructions. Les scores ne représentent pas la fréquence exacte de chaque phrase.

Les repères proviennent de [Rhapsodie](https://github.com/UniversalDependencies/UD_French-Rhapsodie), de [ParisStories](https://github.com/UniversalDependencies/UD_French-ParisStories) et du [lexique FrequencyWords 2018](https://github.com/hermitdave/FrequencyWords) issu de [OpenSubtitles2018](https://opus.nlpl.eu/OpenSubtitles2018.php). Les corpus et le lexique sont sous CC BY-SA 4.0. Seuls les scores dérivés sont intégrés au catalogue. L’[aide de TV5MONDE sur les propositions](https://apprendre.tv5monde.com/fr/aides/vocabulaire-accepter-une-proposition) et les [phrases du quotidien de Français avec Pierre](https://www.francaisavecpierre.com/phrases-du-quotidien/) servent de repères pour le registre oral.

Pour régénérer les scores localement, avec Python et `ufal.udpipe`, lancer `python scripts/rank-chunks.py french-gsd-ud-2.5-191206.udpipe fr_50k.txt UD_French-Rhapsodie UD_French-ParisStories`. Le script utilise le français préannoté des deux dépôts CoNLL-U et le [modèle French-GSD](https://github.com/jwijffels/udpipe.models.ud.2.5). Aucun téléchargement de corpus ni appel à Gemini n’est requis pour ouvrir le catalogue.
