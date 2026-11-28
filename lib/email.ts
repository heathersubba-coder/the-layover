import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL ?? "The Layover <onboarding@resend.dev>";

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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
      <div style="background:#1a1114;padding:32px 16px;font-family:Georgia,'Times New Roman',serif;">
        <div style="max-width:520px;margin:0 auto;">
          <p style="margin:0 0 22px;text-align:center;color:#faf0ee;letter-spacing:.3em;text-transform:uppercase;font-size:20px;">The Layover</p>
          <div style="background:#faf0ee;padding:10px;">
            <div style="border:2px dashed #b23a5e;padding:34px 26px;text-align:center;">
              <p style="margin:0;letter-spacing:.28em;text-transform:uppercase;font-size:11px;color:#9a7f82;">Certificate of membership</p>
              <div style="width:50px;height:2px;background:#c9a24b;margin:18px auto;"></div>
              <h1 style="margin:0 0 18px;font-size:30px;line-height:1.15;font-style:italic;font-weight:500;color:#1a1114;">You have been vouched for.</h1>
              <p style="margin:0 0 6px;font-size:16px;line-height:1.6;color:#4a3038;">Hi ${esc(greeting)},</p>
              <p style="margin:0;font-size:16px;line-height:1.6;color:#4a3038;">
                ${esc(inviterName)} has proposed you for membership in The Layover &mdash; a private
                address book of the world. Everyone here is a friend, or a friend of one.
              </p>
              <p style="margin:30px 0;">
                <a href="${link}" style="display:inline-block;background:#c9a24b;color:#1a1114;border:1px solid #a8823a;
                   text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:.18em;
                   text-transform:uppercase;font-size:13px;padding:16px 28px;">Accept membership</a>
              </p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#9a7f82;">
                If the button doesn&rsquo;t work, copy this link:<br>${link}
              </p>
            </div>
          </div>
          <p style="margin:18px 0 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#9a7f82;">Invite-only &middot; No strangers, ever</p>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error("Failed to send invite email:", error);
    return { sent: false as const };
  }

  return { sent: true as const };
}
