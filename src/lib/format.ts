import type { EventStatus, Gender, Registration } from "./types";

export function athleteName(r: Registration): string {
  return `${r.firstName} ${r.lastName}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : `${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function statusLabel(status: EventStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "open":
      return "Registration open";
    case "closed":
      return "Registration closed";
    case "brackets_published":
      return "Brackets live";
  }
}

export function genderLabel(gender: Gender): string {
  return gender === "male" ? "Men" : "Women";
}

export function roundLabel(round: number, totalRounds: number): string {
  if (round === totalRounds) return "Final";
  if (round === totalRounds - 1) return "Semifinal";
  return `Round ${round}`;
}
