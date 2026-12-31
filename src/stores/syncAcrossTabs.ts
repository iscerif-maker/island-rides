/** The part of a saved (persisted) Zustand store this helper needs. */
interface SavedStore {
  persist: {
    getOptions: () => { name?: string };
    rehydrate: () => Promise<void> | void;
  };
}

/**
 * Keeps a saved store in step across browser tabs: when another tab saves it,
 * this tab loads it again. This is the pattern from Zustand's persist docs.
 */
export function syncAcrossTabs(store: SavedStore) {
  if (typeof window === "undefined") return;
  window.addEventListener("storage", (event) => {
    if (event.key === store.persist.getOptions().name && event.newValue) {
      void store.persist.rehydrate();
    }
  });
}
