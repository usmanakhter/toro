import { NextResponse } from "next/server";
import { registerAthlete } from "@/lib/store";
import type { Gender, RegisterInput } from "@/lib/types";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    const body = (await request.json()) as RegisterInput;
    if (
      !body.firstName?.trim() ||
      !body.lastName?.trim() ||
      !body.email?.trim() ||
      !body.gender ||
      body.weightLbs == null
    ) {
      return NextResponse.json(
        { error: "First name, last name, email, gender, and weight are required" },
        { status: 400 }
      );
    }

    if (body.gender !== "male" && body.gender !== "female") {
      return NextResponse.json({ error: "Gender must be male or female" }, { status: 400 });
    }

    const registration = await registerAthlete(id, {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      gym: body.gym,
      gender: body.gender as Gender,
      weightLbs: Number(body.weightLbs),
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    const status = message.includes("not found")
      ? 404
      : message.includes("closed") || message.includes("full") || message.includes("already")
        ? 409
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
