import {
  CATEGORY_ICONS,
  VERDICTS,
  verdictText,
  type Category,
  type Verdict,
} from "@/lib/types";

/** Three-letter, boarding-pass style code for a city ("Lisbon" → "LIS"). Decorative only. */
export function cityCode(city: string) {
  return (
    city
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "—"
  );
}

export default function PassHead({
  city,
  category,
  verdict,
}: {
  city: string;
  category: Category;
  verdict: Verdict;
}) {
  return (
    <>
      <div className="pass-head">
        <div className="pass-code" aria-hidden="true">
          {cityCode(city)}
        </div>
        <div className="pass-meta">
          <span className="pass-city">{city}</span>
          <span className="pass-cat">
            <span aria-hidden="true">{CATEGORY_ICONS[category]}</span>{" "}
            {category}
          </span>
        </div>
        <span className={`badge ${VERDICTS[verdict].cls}`}>
          {verdictText(verdict, category).label}
        </span>
      </div>
      <div className="pass-perf" aria-hidden="true" />
    </>
  );
}
