import Link from "next/link";

/** Onglets par paramètre d'URL (?onglet=…) : partageables et sans JS. */
export function Onglets({ base, actif, onglets }: { base: string; actif: string; onglets: [string, string][] }) {
  return (
    <nav className="mx-4 mb-4 flex gap-1 overflow-x-auto rounded-full bg-noir-2 p-1 lg:mx-8 lg:w-fit" aria-label="Sections">
      {onglets.map(([cle, label]) => (
        <Link key={cle} href={`${base}?onglet=${cle}`} aria-current={actif === cle ? "page" : undefined}
          className={`flex h-10 flex-none items-center rounded-full px-4 text-sm font-medium ${actif === cle ? "bg-or-grad text-[#1A1407]" : "text-muet hover:text-texte"}`}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
