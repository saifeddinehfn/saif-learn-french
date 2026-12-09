# Saif Learn French

Une routine personnelle de 60 minutes pendant 400 jours, en français avec des consignes en darija. Sept minuteurs conservent le temps restant entre les visites. Les expressions personnelles se révisent du sens vers le français, selon la difficulté du rappel.

Les notes, les cartes et le suivi restent dans le navigateur utilisé. Les cartes personnelles des anciennes versions sont reprises au premier lancement sur la même origine. Les enregistrements audio peuvent être téléchargés sur l’appareil.

## Développement

Avec Node 22.14 ou supérieur, lancer `npm ci`, puis `npm run dev`. Vérifier avec `npm test`, `npm run test:ui` et `npm run build`.

Le build exporte le site dans `out/`. La configuration Wrangler cible le Worker Cloudflare existant `saif-flash-cards`. Commandes de déploiement depuis un compte Cloudflare autorisé : `npm run build`, puis `npx wrangler deploy`.
