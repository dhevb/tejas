import { CONTENT_LAST_UPDATED_ON } from "@/content/current-cycle";
import { formatDisplayDate } from "@/lib/format-date";

/** Visible "Last updated" line. Pairs with dateModified in the page JSON-LD. */
export function LastUpdated({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-tejas-muted ${className}`}>
      Last updated: <time dateTime={CONTENT_LAST_UPDATED_ON}>{formatDisplayDate(CONTENT_LAST_UPDATED_ON)}</time>
    </p>
  );
}
