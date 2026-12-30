import React, { useRef, useState } from 'react';
import {
  Copy,
  Download,
  Upload,
  RotateCcw,
  FileText,
  Terminal,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import { AtelierState } from '../types';
import { generateGameMd, generateHowToWorkMd, generatePrompts } from '../utils/generators';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

interface TabDocumentsProps {
  state: AtelierState;
  speakingId: string | null;
  onToggleRead: (id: string, text: string) => void;
  onImportState: (imported: Partial<AtelierState>) => void;
  onResetState: () => void;
  onNotify: (msg: string) => void;
}

export const TabDocuments: React.FC<TabDocumentsProps> = ({
  state,
  speakingId,
  onToggleRead,
  onImportState,
  onResetState,
  onNotify,
}) => {
  const [docSection, setDocSection] = useState<'game' | 'how' | 'prompts'>('game');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const gameMd = generateGameMd(state);
  const howToWorkMd = generateHowToWorkMd(state);
  const prompts = generatePrompts(state);

  const gameWords = gameMd.split(/\s+/).filter(Boolean).length;
  const howWords = howToWorkMd.split(/\s+/).filter(Boolean).length;

  const handleCopy = async (content: string, label: string) => {
    const ok = await copyToClipboard(content);
    onNotify(ok ? `${label} copié dans le presse-papiers.` : 'Impossible de copier automatiquement.');
  };

  const handleDownloadMd = (filename: string, content: string) => {
    downloadTextFile(filename, content, 'text/markdown;charset=utf-8');
    onNotify(`Fichier ${filename} téléchargé sur ton appareil.`);
  };

  const handleExportJson = () => {
    const slug = (state.questions.projectName || 'atelier-jeu-ia')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadTextFile(
      `${slug || 'atelier-jeu-ia'}-sauvegarde.json`,
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8'
    );
    onNotify('Sauvegarde complète (.json) exportée.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as Partial<AtelierState>;
        if (!parsed || typeof parsed !== 'object') throw new Error('Format invalide');
        onImportState(parsed);
        onNotify('Sauvegarde .json importée avec succès !');
      } catch {
        onNotify('Fichier .json invalide : vérifie qu’il provient bien d’Atelier Jeu IA.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* En-tête + Actions export/import */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
            Mes Documents &amp; Prompts (100 % Local)
          </h1>
          <p className="text-[var(--text-secondary)] m-0">
            Générés en temps réel sur ton appareil à partir de ta stack (Onglet 1) et de tes 5 questions (Onglet 2). Aucune clé API ni serveur requis.
          </p>
        </div>

        {/* Boutons d'accès rapide aux 3 sous-vues */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="Documents générés">
          <button
            type="button"
            role="tab"
            aria-selected={docSection === 'game'}
            onClick={() => setDocSection('game')}
            className={`min-h-[52px] px-4 py-2.5 rounded-xl font-bold text-sm border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              docSection === 'game'
                ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>GAME.md (~{gameWords} mots)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={docSection === 'how'}
            onClick={() => setDocSection('how')}
            className={`min-h-[52px] px-4 py-2.5 rounded-xl font-bold text-sm border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              docSection === 'how'
                ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>HOW_TO_WORK.md (~{howWords} mots)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={docSection === 'prompts'}
            onClick={() => setDocSection('prompts')}
            className={`min-h-[52px] px-4 py-2.5 rounded-xl font-bold text-sm border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              docSection === 'prompts'
                ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Les 10 Prompts (P1 → P10)</span>
          </button>
        </div>
      </section>

      {/* VUE GAME.md */}
      {docSection === 'game' && (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] m-0">
                1. Fichier <code className="font-mono-code text-[var(--accent)]">GAME.md</code>
              </h2>
              <p className="text-sm text-[var(--text-muted)] m-0 mt-0.5">
                Synthèse des 5 questions, critères vérifiables par zone, arborescence MODELS/ et zones ouvertes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy(gameMd, 'GAME.md')}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copier</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadMd('GAME.md', gameMd)}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Télécharger GAME.md</span>
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs sm:text-sm font-mono-code text-[var(--text-primary)] whitespace-pre-wrap break-words max-h-[65vh] overflow-y-auto m-0 leading-relaxed">
            {gameMd}
          </pre>
        </section>
      )}

      {/* VUE HOW_TO_WORK.md */}
      {docSection === 'how' && (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] m-0">
                2. Fichier <code className="font-mono-code text-[var(--accent)]">HOW_TO_WORK.md</code>
              </h2>
              <p className="text-sm text-[var(--text-muted)] m-0 mt-0.5">
                Les 10 règles opérationnelles de Stefan 3D AI + prompt interne de l’Agent Juge, adaptés automatiquement à ton parcours.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy(howToWorkMd, 'HOW_TO_WORK.md')}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copier</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadMd('HOW_TO_WORK.md', howToWorkMd)}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Télécharger HOW_TO_WORK.md</span>
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs sm:text-sm font-mono-code text-[var(--text-primary)] whitespace-pre-wrap break-words max-h-[65vh] overflow-y-auto m-0 leading-relaxed">
            {howToWorkMd}
          </pre>
        </section>
      )}

      {/* VUE 10 PROMPTS */}
      {docSection === 'prompts' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[var(--text-primary)] m-0">
              3. Bibliothèque des 10 Prompts prêts à dicter / copier
            </h2>
            <button
              type="button"
              onClick={() => {
                const bundle = prompts
                  .map((p) => `## ${p.code} — ${p.title} (${p.stepRef})\n${p.whenToUse}\n\n${p.content}`)
                  .join('\n\n---\n\n');
                handleDownloadMd('PROMPTS_ATELIER_JEU_IA.md', bundle);
              }}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Télécharger les 10 prompts (.md)</span>
            </button>
          </div>

          <div className="space-y-4">
            {prompts.map((prompt) => {
              const isReading = speakingId === `prompt-${prompt.id}`;
              return (
                <article
                  key={prompt.id}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--accent)] m-0 font-mono-code">
                        {prompt.code} · {prompt.stepRef}
                      </p>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] m-0 mt-0.5">
                        {prompt.title}
                      </h3>
                      <p className="text-sm text-[var(--text-muted)] m-0 mt-0.5">{prompt.whenToUse}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleRead(`prompt-${prompt.id}`, prompt.content)}
                        aria-label={isReading ? `Arrêter la lecture de ${prompt.code}` : `Écouter le prompt ${prompt.code}`}
                        className={`min-h-[48px] min-w-[48px] px-3 rounded-xl border inline-flex items-center justify-center cursor-pointer ${
                          isReading
                            ? 'bg-[var(--ok-bg)] text-[var(--ok-text)] border-[var(--ok-border)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                        }`}
                      >
                        {isReading ? <VolumeX className="w-5 h-5" aria-hidden="true" /> : <Volume2 className="w-5 h-5" aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(prompt.content, `Prompt ${prompt.code}`)}
                        className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copier</span>
                      </button>
                    </div>
                  </div>

                  <pre className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono-code text-[var(--text-primary)] whitespace-pre-wrap break-words m-0">
                    {prompt.content}
                  </pre>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Sauvegarde & Réinitialisation locale */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] m-0">
            Sauvegarde complète de mon atelier (.json)
          </h2>
          <p className="text-sm text-[var(--text-muted)] m-0">
            Tout est enregistré automatiquement sur cet appareil (clé locale <code className="font-mono-code">ab_atelier_jeu_ia_v1</code>). Exporte un fichier <code className="font-mono-code">.json</code> pour transférer ton projet entre téléphone et ordinateur.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Exporter tout (.json)</span>
          </button>

          <label className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:border-[var(--accent)]">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Importer un .json</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger-text)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Réinitialiser l’atelier</span>
          </button>
        </div>

        {confirmReset && (
          <div
            role="alertdialog"
            aria-labelledby="reset-dialog-title"
            className="rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5 text-[var(--danger-text)]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p id="reset-dialog-title" className="font-bold m-0">
                  Confirmer la réinitialisation complète ?
                </p>
                <p className="text-sm m-0 mt-0.5">
                  Toutes tes réponses aux 5 questions, ta stack et tes cases cochées sur cet appareil seront effacées. Pense à exporter un .json avant si besoin.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetState();
                  setConfirmReset(false);
                }}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--danger-text)] text-white font-bold text-sm cursor-pointer"
              >
                Oui, tout réinitialiser
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-sm cursor-pointer"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
