/** Contrat commun aux transporteurs. Le mode « manuel » (bordereau PDF + export CSV) est actif par défaut. */
export type Envoi = {
  reference: string; // numéro de commande ZS-xxxx
  nom: string;
  telephone: string;
  telephone2?: string | null;
  adresse: string;
  gouvernorat: string;
  delegation: string;
  montantCod: number;
  designation: string;
  colis: number;
  note?: string | null;
};

export type ResultatEnvoi = { numeroSuivi: string | null; etiquetteUrl: string | null };
export type StatutTransporteur = { statut: "en_attente" | "en_transit" | "livre" | "retour" | "inconnu"; detail?: string };

export interface DeliveryProvider {
  readonly nom: string;
  createShipment(envoi: Envoi): Promise<ResultatEnvoi>;
  getLabel(numeroSuivi: string): Promise<string | null>; // URL du PDF d'étiquette
  getStatus(numeroSuivi: string): Promise<StatutTransporteur>;
}
