import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

const POINTS = ["fares", "pay", "council", "reports"] as const;

/** What Island Rides is, in a few lines. Reached from the menu and the start screen. */
export function AboutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-neutral-100 text-neutral-900">
      <div className="mx-auto max-w-md space-y-5 p-4">
        <button type="button" onClick={() => void navigate(-1)} className="btn-quiet">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t("about.back")}
        </button>
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-16 w-16" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{t("app.name")}</h1>
            <p className="text-neutral-600">{t("app.tagline")}</p>
          </div>
        </div>
        <p className="text-base">{t("about.intro")}</p>
        <ul className="space-y-2">
          {POINTS.map((point) => (
            <li key={point} className="rounded-2xl bg-white p-4 text-base shadow-sm">
              {t(`about.${point}`)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
