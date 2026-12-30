import { ProfileId, StackSelection } from '../types';

export interface ProfilePreset {
  id: ProfileId;
  number: string;
  title: string;
  budgetLabel: string;
  timeLabel: string;
  hardwareLabel: string;
  inspirationTitle: string;
  inspirationDesc: string;
  stackSummary: string;
  idealFor: string;
  defaultStack: StackSelection;
  warningBox?: {
    title: string;
    totalLine: string;
    breakdown: { label: string; amount: string }[];
    stefanComparison: string;
  };
}

export interface BrickOption {
  id: string;
  name: string;
  cost: string;
  difficulty: 'Débutant' | 'Intermédiaire' | 'Avancé';
  strengths: string;
  limits: string;
}

export interface BrickCategory {
  key: keyof StackSelection;
  number: string;
  title: string;
  subtitle: string;
  options: BrickOption[];
}

export const REAL_PROFILES: ProfilePreset[] = [
  {
    id: 'web-2dhd',
    number: '01',
    title: '100 % Code Navigateur / 2D-HD',
    budgetLabel: '0 € à 20 € / mois',
    timeLabel: '1er prototype en moins d’1 journée',
    hardwareLabel: 'N’importe quel PC, Mac ou tablette',
    inspirationTitle: 'Dioramas 2D-HD / 2.5D en pixel-art générés par code',
    inspirationDesc:
      'Chaque décor, éclairage et personnage est décrit directement dans le code (poids total ~3,5 Mo, jouable dans un simple navigateur web, souvent avec un éditeur de niveaux intégré). Zéro installation lourde.',
    stackSummary: 'Gemini (AI Studio / CLI) ou Claude Pro + HTML5 / Canvas / Phaser ou Three.js + Suno / Freesound',
    idealFor: 'Débuter aujourd’hui sans rien installer et obtenir un lien jouable à partager tout de suite.',
    defaultStack: {
      brain: 'gemini-cli',
      judge: 'same-clean-session',
      images2d: 'google-imagen',
      assets3d: 'kenney-sketchfab',
      engine: 'html5-web',
      audio: 'freesound',
      hardware: 'local-pc',
    },
  },
  {
    id: 'blender-mcp',
    number: '02',
    title: 'Blender MCP Pur (Zéro IA 3D payante)',
    budgetLabel: '20 € à 100 € au total',
    timeLabel: 'Démo complète en ~2 semaines',
    hardwareLabel: 'PC ou Mac de milieu de gamme',
    inspirationTitle: 'Simulateur cozy 3D « I Just Wanted to Fish » (publié sur Steam en 2 semaines)',
    inspirationDesc:
      'Claude pilote directement Blender via Blender MCP pour modéliser les objets 3D en Python procédural, sans dépenser un centime dans un générateur d’images ou de modèles 3D payant.',
    stackSummary: 'Claude Code (Pro ou Max) + Blender MCP + Blender (gratuit) + Godot 4 ou Unity',
    idealFor: 'Créer un vrai jeu 3D stylisé / low-poly en maîtrisant ses coûts au maximum.',
    defaultStack: {
      brain: 'claude-code',
      judge: 'same-clean-session',
      images2d: 'leonardo-free',
      assets3d: 'blender-mcp',
      engine: 'godot4',
      audio: 'freesound',
      hardware: 'local-pc',
    },
  },
  {
    id: 'indie-godot',
    number: '03',
    title: 'Indé Économe sur Godot 4',
    budgetLabel: '20 € à 150 € sur plusieurs semaines',
    timeLabel: 'Projet complet en 6 à 11 semaines',
    hardwareLabel: 'PC/Mac classique (Godot est très léger)',
    inspirationTitle: 'Jeu d’exploration et de pêche 3D « Nightshoal » (11 semaines)',
    inspirationDesc:
      'Économie drastique de tokens grâce à une session dédiée par tâche et un routage d’effort (modèle puissant pour l’architecture, modèle léger pour les tâches simples), en mixant Tripo 3D pour les pièces maîtresses et du procédural pour les petits objets.',
    stackSummary: 'Claude Code ou Cursor + Godot 4 + Tripo3D (crédits gratuits) / Meshy + Blender',
    idealFor: 'Construire un vrai jeu indé solide à son rythme sans acheter de carte graphique coûteuse.',
    defaultStack: {
      brain: 'claude-code',
      judge: 'gemini-vision',
      images2d: 'google-imagen',
      assets3d: 'tripo-p2',
      engine: 'godot4',
      audio: 'suno-udio',
      hardware: 'local-pc',
    },
  },
  {
    id: 'stefan-3d',
    number: '04',
    title: 'Créateur 3D Hybride (Méthode Stefan 3D AI)',
    budgetLabel: '100 € à 400 €',
    timeLabel: '1 à 4 semaines pour un prototype 3D ambitieux',
    hardwareLabel: 'PC dédié ou VM Cloud GPU 24 Go VRAM ponctuelle',
    inspirationTitle: 'Prototypes 3D Unity / Unreal 5.9, Tripo P2 Smart UV & rigging propre',
    inspirationDesc:
      'Assemblage propre dans Blender, Tripo P2 + Smart UV (retouche de texture UV via Nano Banana / GPT Image pour décliner des factions en 10 s), rigging propre (AccuRig ou Charakuru 2.0 gratuit sur GitHub), et location ponctuelle d’une VM Cloud NVIDIA L4 24 Go sur Google Cloud (astuce : 300 $ de crédit offerts aux nouveaux comptes). Toujours privilégier les abonnements IA fixes plutôt que l’API au token (5 à 10× plus chère).',
    stackSummary: 'Claude Code + GPT/Gemini en critique + Higgsfield MCP ou Tripo P2 + Blender + Unreal 5.9 / Unity + AccuRig / Charakuru 2.0',
    idealFor: 'Viser un rendu 3D impressionnant tout en gardant un budget maîtrisé grâce aux abonnements fixes.',
    defaultStack: {
      brain: 'claude-code',
      judge: 'gpt-astra',
      images2d: 'higgsfield-2d',
      assets3d: 'tripo-p2',
      engine: 'unity',
      audio: 'suno-udio',
      hardware: 'gcp-l4',
    },
  },
  {
    id: 'studio-multiagent',
    number: '05',
    title: 'Studio Multi-Agents & Ferme GPU',
    budgetLabel: '500 € à 5 000 €+',
    timeLabel: '12 h chrono (~30 min d’intervention humaine active)',
    hardwareLabel: '8 à 12 GPU Cloud NVIDIA RTX PRO 6000 (~98 crédits/h)',
    inspirationTitle: 'Méthode extrême « Tramontane » (Higgsfield MCP + 25 agents Claude Opus 5.6)',
    inspirationDesc:
      '25 agents Claude Opus 5.6 en mode Auto pilotent Higgsfield MCP, 87 modèles 3D, Unreal Engine 5.9 + Blender, 60 bots testeurs avec heatmap et un Agent Juge en boucle fermée.',
    stackSummary: 'Claude Code (Opus multi-agents) + Agent Juge dédié + Higgsfield MCP + Unreal Engine 5.9 + GPU Cloud RTX PRO 6000',
    idealFor: 'Comprendre la frontière actuelle de la production automatisée — déconseillé pour un premier essai à petit budget.',
    defaultStack: {
      brain: 'claude-code',
      judge: 'gpt-astra',
      images2d: 'higgsfield-2d',
      assets3d: 'higgsfield-3d',
      engine: 'unreal59',
      audio: 'higgsfield-audio',
      hardware: 'higgsfield-gpu',
    },
    warningBox: {
      title: 'Avertissement honnête — Facture réelle de la démo Tramontane (12 h)',
      totalLine: '5 112 $ au total pour une démo jouable en 12 heures',
      breakdown: [
        { label: 'Tokens Claude (10,12 milliards de tokens en mode Auto)', amount: '3 913 $' },
        { label: 'Génération images, 3D (87 modèles), vidéos-tests, sons & musique', amount: '686 $' },
        { label: 'Location GPU Cloud (69 h cumulées de cartes RTX PRO 6000)', amount: '436 $' },
        { label: 'Intérieurs détaillés visibles par les fenêtres des maisons', amount: '76 $' },
      ],
      stefanComparison:
        'Comparaison Stefan 3D AI : sur son projet de MMO, le coût au tarif API brut atteignait ~21 000 $, ramené à ~4 000 $ réels en combinant abonnements fixes et location ponctuelle de VM Cloud.',
    },
  },
];

export const BRICK_CATEGORIES: BrickCategory[] = [
  {
    key: 'brain',
    number: '1',
    title: 'Cerveau & Code (Agent principal)',
    subtitle: 'L’IA qui lit GAME.md, organise les dossiers et écrit le code du jeu.',
    options: [
      {
        id: 'claude-code',
        name: 'Claude Code (Opus / Sonnet)',
        cost: '20 € à 200 € / mois (abo)',
        difficulty: 'Intermédiaire',
        strengths: 'Référence pour piloter des dossiers entiers, MCP (Higgsfield, Blender) et tâches longues.',
        limits: 'En mode API sans plafond, la facture grimpe vite. Privilégier un abonnement fixe.',
      },
      {
        id: 'cursor',
        name: 'Cursor',
        cost: '0 € (essai) à 20 € / mois',
        difficulty: 'Débutant',
        strengths: 'Éditeur visuel familier, permet de choisir entre Claude, GPT ou Gemini selon la tâche.',
        limits: 'Moins autonome que Claude Code pour orchestrer de gros lots MCP sans supervision.',
      },
      {
        id: 'gemini-cli',
        name: 'Gemini CLI / Google AI Studio',
        cost: 'Gratuit (quotas généreux) à 20 € / mois',
        difficulty: 'Débutant',
        strengths: 'Idéal pour démarrer à 0 €, très grande fenêtre de contexte, excellent en web 2D/3D.',
        limits: 'Écosystème MCP jeu vidéo 3D un peu moins documenté que Claude Code.',
      },
      {
        id: 'codex-gpt',
        name: 'Codex (GPT)',
        cost: '20 € à 200 € / mois',
        difficulty: 'Intermédiaire',
        strengths: 'Très solide sur le débogage algorithmique, C# (Unity) et architecture logique.',
        limits: 'Consomme vite ses quotas sur de gros dépôts multi-fichiers.',
      },
      {
        id: 'windsurf',
        name: 'Windsurf',
        cost: '0 € à 15 € / mois',
        difficulty: 'Débutant',
        strengths: 'Tarif doux, flux Cascade guidé et rassurant pour les débutants.',
        limits: 'Moins adapté aux pipelines multi-agents Unreal Engine complexes.',
      },
      {
        id: 'mistral-le-chat',
        name: 'Mistral Le Chat',
        cost: '0 € à 15 € / mois',
        difficulty: 'Débutant',
        strengths: 'Français impeccable, rapide pour rédiger le lore, les dialogues et petits scripts web.',
        limits: 'Ne remplace pas encore un agent terminal complet pour piloter Unreal ou Godot.',
      },
    ],
  },
  {
    key: 'judge',
    number: '2',
    title: 'Second Avis / Agent Juge (recommandé)',
    subtitle: 'Un regard neuf qui ne code jamais et relève uniquement les 10 pires défauts.',
    options: [
      {
        id: 'same-clean-session',
        name: 'Même IA dans une session vierge',
        cost: 'Inclus (0 € en plus)',
        difficulty: 'Débutant',
        strengths: 'Aucun outil supplémentaire : ouvrir une nouvelle discussion efface ses biais.',
        limits: 'Garde parfois les mêmes angles morts esthétiques que l’agent principal.',
      },
      {
        id: 'gpt-astra',
        name: 'GPT (Astra / Vision)',
        cost: '0 € à 20 € / mois',
        difficulty: 'Débutant',
        strengths: 'Très direct et analytique pour critiquer des captures d’écran ou une logique bloquée.',
        limits: 'Demande de copier-coller les captures manuellement hors pipeline automatisé.',
      },
      {
        id: 'gemini-vision',
        name: 'Gemini Vision',
        cost: 'Gratuit à 20 € / mois',
        difficulty: 'Débutant',
        strengths: 'Lit très bien de courtes vidéos de gameplay (MP4) pour repérer bugs de caméra et lumière.',
        limits: 'Bien lui préciser la règle stricte du « Top 10 des pires défauts » sinon il reste trop gentil.',
      },
      {
        id: 'human-guided',
        name: 'Relecture humaine guidée',
        cost: '0 €',
        difficulty: 'Débutant',
        strengths: 'Ton propre œil de joueur reste le juge suprême du plaisir manette/souris en main.',
        limits: 'Nécessite d’utiliser notre checklist qualité pour ne pas oublier éclairage et collisions.',
      },
    ],
  },
  {
    key: 'images2d',
    number: '3',
    title: 'Images Conceptuelles (2D)',
    subtitle: 'Peindre l’ambiance et les fiches personnages avant toute 3D ou code.',
    options: [
      {
        id: 'higgsfield-2d',
        name: 'Higgsfield MCP (Nano Banana 3 / GPT Image / Cream Pro)',
        cost: 'Crédits Higgsfield (~10 € à 100 €+)',
        difficulty: 'Intermédiaire',
        strengths: 'Piloté directement par Claude Code, idéal pour générer 12 concepts cohérents et retoucher les UVs.',
        limits: 'Facturation aux crédits : toujours tester sur 1 image avant de lancer un lot.',
      },
      {
        id: 'google-imagen',
        name: 'Google AI Studio (Imagen)',
        cost: 'Gratuit (quotas) / faible coût',
        difficulty: 'Débutant',
        strengths: 'Très bonne compréhension des consignes détaillées (pose en A, fond gris uni).',
        limits: 'Enregistrement manuel des images dans votre dossier concepts/.',
      },
      {
        id: 'leonardo-free',
        name: 'Leonardo AI (crédits gratuits quotidiens)',
        cost: '0 € / jour (jetons renouvelés)',
        difficulty: 'Débutant',
        strengths: 'Interface simple, excellent pour les styles illustrés, cosy et fantasy.',
        limits: 'Quota quotidien limité si vous voulez 40 variations le même jour.',
      },
      {
        id: 'flux-local',
        name: 'Flux en local (PC GPU)',
        cost: '0 € (électricité uniquement)',
        difficulty: 'Avancé',
        strengths: 'Illimité, privé et gratuit une fois installé sur une carte graphique dédiée.',
        limits: 'Exige 12 à 24 Go de VRAM et une installation technique préalable.',
      },
    ],
  },
  {
    key: 'assets3d',
    number: '4',
    title: 'Génération & Rigging 3D',
    subtitle: 'Transformer les images 2D en vrais modèles 3D propres et animables.',
    options: [
      {
        id: 'higgsfield-3d',
        name: 'Higgsfield MCP (Tripo H3.1 + Meshy + Hunyuan)',
        cost: 'Crédits Higgsfield',
        difficulty: 'Intermédiaire',
        strengths: 'Tout-en-un piloté par l’agent : conversion 3D, téléchargement et rangement auto dans MODELS/.',
        limits: 'Coût cumulé rapide si l’on génère 80+ objets sans filtrer.',
      },
      {
        id: 'tripo-p2',
        name: 'Tripo3D P2 (avec Smart UV)',
        cost: 'Crédits gratuits de départ puis ~20 €/mois',
        difficulty: 'Intermédiaire',
        strengths: 'Excellente géométrie et Smart UV propre permettant de changer les couleurs d’armures en 2D.',
        limits: 'Les personnages complexes demandent un passage par AccuRig ou Blender.',
      },
      {
        id: 'meshy',
        name: 'Meshy',
        cost: 'Offre gratuite limitée puis ~20 €/mois',
        difficulty: 'Débutant',
        strengths: 'Interface web très accessible avec rigging basique intégré en un clic.',
        limits: 'Textures parfois trop brillantes (aspect plastique) à corriger dans le moteur.',
      },
      {
        id: 'blender-mcp',
        name: 'Blender MCP (100 % procédural gratuit)',
        cost: '0 € (open-source)',
        difficulty: 'Intermédiaire',
        strengths: 'Zéro crédit 3D payant : Claude construit directement vos maisons, arbres et objets dans Blender.',
        limits: 'Convient aux styles low-poly, stylisés ou diorama ; moins adapté au photoréalisme.',
      },
      {
        id: 'charakuru-accurig',
        name: 'Charakuru 2.0 (GitHub) + AccuRig',
        cost: '0 € (gratuits)',
        difficulty: 'Intermédiaire',
        strengths: 'Rigging propre gratuit (Charakuru 2.0 spécial anime, AccuRig généraliste) : évite les « cous cassés ».',
        limits: 'Sont des outils de squelette/rigging : se combinent avec Tripo, Meshy ou Blender.',
      },
      {
        id: 'kenney-sketchfab',
        name: 'Kenney.nl / Sketchfab (bibliothèques libres)',
        cost: '0 € (CC0 / licences libres)',
        difficulty: 'Débutant',
        strengths: 'Des milliers d’objets propres, déjà optimisés et prêts à l’emploi immédiatement.',
        limits: 'Moins unique que des objets sur mesure ; idéal pour les décors secondaires.',
      },
    ],
  },
  {
    key: 'engine',
    number: '5',
    title: 'Moteur de Jeu',
    subtitle: 'L’atelier où l’on assemble carte, physique, lumière et commandes.',
    options: [
      {
        id: 'html5-web',
        name: 'HTML5 / Phaser / Three.js',
        cost: '0 € (zéro installation)',
        difficulty: 'Débutant',
        strengths: 'Tourne dans le navigateur sur tout ordinateur, partage immédiat par simple lien web.',
        limits: 'Moins adapté aux mondes 3D lourds de type AAA avec éclairage dynamique complexe.',
      },
      {
        id: 'godot4',
        name: 'Godot 4',
        cost: '0 € (100 % open-source, zéro royalties)',
        difficulty: 'Débutant',
        strengths: 'Très léger (~100 Mo), fichiers texte faciles à lire/modifier par les IA, super en 2D et 3D indé.',
        limits: 'Rendu 3D réaliste un cran en dessous d’Unreal Engine 5.9 sans réglages manuels.',
      },
      {
        id: 'unity',
        name: 'Unity',
        cost: '0 € (plan Personal gratuit)',
        difficulty: 'Intermédiaire',
        strengths: 'Très polyvalent 2D/3D, immense documentation et souvent plus simple à piloter par IA selon Stefan.',
        limits: 'Installation plus lourde que Godot (~5 à 10 Go) et gestion des pipelines de rendu.',
      },
      {
        id: 'unreal59',
        name: 'Unreal Engine 5.9',
        cost: '0 € jusqu’à 1 M$ de revenus',
        difficulty: 'Avancé',
        strengths: 'Rendu cinéma, scripts Python natifs pour agents IA + animations Kimodo intégrées.',
        limits: 'Très gourmand : ~24 Go de VRAM recommandés pour un travail fluide (ou VM Cloud).',
      },
      {
        id: 'gdevelop',
        name: 'GDevelop',
        cost: '0 € (open-source, options cloud)',
        difficulty: 'Débutant',
        strengths: 'Approche visuelle sans code pour comprendre facilement les règles et événements.',
        limits: 'Moins adapté au pilotage automatique par Claude Code que Godot ou HTML5.',
      },
    ],
  },
  {
    key: 'audio',
    number: '6a',
    title: 'Audio & Musique en couches',
    subtitle: 'Bruitages d’impact et 3 couches musicales (calme, poursuite, danger).',
    options: [
      {
        id: 'higgsfield-audio',
        name: 'Higgsfield Audio',
        cost: 'Crédits Higgsfield',
        difficulty: 'Intermédiaire',
        strengths: 'Généré et classé directement dans audio/ par l’agent MCP pendant la production.',
        limits: 'Consomme des crédits ; penser à vérifier le bouclage propre des pistes.',
      },
      {
        id: 'suno-udio',
        name: 'Suno / Udio (musique en couches)',
        cost: '0 € (essai) à 10 € / mois',
        difficulty: 'Débutant',
        strengths: 'Permet de créer des thèmes originaux et d’en extraire les pistes (stems) pour l’intensité.',
        limits: 'Pour un usage commercial, vérifier l’abonnement payant donnant les droits d’exploitation.',
      },
      {
        id: 'freesound',
        name: 'Freesound.org (bruitages gratuits)',
        cost: '0 € (CC0 / Creative Commons)',
        difficulty: 'Débutant',
        strengths: 'Énorme bibliothèque de vrais bruits (pas dans la neige, cloches, verre brisé, vent).',
        limits: 'Téléchargement manuel et vérification rapide de la licence CC0.',
      },
    ],
  },
  {
    key: 'hardware',
    number: '6b',
    title: 'Matériel & Puissance GPU',
    subtitle: 'Où tourne le moteur de jeu pendant la fabrication.',
    options: [
      {
        id: 'local-pc',
        name: 'Mon PC / Mac local',
        cost: '0 €',
        difficulty: 'Débutant',
        strengths: 'Aucune facture horaire, parfait pour HTML5, GDevelop, Godot 4, Blender léger et petits projets Unity.',
        limits: 'Insuffisant si vous lancez Unreal Engine 5.9 + plusieurs agents IA en simultané.',
      },
      {
        id: 'gcp-l4',
        name: 'Google Cloud VM (NVIDIA L4 — 24 Go VRAM)',
        cost: '~0,80 € à 1,20 € / h (300 $ offerts aux nouveaux comptes)',
        difficulty: 'Intermédiaire',
        strengths: 'Louée uniquement quand vous travaillez : évite d’acheter un PC à 3 000 €.',
        limits: 'TOUJOURS éteindre la VM en fin de session pour stopper la facturation !',
      },
      {
        id: 'runpod-vast',
        name: 'RunPod / Vast.ai',
        cost: '~0,40 € à 1,50 € / h selon carte',
        difficulty: 'Avancé',
        strengths: 'Location à la minute très compétitive pour faire tourner Flux local ou des rendus lourds.',
        limits: 'Interface plus technique (Linux / conteneurs).',
      },
      {
        id: 'higgsfield-gpu',
        name: 'Higgsfield Cloud GPU (RTX PRO 6000)',
        cost: '~98 crédits / heure par GPU',
        difficulty: 'Avancé',
        strengths: 'Permet de louer 8 à 12 GPU en parallèle pour que 25 agents ne fassent jamais la queue.',
        limits: 'Budget studio (plusieurs centaines d’euros la journée). Surveiller strictement le plafond.',
      },
    ],
  },
];

export function getOptionById(categoryKey: keyof StackSelection, id: string): BrickOption {
  const cat = BRICK_CATEGORIES.find((c) => c.key === categoryKey);
  if (!cat) {
    return {
      id,
      name: id,
      cost: '',
      difficulty: 'Débutant',
      strengths: '',
      limits: '',
    };
  }
  return cat.options.find((o) => o.id === id) || cat.options[0];
}
