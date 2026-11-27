"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { Gender, Registration } from "@/lib/types";

export function RegisterForm({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Registration | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      firstName: String(form.get("firstName") ?? ""),
      lastName: String(form.get("lastName") ?? ""),
      email: String(form.get("email") ?? ""),
      gym: String(form.get("gym") ?? ""),
      gender: String(form.get("gender") ?? "") as Gender,
      weightLbs: Number(form.get("weightLbs")),
    };

    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setCreated(data.registration as Registration);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setPending(false);
    }
  }

  if (created) {
    return (
      <div className="success-panel">
        <p className="eyebrow">You&apos;re in</p>
        <h3>Registration confirmed</h3>
        <p>
          Your athlete ID is <strong className="toro-id">{created.toroId}</strong>.
          Bring this ID to weigh-in.
        </p>
        <p className="muted">
          {created.firstName} {created.lastName} · {created.weightLbs} lbs ·{" "}
          {created.gender === "male" ? "Men" : "Women"}
        </p>
      </div>
    );
  }

  return (
    <form className="stack-form" onSubmit={onSubmit}>
      <div className="form-row">
        <label>
          First name
          <input name="firstName" required autoComplete="given-name" />
        </label>
        <label>
          Last name
          <input name="lastName" required autoComplete="family-name" />
        </label>
      </div>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Gym / camp
        <input name="gym" placeholder="Optional" />
      </label>
      <div className="form-row">
        <label>
          Gender
          <select name="gender" required defaultValue="male">
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </label>
        <label>
          Weight (lbs)
          <input
            name="weightLbs"
            type="number"
            min={50}
            max={400}
            step={0.5}
            required
            placeholder="e.g. 155"
          />
        </label>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Submitting…" : "Register & get Toro ID"}
      </button>
    </form>
  );
}
