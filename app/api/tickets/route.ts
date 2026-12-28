import { NextResponse } from "next/server";
import { createTicket, getTickets } from "./service";
import { sendTicketRaisedEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/types";

export async function GET() {
  try {
    const tickets = await getTickets();
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("GET /api/tickets failed:", error);
    return NextResponse.json(
      { error: "Could not load tickets. Please try again." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  if (title === "") {
    return NextResponse.json(
      { error: "Please enter a title" },
      { status: 400 }
    );
  }

  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";

  const priority = payload.priority;
  if (
    priority !== "Low" &&
    priority !== "Medium" &&
    priority !== "High"
  ) {
    return NextResponse.json(
      { error: "Please choose a valid priority." },
      { status: 400 }
    );
  }

  try {
    const ticket = await createTicket({
      title,
      description,
      priority: priority as TicketPriority,
    });
    await sendTicketRaisedEmail(ticket);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tickets failed:", error);
    return NextResponse.json(
      { error: "Could not create ticket. Please try again." },
      { status: 500 }
    );
  }
}
