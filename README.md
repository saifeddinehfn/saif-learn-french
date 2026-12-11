# Saif Learn French

Quatre ateliers composent la routine de 40 minutes. Écoute compréhensible, Shadowing, Mes chunks et Règles de français ont chacun un minuteur réglable de 1 à 240 minutes.

## Règles de français

Le parcours contient 120 leçons de niveau progressif, de A1 à C2. Les niveaux sont des repères pédagogiques. Chaque leçon propose une explication, une aide facultative en darija, un exemple à écouter avec la voix de l’appareil, un exercice corrigé et une consigne pour parler. Aucune clé Gemini n’est nécessaire pour cet atelier.

La première ouverture de l’atelier dans la journée fixe la règle du jour. Le calendrier suit l’heure de Casablanca. Les jours sans ouverture ne font pas avancer le parcours. Après la dernière leçon, les révisions reprennent au début. Toutes les leçons restent accessibles. Le journal partagé conserve la règle du jour et les identifiants des exercices réussis avec les autres données de la journée. Les livres et l’historique de l’ancien atelier oral sont conservés.

## Développement

Avec Node 22.14 ou supérieur, exécuter `npm ci`, `npm test`, `npm run test:ui` et `npm run build`. Le Worker Cloudflare saif-flash-cards publie les fichiers de `out/` et gère le journal partagé. La clé personnelle Gemini reste dans le navigateur pour les ateliers qui utilisent la génération.
