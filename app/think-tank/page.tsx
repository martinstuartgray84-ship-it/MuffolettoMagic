import Link from "next/link";
import { getHouse, getRooms, floorsTopDown } from "@/lib/content";
import ThinkTankOptions from "@/components/ThinkTankOptions";
import optionsData from "@/content/think-tank.json";

type Option = {
  key: string;
  title: string;
  design: string;
  palette: { name: string; hex: string }[];
  agreed?: boolean;
};

export const metadata = { title: "Think Tank · Casa Muffoletto" };

export default function ThinkTankPage() {
  const house = getHouse();
  const rooms = getRooms();
  const optionsByRoom = new Map((optionsData as { room: string; options: Option[] }[]).map((entry) => [entry.room, entry.options]));
  const visibleFloors = floorsTopDown(house).filter((floor) => rooms.some((room) => room.floor === floor.id && optionsByRoom.has(room.slug)));
  const roomCount = optionsByRoom.size;
  const optionCount = [...optionsByRoom.values()].reduce((sum, options) => sum + options.length, 0);
  const focusRooms = ["second-main-room", "third-kitchen", "third-utility"];

  return (
    <>
      <header className="think-hero">
        <div>
          <div className="eyebrow">Casa Muffoletto · concept library</div>
          <h1>Think Tank</h1>
          <p className="lede">A room-by-room design think tank: {optionCount} visual directions across {roomCount} spaces. Compare the mood, wall colours and finishes before deciding what belongs in the house.</p>
          <div className="think-hero-actions">
            <a className="btn" href="#outside">Start the walk-through ↓</a>
            {focusRooms.map((slug) => {
              const room = rooms.find((candidate) => candidate.slug === slug);
              return room ? <a className="btn ghost" href={`#${slug}`} key={slug}>{slug === "second-main-room" ? "Second bedroom" : slug === "third-kitchen" ? "Kitchen colours" : "Fridge area"}</a> : null;
            })}
          </div>
        </div>
        <div className="think-hero-aside">
          <span className="stat">{optionCount}</span><span className="small">visual concepts to explore</span>
          <hr />
          <span className="stat">{roomCount}</span><span className="small">rooms and areas included</span>
        </div>
      </header>

      <div className="think-note panel ask">
        <strong>Concepts for discussion.</strong> New options are exploratory and are not approved instructions. The existing room pages remain the source of truth for decisions already agreed. Paint colours are screen approximations; test real breathable-paint samples in the room. Keep dimensions, services, clearances and appliance ventilation checked before any work is specified.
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
              return (
                <article className="think-room" id={room.slug} key={room.slug}>
                  <div className="think-room-heading">
                    <div>
                      <div className="eyebrow">{options.length} design {options.length === 1 ? "direction" : "directions"}</div>
                      <h3><Link href={`/rooms/${room.slug}`}>{room.name}</Link></h3>
                      {room.current?.summary && <details className="think-context"><summary>Current room context</summary><p>{room.current.summary}</p></details>}
                    </div>
                    <Link className="think-room-record" href={`/rooms/${room.slug}`}>Room record ↗</Link>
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
