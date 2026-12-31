import { useTranslation } from "react-i18next";
import { fareIn } from "../../data/fares";
import { setFare } from "../../managers/fareManager";
import { useFaresStore } from "../../stores/faresStore";
import { useZonesStore } from "../../stores/zonesStore";
import { AdminPageFrame } from "./AdminParts";

/**
 * The price list as a half table: zones down the side and along the top, one box per pair.
 * A price is the same in both directions, so only the lower half has boxes. The boxes on the
 * diagonal are rides inside one zone.
 */
export function FaresPage() {
  const { t } = useTranslation();
  const fares = useFaresStore((s) => s.fares);
  const zones = useZonesStore((s) => s.zones);

  return (
    <AdminPageFrame title={t("fares.title")}>
      <p className="text-sm text-neutral-600">{t("fares.howTo")}</p>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <td className="sticky left-0 z-10 bg-white" />
              {zones.map((zone) => (
                <th key={zone.id} scope="col" className="w-20 min-w-20 px-1 py-2 align-bottom text-xs font-bold text-neutral-700">
                  {zone.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {zones.map((rowZone, rowIndex) => (
              <tr key={rowZone.id}>
                <th scope="row" className="sticky left-0 z-10 w-24 min-w-24 bg-white px-3 py-2 text-left text-xs font-bold text-neutral-700">
                  {rowZone.name}
                </th>
                {zones.map((columnZone, columnIndex) => {
                  if (columnIndex > rowIndex) return <td key={columnZone.id} className="bg-neutral-50" />;
                  const inside = rowZone.id === columnZone.id;
                  const price = fareIn(fares, rowZone.id, columnZone.id);
                  return (
                    <td key={columnZone.id} className={`p-1 ${inside ? "bg-brand-soft" : ""}`}>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.5}
                        value={price ?? ""}
                        onChange={(event) =>
                          setFare(rowZone.id, columnZone.id, event.target.value === "" ? null : event.target.valueAsNumber)
                        }
                        aria-label={
                          inside
                            ? t("fares.inside", { zone: rowZone.name })
                            : t("common.rideRoute", { from: rowZone.name, to: columnZone.name })
                        }
                        className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-1 text-center text-base font-bold"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPageFrame>
  );
}
