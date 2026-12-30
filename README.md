# Atelier Jeu IA

Compagnon pas à pas pour créer son premier jeu vidéo avec l'IA : 5 questions, guide en 9 étapes, 12 outils, documents `GAME.md` et `HOW_TO_WORK.md`. 6 langues, 100 % statique, sans compte ni suivi.

- En ligne : https://alphabette.eu/atelier-jeu-ia/ (aussi `/apps/atelier-jeu-ia/`). Publié par le hub `azertylm/Alphabette` à partir de la branche `main`.
- Textes : `src/locales/*.json`. Le français fait référence ; `node tests/i18n.mjs` bloque la construction si une langue s'en écarte.
- Construire : `bun install && bun run build:static` (résultat dans `dist/`).
- Tester : `PLAYWRIGHT=<paquet> HUB=<dépôt Alphabette> CHROME_PATH=<chrome> node tests/e2e.mjs`.
- Barre du haut, jour/nuit et voix en français et en anglais : fournis par `alphabette-barre.js`. Les autres langues utilisent la voix de l'appareil.
- Données : `localStorage` (`ab_atelier_jeu_ia_v2`, `ab_atelier_jeu_ia_lang`). La première version (`_v1`) est reprise automatiquement.
