import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router";
import { GoogleAccount } from "../../components/GoogleAccount";
import { LanguageSelect } from "../../components/LanguageSelect";
import { findInvite, joinProblem, joinWithInvite } from "../../managers/inviteManager";
import { useAccountStore } from "../../stores/accountStore";
import { useInvitesStore } from "../../stores/invitesStore";

/** Where an invitation link lands: the invited person joins as a driver with one tap. */
export function JoinPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useParams();
  const email = useAccountStore((s) => s.account?.email);
  // Read through the store so the screen follows the invitation being used or cancelled.
  useInvitesStore((s) => s.invites);
  const invite = findInvite(token);
  const problem = joinProblem(token, email);

  return (
    <div className="flex min-h-dvh flex-col bg-brand px-6 pb-8 pt-4 text-white">
      <div className="self-end text-neutral-900">
        <LanguageSelect />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-24 w-24 drop-shadow-lg" />
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
          {invite && problem !== "used" && problem !== "expired" ? t("join.hello", { name: invite.name }) : t("app.name")}
        </h1>
        <p className="mt-2 text-white/90">{t(`join.${problem ?? "ready"}`)}</p>
      </div>
      <div className="mx-auto w-full max-w-sm space-y-3">
        {(problem === "signIn" || problem === "wrongAccount") && <GoogleAccount />}
        {problem === null && (
          <button
            type="button"
            onClick={() => {
              if (joinWithInvite(token, email) === null) void navigate("/driver", { replace: true });
            }}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-white px-5 text-lg font-extrabold text-neutral-900 shadow-lg active:scale-[0.99]"
          >
            {t("join.button")}
          </button>
        )}
        {problem !== null && problem !== "signIn" && problem !== "wrongAccount" && (
          <Link to="/" className="block text-center text-sm font-bold text-white underline">
            {t("join.toStart")}
          </Link>
        )}
      </div>
    </div>
  );
}
