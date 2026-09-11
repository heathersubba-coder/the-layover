import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendInviteEmail } from "@/lib/email";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { name, email } = await request.json();
  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Enter an email" }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: member } = await admin
    .from("members")
    .select("name, invites_remaining")
    .eq("id", user.id)
    .single();

  if (!member || member.invites_remaining < 1) {
    return NextResponse.json(
      { error: "No invitations left — add to the book to earn more" },
      { status: 400 }
    );
  }

  const { data: invite, error } = await admin
    .from("invites")
    .insert({
      inviter_id: user.id,
      invitee_name: typeof name === "string" && name.trim() ? name.trim() : null,
      invitee_email: email.trim(),
    })
    .select("code, invitee_name, invitee_email")
    .single();

  if (error || !invite) {
    return NextResponse.json(
      { error: error?.message ?? "Could not send the invitation" },
      { status: 400 }
    );
  }

  await admin
    .from("members")
    .update({ invites_remaining: member.invites_remaining - 1 })
    .eq("id", user.id);

  const link = `${new URL(request.url).origin}/join/${invite.code}`;
  const { sent } = await sendInviteEmail({
    to: invite.invitee_email,
    inviterName: member.name,
    inviteeName: invite.invitee_name,
    link,
  });

  return NextResponse.json({ ok: true, code: invite.code, link, emailed: sent });
}
