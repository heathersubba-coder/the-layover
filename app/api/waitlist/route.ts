import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 400 });
  }

  // Hidden field only bots fill in — pretend it worked.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const referredBy =
    typeof body.referredBy === "string" && body.referredBy.trim() !== ""
      ? body.referredBy.trim().slice(0, 200)
      : null;

  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Tell us your name" }, { status: 400 });
  }
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: "That email doesn't look right" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("waitlist").insert({ name, email, referred_by: referredBy });

  // 23505 = already on the list; treat as success so we don't reveal who's signed up.
  if (error && error.code !== "23505") {
    console.error("Waitlist insert failed:", error);
    return NextResponse.json({ error: "Something went wrong — try again" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
