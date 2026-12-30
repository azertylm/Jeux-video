import React from 'react';

export const FramingDiagrams: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Diagramme 1 : Personnage Pose A/T vs Erreur */}
      <figure className="m-0 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-3">
        <figcaption className="font-bold text-sm text-[var(--text-primary)]">
          Règle d’or #1 — Personnages : pose en A ou T, fond gris uni
        </figcaption>
        <svg
          viewBox="0 0 320 175"
          className="w-full h-auto rounded-lg"
          role="img"
          aria-label="Comparaison entre une bonne pose en A bras écartés sur fond gris neutre et une mauvaise pose bras collés au corps"
        >
          {/* Bonne pose */}
          <rect x="6" y="6" width="148" height="163" rx="10" fill="#cbd5e1" stroke="#065f46" strokeWidth="2.5" />
          <text x="80" y="26" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700">
            BON : Pose en A
          </text>
          {/* Tête */}
          <circle cx="80" cy="52" r="13" fill="#1e293b" />
          {/* Torse */}
          <rect x="68" y="68" width="24" height="44" rx="6" fill="#1e293b" />
          {/* Bras écartés */}
          <line x1="68" y1="74" x2="38" y2="108" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
          <line x1="92" y1="74" x2="122" y2="108" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
          {/* Jambes écartées */}
          <line x1="74" y1="110" x2="66" y2="152" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
          <line x1="86" y1="110" x2="94" y2="152" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
          {/* Flèches d'espace sous les bras */}
          <text x="80" y="164" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">
            Bras détachés · Fond uni
          </text>

          {/* Mauvaise pose */}
          <rect x="166" y="6" width="148" height="163" rx="10" fill="#e2e8f0" stroke="#991b1b" strokeWidth="2.5" />
          <text x="240" y="26" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700">
            À ÉVITER : Bras collés
          </text>
          {/* Décor parasite derrière */}
          <rect x="176" y="75" width="22" height="75" fill="#94a3b8" opacity="0.55" />
          <circle cx="292" cy="60" r="14" fill="#94a3b8" opacity="0.55" />
          {/* Personnage bras soudés */}
          <circle cx="240" cy="52" r="13" fill="#475569" />
          <rect x="223" y="68" width="34" height="48" rx="8" fill="#475569" />
          <rect x="229" y="114" width="22" height="38" rx="5" fill="#475569" />
          {/* Croix rouge */}
          <line x1="215" y1="78" x2="265" y2="128" stroke="#dc2626" strokeWidth="3.5" />
          <line x1="265" y1="78" x2="215" y2="128" stroke="#dc2626" strokeWidth="3.5" />
          <text x="240" y="164" textAnchor="middle" fill="#991b1b" fontSize="10" fontWeight="700">
            Bras soudés en 3D !
          </text>
        </svg>
        <p className="text-xs text-[var(--text-muted)] m-0">
          Sans espace entre les bras et le torse, le convertisseur 3D fusionne les bras au corps et bloque toute animation.
        </p>
      </figure>

      {/* Diagramme 2 : Bâtiment isolé trois-quarts */}
      <figure className="m-0 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-3">
        <figcaption className="font-bold text-sm text-[var(--text-primary)]">
          Règle d’or #2 — Bâtiments &amp; Objets : trois-quarts 100 % isolés
        </figcaption>
        <svg
          viewBox="0 0 320 175"
          className="w-full h-auto rounded-lg"
          role="img"
          aria-label="Schéma d'un bâtiment vu de trois-quarts entièrement isolé sur fond gris neutre sans aucun décor autour"
        >
          <rect x="6" y="6" width="308" height="163" rx="10" fill="#cbd5e1" stroke="#0f52ba" strokeWidth="2.5" />
          <text x="160" y="26" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700">
            Vue trois-quarts complète · Zéro décor autour
          </text>
          {/* Façade avant */}
          <polygon points="98,74 176,62 176,138 98,146" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          {/* Façade latérale */}
          <polygon points="176,62 224,78 224,142 176,138" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          {/* Toit */}
          <polygon points="90,75 137,38 184,61 176,63" fill="#0f52ba" stroke="#0f172a" strokeWidth="2" />
          <polygon points="137,38 190,48 230,79 176,62" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2" />
          {/* Fenêtres chaudes */}
          <rect x="112" y="84" width="18" height="22" rx="2" fill="#fbbf24" />
          <rect x="144" y="80" width="18" height="22" rx="2" fill="#fbbf24" />
          {/* Porte */}
          <rect x="128" y="114" width="18" height="29" rx="2" fill="#92400e" />
          {/* Cadre d'isolation pointillé */}
          <rect x="74" y="34" width="172" height="118" rx="6" fill="none" stroke="#0f52ba" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="160" y="164" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700">
            Base et toit visibles · Aucun arbre, route ou ciel
          </text>
        </svg>
        <p className="text-xs text-[var(--text-muted)] m-0">
          Toujours isoler le bâtiment ou l’arme sur fond uni pour éviter que la 3D ne colle des morceaux de trottoir ou d’arbres.
        </p>
      </figure>
    </div>
  );
};
