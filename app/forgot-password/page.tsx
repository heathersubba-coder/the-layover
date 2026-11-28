import { requestPasswordReset } from "@/app/actions/auth";
import Wordmark from "@/components/Wordmark";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;

  return (
    <div className="quilt gate-page">
      <header className="masthead">
        <Wordmark />
        <div className="tag">A private address book of the world</div>
      </header>
      <div className="gate-band wrap">
        <div className="member-card">
          <div className="card-inner">
            <div className="card-brand">The Layover</div>
            <div className="card-kicker">Reset your password</div>
            <div className="card-line" aria-hidden="true" />
            {sent ? (
              <>
                <div className="card-title">Check your email.</div>
                <p className="card-sub">
                  If that address belongs to a member, we&rsquo;ve sent a link
                  to reset the password.
                </p>
              </>
            ) : (
              <>
                <p className="card-sub">
                  Enter the email on your account and we&rsquo;ll send you a
                  link to choose a new password.
                </p>
                <form className="card-form" action={requestPasswordReset}>
                  <input
                    className="fld"
                    type="email"
                    name="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    inputMode="email"
                    placeholder="Your email"
                    aria-label="Your email"
                    required
                  />
                  {error ? <p className="form-error">{error}</p> : null}
                  <button className="btn" type="submit">
                    Send reset link
                  </button>
                </form>
              </>
            )}
            <p className="card-fine">
              <a href="/login" style={{ color: "inherit" }}>
                Back to sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
