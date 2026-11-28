"use client";

import { useRef, useState } from "react";
import { photoUrl, uploadPhoto } from "@/lib/photos";

export default function PhotoField({
  path,
  onChange,
  onBusyChange,
}: {
  path: string | null;
  onChange: (path: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    onBusyChange?.(true);
    try {
      onChange(await uploadPhoto(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The photo didn't upload — try again.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="photo-field">
      {path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="photo-preview" src={photoUrl(path)} alt="Your photo" />
      ) : null}
      <div className="photo-actions">
        <button
          type="button"
          className="btn ghost small"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? "Uploading…" : path ? "Change photo" : "Add a photo"}
        </button>
        {path && !busy ? (
          <button type="button" className="link-btn" onClick={() => onChange(null)}>
            Remove
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
