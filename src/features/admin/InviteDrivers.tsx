import { useState } from "react";
import { Mail, Share2, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useFormat } from "../../i18n/useFormat";
import { cancelInvite, inviteDriver, inviteLink, inviteState, type InviteProblem } from "../../managers/inviteManager";
import { useInvitesStore } from "../../stores/invitesStore";
import type { DriverInvite } from "../../types";

/** Staff invite a driver by name, then send the one-time link by any message app or by email. */
export function InviteDrivers() {
  const { t } = useTranslation();
  const { dateTime } = useFormat();
  const invites = useInvitesStore((s) => s.invites);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<InviteProblem | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const message = (invite: DriverInvite) => t("invite.message", { name: invite.name, link: inviteLink(invite.token) });

  /** Opens the phone's share sheet (Telegram and the rest); where there is none, copies the message. */
  const share = async (invite: DriverInvite) => {
    if (navigator.share) {
      // The person closing the share sheet is not an error.
      await navigator.share({ text: message(invite) }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(message(invite));
    setCopied(invite.token);
  };

  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="text-base font-extrabold">{t("invite.title")}</h2>
      <p className="text-sm text-neutral-600">{t("invite.howTo")}</p>
      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const result = inviteDriver(name, email);
          if (typeof result === "string") return setProblem(result);
          setProblem(null);
          setName("");
          setEmail("");
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("invite.name")}
          aria-label={t("invite.name")}
          autoComplete="off"
          className="field"
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("invite.email")}
          aria-label={t("invite.email")}
          autoComplete="off"
          className="field"
        />
        <button type="submit" className="btn-primary w-full">
          {t("invite.create")}
        </button>
        {problem && (
          <p role="alert" className="text-sm font-semibold text-rose-800">
            {t(`invite.problem.${problem}`)}
          </p>
        )}
      </form>

      {invites.length > 0 && (
        <ul className="divide-y divide-neutral-200">
          {invites.map((invite) => {
            const state = inviteState(invite);
            return (
              <li key={invite.token} className="space-y-2 py-3">
                <div>
                  <div className="truncate text-base font-bold">{invite.name}</div>
                  {invite.email && <div className="truncate text-sm text-neutral-600">{invite.email}</div>}
                  <div className="text-sm font-semibold text-neutral-600">
                    {state === "waiting"
                      ? t("invite.state.waiting", { date: dateTime(invite.expiresAt) })
                      : t(`invite.state.${state}`)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {state === "waiting" && (
                    <button type="button" onClick={() => void share(invite)} className="btn-quiet gap-2">
                      <Share2 className="h-4 w-4" aria-hidden />
                      {t(copied === invite.token ? "invite.copied" : "invite.send")}
                    </button>
                  )}
                  {state === "waiting" && invite.email && (
                    <a
                      href={`mailto:${invite.email}?subject=${encodeURIComponent(t("invite.subject"))}&body=${encodeURIComponent(message(invite))}`}
                      className="btn-quiet gap-2"
                    >
                      <Mail className="h-4 w-4" aria-hidden />
                      {t("invite.sendEmail")}
                    </a>
                  )}
                  {state !== "used" && (
                    <button
                      type="button"
                      onClick={() => cancelInvite(invite.token)}
                      aria-label={t("invite.cancel", { name: invite.name })}
                      className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-rose-800"
                    >
                      <Trash2 className="h-5 w-5" aria-hidden />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
