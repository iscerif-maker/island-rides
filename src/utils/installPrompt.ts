import { useSyncExternalStore } from "react";

/**
 * Adding the app to the phone's home screen.
 *
 * Chrome and other Android browsers offer their install dialog through the `beforeinstallprompt`
 * event, which may fire before any screen is drawn, so this file listens from the moment the app
 * starts. Safari on iPhone has no such event: there the person uses Share, then Add to Home Screen.
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

let installEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Keep the browser's own banner back; the app's button opens the dialog instead.
    event.preventDefault();
    installEvent = event as BeforeInstallPromptEvent;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    changed();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** True while the browser is ready to show its install dialog. */
export function useCanInstall(): boolean {
  return useSyncExternalStore(subscribe, () => installEvent !== null);
}

/** Opens the browser's install dialog. Returns false when the browser has none to show. */
export async function showInstallDialog(): Promise<boolean> {
  if (!installEvent) return false;
  await installEvent.prompt();
  // A dialog can be shown once; the browser sends a new event if it may be shown again.
  installEvent = null;
  changed();
  return true;
}

/** True when the app is already running from the home screen. */
export function isInstalled(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // Safari on iPhone says so with its own flag.
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIphone(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
