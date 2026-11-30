/** Décor discret du hero selon store_settings.theme_event (lignes or, aucun texte). */
export function DecorSaisonnier({ theme }: { theme: string }) {
  if (theme === "ramadan" || theme === "aid") {
    return (
      <svg aria-hidden="true" className="pointer-events-none absolute right-[6%] top-0 h-56 w-72 opacity-80 lg:h-72 lg:w-96" viewBox="0 0 320 240" fill="none" stroke="#D4A853" strokeWidth="1.4">
        {/* croissant */}
        <path d="M250 40a34 34 0 1 0 24 58 28 28 0 1 1-24-58Z" fill="rgba(212,168,83,.12)" />
        {/* lanternes suspendues */}
        {[[70, 90], [150, 130], [205, 70]].map(([x, h], i) => (
          <g key={i} className="origin-top [animation:balance_6s_ease-in-out_infinite_alternate]" style={{ animationDelay: `${i * 0.8}s`, transformOrigin: `${x}px 0px` }}>
            <path d={`M${x} 0v${h}`} strokeOpacity=".5" />
            <path d={`M${x - 10} ${h + 6}h20l-4-6h-12zM${x - 12} ${h + 6}q12 34 24 0M${x - 12} ${h + 6}q-2 22 12 34q14-12 12-34M${x - 6} ${h + 40}h12`} />
            <circle cx={x} cy={h + 24} r="3" fill="#F2D98F" stroke="none" className="[animation:lueur_2.4s_ease-in-out_infinite_alternate]" />
          </g>
        ))}
        {theme === "aid" && [[40, 30], [120, 20], [290, 150]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 6}v12M${x - 6} ${y}h12`} />)}
      </svg>
    );
  }
  if (theme === "soldes")
    return <span aria-hidden="true" className="pointer-events-none absolute -right-16 top-10 rotate-[32deg] bg-promo px-20 py-2 text-sm font-extrabold uppercase tracking-[0.3em] text-white shadow-lg">Soldes</span>;
  return null;
}
