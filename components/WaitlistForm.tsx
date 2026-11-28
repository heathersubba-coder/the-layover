"use client";

import { useState } from "react";

export default function WaitlistForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          referredBy: form.get("referredBy"),
          company: form.get("company"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — try again");
        setStatus("idle");
        return;
      }
      setStatus("done");
    } catch {
      setError("Something went wrong — try again");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="waitlist-done" role="status">
        <div className="card-title">Thank you.</div>
        <p className="card-sub">
          You&rsquo;re on the list. When a member vouches for you, your invitation
          will arrive by email.
        </p>
      </div>
    );
  }

  return (
    <form className="card-form" onSubmit={onSubmit}>
      <input className="fld" name="name" placeholder="Your name" aria-label="Your name" required />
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
        name="referredBy"
        placeholder="Who told you about us? (optional)"
        aria-label="Who told you about us? (optional)"
      />
      {/* honeypot: real people never see or fill this */}
      <input
        className="hp"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Request an invitation"}
      </button>
    </form>
  );
}
