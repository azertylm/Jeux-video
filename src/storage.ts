import { AtelierState } from './types';
import { REAL_PROFILES } from './data/profiles';

export const STORAGE_KEY = 'ab_atelier_jeu_ia_v1';

export function createDefaultState(): AtelierState {
  const defaultProfile = REAL_PROFILES[0];
  return {
    version: 1,
    selectedProfileId: defaultProfile.id,
    stack: { ...defaultProfile.defaultStack },
    questions: {
      projectName: '',
      q1PlaceEra: '',
      q1WeatherMood: '',
      q1BeforeDrama: '',
      q1ColorContrast: '',
      q1OpenZone: false,
      q2Enemies: '',
      q2HumanDetail: '',
      q2SortingRule: '',
      q2OpenZone: false,
      q3Weapon1: '',
      q3Weapon2: '',
      q3KeyMove: '',
      q3OpenZone: false,
      q4PlayerRole: '',
      q4FirstSecondHook: '',
      q4OpenZone: false,
      q5VisualLandmark: '',
      q5RouteSteps: [
        'Zone 1 : Le point d’arrivée',
        'Zone 2 : La rue principale',
        'Zone 3 : Le passage / la rivière',
        'Zone 4 : Le quartier industriel ou dépôt',
        'Zone 5 : La montée finale',
        'Zone 6 : Le repère final',
      ],
      q5OpenZone: false,
      openZones: {
        gameTitle: true,
        hudHealthDesign: true,
        secretWeapon: false,
        bonusEnemies: true,
        dynamicWeather: true,
      },
      heroAssets: [
        'Arme ou outil principal du joueur',
        'Arme ou outil secondaire',
        'Le bâtiment final (repère visible de partout)',
        'Un objet insolite propre à l’univers',
      ],
    },
    completedSteps: {},
    completedStefanRules: {},
    completedPolishChecks: {},
    simulator: {
      gameFormat: 0,
      assetMethod: 0,
      aiStrategy: 0,
      hardwareTier: 0,
    },
  };
}

export function loadState(): AtelierState {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AtelierState>;
    return {
      ...fallback,
      ...parsed,
      stack: { ...fallback.stack, ...(parsed.stack || {}) },
      questions: {
        ...fallback.questions,
        ...(parsed.questions || {}),
        openZones: {
          ...fallback.questions.openZones,
          ...(parsed.questions?.openZones || {}),
        },
        q5RouteSteps:
          Array.isArray(parsed.questions?.q5RouteSteps) && parsed.questions.q5RouteSteps.length === 6
            ? parsed.questions.q5RouteSteps
            : fallback.questions.q5RouteSteps,
        heroAssets:
          Array.isArray(parsed.questions?.heroAssets) && parsed.questions.heroAssets.length > 0
            ? parsed.questions.heroAssets
            : fallback.questions.heroAssets,
      },
      completedSteps: parsed.completedSteps || {},
      completedStefanRules: parsed.completedStefanRules || {},
      completedPolishChecks: parsed.completedPolishChecks || {},
      simulator: { ...fallback.simulator, ...(parsed.simulator || {}) },
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AtelierState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
