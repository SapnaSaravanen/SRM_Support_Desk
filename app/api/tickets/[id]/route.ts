import { NextResponse } from "next/server";
import {
  getUserById,
  updateTicket,
} from "@/app/api/tickets/service";
import type { TicketPriority, TicketStatus } from "@/lib/types";

const validStatuses: TicketStatus[] = ["Open", "In progress", "Closed"];
const validPriorities: TicketPriority[] = ["Low", "Medium", "High"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isInteger(ticketId) || ticketId <= 0 || String(ticketId) !== id) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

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

  const status = payload.status;
  if (!validStatuses.includes(status as TicketStatus)) {
    return NextResponse.json(
      { error: "Please choose a valid status." },
      { status: 400 }
    );
  }

  const priority = payload.priority;
  if (!validPriorities.includes(priority as TicketPriority)) {
    return NextResponse.json(
      { error: "Please choose a valid priority." },
      { status: 400 }
    );
  }

  const rawAssignedTo = payload.assigned_to;
  let assignedTo: number | null;
  if (rawAssignedTo === null) {
    assignedTo = null;
  } else if (
    typeof rawAssignedTo === "number" &&
    Number.isInteger(rawAssignedTo) &&
    rawAssignedTo > 0
  ) {
    assignedTo = rawAssignedTo;
  } else {
    return NextResponse.json(
      { error: "Please choose a valid person." },
      { status: 400 }
    );
  }

  try {
    if (assignedTo !== null) {
      const user = await getUserById(assignedTo);
      if (!user) {
        return NextResponse.json(
          { error: "Please choose a valid person." },
          { status: 400 }
        );
      }
    }

    const ticket = await updateTicket(ticketId, {
      status: status as TicketStatus,
      priority: priority as TicketPriority,
      assigned_to: assignedTo,
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error(`PATCH /api/tickets/${id} failed:`, error);
    return NextResponse.json(
      { error: "Could not save ticket. Please try again." },
      { status: 500 }
    );
  }
}
