import { useRef } from "react";
import { ExternalLink, Info, LogOut, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { signOutOfGoogle } from "../managers/accountManager";

/** Other sites for Koh Rong, shown in the menu. */
const OTHER_APPS = [
  { name: "Tuk Tuk Race", url: "https://tuktukrace.com" },
  { name: "kohrong.app", url: "https://kohrong.app" }
];

const ROW = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-base font-bold text-neutral-900 active:bg-neutral-100";

/** The menu button in the top bar and the panel it opens: about, sign out, and other Koh Rong apps. */
export function AppMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  const signOut = async () => {
    close();
    await signOutOfGoogle();
    void navigate("/");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={t("menu.open")}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-neutral-700"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {/* A native dialog: the browser handles focus, the Escape key and the dimmed backdrop. */}
      <dialog
        ref={dialogRef}
        aria-label={t("menu.title")}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] bg-white p-0 shadow-2xl backdrop:bg-black/40"
      >
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between px-3 pb-2">
            <span className="text-base font-extrabold">{t("app.name")}</span>
            <button type="button" onClick={close} aria-label={t("menu.close")} className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-700">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <Link to="/about" onClick={close} className={ROW}>
            <Info className="h-5 w-5 text-brand" aria-hidden />
            {t("menu.about")}
          </Link>
          <button type="button" onClick={() => void signOut()} className={ROW}>
            <LogOut className="h-5 w-5 text-brand" aria-hidden />
            {t("menu.signOut")}
          </button>

          <h2 className="mt-4 px-3 pb-1 text-xs font-bold uppercase tracking-wide text-neutral-500">{t("menu.otherApps")}</h2>
          {OTHER_APPS.map((app) => (
            <a key={app.url} href={app.url} target="_blank" rel="noreferrer" className={ROW}>
              <ExternalLink className="h-5 w-5 text-brand" aria-hidden />
              {app.name}
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
