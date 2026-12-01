"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { readUnsubscribeToken } from "@/lib/unsubscribe";

/** In-app switch (member menu): turns "new find" emails on or off for the signed-in member. */
export async function setNewPostEmails(on: boolean): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("members")
    .update({ notify_new_posts: on })
    .eq("id", user.id);
  return { ok: !error };
}

/** The unsubscribe page's button: works from the signed token in the email, no sign-in needed. */
export async function unsubscribeFromNewPosts(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const memberId = readUnsubscribeToken(token);
  if (!memberId) redirect("/unsubscribe?error=1");

  const admin = createAdminClient();
  const { error } = await admin
    .from("members")
    .update({ notify_new_posts: false })
    .eq("id", memberId);
  if (error)
    redirect(`/unsubscribe?token=${encodeURIComponent(token)}&error=1`);

  redirect("/unsubscribe?done=1");
}
