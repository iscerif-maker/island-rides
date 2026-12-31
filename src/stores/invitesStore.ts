import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DriverInvite } from "../types";
import { syncAcrossTabs } from "./syncAcrossTabs";

interface InvitesState {
  invites: DriverInvite[];
  add: (invite: DriverInvite) => void;
  patch: (token: string, changes: Partial<DriverInvite>) => void;
  remove: (token: string) => void;
}

/** Invitations for new drivers, newest first. The rules are in the invite manager. */
export const useInvitesStore = create<InvitesState>()(
  persist(
    (set) => ({
      invites: [],
      add: (invite) => set((s) => ({ invites: [invite, ...s.invites] })),
      patch: (token, changes) =>
        set((s) => ({ invites: s.invites.map((i) => (i.token === token ? { ...i, ...changes } : i)) })),
      remove: (token) => set((s) => ({ invites: s.invites.filter((i) => i.token !== token) }))
    }),
    { name: "island-rides.invites.v1" }
  )
);
syncAcrossTabs(useInvitesStore);
