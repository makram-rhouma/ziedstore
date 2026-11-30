"use client";
import { createElement, useEffect, useState } from "react";

/**
 * Viewer 3D (.glb) avec <model-viewer> chargé à la demande : rotation doigt/souris,
 * zoom, auto-rotation lente, éclairage studio chaud, ombre au sol, AR sur mobile.
 */
export function Viewer3D({ src, nom, poster }: { src: string; nom: string; poster?: string }) {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    import("@google/model-viewer").then(() => setPret(true));
  }, []);

  return (
    <div className="relative size-full bg-[radial-gradient(circle_at_50%_35%,#3A2C12_0%,#141416_55%,#0B0B0C_100%)]">
      {!pret && <div className="absolute inset-0 grid place-items-center text-sm text-muet">Chargement du modèle 3D…</div>}
      {pret &&
        createElement("model-viewer", {
          src,
          poster,
          alt: `${nom} en 3D`,
          "camera-controls": "",
          "touch-action": "pan-y",
          "auto-rotate": "",
          "auto-rotate-delay": "800",
          "rotation-per-second": "18deg",
          "shadow-intensity": "1.2",
          "shadow-softness": "0.8",
          exposure: "1.1",
          "tone-mapping": "commerce",
          "environment-image": "neutral",
          ar: "",
          "ar-modes": "webxr scene-viewer quick-look",
          loading: "lazy",
          style: { width: "100%", height: "100%", "--poster-color": "transparent" },
        })}
    </div>
  );
}
