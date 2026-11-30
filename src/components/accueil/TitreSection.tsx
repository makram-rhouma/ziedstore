import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Titre de section centré avec trait or (comme .h-sec de la maquette). */
export function TitreSection({ titre, lien, libelle = "Tout voir", sombre = false }: { titre: string; lien?: string; libelle?: string; sombre?: boolean }) {
  return (
    <div className="relative mb-9 flex items-end justify-between lg:justify-center">
      <h2 className={`text-[clamp(26px,3vw,36px)] font-bold tracking-tight ${sombre ? "text-white" : "text-encre"}`}>
        {titre}
        <span className="mt-3 block h-[3px] w-14 rounded bg-or-grad lg:mx-auto" />
      </h2>
      {lien && (
        <Link href={lien} className={`flex min-h-11 items-center gap-1.5 text-sm font-semibold lg:absolute lg:bottom-2 lg:right-0 ${sombre ? "text-or-clair" : "text-encre hover:text-or-sombre"}`}>
          {libelle} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

