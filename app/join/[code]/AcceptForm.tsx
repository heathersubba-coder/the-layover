"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AcceptForm({
  code,
  defaultName,
}: {
  code: string;
  defaultName: string;
}) {
  const [name, setName] = useState(defaultName);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function acceptInvite() {
    if (!name.trim()) {
      setError("Tell us your name");
      return;
    }
    if (password.length < 8) {
      setError("Choose a password with at least 8 characters");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/invites/${code}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Something went wrong");
        setSubmitting(false);
        return;
      }
      router.push("/book");
      router.refresh();
    } catch {
      setError("Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="card-form">
      <input
        className="fld"
        type="text"
        autoComplete="name"
        autoCapitalize="words"
        placeholder="Your name"
        aria-label="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="fld"
        type="password"
        autoComplete="new-password"
        placeholder="Choose a password"
        aria-label="Choose a password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn" onClick={acceptInvite} disabled={submitting}>
        {submitting ? "Joining…" : "Accept membership"}
      </button>
    </div>
  );
}
