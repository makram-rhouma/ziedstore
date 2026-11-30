import Image from "next/image";
import Link from "next/link";
import type { Settings } from "@/lib/settings";
import { formatTel, normaliserTel } from "@/lib/format";
import { Zellige } from "@/components/decor/Zellige";
import { Newsletter } from "./Newsletter";

const Insta = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></svg>;
const Fb = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" /></svg>;
const Tiktok = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 3v12a4 4 0 1 1-4-4M14 3c0 3 2 5 5 5" /></svg>;

export function Footer({ s, logo }: { s: Settings; logo: string }) {
  const reseaux = [
    { url: s.instagram_url, label: "Instagram", Icone: Insta },
    { url: s.facebook_url, label: "Facebook", Icone: Fb },
    { url: s.tiktok_url, label: "TikTok", Icone: Tiktok },
  ].filter((r) => r.url);

  return (
    <footer className="relative overflow-hidden bg-black pb-[110px] pt-16 text-muet lg:pb-7">
      <Zellige opacite={0.06} />
      <div className="relative mx-auto max-w-[1320px] px-4 lg:px-7">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div className="col-span-2 lg:col-span-1">
            <Image src={logo} alt="Zied Store" width={590} height={536} className="mb-4 h-20 w-auto" />
            <p className="max-w-[300px] text-sm leading-relaxed">
              {s.slogan ? `${s.slogan}. ` : ""}Boutique de vêtements premium en ligne, livrée partout en Tunisie.
            </p>
            {s.phone && <p className="mt-3 text-sm"><a href={`tel:+216${normaliserTel(s.phone) ?? s.phone}`} className="hover:text-or-clair">{formatTel(s.phone)}</a></p>}
          </div>
          <div>
            <h2 className="mb-4 text-[15px] font-semibold text-white">Boutique</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link className="hover:text-or-clair" href="/categorie/homme">Homme</Link></li>
              <li><Link className="hover:text-or-clair" href="/categorie/femme">Femme</Link></li>
              <li><Link className="hover:text-or-clair" href="/categorie/accessoires">Accessoires</Link></li>
              <li><Link className="hover:text-or-clair" href="/boutique?promo=1">Promotions</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-[15px] font-semibold text-white">Aide</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link className="hover:text-or-clair" href="/suivi">Suivi de commande</Link></li>
              <li><Link className="hover:text-or-clair" href="/livraison-retours">Livraison &amp; retours</Link></li>
              <li><Link className="hover:text-or-clair" href="/guide-tailles">Guide des tailles</Link></li>
              <li><Link className="hover:text-or-clair" href="/cgv">CGV</Link></li>
              <li><Link className="hover:text-or-clair" href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div className="col-span-2 lg:col-span-1">
            <h2 className="mb-1 text-[15px] font-semibold text-white">Newsletter</h2>
            <p className="text-sm">Les nouveautés et les offres en avant-première.</p>
            <Newsletter />
            {reseaux.length > 0 && (
              <div className="mt-2 flex gap-2.5">
                {reseaux.map(({ url, label, Icone }) => (
                  <a key={label} href={url!} target="_blank" rel="noopener noreferrer" aria-label={label}
                    className="grid size-11 place-items-center rounded-full border border-ligne text-or transition hover:border-or hover:bg-noir-3">
                    <Icone />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="mt-11 flex flex-wrap justify-between gap-3 border-t border-ligne pt-5 text-[13px]">
          <span>© {new Date().getFullYear()} {s.store_name}. Tous droits réservés.</span>
          <span>Paiement à la livraison · Livraison {s.carrier_name}</span>
        </div>
      </div>
    </footer>
  );
}
