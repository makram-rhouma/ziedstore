import { Moon, Sparkles, Tag, BookOpen } from "lucide-react";
import type { Settings } from "@/lib/settings";

const THEMES = {
  ramadan: { Icone: Moon, texte: "Ramadan Karim" },
  aid: { Icone: Sparkles, texte: "Aïd Mabrouk" },
  soldes: { Icone: Tag, texte: "C'est les soldes" },
  rentree: { Icone: BookOpen, texte: "Spécial rentrée" },
} as const;

export function BarreAnnonce({ s }: { s: Settings }) {
  const theme = THEMES[s.theme_event as keyof typeof THEMES];
  return (
    <div className="border-b border-ligne bg-black text-[13px] text-muet">
      <div className="mx-auto flex h-10 max-w-[1320px] items-center justify-center gap-4 px-4 sm:justify-between lg:px-7">
        <p className="truncate">
          {theme && (
            <span className="mr-2 inline-flex items-center gap-1.5 font-semibold text-or-clair">
              <theme.Icone className="size-3.5" aria-hidden="true" /> {theme.texte} ·
            </span>
          )}
          <b className="font-semibold text-or-clair">{s.announcement}</b>
        </p>
        <p className="hidden sm:block">Paiement à la livraison · partout en Tunisie</p>
      </div>
    </div>
  );
}
