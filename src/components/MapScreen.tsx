import type { ReactNode } from "react";

/**
 * The layout of the map screens: the map fills the screen and a sheet sits on top.
 * On a phone the sheet is at the bottom; on a wide screen it is a panel on the left.
 */
export function MapScreen({ map, children, label }: { map: ReactNode; children: ReactNode; label: string }) {
  return (
    <div className="flex h-full flex-col md:flex-row-reverse">
      <div className="min-h-0 flex-1">{map}</div>
      <section
        aria-label={label}
        className="relative z-10 -mt-4 max-h-[62%] shrink-0 overflow-y-auto rounded-t-3xl bg-white px-4 pb-4 pt-3 shadow-[0_-8px_24px_rgb(0_0_0/0.12)] md:mt-0 md:max-h-none md:w-96 md:rounded-none md:pt-5 md:shadow-xl"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300 md:hidden" aria-hidden />
        {children}
      </section>
    </div>
  );
}
