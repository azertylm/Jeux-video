import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  SlidersHorizontal,
  MessageSquareText,
  ListChecks,
  FileCode2,
  Calculator,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { AtelierState, ProfileId, QuestionsState, SimulatorState, StackSelection, TabId } from './types';
import { createDefaultState, loadState, saveState } from './storage';
import { REAL_PROFILES } from './data/profiles';
import { useAbTheme } from './hooks/useAbTheme';
import { useVoiceDictation, useVoiceReader } from './hooks/useVoice';
import { TabParcours } from './components/TabParcours';
import { TabQuestions } from './components/TabQuestions';
import { TabGuide } from './components/TabGuide';
import { TabDocuments } from './components/TabDocuments';
import { TabBudget } from './components/TabBudget';
import { TabGlossary } from './components/TabGlossary';

interface TabNavItem {
  id: TabId;
  desktopLabel: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const TABS: TabNavItem[] = [
  { id: 'parcours', desktopLabel: '1. Parcours & Outils', mobileLabel: 'Parcours', icon: SlidersHorizontal },
  { id: 'questions', desktopLabel: '2. Les 5 Questions', mobileLabel: '5 Quest.', icon: MessageSquareText },
  { id: 'guide', desktopLabel: '3. Guide 9 Étapes', mobileLabel: 'Guide', icon: ListChecks },
  { id: 'documents', desktopLabel: '4. Docs & Prompts', mobileLabel: 'Docs', icon: FileCode2 },
  { id: 'budget', desktopLabel: '5. Budget & Matériel', mobileLabel: 'Budget', icon: Calculator },
  { id: 'glossaire', desktopLabel: '6. Glossaire', mobileLabel: 'Glossaire', icon: BookOpen },
];

export default function App() {
  useAbTheme();

  const [state, setState] = useState<AtelierState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('parcours');
  const [toast, setToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
    }, 3600);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const { listeningField, toggleDictation } = useVoiceDictation(notify);
  const { speakingId, toggleRead, stopReading } = useVoiceReader(notify);

  const switchTab = useCallback(
    (tab: TabId) => {
      stopReading();
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [stopReading]
  );

  const handleSelectProfile = useCallback(
    (profileId: ProfileId) => {
      const preset = REAL_PROFILES.find((p) => p.id === profileId);
      if (!preset) return;
      setState((prev) => ({
        ...prev,
        selectedProfileId: profileId,
        stack: { ...preset.defaultStack },
      }));
      notify(`Parcours « ${preset.title} » activé : tes guides et prompts ont été mis à jour.`);
    },
    [notify]
  );

  const handleChangeStackBrick = useCallback(
    (key: keyof StackSelection, optionId: string) => {
      setState((prev) => ({
        ...prev,
        stack: { ...prev.stack, [key]: optionId },
      }));
      notify('Brique logicielle mise à jour dans ta stack et tes fichiers .md.');
    },
    [notify]
  );

  const handleUpdateQuestions = useCallback((patch: Partial<QuestionsState>) => {
    setState((prev) => ({
      ...prev,
      questions: { ...prev.questions, ...patch },
    }));
  }, []);

  const handleToggleStep = useCallback((stepKey: string) => {
    setState((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [stepKey]: !prev.completedSteps[stepKey],
      },
    }));
  }, []);

  const handleToggleStefanRule = useCallback((ruleKey: string) => {
    setState((prev) => ({
      ...prev,
      completedStefanRules: {
        ...prev.completedStefanRules,
        [ruleKey]: !prev.completedStefanRules[ruleKey],
      },
    }));
  }, []);

  const handleTogglePolishCheck = useCallback((checkKey: string) => {
    setState((prev) => ({
      ...prev,
      completedPolishChecks: {
        ...prev.completedPolishChecks,
        [checkKey]: !prev.completedPolishChecks[checkKey],
      },
    }));
  }, []);

  const handleChangeSimulator = useCallback((patch: Partial<SimulatorState>) => {
    setState((prev) => ({
      ...prev,
      simulator: { ...prev.simulator, ...patch },
    }));
  }, []);

  const handleImportState = useCallback((imported: Partial<AtelierState>) => {
    const base = createDefaultState();
    setState({
      ...base,
      ...imported,
      stack: { ...base.stack, ...(imported.stack || {}) },
      questions: {
        ...base.questions,
        ...(imported.questions || {}),
        openZones: {
          ...base.questions.openZones,
          ...(imported.questions?.openZones || {}),
        },
        q5RouteSteps:
          Array.isArray(imported.questions?.q5RouteSteps) && imported.questions.q5RouteSteps.length === 6
            ? imported.questions.q5RouteSteps
            : base.questions.q5RouteSteps,
        heroAssets:
          Array.isArray(imported.questions?.heroAssets) && imported.questions.heroAssets.length > 0
            ? imported.questions.heroAssets
            : base.questions.heroAssets,
      },
      completedSteps: imported.completedSteps || {},
      completedStefanRules: imported.completedStefanRules || {},
      completedPolishChecks: imported.completedPolishChecks || {},
      simulator: { ...base.simulator, ...(imported.simulator || {}) },
    });
  }, []);

  const handleResetState = useCallback(() => {
    setState(createDefaultState());
    notify('Atelier réinitialisé avec succès.');
  }, [notify]);

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      style={{ paddingTop: 'var(--ab-bar-height, 56px)' }}
    >
      {/* Barre d'onglets Desktop sous la barre globale Alphabette */}
      <nav
        aria-label="Navigation des 6 onglets Atelier Jeu IA"
        className="atelier-desktop-nav hidden md:block sticky z-30 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] no-print"
        style={{ top: 'var(--ab-sticky-top, 56px)' }}
      >
        <div className="max-w-6xl mx-auto px-4 lg:px-6 flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[52px] px-3.5 py-2.5 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 border-b-[3px] transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span>{tab.desktopLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="atelier-main flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-7 pb-24 md:pb-12">
        {activeTab === 'parcours' && (
          <TabParcours
            state={state}
            onSelectProfile={handleSelectProfile}
            onChangeStackBrick={handleChangeStackBrick}
            onGoNext={() => switchTab('questions')}
          />
        )}

        {activeTab === 'questions' && (
          <TabQuestions
            questions={state.questions}
            listeningField={listeningField}
            onUpdateQuestions={handleUpdateQuestions}
            onToggleDictation={toggleDictation}
            onNotify={notify}
            onGoNext={() => switchTab('guide')}
          />
        )}

        {activeTab === 'guide' && (
          <TabGuide
            state={state}
            speakingId={speakingId}
            onToggleStep={handleToggleStep}
            onToggleStefanRule={handleToggleStefanRule}
            onTogglePolishCheck={handleTogglePolishCheck}
            onToggleRead={toggleRead}
            onNotify={notify}
            onGoDocuments={() => switchTab('documents')}
          />
        )}

        {activeTab === 'documents' && (
          <TabDocuments
            state={state}
            speakingId={speakingId}
            onToggleRead={toggleRead}
            onImportState={handleImportState}
            onResetState={handleResetState}
            onNotify={notify}
          />
        )}

        {activeTab === 'budget' && (
          <TabBudget simulator={state.simulator} onChangeSimulator={handleChangeSimulator} />
        )}

        {activeTab === 'glossaire' && <TabGlossary onNotify={notify} />}

        <footer className="mt-10 pt-5 border-t border-[var(--border-hairline)] text-xs sm:text-sm text-[var(--text-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="m-0">
            <strong>Atelier Jeu IA</strong> · Du zéro absolu à ton premier jeu vidéo guidé par l’IA.
          </p>
          <p className="m-0">
            100 % local sur ton appareil · Zéro suivi publicitaire · Zéro serveur requis.
          </p>
        </footer>
      </main>

      {/* Notification accessible aria-live */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="fixed left-3 right-3 bottom-[72px] md:bottom-5 md:left-auto md:right-5 md:max-w-md z-50 pointer-events-none"
      >
        {toast && (
          <div className="pointer-events-auto rounded-xl bg-[var(--text-primary)] text-[var(--bg-canvas)] px-4 py-3 shadow-lg border border-[var(--border-strong)] flex items-start gap-2.5 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Barre de navigation basse fixe sur Mobile (6 onglets ≥ 48×48px dès 360px) */}
      <nav
        aria-label="Navigation principale mobile"
        className="atelier-mobile-nav md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] no-print"
      >
        <div className="grid grid-cols-6 w-full">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={tab.desktopLabel}
                className={`min-h-[58px] px-0.5 py-1.5 flex flex-col items-center justify-center gap-1 border-t-[3px] transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-transparent text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden={true} />
                <span className="text-[10.5px] font-bold leading-none tracking-tight whitespace-nowrap">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
