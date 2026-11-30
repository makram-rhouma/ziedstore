"use client";
import { motion, useMotionValue, useSpring } from "motion/react";

/** Effet « magnétique » : l'élément suit légèrement le pointeur (souris uniquement). */
export function Magnetique({ children, force = 0.3 }: { children: React.ReactNode; force?: number }) {
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 15 });
  return (
    <motion.div
      className="inline-block"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * force);
        y.set((e.clientY - r.top - r.height / 2) * force);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
