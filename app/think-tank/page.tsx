import Link from "next/link";
import { getHouse, getRooms, floorsTopDown } from "@/lib/content";
import ThinkTankOptions from "@/components/ThinkTankOptions";
import { FeedbackOpenButton } from "@/components/ThinkTankFeedback";
import optionsData from "@/content/think-tank.json";

type Option = {
  key: string;
  title: string;
  design: string;
  palette: { name: string; hex: string }[];
  agreed?: boolean;
};

export const metadata = { title: "Think Tank · Casa Muffoletto", description: "Explore room design options and share your favourites and feedback." };

export default function ThinkTankPage() {
  const house = getHouse();
  const rooms = getRooms();
  const optionsByRoom = new Map((optionsData as { room: string; options: Option[] }[]).map((entry) => [entry.room, entry.options]));
  const visibleFloors = floorsTopDown(house).filter((floor) => rooms.some((room) => room.floor === floor.id && optionsByRoom.has(room.slug)));
  const roomCount = optionsByRoom.size;
  const optionCount = [...optionsByRoom.values()].reduce((sum, options) => sum + options.length, 0);
  const focusRooms = ["third-rear-terrace", "third-lounge", "attic"];
  const focusNames: Record<string, string> = {
    "third-rear-terrace": "Back terrace",
    "third-lounge": "Lounge",
    attic: "Attic ledge",
  };

  return (
    <>
      <header className="think-hero">
        <div>
          <div className="eyebrow">Casa Muffoletto · design review</div>
          <h1>Think Tank</h1>
          <p className="lede">Help shape the house: compare {optionCount} visual options across {roomCount} spaces, choose a favourite in each room, and leave notes where you have a view.</p>
          <div className="think-hero-actions">
            <a className="btn" href="#outside">Browse all options ↓</a>
            {focusRooms.map((slug) => {
              const room = rooms.find((candidate) => candidate.slug === slug);
              return room ? <a className="btn ghost" href={`#${slug}`} key={slug}>{focusNames[slug]}</a> : null;
            })}
            <FeedbackOpenButton>Review your picks</FeedbackOpenButton>
          </div>
        </div>
        <div className="think-hero-aside">
          <span className="stat">{optionCount}</span><span className="small">visual concepts to explore</span>
          <hr />
          <span className="stat">{roomCount}</span><span className="small">rooms and areas included</span>
        </div>
      </header>

      <section className="think-review-guide" aria-label="How to review the options">
        <article><span>01</span><div><strong>Browse each space</strong><p>Open an image to see it large and compare the palette.</p></div></article>
        <article><span>02</span><div><strong>Choose and comment</strong><p>Mark one favourite per space. Add a note to any option.</p></div></article>
        <article><span>03</span><div><strong>Share your review</strong><p>Copy or share one summary for the host. No account needed.</p></div></article>
      </section>

      <div className="think-note panel ask">
        <strong>Design ideas for discussion.</strong> These visuals are exploratory, not approved instructions. Your picks and notes stay in this browser until you share them. Paint colours are screen approximations; verify materials, dimensions, service access and the attic ledge structure before any work is specified.
      </div>

      <nav className="think-floor-nav" aria-label="Jump to floor">
        {visibleFloors.map((floor) => {
          const count = rooms.filter((room) => room.floor === floor.id && optionsByRoom.has(room.slug)).length;
          if (!count) return null;
          const id = floor.id === "outside" ? "outside" : floor.id;
          return <a href={`#${id}`} key={floor.id}>{floor.name}<span>{count}</span></a>;
        })}
      </nav>

      {visibleFloors.map((floor, floorIndex) => {
        const floorRooms = rooms.filter((room) => room.floor === floor.id && optionsByRoom.has(room.slug));
        if (!floorRooms.length) return null;
        const anchor = floor.id === "outside" ? "outside" : floor.id;
        return (
          <section className="think-floor" id={anchor} key={floor.id}>
            <div className="think-floor-heading">
              <span className="think-floor-index">{String(floorIndex + 1).padStart(2, "0")}</span>
              <div><div className="eyebrow">{floor.nameIt ?? house.location}</div><h2>{floor.name}</h2></div>
              <span className="pill">{floorRooms.length} {floorRooms.length === 1 ? "space" : "spaces"}</span>
            </div>
            {floorRooms.map((room) => {
              const options = optionsByRoom.get(room.slug)!;
              const currentPhotoCount = room.photos?.filter((photo) => photo.kind === "current").length ?? 0;
              return (
                <article className="think-room" id={room.slug} key={room.slug}>
                  <div className="think-room-heading">
                    <div>
                      <div className="eyebrow">{options.length} design {options.length === 1 ? "direction" : "directions"}</div>
                      <h3><Link href={`/rooms/${room.slug}`}>{room.name}</Link></h3>
                      {room.slug === "attic" && <p className="think-link-note">This ledge is open to the lounge. Each attic option repeats a lounge palette so the whole room reads as one design.</p>}
                      {room.current?.summary && <details className="think-context"><summary>Current room context</summary><p>{room.current.summary}</p></details>}
                    </div>
                    <Link className="think-room-record" href={`/rooms/${room.slug}`}>{currentPhotoCount ? `View all ${currentPhotoCount} photo angles ↗` : "Room record ↗"}</Link>
                  </div>
                  <ThinkTankOptions roomName={room.name} roomSlug={room.slug} options={options} />
                </article>
              );
            })}
          </section>
        );
      })}

      <div className="think-end panel">
        <h2>Pick a direction, then make it real</h2>
        <p>These visuals are meant to help you react to colour and atmosphere. Once you choose an option, we can refine it against the room photos, exact measurements and the existing project brief.</p>
        <Link className="btn" href="/rooms">Back to all room records →</Link>
      </div>
    </>
  );
}
