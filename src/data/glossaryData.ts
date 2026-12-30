export interface GlossaryTerm {
  term: string;
  category: 'IA & Méthode' | '3D & Visuels' | 'Moteur & Qualité' | 'Budget & Technique';
  simpleDef: string;
  concreteExample: string;
}

export interface ResourceLink {
  title: string;
  url: string;
  group: 'Vidéos & Méthodes de référence' | 'Moteurs & Création 3D gratuits' | 'Ressources & Publication';
  description: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'MCP (Model Context Protocol)',
    category: 'IA & Méthode',
    simpleDef: 'Une « prise universelle » qui permet à une IA comme Claude de piloter directement d’autres logiciels (générateur d’images, 3D, Blender, audio) sans que vous ayez à tout copier-coller à la main.',
    concreteExample: 'En branchant Higgsfield MCP ou Blender MCP dans Claude, vous dites « crée un boulanger en 3D et range-le dans MODELS/ennemis/ » et l’IA exécute toute la chaîne.',
  },
  {
    term: 'Agent',
    category: 'IA & Méthode',
    simpleDef: 'Une instance d’IA à qui l’on confie un métier précis, des fichiers à lire et la capacité d’agir étape par étape (créer des fichiers, tester, corriger).',
    concreteExample: 'Plutôt qu’un seul assistant qui mélange tout, on sépare : un Agent Lumière, un Agent Armes, un Agent Niveau et un Agent Juge.',
  },
  {
    term: 'Mode Auto',
    category: 'IA & Méthode',
    simpleDef: 'Option de Claude Code où l’IA enchaîne les commandes et les créations de fichiers sans vous demander « Autoriser ? » à chaque clic.',
    concreteExample: 'Très rapide sur un dossier isolé, mais à utiliser uniquement avec un plafond budget surveillé pour éviter une envolée de tokens.',
  },
  {
    term: 'Token',
    category: 'Budget & Technique',
    simpleDef: 'L’unité de mesure de tout ce que l’IA lit et écrit (environ trois quarts d’un mot en français). Plus une conversation est longue, plus chaque message consomme de tokens.',
    concreteExample: 'Ouvrir une nouvelle session propre par tâche (méthode Nightshoal) divise souvent la consommation de tokens par 3 à 5.',
  },
  {
    term: 'Pose en A / T',
    category: '3D & Visuels',
    simpleDef: 'Manière de dessiner un personnage debout de face avec les bras écartés du corps (en forme de lettre A ou T) avant de le convertir en 3D.',
    concreteExample: 'Si les bras touchent les hanches sur l’image 2D, le convertisseur 3D soude les bras au torse et le personnage devient impossible à animer.',
  },
  {
    term: 'Mesh (Maillage 3D)',
    category: '3D & Visuels',
    simpleDef: 'La « sculpture » géométrique d’un objet 3D composée de milliers de petits triangles (polygones), avant même d’y coller de la peinture ou des animations.',
    concreteExample: 'Un fichier .glb ou .fbx contient le mesh (la forme) ainsi que sa texture (les couleurs).',
  },
  {
    term: 'Smart UV',
    category: '3D & Visuels',
    simpleDef: 'Dépliage propre à plat de la « peau » d’un objet 3D (comme un patron de couture) généré automatiquement par des outils comme Tripo P2.',
    concreteExample: 'Avec un bon Smart UV, vous donnez l’image à plat à une IA 2D pour passer une armure du bleu au rouge en 10 secondes sans refaire le modèle 3D.',
  },
  {
    term: 'Rigging',
    category: '3D & Visuels',
    simpleDef: 'Action d’installer un squelette virtuel articulé à l’intérieur d’un personnage 3D pour qu’il puisse courir, sauter ou tourner la tête.',
    concreteExample: 'Des outils gratuits comme AccuRig ou Charakuru 2.0 créent un squelette propre et évitent le défaut classique du « cou cassé ».',
  },
  {
    term: 'Foot IK (Cinématique Inverse des Pieds)',
    category: 'Moteur & Qualité',
    simpleDef: 'Réglage du moteur de jeu qui oblige automatiquement les pieds du personnage à se poser à plat sur les marches d’escalier et les pentes.',
    concreteExample: 'Sans Foot IK, un personnage qui monte une colline a un pied qui flotte dans le vide et l’autre enfoncé dans le sol.',
  },
  {
    term: 'Ambient Occlusion (AO)',
    category: 'Moteur & Qualité',
    simpleDef: 'Petites ombres douces naturelles dans les coins, sous les rebords de fenêtres et entre les objets qui donnent du relief et évitent l’aspect « plastique ».',
    concreteExample: 'Activer l’AO sur les grands murs et le sol rend immédiatement une rue 3D beaucoup plus crédible.',
  },
  {
    term: 'Greybox (Boîte grise)',
    category: 'Moteur & Qualité',
    simpleDef: 'Première version jouable d’un niveau faite de simples cubes et formes grises, sans aucun beau décor, pour vérifier que les distances et sauts sont agréables.',
    concreteExample: 'En Build 1, un cube gris traversable du début à la fin vaut mieux qu’une maison magnifique dans un jeu où l’on ne peut pas avancer.',
  },
  {
    term: 'Build',
    category: 'Moteur & Qualité',
    simpleDef: 'Version assemblée et jouable de votre jeu à un instant donné (Build 1, Build 2, Build 3…).',
    concreteExample: 'On exige une Build 1 jouable en 2 à 4 heures maximum avant d’entamer les cycles de correction.',
  },
  {
    term: 'Heatmap (Carte de chaleur)',
    category: 'Moteur & Qualité',
    simpleDef: 'Carte colorée générée après le passage de bots testeurs : les zones en rouge vif indiquent les endroits où les personnages restent coincés.',
    concreteExample: '60 bots courent 2 minutes partout : un point rouge révèle instantanément une porte 10 cm trop étroite ou un trou dans le pont.',
  },
  {
    term: 'Agent Juge',
    category: 'IA & Méthode',
    simpleDef: 'Une IA séparée (ou une session vierge) qui a l’interdiction stricte de coder : elle regarde uniquement le jeu face à GAME.md et liste les 10 pires défauts par ordre de gravité.',
    concreteExample: 'Empêche l’IA développeuse de polir un lampadaire pendant que la caméra souris ou un bâtiment est cassé.',
  },
  {
    term: 'Audio en couches (Stems)',
    category: 'Moteur & Qualité',
    simpleDef: 'Musique découpée en 3 pistes synchronisées (calme, percussions de poursuite, danger maximal) qui se superposent en temps réel selon l’action.',
    concreteExample: 'Dès qu’un ennemi vous repère, la piste percussions monte en fondu sans couper la mélodie principale.',
  },
  {
    term: 'VRAM (Mémoire vidéo)',
    category: 'Budget & Technique',
    simpleDef: 'Mémoire rapide dédiée de votre carte graphique. Cruciale pour les gros moteurs 3D comme Unreal Engine 5.9 (~24 Go recommandés pour travailler confortablement).',
    concreteExample: 'Pas besoin d’acheter un PC cher : HTML5 et Godot 4 tournent sur un PC normal, et pour Unreal on peut louer une VM Cloud 24 Go à l’heure.',
  },
  {
    term: 'BYOK (Bring Your Own Key)',
    category: 'Budget & Technique',
    simpleDef: '« Apportez votre propre clé » : principe où une application locale n’impose aucun compte ni serveur tiers. Ici, Atelier Jeu IA fonctionne à 100 % sans aucune clé API.',
    concreteExample: 'Vos documents GAME.md, HOW_TO_WORK.md et vos 10 prompts sont fabriqués directement sur votre appareil, gratuitement et hors ligne.',
  },
];

export const VERIFIED_RESOURCES: ResourceLink[] = [
  {
    title: 'Vidéo de référence Higgsfield AI (méthode Tramontane)',
    url: 'https://youtu.be/ZxOz0cq-Lz4',
    group: 'Vidéos & Méthodes de référence',
    description: 'Démonstration complète des 5 questions, du pipeline 2D→3D MCP, des 60 bots et de l’Agent Juge.',
  },
  {
    title: 'Serveur Higgsfield MCP (URL du connecteur Claude)',
    url: 'https://mcp.higgsfield.ai/mcp',
    group: 'Vidéos & Méthodes de référence',
    description: 'Adresse exacte à coller dans Claude → « Customize → Connectors → + Add custom connector ».',
  },
  {
    title: 'Chaîne YouTube Stefan 3D AI',
    url: 'https://www.youtube.com/@stefan_3d_ai',
    group: 'Vidéos & Méthodes de référence',
    description: 'Retours chiffrés honnêtes sur Unity/Unreal, Tripo P2 Smart UV, VM Cloud et workflows multi-agents.',
  },
  {
    title: 'Top3D.ai — Répertoire comparatif d’outils 3D IA',
    url: 'https://top3d.ai',
    group: 'Vidéos & Méthodes de référence',
    description: 'Comparatifs actualisés des générateurs 3D IA (Tripo, Meshy, Hunyuan, rigging).',
  },
  {
    title: 'Learn3D.ai — Formations création 3D & IA',
    url: 'https://www.learn3d.ai/',
    group: 'Vidéos & Méthodes de référence',
    description: 'Ressources structurées pour progresser en assemblage Blender, textures et moteurs 3D.',
  },
  {
    title: 'Godot Engine 4 (100 % gratuit & open-source)',
    url: 'https://godotengine.org',
    group: 'Moteurs & Création 3D gratuits',
    description: 'Moteur léger, libre et sans royalties, excellent pour les jeux indés 2D et 3D guidés par l’IA.',
  },
  {
    title: 'Blender (modélisation 3D gratuite)',
    url: 'https://www.blender.org',
    group: 'Moteurs & Création 3D gratuits',
    description: 'Indispensable pour assembler des pièces 3D, vérifier les échelles ou utiliser Blender MCP.',
  },
  {
    title: 'Unreal Engine (gratuit jusqu’à 1 M$ de revenus)',
    url: 'https://www.unrealengine.com',
    group: 'Moteurs & Création 3D gratuits',
    description: 'Moteur 3D cinéma avec scripting Python natif pour agents IA et animations avancées.',
  },
  {
    title: 'Unity (plan Personal gratuit)',
    url: 'https://unity.com',
    group: 'Moteurs & Création 3D gratuits',
    description: 'Moteur polyvalent 2D/3D très bien documenté pour le code C# assisté par IA.',
  },
  {
    title: 'Charakuru 2.0 sur GitHub (rigging anime gratuit)',
    url: 'https://github.com/nanocle/Charakuru',
    group: 'Moteurs & Création 3D gratuits',
    description: 'Outil open-source gratuit pour obtenir un squelette propre sur des personnages stylisés ou anime.',
  },
  {
    title: 'Kenney.nl (objets 2D/3D libres CC0)',
    url: 'https://kenney.nl/assets',
    group: 'Ressources & Publication',
    description: 'Des milliers de modèles, tuiles et icônes gratuits sans contrainte pour prototyper immédiatement.',
  },
  {
    title: 'Freesound.org (bruitages gratuits)',
    url: 'https://freesound.org',
    group: 'Ressources & Publication',
    description: 'Immense base communautaire de bruitages réels (filtrer par licence « Creative Commons 0 »).',
  },
  {
    title: 'Itch.io (publier son jeu gratuitement)',
    url: 'https://itch.io',
    group: 'Ressources & Publication',
    description: 'Plateforme idéale pour partager gratuitement votre jeu web HTML5, Godot ou Windows/Mac.',
  },
];
