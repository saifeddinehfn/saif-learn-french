# Saif Learn French

Quatre ateliers composent la routine de 40 minutes. Écoute compréhensible, Shadowing, Mes chunks et Règles de français ont chacun un minuteur réglable de 1 à 240 minutes.

## Règles de français

Le parcours contient 120 leçons de niveau progressif, de A1 à C2. Les niveaux sont des repères pédagogiques. Chaque leçon propose une explication, une aide facultative en darija, un exemple à écouter avec la voix de l’appareil, un exercice corrigé et une consigne pour parler.

La première ouverture de l’atelier dans la journée fixe la règle du jour. Le calendrier suit l’heure de Casablanca. Les jours sans ouverture ne font pas avancer le parcours. Après la dernière leçon, les révisions reprennent au début. Toutes les leçons restent accessibles. Le journal partagé conserve la règle du jour et les identifiants des exercices réussis avec les autres données de la journée. Les livres et l’historique de l’ancien atelier oral sont conservés.

## ChatGPT en un clic

Dans ChatGPT, saisir sa clé API OpenAI et choisir « Utiliser cette clé ». La clé est chiffrée dans IndexedDB avec une clé AES-GCM non exportable enregistrée dans le même navigateur. Utiliser uniquement un profil privé. Toute personne ou tout script ayant accès à ce profil et au site peut utiliser la clé. Elle est transmise dans l’en-tête Authorization au Worker, puis à OpenAI, à chaque génération. Elle ne fait pas partie du journal partagé. Choisir « Oublier la clé » pour la retirer. La génération utilise gpt-4.1-mini et la voix IA utilise gpt-4o-mini-tts. Le son reste dans IndexedDB sur cet appareil et les anciens enregistrements sont conservés. Chaque demande envoie le texte choisi, la tâche et le niveau.

## Développement

Avec Node 22.14 ou supérieur, exécuter `npm ci`, `npm test`, `npm run test:ui` et `npm run build`. Le Worker Cloudflare saif-flash-cards publie les fichiers de `out/` et gère le journal partagé.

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

Pour régénérer les scores localement, avec Python et `ufal.udpipe`, lancer `python scripts/rank-chunks.py french-gsd-ud-2.5-191206.udpipe fr_50k.txt UD_French-Rhapsodie UD_French-ParisStories`. Le script utilise le français préannoté des deux dépôts CoNLL-U et le [modèle French-GSD](https://github.com/jwijffels/udpipe.models.ud.2.5). Le catalogue fonctionne sans téléchargement de corpus.
