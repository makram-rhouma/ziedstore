import { Zellige, Separateur } from "@/components/decor/Zellige";
import { Reveal } from "@/components/motion/Reveal";

// Provisoire : l'accueil CMS (hero, catégories, nouveautés…) arrive à l'étape suivante.
export default function Accueil() {
  return (
    <section className="grain relative grid min-h-[70dvh] place-items-center overflow-hidden px-6 py-24 text-center">
      <Zellige opacite={0.08} />
      <Reveal className="relative flex max-w-2xl flex-col items-center gap-5">
        <p className="eyebrow">Zied Store — Collection Hiver</p>
        <h1 className="text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-6xl">
          Wear <span className="text-or">the best</span>
        </h1>
        <p className="font-script text-5xl text-or-clair">Marhba bik</p>
        <Separateur className="w-64" />
      </Reveal>
    </section>
  );
}
