"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, CATEGORY_ICONS, VERDICTS, type Category, type Recommendation } from "@/lib/types";
import EditEntryForm from "./EditEntryForm";

export default function BookList({
  entries,
  currentUserId,
}: {
  entries: Recommendation[];
  currentUserId: string;
}) {
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((e) => e.city)))],
    [entries]
  );
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState<Category | "All">("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const inCity = filter === "All" ? entries : entries.filter((e) => e.city === filter);
  const list =
    categoryFilter === "All" ? inCity : inCity.filter((e) => e.category === categoryFilter);
  const countFor = (c: Category) => inCity.filter((e) => e.category === c).length;

  return (
    <>
      <div className="book-filters">
        <div>
          <label className="filter-label" htmlFor="city-filter">
            City
          </label>
          <select
            id="city-filter"
            className="city-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All cities" : c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="filter-label" id="category-filter-label">
            Category
          </span>
          <div className="chip-row" role="group" aria-labelledby="category-filter-label">
            <button
              type="button"
              className={`chip ${categoryFilter === "All" ? "active" : ""}`}
              aria-pressed={categoryFilter === "All"}
              onClick={() => setCategoryFilter("All")}
            >
              All <span className="chip-count">{inCity.length}</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                className={`chip ${categoryFilter === c ? "active" : ""}`}
                aria-pressed={categoryFilter === c}
                onClick={() => setCategoryFilter(c)}
              >
                <span aria-hidden="true">{CATEGORY_ICONS[c]}</span> {c}{" "}
                <span className="chip-count">{countFor(c)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="entries">
        {list.length === 0 ? (
          <div className="empty">{entries.length === 0
              ? "Nothing here yet — be the first to add a spot."
              : "Nothing matches those filters yet."}</div>
        ) : (
          list.map((e) => (
            <article className="entry" key={e.id}>
              <div className="entry-inner">
                {editingId === e.id ? (
                  <EditEntryForm entry={e} onDone={() => setEditingId(null)} />
                ) : (
                  <>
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
                      {e.author_id === currentUserId ? (
                        <button className="edit-link" onClick={() => setEditingId(e.id)}>
                          Edit
                        </button>
                      ) : null}
                    </p>
                  </>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
