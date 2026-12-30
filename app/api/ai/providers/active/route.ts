import { NextResponse } from "next/server";
import {
  setActiveAiProvider,
  turnOffAi,
} from "@/app/api/ai/service";
import { isAiProviderName } from "@/lib/ai";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  if (payload.name === null) {
    try {
      await turnOffAi();
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("POST /api/ai/providers/active (off) failed:", error);
      return NextResponse.json(
        { error: "Could not turn AI off. Please try again." },
        { status: 500 }
      );
    }
  }

  const name = payload.name;
  if (!isAiProviderName(name)) {
    return NextResponse.json(
      { error: "Please choose a valid provider." },
      { status: 400 }
    );
  }

  try {
    const found = await setActiveAiProvider(name);
    if (!found) {
      return NextResponse.json(
        { error: "Provider not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/ai/providers/active failed:", error);
    return NextResponse.json(
      { error: "Could not use this provider. Please try again." },
      { status: 500 }
    );
  }
}
