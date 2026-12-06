"use client";

import { useState } from "react";
import Link from "next/link";
import FuturePhotoPairs from "@/components/FuturePhotoPairs";
import type { Floor, Photo, RoomStatus } from "@/lib/content";

type Stop = {
  slug: string;
  name: string;
  status: RoomStatus;
  statusLabel: string;
  summary?: string;
  currentPhotos: Photo[];
  before?: Photo;
  after?: Photo;
  photoCount: number;
};

type TourFloor = Floor & { stops: Stop[] };
type ViewMode = "compare" | "today" | "future";

export default function FutureWalkthrough({ floors }: { floors: TourFloor[] }) {
  const [mode, setMode] = useState<ViewMode>("compare");
  const allStops = floors.flatMap((floor) => floor.stops);
  const modeLabels: { id: ViewMode; label: string }[] = [
    { id: "compare", label: "Compare" },
    { id: "today", label: "Today" },
    { id: "future", label: "Future" },
  ];
  let step = 0;

  return (
    <>
      <div className="future-controls no-print">
        <div>
          <div className="st-label">Choose your view</div>
          <div className="filters" role="group" aria-label="Walkthrough image view">
            {modeLabels.map((item) => (
              <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <nav className="future-floor-nav" aria-label="Jump to a floor">
          {floors.map((floor) => <a key={floor.id} href={`#${floor.id}`}>{floor.name}</a>)}
        </nav>
      </div>

      {floors.map((floor, floorIndex) => (
        <section className="future-floor" id={floor.id} key={floor.id}>
          <header className="future-floor-heading">
            <div className="future-floor-number">{String(floorIndex + 1).padStart(2, "0")}</div>
            <div>
              <div className="eyebrow">{floor.nameIt ?? "The house"}</div>
              <h2>{floor.name}</h2>
              {floor.notes && <p className="muted small">{floor.notes}</p>}
            </div>
            {floor.plan && <a className="btn ghost future-plan-link" href={floor.plan} target="_blank" rel="noreferrer">Open plan ↗</a>}
          </header>

          {floor.stops.map((stop) => {
            step++;
            const index = step - 1;
            const beforeLabel = stop.before?.kind === "plan" ? "Drawing reference" : "Today";
            const afterLabel = stop.after?.kind === "inspiration" ? "Concept study" : "Future design";
            const previous = allStops[index - 1];
            const next = allStops[index + 1];

            return (
              <article className="future-stop" id={stop.slug} key={stop.slug}>
                <div className="future-stop-heading">
                  <div className="future-stop-number">{String(step).padStart(2, "0")} <span>/ {String(allStops.length).padStart(2, "0")}</span></div>
                  <div className="future-stop-title">
                    <h3>{stop.name}</h3>
                    <span className={`pill ${stop.status}`}>{stop.statusLabel}</span>
                  </div>
                  <Link className="future-room-link" href={`/rooms/${stop.slug}`}>Room details ↗</Link>
                </div>

                <div className={`future-pair future-pair--${mode}`}>
                  {mode !== "future" && (
                    <figure className="future-image-card">
                      <div className="future-image-label">{beforeLabel}</div>
                      {stop.before ? (
                        <div className="future-image-frame">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={stop.before.src} alt={`${stop.name} — ${beforeLabel.toLowerCase()}`} loading="lazy" />
                        </div>
                      ) : <div className="empty future-no-photo">No current photo yet</div>}
                      {stop.before?.caption && <figcaption>{stop.before.caption}</figcaption>}
                    </figure>
                  )}
                  {mode !== "today" && (
                    <figure className="future-image-card">
                      <div className="future-image-label">{afterLabel}</div>
                      {stop.after ? (
                        <div className="future-image-frame future-image-frame--after">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={stop.after.src} alt={`${stop.name} — ${afterLabel.toLowerCase()}`} loading="lazy" />
                        </div>
                      ) : <div className="empty future-no-photo">Future visualisation to come</div>}
                      {stop.after?.caption && <figcaption>{stop.after.caption}</figcaption>}
                    </figure>
                  )}
                </div>

                {stop.summary && <p className="future-summary">{stop.summary}</p>}

                {stop.currentPhotos.length > 0 && (
                  <details className="future-all-photos">
                    <summary>See all {stop.photoCount} current angles paired with future designs</summary>
                    <p className="muted small">Each future image is edited from the matching current photo and keeps its viewpoint.</p>
                    <FuturePhotoPairs photos={stop.currentPhotos} />
                  </details>
                )}

                <div className="future-step-nav no-print">
                  {previous ? <a href={`#${previous.slug}`}>← {previous.name}</a> : <span>Start of the walk</span>}
                  {next ? <a href={`#${next.slug}`}>{next.name} →</a> : <span>End of the walk</span>}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
