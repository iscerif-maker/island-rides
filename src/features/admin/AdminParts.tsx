import type { ReactNode } from "react";

/** The frame every admin list page shares: a scrolling column with the page's title on top. */
export function AdminPageFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl space-y-5 p-4">
        <h1 className="text-xl font-extrabold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

/** A titled list of cards. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-neutral-600">{title}</h2>
      <ul className="space-y-2">{children}</ul>
    </section>
  );
}

/** A row of headline numbers. */
export function Numbers({ numbers }: { numbers: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {numbers.map((n) => (
        <div key={n.label} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
          <dt className="text-xs text-neutral-600">{n.label}</dt>
          <dd className="text-xl font-extrabold">{n.value}</dd>
        </div>
      ))}
    </dl>
  );
}
