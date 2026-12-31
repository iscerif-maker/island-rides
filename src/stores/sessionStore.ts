import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "rider" | "driver" | "admin";

interface SessionState {
  /** DEVELOPMENT ONLY: the role picked on the start screen. There is no real sign-in yet. */
  role: Role | null;
  signIn: (role: Role) => void;
  signOut: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      role: null,
      signIn: (role) => set({ role }),
      signOut: () => set({ role: null })
    }),
    { name: "island-rides.session.v1" }
  )
);

export const HOME_OF: Record<Role, string> = {
  rider: "/rider",
  driver: "/driver",
  admin: "/admin"
};
