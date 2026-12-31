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
}

interface ReportsState {
  reports: Report[];
  add: (report: Pick<Report, "rideId" | "by" | "text">) => void;
}

/** Problems riders and drivers report about a ride, newest first. Staff read them by hand. */
export const useReportsStore = create<ReportsState>()(
  persist(
    (set) => ({
      reports: [],
      add: (report) =>
        set((s) => ({
          reports: [
            { ...report, id: nextId("REPORT-", s.reports.map((r) => r.id)), createdAt: new Date().toISOString() },
            ...s.reports
          ]
        }))
    }),
    { name: "island-rides.reports.v1" }
  )
);
syncAcrossTabs(useReportsStore);
