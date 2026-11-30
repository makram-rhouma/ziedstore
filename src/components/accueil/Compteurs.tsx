"use client";
import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";

function Nombre({ valeur, suffixe = "" }: { valeur: number; suffixe?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const vu = useInView(ref, { once: true });
  useEffect(() => {
    if (!vu || !ref.current) return;
    const el = ref.current;
    const c = animate(0, valeur, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = Math.round(v) + suffixe) });
    return () => c.stop();
  }, [vu, valeur, suffixe]);
  return <span ref={ref}>{valeur + suffixe}</span>;
}

/** Chiffres réels de la boutique (tirés des paramètres), animés à l'apparition. */
export function Compteurs({ items }: { items: { valeur: number; suffixe?: string; libelle: string }[] }) {
  return (
    <section aria-label="Zied Store en chiffres" className="bg-creme px-4 pb-16 lg:px-7">
      <dl className="mx-auto grid max-w-[1320px] grid-cols-2 gap-px overflow-hidden rounded-l bg-[#DDD8CE] lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.libelle} className="flex flex-col items-center gap-1 bg-creme px-4 py-7 text-center">
            <dt className="order-2 text-sm text-gris">{it.libelle}</dt>
            <dd className="order-1 text-[clamp(30px,4vw,46px)] font-extrabold tracking-tight text-encre">
              <Nombre valeur={it.valeur} suffixe={it.suffixe} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
