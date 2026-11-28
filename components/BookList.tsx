"use client";

import { useMemo, useState } from "react";
import { VERDICTS, type Recommendation } from "@/lib/types";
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const list = filter === "All" ? entries : entries.filter((e) => e.city === filter);

  return (
    <>
      <select
        className="city-select"
        aria-label="Filter by city"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        {cities.map((c) => (
          <option key={c} value={c}>
            {c === "All" ? "All cities" : c}
          </option>
        ))}
      </select>
      <div className="entries">
        {list.length === 0 ? (
          <div className="empty">Nothing here yet — be the first to add a spot.</div>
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
