"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { sendCommentEmail } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function addComment(
  recommendationId: string,
  body: string,
): Promise<Result> {
  const text = body.trim();
  if (!UUID.test(recommendationId))
    return { ok: false, error: "Something went wrong — try again" };
  if (!text) return { ok: false, error: "Write something first" };
  if (text.length > 1000)
    return {
      ok: false,
      error: "That's a bit long — keep it under 1,000 characters",
    };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again" };

  const { error } = await supabase.from("comments").insert({
    recommendation_id: recommendationId,
    author_id: user.id,
    body: text,
  });
  if (error)
    return { ok: false, error: "Couldn't post your comment — try again" };

  revalidatePath("/book");

  const origin =
    (await headers()).get("origin") ?? "https://www.layoverbook.com";
  after(() =>
    notifyThread({ recommendationId, commenterId: user.id, text, origin }),
  );

  return { ok: true };
}

/**
 * Emails everyone else in the conversation: the person who wrote the entry plus anyone
 * who has already commented. Runs after the response, and never makes posting fail.
 */
async function notifyThread({
  recommendationId,
  commenterId,
  text,
  origin,
}: {
  recommendationId: string;
  commenterId: string;
  text: string;
  origin: string;
}) {
  try {
    const admin = createAdminClient();

    const { data: entry } = await admin
      .from("recommendations")
      .select("name, city, author_id")
      .eq("id", recommendationId)
      .single();
    if (!entry) return;

    const { data: thread } = await admin
      .from("comments")
      .select("author_id, created_at")
      .eq("recommendation_id", recommendationId)
      .order("created_at", { ascending: false });

    // If this person already commented here in the last few minutes, don't email again.
    const FIVE_MINUTES = 5 * 60 * 1000;
    const previous = (thread ?? []).filter(
      (c) => c.author_id === commenterId,
    )[1];
    if (
      previous &&
      Date.now() - new Date(previous.created_at).getTime() < FIVE_MINUTES
    )
      return;

    const recipients = new Set<string>([
      entry.author_id,
      ...(thread ?? []).map((c) => c.author_id),
    ]);
    recipients.delete(commenterId);
    if (recipients.size === 0) return;

    const { data: commenter } = await admin
      .from("members")
      .select("name")
      .eq("id", commenterId)
      .single();

    const excerpt = text.length > 300 ? `${text.slice(0, 297)}…` : text;
    const link = `${origin}/book#entry-${recommendationId}`;

    for (const id of recipients) {
      // The real login email lives in Supabase Auth, not the members table.
      const { data } = await admin.auth.admin.getUserById(id);
      const to = data.user?.email;
      if (!to) continue;
      await sendCommentEmail({
        to,
        commenterName: commenter?.name ?? "A member",
        entryName: entry.name,
        city: entry.city,
        excerpt,
        link,
        isAuthor: id === entry.author_id,
      });
    }
  } catch (err) {
    console.error("Comment notification failed:", err);
  }
}

export async function deleteComment(commentId: string): Promise<Result> {
  if (!UUID.test(commentId))
    return { ok: false, error: "Something went wrong — try again" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again" };

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", user.id);
  if (error) return { ok: false, error: "Couldn't delete that — try again" };

  revalidatePath("/book");
  return { ok: true };
}
