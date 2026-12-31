import { useReportsStore } from "../stores/reportsStore";
import type { Report } from "../types";

/** A rider or driver tells staff about a problem with a ride. Returns false when there is nothing written. */
export function sendReport(rideId: string, by: Report["by"], text: string): boolean {
  if (!text.trim()) return false;
  useReportsStore.getState().add({ rideId, by, text: text.trim() });
  return true;
}

/** Staff have dealt with a report: it moves out of the new ones. It is kept, never deleted. */
export function archiveReport(reportId: string) {
  useReportsStore.getState().setArchived(reportId, true);
}

/** Puts an archived report back with the new ones. */
export function reopenReport(reportId: string) {
  useReportsStore.getState().setArchived(reportId, false);
}
