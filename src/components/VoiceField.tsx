import React from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  isListening: boolean;
  onChange: (value: string) => void;
  onToggleDictation: () => void;
}

export const VoiceField: React.FC<VoiceFieldProps> = ({
  id,
  label,
  value,
  placeholder,
  hint,
  multiline = true,
  rows = 2,
  isListening,
  onChange,
  onToggleDictation,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <label htmlFor={id} className="block font-bold text-[var(--text-primary)] leading-snug pt-1">
          {label}
        </label>
        <button
          type="button"
          onClick={onToggleDictation}
          aria-pressed={isListening}
          aria-label={isListening ? `Arrêter la dictée pour ${label}` : `Dicter à la voix : ${label}`}
          className={`min-h-[48px] min-w-[48px] px-3 rounded-xl border font-bold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
            isListening
              ? 'bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]'
              : 'bg-[var(--bg-subtle)] text-[var(--accent)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" aria-hidden="true" /> : <Mic className="w-5 h-5" aria-hidden="true" />}
          <span className="hidden sm:inline whitespace-nowrap">{isListening ? 'Stop' : 'Dicter'}</span>
        </button>
      </div>

      {hint && <p className="text-sm text-[var(--text-muted)] m-0">{hint}</p>}

      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[56px] px-3.5 py-3 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] transition-colors resize-y"
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-strong)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] transition-colors"
        />
      )}
    </div>
  );
};
