"use client";

import { useEffect, useState } from "react";
import type { Photo } from "@/lib/content";

export default function FuturePhotoPairs({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  const photo = active === null ? null : photos[active];

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((value) => value === null ? null : (value + 1) % photos.length);
      if (event.key === "ArrowLeft") setActive((value) => value === null ? null : (value - 1 + photos.length) % photos.length);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [active, photos.length]);

  return (
    <>
      <div className="future-photo-pairs">
        {photos.map((item, index) => (
          <article className="future-photo-pair" key={item.src}>
            <div className="future-photo-pair-images">
              <button type="button" onClick={() => setActive(index)} aria-label={`Open paired view ${index + 1}, current photo`}>
                <span>Current photo</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt={item.caption ?? `Current photo ${index + 1}`} loading="lazy" />
              </button>
              <button type="button" onClick={() => setActive(index)} aria-label={`Open paired view ${index + 1}, future design`}>
                <span>Future design</span>
                {item.futureSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={item.futureSrc} alt={`Redesigned future view: ${item.caption ?? `photo ${index + 1}`}`} loading="lazy" />
                ) : <span className="future-pair-missing">Future design not added yet</span>}
              </button>
            </div>
            <div className="future-photo-pair-caption"><span>{index + 1} / {photos.length}</span>{item.caption}</div>
          </article>
        ))}
      </div>

      {photo && (
        <div className="future-pair-lightbox" role="dialog" aria-modal="true" aria-label="Current photo and future design" onClick={() => setActive(null)}>
          <div className="future-pair-lightbox-content" onClick={(event) => event.stopPropagation()}>
            <figure>
              <div>Current photo</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.caption ?? "Current room view"} />
            </figure>
            <figure>
              <div>Future design</div>
              {photo.futureSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={photo.futureSrc} alt={`Future design: ${photo.caption ?? "room view"}`} />
              ) : <p className="future-pair-missing">Future design not added yet</p>}
            </figure>
          </div>
          {photos.length > 1 && (
            <>
              <button className="lb-nav lb-prev" aria-label="Previous paired view" onClick={(event) => { event.stopPropagation(); setActive((active! - 1 + photos.length) % photos.length); }}>‹</button>
              <button className="lb-nav lb-next" aria-label="Next paired view" onClick={(event) => { event.stopPropagation(); setActive((active! + 1) % photos.length); }}>›</button>
            </>
          )}
          <button className="lb-close" aria-label="Close paired view" onClick={(event) => { event.stopPropagation(); setActive(null); }}>×</button>
          {photo.caption && <div className="future-pair-lightbox-caption">{photo.caption}</div>}
        </div>
      )}
    </>
  );
}
