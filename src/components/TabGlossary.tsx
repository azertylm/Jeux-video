import React, { useMemo, useState } from 'react';
import { Search, ExternalLink, Copy, BookOpen } from 'lucide-react';
import { GLOSSARY_TERMS, GlossaryTerm, VERIFIED_RESOURCES } from '../data/glossaryData';
import { copyToClipboard } from '../utils/clipboard';

interface TabGlossaryProps {
  onNotify: (msg: string) => void;
}

const CATEGORIES: ('Tous' | GlossaryTerm['category'])[] = [
  'Tous',
  'IA & Méthode',
  '3D & Visuels',
  'Moteur & Qualité',
  'Budget & Technique',
];

export const TabGlossary: React.FC<TabGlossaryProps> = ({ onNotify }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Tous' | GlossaryTerm['category']>('Tous');

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (category !== 'Tous' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.simpleDef.toLowerCase().includes(q) ||
        item.concreteExample.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const resourceGroups = useMemo(() => {
    const groups = ['Vidéos & Méthodes de référence', 'Moteurs & Création 3D gratuits', 'Ressources & Publication'] as const;
    return groups.map((g) => ({
      title: g,
      items: VERIFIED_RESOURCES.filter((r) => r.group === g),
    }));
  }, []);

  const handleCopyMcp = async () => {
    const ok = await copyToClipboard('https://mcp.higgsfield.ai/mcp');
    onNotify(ok ? 'URL Higgsfield MCP copiée.' : 'Copie impossible automatiquement.');
  };

  return (
    <div className="space-y-8">
      {/* En-tête + Recherche */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-balance m-0">
            Glossaire &amp; Ressources (Zéro Jargon)
          </h1>
          <p className="text-[var(--text-secondary)] m-0">
            Tous les mots techniques traduits en français simple avec un exemple concret, suivis de l’annuaire des liens vérifiés.
          </p>
        </div>

        <div className="relative">
          <label htmlFor="glossary-search" className="sr-only">
            Rechercher un terme dans le glossaire
          </label>
          <Search
            className="w-5 h-5 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un mot (ex. MCP, Rigging, Smart UV, Heatmap, VRAM…)"
            className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-strong)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer le glossaire par catégorie">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[var(--accent)] text-[var(--accent-on)] border-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-hairline)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Liste des termes */}
      <section aria-labelledby="heading-terms" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="heading-terms" className="text-xl font-bold text-[var(--text-primary)] m-0 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>Lexique illustré ({filteredTerms.length} termes)</span>
          </h2>
        </div>

        {filteredTerms.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-2">
            <p className="font-bold text-[var(--text-primary)] m-0">Aucun terme trouvé pour « {query} ».</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('Tous');
              }}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] font-bold text-sm text-[var(--accent)] cursor-pointer"
            >
              Réafficher les 17 termes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTerms.map((item) => (
              <article
                key={item.term}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-2.5"
              >
                <p className="text-xs font-bold text-[var(--accent)] m-0">{item.category}</p>
                <h3 className="text-lg font-bold text-[var(--text-primary)] m-0">{item.term}</h3>
                <p className="text-sm text-[var(--text-secondary)] m-0">{item.simpleDef}</p>
                <p className="text-sm text-[var(--text-muted)] m-0 pt-2 border-t border-[var(--border-hairline)]">
                  <strong>Exemple concret :</strong> {item.concreteExample}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Annuaire de ressources vérifiées */}
      <section aria-labelledby="heading-resources" className="space-y-6">
        <div className="space-y-1">
          <h2 id="heading-resources" className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] m-0">
            Annuaire des ressources vérifiées
          </h2>
          <p className="text-sm text-[var(--text-muted)] m-0">
            Tous les liens ci-dessous s’ouvrent proprement dans un nouvel onglet.
          </p>
        </div>

        {resourceGroups.map((group) => (
          <div key={group.title} className="space-y-3">
            <h3 className="text-lg font-bold text-[var(--accent)] m-0">{group.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {group.items.map((res) => {
                const isMcpUrl = res.url === 'https://mcp.higgsfield.ai/mcp';
                return (
                  <div
                    key={res.url}
                    className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-base text-[var(--text-primary)] m-0">{res.title}</p>
                      <p className="text-sm text-[var(--text-secondary)] m-0">{res.description}</p>
                      <p className="text-xs font-mono-code text-[var(--text-muted)] m-0 break-all">{res.url}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {isMcpUrl ? (
                        <button
                          type="button"
                          onClick={handleCopyMcp}
                          className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-on)] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copier l’URL MCP</span>
                        </button>
                      ) : (
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[48px] px-4 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--accent)] font-bold text-sm inline-flex items-center gap-2 no-underline hover:border-[var(--accent)]"
                        >
                          <span>Ouvrir le site</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
