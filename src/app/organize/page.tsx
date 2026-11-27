import Link from "next/link";
import { CreateEventForm } from "@/components/CreateEventForm";
import { formatDate, statusLabel } from "@/lib/format";
import { listEvents, listRegistrations, seedDemoIfEmpty } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OrganizePage() {
  await seedDemoIfEmpty();
  const events = await listEvents();
  const withCounts = await Promise.all(
    events.map(async (event) => ({
      event,
      count: (await listRegistrations(event.id)).length,
    }))
  );

  return (
    <main>
      <section className="hero" style={{ paddingBottom: "1.5rem" }}>
        <p className="eyebrow">Organizer platform</p>
        <h1>Set the card.</h1>
        <p>
          Create events, open registration for 300+ athletes, then auto-bracket by gender with
          your weight margin (default 10 lbs).
        </p>
      </section>

      <div className="layout-split">
        <section className="panel">
          <h2 className="page-title" style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
            New event
          </h2>
          <CreateEventForm />
        </section>

        <section className="panel">
          <h2 className="page-title" style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
            Your events
          </h2>
          {withCounts.length === 0 ? (
            <p className="muted">No events yet.</p>
          ) : (
            <div className="event-grid" style={{ gridTemplateColumns: "1fr" }}>
              {withCounts.map(({ event, count }) => (
                <Link
                  key={event.id}
                  href={`/organize/${event.id}`}
                  className="event-card"
                >
                  <span className="badge">{statusLabel(event.status)}</span>
                  <h3>{event.name}</h3>
                  <div className="meta-row">
                    <span>{formatDate(event.startDate)}</span>
                    <span>
                      {count} registered · {event.weightMarginLbs} lb margin
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
