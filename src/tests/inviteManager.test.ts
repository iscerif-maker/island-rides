import { beforeEach, describe, expect, test } from "bun:test";
import {
  cancelInvite,
  INVITE_DAYS,
  inviteDriver,
  inviteLink,
  inviteState,
  joinProblem,
  joinWithInvite
} from "../managers/inviteManager";
import { resetDemoData } from "../managers/rideManager";
import { useDriversStore } from "../stores/driversStore";
import { useInvitesStore } from "../stores/invitesStore";
import type { DriverInvite } from "../types";
import { saved } from "./helpers";

const now = new Date("2026-12-31T10:00:00Z");
const daysLater = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
const drivers = () => useDriversStore.getState().drivers;

/** Makes an invitation that must succeed. */
function invite(name: string, email?: string): DriverInvite {
  const result = inviteDriver(name, email, now);
  if (typeof result === "string") throw new Error(`Invitation refused: ${result}`);
  return result;
}

beforeEach(resetDemoData);

describe("making an invitation", () => {
  test("needs a name, and a real-looking email when one is given", () => {
    expect(inviteDriver("  ", "", now)).toBe("name");
    expect(inviteDriver("Bopha", "not-an-email", now)).toBe("email");
    expect(useInvitesStore.getState().invites).toHaveLength(0);
  });

  test("saves the trimmed name, a lower-case email and a week to use it", () => {
    const made = invite("  Bopha ", " Bopha@Example.com ");
    expect(made).toMatchObject({ name: "Bopha", email: "bopha@example.com" });
    expect(new Date(made.expiresAt)).toEqual(daysLater(INVITE_DAYS));
    expect(saved("island-rides.invites.v1").invites[0].token).toBe(made.token);
  });

  test("every invitation has its own long, link-safe secret", () => {
    const tokens = [invite("A"), invite("B"), invite("C")].map((made) => made.token);
    expect(new Set(tokens).size).toBe(3);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(inviteLink(tokens[0])).toEndWith(`#/join/${tokens[0]}`);
  });
});

describe("joining with an invitation", () => {
  test("adds the driver, offline, and makes this phone that driver", () => {
    const made = invite("Bopha");
    const before = drivers().length;
    expect(joinWithInvite(made.token, undefined, now)).toBeNull();
    expect(drivers()).toHaveLength(before + 1);
    const driver = drivers().at(-1);
    expect(driver).toMatchObject({ name: "Bopha", isOnline: false });
    expect(useDriversStore.getState().currentDriverId).toBe(driver?.id ?? "");
  });

  test("works only once", () => {
    const made = invite("Bopha");
    joinWithInvite(made.token, undefined, now);
    const count = drivers().length;
    expect(joinWithInvite(made.token, undefined, now)).toBe("used");
    expect(drivers()).toHaveLength(count);
    expect(inviteState(useInvitesStore.getState().invites[0], now)).toBe("used");
  });

  test("stops working after a week", () => {
    const made = invite("Bopha");
    expect(joinProblem(made.token, undefined, daysLater(INVITE_DAYS - 1))).toBeNull();
    expect(joinWithInvite(made.token, undefined, daysLater(INVITE_DAYS))).toBe("expired");
  });

  test("stops working when staff cancel it, and a made-up link never works", () => {
    const made = invite("Bopha");
    cancelInvite(made.token);
    const count = drivers().length;
    expect(joinWithInvite(made.token, undefined, now)).toBe("unknown");
    expect(joinWithInvite("made-up", undefined, now)).toBe("unknown");
    expect(joinWithInvite(undefined, undefined, now)).toBe("unknown");
    expect(drivers()).toHaveLength(count);
  });

  test("an invitation for one Google account lets only that account join", () => {
    const made = invite("Bopha", "bopha@example.com");
    const count = drivers().length;
    expect(joinWithInvite(made.token, undefined, now)).toBe("signIn");
    expect(joinWithInvite(made.token, "someone@example.com", now)).toBe("wrongAccount");
    expect(drivers()).toHaveLength(count);
    expect(joinWithInvite(made.token, "Bopha@Example.com", now)).toBeNull();
    expect(drivers().at(-1)).toMatchObject({ name: "Bopha", email: "bopha@example.com" });
  });
});
