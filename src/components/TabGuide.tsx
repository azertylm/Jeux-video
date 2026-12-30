import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Volume2,
  VolumeX,
  Copy,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Wrench,
  Sparkles,
  Check,
} from 'lucide-react';
import { AtelierState } from '../types';
import { getOptionById, REAL_PROFILES } from '../data/profiles';
import { generatePrompts } from '../utils/generators';
import { copyToClipboard } from '../utils/clipboard';
import { FramingDiagrams } from './FramingDiagrams';

interface TabGuideProps {
  state: AtelierState;
  speakingId: string | null;
  onToggleStep: (stepKey: string) => void;
  onToggleStefanRule: (ruleKey: string) => void;
  onTogglePolishCheck: (checkKey: string) => void;
  onToggleRead: (id: string, text: string) => void;
  onNotify: (msg: string) => void;
  onGoDocuments: () => void;
}

const VAGUE_TO_TESTABLE = [
  {
    id: 'levels',
    title: 'Niveaux',
    vague: '« Rends les niveaux fun et variés. »',
    testable:
      '« Dans chaque quartier : 1 élément à sauter, 1 à escalader, 1 bâtiment à traverser, 1 chemin alternatif et 1 point en hauteur d’où tomber. »',
  },
  {
    id: 'graphics',
    title: 'Graphismes',
    vague: '« Fais de beaux graphismes réalistes. »',
    testable:
      '« Aucune ombre totalement noire (détails visibles à l’ombre), brouillard de profondeur au loin, routes et rivières courbes jamais en ligne droite, occlusion ambiante (AO) sur les grands murs, accessoires au sol (cailloux, buissons, panneaux lisibles). »',
  },
  {
    id: 'combat',
    title: 'Combats & Sensations',
    vague: '« Rends les combats dynamiques. »',
    testable:
      '« Chaque tir produit un recul physique mesurable, un ralenti bref (40–80 ms) sur impact critique, une réaction visuelle nette de l’ennemi touché et un son distinct. »',
  },
  {
    id: 'guidance',
    title: 'Orientation du joueur',
    vague: '« Le joueur ne doit pas se perdre. »',
    testable:
      '« Zéro flèche GPS flottante : le grand repère final est visible depuis au moins 1 point dégagé dans chacune des 6 zones, et les sorties sont éclairées par une couleur chaude contrastante. »',
  },
  {
    id: 'onboarding',
    title: 'Début de partie',
    vague: '« Explique bien comment jouer au début. »',
    testable:
      '« Aucune fenêtre de texte bloquante au lancement : le joueur bouge en moins de 3 secondes, les 4 touches clés restent affichées discrètement en bas d’écran et le premier obstacle apprend la mécanique sans discours. »',
  },
];

const STEFAN_10_RULES = [
  {
    key: 'r1',
    num: '01',
    title: 'Découpage par rôles & dossiers (1 Agent = 1 Métier)',
    body: 'Éviter qu’une seule IA mélange tout : séparer Météo/Lumière, Armes/Physique, Ennemis/Destruction, Niveau/Carte, Audio, UI et Intégration. En mode solo/indé : ouvrir 1 session vierge séparée par métier !',
  },
  {
    key: 'r2',
    num: '02',
    title: 'Routage des modèles par effort (Économie de tokens)',
    body: 'Confier l’architecture globale et le chef d’orchestre au modèle le plus fort, et déléguer les sous-tâches simples (UI, renommage, petits scripts, retouches textures) à un modèle léger ou une session courte.',
  },
  {
    key: 'r3',
    num: '03',
    title: 'Peindre 12 images de référence AVANT de coder',
    body: 'Générer 6 à 12 images cibles du jeu fini (~9 crédits) dans MODELS/concepts/ pour que tous les agents (ou toutes tes sessions) visent exactement la même direction artistique.',
  },
  {
    key: 'r4',
    num: '04',
    title: 'Prototyper les animations & destructions en VIDÉO avant la 3D',
    body: 'Avant de coder un ennemi qui se brise ou court, générer un court clip vidéo IA (~35 crédits) depuis sa photo. Si la vidéo montre un défaut (ex. le boulanger qui se transforme en glaçons ridicules), corriger la vidéo d’abord avec un prompt en 1 phrase (ex. « Une femme court vite tout droit en relevant sa longue jupe ») puis s’en servir de référence 3D.',
  },
  {
    key: 'r5',
    num: '05',
    title: 'Exiger une Build 1 jouable rapidement (2 à 4 h max)',
    body: 'Un parcours traversable du début à la fin même avec des mannequins de crash-test ou des cubes gris (Greybox), avant le moindre polissage visuel.',
  },
  {
    key: 'r6',
    num: '06',
    title: 'Intégrer un Panneau Admin / Debug dès le début (Astuce Stefan)',
    body: 'Une touche secrète (ex. F9) ouvrant un menu de test : téléportation vers chaque zone, déblocage instantané des armes/pouvoirs, changement d’heure (Aube / Midi / Crépuscule / Nuit), invincibilité et Mode Photo pour tester n’importe quelle zone en 10 secondes.',
  },
  {
    key: 'r7',
    num: '07',
    title: 'Instantanés de progression (Snapshots)',
    body: 'Demander à l’IA de sauvegarder automatiquement des captures d’écran + un mini-rapport à chaque jalon (toutes les 2 h ou tous les X % de budget) pour surveiller sans casser son élan.',
  },
  {
    key: 'r8',
    num: '08',
    title: 'Musique en couches adaptatives + Bruitages',
    body: 'Produire 3 pistes musicales synchronisées : Couche 1 (calme / exploration), Couche 2 (percussions de poursuite) et Couche 3 (danger maximal) qui s’additionnent dynamiquement en jeu.',
  },
  {
    key: 'r9',
    num: '09',
    title: 'Test de charge par 60 Bots + Carte de Chaleur (Heatmap)',
    body: 'Lancer des bots automatisés qui courent partout pendant 2 minutes en appuyant sur toutes les touches et enregistrent en rouge tous les endroits où ils restent bloqués (murs, portes trop étroites, trous).',
  },
  {
    key: 'r10',
    num: '10',
    title: 'L’Agent Juge & la Règle stricte du « Top 10 »',
    body: 'Un agent séparé (idéalement un autre modèle IA ou une session vierge) qui ne code JAMAIS. Il compare la build à GAME.md et aux 12 peintures, puis liste uniquement les 10 pires défauts du plus grave au moins grave — empêchant l’IA de polir un lampadaire pendant que la caméra ou un bâtiment est cassé.',
  },
];

const POLISH_CHECKLIST = [
  { key: 'p_shadows', label: 'Équilibre des ombres & brume lointaine : aucune zone noire illisible, profondeur douce au loin.' },
  { key: 'p_materials', label: 'Matériaux crédibles : aucun sol ni personnage trop brillant ou aspect plastique + Ambient Occlusion (AO) active.' },
  { key: 'p_organic', label: 'Routes, sentiers et décors organiques : pas de lignes trop droites, accessoires variés au sol.' },
  { key: 'p_feedback', label: 'Retours d’impact satisfaisants : recul mesurable, bref ralenti (hit-stop), particules VFX et bruitages nets.' },
  { key: 'p_ui', label: 'Écran titre clair, commandes visibles discrètement en bas d’écran et bouton Rejouer à la fin.' },
  { key: 'p_export', label: 'Export testé sur un vrai ordinateur / navigateur : publication prête sur Itch.io (gratuit), Web/GitHub Pages ou Steam.' },
];

export const TabGuide: React.FC<TabGuideProps> = ({
  state,
  speakingId,
  onToggleStep,
  onToggleStefanRule,
  onTogglePolishCheck,
  onToggleRead,
  onNotify,
  onGoDocuments,
}) => {
  const [step1Alt, setStep1Alt] = useState<'higgsfield' | 'blender' | 'manual' | 'critic'>('higgsfield');
  const [showStefan3DTips, setShowStefan3DTips] = useState(false);
  const [activeVagueId, setActiveVagueId] = useState<string>('levels');

  const profile = REAL_PROFILES.find((p) => p.id === state.selectedProfileId) || REAL_PROFILES[0];
  const brain = getOptionById('brain', state.stack.brain);
  const engine = getOptionById('engine', state.stack.engine);
  const assets3d = getOptionById('assets3d', state.stack.assets3d);
  const hardware = getOptionById('hardware', state.stack.hardware);
  const prompts = generatePrompts(state);
  const getPrompt = (id: string) => prompts.find((p) => p.id === id)!;

  const stepKeys = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
  const doneCount = stepKeys.filter((k) => state.completedSteps[k]).length;
  const pct = Math.round((doneCount / stepKeys.length) * 100);

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyToClipboard(text);
    onNotify(ok ? `${label} copié dans le presse-papiers.` : 'Copie impossible automatiquement : sélectionnez le texte manuellement.');
  };

  const renderPromptBox = (promptId: string) => {
    const p = getPrompt(promptId);
    return (
      <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-[var(--accent)] m-0">
            Prompt prêt à copier / dicter · {p.code} : {p.title}
          </p>
          <button
            type="button"
            onClick={() => handleCopy(p.content, `Prompt ${p.code}`)}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Copier {p.code}</span>
          </button>
        </div>
        <p className="text-sm font-mono-code text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-3 m-0 whitespace-pre-wrap break-words">
          {p.content}
        </p>
      </div>
    );
  };

  const renderPitfall = (text: string) => (
    <div className="rounded-xl bg-[var(--warn-bg)] border border-[var(--warn-border)] p-3.5 flex items-start gap-2.5 text-sm text-[var(--warn-text)]">
      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="m-0">
        <strong>Piège à éviter (retours Stefan &amp; Higgsfield) :</strong> {text}
      </p>
    </div>
  );

  const renderStepHeader = (
    stepKey: string,
    numLabel: string,
    title: string,
    timeEst: string,
    readAloudText: string
  ) => {
    const done = !!state.completedSteps[stepKey];
    const isReading = speakingId === stepKey;
    return (
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onToggleStep(stepKey)}
            aria-pressed={done}
            aria-label={done ? `Marquer ${numLabel} comme non terminée` : `Marquer ${numLabel} comme terminée`}
            className="min-w-[48px] min-h-[48px] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] inline-flex items-center justify-center shrink-0 cursor-pointer text-[var(--accent)]"
          >
            {done ? <CheckSquare className="w-6 h-6" aria-hidden="true" /> : <Square className="w-6 h-6" aria-hidden="true" />}
          </button>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--accent)] m-0">
              {numLabel} <span aria-hidden="true">·</span> Temps estimé : {timeEst}
              {done ? ' · Terminé' : ''}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] m-0 mt-0.5">
              {title}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggleRead(stepKey, `${numLabel}. ${title}. ${readAloudText}`)}
          aria-pressed={isReading}
          className={`min-h-[48px] px-3.5 py-2 rounded-xl border font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors ${
            isReading
              ? 'bg-[var(--ok-bg)] text-[var(--ok-text)] border-[var(--ok-border)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
          }`}
        >
          {isReading ? <VolumeX className="w-5 h-5" aria-hidden="true" /> : <Volume2 className="w-5 h-5" aria-hidden="true" />}
          <span className="whitespace-nowrap">{isReading ? 'Arrêter la lecture' : 'Écouter l’étape'}</span>
        </button>
      </div>
    );
  };

  const selectedVague = VAGUE_TO_TESTABLE.find((v) => v.id === activeVagueId) || VAGUE_TO_TESTABLE[0];

  return (
    <div className="space-y-6">
      {/* En-tête de progression */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
              Guide Pas-à-Pas (9 Étapes)
            </h1>
            <p className="text-sm text-[var(--text-muted)] m-0 mt-1">
              Adapté à ta stack : <strong>{profile.title}</strong> · {brain.name} · {engine.name}
            </p>
          </div>
          <p className="text-base font-bold font-mono-code text-[var(--accent)] m-0 tabular-nums">
            {doneCount} / 9 étapes ({pct} %)
          </p>
        </div>

        <div
          className="w-full h-3.5 rounded-full bg-[var(--bg-inset)] overflow-hidden"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progression dans les 9 étapes du guide"
        >
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-sm text-[var(--text-secondary)] m-0">
          Astuce mains libres : pose ton téléphone à côté du clavier et touche <strong>« Écouter l’étape »</strong> pour entendre les consignes pendant que tu manipules ton ordinateur.
        </p>
      </section>

      {/* ÉTAPE 0 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's0',
          'Étape 0',
          'Préparer son ordinateur & son arborescence locale (Départ zéro)',
          '15 à 30 min',
          `Crée sur ton Bureau un dossier nommé MonJeu, avec un sous-dossier MODELS contenant ennemis, figurants, batiments, objets_cles, concepts et audio. Installe les outils gratuits de ta stack : ${engine.name} et ${brain.name}. Rappel matériel : 24 gigas de VRAM sont recommandés pour Unreal Engine 5.9, mais un PC classique suffit largement avec HTML5 ou Godot 4.`
        )}

        <ol className="space-y-2.5 m-0 pl-5 text-[var(--text-secondary)]">
          <li>
            Crée un dossier neuf sur ton Bureau (ex. <code className="font-mono-code font-bold text-[var(--text-primary)]">MonJeu/</code>) pour que ton IA travaille dans un espace propre et isolé.
          </li>
          <li>
            À l’intérieur, prépare le dossier <code className="font-mono-code font-bold text-[var(--text-primary)]">MODELS/</code> et ses 6 sous-dossiers exacts :
            <pre className="mt-2 p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs sm:text-sm font-mono-code text-[var(--text-primary)] overflow-x-auto">{`MonJeu/
└── MODELS/
    ├── concepts/      (6 à 12 images cibles)
    ├── ennemis/       (menaces actives)
    ├── figurants/     (habitants figés / neutres)
    ├── batiments/     (maisons & structures)
    ├── objets_cles/   (armes & repère final)
    └── audio/         (musiques 3 couches + sons)`}</pre>
          </li>
          <li>
            Installe les outils gratuits de ta stack actuelle : <strong>{engine.name}</strong>, <strong>{brain.name}</strong>
            {state.stack.engine !== 'html5-web' && state.stack.engine !== 'gdevelop' ? ' et Blender (gratuit)' : ''}.
          </li>
          <li>
            <strong>Rappel VRAM ({hardware.name}) :</strong> environ <strong>24 Go de VRAM</strong> sont recommandés pour faire tourner Unreal Engine 5.9 en continu. Sur un PC ou Mac classique, choisis HTML5 ou Godot 4 (0 €) ou loue ponctuellement une VM Cloud GPU à l’heure.
          </li>
        </ol>

        {renderPitfall(
          'Ne laisse jamais un agent IA travailler directement dans ton dossier « Documents » ou « Bureau » global : ouvre toujours uniquement le sous-dossier MonJeu/.'
        )}
      </article>

      {/* ÉTAPE 1 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's1',
          'Étape 1',
          'Connecter les outils (Claude Code + Higgsfield MCP ou Alternatives)',
          '10 à 20 min',
          'Dans Claude, ouvre Customize puis Connectors, clique sur + Add custom connector, nomme-le Higgsfield, colle l’adresse https://mcp.higgsfield.ai/mcp, clique sur Continue et connecte-toi avec Log in. Puis passe dans l’onglet Code et demande à Claude de lister ses outils MCP disponibles. Tu peux aussi consulter les onglets Blender MCP, Mode Manuel zéro euro ou Second Avis critique.'
        )}

        {/* Onglets intégrés Étape 1 */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Méthodes de connexion des outils">
          {(
            [
              ['higgsfield', 'Guide exact Higgsfield MCP'],
              ['blender', 'Alt. A : Blender MCP'],
              ['manual', 'Alt. B : Mode Manuel 0 €'],
              ['critic', 'Alt. C : Second Avis IA'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={step1Alt === id}
              onClick={() => setStep1Alt(id)}
              className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
                step1Alt === id
                  ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {step1Alt === 'higgsfield' && (
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-3">
            <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
              Procédure exacte : brancher Higgsfield MCP dans Claude
            </h3>
            <ol className="space-y-2 m-0 pl-5 text-[var(--text-secondary)]">
              <li>
                Ouvre Claude (<code className="font-mono-code font-bold">claude.ai</code> ou Claude Desktop) → va dans{' '}
                <strong>« Customize » → « Connectors »</strong>.
              </li>
              <li>
                Clique sur <strong>« + Add custom connector »</strong>.
              </li>
              <li>
                Nomme le connecteur : <code className="font-mono-code font-bold text-[var(--accent)]">Higgsfield</code>.
              </li>
              <li>
                Colle l’URL exacte du serveur MCP :
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] font-mono-code text-sm font-bold text-[var(--text-primary)] break-all">
                    https://mcp.higgsfield.ai/mcp
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy('https://mcp.higgsfield.ai/mcp', 'URL Higgsfield MCP')}
                    className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copier l’URL</span>
                  </button>
                </div>
              </li>
              <li>
                Clique sur <strong>« Continue »</strong>, puis connecte-toi à ton compte Higgsfield via{' '}
                <strong>« Log in »</strong>.
              </li>
              <li>
                Passe dans l’onglet <strong>« Code » (Claude Code)</strong>, choisis ton modèle et règle le mode de validation : garde la validation par étapes pour garder le contrôle, ou n’active le mode Auto que si ton plafond budget est surveillé.
              </li>
              <li>
                Teste la connexion en demandant à Claude : <em>« Liste-moi tous tes outils Higgsfield MCP disponibles (images, 3D, vidéo, audio et GPU cloud). »</em>
              </li>
            </ol>
          </div>
        )}

        {step1Alt === 'blender' && (
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5 text-[var(--text-secondary)]">
            <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
              Alternative A : Blender MCP (100 % gratuit en 3D procédurale)
            </h3>
            <ol className="space-y-2 m-0 pl-5">
              <li>Installe <strong>Blender</strong> (gratuit) et ajoute l’extension open-source <strong>Blender MCP</strong> dans « Edit » → « Preferences » → « Add-ons ».</li>
              <li>Active le panneau « BlenderMCP » dans la barre latérale droite de Blender (touche <code className="font-mono-code">N</code>) et clique sur « Connect to Claude ».</li>
              <li>Dans Claude Desktop / Claude Code, déclare le serveur local Blender MCP : Claude peut désormais construire directement tes maisons, barques et arbres dans Blender sans payer aucun crédit 3D !</li>
            </ol>
          </div>
        )}

        {step1Alt === 'manual' && (
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5 text-[var(--text-secondary)]">
            <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
              Alternative B : Mode Manuel 0 € / Indé (zéro connecteur requis)
            </h3>
            <ol className="space-y-2 m-0 pl-5">
              <li>Génère tes images 2D gratuitement sur <strong>Google AI Studio (Imagen)</strong> ou <strong>Leonardo AI</strong> (jetons quotidiens gratuits).</li>
              <li>Convertis tes pièces clés en 3D avec les crédits gratuits de <strong>Tripo3D</strong> ou <strong>Meshy</strong>, ou télécharge des modèles libres sur <strong>Kenney.nl</strong>.</li>
              <li>Glisse-dépose manuellement tes fichiers <code className="font-mono-code">.glb</code> / <code className="font-mono-code">.fbx</code> dans <code className="font-mono-code">MonJeu/MODELS/</code> : ton IA de code les lira exactement de la même façon !</li>
            </ol>
          </div>
        )}

        {step1Alt === 'critic' && (
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5 text-[var(--text-secondary)]">
            <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
              Alternative C : Connecter un second modèle IA en critique (Agent Juge)
            </h3>
            <p className="m-0">
              Ouvre simplement une fenêtre séparée de <strong>Gemini Vision</strong> ou <strong>GPT</strong> (ou une session vierge de ton IA principale). Ne lui donne jamais accès à l’écriture du code : tu lui enverras uniquement tes captures d’écran de build + le Prompt P10 pour obtenir un œil neuf impitoyable.
            </p>
          </div>
        )}

        {renderPitfall(
          'En mode Auto sans plafond, un agent qui réessaie une erreur en boucle peut brûler des dizaines de dollars en une heure. Vérifie toujours tes quotas avant de quitter l’écran.'
        )}
      </article>

      {/* ÉTAPE 2 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's2',
          'Étape 2',
          'Peindre le monde en 2D avant de coder quoi que ce soit',
          '15 à 25 min',
          'Avant d’écrire une seule ligne de code, génère l’image d’ambiance principale à partir de ta Question 1. Regarde la lumière, la météo et ton repère visuel au loin. Parle à voix haute à l’IA pour ajuster jusqu’à avoir un vrai effet waouh.'
        )}

        <p className="text-[var(--text-secondary)] m-0">
          Règle d’or de production : <strong>ne code jamais avant d’avoir validé le look de ton monde en 2D</strong>. Une image coûte quelques centimes (ou 0 €) et 20 secondes ; refaire tout un niveau 3D parce que l’ambiance ne te plaît pas coûte des heures.
        </p>

        {renderPromptBox('p1')}

        {renderPitfall(
          'Si l’image est trop sombre ou générique, ne passe pas à la suite en espérant que « la 3D sera mieux ». Corrige l’ambiance dès cette image à la voix (ex. « ajoute des fenêtres orange chaudes et éclaircis la neige »).'
        )}
      </article>

      {/* ÉTAPE 3 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        {renderStepHeader(
          's3',
          'Étape 3',
          'Pipeline 2D → 3D : Cadrage, Test Unitaire, Lots & Rangement Auto',
          '30 min à 2 h',
          'Respecte les deux règles d’or du cadrage : personnages de face en pose A ou T bras écartés sur fond gris uni, et bâtiments vus de trois-quarts complètement isolés. Produis en trois vagues : d’abord un personnage test et un bâtiment test, puis le lot groupé, et enfin tes objets clés un par un.'
        )}

        <FramingDiagrams />

        {/* Méthode en 3 vagues */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-[var(--text-primary)] m-0">
            La méthode en 3 vagues ({assets3d.name})
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
              <p className="text-sm font-bold text-[var(--accent)] m-0">Vague 1 · Calibration</p>
              <p className="text-sm text-[var(--text-secondary)] m-0">
                Génère <strong>1 personnage test</strong> + <strong>1 bâtiment test</strong> en 2D, vérifie à l’œil, puis convertis en 3D qualité max (Tripo H3.1 / Tripo P2 ou Meshy). Demande à Claude Code de télécharger et ranger automatiquement dans <code className="font-mono-code">MODELS/</code>.
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
              <p className="text-sm font-bold text-[var(--accent)] m-0">Vague 2 · Lot groupé (1 prompt)</p>
              <p className="text-sm text-[var(--text-secondary)] m-0">
                Un seul prompt pour produire les variantes : version Studio (17 ennemis, 30 figurants, 35 maisons) ou version Indé économe (5 ennemis, 5 figurants, 8 bâtiments), rangés automatiquement par sous-dossier.
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
              <p className="text-sm font-bold text-[var(--accent)] m-0">Vague 3 · Objets clés 1 par 1</p>
              <p className="text-sm text-[var(--text-secondary)] m-0">
                Génère <strong>individuellement</strong> chaque arme, objet insolite et ton bâtiment final pour inspecter chaque modèle de près avant validation.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {renderPromptBox('p2')}
          {renderPromptBox('p3')}
          {renderPromptBox('p4')}
          {renderPromptBox('p5')}
          {renderPromptBox('p6')}
        </div>

        {/* Astuces Pro 3D de Stefan 3D AI (dépliables) */}
        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowStefan3DTips((v) => !v)}
            aria-expanded={showStefan3DTips}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-2 text-left font-bold text-[var(--accent)] cursor-pointer hover:bg-[var(--bg-subtle)]"
          >
            <span className="inline-flex items-center gap-2">
              <Wrench className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Astuces Pro 3D de Stefan 3D AI (Smart UV, Modulaire, Rigging &amp; Foot IK)</span>
            </span>
            {showStefan3DTips ? <ChevronUp className="w-5 h-5 shrink-0" aria-hidden="true" /> : <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />}
          </button>
          {showStefan3DTips && (
            <div className="px-4 pb-4 pt-2 border-t border-[var(--border-hairline)] space-y-3 text-sm text-[var(--text-secondary)]">
              <p className="m-0">
                <strong>1. Smart UV (Tripo P2) :</strong> une fois qu’un personnage a des UVs propres, donne sa texture 2D à plat à Nano Banana ou GPT Image pour décliner instantanément des couleurs d’équipes, d’armures ou de saisons en 10 secondes — zéro nouveau modèle 3D à payer !
              </p>
              <p className="m-0">
                <strong>2. Stratégie Modulaire &amp; Blender :</strong> pour un héros ou un mécha complexe, génère les pièces séparément (casque, torse, arme) et assemble-les proprement dans Blender.
              </p>
              <p className="m-0">
                <strong>3. Rigging propre &amp; Foot IK :</strong> utilise <strong>AccuRig</strong> (gratuit) ou <strong>Charakuru 2.0</strong> (gratuit sur GitHub pour personnages anime) afin d’éviter les « cous cassés » et mauvais poids d’animation. Active ensuite le <strong>Foot IK</strong> dans ton moteur pour que les pieds épousent parfaitement les escaliers et les pentes.
              </p>
            </div>
          )}
        </div>

        {renderPitfall(
          'Ne lance JAMAIS un lot de 30 modèles avant d’avoir ouvert et tourné ton tout premier modèle test en 3D. Un défaut de cadrage multiplié par 30 brûle ton budget pour rien.'
        )}
      </article>

      {/* ÉTAPE 4 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        {renderStepHeader(
          's4',
          'Étape 4',
          'Rédiger GAME.md : La Règle du « Vérifiable et Comptable »',
          '15 min',
          'Un bon GAME.md fait environ mille mots et chaque phrase doit pouvoir être vérifiée et comptée en jouant. Remplace toujours les souhaits flous comme rends les niveaux fun par des critères mesurables précis.'
        )}

        <p className="text-[var(--text-secondary)] m-0">
          La transformation magique : toi, tu ne donnes que les 5 idées amusantes (Onglet 2). Ton fichier{' '}
          <code className="font-mono-code font-bold text-[var(--accent)]">GAME.md</code> traduit ces idées en un cahier des charges d’environ 1 000 mots où <strong>chaque ligne peut être vérifiée en jouant</strong>.
        </p>

        {/* Convertisseur interactif Flou -> Testable */}
        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-3">
          <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
            <Sparkles className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>Convertisseur interactif « Flou → Testable » (5 exemples)</span>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Exemples Flou vers Testable">
            {VAGUE_TO_TESTABLE.map((ex) => (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={activeVagueId === ex.id}
                onClick={() => setActiveVagueId(ex.id)}
                className={`min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-bold border cursor-pointer ${
                  activeVagueId === ex.id
                    ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                }`}
              >
                {ex.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg bg-[var(--danger-bg)] border border-[var(--danger-border)] p-3.5">
              <p className="text-xs font-bold text-[var(--danger-text)] m-0">À éviter (Flou, impossible à vérifier)</p>
              <p className="text-sm font-bold text-[var(--text-primary)] m-0 mt-1">{selectedVague.vague}</p>
            </div>
            <div className="rounded-lg bg-[var(--ok-bg)] border border-[var(--ok-border)] p-3.5">
              <p className="text-xs font-bold text-[var(--ok-text)] m-0">Version testable &amp; comptable</p>
              <p className="text-sm text-[var(--text-primary)] m-0 mt-1">{selectedVague.testable}</p>
            </div>
          </div>
        </div>

        {renderPromptBox('p7')}

        <button
          type="button"
          onClick={onGoDocuments}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--accent)] text-[var(--accent)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Ouvrir et télécharger mon GAME.md déjà généré (Onglet 4)</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        {renderPitfall(
          'Un GAME.md de 15 pages plein d’adjectifs poétiques perd l’IA. Vise ~1 000 mots nets, concrets et vérifiables.'
        )}
      </article>

      {/* ÉTAPE 5 — LE PROTOCOLE COMPLET DE STEFAN 3D AI */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent)] p-5 sm:p-6 space-y-5">
        {renderStepHeader(
          's5',
          'Étape 5',
          'Préparer HOW_TO_WORK.md (Le Protocole complet de Stefan 3D AI)',
          '20 min',
          'HOW_TO_WORK.md explique à l’IA comment travailler comme un vrai studio grâce à dix règles d’or : découpage par métiers, routage des modèles, douze images de référence, vidéo-tests avant la 3D, Build 1 rapide, Panneau Admin de debug, snapshots, musique en trois couches, soixante bots avec heatmap et enfin l’Agent Juge qui ne code jamais et liste uniquement les dix pires défauts.'
        )}

        <p className="text-[var(--text-secondary)] m-0">
          C’est le secret qui change tout :{' '}
          <code className="font-mono-code font-bold text-[var(--accent)]">GAME.md</code> dit <em>quoi</em> fabriquer, et{' '}
          <code className="font-mono-code font-bold text-[var(--accent)]">HOW_TO_WORK.md</code> explique à l’IA <strong>comment travailler comme un studio</strong>. Coche les 10 règles ci-dessous au fur et à mesure que tu les maîtrises :
        </p>

        <div className="space-y-2.5">
          {STEFAN_10_RULES.map((rule) => {
            const checked = !!state.completedStefanRules[rule.key];
            return (
              <label
                key={rule.key}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[var(--ok-bg)] border-[var(--ok-border)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleStefanRule(rule.key)}
                  className="w-6 h-6 mt-0.5 accent-[var(--accent)] shrink-0 cursor-pointer"
                />
                <span className="min-w-0">
                  <span className="block font-bold text-[var(--text-primary)]">
                    <span className="font-mono-code text-[var(--accent)] mr-1.5">{rule.num}.</span>
                    {rule.title}
                  </span>
                  <span className="block text-sm text-[var(--text-secondary)] mt-1">{rule.body}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="space-y-3">
          {renderPromptBox('p8')}
          {renderPromptBox('p10')}
        </div>

        {renderPitfall(
          'Sans la règle du « Top 10 uniquement » de l’Agent Juge, une IA adore passer 40 minutes à fignoler un lampadaire alors que la caméra souris est cassée ou qu’on traverse un mur.'
        )}
      </article>

      {/* ÉTAPE 6 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's6',
          'Étape 6',
          'Provisionner la puissance (PC Local vs Cloud VM vs Location GPU MCP)',
          '10 à 20 min',
          'Un PC classique suffit largement pour le web, la 2D, Godot 4 et les petits projets Unity. Pour Unreal Engine 5.9 ou plusieurs agents en parallèle, loue ponctuellement une VM Google Cloud NVIDIA L4 24 gigas ou des GPU Cloud, en fixant toujours un plafond budget et en éteignant la machine juste après la session.'
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="font-bold text-[var(--accent)] m-0">1. Mon PC / Mac local (0 €)</p>
            <p className="text-sm text-[var(--text-secondary)] m-0">
              Largement suffisant pour <strong>HTML5 / Three.js</strong>, <strong>GDevelop</strong>, <strong>Godot 4</strong> et petits prototypes <strong>Unity</strong>. Zéro compteur qui tourne.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="font-bold text-[var(--accent)] m-0">2. VM Cloud 24 Go VRAM</p>
            <p className="text-sm text-[var(--text-secondary)] m-0">
              Ex. <strong>NVIDIA L4 (24 Go)</strong> sur Google Cloud (~1 €/h, avec 300 $ de crédit offerts aux nouveaux comptes). Parfait pour lancer Unreal 5.9 sans acheter un PC à 3 000 €.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="font-bold text-[var(--accent)] m-0">3. Ferme GPU MCP (Studio)</p>
            <p className="text-sm text-[var(--text-secondary)] m-0">
              Plusieurs <strong>NVIDIA RTX PRO 6000</strong> (~98 crédits/h) via Higgsfield MCP pour que 10 à 25 agents ne fassent jamais la queue. Budget studio uniquement.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 space-y-1.5">
          <p className="font-bold text-sm text-[var(--text-primary)] m-0">Checklist Sécurité Budget :</p>
          <ul className="space-y-1 m-0 pl-5 text-sm text-[var(--text-secondary)]">
            <li>Fixer une alerte e-mail / plafond de dépenses avant la première heure de location.</li>
            <li>Éteindre (« Stop / Terminate ») toute VM Cloud immédiatement après avoir récupéré la build.</li>
            <li>Privilégier les abonnements IA mensuels fixes plutôt que les clés API sans plafond (5 à 10× plus chères).</li>
          </ul>
        </div>

        {renderPitfall(
          'Oublier une VM Cloud GPU allumée pendant un week-end peut coûter 60 € pour rien. Mets une alarme sur ton téléphone dès que tu la démarres.'
        )}
      </article>

      {/* ÉTAPE 7 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's7',
          'Étape 7',
          'Lancer la fabrication & Pilotage par jalons',
          '2 à 4 h (Build 1)',
          'Place GAME.md et HOW_TO_WORK.md dans MonJeu, puis copie le Prompt de Lancement Maître P9. Dès que la Build 1 sort, vérifie cinq points essentiels : caméra souris, collisions au sol, éclairage lisible, échelle des personnages et traversée de la Zone 1 à la Zone 6.'
        )}

        {renderPromptBox('p9')}

        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2">
          <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
            Que vérifier immédiatement à la Build 1 ? (Test de 5 minutes)
          </h3>
          <ul className="space-y-1.5 m-0 pl-5 text-sm text-[var(--text-secondary)]">
            <li><strong>Caméra &amp; souris :</strong> la vue tourne-t-elle sans saccade ni sens inversé ?</li>
            <li><strong>Collisions :</strong> peux-tu marcher partout sans traverser le sol ni rester coincé dans une porte ?</li>
            <li><strong>Éclairage :</strong> voit-on clairement dans les ombres (aucun bloc noir absolu) ?</li>
            <li><strong>Échelle des personnages :</strong> les portes sont-elles bien plus hautes que ton personnage ?</li>
            <li><strong>Boucle début → fin :</strong> peux-tu rejoindre la Zone 6 (ou t’y téléporter via le Panneau Admin F9) et voir l’écran de fin ?</li>
          </ul>
        </div>

        {renderPitfall(
          'Ne demande jamais 20 corrections d’un coup dans le désordre : enchaîne toujours des cycles propres de 10 points classés par gravité avec l’Agent Juge.'
        )}
      </article>

      {/* ÉTAPE 8 */}
      <article className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        {renderStepHeader(
          's8',
          'Étape 8',
          'Polissage final (Checklist Qualité Stefan 3D AI) & Publication',
          '1 à 3 h',
          'Avant de partager ton jeu, passe la checklist finale : ombres équilibrées et brume, matériaux non plastiques, routes organiques, retours d’impact sonores et visuels, écran titre et commandes visibles, puis export jouable gratuit sur Itch.io, GitHub Pages ou Steam.'
        )}

        <div className="space-y-2">
          {POLISH_CHECKLIST.map((item) => {
            const checked = !!state.completedPolishChecks[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[var(--ok-bg)] border-[var(--ok-border)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onTogglePolishCheck(item.key)}
                  className="w-6 h-6 mt-0.5 accent-[var(--accent)] shrink-0 cursor-pointer"
                />
                <span className="text-sm text-[var(--text-primary)] font-bold">{item.label}</span>
              </label>
            );
          })}
        </div>

        <div className="rounded-xl bg-[var(--ok-bg)] border border-[var(--ok-border)] p-4 flex items-start gap-3 text-sm text-[var(--ok-text)]">
          <Check className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="m-0">
            <strong>Où publier gratuitement ?</strong> Sur <strong>Itch.io</strong> (export HTML5 jouable dans le navigateur ou exécutable Windows/Mac), sur <strong>GitHub Pages</strong> (pour les jeux web 100 % code), ou en démo sur <strong>Steam</strong> (frais d’entrée 100 $ remboursables dès 1 000 $ de ventes) une fois testé par de vrais amis !
          </p>
        </div>

        {renderPitfall(
          'Fais toujours tester ton jeu 5 minutes par une personne qui n’a jamais lu ton projet, sans rien lui expliquer : les endroits où elle hésite sont les derniers vrais réglages à faire.'
        )}
      </article>
    </div>
  );
};
