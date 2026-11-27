"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { DEFAULT_MAX_PARTICIPANTS, DEFAULT_WEIGHT_MARGIN_LBS } from "@/lib/types";

export function CreateEventForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      description: String(form.get("description") ?? ""),
      location: String(form.get("location") ?? ""),
      startDate: String(form.get("startDate") ?? ""),
      registrationDeadline: String(form.get("registrationDeadline") ?? ""),
      organizerName: String(form.get("organizerName") ?? ""),
      weightMarginLbs: Number(form.get("weightMarginLbs") || DEFAULT_WEIGHT_MARGIN_LBS),
      maxParticipants: Number(form.get("maxParticipants") || DEFAULT_MAX_PARTICIPANTS),
    };

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create event");
      router.push(`/organize/${data.event.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create event");
      setPending(false);
    }
  }

  return (
    <form className="stack-form" onSubmit={onSubmit}>
      <label>
        Event name
        <input name="name" required placeholder="Toro Cup — Spring Classic" />
      </label>
      <label>
        Description
        <textarea name="description" rows={3} placeholder="Rules, format, who should enter…" />
      </label>
      <label>
        Location
        <input name="location" required placeholder="City, venue" />
      </label>
      <div className="form-row">
        <label>
          Event date
          <input name="startDate" type="date" required />
        </label>
        <label>
          Registration deadline
          <input name="registrationDeadline" type="date" required />
        </label>
      </div>
      <label>
        Organizer name
        <input name="organizerName" required placeholder="Your gym or promotion" />
      </label>
      <div className="form-row">
        <label>
          Weight margin (lbs)
          <input
            name="weightMarginLbs"
            type="number"
            min={1}
            max={30}
            defaultValue={DEFAULT_WEIGHT_MARGIN_LBS}
          />
        </label>
        <label>
          Max participants
          <input
            name="maxParticipants"
            type="number"
            min={8}
            max={2000}
            defaultValue={DEFAULT_MAX_PARTICIPANTS}
          />
        </label>
      </div>
      <p className="muted small">
        Default bracket rule: athletes are split by gender, then clustered so the heaviest and
        lightest in a division differ by at most the weight margin ({DEFAULT_WEIGHT_MARGIN_LBS} lbs).
      </p>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Creating…" : "Create event"}
      </button>
    </form>
  );
}
