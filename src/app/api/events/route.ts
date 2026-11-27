import { NextResponse } from "next/server";
import { createEvent, listEvents, seedDemoIfEmpty } from "@/lib/store";
import type { CreateEventInput } from "@/lib/types";

export async function GET() {
  await seedDemoIfEmpty();
  const events = await listEvents();
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateEventInput;
    if (
      !body.name?.trim() ||
      !body.location?.trim() ||
      !body.startDate ||
      !body.registrationDeadline ||
      !body.organizerName?.trim()
    ) {
      return NextResponse.json(
        { error: "Name, location, dates, and organizer are required" },
        { status: 400 }
      );
    }

    const event = await createEvent({
      name: body.name,
      description: body.description ?? "",
      location: body.location,
      startDate: body.startDate,
      registrationDeadline: body.registrationDeadline,
      organizerName: body.organizerName,
      weightMarginLbs: body.weightMarginLbs,
      maxParticipants: body.maxParticipants,
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create event";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
