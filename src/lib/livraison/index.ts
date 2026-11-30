import "server-only";
import { fournisseurManuel } from "./manuel";
import { fournisseurFirstDelivery } from "./first-delivery";
import type { DeliveryProvider } from "./provider";

/** Le fournisseur API ne s'active que si ses deux variables d'environnement serveur sont présentes. */
export function getTransporteur(): DeliveryProvider {
  return process.env.FIRST_DELIVERY_API_URL && process.env.FIRST_DELIVERY_API_KEY ? fournisseurFirstDelivery : fournisseurManuel;
}
export type { DeliveryProvider, Envoi } from "./provider";
