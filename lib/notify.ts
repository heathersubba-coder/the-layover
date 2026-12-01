import { createAdminClient } from "@/lib/supabase/admin";
import { sendNewPostEmails } from "@/lib/email";
import { makeUnsubscribeToken } from "@/lib/unsubscribe";
import { verdictText, type Category, type Verdict } from "@/lib/types";

const BURST_WINDOW_MS = 30 * 60 * 1000;
const MAX_RECIPIENTS = 300;

/**
 * Tells every member (who hasn't opted out) about a new find.
 * If the same person already posted in the last 30 minutes we skip it, so adding a
 * dozen entries in one sitting sends one email, not a dozen.
 * Never throws: a failed email must not affect the post.
 */
export async function notifyNewPost({
  recommendationId,
  origin,
}: {
  recommendationId: string;
  origin: string;
}) {
  try {
    const admin = createAdminClient();

    const { data: post } = await admin
      .from("recommendations")
      .select(
        "id, author_id, city, category, name, note, verdict, photo_path, created_at",
      )
      .eq("id", recommendationId)
      .single();
    if (!post) return;

    const since = new Date(
      new Date(post.created_at).getTime() - BURST_WINDOW_MS,
    ).toISOString();
    const { count } = await admin
      .from("recommendations")
      .select("id", { count: "exact", head: true })
      .eq("author_id", post.author_id)
      .gte("created_at", since)
      .lt("created_at", post.created_at);
    if (count && count > 0) return;

    const [{ data: author }, { data: members }] = await Promise.all([
      admin.from("members").select("name").eq("id", post.author_id).single(),
      admin
        .from("members")
        .select("id")
        .eq("notify_new_posts", true)
        .neq("id", post.author_id)
        .limit(MAX_RECIPIENTS),
    ]);
    if (!members || members.length === 0) return;

    const authorName = author?.name ?? "A member";
    const photoUrl = post.photo_path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/entry-photos/${post.photo_path}`
      : null;
    const verdictLabel = verdictText(
      post.verdict as Verdict,
      post.category as Category,
    ).label;

    const messages = [];
    for (const m of members) {
      // The real login email lives in Supabase Auth, not the members table.
      const { data } = await admin.auth.admin.getUserById(m.id);
      const to = data.user?.email;
      if (!to) continue;
      messages.push({
        to,
        subject: `${authorName} added ${post.name} in ${post.city} — The Layover`,
        input: {
          authorName,
          city: post.city,
          categoryLabel: post.category,
          name: post.name,
          verdictLabel,
          note: post.note,
          photoUrl,
          link: `${origin}/book#entry-${post.id}`,
          unsubscribeUrl: `${origin}/unsubscribe?token=${makeUnsubscribeToken(m.id)}`,
        },
      });
    }

    await sendNewPostEmails(messages);
  } catch (err) {
    console.error("New-post notification failed:", err);
  }
}
