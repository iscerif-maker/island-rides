import { CarTaxiFront, ShieldCheck, User, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { GoogleAccount } from "../../components/GoogleAccount";
import { InstallButton } from "../../components/InstallButton";
import { LanguageSelect } from "../../components/LanguageSelect";
import type { Role } from "../../types";

const ROLES: { role: Role; to: string; icon: LucideIcon }[] = [
  { role: "rider", to: "/rider", icon: User },
  { role: "driver", to: "/driver", icon: CarTaxiFront },
  { role: "admin", to: "/admin", icon: ShieldCheck }
];

/**
 * DEVELOPMENT ONLY: pick a role with a button. Nothing is remembered, so this screen always
 * shows all three. Real sign-in replaces it later.
 */
export function SignInPage() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col bg-brand px-6 pb-8 pt-4 text-white">
      <div className="self-end text-neutral-900">
        <LanguageSelect />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-28 w-28 drop-shadow-lg" />
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">{t("app.name")}</h1>
        <p className="mt-1 text-white/85">{t("app.tagline")}</p>
      </div>
      <div className="mx-auto w-full max-w-sm space-y-3">
        <GoogleAccount />
        <h2 className="text-center text-sm font-bold text-white/90">{t("signIn.title")}</h2>
        {ROLES.map(({ role, to, icon: Icon }) => (
          <Link
            key={role}
            to={to}
            className="flex w-full items-center gap-3 rounded-2xl bg-white px-5 py-4 text-left text-base font-extrabold text-neutral-900 shadow-lg active:scale-[0.99]"
          >
            <Icon className="h-5 w-5 text-brand" aria-hidden />
            {t(`signIn.${role}`)}
          </Link>
        ))}
        <p className="text-center text-xs text-white/75">{t("signIn.devNote")}</p>
        <InstallButton />
        <Link to="/about" className="block text-center text-sm font-bold text-white underline">
          {t("menu.about")}
        </Link>
      </div>
    </div>
  );
}
