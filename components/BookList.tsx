"use client";

import { useMemo, useState } from "react";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  type Category,
  type Comment,
  type Recommendation,
} from "@/lib/types";
import { photoUrl } from "@/lib/photos";
import Comments from "./Comments";
import LocalDate from "./LocalDate";
import EditEntryForm from "./EditEntryForm";
import PassHead from "./PassHead";
import { PlaneIcon } from "./Icons";

export default function BookList({
  entries,
  comments,
  currentUserId,
}: {
  entries: Recommendation[];
  comments: Comment[];
  currentUserId: string;
}) {
  const commentsByEntry = useMemo(() => {
    const map = new Map<string, Comment[]>();
    for (const c of comments) {
      map.set(c.recommendation_id, [
        ...(map.get(c.recommendation_id) ?? []),
        c,
      ]);
    }
    return map;
  }, [comments]);
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((e) => e.city)))],
    [entries],
  );
  const [filter, setFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState<Category | "All">("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const inCity =
    filter === "All" ? entries : entries.filter((e) => e.city === filter);
  const list =
    categoryFilter === "All"
      ? inCity
      : inCity.filter((e) => e.category === categoryFilter);
  const groups =
    filter === "All"
      ? Array.from(
          list.reduce((m, e) => {
            m.set(e.city, [...(m.get(e.city) ?? []), e]);
            return m;
          }, new Map<string, Recommendation[]>()),
        )
      : [[filter, list] as [string, Recommendation[]]];
  const countFor = (c: Category) =>
    inCity.filter((e) => e.category === c).length;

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
          <div
            className="chip-row"
            role="group"
            aria-labelledby="category-filter-label"
          >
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
      {list.length === 0 ? (
        <div className="entries">
          <div className="empty">
            {entries.length === 0
              ? "Nothing here yet — be the first to add a spot."
              : "Nothing matches those filters yet."}
          </div>
        </div>
      ) : (
        groups.map(([city, items]) => (
          <section className="city-group" key={city}>
            {filter === "All" ? (
              <h3 className="city-heading">
                {city}
                <span className="stamp">
                  {items.length} {items.length === 1 ? "pick" : "picks"}
                </span>
                <span className="flight" aria-hidden="true" />
                <PlaneIcon className="flight-plane" />
              </h3>
            ) : null}
            <div className="entries">
              {items.map((e) => (
                <article className="entry pass" key={e.id} id={`entry-${e.id}`}>
                  <PassHead
                    city={e.city}
                    category={e.category}
                    verdict={e.verdict}
                  />
                  <div className="entry-inner">
                    {editingId === e.id ? (
                      <EditEntryForm
                        entry={e}
                        onDone={() => setEditingId(null)}
                      />
                    ) : (
                      <>
                        {e.photo_path ? (
                          <a
                            href={photoUrl(e.photo_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="entry-photo-link"
                            aria-label={`Open photo of ${e.name}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              className="entry-photo"
                              src={photoUrl(e.photo_path)}
                              alt={e.name}
                              loading="lazy"
                            />
                          </a>
                        ) : null}
                        <h3>{e.name}</h3>
                        <p className="note">{e.note}</p>
                        <div className="entry-links">
                          {e.url ? (
                            <a
                              href={e.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Website ↗
                            </a>
                          ) : null}
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${e.name}, ${e.city}`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Open in Maps ↗
                          </a>
                        </div>
                        <p className="from">
                          <span className="from-name">
                            —&nbsp;<b>{e.author?.name ?? "A member"}</b>
                          </span>
                          <span className="from-dates">
                            <LocalDate iso={e.created_at} />
                            {e.edited_at ? (
                              <LocalDate iso={e.edited_at} prefix="Edited" />
                            ) : null}
                          </span>
                          {e.author_id === currentUserId ? (
                            <button
                              className="edit-link"
                              onClick={() => setEditingId(e.id)}
                            >
                              Edit
                            </button>
                          ) : null}
                        </p>
                        <Comments
                          recommendationId={e.id}
                          comments={commentsByEntry.get(e.id) ?? []}
                          currentUserId={currentUserId}
                        />
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}
