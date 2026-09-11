import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL ?? "The Layover <onboarding@resend.dev>";

export async function sendInviteEmail({
  to,
  inviterName,
  inviteeName,
  link,
}: {
  to: string;
  inviterName: string;
  inviteeName: string | null;
  link: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY not set — skipping invite email, link-only fallback in use");
    return { sent: false as const };
  }

  const resend = new Resend(apiKey);
  const greeting = inviteeName ? inviteeName.split(" ")[0] : "there";

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `${inviterName} has vouched for you — The Layover`,
    html: `
      <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#FAF0EE;color:#1A1114;">
        <p style="letter-spacing:.2em;text-transform:uppercase;font-size:12px;color:#B23A5E;margin:0 0 24px;">The Layover</p>
        <h1 style="font-size:26px;font-style:italic;font-weight:500;margin:0 0 16px;">You have been vouched for.</h1>
        <p style="font-size:15px;line-height:1.6;color:#4A3038;">Hi ${greeting},</p>
        <p style="font-size:15px;line-height:1.6;color:#4A3038;">
          ${inviterName} has proposed you for membership in The Layover — a private
          address book of the world. Everyone here is a friend, or a friend of one.
        </p>
        <p style="margin:28px 0;">
          <a href="${link}" style="display:inline-block;background:#C9A24B;color:#1A1114;
             text-decoration:none;font-weight:600;letter-spacing:.1em;text-transform:uppercase;
             font-size:13px;padding:14px 22px;">Accept membership</a>
        </p>
        <p style="font-size:12px;color:#9A7F82;">If the button doesn't work, copy this link: ${link}</p>
      </div>
    `,
  });

  if (error) {
    console.error("Failed to send invite email:", error);
    return { sent: false as const };
  }

  return { sent: true as const };
}
