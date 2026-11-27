import Link from "next/link";
import { notFound } from "next/navigation";
import { BracketBoard } from "@/components/BracketBoard";
import { GenerateBracketsButton } from "@/components/GenerateBracketsButton";
import { athleteName, formatDate, genderLabel, statusLabel } from "@/lib/format";
import { getEventDetail } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OrganizeEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getEventDetail(id);
  if (!detail) notFound();

  const { event, registrations, divisions, brackets } = detail;
  const preview = [...registrations]
    .sort((a, b) => a.weightLbs - b.weightLbs)
    .slice(0, 40);

  return (
    <main>
      <p className="eyebrow">
        <Link href="/organize">Organize</Link> / Event desk
      </p>
      <h1 className="page-title">{event.name}</h1>
      <p className="lede">
        {event.location} · {formatDate(event.startDate)} · {statusLabel(event.status)}
      </p>

      <div className="stat-strip">
        <div className="stat">
          <strong>{registrations.length}</strong>
          <span>Athletes</span>
        </div>
        <div className="stat">
          <strong>{event.weightMarginLbs} lb</strong>
          <span>Division margin</span>
        </div>
        <div className="stat">
          <strong>{divisions.length || "—"}</strong>
          <span>Divisions</span>
        </div>
        <div className="stat">
          <strong>{brackets.length || "—"}</strong>
          <span>Brackets</span>
        </div>
      </div>

      <div className="layout-split">
        <section className="panel">
          <h2 className="page-title" style={{ fontSize: "1.5rem" }}>
            Auto-bracketing
          </h2>
          <p className="muted" style={{ margin: "0.5rem 0 1rem" }}>
            Splits registrants by gender, then clusters weights so the heaviest and lightest in
            a division differ by at most {event.weightMarginLbs} lbs. Builds single-elimination
            brackets with byes as needed.
          </p>
          <GenerateBracketsButton
            eventId={event.id}
            registrationCount={registrations.length}
          />
          <BracketBoard
            divisions={divisions}
            brackets={brackets}
            registrations={registrations}
          />
        </section>

        <section className="panel">
          <div className="section-head" style={{ marginBottom: "0.75rem" }}>
            <h2 className="page-title" style={{ fontSize: "1.5rem" }}>
              Registrations
            </h2>
            <Link href={`/events/${event.id}`} className="btn-ghost">
              Public page
            </Link>
          </div>
          {registrations.length === 0 ? (
            <p className="muted">No athletes yet.</p>
          ) : (
            <>
              <p className="muted small">
                Showing {preview.length} of {registrations.length} (sorted light → heavy)
              </p>
              <div style={{ overflowX: "auto" }}>
                <table className="athlete-table">
                  <thead>
                    <tr>
                      <th>Toro ID</th>
                      <th>Athlete</th>
                      <th>Gender</th>
                      <th>Weight</th>
                      <th>Gym</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((r) => (
                      <tr key={r.id}>
                        <td>{r.toroId}</td>
                        <td>{athleteName(r)}</td>
                        <td>{genderLabel(r.gender)}</td>
                        <td>{r.weightLbs}</td>
                        <td>{r.gym || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
