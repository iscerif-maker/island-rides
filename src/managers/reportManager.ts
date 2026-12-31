import { type Report, useReportsStore } from "../stores/reportsStore";

/** A rider or driver tells staff about a problem with a ride. Returns false when there is nothing written. */
export function sendReport(rideId: string, by: Report["by"], text: string): boolean {
  if (!text.trim()) return false;
  useReportsStore.getState().add({ rideId, by, text: text.trim() });
  return true;
}
