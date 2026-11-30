"use client";
import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPrix } from "@/lib/format";

/** Nombre qui défile jusqu'à sa valeur (number ticker). */
export function Ticker({ valeur, format = "nombre" }: { valeur: number; format?: "nombre" | "prix" | "pourcent" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const vu = useInView(ref, { once: true });
  const ecrire = (v: number) => (format === "prix" ? formatPrix(Math.round(v)) : format === "pourcent" ? `${Math.round(v * 100)} %` : Math.round(v).toLocaleString("fr-TN"));
  useEffect(() => {
    if (!vu || !ref.current) return;
    const el = ref.current;
    const c = animate(0, valeur, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = ecrire(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `ecrire` dépend seulement de `format`
  }, [vu, valeur, format]);
  return <span ref={ref}>{ecrire(valeur)}</span>;
}

type Point = { label: string; ventes: number; commandes: number };

/** Courbe des ventes (or sur noir), qui se dessine au chargement ; périodes 7 j / 30 j / 12 mois. */
export function CourbeVentes({ series }: { series: Record<"7j" | "30j" | "12m", Point[]> }) {
  const [p, setP] = useState<"7j" | "30j" | "12m">("30j");
  const data = series[p];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Ventes <span className="text-sm font-normal text-muet">· {formatPrix(data.reduce((n, x) => n + x.ventes, 0))}</span></h2>
        <div className="flex rounded-full bg-noir-3 p-1 text-xs" role="tablist">
          {(["7j", "30j", "12m"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={p === k} onClick={() => setP(k)} className={`relative h-8 rounded-full px-3 ${p === k ? "text-[#1A1407]" : "text-muet"}`}>
              {p === k && <motion.span layoutId="periode" className="absolute inset-0 rounded-full bg-or-grad" />}
              <span className="relative">{k === "12m" ? "12 mois" : k.replace("j", " j")}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-64 min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart key={p} data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="or-ventes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4A853" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#D4A853" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--ligne)" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "var(--muet)", fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={18} />
            <YAxis tick={{ fill: "var(--muet)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
            <Tooltip
              cursor={{ stroke: "#D4A853", strokeDasharray: "4 4" }}
              contentStyle={{ background: "var(--noir-2)", border: "1px solid rgba(212,168,83,.35)", borderRadius: 10, color: "var(--texte)" }}
              formatter={(v, nom) => (nom === "ventes" ? [formatPrix(Number(v)), "Ventes"] : [v, "Commandes"])}
            />
            <Area type="monotone" dataKey="ventes" stroke="#D4A853" strokeWidth={2.5} fill="url(#or-ventes)" animationDuration={1200} dot={false} activeDot={{ r: 5, fill: "#F2D98F" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Carte de chaleur des 24 gouvernorats (tuiles du nord au sud). */
export function CarteGouvernorats({ valeurs }: { valeurs: [string, number][] }) {
  const max = Math.max(1, ...valeurs.map(([, v]) => v));
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
      {valeurs.map(([g, v], k) => (
        <motion.div key={g} title={`${g} : ${v} commande(s)`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: k * 0.02 }}
          className="flex aspect-[4/3] flex-col justify-between rounded-[8px] border border-or/20 p-1.5 text-[10px] leading-tight"
          style={{ background: `rgba(212,168,83,${0.06 + (v / max) * 0.7})`, color: v / max > 0.55 ? "#1A1407" : "var(--texte)" }}>
          <span className="truncate">{g}</span>
          <b className="text-sm">{v}</b>
        </motion.div>
      ))}
    </div>
  );
}
