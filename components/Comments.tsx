"use client";

import { useState, useTransition } from "react";
import { addComment, deleteComment } from "@/app/actions/comments";
import type { Comment } from "@/lib/types";

function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 86400 * 7) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function Comments({
  recommendationId,
  comments,
  currentUserId,
}: {
  recommendationId: string;
  comments: Comment[];
  currentUserId: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function post() {
    if (!draft.trim()) {
      setError("Write something first");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await addComment(recommendationId, draft);
      if (result.ok) setDraft("");
      else setError(result.error);
    });
  }

  function remove(id: string) {
    setError(null);
    startTransition(async () => {
      const result = await deleteComment(id);
      setConfirmingId(null);
      if (!result.ok) setError(result.error);
    });
  }

  const label =
    comments.length === 0
      ? "Add a comment"
      : `${comments.length} ${comments.length === 1 ? "comment" : "comments"}`;

  return (
    <div className="comments">
      <button
        type="button"
        className="comments-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">💬</span> {label}
        <span className="comments-caret" aria-hidden="true">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div className="comments-panel">
          {comments.map((c) => (
            <div className="comment" key={c.id}>
              <div className="comment-head">
                <span className="comment-name">
                  {c.author?.name ?? "A member"}
                </span>
                <span className="comment-time" suppressHydrationWarning>
                  {timeAgo(c.created_at)}
                </span>
                {c.author_id === currentUserId ? (
                  confirmingId === c.id ? (
                    <span className="comment-confirm">
                      <button
                        type="button"
                        className="comment-action danger"
                        disabled={pending}
                        onClick={() => remove(c.id)}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="comment-action"
                        onClick={() => setConfirmingId(null)}
                      >
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="comment-action"
                      onClick={() => setConfirmingId(c.id)}
                    >
                      Delete
                    </button>
                  )
                ) : null}
              </div>
              <p className="comment-body">{c.body}</p>
            </div>
          ))}

          <label className="sr-only" htmlFor={`comment-${recommendationId}`}>
            Your comment
          </label>
          <textarea
            id={`comment-${recommendationId}`}
            className="fld comment-input"
            value={draft}
            maxLength={1000}
            placeholder={
              comments.length === 0
                ? "Been there? Add your take."
                : "Add to the conversation…"
            }
            onChange={(e) => setDraft(e.target.value)}
          />
          {error ? <p className="form-error">{error}</p> : null}
          <button
            type="button"
            className="btn small comment-post"
            disabled={pending || !draft.trim()}
            onClick={post}
          >
            {pending ? "Posting…" : "Post comment"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
