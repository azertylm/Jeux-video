import { AtelierState } from '../types';
import { getOptionById, REAL_PROFILES } from '../data/profiles';

export interface ReadyPrompt {
  id: string;
  code: string;
  title: string;
  stepRef: string;
  whenToUse: string;
  content: string;
}

function valOrFallback(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function generateGameMd(state: AtelierState): string {
  const q = state.questions;
  const profile = REAL_PROFILES.find((p) => p.id === state.selectedProfileId) || REAL_PROFILES[0];
  const engine = getOptionById('engine', state.stack.engine);
  const assets3d = getOptionById('assets3d', state.stack.assets3d);
  const audio = getOptionById('audio', state.stack.audio);

  const title = q.openZones.gameTitle
    ? `${valOrFallback(q.projectName, 'Projet Sans Titre')} (Titre provisoire — l'IA peut proposer 3 titres originaux)`
    : valOrFallback(q.projectName, 'Mon Premier Jeu IA');

  const place = valOrFallback(q.q1PlaceEra, 'Une petite ville nordique enneigée d’il y a 100 ans');
  const weather = valOrFallback(q.q1WeatherMood, 'Blizzard glacial, visibilité brumeuse au loin');
  const beforeDrama = valOrFallback(q.q1BeforeDrama, 'La vie quotidienne figée en plein marché du matin');
  const contrast = valOrFallback(q.q1ColorContrast, 'Extérieur froid bleu glacier contre fenêtres chaudes allumées');

  const enemies = valOrFallback(q.q2Enemies, 'Habitants ordinaires transformés (aucun monstre cliché à pointes)');
  const humanDetail = valOrFallback(q.q2HumanDetail, 'Détails quotidiens et regard fatigué qui créent une vraie émotion');
  const sortingRule = valOrFallback(
    q.q2SortingRule,
    'Certains habitants sont figés pour toujours et intouchables ; seuls ceux qui se réveillent attaquent'
  );

  const weapon1 = valOrFallback(q.q3Weapon1, 'Outil/arme signature #1 avec recul physique net');
  const weapon2 = valOrFallback(q.q3Weapon2, 'Outil/arme #2 avec action secondaire (saut + impact au sol)');
  const keyMove = valOrFallback(q.q3KeyMove, 'Esquive rapide (dash) + ralenti bref sur action réussie');

  const playerRole = valOrFallback(q.q4PlayerRole, 'Un voyageur ordinaire pris par surprise');
  const firstSecond = valOrFallback(
    q.q4FirstSecondHook,
    'Départ immédiat dans l’action dès la première seconde, zéro tutoriel bavard'
  );

  const landmark = valOrFallback(
    q.q5VisualLandmark,
    'Un grand bâtiment lumineux au sommet de la colline, visible depuis chaque zone'
  );

  const steps = q.q5RouteSteps.map((s, i) => valOrFallback(s, `Zone ${i + 1}`));
  const heroAssets = q.heroAssets.filter((a) => a.trim().length > 0);
  const assetsList = heroAssets.length > 0 ? heroAssets : ['Arme/outil signature #1', 'Arme/outil #2', 'Bâtiment final (Repère visuel)'];

  const openItems: string[] = [];
  if (q.openZones.gameTitle) openItems.push('- **Titre définitif & écran d’accueil** : proposer un titre évocateur cohérent avec l’époque.');
  if (q.openZones.hudHealthDesign)
    openItems.push(
      '- **Interface & barre de vie (HUD)** : imaginer une jauge intégrée au thème (ex. thermomètre / givre aux bords de l’écran ou mécanique qui pousse à avancer plutôt que se cacher).'
    );
  if (q.openZones.secretWeapon) openItems.push('- **3e outil / arme secrète** : dissimuler une surprise jouable à découvrir en chemin.');
  if (q.openZones.bonusEnemies) openItems.push('- **1 à 2 variantes d’ennemis bonus** : rester fidèle à la règle anti-cliché (gens/objets ordinaires).');
  if (q.openZones.dynamicWeather) openItems.push('- **Météo dynamique évolutive** : faire varier vent, brume ou luminosité à l’approche du final.');
  if (q.q1OpenZone) openItems.push('- **Détails architecturaux du décor (Q1)** : l’IA peut enrichir les enseignes, vitrines et petits accessoires.');
  if (q.q2OpenZone) openItems.push('- **Comportements d’ennemis (Q2)** : l’IA peut imaginer des réactions originales entre eux.');
  if (q.q3OpenZone) openItems.push('- **Sensations & combos (Q3)** : l’IA peut proposer une synergie entre les deux outils.');
  if (q.q4OpenZone) openItems.push('- **Identité du personnage (Q4)** : l’IA peut enrichir les mains visibles ou la silhouette.');
  if (q.q5OpenZone) openItems.push('- **Mise en scène finale (Q5)** : l’IA peut concevoir la séquence d’arrivée au repère.');

  const isWeb2D = state.stack.engine === 'html5-web' || state.stack.engine === 'gdevelop';

  return `# GAME.md — Cahier des charges vérifiable : ${title}

> **Parcours choisi** : ${profile.title} (${profile.budgetLabel})
> **Moteur cible** : ${engine.name} | **Assets** : ${assets3d.name} | **Audio** : ${audio.name}
> **Règle d’or** : Chaque ligne de ce document doit pouvoir être **vérifiée et comptée** en jouant à la build.

---

## 1. Vision & Promesse (Les 5 Réponses)

### 1.1 Où suis-je ? (Monde, Époque & Contraste)
- **Lieu & époque** : ${place}
- **Météo & atmosphère** : ${weather}
- **Détail vivant juste avant le drame** : ${beforeDrama}
- **Contraste visuel obligatoire** : ${contrast}
- **Interdit anti-cliché** : Aucune base militaire générique, aucun couloir gris vide, aucun décor futuriste sans âme. Chaque rue raconte une vie interrompue.

### 1.2 Qu’est-ce qui me fonce dessus ? (Menace & Règle Morale)
- **Nature de la menace** : ${enemies}
- **Détail humain mémorable** : ${humanDetail}
- **Règle de Tri obligatoire** : ${sortingRule}
- **Lisibilité immédiate** : À 15 mètres, le joueur doit distinguer sans hésitation un élément pacifique/figé d’une menace active (posture, silhouette, lueur ou son distinct).

### 1.3 Qu’est-ce que je fais face à ça ? (Sensations & Boucle de Jeu)
- **Outil / Arme signature #1** : ${weapon1}
- **Outil / Arme #2 (action secondaire)** : ${weapon2}
- **Mouvement clé** : ${keyMove}
- **Critères de sensation vérifiables** :
  - Chaque action principale produit un retour physique mesurable (recul, vibration caméra maîtrisée ou poussée).
  - Un impact critique déclenche un bref ralenti (*hit-stop* de 40 à 80 ms), une réaction visuelle nette de la cible et un effet sonore dédié.
  - Les touches essentielles restent affichées discrètement en bas d’écran dès la première seconde.

### 1.4 Qui suis-je ? (La Première Seconde)
- **Rôle du joueur** : ${playerRole}
- **Accroche immédiate** : ${firstSecond}
- **Règle anti-tutoriel** : Aucune fenêtre pop-up de 5 paragraphes au lancement. Le joueur peut bouger et regarder autour de lui en moins de 3 secondes.

### 1.5 Où est-ce que ça se termine ? (Phare Visuel & Progression)
- **Repère visible de partout (zéro flèche GPS)** : ${landmark}
- **Objectif clair** : Traverser les 6 zones dans l’ordre jusqu’au repère final en gardant toujours une ligne de vue régulière vers lui.

---

## 2. Carte en 6 Zones — Critères Vérifiables et Comptables

Chaque zone ci-dessous DOIT contenir, de manière mesurable dans la build :
- **Au moins 1 élément à sauter** (obstacle bas, brèche ou rebord)
- **Au moins 1 élément à escalader ou contourner en hauteur**
- **Au moins 1 bâtiment ou structure traversable**
- **Au moins 1 chemin alternatif / raccourci**
- **Au moins 1 point surélevé d’où observer ou redescendre**
- **1 ligne de vue directe vers le repère final** (${landmark})

| Étape | Nom de la zone | Rôle dans le rythme | Critères minimaux à vérifier |
| :--- | :--- | :--- | :--- |
| Zone 1 | **${steps[0]}** | Prise en main immédiate & premier aperçu du repère | Départ sûr 3 s, 1er outil disponible, 1 obstacle simple, sortie évidente |
| Zone 2 | **${steps[1]}** | Découverte de la règle de tri & premier vrai contraste | Rencontre figurants vs menaces, 1 bâtiment traversable, 1 chemin alternatif |
| Zone 3 | **${steps[2]}** | Changement de relief & utilisation du mouvement clé | Passage étroit/pont, point en hauteur, 2e outil ou capacité mise en valeur |
| Zone 4 | **${steps[3]}** | Montée en tension & espace semi-ouvert | Plusieurs angles d’approche, accessoires au sol, piste audio Couche 2 active |
| Zone 5 | **${steps[4]}** | Ascension vers l’objectif, pression soutenue | Pente/escaliers (Foot IK actif), vue dégagée sur le sommet, Couche 3 ponctuelle |
| Zone 6 | **${steps[5]}** | Climax & résolution mémorable | Arrivée au repère final, épreuve finale lisible, écran de fin + bouton Rejouer |

---

## 3. Standards Visuels & Lisibilité (Vérifiables à l’œil)

1. **Aucune ombre totalement noire** : même à l’ombre, on distingue toujours les contours et textures (lumière ambiante douce ou rebond coloré).
2. **Profondeur atmosphérique** : brouillard/brume légère au loin pour détacher le premier plan du fond et magnifier le repère lointain.
3. **Organicité** : les routes, sentiers et cours d’eau suivent des courbes naturelles — jamais des lignes droites artificielles à 90° sans raison.
4. **Matériaux crédibles** : aucun sol ou personnage ne doit briller comme du plastique neuf (rugosité réglée avec soin + Ambient Occlusion sur les grands murs et coins).
5. **Vie au sol** : cailloux, traces, panneaux lisibles, caisses ou végétation cassent la monotonie des grandes surfaces planes.

---

## 4. Arborescence du Dossier \`MODELS/\` & Inventaire des Objets Clés

${
  isWeb2D
    ? `Pour ce parcours navigateur (${engine.name}), les sprites, feuilles de style procédurales et sons sont rangés proprement dans \`assets/\` (ou générés en code modulaire) avec la même séparation claire :`
    : `Tous les fichiers 3D (.glb / .fbx), images de référence et pistes audio sont rangés selon cette arborescence exacte :`
}

\`\`\`text
MonJeu/
├── GAME.md
├── HOW_TO_WORK.md
└── MODELS/
    ├── concepts/        # 6 à 12 images cibles du jeu fini (direction artistique)
    ├── ennemis/         # Menaces actives (générées en pose A/T puis riggées)
    ├── figurants/       # Habitants figés / personnages neutres
    ├── batiments/       # Maisons, façades, ponts (isolés trois-quarts)
    ├── objets_cles/     # Hero Assets générés 1 par 1 (liste ci-dessous)
    └── audio/           # Musique 3 couches (calme / poursuite / danger) + bruitages
\`\`\`

### Objets Clés (« Hero Assets » — à valider 1 par 1)
${assetsList.map((item, idx) => `${idx + 1}. **${item}**`).join('\n')}

---

## 5. Zones Laissées Ouvertes à la Créativité de l’IA

L’auteur humain te donne carte blanche créative sur les points suivants (surprends le joueur avec des idées malignes et cohérentes avec l’univers !) :

${openItems.length > 0 ? openItems.join('\n') : '- Aucune zone ouverte cochée pour le moment : suivre strictement les spécifications ci-dessus et proposer des améliorations dans un rapport séparé.'}

---

## 6. Définition du « Jeu Terminé » (Critères d’Acceptation)
- [ ] Traversable de la Zone 1 à la Zone 6 sans blocage ni chute hors carte.
- [ ] 100 % des commandes clavier/souris (ou tactile) fonctionnelles dès la Build 1.
- [ ] Tous les objets clés de \`MODELS/objets_cles/\` visibles et intégrés à la bonne échelle.
- [ ] Audio adaptatif (3 couches) + bruitages d’impacts actifs.
- [ ] Panneau Admin / Debug fonctionnel pour sauter dans chaque zone en 1 clic.
`;
}

export function generateHowToWorkMd(state: AtelierState): string {
  const profile = REAL_PROFILES.find((p) => p.id === state.selectedProfileId) || REAL_PROFILES[0];
  const brain = getOptionById('brain', state.stack.brain);
  const judge = getOptionById('judge', state.stack.judge);
  const images2d = getOptionById('images2d', state.stack.images2d);
  const assets3d = getOptionById('assets3d', state.stack.assets3d);
  const engine = getOptionById('engine', state.stack.engine);
  const audio = getOptionById('audio', state.stack.audio);
  const hardware = getOptionById('hardware', state.stack.hardware);

  const isMultiAgentStudio = state.selectedProfileId === 'studio-multiagent';
  const isHybrid3D = state.selectedProfileId === 'stefan-3d';
  const isEconomyMode = !isMultiAgentStudio && !isHybrid3D;

  const orgModeSection = isMultiAgentStudio
    ? `### Mode Orchestration : Multi-Agents Parallèles (Ferme GPU)
- Déployer des agents spécialisés en parallèle (jusqu’à 25 agents max, sur 8 à 12 GPU cloud) afin qu’aucun agent ne bloque un autre.
- Chaque agent ne touche **strictement qu’à son dossier** et publie un court journal de livraison.
- **Plafond budgétaire obligatoire** : alerter l’humain à chaque tranche de 25 % de budget consommé et couper automatiquement les GPU loués dès la fin de compilation.`
    : isHybrid3D
      ? `### Mode Orchestration : Sessions Spécialisées Hybrides (Méthode Stefan 3D AI)
- Travailler en **sessions séparées par métier** avec **${brain.name}** (et **${judge.name}** pour la critique externe).
- Utiliser des abonnements fixes plutôt que des clés API au token sans plafond (5 à 10× plus coûteux).
- Si une VM Cloud (${hardware.name}) est louée pour Unreal/Unity, l’éteindre systématiquement dès la fin de chaque session de travail.`
      : `### Mode Orchestration : Sessions Séquentielles Économes sur PC Local
- **Adaptation Indé / 0 €** : au lieu de lancer 25 agents en parallèle sur 8 GPU, ouvrir **1 nouvelle session vierge par métier** avec **${brain.name}** sur **${hardware.name}**.
- Effacer le contexte entre deux métiers différents économise massivement les tokens (retour *Nightshoal* sur 11 semaines) et évite les hallucinations.
- Utiliser **${judge.name}** uniquement sur les captures d’écran et builds finies.`;

  return `# HOW_TO_WORK.md — Protocole de Production (Méthode Stefan 3D AI & Higgsfield)

> **Stack active** : ${brain.name} · Juge : ${judge.name} · 2D : ${images2d.name} · 3D : ${assets3d.name} · Moteur : ${engine.name} · Audio : ${audio.name} · Matériel : ${hardware.name}
> **Profil** : ${profile.title} (${profile.budgetLabel})

Ce fichier définit **comment** tu dois travailler pour transformer \`GAME.md\` et \`MODELS/\` en un jeu solide, sans tourner en rond ni gaspiller le budget.

---

## Règle 1 — Découpage Strict par Métiers & Dossiers (1 Rôle = 1 Périmètre)

Ne jamais tout mélanger dans une session géante. Séparer le travail en 7 responsabilités étanches :
1. **Rôle Météo & Lumière** : ciel, brouillard de profondeur, soleil, ombres douces, éclairage chaud des fenêtres.
2. **Rôle Armes, Outils & Physique** : sensations, recul, collisions d’impacts, mouvements (saut, dash, ralenti).
3. **Rôle Ennemis & Comportements** : IA des menaces, règle de tri pacifiques vs hostiles, réactions et destruction.
4. **Rôle Niveau & Carte (6 Zones)** : placement du terrain, routes courbes, repère visuel visible de partout, 5 critères d’exploration par zone.
5. **Rôle Audio** : 3 couches musicales synchronisées + bruitages d’actions et d’ambiance.
6. **Rôle Interface (UI/HUD)** : écran titre, touches visibles en bas d’écran, barre de vie thématique, écran de fin.
7. **Rôle Intégration** : assemblage propre dans **${engine.name}** sans casser les dossiers des autres métiers.

${orgModeSection}

---

## Règle 2 — Routage des Modèles par Effort (Économie de Tokens)

Adapter systématiquement la puissance du modèle à la difficulté réelle de la tâche :
- **Effort Élevé (modèle principal le plus fort)** : architecture globale, contrôleur joueur, caméra, physique, intégration finale et résolution de bugs complexes.
- **Effort Léger / Session dédiée rapide** : renommage de fichiers dans \`MODELS/\`, ajustements d’interface (UI), textes, petits scripts utilitaires et retouches simples.
- **Règle d’or** : 1 tâche précise = 1 objectif vérifiable = 1 commit ou sauvegarde propre.

---

## Règle 3 — Peindre 6 à 12 Images de Référence AVANT de Coder

Avant d’écrire la moindre ligne de gameplay dans **${engine.name}** :
- Générer **${isEconomyMode ? '6 images clés' : '12 peintures de référence'}** via **${images2d.name}** représentant les 6 zones du jeu fini, enregistrées dans \`MODELS/concepts/\`.
- Vérifier que la palette de couleurs, la météo et le repère lointain sont cohérents sur toute la série.
- Toutes les sessions (et l’Agent Juge) se réfèrent à ces images comme « boussole visuelle » unique.

---

## Règle 4 — Prototyper les Animations & Destructions en VIDÉO avant la 3D

${
  isEconomyMode
    ? `- Si vous n’utilisez pas de générateur vidéo payant, filmer une référence simple de 3 secondes au téléphone ou créer un croquis d’étapes (départ → impact → réaction) avant de coder l’animation.`
    : `- Avant de coder une animation complexe ou une destruction d’ennemi, générer un court clip vidéo IA (~35 crédits) depuis l’image 2D du personnage.
- Si la vidéo montre un effet ridicule (ex. un personnage qui se transforme en glaçons artificiels), corriger la consigne vidéo d’abord (en 1 phrase claire, ex. *« Une femme court vite tout droit en relevant sa longue jupe »*) avant de passer au rigging/animation 3D.`
}
- Pour le rigging 3D : vérifier l’absence de « cou cassé », privilégier **AccuRig** ou **Charakuru 2.0** (anime), et activer le **Foot IK** dans le moteur pour que les pieds épousent les pentes et escaliers.

---

## Règle 5 — Exiger une Build 1 Jouable Rapidement (2 à 4 h max)

- Produire une **Build 1 traversable du début (Zone 1) à la fin (Zone 6)** le plus tôt possible — même avec des blocs gris (*Greybox*) ou des mannequins temporaires.
- **Priorité absolue de la Build 1** :
  1. La caméra et les déplacements répondent parfaitement.
  2. Le joueur ne passe pas à travers le sol.
  3. On peut tester les 2 outils/armes et atteindre la Zone 6.
- Aucun polissage esthétique tant que la Build 1 n’est pas validée !

---

## Règle 6 — Intégrer un Panneau Admin / Debug dès le Début (Astuce Stefan)

Dès la Build 1, implémenter une touche secrète (ex. \`F9\` ou \`Tab + D\`) ouvrant un panneau de test rapide comprenant :
- **Téléportation instantanée** vers chacune des 6 zones.
- **Déblocage immédiat** de toutes les armes, outils et capacités.
- **Sélecteur d’heure / lumière** (Aube / Midi / Crépuscule / Nuit) pour inspecter les ombres.
- **Mode Invincible** + **Mode Caméra Libre / Photo** pour prendre des captures propres pour l’Agent Juge.

---

## Règle 7 — Instantanés de Progression (Snapshots)

À chaque jalon (toutes les 2 heures ou à chaque fin de grande étape) :
- Sauvegarder automatiquement 3 à 6 captures d’écran dans \`snapshots/build_X/\`.
- Écrire un mini-rapport de 8 lignes maximum : ce qui fonctionne, ce qui a changé, les bugs connus et le coût/temps écoulé.

---

## Règle 8 — Musique en Couches Adaptatives + Bruitages

Construire l’audio via **${audio.name}** en **3 pistes synchronisées (Stems)** de même tempo :
- **Couche 1 (Calme / Exploration)** : active en permanence, installe l’ambiance.
- **Couche 2 (Poursuite / Tension)** : fondue en entrée dès qu’une menace détecte le joueur.
- **Couche 3 (Danger Maximal / Climax)** : percussions ou cuivres ajoutés lors des combats intenses et dans la Zone 6.
- Ajouter des bruitages distincts pour chaque pas, tir/action, impact et alerte sonore.

---

## Règle 9 — Test de Charge Automatisé (Bots) + Carte de Chaleur (Heatmap)

${
  isEconomyMode
    ? `- **Version PC Local / Indé** : écrire un script de test automatique (ou 5 à 10 bots légers / parcours de validation de collisions) qui parcourt toute la carte pendant 2 minutes et enregistre dans un fichier texte/image les coordonnées exactes de chaque blocage, trou ou chute hors carte.`
    : `- **Version Studio / 3D Complet** : lancer **60 bots automatisés** qui courent partout pendant 2 minutes en appuyant sur toutes les touches (saut, dash, tir, interaction).
- Enregistrer une **Heatmap (carte de chaleur)** marquant en rouge vif chaque mur bloquant, porte trop étroite ou trou dans la géométrie.`
}
- Corriger 100 % des zones rouges critiques avant de passer à la qualité visuelle.

---

## Règle 10 — L’Agent Juge & la Règle Stricte du « Top 10 »

Instaurer un cycle de qualité impitoyable avec **${judge.name}** :
- **Interdiction absolue** : l’Agent Juge **ne modifie jamais le code**.
- Il compare les captures de la build actuelle face à \`GAME.md\` et aux peintures dans \`MODELS/concepts/\`.
- Il rend **uniquement la liste des 10 pires défauts, classés du #1 (plus grave / bloquant) au #10 (moins grave)**.
- Cela empêche l’IA développeuse de polir un lampadaire alors que la caméra ou un pont est cassé.
- **Boucle obligatoire** : Corriger les 10 points → Recompiler → Re-tester (Bots/Checklist) → Re-juger jusqu’à ce qu’il ne reste aucun défaut critique.

### Prompt interne exact de l’Agent Juge
\`\`\`text
Tu es l'Agent Juge qualité de ce jeu. Tu n'as PAS le droit d'écrire de code.
Compare ces captures d'écran et ce rapport de test face à GAME.md et aux concepts dans MODELS/concepts/.
Vérifie : 1) Bugs bloquants & collisions, 2) Caméra & lisibilité des commandes, 3) Ombres trop noires ou matériaux plastiques, 4) Routes trop droites ou sol vide, 5) Respect de l'ambiance et du repère visuel.
Rédige UNIQUEMENT un classement numéroté de 1 à 10 des PIRES défauts actuels, du plus grave au moins grave, avec pour chacun : le lieu exact, le problème observable et le critère précis pour le considérer corrigé.
\`\`\`
`;
}

export function generatePrompts(state: AtelierState): ReadyPrompt[] {
  const q = state.questions;
  const engine = getOptionById('engine', state.stack.engine);
  const assets3d = getOptionById('assets3d', state.stack.assets3d);
  const images2d = getOptionById('images2d', state.stack.images2d);
  const isEconomy =
    state.selectedProfileId === 'web-2dhd' ||
    state.selectedProfileId === 'blender-mcp' ||
    state.selectedProfileId === 'indie-godot';

  const place = valOrFallback(q.q1PlaceEra, 'une petite ville nordique enneigée d’il y a 100 ans');
  const weather = valOrFallback(q.q1WeatherMood, 'blizzard glacial et brume bleutée au loin');
  const beforeDrama = valOrFallback(q.q1BeforeDrama, 'un marché du matin figé net');
  const contrast = valOrFallback(q.q1ColorContrast, 'froid bleu glacier dehors contre fenêtres chaudes allumées');
  const enemies = valOrFallback(q.q2Enemies, 'un boulanger gelé en tablier');
  const humanDetail = valOrFallback(q.q2HumanDetail, 'peau bleuie par le froid et regard fatigué, aucun monstre à pointes');
  const sortingRule = valOrFallback(q.q2SortingRule, 'habitants figés intouchables vs ennemis réveillés');
  const weapon1 = valOrFallback(q.q3Weapon1, 'fusil à 3 canons avec fort recul physique');
  const weapon2 = valOrFallback(q.q3Weapon2, 'marteau de forgeron avec saut + frappe au sol');
  const keyMove = valOrFallback(q.q3KeyMove, 'esquive rapide (dash) et bref ralenti');
  const playerRole = valOrFallback(q.q4PlayerRole, 'dernier voyageur à descendre du train');
  const firstSecond = valOrFallback(q.q4FirstSecondHook, 'départ immédiat sans tutoriel bavard');
  const landmark = valOrFallback(q.q5VisualLandmark, 'grand manoir au dôme lumineux sur la colline');
  const steps = q.q5RouteSteps.map((s, i) => `${i + 1}. ${valOrFallback(s, `Zone ${i + 1}`)}`).join(' → ');
  const heroAssets = q.heroAssets.filter((a) => a.trim().length > 0);
  const firstHero = heroAssets[0] || weapon1;

  const batchCounts = isEconomy
    ? '5 ennemis actifs variés, 5 figurants figés dans une action du quotidien et 8 bâtiments/décors typiques'
    : '17 ennemis actifs variés, 30 figurants figés dans une action du quotidien et 35 bâtiments de la ville';

  return [
    {
      id: 'p1',
      code: 'P1',
      title: 'Image d’ambiance du monde (Question 1)',
      stepRef: 'Étape 2',
      whenToUse: `À copier ou dicter dans ${images2d.name} (ou Claude + MCP) avant toute ligne de code.`,
      content: `Crée une image conceptuelle panoramique (16:9) d'un jeu vidéo se déroulant dans : ${place}. Atmosphère et météo : ${weather}. Détail de vie figée : ${beforeDrama}. Contraste lumineux obligatoire : ${contrast}. Au loin sur la hauteur, on aperçoit clairement le repère visuel final : ${landmark}. Aucune base militaire générique, aucune ombre complètement noire, routes organiques légèrement courbes, ambiance cinématographique et lisible.`,
    },
    {
      id: 'p2',
      code: 'P2',
      title: 'Personnage test en pose A/T sur fond gris neutre (Question 2)',
      stepRef: 'Étape 3 — Vague 1',
      whenToUse: 'Pour tester 1 seul personnage avant de lancer un lot (règle d’or du cadrage 2D→3D).',
      content: `Génère une fiche personnage 2D pour conversion 3D : un premier personnage test inspiré de « ${enemies} ». Détail humain clé : ${humanDetail}. RÈGLES STRICTES DE CADRAGE : corps entier de la tête aux pieds, vu strictement de face, bras nettement écartés du corps en pose A (aucun contact entre les bras et le torse), pieds légèrement écartés, fond gris neutre 100 % uni sans aucun décor ni ombre portée, éclairage uniforme sans reflets plastique.`,
    },
    {
      id: 'p3',
      code: 'P3',
      title: 'Conversion 3D qualité max + rangement automatique dans MODELS/',
      stepRef: 'Étape 3 — Vague 1',
      whenToUse: `Une fois l’image 2D du personnage test validée à l’œil (${assets3d.name}).`,
      content: `Convertis cette image de personnage test en modèle 3D qualité maximale (format .glb / .fbx avec UVs propres via ${assets3d.name}). Crée l'arborescence locale MonJeu/MODELS/ avec les sous-dossiers concepts/, ennemis/, figurants/, batiments/, objets_cles/ et audio/. Télécharge le fichier 3D dans MonJeu/MODELS/ennemis/ennemi_01_test.glb et confirme-moi sa taille et son chemin exact avant de continuer.`,
    },
    {
      id: 'p4',
      code: 'P4',
      title: 'Bâtiment test isolé de trois-quarts + conversion 3D',
      stepRef: 'Étape 3 — Vague 1',
      whenToUse: 'Pour calibrer l’échelle et le style architectural sur 1 seul bâtiment avant la série.',
      content: `Génère une image 2D d'un bâtiment typique de « ${place} » (${contrast}). RÈGLES STRICTES DE CADRAGE : bâtiment entier vu en angle trois-quarts avant, 100 % isolé sur fond gris neutre uni, aucun arbre, aucune route ni décor autour, toit et base entièrement visibles. Une fois validé, convertis-le en 3D qualité max et range-le dans MonJeu/MODELS/batiments/batiment_01_test.glb.`,
    },
    {
      id: 'p5',
      code: 'P5',
      title: 'Génération en lot de la foule/ennemis et des bâtiments',
      stepRef: 'Étape 3 — Vague 2',
      whenToUse: 'Uniquement APRÈS avoir validé visuellement ton personnage test et ton bâtiment test.',
      content: `Maintenant que le style de nos deux tests est validé, génère en lot cohérent : ${batchCounts}. Garde strictement la pose A sur fond gris neutre pour tous les personnages, et la vue trois-quarts isolée pour tous les bâtiments. Règle morale à respecter : ${sortingRule}. Convertis chaque image validée en 3D et classe automatiquement chaque fichier avec un nom clair dans MODELS/ennemis/, MODELS/figurants/ et MODELS/batiments/.`,
    },
    {
      id: 'p6',
      code: 'P6',
      title: 'Génération 1 par 1 des objets clés (Hero Assets)',
      stepRef: 'Étape 3 — Vague 3',
      whenToUse: 'Pour tes armes, objets spéciaux et ton bâtiment final : toujours 1 par 1 pour contrôler la qualité.',
      content: `Nous passons aux objets clés (Hero Assets), UN PAR UN. Commençons uniquement par cet objet : « ${firstHero} ». Génère d'abord une image 2D haute précision, objet complet et isolé de trois-quarts sur fond gris neutre uni, matériaux réalistes et crédibles (pas d'aspect plastique brillant). Attends ma validation avant de le convertir en 3D et de le placer dans MODELS/objets_cles/. (Objets suivants prévus : ${heroAssets.slice(1).join(', ') || landmark}).`,
    },
    {
      id: 'p7',
      code: 'P7',
      title: 'Transformation des 5 réponses en GAME.md testable',
      stepRef: 'Étape 4',
      whenToUse: 'Pour demander à ton IA de réviser ou enrichir ton GAME.md en gardant 100 % de critères vérifiables.',
      content: `Voici mes 5 réponses créatives pour mon jeu dans ${engine.name} :
1) Lieu : ${place} | Météo : ${weather} | Contraste : ${contrast}.
2) Menace : ${enemies} (${humanDetail}) | Règle de tri : ${sortingRule}.
3) Actions : ${weapon1} ; ${weapon2} ; mouvement : ${keyMove}.
4) Joueur : ${playerRole} | 1re seconde : ${firstSecond}.
5) Fin : ${landmark} | Parcours en 6 zones : ${steps}.
Transforme ces idées en un fichier GAME.md d'environ 1 000 mots où CHAQUE phrase est vérifiable et comptable en jouant (jamais de consigne floue comme « rends le jeu fun »). Inclus les 5 critères d'exploration par zone, les règles d'éclairage/organicité et les zones ouvertes.`,
    },
    {
      id: 'p8',
      code: 'P8',
      title: 'Vidéo-test d’animation / destruction & prompt d’animation 1 phrase',
      stepRef: 'Étape 5 — Règle 4',
      whenToUse: 'Avant de coder ou rigger une animation clé, pour repérer les effets ridicules en 10 secondes.',
      content: `À partir de l'image de notre personnage test (${enemies}), génère une courte vidéo-test de 4 secondes montrant son mouvement ou sa réaction lorsqu'il est touché par « ${weapon1} ». Consigne d'animation en une seule phrase simple : « Le personnage avance lourdement dans la neige en levant les épaules contre le vent, puis titube en arrière sous l'impact. » Si la vidéo paraît artificielle ou cassée, dis-moi quoi corriger avant toute animation 3D.`,
    },
    {
      id: 'p9',
      code: 'P9',
      title: 'Prompt de Lancement Maître (GAME.md + HOW_TO_WORK.md + MODELS/)',
      stepRef: 'Étape 7',
      whenToUse: `Le grand prompt de démarrage dans ${engine.name} une fois tes deux fichiers .md placés dans MonJeu/.`,
      content: `Lis d'abord intégralement GAME.md, puis HOW_TO_WORK.md. Tous nos assets sont classés dans le dossier MODELS/.
Travaille dans ${engine.name} selon le protocole exact de HOW_TO_WORK.md :
1) Commence par générer/valider les images de référence dans MODELS/concepts/.
2) Livre rapidement une Build 1 jouable de la Zone 1 à la Zone 6 (même en Greybox au début) avec le Panneau Admin/Debug (touche F9) pour sauter entre les zones.
3) Enchaîne ensuite les cycles : amélioration par métier → test automatisé (bots/collisions + heatmap) → audit par l'Agent Juge (Top 10 des pires défauts uniquement) → corrections → snapshots réguliers.
Commence par me résumer ton plan d'exécution pour la Build 1 avant de lancer la fabrication.`,
    },
    {
      id: 'p10',
      code: 'P10',
      title: 'Prompt de l’Agent Juge (Audit Top 10 sur captures & build)',
      stepRef: 'Étape 5 & 7 — Boucle Qualité',
      whenToUse: 'À coller dans une session VIERGE ou un second modèle IA avec tes captures d’écran de la build.',
      content: `Tu es l'Agent Juge indépendant de ce jeu. INTERDICTION STRICTE d'écrire ou modifier du code.
Compare ces captures d'écran (et le rapport de la heatmap) avec GAME.md et les peintures de référence dans MODELS/concepts/.
Inspecte : collisions et blocages, caméra et commandes visibles, ombres jamais totalement noires, matériaux non plastiques, routes organiques non droites, présence du repère visuel « ${landmark} », et respect de la règle morale « ${sortingRule} ».
Écris UNIQUEMENT la liste numérotée de 1 à 10 des PIRES défauts actuels, du plus grave (#1) au moins grave (#10). Pour chaque défaut : emplacement exact, problème constaté, et critère vérifiable de correction.`,
    },
  ];
}
