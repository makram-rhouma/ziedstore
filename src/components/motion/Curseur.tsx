"use client";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** Curseur discret (desktop, pointeur fin uniquement) : un anneau or qui suit et grossit sur les liens. */
export function Curseur() {
  const [actif, setActif] = useState(false);
  const [survol, setSurvol] = useState(false);
  const x = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40 });
  const y = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40 });

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bouger = (e: PointerEvent) => {
      setActif(true);
      x.set(e.clientX);
      y.set(e.clientY);
      setSurvol(!!(e.target as Element).closest?.("a, button, [role=tab], [role=radio]"));
    };
    addEventListener("pointermove", bouger);
    return () => removeEventListener("pointermove", bouger);
  }, [x, y]);

  if (!actif) return null;
  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[95] hidden mix-blend-difference lg:block"
    >
      <motion.span
        animate={{ scale: survol ? 1.8 : 1, opacity: survol ? 0.9 : 0.6 }}
        className="block size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-or-clair"
      />
    </motion.div>
  );
}
