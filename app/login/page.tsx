import { login } from "@/app/actions/auth";
import Wordmark from "@/components/Wordmark";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="quilt" style={{ minHeight: "100vh", paddingBottom: 40 }}>
      <header className="masthead">
        <Wordmark />
        <div className="tag">A private address book of the world</div>
      </header>
      <div className="gate-band wrap">
        <div className="member-card">
          <div className="card-inner">
            <div className="card-brand">The Layover</div>
            <div className="card-kicker">Members only</div>
            <div className="card-line" aria-hidden="true" />
            <div className="card-title">Welcome back.</div>
            <p className="card-sub">Sign in to open your book.</p>
            <form className="card-form" action={login}>
              <input
                className="fld"
                type="email"
                name="email"
                placeholder="Your email"
                aria-label="Your email"
                required
              />
              <input
                className="fld"
                type="password"
                name="password"
                placeholder="Password"
                aria-label="Password"
                required
              />
              {error ? <p className="form-error">{error}</p> : null}
              <button className="btn" type="submit">
                Sign in
              </button>
            </form>
            <p className="card-fine">
              <a href="/forgot-password" style={{ color: "inherit" }}>
                Forgot your password?
              </a>
            </p>
            <p className="card-fine">Invite-only · no strangers, ever</p>
          </div>
        </div>
      </div>
    </div>
  );
}
