"use client";

import { useEffect, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  VERDICTS,
  verdictText,
  type Category,
  type Verdict,
} from "@/lib/types";
import { flag, type Destination } from "@/lib/destinations";
import { addRecommendation } from "@/app/actions/recommendations";
import { normalizeUrl } from "@/lib/entry-fields";
import { useToast } from "./ToastProvider";
import PhotoField from "./PhotoField";
import DestinationPicker, { type BookDestination } from "./DestinationPicker";
import { cityCode } from "./PassHead";

const MiniMap = dynamic(() => import("./MiniMap"), { ssr: false });

const CATEGORY_BLURBS: Record<Category, string> = {
  Eating: "Restaurants, cafés, bars",
  "Places to Stay": "Hotels, inns & rentals",
  Neighborhoods: "Areas worth a wander",
  Shopping: "Boutiques, markets, finds",
  Culture: "Museums, galleries, shows",
  Adventure: "Outdoors & activities",
  "Off the Beaten Path": "Hidden gems & local secrets",
};

const STOPS = ["Where", "What", "Why"];

export default function AddFlow({ inBook }: { inBook: BookDestination[] }) {
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<Destination | null>(null);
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

  // Each step starts at the top, so a long page doesn't leave you stranded mid-scroll on a phone.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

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
      setError(
        e instanceof Error ? e.message : "That website link doesn't look right",
      );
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
      <ol className="itinerary" aria-label="Progress">
        {STOPS.map((label, i) => {
          const n = i + 1;
          const state = step > n ? "done" : step === n ? "current" : "";
          return (
            <li
              key={label}
              className={state}
              aria-current={step === n ? "step" : undefined}
            >
              {step > n ? (
                <button
                  type="button"
                  className="stop"
                  onClick={() => setStep(n)}
                >
                  <span className="stop-dot">✓</span>
                  <span className="stop-label">{label}</span>
                </button>
              ) : (
                <span className="stop">
                  <span className="stop-dot">{n}</span>
                  <span className="stop-label">{label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {step > 1 && picked ? (
        <button type="button" className="trip-chip" onClick={() => setStep(1)}>
          <span aria-hidden="true">{flag(picked.cc)}</span> {picked.name}
          <span className="trip-change">Change</span>
        </button>
      ) : null}

      {step === 1 && (
        <div className="step-panel">
          <h3 className="step-title">Where did you go?</h3>
          {picked ? (
            <>
              <article className="entry pass dest-pass">
                <div className="pass-head">
                  <div className="pass-code" aria-hidden="true">
                    {cityCode(picked.name)}
                  </div>
                  <div className="pass-meta">
                    <span className="pass-city">{picked.name}</span>
                    {picked.country ? (
                      <span className="pass-cat">
                        {flag(picked.cc)} {picked.country}
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setPicked(null)}
                  >
                    Change
                  </button>
                </div>
                {picked.lat !== null && picked.lng !== null ? (
                  <>
                    <div className="pass-perf" aria-hidden="true" />
                    <MiniMap lat={picked.lat} lng={picked.lng} />
                  </>
                ) : null}
              </article>
              <div className="flow-btns">
                <button className="btn" onClick={() => setStep(2)}>
                  Continue
                </button>
              </div>
            </>
          ) : (
            <DestinationPicker inBook={inBook} onPick={setPicked} />
          )}
        </div>
      )}

      {step === 2 && (
        <div className="step-panel">
          <h3 className="step-title">What kind of find?</h3>
          <div className="cats">
            {CATEGORIES.map((c, i) => (
              <button
                type="button"
                key={c}
                className={`cat ${
                  CATEGORIES.length % 2 === 1 && i === CATEGORIES.length - 1
                    ? "wide"
                    : ""
                } ${category === c ? "active" : ""}`}
                onClick={() => {
                  setCategory(c);
                  setTimeout(() => setStep(3), 180);
                }}
              >
                <span className="ci">{CATEGORY_ICONS[c]}</span>
                <span className="cl">{c}</span>
                <span className="cb">{CATEGORY_BLURBS[c]}</span>
              </button>
            ))}
          </div>
          <div className="flow-btns">
            <button className="btn ghost" onClick={() => setStep(1)}>
              Back
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="step-panel">
          <h3 className="step-title">Tell us why</h3>
          <label className="lbl" htmlFor="rec-name">
            The place
          </label>
          <input
            id="rec-name"
            className="fld left"
            autoComplete="off"
            autoCapitalize="words"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name of the spot"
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
          <PhotoField
            path={photo}
            onChange={setPhoto}
            onBusyChange={setUploading}
          />
          {error ? <p className="form-error">{error}</p> : null}
          <div className="flow-btns">
            <button className="btn ghost" onClick={() => setStep(2)}>
              Back
            </button>
            <button
              className="btn rose"
              onClick={submit}
              disabled={pending || uploading}
            >
              {pending ? "Adding…" : "Add to the book"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
