# Saif Learn French

Quatre ateliers composent la routine de 40 minutes. Écoute compréhensible, Shadowing, Mes chunks et Règles de français ont chacun un minuteur réglable de 1 à 240 minutes.

## Règles de français

Le parcours contient 120 leçons de niveau progressif, de A1 à C2. Les niveaux sont des repères pédagogiques. Chaque leçon propose une explication, une aide facultative en darija, un exemple à écouter avec la voix de l’appareil, un exercice corrigé et une consigne pour parler. Aucune clé Gemini n’est nécessaire pour cet atelier.

La première ouverture de l’atelier dans la journée fixe la règle du jour. Le calendrier suit l’heure de Casablanca. Les jours sans ouverture ne font pas avancer le parcours. Après la dernière leçon, les révisions reprennent au début. Toutes les leçons restent accessibles. Le journal partagé conserve la règle du jour et les identifiants des exercices réussis avec les autres données de la journée. Les livres et l’historique de l’ancien atelier oral sont conservés.

## Développement

Avec Node 22.14 ou supérieur, exécuter `npm ci`, `npm test`, `npm run test:ui` et `npm run build`. Le Worker Cloudflare saif-flash-cards publie les fichiers de `out/` et gère le journal partagé. La clé personnelle Gemini reste dans le navigateur pour les ateliers qui utilisent la génération.

## Chunks et modèles

Le catalogue s’étudie du plus simple au plus avancé. Les niveaux sont des repères pédagogiques inspirés de l’[inventaire des contenus du CECRL](https://www.france-education-international.fr/document/cecrl). À chaque niveau, la priorité combine la fréquence du vocabulaire et la présence de groupes de mots dans des corpus oraux. Les exemples pédagogiques comprennent des variantes utiles, et l’ordre alterne leurs constructions. Les scores ne représentent pas la fréquence exacte de chaque phrase.

Les repères proviennent de [Rhapsodie](https://github.com/UniversalDependencies/UD_French-Rhapsodie), de [ParisStories](https://github.com/UniversalDependencies/UD_French-ParisStories) et du [lexique FrequencyWords 2018](https://github.com/hermitdave/FrequencyWords) issu de [OpenSubtitles2018](https://opus.nlpl.eu/OpenSubtitles2018.php). Les corpus et le lexique sont sous CC BY-SA 4.0. Seuls les scores dérivés sont intégrés au catalogue. L’[aide de TV5MONDE sur les propositions](https://apprendre.tv5monde.com/fr/aides/vocabulaire-accepter-une-proposition) et les [phrases du quotidien de Français avec Pierre](https://www.francaisavecpierre.com/phrases-du-quotidien/) servent de repères pour le registre oral.

Pour régénérer les scores localement, avec Python et `ufal.udpipe`, lancer `python scripts/rank-chunks.py french-gsd-ud-2.5-191206.udpipe fr_50k.txt UD_French-Rhapsodie UD_French-ParisStories`. Le script utilise le français préannoté des deux dépôts CoNLL-U et le [modèle French-GSD](https://github.com/jwijffels/udpipe.models.ud.2.5). Aucun téléchargement de corpus ni appel à Gemini n’est requis pour ouvrir le catalogue.
