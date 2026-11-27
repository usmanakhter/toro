import { promises as fs } from "fs";
import path from "path";
import {
  DEFAULT_MAX_PARTICIPANTS,
  DEFAULT_WEIGHT_MARGIN_LBS,
  type CompetitionEvent,
  type CreateEventInput,
  type Database,
  type RegisterInput,
  type Registration,
} from "./types";
import { generateBrackets } from "./bracketing";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function emptyDb(): Database {
  return { events: [], registrations: [], divisions: [], brackets: [] };
}

async function ensureDb(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(emptyDb(), null, 2), "utf8");
  }
}

export async function readDb(): Promise<Database> {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw) as Database;
}

async function writeDb(db: Database): Promise<void> {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function shortId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

function makeToroId(): string {
  const chunk = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `TORO-${chunk}`;
}

export async function listEvents(): Promise<CompetitionEvent[]> {
  const db = await readDb();
  return [...db.events].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
}

export async function getEvent(eventId: string): Promise<CompetitionEvent | null> {
  const db = await readDb();
  return db.events.find((e) => e.id === eventId) ?? null;
}

export async function createEvent(input: CreateEventInput): Promise<CompetitionEvent> {
  const db = await readDb();
  const event: CompetitionEvent = {
    id: shortId("evt"),
    name: input.name.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    startDate: input.startDate,
    registrationDeadline: input.registrationDeadline,
    status: "open",
    weightMarginLbs: input.weightMarginLbs ?? DEFAULT_WEIGHT_MARGIN_LBS,
    maxParticipants: input.maxParticipants ?? DEFAULT_MAX_PARTICIPANTS,
    organizerName: input.organizerName.trim(),
    createdAt: new Date().toISOString(),
  };
  db.events.push(event);
  await writeDb(db);
  return event;
}

export async function listRegistrations(eventId: string): Promise<Registration[]> {
  const db = await readDb();
  return db.registrations
    .filter((r) => r.eventId === eventId)
    .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
}

export async function registerAthlete(
  eventId: string,
  input: RegisterInput
): Promise<Registration> {
  const db = await readDb();
  const event = db.events.find((e) => e.id === eventId);
  if (!event) throw new Error("Event not found");
  if (event.status !== "open") {
    throw new Error("Registration is closed for this event");
  }

  const count = db.registrations.filter((r) => r.eventId === eventId).length;
  if (count >= event.maxParticipants) {
    throw new Error(`Event is full (${event.maxParticipants} athletes)`);
  }

  const email = input.email.trim().toLowerCase();
  if (db.registrations.some((r) => r.eventId === eventId && r.email === email)) {
    throw new Error("This email is already registered for this event");
  }

  const weightLbs = Number(input.weightLbs);
  if (!Number.isFinite(weightLbs) || weightLbs <= 0) {
    throw new Error("Weight must be a positive number");
  }

  const registration: Registration = {
    id: shortId("reg"),
    eventId,
    toroId: makeToroId(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    gym: (input.gym ?? "").trim(),
    gender: input.gender,
    weightLbs,
    registeredAt: new Date().toISOString(),
  };

  db.registrations.push(registration);
  await writeDb(db);
  return registration;
}

export async function getEventDetail(eventId: string) {
  const db = await readDb();
  const event = db.events.find((e) => e.id === eventId);
  if (!event) return null;

  const registrations = db.registrations.filter((r) => r.eventId === eventId);
  const divisions = db.divisions.filter((d) => d.eventId === eventId);
  const brackets = db.brackets.filter((b) => b.eventId === eventId);

  return { event, registrations, divisions, brackets };
}

export async function publishBrackets(eventId: string) {
  const db = await readDb();
  const event = db.events.find((e) => e.id === eventId);
  if (!event) throw new Error("Event not found");

  const registrations = db.registrations.filter((r) => r.eventId === eventId);
  if (registrations.length === 0) {
    throw new Error("No registrations to bracket");
  }

  const { divisions, brackets } = generateBrackets(
    eventId,
    registrations,
    event.weightMarginLbs
  );

  db.divisions = db.divisions.filter((d) => d.eventId !== eventId).concat(divisions);
  db.brackets = db.brackets.filter((b) => b.eventId !== eventId).concat(brackets);
  event.status = "brackets_published";

  await writeDb(db);
  return { event, divisions, brackets, registrationCount: registrations.length };
}

export async function seedDemoIfEmpty(): Promise<{ seeded: boolean; eventId?: string }> {
  const db = await readDb();
  if (db.events.length > 0) return { seeded: false };

  const event: CompetitionEvent = {
    id: shortId("evt"),
    name: "Toro Open — Muay Thai Invitational",
    description:
      "Open registration for fighters of all levels. Divisions auto-build by gender with a 10 lb weight margin.",
    location: "Chicago, IL",
    startDate: "2026-03-14",
    registrationDeadline: "2026-03-01",
    status: "open",
    weightMarginLbs: DEFAULT_WEIGHT_MARGIN_LBS,
    maxParticipants: DEFAULT_MAX_PARTICIPANTS,
    organizerName: "Toro Fight League",
    createdAt: new Date().toISOString(),
  };

  const gyms = [
    "Red Lotus Gym",
    "Iron Palm Academy",
    "Soi 13 Muay Thai",
    "Westside Fight Club",
    "Golden Cobra",
  ];
  const firstNames = [
    "Alex",
    "Jordan",
    "Sam",
    "Casey",
    "Riley",
    "Morgan",
    "Taylor",
    "Quinn",
    "Avery",
    "Cameron",
  ];
  const lastNames = [
    "Nguyen",
    "Patel",
    "Garcia",
    "Kim",
    "Johnson",
    "Wright",
    "Lopez",
    "Chen",
    "Brooks",
    "Singh",
  ];

  const registrations: Registration[] = [];
  const now = Date.now();

  // Seed a large field so organizers can stress-test 300+ capacity.
  for (let i = 0; i < 320; i++) {
    const gender = i % 3 === 0 ? "female" : "male";
    const base = gender === "female" ? 115 : 135;
    registrations.push({
      id: shortId("reg"),
      eventId: event.id,
      toroId: makeToroId(),
      firstName: firstNames[i % firstNames.length],
      lastName: `${lastNames[i % lastNames.length]}${i}`,
      email: `fighter${i}@demo.toro.app`,
      gym: gyms[i % gyms.length],
      gender,
      weightLbs: base + (i % 55),
      registeredAt: new Date(now + i).toISOString(),
    });
  }

  db.events.push(event);
  db.registrations.push(...registrations);
  await writeDb(db);

  return { seeded: true, eventId: event.id };
}
