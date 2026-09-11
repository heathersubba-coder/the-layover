import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const { name, password } = await request.json();

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Tell us your name" }, { status: 400 });
  }
  if (!password || typeof password !== "string" || password.length < 8) {
    return NextResponse.json(
      { error: "Choose a password with at least 8 characters" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: invite, error: inviteError } = await admin
    .from("invites")
    .select("id, inviter_id, invitee_email, status")
    .eq("code", code)
    .maybeSingle();

  if (inviteError || !invite) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }
  if (invite.status === "accepted") {
    return NextResponse.json(
      { error: "This invitation has already been accepted" },
      { status: 409 }
    );
  }

  const { data: created, error: createUserError } =
    await admin.auth.admin.createUser({
      email: invite.invitee_email,
      password,
      email_confirm: true,
    });

  if (createUserError || !created.user) {
    return NextResponse.json(
      { error: createUserError?.message ?? "Could not create your account" },
      { status: 400 }
    );
  }

  const { error: memberError } = await admin.from("members").insert({
    id: created.user.id,
    name: name.trim(),
    email: invite.invitee_email,
    invited_by: invite.inviter_id,
    invites_remaining: 2,
  });

  if (memberError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: memberError.message }, { status: 400 });
  }

  await admin
    .from("invites")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: invite.invitee_email,
    password,
  });

  if (signInError) {
    return NextResponse.json(
      { error: "Account created — please sign in." },
      { status: 200 }
    );
  }

  return NextResponse.json({ ok: true });
}
