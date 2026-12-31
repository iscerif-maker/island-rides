import { useState } from "react";
import { useTranslation } from "react-i18next";
import { signInWithGoogle, signOutOfGoogle } from "../managers/accountManager";
import { useAccountStore } from "../stores/accountStore";

/** "Sign in with Google", or who is signed in with a way to sign out. Draws nothing until Firebase has answered. */
export function GoogleAccount() {
  const { t } = useTranslation();
  const account = useAccountStore((s) => s.account);
  const [failed, setFailed] = useState(false);

  if (account === undefined) return null;

  if (account) {
    return (
      <p className="flex items-center justify-center gap-2 text-center text-sm text-white">
        <span className="min-w-0 truncate">{t("account.signedInAs", { name: account.name || account.email })}</span>
        <button type="button" onClick={() => void signOutOfGoogle()} className="shrink-0 font-bold underline">
          {t("account.signOut")}
        </button>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={async () => setFailed(!(await signInWithGoogle()))}
        className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-white px-5 text-base font-extrabold text-neutral-900 shadow-lg active:scale-[0.99]"
      >
        {t("account.signIn")}
      </button>
      {failed && (
        <p role="alert" className="text-center text-sm font-semibold text-white">
          {t("account.signInFailed")}
        </p>
      )}
    </div>
  );
}
