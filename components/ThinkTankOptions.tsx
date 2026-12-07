"use client";

import { useEffect, useState } from "react";
import { useThinkTankFeedback } from "@/components/ThinkTankFeedback";

type PaletteColour = { name: string; hex: string };
type Option = {
  key: string;
  title: string;
  design: string;
  palette: PaletteColour[];
  agreed?: boolean;
};

export default function ThinkTankOptions({ roomName, roomSlug, options }: {
  roomName: string;
  roomSlug: string;
  options: Option[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const { responses, toggleFavorite, updateNote } = useThinkTankFeedback();
  const imageFor = (option: Option) => `/designs/think-tank/${roomSlug}/${option.key}.webp`;

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((index) => index === null ? null : (index + 1) % options.length);
      if (event.key === "ArrowLeft") setActive((index) => index === null ? null : (index + options.length - 1) % options.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, options.length]);

  useEffect(() => {
    if (active === null) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = oldOverflow; };
  }, [active]);

  return (
    <>
      <div className="think-option-grid">
        {options.map((option, index) => (
          <article className={`think-option ${responses[roomSlug]?.favorite?.key === option.key ? "is-favorite" : ""}`} key={option.key}>
            <button className="think-option-image" type="button" onClick={() => setActive(index)} aria-label={`Open ${option.title} full screen`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageFor(option)} alt={`${option.title} interior design concept for ${roomName}`} loading="lazy" />
              <span className="think-image-open">View large ↗</span>
            </button>
            <div className="think-option-copy">
              <div className="think-option-title-row">
                <h3>{option.title}</h3>
                <span className={`pill ${option.agreed ? "approved" : "designing"}`}>{option.agreed ? "Agreed reference" : "Explore"}</span>
              </div>
              <p>{option.design}</p>
              <div className="think-swatches" aria-label="Palette">
                {option.palette.map((colour) => (
                  <span className="think-swatch" key={`${option.key}-${colour.name}`} title={`${colour.name} ${colour.hex}`}>
                    <i style={{ backgroundColor: colour.hex }} />
                    <span>{colour.name}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="think-option-response">
              <button
                className={`think-option-pick ${responses[roomSlug]?.favorite?.key === option.key ? "selected" : ""}`}
                type="button"
                aria-pressed={responses[roomSlug]?.favorite?.key === option.key}
                onClick={() => toggleFavorite(roomSlug, roomName, option.key, option.title)}
              >
                <span aria-hidden="true">{responses[roomSlug]?.favorite?.key === option.key ? "✓" : "♡"}</span>
                {responses[roomSlug]?.favorite?.key === option.key ? "Your favourite" : "Choose as favourite"}
              </button>
              <details className="think-option-note" open={Boolean(responses[roomSlug]?.notes[option.key]?.text.trim())}>
                <summary>{responses[roomSlug]?.notes[option.key]?.text.trim() ? "Edit your note" : "Add a note"}</summary>
                <label className="sr-only" htmlFor={`note-${roomSlug}-${option.key}`}>What do you like or want changed in {option.title}?</label>
                <textarea
                  id={`note-${roomSlug}-${option.key}`}
                  rows={3}
                  placeholder="What works for you? What would you change?"
                  value={responses[roomSlug]?.notes[option.key]?.text ?? ""}
                  onChange={(event) => updateNote(roomSlug, roomName, option.key, option.title, event.target.value)}
                />
              </details>
            </div>
          </article>
        ))}
      </div>

      {active !== null && (
        <div className="think-lightbox" role="dialog" aria-modal="true" aria-label={`${roomName} design option`} onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
          <button className="think-lightbox-close" type="button" onClick={() => setActive(null)} aria-label="Close full-screen image">×</button>
          <button className="think-lightbox-arrow think-lightbox-prev" type="button" onClick={() => setActive((active + options.length - 1) % options.length)} aria-label="Previous option">‹</button>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageFor(options[active])} alt={`${options[active].title} for ${roomName}`} />
            <figcaption><strong>{options[active].title}</strong><span>{roomName} · {active + 1} of {options.length}</span></figcaption>
          </figure>
          <button className="think-lightbox-arrow think-lightbox-next" type="button" onClick={() => setActive((active + 1) % options.length)} aria-label="Next option">›</button>
        </div>
      )}
    </>
  );
}
