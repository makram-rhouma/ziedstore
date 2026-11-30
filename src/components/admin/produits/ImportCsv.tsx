"use client";
import { Download, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { importerProduits } from "@/actions/admin-produits";

export function ImportExportCsv() {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  return (
    <>
      <a href={"/admin/export/produits"} download className="flex h-11 items-center gap-2 rounded-[10px] border border-ligne px-4 text-sm"><Download className="size-4" /> Export CSV</a>
      <label className={`flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-ligne px-4 text-sm ${enCours ? "opacity-50" : ""}`}>
        <Upload className="size-4" /> {enCours ? "Import…" : "Import CSV"}
        <input type="file" accept=".csv,text/csv" hidden disabled={enCours}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            demarrer(async () => {
              try {
                const r = await importerProduits(await f.text());
                if (!r.ok) return void toast.error(r.message);
                toast.success(`${r.produits} produit(s), ${r.variantes} variante(s) importés`, { description: r.erreurs.length ? r.erreurs.join("\n") : undefined, duration: r.erreurs.length ? 15000 : 4000 });
                router.refresh();
              } catch {
                toast.error("Import refusé.");
              }
            });
          }} />
      </label>
    </>
  );
}
