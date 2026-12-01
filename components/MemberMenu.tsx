"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { logout } from "@/app/actions/auth";
import { setNewPostEmails } from "@/app/actions/preferences";

export default function MemberMenu({
  name,
  memberNumber,
  invitesRemaining,
  notifyNewPosts,
}: {
  name: string;
  memberNumber: number;
  invitesRemaining: number;
  notifyNewPosts: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [emailsOn, setEmailsOn] = useState(notifyNewPosts);
  const [saving, startSaving] = useTransition();
  const [saveFailed, setSaveFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const number = String(memberNumber).padStart(4, "0");
  const close = () => setOpen(false);

  function toggleEmails() {
    const next = !emailsOn;
    setEmailsOn(next);
    setSaveFailed(false);
    startSaving(async () => {
      const result = await setNewPostEmails(next);
      if (!result.ok) {
        setEmailsOn(!next);
        setSaveFailed(true);
      }
    });
  }

  return (
    <div className="member-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="me"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {name} · № {number}
        <span className="me-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <div className="menu-panel" role="menu" aria-label="Your account">
          <div className="menu-head">
            <div className="menu-name">{name}</div>
            <div className="menu-sub">Member № {number}</div>
          </div>
          <Link
            href="/book"
            role="menuitem"
            className="menu-item"
            onClick={close}
          >
            The Book
            <span className="menu-hint">Home</span>
          </Link>
          <Link
            href="/add"
            role="menuitem"
            className="menu-item"
            onClick={close}
          >
            Add a find
          </Link>
          <Link
            href="/invite"
            role="menuitem"
            className="menu-item"
            onClick={close}
          >
            Invite a friend
            <span className="menu-hint">
              {invitesRemaining} {invitesRemaining === 1 ? "invite" : "invites"}{" "}
              left
            </span>
          </Link>
          <div className="menu-sep">
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={emailsOn}
              className="menu-item"
              disabled={saving}
              onClick={toggleEmails}
            >
              New-find emails
              <span
                className={`menu-switch ${emailsOn ? "on" : ""}`}
                aria-hidden="true"
              />
            </button>
            {saveFailed ? (
              <p className="menu-note">Couldn&rsquo;t save that — try again.</p>
            ) : null}
          </div>
          <form action={logout} className="menu-sep">
            <button
              type="submit"
              role="menuitem"
              className="menu-item menu-signout"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
