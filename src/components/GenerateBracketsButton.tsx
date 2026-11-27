"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function GenerateBracketsButton({
  eventId,
  registrationCount,
}: {
  eventId: string;
  registrationCount: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/brackets`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate brackets");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate brackets");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="bracket-actions">
      <button
        type="button"
        className="btn-primary"
        onClick={onClick}
        disabled={pending || registrationCount === 0}
      >
        {pending
          ? "Building brackets…"
          : `Auto-bracket ${registrationCount} athletes`}
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
