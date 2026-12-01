"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * A post's date, shown in the viewer's own timezone ("Nov 28, 2026"). The server can't know the
 * viewer's timezone, so the first render uses UTC and the browser then switches to local time.
 * Hovering shows the full date and time.
 */
export default function LocalDate({
  iso,
  prefix,
}: {
  iso: string;
  prefix?: string;
}) {
  const zone = useSyncExternalStore(
    subscribe,
    () => "local",
    () => "utc",
  );
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const timeZone = zone === "utc" ? "UTC" : undefined;
  const short = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone,
  });
  const full = date.toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone,
  });

  return (
    <time className="entry-date" dateTime={iso} title={full}>
      {prefix ? `${prefix} ` : ""}
      {short}
    </time>
  );
}
