import type { Metadata } from "next";
import { ListeFavoris } from "@/components/compte/ListeFavoris";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };

export default function Favoris() {
  return (
    <div className="min-h-[70vh] bg-creme px-4 py-12 text-encre lg:px-7">
      <div className="mx-auto max-w-[1320px]">
        <h1 className="mb-8 text-3xl font-extrabold uppercase tracking-tight">Mes <span className="text-or">favoris</span></h1>
        <ListeFavoris />
      </div>
    </div>
  );
}
