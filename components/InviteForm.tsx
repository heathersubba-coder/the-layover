"use client";

import { useState } from "react";
import { useToast } from "./ToastProvider";

export default function InviteForm({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [emailed, setEmailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  async function sendInvite() {
    if (!email.trim()) {
      toast("Enter an email");
      return;
    }
    if (count < 1) {
      toast("No invitations left — add to the book to earn more");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const body = await res.json();
      if (!res.ok) {
        toast(body.error ?? "Something went wrong");
        return;
      }
      setCount((c) => c - 1);
      setName("");
      setEmail("");
      setCopied(false);
      setLink(body.link);
      setEmailed(Boolean(body.emailed));
      toast(
        body.emailed
          ? "Invitation emailed · Choose wisely"
          : "Invitation created — copy the link below",
      );
    } finally {
      setSending(false);
    }
  }

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      toast("Couldn't copy — select and copy manually");
    }
  }

  return (
    <>
      <div className="inv-count">{count}</div>
      <p className="inv-sub">
        Membership is never for sale — it is only given. Choose someone whose
        taste you&rsquo;d stake your name on.
      </p>
      <div className="card-form" style={{ marginTop: 22 }}>
        <input
          className="fld"
          autoComplete="off"
          autoCapitalize="words"
          placeholder="Her name (or his)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="fld"
          type="email"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="Her email (or his)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn" onClick={sendInvite} disabled={sending}>
          {sending ? "Sending…" : "Send an invitation"}
        </button>
      </div>
      {link ? (
        <div className="card-form" style={{ marginTop: 14 }}>
          <p className="card-fine" style={{ textAlign: "center" }}>
            {emailed
              ? "Emailed — or share the link yourself:"
              : "Couldn't email it — share this link yourself:"}
          </p>
          <input
            className="fld left"
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button className="btn ghost" onClick={copyLink}>
            {copied ? "Copied" : "Copy invite link"}
          </button>
        </div>
      ) : null}
      <p className="card-fine" style={{ textAlign: "center" }}>
        Earn more invitations by adding to the book
      </p>
    </>
  );
}
