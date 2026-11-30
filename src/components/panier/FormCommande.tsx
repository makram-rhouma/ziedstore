"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HandCoins, Loader2, Lock, PhoneCall } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { passerCommande } from "@/actions/commande";
import { mesAdresses } from "@/actions/adresses";
import { schemaCommande, type DonneesCommande } from "@/lib/schema-commande";
import { GOUVERNORATS, formatPrix } from "@/lib/format";
import { usePanier } from "@/stores/panier";
import { sauverRecu } from "@/lib/recus";
import { usePanierDetaille, type Tarifs } from "./usePanierDetaille";
import { CodePromo, LignesTotaux, ProgressionLivraison } from "./ContenuPanier";

function Champ({ id, label, erreur, children, aide }: { id: string; label: string; erreur?: string; children: React.ReactNode; aide?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children}
      {aide && !erreur && <p id={`${id}-aide`} className="text-xs text-gris">{aide}</p>}
      {erreur && <p id={`${id}-erreur`} role="alert" className="text-sm text-promo">{erreur}</p>}
    </div>
  );
}
const champ = "h-12 w-full rounded-[10px] border border-black/15 bg-white px-3.5 outline-none transition focus:border-or-fonce focus:ring-2 focus:ring-or/30 aria-[invalid=true]:border-promo";

export function FormCommande({ tarifs }: { tarifs: Tarifs }) {
  const router = useRouter();
  const d = usePanierDetaille(tarifs);
  const vider = usePanier((s) => s.vider);
  const piege = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  const [adresses, setAdresses] = useState<Awaited<ReturnType<typeof mesAdresses>>>([]);
  useEffect(() => { mesAdresses().then(setAdresses).catch(() => {}); }, []);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<DonneesCommande>({
    resolver: zodResolver(schemaCommande),
    defaultValues: { prenom: "", nom: "", telephone: "", telephone2: "", email: "", adresse: "", gouvernorat: "" as DonneesCommande["gouvernorat"], ville: "", note: "" },
    mode: "onTouched",
  });
  const a11y = (k: keyof DonneesCommande) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-erreur` : undefined });

  if (!d.hydrate) return null;
  if (!d.lignes.length)
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold">Votre panier est vide.</p>
        <Link href="/boutique" className="mt-4 inline-flex h-12 items-center rounded-[12px] bg-encre px-6 font-semibold text-white">Retour à la boutique</Link>
      </div>
    );

  const valider = handleSubmit(async (donnees) => {
    setEnvoi(true);
    const lignes = d.lignes.filter((l) => !l.indisponible).map((l) => ({ variant_id: l.variantId, quantity: l.quantite }));
    const r = await passerCommande(donnees, lignes, d.promo, piege.current?.value ?? "");
    if (!r.ok) {
      setEnvoi(false);
      toast.error(r.message);
      return;
    }
    // Reçu gardé sur l'appareil : consultable et imprimable, et la commande se suit en un clic depuis /suivi
    const vendues = d.lignes.filter((l) => !l.indisponible);
    const sousTotal = vendues.reduce((n, l) => n + l.prix * l.quantite, 0);
    sauverRecu({
      numero: r.numero, date: new Date().toISOString(), total: r.total, sousTotal,
      remise: d.remise, livraison: Math.max(0, Math.round((r.total - sousTotal + d.remise) * 1000) / 1000), promo: d.remise > 0 ? d.promo : null,
      client: { nom: `${donnees.prenom} ${donnees.nom}`.trim(), telephone: donnees.telephone, adresse: donnees.adresse, ville: donnees.ville, gouvernorat: donnees.gouvernorat },
      lignes: vendues.map((l) => ({ nom: l.nom, couleur: l.couleur, taille: l.taille, quantite: l.quantite, prix: l.prix })),
    });
    vider();
    router.push(`/commande/merci?n=${encodeURIComponent(r.numero)}&t=${r.total}`);
  });

  return (
    <form onSubmit={valider} noValidate className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
      <div className="flex flex-col gap-8">
        <section aria-labelledby="t-coord" className="flex flex-col gap-4 rounded-l bg-white p-5 sm:p-7">
          <h2 id="t-coord" className="text-lg font-bold">1. Vos coordonnées</h2>
          {adresses.length > 0 && (
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Utiliser une adresse enregistrée
              <select className={champ} defaultValue="" onChange={(e) => {
                const a = adresses.find((x) => x.id === e.target.value);
                if (!a) return;
                const v = { shouldValidate: true };
                setValue("prenom", a.first_name, v); setValue("nom", a.last_name, v); setValue("telephone", a.phone, v);
                setValue("adresse", a.address, v); setValue("ville", a.city ?? "", v); setValue("gouvernorat", a.governorate as DonneesCommande["gouvernorat"], v);
              }}>
                <option value="">Choisir…</option>
                {adresses.map((a) => <option key={a.id} value={a.id}>{a.label || `${a.first_name} ${a.last_name}`} — {a.city}</option>)}
              </select>
            </label>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="prenom" label="Prénom" erreur={errors.prenom?.message}><input id="prenom" autoComplete="given-name" className={champ} {...register("prenom")} {...a11y("prenom")} /></Champ>
            <Champ id="nom" label="Nom" erreur={errors.nom?.message}><input id="nom" autoComplete="family-name" className={champ} {...register("nom")} {...a11y("nom")} /></Champ>
            <Champ id="telephone" label="Téléphone" erreur={errors.telephone?.message} aide="On vous appelle pour confirmer la commande.">
              <div className="flex">
                <span className="grid h-12 place-items-center rounded-l-[10px] border border-r-0 border-black/15 bg-black/[0.04] px-3 text-sm font-semibold">+216</span>
                <input id="telephone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="22 123 456" className={`${champ} rounded-l-none`} {...register("telephone")} {...a11y("telephone")} />
              </div>
            </Champ>
            <Champ id="telephone2" label="Téléphone 2 (facultatif)" erreur={errors.telephone2?.message}>
              <input id="telephone2" type="tel" inputMode="numeric" placeholder="Autre numéro joignable" className={champ} {...register("telephone2")} {...a11y("telephone2")} />
            </Champ>
            <div className="sm:col-span-2">
              <Champ id="email" label="E-mail (facultatif)" erreur={errors.email?.message}><input id="email" type="email" autoComplete="email" className={champ} {...register("email")} {...a11y("email")} /></Champ>
            </div>
          </div>
        </section>

        <section aria-labelledby="t-adresse" className="flex flex-col gap-4 rounded-l bg-white p-5 sm:p-7">
          <h2 id="t-adresse" className="text-lg font-bold">2. Adresse de livraison</h2>
          <Champ id="adresse" label="Adresse complète" erreur={errors.adresse?.message}>
            <input id="adresse" autoComplete="street-address" placeholder="Rue, numéro, immeuble, repère…" className={champ} {...register("adresse")} {...a11y("adresse")} />
          </Champ>
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="gouvernorat" label="Gouvernorat" erreur={errors.gouvernorat?.message}>
              <select id="gouvernorat" className={champ} {...register("gouvernorat")} {...a11y("gouvernorat")}>
                <option value="">Choisir…</option>
                {GOUVERNORATS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </Champ>
            <Champ id="ville" label="Délégation / ville" erreur={errors.ville?.message}><input id="ville" autoComplete="address-level2" className={champ} {...register("ville")} {...a11y("ville")} /></Champ>
          </div>
          <Champ id="note" label="Note pour la livraison (facultatif)" erreur={errors.note?.message}>
            <textarea id="note" rows={3} className={`${champ} h-auto py-3`} placeholder="Horaires, étage, indications…" {...register("note")} {...a11y("note")} />
          </Champ>
          {/* Honeypot : invisible pour les humains, rempli par les robots */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
            <label htmlFor="site-web">Site web</label>
            <input id="site-web" ref={piege} tabIndex={-1} autoComplete="off" />
          </div>
        </section>

        <section aria-labelledby="t-paiement" className="flex flex-col gap-3 rounded-l bg-white p-5 sm:p-7">
          <h2 id="t-paiement" className="text-lg font-bold">3. Paiement</h2>
          <div className="flex items-start gap-3 rounded-m border-2 border-or bg-or/5 p-4">
            <HandCoins className="mt-0.5 size-6 flex-none text-or-sombre" aria-hidden="true" />
            <div>
              <p className="font-semibold">Paiement à la livraison</p>
              <p className="text-sm text-gris">Vous payez en espèces au livreur, à la réception du colis.</p>
            </div>
          </div>
          <p className="flex items-center gap-2 text-sm text-gris"><PhoneCall className="size-4" aria-hidden="true" /> Notre équipe vous appelle pour confirmer avant l&apos;expédition.</p>
        </section>
      </div>

      <aside className="lg:sticky lg:top-[100px] lg:self-start">
        <div className="flex flex-col gap-5 rounded-l bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold">Récapitulatif</h2>
          <ul className="flex flex-col gap-3">
            {d.lignes.map((l) => (
              <li key={l.variantId} className={`flex items-center gap-3 ${l.indisponible ? "opacity-50" : ""}`}>
                <span className="relative size-14 flex-none overflow-hidden rounded-s bg-carte">
                  <Image src={l.image} alt="" fill sizes="56px" unoptimized={l.image.endsWith(".svg")} className={l.image.endsWith(".svg") ? "object-contain p-1" : "object-cover"} />
                  <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-encre text-[10px] font-bold text-white">{l.quantite}</span>
                </span>
                <span className="min-w-0 flex-1 text-sm"><b className="line-clamp-1">{l.nom}</b><span className="text-gris">{l.couleur} · {l.taille}{l.indisponible && " · indisponible"}</span></span>
                <span className="text-sm font-semibold">{formatPrix(l.prix * l.quantite)}</span>
              </li>
            ))}
          </ul>
          <ProgressionLivraison reste={d.resteAvantGratuit} seuil={tarifs.seuil} />
          <CodePromo msg={d.msgPromo} />
          <LignesTotaux d={d} />
          <button disabled={envoi} className="reflet flex h-14 items-center justify-center gap-2 rounded-[12px] bg-or-grad text-base font-bold text-[#1A1407] shadow-[0_10px_30px_-10px_rgba(212,168,83,.6)] disabled:opacity-70">
            {envoi ? <><Loader2 className="size-5 animate-spin" /> Envoi…</> : <>Confirmer la commande · {formatPrix(d.total)}</>}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-gris"><Lock className="size-3.5" aria-hidden="true" /> Aucun paiement en ligne · vos données restent chez Zied Store</p>
        </div>
      </aside>
    </form>
  );
}
