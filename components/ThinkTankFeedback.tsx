"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Note = { title: string; text: string };
type RoomFeedback = {
  roomName: string;
  favorite?: { key: string; title: string };
  notes: Record<string, Note>;
};
type FeedbackContextValue = {
  responses: Record<string, RoomFeedback>;
  toggleFavorite: (roomSlug: string, roomName: string, key: string, title: string) => void;
  updateNote: (roomSlug: string, roomName: string, key: string, title: string, text: string) => void;
  openReview: () => void;
};

const STORAGE_KEY = "casa-muffoletto-think-tank-feedback-v1";
const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function useThinkTankFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("Think Tank feedback must be used inside ThinkTankFeedbackProvider");
  return context;
}

export function ThinkTankFeedbackProvider({ children }: { children: ReactNode }) {
  const [responses, setResponses] = useState<Record<string, RoomFeedback>>({});
  const [hydrated, setHydrated] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setResponses(JSON.parse(saved) as Record<string, RoomFeedback>);
    } catch {
      // Feedback still works in memory when browser storage is unavailable.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (Object.keys(responses).length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The share/copy flow does not depend on local storage.
    }
  }, [hydrated, responses]);

  useEffect(() => {
    if (!reviewOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setReviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reviewOpen]);

  const toggleFavorite = (roomSlug: string, roomName: string, key: string, title: string) => {
    setResponses((current) => {
      const previous = current[roomSlug] ?? { roomName, notes: {} };
      const next: RoomFeedback = { ...previous, roomName };
      if (previous.favorite?.key === key) delete next.favorite;
      else next.favorite = { key, title };
      const updated = { ...current };
      if (!next.favorite && !Object.values(next.notes).some((note) => note.text.trim())) delete updated[roomSlug];
      else updated[roomSlug] = next;
      return updated;
    });
  };

  const updateNote = (roomSlug: string, roomName: string, key: string, title: string, text: string) => {
    setResponses((current) => {
      const previous = current[roomSlug] ?? { roomName, notes: {} };
      const notes = { ...previous.notes };
      if (text.trim()) notes[key] = { title, text };
      else delete notes[key];
      const next: RoomFeedback = { ...previous, roomName, notes };
      const updated = { ...current };
      if (!next.favorite && !Object.keys(notes).length) delete updated[roomSlug];
      else updated[roomSlug] = next;
      return updated;
    });
  };

  const favoriteCount = Object.values(responses).filter((room) => room.favorite).length;
  const noteCount = Object.values(responses).reduce((total, room) => total + Object.values(room.notes).filter((note) => note.text.trim()).length, 0);
  const responseText = useMemo(() => {
    const lines = ["Casa Muffoletto · Think Tank feedback", ""];
    for (const room of Object.values(responses)) {
      const notes = Object.values(room.notes).filter((note) => note.text.trim());
      if (!room.favorite && !notes.length) continue;
      lines.push(room.roomName);
      if (room.favorite) lines.push(`Favourite: ${room.favorite.title}`);
      for (const note of notes) lines.push(`${note.title}: ${note.text.trim()}`);
      lines.push("");
    }
    lines.push(`Review options: ${typeof window === "undefined" ? "https://muffolettomagic.vercel.app/think-tank" : `${window.location.origin}/think-tank`}`);
    return lines.join("\n");
  }, [responses]);

  const announce = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  };

  const copyFeedback = async () => {
    try {
      await navigator.clipboard.writeText(responseText);
      announce("Feedback copied. Paste it into a message to the host.");
    } catch {
      const field = document.createElement("textarea");
      field.value = responseText;
      field.setAttribute("readonly", "true");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(field);
      announce(copied ? "Feedback copied. Paste it into a message to the host." : "Clipboard unavailable. Select and copy the summary above.");
    }
  };

  const shareFeedback = async () => {
    if (typeof navigator.share !== "function") {
      await copyFeedback();
      return;
    }
    try {
      await navigator.share({ title: "Casa Muffoletto design feedback", text: responseText });
      announce("Feedback shared.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copyFeedback();
    }
  };

  const clearFeedback = () => {
    setResponses({});
    announce("Your feedback has been cleared from this browser.");
  };

  const value = useMemo(() => ({ responses, toggleFavorite, updateNote, openReview: () => setReviewOpen(true) }), [responses]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="think-feedback-dock">
        <div className="think-feedback-dock-copy">
          <strong>Your feedback</strong>
          <span>{favoriteCount} {favoriteCount === 1 ? "favourite" : "favourites"}{noteCount ? ` · ${noteCount} ${noteCount === 1 ? "note" : "notes"}` : ""}</span>
        </div>
        <button className="btn think-feedback-open" type="button" onClick={() => setReviewOpen(true)}>Review & share</button>
      </div>

      {reviewOpen && (
        <div className="think-feedback-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setReviewOpen(false); }}>
          <section className="think-feedback-panel" role="dialog" aria-modal="true" aria-labelledby="think-feedback-title">
            <header className="think-feedback-header">
              <div><div className="eyebrow">Your review</div><h2 id="think-feedback-title">Picks & feedback</h2></div>
              <button ref={closeButtonRef} className="think-feedback-close" type="button" aria-label="Close feedback summary" onClick={() => setReviewOpen(false)}>×</button>
            </header>
            {favoriteCount + noteCount === 0 ? (
              <div className="think-feedback-empty"><strong>Start with any space.</strong><p>Choose a favourite on a design card, and add a note to any option if you want to explain your choice.</p></div>
            ) : (
              <div className="think-feedback-summary">
                {Object.values(responses).map((room) => {
                  const notes = Object.values(room.notes).filter((note) => note.text.trim());
                  if (!room.favorite && !notes.length) return null;
                  return <article key={room.roomName}><h3>{room.roomName}</h3>{room.favorite && <p><b>Favourite:</b> {room.favorite.title}</p>}{notes.map((note) => <p key={note.title}><b>{note.title}:</b> {note.text.trim()}</p>)}</article>;
                })}
                <label className="think-feedback-copy-label" htmlFor="think-feedback-copy">Shareable summary</label>
                <textarea id="think-feedback-copy" readOnly value={responseText} rows={5} onFocus={(event) => event.currentTarget.select()} />
              </div>
            )}
            <p className="think-feedback-privacy">Picks and notes are saved only in this browser. Share or copy the summary to send your feedback to the person who invited you.</p>
            <div className="think-feedback-actions">
              <button className="btn" type="button" disabled={favoriteCount + noteCount === 0} onClick={() => void shareFeedback()}>Share feedback</button>
              <button className="btn ghost" type="button" disabled={favoriteCount + noteCount === 0} onClick={() => void copyFeedback()}>Copy summary</button>
              <button className="think-feedback-clear" type="button" disabled={favoriteCount + noteCount === 0} onClick={clearFeedback}>Clear my picks</button>
            </div>
            <p className="think-feedback-notice" role="status" aria-live="polite">{notice}</p>
          </section>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export function FeedbackOpenButton({ children }: { children: ReactNode }) {
  const { openReview } = useThinkTankFeedback();
  return <button className="btn ghost" type="button" onClick={openReview}>{children}</button>;
}
