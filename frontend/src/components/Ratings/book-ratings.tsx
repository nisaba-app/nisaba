import { Star } from "lucide-react";
import { H3 } from "../Headings/headings";
import { RATING_SIZE } from "@ft/shared";

export default function BookRatings({
  ratingCount,
  ratingTotal,
}: {
  ratingCount: number;
  ratingTotal: number;
}) {
  const hasRatings = ratingCount > 0 && ratingTotal > 0;
  const averageRating = hasRatings ? ratingTotal / ratingCount : 0;
  const ratingWidthPcent = hasRatings ? `${(averageRating * 100) / 5}%` : "0%";

  const accessibleLabel = hasRatings
    ? `Rated ${averageRating.toFixed(2)} out of ${RATING_SIZE} stars`
    : "No ratings yet";

  return (
    <div className="flex items-center gap-3 min-h-8">
      <div
        role="img"
        aria-label={accessibleLabel}
        className="relative max-w-fit"
      >
        <div aria-hidden="true" className="flex text-input">
          {Array.from({ length: RATING_SIZE }).map((_, i) => (
            <Star size={24} key={i} fill="currentColor" className="shrink-0" />
          ))}
        </div>
        <div
          aria-hidden="true"
          style={{ "--rating-width": ratingWidthPcent } as React.CSSProperties}
          className="flex text-marine absolute top-0 left-0 bottom-0 max-w-(--rating-width) overflow-clip"
        >
          {Array.from({ length: RATING_SIZE }).map((_, i) => (
            <Star size={24} key={i} fill="currentColor" className="shrink-0" />
          ))}
        </div>
      </div>

      {!hasRatings && (
        <span className="text-xs text-muted-foreground">No ratings</span>
      )}

      {hasRatings && (
        <>
          <span className="font-serif text-2xl">
            {averageRating.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground">
            {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
          </span>
        </>
      )}
    </div>
  );
}
