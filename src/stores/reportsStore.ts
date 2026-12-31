import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextId } from "./nextId";
import { syncAcrossTabs } from "./syncAcrossTabs";

export interface Report {
  id: string;
  rideId: string;
  by: "rider" | "driver";
  text: string;
  /** ISO time. */
  createdAt: string;
  /** True once staff have dealt with it. */
  archived: boolean;
}

interface ReportsState {
  reports: Report[];
  add: (report: Pick<Report, "rideId" | "by" | "text">) => void;
  setArchived: (reportId: string, archived: boolean) => void;
}

/** Problems riders and drivers report about a ride, newest first. Staff deal with them by hand. */
export const useReportsStore = create<ReportsState>()(
  persist(
    (set) => ({
      reports: [],
      add: (report) =>
        set((s) => ({
          reports: [
            {
              ...report,
              id: nextId("REPORT-", s.reports.map((r) => r.id)),
              createdAt: new Date().toISOString(),
              archived: false
            },
            ...s.reports
          ]
        })),
      setArchived: (reportId, archived) =>
        set((s) => ({ reports: s.reports.map((r) => (r.id === reportId ? { ...r, archived } : r)) }))
    }),
    { name: "island-rides.reports.v2" }
  )
);
syncAcrossTabs(useReportsStore);
