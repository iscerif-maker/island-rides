import { useState } from "react";
import { useTranslation } from "react-i18next";

/** How many rows a long list shows at a time. */
export const PAGE_SIZE = 20;

/**
 * Shows a long list a page at a time: the first page, then one more page each time more is asked for.
 * This is the "limit, then load the next page" shape a database query has, so when the data moves
 * to a database only where the next page comes from changes.
 */
export function usePaged<T>(items: T[], pageSize = PAGE_SIZE) {
  const [count, setCount] = useState(pageSize);
  return {
    shown: items.slice(0, count),
    hasMore: items.length > count,
    showMore: () => setCount((current) => current + pageSize)
  };
}

/** The button under a paged list. It draws nothing when the whole list is already shown. */
export function ShowMore({ hasMore, showMore }: { hasMore: boolean; showMore: () => void }) {
  const { t } = useTranslation();
  if (!hasMore) return null;
  return (
    <button type="button" onClick={showMore} className="btn-quiet mt-2 w-full">
      {t("common.showMore")}
    </button>
  );
}
