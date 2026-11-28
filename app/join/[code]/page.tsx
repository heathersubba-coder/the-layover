import { createAdminClient } from "@/lib/supabase/admin";
import AcceptForm from "./AcceptForm";
import Wordmark from "@/components/Wordmark";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const admin = createAdminClient();

  const { data: invite } = await admin
    .from("invites")
    .select(
      "invitee_name, invitee_email, status, inviter:members(name, member_number)",
    )
    .eq("code", code)
    .maybeSingle();

  const inviter = Array.isArray(invite?.inviter)
    ? invite?.inviter[0]
    : invite?.inviter;

  return (
    <div className="quilt gate-page">
      <header className="masthead">
        <Wordmark />
        <div className="tag">A private address book of the world</div>
      </header>
      <div className="gate-band wrap">
        <div className="member-card">
          <div className="card-inner">
            {!invite || !inviter ? (
              <>
                <div className="card-brand">The Layover</div>
                <div className="card-kicker">Invitation not found</div>
                <div className="card-line" aria-hidden="true" />
                <p className="card-sub">
                  This invitation link is invalid or has expired. Ask your
                  friend to send a new one.
                </p>
              </>
            ) : invite.status === "accepted" ? (
              <>
                <div className="card-brand">The Layover</div>
                <div className="card-kicker">Already claimed</div>
                <div className="card-line" aria-hidden="true" />
                <p className="card-sub">
                  This invitation has already been accepted.
                </p>
                <div className="card-form">
                  <a className="btn" href="/login">
                    Sign in
                  </a>
                </div>
              </>
            ) : (
              <>
                <div className="card-brand">The Layover</div>
                <div className="card-kicker">Certificate of membership</div>
                <div className="card-line" aria-hidden="true" />
                <div className="card-title">
                  You have been
                  <br />
                  vouched for.
                </div>
                <p className="card-sub">
                  {inviter.name} has proposed you for membership. Everyone here
                  is a friend, or a friend of one — no strangers, ever.
                </p>
                <AcceptForm
                  code={code}
                  defaultName={invite.invitee_name ?? ""}
                />
                <p className="card-fine">
                  Proposed by {inviter.name} · Member №{" "}
                  {String(inviter.member_number).padStart(4, "0")}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
