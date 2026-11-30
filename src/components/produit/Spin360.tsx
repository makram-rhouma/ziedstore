"use client";
import Image from "next/image";
import { useRef, useState } from "react";

/** Vue 360° : faire glisser (doigt ou souris) ou utiliser les flèches pour tourner le vêtement. */
export function Spin360({ images, nom }: { images: string[]; nom: string }) {
  const [i, setI] = useState(0);
  const depart = useRef<{ x: number; i: number } | null>(null);
  const n = images.length;
  const pas = 12; // pixels par image

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`Vue 360° de ${nom}`}
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={i + 1}
      aria-valuetext={`Angle ${i + 1} sur ${n}`}
      className="relative size-full cursor-grab touch-pan-y select-none bg-carte active:cursor-grabbing"
      onPointerDown={(e) => {
        depart.current = { x: e.clientX, i };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!depart.current) return;
        const d = Math.round((e.clientX - depart.current.x) / pas);
        setI((((depart.current.i - d) % n) + n) % n);
      }}
      onPointerUp={() => (depart.current = null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
        if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
      }}
    >
      {/* toutes les images sont montées : la rotation est instantanée une fois chargées */}
      {images.map((src, k) => (
        <Image key={src} src={src} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" draggable={false} unoptimized={src.endsWith(".svg")}
          className={`object-contain ${k === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-encre/80 px-4 py-2 text-xs font-semibold text-white">
        ⟲ Glissez pour faire tourner
      </span>
    </div>
  );
}
