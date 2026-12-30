import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  ArrowRight,
  Eye,
  Compass,
  Mic,
  MicOff,
} from 'lucide-react';
import { OpenZonesConfig, QuestionsState } from '../types';
import { BEFORE_AFTER_EXAMPLE, INSPIRATION_PRESETS, InspirationPreset } from '../data/inspirations';
import { VoiceField } from './VoiceField';

interface TabQuestionsProps {
  questions: QuestionsState;
  listeningField: string | null;
  onUpdateQuestions: (patch: Partial<QuestionsState>) => void;
  onToggleDictation: (fieldId: string, onTranscript: (spoken: string) => void) => void;
  onNotify: (msg: string) => void;
  onGoNext: () => void;
}

const OPEN_ZONE_ITEMS: { key: keyof OpenZonesConfig; label: string; detail: string }[] = [
  {
    key: 'gameTitle',
    label: 'Le titre définitif du jeu',
    detail: 'L’IA peut proposer un titre marquant qui colle à l’époque et à l’ambiance.',
  },
  {
    key: 'hudHealthDesign',
    label: 'Le design de la barre de vie / interface (HUD)',
    detail: 'Ex. dans la vidéo, l’IA a inventé toute seule un thermomètre : les bords de l’écran gèlent et briser un ennemi libère une braise qui réchauffe !',
  },
  {
    key: 'secretWeapon',
    label: 'Une 3e arme ou outil secret à découvrir',
    detail: 'Un objet bonus caché en chemin pour récompenser l’exploration.',
  },
  {
    key: 'bonusEnemies',
    label: '1 à 2 ennemis ou obstacles bonus',
    detail: 'Toujours fidèles à ta règle anti-cliché (habitants/objets ordinaires).',
  },
  {
    key: 'dynamicWeather',
    label: 'Une météo dynamique évolutive',
    detail: 'Le vent, la brume ou la lumière changent en approchant du repère final.',
  },
];

export const TabQuestions: React.FC<TabQuestionsProps> = ({
  questions,
  listeningField,
  onUpdateQuestions,
  onToggleDictation,
  onNotify,
  onGoNext,
}) => {
  const [compareView, setCompareView] = useState<'both' | 'before' | 'after'>('both');
  const [activeInspId, setActiveInspId] = useState<string>(INSPIRATION_PRESETS[0].id);
  const [expandedInspCard, setExpandedInspCard] = useState<Record<string, boolean>>({});

  const activeInsp: InspirationPreset =
    INSPIRATION_PRESETS.find((p) => p.id === activeInspId) || INSPIRATION_PRESETS[0];

  const appendText = (current: string, spoken: string) =>
    current.trim().length > 0 ? `${current.trim()} ${spoken}` : spoken;

  const applyAllFromInspiration = (preset: InspirationPreset) => {
    onUpdateQuestions({
      ...preset.data,
      q5RouteSteps: [...preset.data.q5RouteSteps],
      heroAssets: [...preset.data.heroAssets],
    });
    onNotify(`Exemple « ${preset.label} » copié dans tes 5 questions. Modifie chaque détail pour le rendre unique !`);
  };

  const toggleInspBox = (key: string) => {
    setExpandedInspCard((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateRouteStep = (idx: number, val: string) => {
    const next = [...questions.q5RouteSteps];
    next[idx] = val;
    onUpdateQuestions({ q5RouteSteps: next });
  };

  const updateHeroAsset = (idx: number, val: string) => {
    const next = [...questions.heroAssets];
    next[idx] = val;
    onUpdateQuestions({ heroAssets: next });
  };

  const addHeroAsset = () => {
    if (questions.heroAssets.length >= 8) {
      onNotify('Limite de 8 objets clés atteinte pour garder un périmètre réaliste.');
      return;
    }
    onUpdateQuestions({ heroAssets: [...questions.heroAssets, ''] });
  };

  const removeHeroAsset = (idx: number) => {
    if (questions.heroAssets.length <= 1) return;
    onUpdateQuestions({ heroAssets: questions.heroAssets.filter((_, i) => i !== idx) });
  };

  const toggleOpenZoneKey = (key: keyof OpenZonesConfig) => {
    onUpdateQuestions({
      openZones: { ...questions.openZones, [key]: !questions.openZones[key] },
    });
  };

  const renderOpenZoneSwitch = (
    id: string,
    checked: boolean,
    onToggle: () => void,
    contextNote: string
  ) => (
    <div className="pt-3 border-t border-[var(--border-hairline)] flex items-start justify-between gap-3">
      <div className="min-w-0">
        <label htmlFor={id} className="font-bold text-sm text-[var(--text-primary)] block cursor-pointer">
          Zone Ouverte : laisser l’IA me surprendre ici
        </label>
        <p className="text-sm text-[var(--text-muted)] m-0 mt-0.5">{contextNote}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`min-w-[60px] min-h-[48px] px-2 rounded-xl inline-flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
          checked
            ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-on)] font-bold text-sm'
            : 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-secondary)] font-bold text-sm'
        }`}
      >
        {checked ? 'OUI' : 'NON'}
      </button>
    </div>
  );

  const renderInspirationDrawer = (
    cardKey: string,
    previewLines: string[],
    onApplyCard: () => void
  ) => {
    const isOpen = !!expandedInspCard[cardKey];
    return (
      <div className="pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleInspBox(cardKey)}
            aria-expanded={isOpen}
            className="min-h-[48px] px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-sm font-bold text-[var(--accent)] inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]"
          >
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isOpen ? 'Masquer l’inspiration' : `Voir « ${activeInsp.label} »`}</span>
          </button>
        </div>

        {isOpen && (
          <div className="mt-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {INSPIRATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActiveInspId(preset.id)}
                  className={`min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-bold border cursor-pointer transition-colors ${
                    activeInspId === preset.id
                      ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <ul className="space-y-1.5 m-0 pl-5 text-sm text-[var(--text-secondary)]">
              {previewLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onApplyCard}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent)] text-[var(--accent)] font-bold text-sm cursor-pointer hover:bg-[var(--accent-soft)]"
            >
              Copier cet exemple dans cette carte (puis modifier)
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Bloc pédagogique Avant / Après */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
            Les 5 Questions : le cœur créatif de ton jeu
          </h1>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--accent)] m-0">
            Pourquoi 90 % des jeux IA se ressemblent (et comment éviter le piège)
          </h2>
          <p className="text-[var(--text-secondary)] m-0">
            Si tu donnes un prompt d’une seule ligne à une IA, elle pioche dans la moyenne statistique des clichés du jeu vidéo. En répondant simplement à voix haute à <strong>5 questions humaines</strong> (avec le bouton micro ci-dessous), ton jeu devient immédiatement unique et mémorable.
          </p>
        </div>

        {/* Sélecteur mobile pratique pour Avant / Après */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Affichage Avant ou Après">
          {(
            [
              ['both', 'Voir Avant & Après'],
              ['before', 'Prompt paresseux'],
              ['after', 'Après les 5 questions'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCompareView(mode)}
              aria-pressed={compareView === mode}
              className={`min-h-[48px] px-4 py-2 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
                compareView === mode
                  ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={`grid grid-cols-1 ${compareView === 'both' ? 'md:grid-cols-2' : ''} gap-4`}>
          {(compareView === 'both' || compareView === 'before') && (
            <div className="rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--danger-text)] font-bold">
                <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Prompt paresseux (1 phrase)</span>
              </div>
              <p className="font-bold text-[var(--text-primary)] m-0">{BEFORE_AFTER_EXAMPLE.lazyPrompt}</p>
              <ul className="space-y-1.5 m-0 pl-5 text-sm text-[var(--text-secondary)]">
                {BEFORE_AFTER_EXAMPLE.lazyResult.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {(compareView === 'both' || compareView === 'after') && (
            <div className="rounded-xl bg-[var(--ok-bg)] border border-[var(--ok-border)] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--ok-text)] font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Après les 5 questions</span>
              </div>
              <p className="font-bold text-[var(--text-primary)] m-0">{BEFORE_AFTER_EXAMPLE.goodSummary}</p>
              <ul className="space-y-1.5 m-0 pl-5 text-sm text-[var(--text-secondary)]">
                {BEFORE_AFTER_EXAMPLE.goodResult.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Barre d'inspiration globale */}
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Compass className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>Panne d’inspiration ? Explore 4 univers complets (sans copier mot à mot) :</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {INSPIRATION_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className={`rounded-xl p-3.5 border flex flex-col justify-between gap-2.5 ${
                  activeInspId === preset.id
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                <div>
                  <p className="font-bold text-sm text-[var(--text-primary)] m-0">{preset.label}</p>
                  <p className="text-xs text-[var(--text-muted)] m-0 mt-0.5">{preset.genre}</p>
                  <p className="text-xs text-[var(--text-secondary)] m-0 mt-1.5">{preset.shortDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveInspId(preset.id);
                    applyAllFromInspiration(preset);
                  }}
                  className="w-full min-h-[44px] px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-bold text-[var(--accent)] cursor-pointer hover:border-[var(--accent)]"
                >
                  Pré-remplir avec cet exemple
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nom provisoire du projet */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
        <VoiceField
          id="q-project-name"
          label="Nom de travail de ton projet (provisoire)"
          value={questions.projectName}
          placeholder="Ex. Tramontane, Marée Basse, Mon Premier Jeu…"
          hint="Tu pourras aussi laisser l’IA te proposer des titres dans la Carte 6."
          multiline={false}
          isListening={listeningField === 'q-project-name'}
          onChange={(v) => onUpdateQuestions({ projectName: v })}
          onToggleDictation={() =>
            onToggleDictation('q-project-name', (s) =>
              onUpdateQuestions({ projectName: appendText(questions.projectName, s) })
            )
          }
        />
      </section>

      {/* CARTE 1 — Où suis-je ? */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Question 1 sur 5 · Le Lieu, l’Époque &amp; le Contraste</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">« Où suis-je ? »</h2>
        </div>

        <div className="rounded-xl bg-[var(--warn-bg)] border border-[var(--warn-border)] p-3.5 text-sm text-[var(--warn-text)]">
          <strong>Rappel anti-cliché :</strong> Bannis les bases militaires, donjons gris et villes futuristes vides. Décris une rue vraie qui raconte une histoire.
        </div>

        <div className="space-y-4">
          <VoiceField
            id="q1-place"
            label="Lieu concret & époque"
            value={questions.q1PlaceEra}
            placeholder="Ex. Une petite ville nordique enneigée d’il y a 100 ans, maisons en bois et rues pavées…"
            isListening={listeningField === 'q1-place'}
            onChange={(v) => onUpdateQuestions({ q1PlaceEra: v })}
            onToggleDictation={() =>
              onToggleDictation('q1-place', (s) =>
                onUpdateQuestions({ q1PlaceEra: appendText(questions.q1PlaceEra, s) })
              )
            }
          />
          <VoiceField
            id="q1-weather"
            label="Météo & atmosphère"
            value={questions.q1WeatherMood}
            placeholder="Ex. Blizzard glacial, brume bleutée au loin, vent qui souffle dans les enseignes…"
            isListening={listeningField === 'q1-weather'}
            onChange={(v) => onUpdateQuestions({ q1WeatherMood: v })}
            onToggleDictation={() =>
              onToggleDictation('q1-weather', (s) =>
                onUpdateQuestions({ q1WeatherMood: appendText(questions.q1WeatherMood, s) })
              )
            }
          />
          <VoiceField
            id="q1-drama"
            label="Ce que faisaient les gens juste avant le drame (détail vivant)"
            value={questions.q1BeforeDrama}
            placeholder="Ex. Figés en plein marché du matin : pains encore sur les étals, tramway arrêté…"
            isListening={listeningField === 'q1-drama'}
            onChange={(v) => onUpdateQuestions({ q1BeforeDrama: v })}
            onToggleDictation={() =>
              onToggleDictation('q1-drama', (s) =>
                onUpdateQuestions({ q1BeforeDrama: appendText(questions.q1BeforeDrama, s) })
              )
            }
          />
          <VoiceField
            id="q1-contrast"
            label="Contraste de couleurs / lumières"
            value={questions.q1ColorContrast}
            placeholder="Ex. Tempête bleu glacier dehors contre fenêtres orange chaudes encore allumées…"
            isListening={listeningField === 'q1-contrast'}
            onChange={(v) => onUpdateQuestions({ q1ColorContrast: v })}
            onToggleDictation={() =>
              onToggleDictation('q1-contrast', (s) =>
                onUpdateQuestions({ q1ColorContrast: appendText(questions.q1ColorContrast, s) })
              )
            }
          />
        </div>

        {renderInspirationDrawer(
          'q1',
          [
            `Lieu : ${activeInsp.data.q1PlaceEra}`,
            `Météo : ${activeInsp.data.q1WeatherMood}`,
            `Avant le drame : ${activeInsp.data.q1BeforeDrama}`,
            `Contraste : ${activeInsp.data.q1ColorContrast}`,
          ],
          () => {
            onUpdateQuestions({
              q1PlaceEra: activeInsp.data.q1PlaceEra,
              q1WeatherMood: activeInsp.data.q1WeatherMood,
              q1BeforeDrama: activeInsp.data.q1BeforeDrama,
              q1ColorContrast: activeInsp.data.q1ColorContrast,
            });
            onNotify('Inspiration copiée dans la Question 1.');
          }
        )}

        {renderOpenZoneSwitch(
          'open-q1',
          questions.q1OpenZone,
          () => onUpdateQuestions({ q1OpenZone: !questions.q1OpenZone }),
          'L’IA pourra enrichir librement les détails des vitrines, enseignes et petits accessoires de rue.'
        )}
      </section>

      {/* CARTE 2 — Qu'est-ce qui me fonce dessus ? */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Question 2 sur 5 · La Menace, l’Émotion &amp; la Règle Morale</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">« Qu’est-ce qui me fonce dessus ? »</h2>
        </div>

        <div className="rounded-xl bg-[var(--warn-bg)] border border-[var(--warn-border)] p-3.5 text-sm text-[var(--warn-text)]">
          <strong>Rappel anti-cliché :</strong> Refuse le premier boss monstrueux à pointes proposé par l’IA : un boulanger gelé au regard fatigué fait 10 fois plus d’effet.
        </div>

        <div className="space-y-4">
          <VoiceField
            id="q2-enemies"
            label="Qui sont les ennemis ou obstacles ? (des gens/créatures ordinaires détournés ?)"
            value={questions.q2Enemies}
            placeholder="Ex. Un boulanger en tablier, un boucher, des passants pris par le gel…"
            isListening={listeningField === 'q2-enemies'}
            onChange={(v) => onUpdateQuestions({ q2Enemies: v })}
            onToggleDictation={() =>
              onToggleDictation('q2-enemies', (s) =>
                onUpdateQuestions({ q2Enemies: appendText(questions.q2Enemies, s) })
              )
            }
          />
          <VoiceField
            id="q2-detail"
            label="Quel détail humain les rend mémorables ?"
            value={questions.q2HumanDetail}
            placeholder="Ex. Peau bleuie par le froid et air profondément épuisé plutôt qu’un monstre qui hurle…"
            isListening={listeningField === 'q2-detail'}
            onChange={(v) => onUpdateQuestions({ q2HumanDetail: v })}
            onToggleDictation={() =>
              onToggleDictation('q2-detail', (s) =>
                onUpdateQuestions({ q2HumanDetail: appendText(questions.q2HumanDetail, s) })
              )
            }
          />
          <VoiceField
            id="q2-rule"
            label="Quelle est ta Règle de Tri (règle morale) ?"
            value={questions.q2SortingRule}
            placeholder="Ex. Certains habitants sont figés pour toujours et on ne leur tire jamais dessus ; seuls ceux qui se réveillent attaquent…"
            isListening={listeningField === 'q2-rule'}
            onChange={(v) => onUpdateQuestions({ q2SortingRule: v })}
            onToggleDictation={() =>
              onToggleDictation('q2-rule', (s) =>
                onUpdateQuestions({ q2SortingRule: appendText(questions.q2SortingRule, s) })
              )
            }
          />
        </div>

        {renderInspirationDrawer(
          'q2',
          [
            `Menace : ${activeInsp.data.q2Enemies}`,
            `Détail humain : ${activeInsp.data.q2HumanDetail}`,
            `Règle de Tri : ${activeInsp.data.q2SortingRule}`,
          ],
          () => {
            onUpdateQuestions({
              q2Enemies: activeInsp.data.q2Enemies,
              q2HumanDetail: activeInsp.data.q2HumanDetail,
              q2SortingRule: activeInsp.data.q2SortingRule,
            });
            onNotify('Inspiration copiée dans la Question 2.');
          }
        )}

        {renderOpenZoneSwitch(
          'open-q2',
          questions.q2OpenZone,
          () => onUpdateQuestions({ q2OpenZone: !questions.q2OpenZone }),
          'L’IA pourra imaginer des comportements surprenants ou réactions entre ennemis.'
        )}
      </section>

      {/* CARTE 3 — Qu'est-ce que je fais face à ça ? */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Question 3 sur 5 · Sensations, Armes/Outils &amp; Mouvements</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">« Qu’est-ce que je fais face à ça ? »</h2>
        </div>

        <div className="space-y-4">
          <VoiceField
            id="q3-w1"
            label="Outil ou arme signature #1 (avec un effet physique mémorable)"
            value={questions.q3Weapon1}
            placeholder="Ex. Un fusil à 3 canons dont le tir simultané me propulse physiquement en arrière…"
            isListening={listeningField === 'q3-w1'}
            onChange={(v) => onUpdateQuestions({ q3Weapon1: v })}
            onToggleDictation={() =>
              onToggleDictation('q3-w1', (s) =>
                onUpdateQuestions({ q3Weapon1: appendText(questions.q3Weapon1, s) })
              )
            }
          />
          <VoiceField
            id="q3-w2"
            label="Outil ou arme #2 (avec attaque ou action secondaire)"
            value={questions.q3Weapon2}
            placeholder="Ex. Un marteau lourd avec saut + frappe au sol qui projette tout autour…"
            isListening={listeningField === 'q3-w2'}
            onChange={(v) => onUpdateQuestions({ q3Weapon2: v })}
            onToggleDictation={() =>
              onToggleDictation('q3-w2', (s) =>
                onUpdateQuestions({ q3Weapon2: appendText(questions.q3Weapon2, s) })
              )
            }
          />
          <VoiceField
            id="q3-move"
            label="Mouvement clé (dash, esquive, grappin, ralenti slow-mo, attaque mêlée…)"
            value={questions.q3KeyMove}
            placeholder="Ex. Esquive latérale rapide (dash) + court ralenti sur les gros impacts…"
            isListening={listeningField === 'q3-move'}
            onChange={(v) => onUpdateQuestions({ q3KeyMove: v })}
            onToggleDictation={() =>
              onToggleDictation('q3-move', (s) =>
                onUpdateQuestions({ q3KeyMove: appendText(questions.q3KeyMove, s) })
              )
            }
          />
        </div>

        {renderInspirationDrawer(
          'q3',
          [
            `Outil #1 : ${activeInsp.data.q3Weapon1}`,
            `Outil #2 : ${activeInsp.data.q3Weapon2}`,
            `Mouvement clé : ${activeInsp.data.q3KeyMove}`,
          ],
          () => {
            onUpdateQuestions({
              q3Weapon1: activeInsp.data.q3Weapon1,
              q3Weapon2: activeInsp.data.q3Weapon2,
              q3KeyMove: activeInsp.data.q3KeyMove,
            });
            onNotify('Inspiration copiée dans la Question 3.');
          }
        )}

        {renderOpenZoneSwitch(
          'open-q3',
          questions.q3OpenZone,
          () => onUpdateQuestions({ q3OpenZone: !questions.q3OpenZone }),
          'L’IA pourra proposer des combos créatifs entre tes outils et ton mouvement clé.'
        )}
      </section>

      {/* CARTE 4 — Qui suis-je ? */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Question 4 sur 5 · La Première Seconde de Jeu</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">« Qui suis-je ? »</h2>
        </div>

        <div className="space-y-4">
          <VoiceField
            id="q4-role"
            label="Ton rôle dans cette histoire"
            value={questions.q4PlayerRole}
            placeholder="Ex. Un voyageur ordinaire, dernier passager à descendre du train…"
            isListening={listeningField === 'q4-role'}
            onChange={(v) => onUpdateQuestions({ q4PlayerRole: v })}
            onToggleDictation={() =>
              onToggleDictation('q4-role', (s) =>
                onUpdateQuestions({ q4PlayerRole: appendText(questions.q4PlayerRole, s) })
              )
            }
          />
          <VoiceField
            id="q4-hook"
            label="L’accroche immédiate de la première seconde (zéro tutoriel bavard)"
            value={questions.q4FirstSecondHook}
            placeholder="Ex. Je descends du train dans la neige, personne ne m’explique rien, j’entends un bruit et je commence à courir…"
            isListening={listeningField === 'q4-hook'}
            onChange={(v) => onUpdateQuestions({ q4FirstSecondHook: v })}
            onToggleDictation={() =>
              onToggleDictation('q4-hook', (s) =>
                onUpdateQuestions({ q4FirstSecondHook: appendText(questions.q4FirstSecondHook, s) })
              )
            }
          />
        </div>

        {renderInspirationDrawer(
          'q4',
          [
            `Rôle : ${activeInsp.data.q4PlayerRole}`,
            `1re seconde : ${activeInsp.data.q4FirstSecondHook}`,
          ],
          () => {
            onUpdateQuestions({
              q4PlayerRole: activeInsp.data.q4PlayerRole,
              q4FirstSecondHook: activeInsp.data.q4FirstSecondHook,
            });
            onNotify('Inspiration copiée dans la Question 4.');
          }
        )}

        {renderOpenZoneSwitch(
          'open-q4',
          questions.q4OpenZone,
          () => onUpdateQuestions({ q4OpenZone: !questions.q4OpenZone }),
          'L’IA pourra proposer l’apparence des mains/équipement ou une courte phrase d’ambiance au départ.'
        )}
      </section>

      {/* CARTE 5 — Où est-ce que ça se termine ? */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Question 5 sur 5 · Le Repère Visuel &amp; la Carte en 6 Étapes</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">« Où est-ce que ça se termine ? »</h2>
        </div>

        <VoiceField
          id="q5-landmark"
          label="Le Phare / Repère visible de partout (remplace les flèches GPS)"
          value={questions.q5VisualLandmark}
          placeholder="Ex. Un manoir au dôme lumineux doré tout en haut de la colline, visible de chaque rue…"
          isListening={listeningField === 'q5-landmark'}
          onChange={(v) => onUpdateQuestions({ q5VisualLandmark: v })}
          onToggleDictation={() =>
            onToggleDictation('q5-landmark', (s) =>
              onUpdateQuestions({ q5VisualLandmark: appendText(questions.q5VisualLandmark, s) })
            )
          }
        />

        {/* Constructeur visuel d'itinéraire en 6 étapes */}
        <div className="space-y-3 pt-2">
          <div>
            <p className="font-bold text-[var(--text-primary)] m-0">
              Constructeur visuel d’itinéraire en 6 étapes éditables
            </p>
            <p className="text-sm text-[var(--text-muted)] m-0">
              Du point de départ (1) jusqu’au grand repère final (6).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {questions.q5RouteSteps.map((step, idx) => {
              const fid = `q5-step-${idx}`;
              const isRec = listeningField === fid;
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3 flex items-center gap-2.5"
                >
                  <span className="w-9 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    aria-label={`Étape ${idx + 1} de la carte`}
                    value={step}
                    onChange={(e) => updateRouteStep(idx, e.target.value)}
                    placeholder={`Étape ${idx + 1}…`}
                    className="flex-1 min-w-0 min-h-[44px] px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onToggleDictation(fid, (s) => updateRouteStep(idx, appendText(step, s)))
                    }
                    aria-label={`Dicter l’étape ${idx + 1}`}
                    className={`min-w-[48px] min-h-[48px] rounded-lg border inline-flex items-center justify-center shrink-0 cursor-pointer ${
                      isRec
                        ? 'bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--accent)] border-[var(--border-hairline)]'
                    }`}
                  >
                    {isRec ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {renderInspirationDrawer(
          'q5',
          [
            `Repère : ${activeInsp.data.q5VisualLandmark}`,
            `Itinéraire : ${activeInsp.data.q5RouteSteps.map((s, i) => `${i + 1}. ${s}`).join(' → ')}`,
          ],
          () => {
            onUpdateQuestions({
              q5VisualLandmark: activeInsp.data.q5VisualLandmark,
              q5RouteSteps: [...activeInsp.data.q5RouteSteps],
            });
            onNotify('Inspiration copiée dans la Question 5.');
          }
        )}

        {renderOpenZoneSwitch(
          'open-q5',
          questions.q5OpenZone,
          () => onUpdateQuestions({ q5OpenZone: !questions.q5OpenZone }),
          'L’IA pourra concevoir librement la séquence de résolution finale en arrivant au repère.'
        )}
      </section>

      {/* CARTE 6 — Mes Zones Ouvertes & Objets Clés */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-6">
        <div className="space-y-1">
          <p className="text-sm font-bold text-[var(--accent)] m-0">Carte 6 · Liberté créative &amp; Pièces maîtresses</p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">
            Mes Zones Ouvertes &amp; Mon Inventaire d’Objets Clés
          </h2>
        </div>

        {/* Explication du thermomètre */}
        <div className="rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-4 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[var(--text-primary)] m-0">
            <strong>Pourquoi laisser des Zones Ouvertes ?</strong> Dans la vidéo de référence, c’est en laissant l’interface ouverte que l’IA a inventé toute seule une barre de vie en <strong>thermomètre</strong> : les bords de l’écran gèlent si tu restes caché, et briser un ennemi libère une braise qui réchauffe — t’obligeant à avancer !
          </p>
        </div>

        {/* Cases à cocher Zones Ouvertes */}
        <div className="space-y-2.5">
          <h3 className="text-lg font-bold text-[var(--text-primary)] m-0">
            Ce que j’autorise l’IA à inventer pour moi :
          </h3>
          <div className="space-y-2">
            {OPEN_ZONE_ITEMS.map((item) => {
              const checked = questions.openZones[item.key];
              return (
                <label
                  key={item.key}
                  className={`flex items-start gap-3.5 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOpenZoneKey(item.key)}
                    className="w-6 h-6 mt-0.5 accent-[var(--accent)] shrink-0 cursor-pointer"
                  />
                  <span className="min-w-0">
                    <span className="block font-bold text-[var(--text-primary)]">{item.label}</span>
                    <span className="block text-sm text-[var(--text-muted)] mt-0.5">{item.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Mini-liste éditable des Hero Assets */}
        <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] m-0">
              Mes 3 à 5 Objets Clés (« Hero Assets ») à générer 1 par 1
            </h3>
            <p className="text-sm text-[var(--text-muted)] m-0 mt-0.5">
              Les pièces uniques que le joueur regarde de près (arme principale, arme secondaire, bâtiment final, un objet insolite comme un clairon ou une pièce de bœuf lancée par le boucher).
            </p>
          </div>

          <div className="space-y-2.5">
            {questions.heroAssets.map((asset, idx) => {
              const fid = `hero-asset-${idx}`;
              const isRec = listeningField === fid;
              return (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-muted)] w-6 text-right shrink-0 tabular-nums">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    aria-label={`Objet clé numéro ${idx + 1}`}
                    value={asset}
                    onChange={(e) => updateHeroAsset(idx, e.target.value)}
                    placeholder="Ex. Fusil 3 canons, clairon en cuivre, manoir final…"
                    className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-strong)]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onToggleDictation(fid, (s) => updateHeroAsset(idx, appendText(asset, s)))
                    }
                    aria-label={`Dicter l’objet clé ${idx + 1}`}
                    className={`min-w-[48px] min-h-[48px] rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer ${
                      isRec
                        ? 'bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--accent)] border-[var(--border-hairline)]'
                    }`}
                  >
                    {isRec ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeHeroAsset(idx)}
                    disabled={questions.heroAssets.length <= 1}
                    aria-label={`Supprimer l’objet clé ${idx + 1}`}
                    className="min-w-[48px] min-h-[48px] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--danger-text)] inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addHeroAsset}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Ajouter un objet clé</span>
          </button>
        </div>
      </section>

      {/* CTA vers Onglet 3 */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onGoNext}
          className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
        >
          <span>Suivre le Guide Pas-à-Pas en 9 étapes</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
