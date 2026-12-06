import { getHouse, getRooms, STATUS_LABEL, type Photo } from "@/lib/content";
import FutureWalkthrough from "@/components/FutureWalkthrough";

export const metadata = { title: "Future house · Casa Muffoletto" };

const TOUR_ORDER: Record<string, string[]> = {
  outside: ["facade"],
  ground: ["ground-entrance-stair", "ground-front-room", "ground-store"],
  first: ["first-main-room", "first-small-room"],
  second: ["second-main-room", "second-bathroom"],
  third: ["third-kitchen", "third-utility", "third-bathroom", "third-lounge", "attic", "third-front-terrace", "third-rear-terrace"],
};

function isCurrent(photo: Photo) {
  return !photo.kind || photo.kind === "current" || photo.kind === "detail";
}

function isFuture(photo: Photo) {
  return photo.kind === "render" || photo.kind === "target" || photo.kind === "inspiration";
}

export default function FutureHousePage() {
  const house = getHouse();
  const rooms = getRooms();
  const bySlug = new Map(rooms.map((room) => [room.slug, room]));

  const floors = ["outside", "ground", "first", "second", "third"].flatMap((id) => {
    const floor = house.floors.find((candidate) => candidate.id === id);
    if (!floor) return [];
    const stops = (TOUR_ORDER[id] ?? []).flatMap((slug) => {
      const room = bySlug.get(slug);
      if (!room) return [];
      const photos = room.photos ?? [];
      const current = photos.filter(isCurrent);
      const future = photos.filter(isFuture);
      const before = current.find((photo) => photo.src === room.target?.renderFrom) ?? current[0];
      const pairedFuture = before?.futureSrc ? {
        src: before.futureSrc,
        caption: "Future design matched to this photo angle.",
        kind: "render" as const,
      } : undefined;
      const after = pairedFuture ?? future[future.length - 1];

      // Some spaces have no completed-state photograph yet; use the house's
      // actual drawing as the reference rather than pretending it is a photo.
      const planSource = room.proposal?.drawings?.[0]?.src ?? floor.plan;
      const reference = before ?? (planSource ? {
        src: planSource,
        caption: room.slug === "facade" ? "Architect's existing front elevation" : "Architect's ground-floor proposal plan",
        kind: "plan" as const,
      } : undefined);

      return [{
        slug: room.slug,
        name: room.name,
        status: room.status,
        statusLabel: STATUS_LABEL[room.status],
        summary: room.target?.concept ?? room.current?.summary,
        currentPhotos: current,
        before: reference,
        after,
        photoCount: current.length,
      }];
    });
    return stops.length ? [{ ...floor, stops }] : [];
  });

  const totalStops = floors.reduce((total, floor) => total + floor.stops.length, 0);
  const photoViews = floors.reduce((total, floor) => total + floor.stops.reduce((sum, stop) => sum + stop.photoCount, 0), 0);

  return (
    <>
      <section className="future-hero">
        <div className="future-hero-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/designs/third-lounge.jpg" alt="Future visualisation of the top-floor lounge and attic ledge" />
          <span className="future-hero-stamp">Casa Muffoletto · Gratteri, Sicily</span>
        </div>
        <div className="future-hero-copy">
          <div className="eyebrow">A house in progress</div>
          <h1>Walk into the future house</h1>
          <p>Begin at the stone doorway on Largo Pietra Rossa. Follow the staircase up through the bedrooms and into the open-roofed top floor, then step out onto the terraces.</p>
          <a className="btn" href="#outside">Begin the walk <span aria-hidden="true">↓</span></a>
          <div className="future-stats">
            <span><strong>{totalStops}</strong> spaces</span>
            <span><strong>{photoViews}</strong> photo views</span>
            <span><strong>5</strong> floor stops</span>
          </div>
        </div>
      </section>

      <p className="lede future-intro">Compare the house today with its proposed future, room by room. Every current photo angle has its own matching future design. These visualisations are design aids; use the room pages and drawings for measurements and works.</p>

      <FutureWalkthrough floors={floors} />
    </>
  );
}
