/** Identifiants stables : l'ordre suit celui des fichiers de langue (opts, profiles, links…). */
export const CATS = [
  ['brain', ['claude-code', 'cursor', 'gemini-cli', 'codex-gpt', 'windsurf', 'mistral-le-chat']],
  ['judge', ['same-clean-session', 'gpt-astra', 'gemini-vision', 'human-guided']],
  ['images2d', ['higgsfield-2d', 'google-imagen', 'leonardo-free', 'flux-local']],
  ['assets3d', ['higgsfield-3d', 'tripo-p2', 'meshy', 'blender-mcp', 'charakuru-accurig', 'kenney-sketchfab']],
  ['engine', ['html5-web', 'godot4', 'unity', 'unreal59', 'gdevelop']],
  ['audio', ['higgsfield-audio', 'suno-udio', 'freesound']],
  ['hardware', ['local-pc', 'gcp-l4', 'runpod-vast', 'higgsfield-gpu']],
] as const;
export type Cat = (typeof CATS)[number][0];
const flat = CATS.flatMap(([c, ids]) => ids.map((id) => `${c}/${id}`));
export const optIndex = (c: Cat, id: string) => Math.max(flat.indexOf(`${c}/${id}`), flat.findIndex((x) => x.startsWith(`${c}/`)));

const st = (a: string) => Object.fromEntries(a.split(' ').map((id, i) => [CATS[i][0], id])) as Record<Cat, string>;
export const PROFILE_IDS = ['web-2dhd', 'blender-mcp', 'indie-godot', 'stefan-3d', 'studio-multiagent'];
export const STACKS = [
  st('gemini-cli same-clean-session google-imagen kenney-sketchfab html5-web freesound local-pc'),
  st('claude-code same-clean-session leonardo-free blender-mcp godot4 freesound local-pc'),
  st('claude-code gemini-vision google-imagen tripo-p2 godot4 suno-udio local-pc'),
  st('claude-code gpt-astra higgsfield-2d tripo-p2 unity suno-udio gcp-l4'),
  st('claude-code gpt-astra higgsfield-2d higgsfield-3d unreal59 higgsfield-audio higgsfield-gpu'),
];
/** Niveau de difficulté de chaque outil (0 débutant, 1 intermédiaire, 2 avancé), dans l'ordre d'opts. */
export const LEVELS = '10010000001002110110001201000122'.split('').map(Number);
/** Champs des 13 réponses rangés par question. */
export const FIELDS = [[0, 1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11], [12]];
/** Prompts (0 = P1) et outils utiles à chaque étape. */
export const STEP_PROMPTS = [[], [], [0], [1, 2, 3, 4, 5], [6], [7, 9], [], [8], []];
export const STEP_TOOLS = [[], [10], [], [0, 2], [3], [5, 6, 1, 4], [], [7, 8, 10], [11, 9]];
/** Groupes de l'onglet Outils. */
export const TOOL_GROUPS = [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9, 10], [11]];
export const TERM_CAT = [0, 0, 0, 3, 1, 1, 1, 1, 2, 2, 2, 2, 2, 0, 2, 3, 3];
export const LINKS: [string, number][] = [
  ['https://youtu.be/ZxOz0cq-Lz4', 0], ['https://www.youtube.com/@stefan_3d_ai', 0], ['https://top3d.ai', 0], ['https://www.learn3d.ai/', 0],
  ['https://godotengine.org', 1], ['https://www.blender.org', 1], ['https://www.unrealengine.com', 1], ['https://unity.com', 1], ['https://github.com/nanocle/Charakuru', 1],
  ['https://kenney.nl/assets', 2], ['https://freesound.org', 2], ['https://itch.io', 2],
];
export const MCP_URL = 'https://mcp.higgsfield.ai/mcp';
export const DIRS = ['ennemis', 'figurants', 'batiments', 'objets_cles', 'concepts', 'audio', 'snapshots', 'builds'];
