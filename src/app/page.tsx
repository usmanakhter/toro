import Link from "next/link";
import { formatDate, statusLabel } from "@/lib/format";
import { listEvents, listRegistrations, seedDemoIfEmpty } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await seedDemoIfEmpty();
  const events = await listEvents();

  const cards = await Promise.all(
    events.map(async (event) => {
      const regs = await listRegistrations(event.id);
      return { event, count: regs.length };
    })
  );

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">Muay Thai competition platform</p>
        <h1>Fight night, organized.</h1>
        <p>
          Discover events, grab your Toro ID at registration, and let organizers auto-bracket
          by gender with a 10 lb weight margin — built for fields of 300+.
        </p>
      </section>

      <div className="section-head">
        <h2>Upcoming events</h2>
        <Link href="/organize" className="btn-ghost">
          Organizer desk
        </Link>
      </div>

      {cards.length === 0 ? (
        <div className="empty-state">No events yet. Create one from the organizer desk.</div>
      ) : (
        <div className="event-grid">
          {cards.map(({ event, count }) => (
            <Link key={event.id} href={`/events/${event.id}`} className="event-card">
              <span className="badge">{statusLabel(event.status)}</span>
              <h3>{event.name}</h3>
              <p className="muted">{event.description}</p>
              <div className="meta-row">
                <span>{event.location}</span>
                <span>{formatDate(event.startDate)}</span>
                <span>
                  {count}/{event.maxParticipants} registered
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
