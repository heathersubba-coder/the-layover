"use server";

import { revalidatePath } from "next/cache";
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

  const { error } = await supabase
    .from("comments")
    .insert({
      recommendation_id: recommendationId,
      author_id: user.id,
      body: text,
    });
  if (error)
    return { ok: false, error: "Couldn't post your comment — try again" };

  revalidatePath("/book");
  return { ok: true };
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
