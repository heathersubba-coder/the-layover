import AddFlow from "@/components/AddFlow";
import type { BookDestination } from "@/components/DestinationPicker";
import { createClient } from "@/lib/supabase/server";

export default async function AddPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recommendations")
    .select("city, lat, lng");

  // Cities already in the book, most-used first, so new entries use the same spelling.
  const byCity = new Map<string, BookDestination>();
  for (const row of data ?? []) {
    const existing = byCity.get(row.city);
    if (existing) {
      existing.count += 1;
      if (existing.lat === null && row.lat !== null) {
        existing.lat = row.lat;
        existing.lng = row.lng;
      }
    } else {
      byCity.set(row.city, {
        name: row.city,
        lat: row.lat,
        lng: row.lng,
        count: 1,
      });
    }
  }
  const inBook = [...byCity.values()].sort((a, b) => b.count - a.count);

  return (
    <div className="section wrap">
      <span className="eyebrow">Share a find</span>
      <h2 className="display">Add to the book</h2>
      <AddFlow inBook={inBook} />
    </div>
  );
}
