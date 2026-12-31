import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_COUNCIL_SETTINGS } from "../data/councilShare";
import type { CouncilPayment, CouncilSettings } from "../types";
import { nextId } from "./nextId";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface CouncilState {
  /** Newest first. */
  payments: CouncilPayment[];
  settings: CouncilSettings;
  add: (payment: Omit<CouncilPayment, "id" | "sentAt" | "status">) => void;
  setStatus: (paymentId: string, status: CouncilPayment["status"]) => void;
  setSettings: (settings: CouncilSettings) => void;
}

/** The council's share: what drivers have sent in, and the settings. The rules are in the council manager. */
export const useCouncilStore = create<CouncilState>()(
  persist(
    (set) => ({
      payments: [],
      settings: SEED_COUNCIL_SETTINGS,
      add: (payment) =>
        set((s) => ({
          payments: [
            {
              ...payment,
              id: nextId("PAY-", s.payments.map((p) => p.id)),
              sentAt: new Date().toISOString(),
              status: "sent"
            },
            ...s.payments
          ]
        })),
      setStatus: (paymentId, status) =>
        set((s) => ({ payments: s.payments.map((p) => (p.id === paymentId ? { ...p, status } : p)) })),
      setSettings: (settings) => set({ settings })
    }),
    { name: "island-rides.council.v1" }
  )
);
syncAcrossTabs(useCouncilStore);
