import { SEED_ZONES } from "../data/zones";
import { useDriversStore } from "../stores/driversStore";
import { useInvitesStore } from "../stores/invitesStore";
import { useZonesStore } from "../stores/zonesStore";
import type { DriverInvite } from "../types";

/**
 * Inviting drivers. Nobody becomes a driver by themself: staff make an invitation and send its
 * link (by Telegram, email or any message). The link works once, for a week, and staff can cancel it.
 * An invitation that names a Google email can only be used by the person signed in with that account.
 */

/** How long an invitation stays usable. */
export const INVITE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export type InviteProblem = "name" | "email";
export type InviteState = "waiting" | "used" | "expired";
export type JoinProblem = "unknown" | "used" | "expired" | "signIn" | "wrongAccount";

/** A secret nobody can guess: 32 random bytes from the browser's secure generator, as link-safe text. */
function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Makes an invitation for a driver. The email is optional; when given, it ties the invitation
 * to that Google account. Returns the invitation, or what is wrong with the form.
 */
export function inviteDriver(name: string, email = "", now = new Date()): DriverInvite | InviteProblem {
  if (!name.trim()) return "name";
  const wantedEmail = email.trim().toLowerCase();
  if (wantedEmail && !/^\S+@\S+\.\S+$/.test(wantedEmail)) return "email";
  const invite: DriverInvite = {
    token: newToken(),
    name: name.trim(),
    ...(wantedEmail && { email: wantedEmail }),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + INVITE_DAYS * DAY_MS).toISOString()
  };
  useInvitesStore.getState().add(invite);
  return invite;
}

/** Staff take an invitation back. Its link stops working at once. */
export function cancelInvite(token: string) {
  useInvitesStore.getState().remove(token);
}

export function inviteState(invite: DriverInvite, now = new Date()): InviteState {
  if (invite.usedByDriverId) return "used";
  return new Date(invite.expiresAt) <= now ? "expired" : "waiting";
}

export function findInvite(token: string | undefined): DriverInvite | undefined {
  return useInvitesStore.getState().invites.find((invite) => invite.token === token);
}

/** The link staff send. Whoever opens it lands on the join screen for this invitation. */
export function inviteLink(token: string): string {
  return `${location.origin}${import.meta.env.BASE_URL}#/join/${token}`;
}

/** Why this invitation cannot be used by this person right now, or `null` when it can. */
export function joinProblem(token: string | undefined, signedInEmail: string | undefined, now = new Date()): JoinProblem | null {
  const invite = findInvite(token);
  if (!invite) return "unknown";
  const state = inviteState(invite, now);
  if (state !== "waiting") return state;
  if (invite.email && !signedInEmail) return "signIn";
  if (invite.email && !sameEmail(invite.email, signedInEmail ?? "")) return "wrongAccount";
  return null;
}

/**
 * Uses an invitation: the person becomes a driver, offline until they choose to go online,
 * and the invitation is spent. Returns why not, or `null` when they have joined.
 */
export function joinWithInvite(token: string | undefined, signedInEmail?: string, now = new Date()): JoinProblem | null {
  const problem = joinProblem(token, signedInEmail, now);
  const invite = findInvite(token);
  if (problem || !invite) return problem ?? "unknown";
  const zones = useZonesStore.getState().zones;
  const driverId = useDriversStore.getState().add({
    name: invite.name,
    phone: "",
    vehicle: "",
    isOnline: false,
    location: (zones[0] ?? SEED_ZONES[0]).centre,
    ...(invite.email && { email: invite.email })
  });
  useInvitesStore.getState().patch(invite.token, { usedByDriverId: driverId });
  useDriversStore.getState().setCurrentDriver(driverId);
  return null;
}
