/**
 * The next numbered id after the ones already used, e.g. `RIDE-1004` after `RIDE-1003`.
 * Plain numbering works on every page; `crypto.randomUUID` only exists on HTTPS pages.
 */
export function nextId(prefix: string, usedIds: string[], startAfter = 0): string {
  const last = Math.max(startAfter, ...usedIds.map((id) => Number(id.replace(prefix, "")) || 0));
  return `${prefix}${last + 1}`;
}
