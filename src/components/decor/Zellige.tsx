import { useId } from "react";

/**
 * Filigrane géométrique inspiré du zellige (étoile à 8 branches, khatam) et des
 * clous des portes de Sidi Bou Saïd : fines lignes or, à placer en fond absolu.
 */
export function Zellige({ opacite = 0.08, taille = 72, className = "" }: { opacite?: number; taille?: number; className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} style={{ opacity: opacite }}>
      <defs>
        <pattern id={id} width={taille} height={taille} patternUnits="userSpaceOnUse" viewBox="0 0 72 72">
          <g fill="none" stroke="#D4A853" strokeWidth="0.8">
            {/* étoile à 8 branches = deux carrés superposés */}
            <rect x="21" y="21" width="30" height="30" />
            <rect x="21" y="21" width="30" height="30" transform="rotate(45 36 36)" />
            <circle cx="36" cy="36" r="6" />
            {/* liaisons vers les cellules voisines */}
            <path d="M36 0v14.8M36 57.2V72M0 36h14.8M57.2 36H72" />
            {/* clous des portes aux coins */}
            <circle cx="0" cy="0" r="2.2" /><circle cx="72" cy="0" r="2.2" />
            <circle cx="0" cy="72" r="2.2" /><circle cx="72" cy="72" r="2.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Séparateur de section : ligne or avec une petite étoile au centre. */
export function Separateur({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-4 ${className}`}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-or/60" />
      <svg width="18" height="18" viewBox="0 0 72 72" fill="none" stroke="#D4A853" strokeWidth="4">
        <rect x="21" y="21" width="30" height="30" />
        <rect x="21" y="21" width="30" height="30" transform="rotate(45 36 36)" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-or/60" />
    </div>
  );
}
