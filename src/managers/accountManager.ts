import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAccountStore } from "../stores/accountStore";

/** Signing in and out with Google, through Firebase Authentication. */

/** Keeps the account store in step with Firebase from the moment the app starts. */
export function watchAccount() {
  return onAuthStateChanged(auth, (user) => {
    useAccountStore
      .getState()
      .setAccount(user ? { uid: user.uid, name: user.displayName ?? "", email: user.email ?? "" } : null);
  });
}

/** Opens Google's sign-in window. Returns false when the person closes it or it fails. */
export async function signInWithGoogle(): Promise<boolean> {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
    return true;
  } catch {
    return false;
  }
}

export function signOutOfGoogle() {
  return signOut(auth);
}
