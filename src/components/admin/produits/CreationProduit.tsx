"use client";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { enregistrerPhotos, enregistrerVariantes, type DonneesProduit } from "@/actions/admin-produits";
import { FormProduit } from "./FormProduit";
import { Variantes, type V } from "./Variantes";
import { Photos, type Photo } from "./Photos";

const VIDE: DonneesProduit = { name: "", slug: "", description: "", details: "", category_id: "", gender: "", price: "", compare_at_price: "", weight_grams: "", is_published: true, is_featured: false };

function Section({ titre, aide, children }: { titre: string; aide?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-m border border-ligne p-4">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-muet">{titre}</h2>
      {aide && <p className="mb-3 mt-1 text-xs text-muet">{aide}</p>}
      {children}
    </section>
  );
}

/** Création complète en une page : informations, variantes et stock, photos — un seul bouton. */
export function CreationProduit({ categories }: { categories: { id: string; name: string }[] }) {
  const variantes = useRef<V[]>([]);
  const photos = useRef<Photo[]>([]);
  const [couleurs, setCouleurs] = useState<string[]>([]);
  // Dossier d'upload provisoire : les photos sont envoyées avant que le produit existe
  const dossier = useMemo(() => `nouveau-${Date.now().toString(36)}`, []);

  return (
    <FormProduit
      id={null}
      initial={VIDE}
      categories={categories}
      apresCreation={async (id) => {
        let ok = true;
        if (variantes.current.length) {
          const r = await enregistrerVariantes(id, variantes.current);
          if (!r.ok) { ok = false; toast.error(`Variantes : ${r.message}`); }
        }
        if (photos.current.length) {
          const r = await enregistrerPhotos(id, photos.current);
          if (!r.ok) { ok = false; toast.error(`Photos : ${r.message}`); }
        }
        return ok;
      }}
    >
      <Section titre="Variantes couleur × taille et stock" aide="Ajoutez les couleurs et les tailles, puis le stock de chaque case (ou « Mettre 10 dans toutes les cases »).">
        <Variantes
          id={null}
          initiales={[]}
          onChange={(l) => {
            variantes.current = l;
            const c = [...new Set(l.map((v) => v.color_name))];
            setCouleurs((avant) => (avant.join() === c.join() ? avant : c));
          }}
        />
      </Section>
      <Section titre="Photos" aide="La première photo est l'image principale. Vous pourrez ajouter la 3D et la vue 360° après la création.">
        <Photos id={null} initiales={[]} couleurs={couleurs} dossier={dossier} onChange={(p) => (photos.current = p)} />
      </Section>
    </FormProduit>
  );
}
