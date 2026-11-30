import type { DeliveryProvider } from "./provider";

/**
 * Mode manuel : l'admin imprime le bordereau (PDF interne) et remet l'export CSV au livreur.
 * Le numéro de suivi est saisi ou scanné ensuite sur la commande.
 */
export const fournisseurManuel: DeliveryProvider = {
  nom: "Manuel (bordereau + export)",
  async createShipment() {
    return { numeroSuivi: null, etiquetteUrl: null };
  },
  async getLabel() {
    return null; // les bordereaux sont générés par /admin/pdf/bordereaux
  },
  async getStatus() {
    return { statut: "inconnu", detail: "Suivi géré à la main dans l'admin." };
  },
};
