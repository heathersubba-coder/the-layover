"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { CATEGORIES, CATEGORY_ICONS, VERDICTS, type Category, type Verdict } from "@/lib/types";
import { addRecommendation } from "@/app/actions/recommendations";
import { normalizeUrl } from "@/lib/entry-fields";
import { useToast } from "./ToastProvider";
import PhotoField from "./PhotoField";

const CityMap = dynamic(() => import("./CityMap"), { ssr: false });

type Picked = { name: string; lat: number; lng: number };

export default function AddFlow() {
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [link, setLink] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function reset() {
    setStep(1);
    setPicked(null);
    setCategory(null);
    setName("");
    setNote("");
    setVerdict(null);
    setLink("");
    setPhoto(null);
    setError(null);
  }

  function submit() {
    if (!picked || !category) return;
    if (!name.trim()) {
      setError("Name the spot first");
      return;
    }
    if (!verdict) {
      setError("Give it a verdict");
      return;
    }
    let url: string | null;
    try {
      url = normalizeUrl(link);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That website link doesn't look right");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await addRecommendation({
          city: picked.name,
          lat: picked.lat,
          lng: picked.lng,
          category,
          name: name.trim(),
          note: note.trim(),
          verdict,
          url,
          photoPath: photo,
        });
        reset();
        toast("Added — your friends will thank you");
        router.push("/book");
      } catch {
        setError("Something went wrong — try again");
      }
    });
  }

  return (
    <>
      <div className="stepper">
        <span className={step >= 1 ? "on" : ""}>i. Where</span>
        <span className={step >= 2 ? "on" : ""}>ii. What</span>
        <span className={step >= 3 ? "on" : ""}>iii. Why</span>
      </div>

      {step === 1 && (
        <div className="step-panel">
          <CityMap picked={picked} onPick={setPicked} />
          <p className="map-hint">Tap a gold pin — or press anywhere to drop your own.</p>
          <div className="picked">{picked ? `✈ ${picked.name}` : ""}</div>
          <div className="flow-btns">
            <button className="btn" disabled={!picked} onClick={() => setStep(2)}>
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="step-panel">
          <div className="cats">
            {CATEGORIES.map((c) => (
              <div
                key={c}
                className={`cat ${c === "Off the Beaten Path" ? "wide" : ""} ${
                  category === c ? "active" : ""
                }`}
                onClick={() => setCategory(c)}
              >
                <span className="ci">{CATEGORY_ICONS[c]}</span>
                <span className="cl">{c}</span>
              </div>
            ))}
          </div>
          <div className="flow-btns">
            <button className="btn ghost" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn" disabled={!category} onClick={() => setStep(3)}>
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="step-panel">
          <label className="lbl" htmlFor="rec-name">
            The place
          </label>
          <input
            id="rec-name"
            className="fld left"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name of the spot"
          />
          <label className="lbl" htmlFor="rec-note">
            Your note
          </label>
          <textarea
            id="rec-note"
            className="fld"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What you'd tell a friend over a glass of wine — what to order, when to go, what to skip."
          />
          <label className="lbl" htmlFor="rec-link">
            Website <span className="opt">(optional)</span>
          </label>
          <input
            id="rec-link"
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
          <PhotoField path={photo} onChange={setPhoto} onBusyChange={setUploading} />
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
                <span className="rs" aria-hidden="true" style={{ color: VERDICTS[v].color }}>
                  {VERDICTS[v].symbol}
                </span>
                <span>
                  <span className="rt">{VERDICTS[v].title}</span>
                  <span className="rd">{VERDICTS[v].desc}</span>
                </span>
              </button>
            ))}
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <div className="flow-btns">
            <button className="btn ghost" onClick={() => setStep(2)}>
              Back
            </button>
            <button className="btn rose" onClick={submit} disabled={pending || uploading}>
              {pending ? "Adding…" : "Add to the book"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
