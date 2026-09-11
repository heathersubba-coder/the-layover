"use client";

import { useMemo, useState } from "react";
import { VERDICTS, type Recommendation } from "@/lib/types";

export default function BookList({ entries }: { entries: Recommendation[] }) {
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((e) => e.city)))],
    [entries]
  );
  const [filter, setFilter] = useState("All");
  const list = filter === "All" ? entries : entries.filter((e) => e.city === filter);

  return (
    <>
      <div className="filters">
        {cities.map((c) => (
          <button
            key={c}
            className={`chip ${c === filter ? "active" : ""}`}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="entries">
        {list.length === 0 ? (
          <div className="empty">Nothing here yet — be the first to add a spot.</div>
        ) : (
          list.map((e) => (
            <article className="entry" key={e.id}>
              <div className="entry-inner">
                <div className="entry-tags">
                  <span className="tag-city">{e.city}</span>
                  <span className="tag-cat">{e.category}</span>
                  <span className={`badge ${VERDICTS[e.verdict].cls}`}>
                    {VERDICTS[e.verdict].label}
                  </span>
                </div>
                <h3>{e.name}</h3>
                <p className="note">{e.note}</p>
                <p className="from">
                  — <b>{e.author?.name ?? "A member"}</b>
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
