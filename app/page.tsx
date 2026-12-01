import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WaitlistForm from "@/components/WaitlistForm";
import PassHead from "@/components/PassHead";
import type { Category, Verdict } from "@/lib/types";
import Wordmark from "@/components/Wordmark";

const EXAMPLES = [
  {
    city: "Lisbon",
    category: "Eating" as Category,
    verdict: "cantmiss" as Verdict,
    name: "A tiny place with no sign",
    note: "Ask for the back table, order whatever the owner suggests, and don't make plans afterwards.",
    from: "A friend who knows",
  },
  {
    city: "Paris",
    category: "Shopping" as Category,
    verdict: "skip" as Verdict,
    name: "The famous shop everyone queues for",
    note: "Gorgeous window, ordinary everything else. Walk past and spend it on lunch.",
    from: "A friend who has been",
  },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/book");

  return (
    <div className="landing">
      <section className="quilt landing-hero">
        <div className="wrap">
          <Wordmark />
          <div className="landing-tag">Invitation only</div>
          <h1 className="landing-title">
            A private address book
            <br />
            of the world.
          </h1>
          <p className="landing-lede">
            The restaurants, shops and hidden corners your friends would text
            you about &mdash; collected in one place, and shared only with
            people they vouch for.
          </p>
          <div className="landing-cta">
            <a className="btn" href="#request">
              Request an invitation
            </a>
            <a className="btn ghost light" href="/login">
              Member sign in
            </a>
          </div>
        </div>
      </section>

      <section className="landing-section wrap">
        <span className="eyebrow">How it works</span>
        <h2 className="display">Recommendations with a name on them</h2>
        <div className="value-grid">
          <div className="value">
            <div className="value-n">i.</div>
            <h3>Vouched in</h3>
            <p>
              Nobody joins on their own. Every member was invited by someone
              already inside, so every pick traces back to a friend.
            </p>
          </div>
          <div className="value">
            <div className="value-n">ii.</div>
            <h3>Honest verdicts</h3>
            <p>
              From &ldquo;can&rsquo;t miss&rdquo; to &ldquo;skip it.&rdquo;
              Strangers won&rsquo;t warn you off a tourist trap. Friends will.
            </p>
          </div>
          <div className="value">
            <div className="value-n">iii.</div>
            <h3>Earn your way in</h3>
            <p>
              Share your own finds and you earn invitations to pass on. The book
              grows only as fast as the people in it.
            </p>
          </div>
        </div>
      </section>

      <section className="landing-section wrap">
        <span className="eyebrow">A glimpse inside</span>
        <h2 className="display">What an entry looks like</h2>
        <p className="landing-note">
          Illustrative examples &mdash; the real book is for members only.
        </p>
        <div className="entries">
          {EXAMPLES.map((e) => (
            <article className="entry pass" key={e.name}>
              <PassHead
                city={e.city}
                category={e.category}
                verdict={e.verdict}
              />
              <div className="entry-inner">
                <h3>{e.name}</h3>
                <p className="note">{e.note}</p>
                <p className="from">
                  <span>
                    &mdash; <b>{e.from}</b>
                  </span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="request" className="landing-section wrap">
        <div className="member-card">
          <div className="card-inner">
            <div className="card-brand">The Layover</div>
            <div className="card-kicker">Request an invitation</div>
            <div className="card-line" aria-hidden="true" />
            <p className="card-sub">
              Tell us who you are. When a member vouches for you, your
              invitation arrives by email.
            </p>
            <WaitlistForm />
            <p className="card-fine">
              Already a member? <a href="/login">Sign in</a>
            </p>
          </div>
        </div>
      </section>

      <footer className="landing-foot">
        The Layover &middot; Invite-only &middot; No strangers, ever
      </footer>
    </div>
  );
}
