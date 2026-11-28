"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Wordmark from "@/components/Wordmark";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true);
      } else {
        setError("This reset link is invalid or has expired.");
      }
    });
  }, []);

  async function submit() {
    if (password.length < 8) {
      setError("Choose a password with at least 8 characters");
      return;
    }
    setSubmitting(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
      setSubmitting(false);
      return;
    }
    router.push("/book");
    router.refresh();
  }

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
            <div className="card-kicker">Choose a new password</div>
            <div className="card-line" aria-hidden="true" />
            {ready ? (
              <div className="card-form">
                <input
                  className="fld"
                  type="password"
                  autoComplete="new-password"
                  placeholder="New password"
                  aria-label="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {error ? <p className="form-error">{error}</p> : null}
                <button className="btn" onClick={submit} disabled={submitting}>
                  {submitting ? "Saving…" : "Save new password"}
                </button>
              </div>
            ) : (
              <p className="card-sub">{error ?? "Checking your link…"}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
