export type TabId = 'parcours' | 'questions' | 'guide' | 'documents' | 'budget' | 'glossaire';

export type ProfileId =
  | 'web-2dhd'
  | 'blender-mcp'
  | 'indie-godot'
  | 'stefan-3d'
  | 'studio-multiagent';

export interface StackSelection {
  brain: string;
  judge: string;
  images2d: string;
  assets3d: string;
  engine: string;
  audio: string;
  hardware: string;
}

export interface OpenZonesConfig {
  gameTitle: boolean;
  hudHealthDesign: boolean;
  secretWeapon: boolean;
  bonusEnemies: boolean;
  dynamicWeather: boolean;
}

export interface QuestionsState {
  projectName: string;
  // Q1 — Où suis-je ?
  q1PlaceEra: string;
  q1WeatherMood: string;
  q1BeforeDrama: string;
  q1ColorContrast: string;
  q1OpenZone: boolean;
  // Q2 — Qu'est-ce qui me fonce dessus ?
  q2Enemies: string;
  q2HumanDetail: string;
  q2SortingRule: string;
  q2OpenZone: boolean;
  // Q3 — Qu'est-ce que je fais face à ça ?
  q3Weapon1: string;
  q3Weapon2: string;
  q3KeyMove: string;
  q3OpenZone: boolean;
  // Q4 — Qui suis-je ?
  q4PlayerRole: string;
  q4FirstSecondHook: string;
  q4OpenZone: boolean;
  // Q5 — Où est-ce que ça se termine ?
  q5VisualLandmark: string;
  q5RouteSteps: string[];
  q5OpenZone: boolean;
  // Carte 6 — Zones ouvertes & Objets clés
  openZones: OpenZonesConfig;
  heroAssets: string[];
}

export interface SimulatorState {
  gameFormat: 0 | 1 | 2; // 0: 2D/2.5D web, 1: Prototype 3D 1 niveau, 2: Jeu 3D multi-zones
  assetMethod: 0 | 1 | 2; // 0: Code/Blender MCP gratuit, 1: Hybride Tripo/Meshy, 2: Gros lot 50-100+
  aiStrategy: 0 | 1 | 2; // 0: 1 abo fixe / gratuit, 1: 2-3 abonnements, 2: API multi-agents
  hardwareTier: 0 | 1 | 2; // 0: PC/Mac local, 1: VM Cloud 24 Go, 2: Ferme multi-GPU
}

export interface AtelierState {
  version: number;
  selectedProfileId: ProfileId;
  stack: StackSelection;
  questions: QuestionsState;
  completedSteps: Record<string, boolean>;
  completedStefanRules: Record<string, boolean>;
  completedPolishChecks: Record<string, boolean>;
  simulator: SimulatorState;
}
