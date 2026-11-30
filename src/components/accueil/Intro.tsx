"use client";
import { useEffect, useState } from "react";

/**
 * Intro (première visite, < 1,2 s) : le cintre doré se dessine, « Zied » s'écrit,
 * puis la page s'ouvre en rideau. Rendue côté serveur pour éviter le flash ;
 * le script de <head> ajoute html.sans-intro si déjà vue ou reduced-motion.
 */
export function Intro() {
  const [fini, setFini] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains("sans-intro")) return;
    localStorage.setItem("zs-intro", "1");
    const t = setTimeout(() => setFini(true), 1250);
    return () => clearTimeout(t);
  }, []);
  if (fini) return null;

  return (
    <div className="intro fixed inset-0 z-[100] grid place-items-center" aria-hidden="true">
      <div className="intro-rideau absolute inset-y-0 left-0 w-1/2 bg-noir" />
      <div className="intro-rideau intro-rideau-d absolute inset-y-0 right-0 w-1/2 bg-noir" />
      <div className="intro-logo relative flex flex-col items-center">
        <svg width="120" height="70" viewBox="0 0 120 70" fill="none" stroke="url(#or-intro)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <linearGradient id="or-intro" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F6E3A8" /><stop offset=".5" stopColor="#D4A853" /><stop offset="1" stopColor="#A97C2F" />
            </linearGradient>
          </defs>
          <path className="intro-trait" pathLength="1" d="M52 16a8 8 0 1 1 8 8v8L8 62h104L60 32" />
        </svg>
        <span className="intro-nom font-script text-7xl text-or-clair">Zied</span>
      </div>
    </div>
  );
}
