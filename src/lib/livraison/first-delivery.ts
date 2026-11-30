import "server-only";
import type { DeliveryProvider } from "./provider";

/**
 * Intégration API First Delivery — DÉSACTIVÉE tant que la documentation et la clé ne sont pas fournies.
 * Variables serveur attendues (jamais NEXT_PUBLIC_) : FIRST_DELIVERY_API_URL, FIRST_DELIVERY_API_KEY.
 * Aucun endpoint n'est inventé ici : chaque méthode lève une erreur explicite.
 */
const nonConfigure = () => {
  throw new Error("API First Delivery non configurée : utilisez le mode manuel (bordereau + export CSV).");
};

export const fournisseurFirstDelivery: DeliveryProvider = {
  nom: "First Delivery (API)",
  async createShipment() {
    // TODO(First Delivery) : POST de création d'envoi avec les champs de `Envoi` → retourner le n° de suivi et l'URL d'étiquette.
    return nonConfigure();
  },
  async getLabel() {
    // TODO(First Delivery) : récupérer l'étiquette officielle (PDF) d'un envoi.
    return nonConfigure();
  },
  async getStatus() {
    // TODO(First Delivery) : lire le statut d'un envoi et le convertir en StatutTransporteur (en_transit, livre, retour…).
    return nonConfigure();
  },
};
