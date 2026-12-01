import Wordmark from "@/components/Wordmark";
import { unsubscribeFromNewPosts } from "@/app/actions/preferences";
import { readUnsubscribeToken } from "@/lib/unsubscribe";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; done?: string; error?: string }>;
}) {
  const { token, done, error } = await searchParams;
  const valid = readUnsubscribeToken(token) !== null;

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
            <div className="card-kicker">Email preferences</div>
            <div className="card-line" aria-hidden="true" />
            {done ? (
              <>
                <div className="card-title">You&rsquo;re all set.</div>
                <p className="card-sub">
                  We won&rsquo;t email you about new finds anymore. You can turn
                  them back on any time from the menu in the app.
                </p>
                <div className="card-form">
                  <a className="btn" href="/book">
                    Open the Book
                  </a>
                </div>
              </>
            ) : valid ? (
              <>
                <div className="card-title">Stop new-find emails?</div>
                <p className="card-sub">
                  You&rsquo;ll still get emails about comments in conversations
                  you&rsquo;re part of.
                </p>
                <form className="card-form" action={unsubscribeFromNewPosts}>
                  <input type="hidden" name="token" value={token} />
                  {error ? (
                    <p className="form-error">
                      Something went wrong — please try again.
                    </p>
                  ) : null}
                  <button className="btn" type="submit">
                    Stop emailing me
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="card-title">This link isn&rsquo;t valid.</div>
                <p className="card-sub">
                  Open the menu in the app and switch off &ldquo;New-find
                  emails&rdquo; instead.
                </p>
                <div className="card-form">
                  <a className="btn" href="/login">
                    Sign in
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
