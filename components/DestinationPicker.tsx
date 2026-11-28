"use client";

import { useEffect, useState } from "react";
import {
  POPULAR,
  flag,
  searchPlaces,
  type Destination,
} from "@/lib/destinations";

export type BookDestination = Destination & { count: number };

/** The database only stores a city's name and pin, so fill in flag and country from the known list. */
function withKnown(d: BookDestination): BookDestination {
  const known = POPULAR.find(
    (p) => p.name.toLowerCase() === d.name.toLowerCase(),
  );
  if (!known) return d;
  return {
    ...d,
    country: d.country ?? known.country,
    cc: d.cc ?? known.cc,
    lat: d.lat ?? known.lat,
    lng: d.lng ?? known.lng,
  };
}

export default function DestinationPicker({
  inBook: inBookRaw,
  onPick,
}: {
  inBook: BookDestination[];
  onPick: (d: Destination) => void;
}) {
  const inBook = inBookRaw.map(withKnown);
  const [query, setQuery] = useState("");
  // Results are tagged with the query they answer, so stale ones are never shown.
  const [settled, setSettled] = useState<{ q: string; list: Destination[] }>({
    q: "",
    list: [],
  });

  const typed = query.trim();
  const showResults = typed.length >= 2;
  const results = settled.q === typed ? settled.list : [];
  const searching = showResults && settled.q !== typed;

  useEffect(() => {
    if (typed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const list = await searchPlaces(typed, controller.signal);
      if (!controller.signal.aborted) setSettled({ q: typed, list });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [typed]);

  const bookNames = new Set(inBook.map((d) => d.name));

  return (
    <div className="dest-picker">
      <div className="dest-search">
        <span className="dest-search-ico" aria-hidden="true">
          ✈
        </span>
        <input
          className="dest-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any city, town or region"
          aria-label="Search for a destination"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
        />
      </div>

      {showResults ? (
        <ul className="dest-results" aria-label="Search results">
          {results.map((d) => (
            <li key={`${d.name}|${d.country}|${d.lat}`}>
              <button
                type="button"
                className="dest-row"
                onClick={() => onPick(d)}
              >
                <span className="dest-flag" aria-hidden="true">
                  {flag(d.cc)}
                </span>
                <span className="dest-row-text">
                  <span className="dest-row-name">{d.name}</span>
                  {d.country ? (
                    <span className="dest-row-sub">{d.country}</span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
          {searching ? <li className="dest-status">Searching…</li> : null}
          {!searching && results.length === 0 ? (
            <li className="dest-status">
              No matches yet — check the spelling, or use it as typed.
            </li>
          ) : null}
          <li>
            <button
              type="button"
              className="dest-row dest-row-custom"
              onClick={() => onPick({ name: typed, lat: null, lng: null })}
            >
              <span className="dest-flag" aria-hidden="true">
                📍
              </span>
              <span className="dest-row-text">
                <span className="dest-row-name">Use “{typed}”</span>
                <span className="dest-row-sub">Add it exactly as typed</span>
              </span>
            </button>
          </li>
        </ul>
      ) : (
        <>
          {inBook.length > 0 ? (
            <section>
              <h4 className="dest-heading">
                Already in your network&rsquo;s book
              </h4>
              <div className="dest-grid">
                {inBook.slice(0, 8).map((d) => (
                  <button
                    type="button"
                    key={d.name}
                    className="dest-chip"
                    onClick={() => onPick(d)}
                  >
                    <span aria-hidden="true">{flag(d.cc)}</span> {d.name}
                    <span className="dest-count">{d.count}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          <section>
            <h4 className="dest-heading">Popular destinations</h4>
            <div className="dest-grid">
              {POPULAR.filter((d) => !bookNames.has(d.name)).map((d) => (
                <button
                  type="button"
                  key={d.name}
                  className="dest-chip"
                  onClick={() => onPick(d)}
                >
                  <span aria-hidden="true">{flag(d.cc)}</span> {d.name}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
