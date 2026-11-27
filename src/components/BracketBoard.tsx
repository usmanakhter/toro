import { athleteName, genderLabel, roundLabel } from "@/lib/format";
import type { Bracket, Division, Registration } from "@/lib/types";

export function BracketBoard({
  divisions,
  brackets,
  registrations,
}: {
  divisions: Division[];
  brackets: Bracket[];
  registrations: Registration[];
}) {
  const byId = new Map(registrations.map((r) => [r.id, r]));

  if (divisions.length === 0) {
    return <p className="muted">No brackets yet. Generate them when registration closes.</p>;
  }

  return (
    <div className="division-list">
      {divisions.map((division) => {
        const bracket = brackets.find((b) => b.divisionId === division.id);
        const totalRounds = bracket
          ? Math.max(...bracket.matches.map((m) => m.round), 1)
          : 1;

        return (
          <section key={division.id} className="division-card">
            <header>
              <h3>{division.name}</h3>
              <p className="muted">
                {genderLabel(division.gender)} · {division.participantIds.length} fighters ·{" "}
                {division.minWeightLbs}–{division.maxWeightLbs} lbs
              </p>
            </header>

            {!bracket ? (
              <p className="muted">Bracket missing for this division.</p>
            ) : (
              <div className="rounds">
                {Array.from({ length: totalRounds }, (_, i) => i + 1).map((round) => {
                  const matches = bracket.matches
                    .filter((m) => m.round === round)
                    .sort((a, b) => a.position - b.position);

                  return (
                    <div key={round} className="round-col">
                      <h4>{roundLabel(round, totalRounds)}</h4>
                      <ul>
                        {matches.map((match) => {
                          const p1 = match.participant1Id
                            ? byId.get(match.participant1Id)
                            : null;
                          const p2 = match.participant2Id
                            ? byId.get(match.participant2Id)
                            : null;
                          return (
                            <li key={match.id} className="match-slot">
                              <div>
                                {p1 ? athleteName(p1) : match.isBye ? "BYE" : "TBD"}
                                {p1 ? (
                                  <span className="slot-meta">
                                    {p1.weightLbs} lbs · {p1.toroId}
                                  </span>
                                ) : null}
                              </div>
                              <div>
                                {p2 ? athleteName(p2) : match.isBye && !p1 ? "—" : "TBD"}
                                {p2 ? (
                                  <span className="slot-meta">
                                    {p2.weightLbs} lbs · {p2.toroId}
                                  </span>
                                ) : null}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
