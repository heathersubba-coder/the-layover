"use client";

import { useState, useTransition } from "react";
import {
  CATEGORIES,
  VERDICTS,
  verdictText,
  type Category,
  type Recommendation,
  type Verdict,
} from "@/lib/types";
import { updateRecommendation } from "@/app/actions/recommendations";
import { normalizeUrl } from "@/lib/entry-fields";
import { deletePhoto } from "@/lib/photos";
import { useToast } from "./ToastProvider";
import PhotoField from "./PhotoField";

export default function EditEntryForm({
  entry,
  onDone,
}: {
  entry: Recommendation;
  onDone: () => void;
}) {
  const [name, setName] = useState(entry.name);
  const [note, setNote] = useState(entry.note === "…" ? "" : entry.note);
  const [category, setCategory] = useState<Category>(entry.category);
  const [verdict, setVerdict] = useState<Verdict>(entry.verdict);
  const [link, setLink] = useState(entry.url ?? "");
  const [photo, setPhoto] = useState<string | null>(entry.photo_path);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  function save() {
    if (!name.trim()) {
      setError("Name the spot first");
      return;
    }
    let url: string | null;
    try {
      url = normalizeUrl(link);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "That website link doesn't look right",
      );
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await updateRecommendation(entry.id, {
          category,
          name: name.trim(),
          note: note.trim(),
          verdict,
          url,
          photoPath: photo,
        });
        if (entry.photo_path && entry.photo_path !== photo) {
          void deletePhoto(entry.photo_path);
        }
        toast("Saved");
        onDone();
      } catch {
        setError("Something went wrong — try again");
      }
    });
  }

  return (
    <div className="edit-form">
      <div className="entry-tags">
        <span className="tag-city">{entry.city}</span>
      </div>
      <label className="lbl" htmlFor={`edit-name-${entry.id}`}>
        The place
      </label>
      <input
        id={`edit-name-${entry.id}`}
        className="fld left"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="lbl" htmlFor={`edit-cat-${entry.id}`}>
        Category
      </label>
      <select
        id={`edit-cat-${entry.id}`}
        className="fld"
        value={category}
        onChange={(e) => setCategory(e.target.value as Category)}
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <label className="lbl" htmlFor={`edit-note-${entry.id}`}>
        Your note
      </label>
      <textarea
        id={`edit-note-${entry.id}`}
        className="fld"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <label className="lbl" htmlFor={`edit-link-${entry.id}`}>
        Website <span className="opt">(optional)</span>
      </label>
      <input
        id={`edit-link-${entry.id}`}
        className="fld left"
        type="text"
        inputMode="url"
        autoCapitalize="none"
        autoCorrect="off"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="restaurant-website.com"
      />
      <label className="lbl">
        Photo <span className="opt">(optional)</span>
      </label>
      <PhotoField
        path={photo}
        onChange={setPhoto}
        onBusyChange={setUploading}
      />
      <label className="lbl">Your verdict</label>
      <div className="rates" role="radiogroup" aria-label="Your verdict">
        {(Object.keys(VERDICTS) as Verdict[]).map((v) => (
          <button
            type="button"
            key={v}
            role="radio"
            aria-checked={verdict === v}
            className={`rate ${verdict === v ? "active" : ""}`}
            onClick={() => setVerdict(v)}
          >
            <span
              className="rs"
              aria-hidden="true"
              style={{ color: VERDICTS[v].color }}
            >
              {VERDICTS[v].symbol}
            </span>
            <span>
              <span className="rt">{verdictText(v, category).title}</span>
              <span className="rd">{verdictText(v, category).desc}</span>
            </span>
          </button>
        ))}
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="flow-btns">
        <button className="btn ghost" onClick={onDone} disabled={pending}>
          Cancel
        </button>
        <button
          className="btn rose"
          onClick={save}
          disabled={pending || uploading}
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
