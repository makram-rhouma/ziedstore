/** Titre de page admin avec sur-titre et actions. */
export function EnTete({ titre, sous, children }: { titre: string; sous?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 px-4 pb-5 pt-6 lg:px-8 lg:pt-8">
      <div>
        {sous && <p className="eyebrow !text-[11px]">{sous}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight lg:text-3xl">{titre}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
