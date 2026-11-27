import Link from "next/link";
import { notFound } from "next/navigation";
import { BracketBoard } from "@/components/BracketBoard";
import { RegisterForm } from "@/components/RegisterForm";
import { formatDate, statusLabel } from "@/lib/format";
import { getEventDetail } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getEventDetail(id);
  if (!detail) notFound();

  const { event, registrations, divisions, brackets } = detail;
  const open = event.status === "open";

  return (
    <main>
      <p className="eyebrow">
        <Link href="/">Discover</Link> / Event
      </p>
      <h1 className="page-title">{event.name}</h1>
      <p className="lede">{event.description}</p>

      <div className="stat-strip">
        <div className="stat">
          <strong>{registrations.length}</strong>
          <span>Registered</span>
        </div>
        <div className="stat">
          <strong>{event.weightMarginLbs} lb</strong>
          <span>Weight margin</span>
        </div>
        <div className="stat">
          <strong>{event.maxParticipants}</strong>
          <span>Capacity</span>
        </div>
        <div className="stat">
          <strong>{statusLabel(event.status)}</strong>
          <span>Status</span>
        </div>
      </div>

      <div className="layout-split">
        <section className="panel">
          <h2 className="page-title" style={{ fontSize: "1.5rem" }}>
            Event details
          </h2>
          <div className="meta-row" style={{ marginTop: "0.75rem" }}>
            <span>{event.location}</span>
            <span>Fight day {formatDate(event.startDate)}</span>
            <span>Reg closes {formatDate(event.registrationDeadline)}</span>
            <span>Hosted by {event.organizerName}</span>
          </div>
          <p className="muted" style={{ marginTop: "1rem" }}>
            Athletes receive a unique <strong>Toro ID</strong> on signup. Organizers bracket by
            gender and keep each division within a {event.weightMarginLbs} lb spread.
          </p>

          {event.status === "brackets_published" ? (
            <div style={{ marginTop: "1.5rem" }}>
              <h2 className="page-title" style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>
                Brackets
              </h2>
              <BracketBoard
                divisions={divisions}
                brackets={brackets}
                registrations={registrations}
              />
            </div>
          ) : (
            <p className="muted" style={{ marginTop: "1rem" }}>
              Brackets publish after the organizer runs auto-bracketing.
            </p>
          )}
        </section>

        <section className="panel">
          <h2 className="page-title" style={{ fontSize: "1.5rem" }}>
            {open ? "Register" : "Registration closed"}
          </h2>
          {open ? (
            <>
              <p className="muted small" style={{ margin: "0.5rem 0 1rem" }}>
                Sign up as an individual fighter. You&apos;ll get a Toro ID instantly.
              </p>
              <RegisterForm eventId={event.id} />
            </>
          ) : (
            <p className="muted">This event is no longer accepting new athletes.</p>
          )}
        </section>
      </div>
    </main>
  );
}
