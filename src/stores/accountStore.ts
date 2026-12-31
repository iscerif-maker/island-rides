import { create } from "zustand";

/** The person signed in with Google on this phone. */
export interface Account {
  uid: string;
  name: string;
  email: string;
}

interface AccountState {
  /** `undefined` until Firebase has said whether anyone is signed in; then the account or `null`. */
  account: Account | null | undefined;
  setAccount: (account: Account | null) => void;
}

/** Who is signed in. Firebase remembers the sign-in itself, so this store is not saved. */
export const useAccountStore = create<AccountState>()((set) => ({
  account: undefined,
  setAccount: (account) => set({ account })
}));
