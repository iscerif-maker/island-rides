import { useState } from "react";
import { Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isInstalled, isIphone, showInstallDialog, useCanInstall } from "../utils/installPrompt";

/**
 * "Add to home screen". Where the browser has an install dialog the button opens it; elsewhere
 * (Safari on iPhone, or a page not served over HTTPS) it says how to do it by hand.
 * It draws nothing once the app runs from the home screen.
 */
export function InstallButton() {
  const { t } = useTranslation();
  const canInstall = useCanInstall();
  const [showHow, setShowHow] = useState(false);

  if (isInstalled()) return null;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={async () => setShowHow(!(await showInstallDialog()))}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/60 px-5 text-base font-bold text-white active:bg-white/10"
      >
        <Download className="h-5 w-5" aria-hidden />
        {t("install.button")}
      </button>
      {showHow && !canInstall && (
        <p role="status" className="rounded-2xl bg-white/15 p-3 text-sm text-white">
          {t(isIphone() ? "install.howIphone" : "install.howOther")}
        </p>
      )}
    </div>
  );
}
