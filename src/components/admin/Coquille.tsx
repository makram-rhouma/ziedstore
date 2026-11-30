"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Home, LayoutDashboard, LogOut, Menu, Moon, Package, PhoneCall, Search, Settings, ShoppingBag, Sun, Tags, Users, X, Image as ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { PaletteAdmin } from "./PaletteAdmin";
import { seDeconnecter } from "@/actions/auth";
import { Zellige } from "@/components/decor/Zellige";

const NAV = [
  { href: "/admin", label: "Tableau de bord", Icone: LayoutDashboard },
  { href: "/admin/a-appeler", label: "À appeler", Icone: PhoneCall, compteur: true },
  { href: "/admin/commandes", label: "Commandes", Icone: ShoppingBag },
  { href: "/admin/produits", label: "Produits", Icone: Package },
  { href: "/admin/clients", label: "Clients", Icone: Users },
  { href: "/admin/catalogue", label: "Catalogue", Icone: Tags },
  { href: "/admin/contenu", label: "Contenu du site", Icone: FileText },
  { href: "/admin/medias", label: "Médiathèque", Icone: ImageIcon },
  { href: "/admin/parametres", label: "Paramètres", Icone: Settings },
];
const BAS = ["/admin", "/admin/a-appeler", "/admin/commandes", "/admin/produits"];

export function Coquille({ children, aAppeler, nom }: { children: React.ReactNode; aAppeler: number; nom: string }) {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [clair, setClair] = useState(false);
  useEffect(() => setClair(localStorage.getItem("zs-admin-theme") === "clair"), []);
  const basculerTheme = () => setClair((c) => { localStorage.setItem("zs-admin-theme", c ? "sombre" : "clair"); return !c; });
  const outils = (
    <>
      <button type="button" onClick={() => setPalette(true)} className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[#C9C9CE] hover:bg-white/5"><Search className="size-[18px]" /> Rechercher <kbd className="ml-auto rounded border border-white/15 px-1.5 text-[10px]">Ctrl K</kbd></button>
      <button type="button" onClick={basculerTheme} className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[#C9C9CE] hover:bg-white/5">{clair ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />} Mode {clair ? "sombre" : "clair"}</button>
    </>
  );
  const actif = (href: string) => (href === "/admin" ? chemin === "/admin" : chemin.startsWith(href));
  const badge = (n: number) => n > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-promo px-1.5 text-[11px] font-bold text-white">{n}</span>;

  const liens = (fermer?: () => void) =>
    NAV.map(({ href, label, Icone, compteur }) => (
      <Link key={href} href={href} onClick={fermer} aria-current={actif(href) ? "page" : undefined}
        className={`relative flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors ${actif(href) ? "text-[#1A1407]" : "text-[#C9C9CE] hover:bg-white/5 hover:text-white"}`}>
        {actif(href) && <motion.span layoutId={fermer ? "admin-nav-m" : "admin-nav"} className="absolute inset-0 rounded-[10px] bg-or-grad" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
        <Icone className="relative size-[18px]" />
        <span className="relative">{label}</span>
        {compteur && <span className="relative ml-auto">{badge(aAppeler)}</span>}
      </Link>
    ));

  return (
    <div className={`relative min-h-dvh bg-noir text-texte ${clair ? "admin-clair" : ""}`}>
      <PaletteAdmin ouvert={palette} setOuvert={setPalette} />
      <Zellige opacite={0.035} className="fixed" />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r border-ligne bg-black/80 p-4 backdrop-blur-xl lg:flex" data-lenis-prevent>
        <Link href="/admin" className="mb-2 flex justify-center"><Image src="/logo/zied-store-logo-compact-clair.svg" alt="Zied Store" width={590} height={536} className="h-16 w-auto" /></Link>
        <p className="mb-5 text-center font-script text-2xl text-or-clair">Ahla w sahla</p>
        <nav className="flex flex-col gap-1" aria-label="Administration">{liens()}</nav>
        <div className="mt-auto flex flex-col gap-1 border-t border-ligne pt-3 text-sm">
          {outils}
          <p className="truncate px-3 text-muet">{nom}</p>
          <Link href="/" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[#C9C9CE] hover:bg-white/5"><Home className="size-[18px]" /> Voir la boutique</Link>
          <form action={seDeconnecter}><button className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-[#ff8a73] hover:bg-white/5"><LogOut className="size-[18px]" /> Déconnexion</button></form>
        </div>
      </aside>

      {/* Mobile : en-tête + barre du bas + tiroir */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ligne bg-noir/80 px-3 backdrop-blur-xl lg:hidden">
        <button type="button" onClick={() => setMenu(true)} className="grid size-11 place-items-center" aria-label="Menu"><Menu className="size-6" /></button>
        <span className="font-script text-2xl text-or-clair">Ahla w sahla</span>
        <button type="button" onClick={() => setPalette(true)} className="grid size-11 place-items-center" aria-label="Rechercher"><Search className="size-5" /></button>
      </header>
      <AnimatePresence>
        {menu && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
            <motion.nav aria-label="Administration" className="absolute inset-y-0 left-0 flex w-72 flex-col gap-1 overflow-y-auto border-r border-ligne bg-noir-2 p-4"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
              <button type="button" onClick={() => setMenu(false)} className="mb-2 grid size-11 place-items-center self-end" aria-label="Fermer"><X /></button>
              {liens(() => setMenu(false))}
              <div className="mt-auto flex flex-col gap-1 border-t border-ligne pt-3 text-sm">{outils}<Link href="/" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[#C9C9CE]"><Home className="size-[18px]" /> Voir la boutique</Link><form action={seDeconnecter}><button className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-[#ff8a73] hover:bg-white/5"><LogOut className="size-[18px]" /> Déconnexion</button></form></div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      <main className="relative pb-24 lg:ml-64 lg:pb-10">{children}</main>

      <nav aria-label="Raccourcis" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-ligne bg-black/90 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl lg:hidden">
        {NAV.filter((n) => BAS.includes(n.href)).map(({ href, label, Icone, compteur }) => (
          <Link key={href} href={href} className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] ${actif(href) ? "text-or-clair" : "text-muet"}`}>
            {actif(href) && <motion.span layoutId="admin-bas" className="absolute -top-1.5 h-[3px] w-8 rounded-full bg-or-grad" />}
            <span className="relative"><Icone className="size-[22px]" />{compteur && aAppeler > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">{aAppeler}</span>}</span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
