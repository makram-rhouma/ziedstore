import type { Metadata } from "next";
import { FormAuth } from "@/components/compte/FormAuth";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams;
  return (
    <div className="min-h-[70vh] bg-creme px-4 py-12 text-encre">
      <p className="mb-2 text-center font-script text-5xl text-or-sombre">Marhba bik</p>
      <h1 className="mb-8 text-center text-3xl font-extrabold uppercase tracking-tight">Mon <span className="text-or">compte</span></h1>
      <FormAuth suite={suite?.startsWith("/") && !suite.startsWith("//") ? suite : "/compte"} />
    </div>
  );
}
