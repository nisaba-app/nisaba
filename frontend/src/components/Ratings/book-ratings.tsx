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
  //if (ratingCount == 0 || ratingTotal == 0) return <p>No ratings</p>;
  const ratingWidth = ((ratingTotal / ratingCount) * 100) / 5;
  const ratingWidthPcent = isNaN(ratingWidth)
    ? "0%"
    : ratingWidth.toString() + "%";
  return (
    <div className="flex items-center gap-3 min-h-8">
      <div className="relative max-w-fit">
        <div className="flex text-gray-400">
          {Array.from({ length: RATING_SIZE }).map((_, i) => (
            <Star size={24} key={i} fill="#eee" className="shrink-0" />
          ))}
        </div>
        <div
          style={{ "--rating-width": ratingWidthPcent } as React.CSSProperties}
          className="flex text-amber-500 absolute top-0 left-0 bottom-0 max-w-(--rating-width) overflow-clip"
        >
          {Array.from({ length: RATING_SIZE }).map((_, i) => (
            <Star size={24} key={i} fill="#ffd230" className="shrink-0" />
          ))}
        </div>
      </div>
      {(ratingTotal == 0 || ratingCount == 0) && (
        <span className="text-xs text-muted-foreground">No ratings</span>
      )}
      {ratingTotal > 0 && ratingCount > 0 && (
        <>
          <span className="font-serif text-2xl">
            {(ratingTotal / ratingCount).toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground">
            {ratingCount} {ratingCount == 1 ? "rating" : "ratings"}
          </span>
        </>
      )}
    </div>
  );
}
