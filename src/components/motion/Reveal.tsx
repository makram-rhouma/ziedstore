"use client";
import { motion } from "motion/react";

/** Révélation au scroll : fondu + translation (transform/opacity uniquement). */
export function Reveal({ children, delai = 0, className }: { children: React.ReactNode; delai?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: delai, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
