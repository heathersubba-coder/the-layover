import { createClient } from "@/lib/supabase/server";
import BookList from "@/components/BookList";
import type { Recommendation } from "@/lib/types";

export default async function BookPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = await supabase
    .from("recommendations")
    .select("id, author_id, city, category, name, note, verdict, url, photo_path, created_at, author:members(name)")
    .order("created_at", { ascending: false });

  const entries: Recommendation[] = (data ?? []).map((e) => ({
    ...e,
    author: Array.isArray(e.author) ? (e.author[0] ?? null) : e.author,
  })) as Recommendation[];

  return (
    <div className="section wrap">
      <span className="eyebrow">Where to next?</span>
      <h2 className="display">
        Your network&rsquo;s
        <br />
        address book
      </h2>
      <BookList entries={entries} currentUserId={user?.id ?? ""} />
    </div>
  );
}
