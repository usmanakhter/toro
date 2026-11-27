export type Gender = "male" | "female";

export type EventStatus =
  | "draft"
  | "open"
  | "closed"
  | "brackets_published";

export interface CompetitionEvent {
  id: string;
  name: string;
  description: string;
  location: string;
  startDate: string;
  registrationDeadline: string;
  status: EventStatus;
  /** Max weight spread (lbs) allowed inside one division. Default: 10 */
  weightMarginLbs: number;
  /** Soft capacity; platform supports 300+. */
  maxParticipants: number;
  organizerName: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  eventId: string;
  /** Public Toro athlete ID, e.g. TORO-A1B2C3 */
  toroId: string;
  firstName: string;
  lastName: string;
  email: string;
  gym: string;
  gender: Gender;
  weightLbs: number;
  registeredAt: string;
}

export interface Division {
  id: string;
  eventId: string;
  name: string;
  gender: Gender;
  minWeightLbs: number;
  maxWeightLbs: number;
  participantIds: string[];
}

export interface BracketMatch {
  id: string;
  round: number;
  position: number;
  participant1Id: string | null;
  participant2Id: string | null;
  winnerId: string | null;
  isBye: boolean;
}

export interface Bracket {
  id: string;
  eventId: string;
  divisionId: string;
  matches: BracketMatch[];
}

export interface CreateEventInput {
  name: string;
  description: string;
  location: string;
  startDate: string;
  registrationDeadline: string;
  organizerName: string;
  weightMarginLbs?: number;
  maxParticipants?: number;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  gym?: string;
  gender: Gender;
  weightLbs: number;
}

export interface Database {
  events: CompetitionEvent[];
  registrations: Registration[];
  divisions: Division[];
  brackets: Bracket[];
}

export const DEFAULT_WEIGHT_MARGIN_LBS = 10;
export const DEFAULT_MAX_PARTICIPANTS = 500;
