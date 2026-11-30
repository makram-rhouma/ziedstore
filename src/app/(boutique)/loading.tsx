import { CarteSquelette } from "@/components/produit/CarteProduit";

export default function Chargement() {
  return (
    <div className="bg-creme px-4 py-12 lg:px-7" role="status" aria-label="Chargement">
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
        {Array.from({ length: 8 }, (_, k) => <CarteSquelette key={k} />)}
      </div>
    </div>
  );
}
