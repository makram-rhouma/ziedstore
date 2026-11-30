import { useSyncExternalStore } from "react";

const rien = () => () => {};
/** false au rendu serveur et à l'hydratation, true ensuite (évite les écarts avec localStorage). */
export const useHydrate = () => useSyncExternalStore(rien, () => true, () => false);
