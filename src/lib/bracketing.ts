import type { Bracket, BracketMatch, Division, Gender, Registration } from "./types";

function nextPowerOfTwo(n: number): number {
  if (n <= 1) return 1;
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

function id(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Cluster athletes of one gender into divisions where
 * (heaviest - lightest) <= weightMarginLbs.
 */
export function buildDivisions(
  eventId: string,
  registrations: Registration[],
  weightMarginLbs: number
): Division[] {
  const byGender: Record<Gender, Registration[]> = { male: [], female: [] };
  for (const r of registrations) {
    byGender[r.gender].push(r);
  }

  const divisions: Division[] = [];

  for (const gender of ["male", "female"] as Gender[]) {
    const sorted = [...byGender[gender]].sort((a, b) => a.weightLbs - b.weightLbs);
    if (sorted.length === 0) continue;

    let cluster: Registration[] = [];

    const flush = () => {
      if (cluster.length === 0) return;
      const min = cluster[0].weightLbs;
      const max = cluster[cluster.length - 1].weightLbs;
      const label = gender === "male" ? "Men" : "Women";
      divisions.push({
        id: id("div"),
        eventId,
        name: `${label} ${min}–${max} lbs`,
        gender,
        minWeightLbs: min,
        maxWeightLbs: max,
        participantIds: cluster.map((r) => r.id),
      });
      cluster = [];
    };

    for (const athlete of sorted) {
      if (cluster.length === 0) {
        cluster.push(athlete);
        continue;
      }
      const min = cluster[0].weightLbs;
      if (athlete.weightLbs - min <= weightMarginLbs) {
        cluster.push(athlete);
      } else {
        flush();
        cluster.push(athlete);
      }
    }
    flush();
  }

  return divisions;
}

/** Single-elimination bracket with byes padded to next power of two. */
export function buildBracket(eventId: string, division: Division): Bracket {
  const n = division.participantIds.length;
  const size = nextPowerOfTwo(Math.max(n, 1));
  const slots: (string | null)[] = [...division.participantIds];
  while (slots.length < size) slots.push(null);

  const matches: BracketMatch[] = [];
  const rounds = Math.max(1, Math.log2(size));

  for (let i = 0; i < size / 2; i++) {
    const p1 = slots[i * 2] ?? null;
    const p2 = slots[i * 2 + 1] ?? null;
    const isBye = (p1 === null) !== (p2 === null) || (p1 === null && p2 === null);
    const winnerId = p1 && !p2 ? p1 : p2 && !p1 ? p2 : null;

    matches.push({
      id: id("m"),
      round: 1,
      position: i,
      participant1Id: p1,
      participant2Id: p2,
      winnerId,
      isBye: Boolean(isBye && (p1 || p2)),
    });
  }

  let prevCount = size / 2;
  for (let round = 2; round <= rounds; round++) {
    const count = prevCount / 2;
    for (let i = 0; i < count; i++) {
      matches.push({
        id: id("m"),
        round,
        position: i,
        participant1Id: null,
        participant2Id: null,
        winnerId: null,
        isBye: false,
      });
    }
    prevCount = count;
  }

  return {
    id: id("brk"),
    eventId,
    divisionId: division.id,
    matches,
  };
}

export function generateBrackets(
  eventId: string,
  registrations: Registration[],
  weightMarginLbs: number
): { divisions: Division[]; brackets: Bracket[] } {
  const divisions = buildDivisions(eventId, registrations, weightMarginLbs);
  const brackets = divisions.map((d) => buildBracket(eventId, d));
  return { divisions, brackets };
}
