import React from 'react';
import { Calculator, Cpu, Clock, AlertTriangle, Info } from 'lucide-react';
import { SimulatorState } from '../types';

interface TabBudgetProps {
  simulator: SimulatorState;
  onChangeSimulator: (patch: Partial<SimulatorState>) => void;
}

const SLIDER_CONFIGS: {
  key: keyof SimulatorState;
  label: string;
  options: { title: string; short: string }[];
}[] = [
  {
    key: 'gameFormat',
    label: '1. Format du jeu',
    options: [
      { title: 'Mini-jeu navigateur 2D / 2.5D', short: 'Web 2D/2.5D' },
      { title: 'Prototype 3D (1 niveau jouable)', short: 'Proto 3D' },
      { title: 'Jeu 3D complet multi-zones (6 zones)', short: '3D complet' },
    ],
  },
  {
    key: 'assetMethod',
    label: '2. Méthode d’assets (images, 3D, audio)',
    options: [
      { title: '100 % code ou Blender MCP gratuit', short: 'Gratuit / MCP' },
      { title: 'Hybride Tripo / Meshy (pièces clés)', short: 'Hybride 3D' },
      { title: 'Gros lot 50–100+ modèles + vidéos + audio', short: 'Gros lot' },
    ],
  },
  {
    key: 'aiStrategy',
    label: '3. Stratégie IA (code & agents)',
    options: [
      { title: '1 abonnement fixe ou offre gratuite', short: '1 abo / 0 €' },
      { title: '2 à 3 abonnements fixes (code + critique)', short: '2–3 abos' },
      { title: 'API intensive multi-agents (mode Auto)', short: 'API intensive' },
    ],
  },
  {
    key: 'hardwareTier',
    label: '4. Matériel & GPU',
    options: [
      { title: 'Mon PC / Mac personnel', short: 'PC / Mac' },
      { title: 'VM Cloud 24 Go VRAM à l’heure (L4)', short: 'VM Cloud' },
      { title: 'Ferme multi-GPU (8 à 12 RTX PRO 6000)', short: 'Multi-GPU' },
    ],
  },
];

const DOCUMENTED_BENCHMARKS = [
  {
    title: 'Jeu navigateur 2D-HD (100 % code)',
    cost: '0 € à 20 € / mois',
    time: 'Moins d’1 journée pour le 1er prototype',
    detail: 'Poids ~3,5 Mo, jouable directement dans un navigateur, zéro installation lourde.',
  },
  {
    title: 'I Just Wanted to Fish (Blender MCP pur)',
    cost: '~20 € à 100 €',
    time: 'Démo Steam en 2 semaines',
    detail: 'Modélisation 3D entièrement pilotée dans Blender par Claude via MCP, zéro générateur 3D payant.',
  },
  {
    title: 'Démo Tramontane (12 h chrono — Multi-agents)',
    cost: '5 112 $ au total',
    time: '12 h (~30 min d’action humaine)',
    detail: 'Détail réel : 3 913 $ pour 10,12 Mds de tokens Claude · 686 $ images/3D/vidéos/audio · 436 $ pour 69 h de GPU cloud · 76 $ intérieurs fenêtres.',
  },
  {
    title: 'MMO de Stefan 3D AI (Abonnements vs API)',
    cost: '~4 000 $ réels (vs ~21 000 $ API)',
    time: 'Plusieurs mois',
    detail: 'Preuve chiffrée qu’utiliser des abonnements fixes + location ponctuelle de VM Cloud coûte 5× moins cher que la facturation API brute.',
  },
];

function computeEstimate(sim: SimulatorState) {
  // Base cost ranges in euros (min, max)
  const assetCost: [number, number][] = [
    [0, 15],
    [25, 140],
    [350, 950],
  ];
  const aiCost: [number, number][] = [
    [0, 25],
    [45, 220],
    [1200, 4200],
  ];
  const hwCost: [number, number][] = [
    [0, 0],
    [15, 120],
    [380, 900],
  ];
  const formatMult = [0.85, 1, 1.25][sim.gameFormat];

  const rawMin = Math.round((assetCost[sim.assetMethod][0] + aiCost[sim.aiStrategy][0] + hwCost[sim.hardwareTier][0]) * formatMult);
  const rawMax = Math.round((assetCost[sim.assetMethod][1] + aiCost[sim.aiStrategy][1] + hwCost[sim.hardwareTier][1]) * formatMult);

  let timeEst = '1 à 3 jours';
  if (sim.gameFormat === 0) {
    timeEst = sim.aiStrategy === 2 ? 'Quelques heures' : '1 à 3 jours';
  } else if (sim.gameFormat === 1) {
    timeEst = sim.hardwareTier === 2 ? '1 à 2 jours' : '1 à 3 semaines';
  } else {
    if (sim.aiStrategy === 2 && sim.hardwareTier === 2) {
      timeEst = '12 h à 3 jours (mode studio intensif)';
    } else if (sim.aiStrategy === 1) {
      timeEst = '3 à 6 semaines';
    } else {
      timeEst = '6 à 12 semaines (rythme indé)';
    }
  }

  let vram = 'Aucune GPU dédiée requise (PC/Mac standard)';
  if (sim.hardwareTier === 2) {
    vram = '8 × 48–96 Go VRAM dans le cloud (rien exigé sur ton PC)';
  } else if (sim.hardwareTier === 1) {
    vram = '24 Go VRAM sur la VM Cloud (ton PC sert juste d’écran)';
  } else if (sim.gameFormat === 2) {
    vram = '12 à 24 Go VRAM recommandés en local (8 Go possibles sur Godot 4)';
  } else if (sim.gameFormat === 1) {
    vram = '6 à 12 Go VRAM confortables (PC milieu de gamme suffisant pour Godot/Unity)';
  }

  let advice = 'Combinaison très saine pour débuter sans stress financier : avance par petites sessions dédiées.';
  if (sim.aiStrategy === 2) {
    advice =
      'Attention : la facturation API intensive coûte 5 à 10× plus cher que des abonnements fixes (cf. 3 913 $ de tokens sur Tramontane). Fixe un plafond strict ou passe à des abonnements mensuels.';
  } else if (sim.hardwareTier === 2) {
    advice =
      'Une ferme multi-GPU n’est utile que si tu lances 10+ agents en parallèle. Pour un créateur seul, 1 VM Cloud 24 Go (ou ton PC local) suffit amplement.';
  } else if (sim.gameFormat === 2 && sim.hardwareTier === 0 && sim.assetMethod === 2) {
    advice =
      'Un gros jeu 3D avec 80+ modèles peut saturer un PC classique sous Unreal 5.9 : privilégie Godot 4 / Unity ou loue ponctuellement une VM Cloud 24 Go.';
  }

  return { minEur: rawMin, maxEur: Math.max(rawMin + 10, rawMax), timeEst, vram, advice };
}

export const TabBudget: React.FC<TabBudgetProps> = ({ simulator, onChangeSimulator }) => {
  const est = computeEstimate(simulator);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
          Simulateur Coût &amp; Matériel
        </h1>
        <p className="text-[var(--text-secondary)] m-0">
          Ajuste les 4 curseurs ci-dessous pour estimer honnêtement ton budget, ton temps et tes besoins matériels avant de dépenser le moindre euro.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Colonne Curseurs */}
        <section className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] m-0">
            Paramètres de ton projet
          </h2>

          {SLIDER_CONFIGS.map((cfg) => {
            const currentVal = simulator[cfg.key];
            const currentOption = cfg.options[currentVal];
            return (
              <div key={cfg.key} className="space-y-2.5 pb-4 border-b border-[var(--border-hairline)] last:border-b-0 last:pb-0">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <label htmlFor={`sim-${cfg.key}`} className="font-bold text-[var(--text-primary)]">
                    {cfg.label}
                  </label>
                  <span className="text-sm font-bold text-[var(--accent)]">
                    {currentOption.title}
                  </span>
                </div>

                <input
                  id={`sim-${cfg.key}`}
                  type="range"
                  min={0}
                  max={2}
                  step={1}
                  value={currentVal}
                  aria-valuetext={currentOption.title}
                  onChange={(e) =>
                    onChangeSimulator({ [cfg.key]: Number(e.target.value) as 0 | 1 | 2 })
                  }
                  className="atelier-slider"
                />

                <div className="grid grid-cols-3 gap-2">
                  {cfg.options.map((opt, idx) => {
                    const active = currentVal === idx;
                    return (
                      <button
                        key={opt.short}
                        type="button"
                        onClick={() => onChangeSimulator({ [cfg.key]: idx as 0 | 1 | 2 })}
                        aria-pressed={active}
                        className={`min-h-[48px] px-2 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Colonne Résultats */}
        <aside className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <Calculator className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--text-primary)] m-0">
              Estimation indicative
            </h2>
          </div>

          <div className="rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-4">
            <p className="text-sm font-bold text-[var(--text-muted)] m-0">Fourchette budgétaire estimée</p>
            <p className="text-3xl sm:text-4xl font-bold font-mono-code text-[var(--accent)] m-0 mt-1 tabular-nums">
              {est.minEur.toLocaleString('fr-FR')} € – {est.maxEur.toLocaleString('fr-FR')} €
            </p>
          </div>

          <dl className="space-y-3 m-0">
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex items-start gap-3">
              <Clock className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="text-xs font-bold text-[var(--text-muted)]">Temps estimé</dt>
                <dd className="text-base font-bold text-[var(--text-primary)] m-0 mt-0.5">{est.timeEst}</dd>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex items-start gap-3">
              <Cpu className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="text-xs font-bold text-[var(--text-muted)]">VRAM &amp; Matériel recommandés</dt>
                <dd className="text-sm font-bold text-[var(--text-primary)] m-0 mt-0.5">{est.vram}</dd>
              </div>
            </div>
          </dl>

          <div className="rounded-xl bg-[var(--warn-bg)] border border-[var(--warn-border)] p-4 flex items-start gap-2.5 text-sm text-[var(--warn-text)]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="m-0">
              <strong>Conseil honnête :</strong> {est.advice}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-muted)]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="m-0">
              <strong>Ordres de grandeur indicatifs basés sur des retours publics réels — pas un devis garanti.</strong>
            </p>
          </div>
        </aside>
      </div>

      {/* Comparaison directe avec les vrais chiffres documentés */}
      <section aria-labelledby="heading-benchmarks" className="space-y-4">
        <div>
          <h2 id="heading-benchmarks" className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">
            Comparaison avec 4 projets réels documentés
          </h2>
          <p className="text-sm text-[var(--text-muted)] m-0 mt-1">
            Pour situer ton projet face aux vrais retours publiés par des créateurs indépendants et des studios IA.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DOCUMENTED_BENCHMARKS.map((b) => (
            <article
              key={b.title}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] m-0">
                  {b.title}
                </h3>
                <span className="font-mono-code font-bold text-sm text-[var(--accent)] shrink-0 tabular-nums">
                  {b.cost}
                </span>
              </div>
              <p className="text-sm font-bold text-[var(--text-muted)] m-0">Durée : {b.time}</p>
              <p className="text-sm text-[var(--text-secondary)] m-0">{b.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
