import { Banknote, CircleDashed, ClipboardList, Flag, History, Landmark, LogOut, MapPin, Users, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet } from "react-router";
import type { Role } from "../types";
import { LanguageSelect } from "./LanguageSelect";

type Tab = { to: string; key: "ride" | "myRides" | "rides" | "drivers" | "council" | "fares" | "zones" | "places" | "reports"; icon: LucideIcon; end?: boolean };

/** The tabs at the bottom of the screen for each role. A driver has one screen, so no tabs. */
const TABS: Record<Role, Tab[]> = {
  rider: [
    { to: "/rider", key: "ride", icon: MapPin, end: true },
    { to: "/rider/rides", key: "myRides", icon: History }
  ],
  driver: [],
  admin: [
    { to: "/admin", key: "rides", icon: ClipboardList, end: true },
    { to: "/admin/drivers", key: "drivers", icon: Users },
    { to: "/admin/council", key: "council", icon: Landmark },
    { to: "/admin/fares", key: "fares", icon: Banknote },
    { to: "/admin/zones", key: "zones", icon: CircleDashed },
    { to: "/admin/places", key: "places", icon: MapPin },
    { to: "/admin/reports", key: "reports", icon: Flag }
  ]
};

/** The frame around one role's pages: a slim top bar, the page, and (for riders and admins) a tab bar. */
export function AppLayout({ role }: { role: Role }) {
  const { t } = useTranslation();

  return (
    <div className="flex h-dvh flex-col bg-neutral-100 text-neutral-900">
      <header className="z-20 flex items-center justify-between gap-2 bg-white px-3 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-8 w-8" />
          <span className="text-base font-extrabold tracking-tight">{t("app.name")}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSelect />
          <Link
            to="/"
            aria-label={t("nav.switchRole")}
            title={t("nav.switchRole")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-neutral-700"
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        <Outlet />
      </main>

      {TABS[role].length > 0 && (
        <nav aria-label={t("nav.label")} className="z-20 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
          {/* With many tabs the row scrolls sideways instead of squeezing the labels. */}
          <ul className="mx-auto flex max-w-xl overflow-x-auto">
            {TABS[role].map(({ to, key, icon: Icon, end }) => (
              <li key={to} className="min-w-16 flex-1">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-0.5 py-2 text-xs font-bold ${isActive ? "text-brand" : "text-neutral-500"}`
                  }
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
