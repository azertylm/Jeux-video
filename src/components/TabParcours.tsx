import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, AlertTriangle, Layers, ArrowRight } from 'lucide-react';
import { AtelierState, ProfileId, StackSelection } from '../types';
import { BRICK_CATEGORIES, getOptionById, REAL_PROFILES } from '../data/profiles';

interface TabParcoursProps {
  state: AtelierState;
  onSelectProfile: (profileId: ProfileId) => void;
  onChangeStackBrick: (key: keyof StackSelection, optionId: string) => void;
  onGoNext: () => void;
}

export const TabParcours: React.FC<TabParcoursProps> = ({
  state,
  onSelectProfile,
  onChangeStackBrick,
  onGoNext,
}) => {
  const [openCategory, setOpenCategory] = useState<keyof StackSelection | null>('brain');

  const activeProfile = REAL_PROFILES.find((p) => p.id === state.selectedProfileId) || REAL_PROFILES[0];

  return (
    <div className="space-y-8">
      {/* Intro honnête */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
          Mon Parcours &amp; Outils
        </h1>
        <p className="text-[var(--text-secondary)] m-0 max-w-3xl">
          Avant d’écrire la moindre consigne, choisis un <strong>parcours réel</strong> adapté à ton budget et à ton ordinateur. Tous les guides, prompts et fichiers{' '}
          <code className="font-mono-code font-bold text-[var(--accent)]">GAME.md</code> /{' '}
          <code className="font-mono-code font-bold text-[var(--accent)]">HOW_TO_WORK.md</code> des onglets suivants s’adaptent automatiquement à tes choix.
        </p>
        <p className="text-sm text-[var(--text-muted)] m-0">
          Promesse honnête : cette application ne fabrique pas un jeu AAA en un clic dans le navigateur. Elle est ton compagnon pas-à-pas à garder ouvert sur téléphone à côté de ton ordinateur.
        </p>
      </section>

      {/* Les 5 Parcours Réels */}
      <section aria-labelledby="heading-profiles" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="heading-profiles" className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">
              1. Choisir un parcours pré-configuré (5 projets réels)
            </h2>
            <p className="text-sm text-[var(--text-muted)] m-0 mt-1">
              Basé sur des retours publics documentés — budgets, matériel et durées vérifiés.
            </p>
          </div>
          <p className="text-sm font-bold text-[var(--accent)] m-0">
            Actif : {activeProfile.number}. {activeProfile.title}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {REAL_PROFILES.map((profile) => {
            const isSelected = state.selectedProfileId === profile.id;
            return (
              <article
                key={profile.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-2 ring-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                } ${profile.warningBox ? 'lg:col-span-2' : ''}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--accent)] m-0 tabular-nums">
                        Parcours {profile.number} · {profile.budgetLabel}
                      </p>
                      <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] m-0 mt-1">
                        {profile.title}
                      </h3>
                    </div>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ok-text)] shrink-0">
                        <Check className="w-5 h-5" aria-hidden="true" />
                        Sélectionné
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[var(--text-muted)] m-0">
                    <strong>Temps :</strong> {profile.timeLabel} <span aria-hidden="true">·</span>{' '}
                    <strong>Matériel :</strong> {profile.hardwareLabel}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-[var(--border-hairline)]">
                    <p className="text-sm font-bold text-[var(--text-primary)] m-0">
                      Inspiration réelle : {profile.inspirationTitle}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] m-0">{profile.inspirationDesc}</p>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] m-0">
                    <strong>Stack type :</strong> {profile.stackSummary}
                  </p>

                  <p className="text-sm text-[var(--text-muted)] m-0">
                    <strong>Idéal si :</strong> {profile.idealFor}
                  </p>

                  {profile.warningBox && (
                    <div className="rounded-xl bg-[var(--warn-bg)] border border-[var(--warn-border)] p-4 space-y-3 mt-2">
                      <div className="flex items-start gap-2.5 text-[var(--warn-text)]">
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="font-bold m-0">{profile.warningBox.title}</p>
                          <p className="text-sm font-bold m-0 mt-0.5 tabular-nums">
                            {profile.warningBox.totalLine}
                          </p>
                        </div>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 m-0">
                        {profile.warningBox.breakdown.map((row) => (
                          <div
                            key={row.label}
                            className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3"
                          >
                            <dt className="text-sm text-[var(--text-secondary)]">{row.label}</dt>
                            <dd className="text-sm font-bold font-mono-code text-[var(--text-primary)] m-0 shrink-0 tabular-nums">
                              {row.amount}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="text-sm text-[var(--warn-text)] m-0">
                        {profile.warningBox.stefanComparison}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProfile(profile.id)}
                  aria-pressed={isSelected}
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-base transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--accent-on)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent)]'
                  }`}
                >
                  {isSelected ? 'Parcours actif (cliquer pour réappliquer ses outils)' : `Choisir le parcours ${profile.number}`}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Configurateur libre par brique */}
      <section aria-labelledby="heading-configurator" className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-6 h-6 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <h2 id="heading-configurator" className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">
              2. Personnaliser librement chaque brique de ma stack
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] m-0">
            Tu peux remplacer n’importe quel outil ci-dessous : compare le coût, la difficulté, les points forts et les limites.
          </p>
        </div>

        <div className="space-y-3">
          {BRICK_CATEGORIES.map((category) => {
            const currentId = state.stack[category.key];
            const currentOpt = getOptionById(category.key, currentId);
            const isOpen = openCategory === category.key;

            return (
              <div
                key={category.key}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenCategory(isOpen ? null : category.key)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[64px] px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--accent)] m-0">
                      Brique {category.number} · {category.title}
                    </p>
                    <p className="text-base font-bold text-[var(--text-primary)] m-0 mt-0.5 truncate">
                      Choix actuel : {currentOpt.name}
                    </p>
                  </div>
                  <span className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shrink-0">
                    {isOpen ? <ChevronUp className="w-5 h-5" aria-hidden="true" /> : <ChevronDown className="w-5 h-5" aria-hidden="true" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[var(--border-hairline)] space-y-3">
                    <p className="text-sm text-[var(--text-muted)] m-0">{category.subtitle}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {category.options.map((opt) => {
                        const active = currentId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeStackBrick(category.key, opt.id)}
                            aria-pressed={active}
                            className={`text-left rounded-xl p-4 border transition-colors cursor-pointer space-y-2 ${
                              active
                                ? 'bg-[var(--accent-soft)] border-[var(--accent)] ring-2 ring-[var(--accent)]'
                                : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-bold text-base text-[var(--text-primary)]">{opt.name}</span>
                              {active && <Check className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />}
                            </div>
                            <p className="text-sm text-[var(--text-muted)] m-0">
                              <strong>Coût :</strong> {opt.cost} <span aria-hidden="true">·</span>{' '}
                              <strong>Niveau :</strong> {opt.difficulty}
                            </p>
                            <p className="text-sm text-[var(--ok-text)] m-0">
                              <strong>Atout :</strong> {opt.strengths}
                            </p>
                            <p className="text-sm text-[var(--text-secondary)] m-0">
                              <strong>Limite :</strong> {opt.limits}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA vers Onglet 2 */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onGoNext}
          className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 transition-opacity"
        >
          <span>Passer à l’étape créative : Les 5 Questions</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
