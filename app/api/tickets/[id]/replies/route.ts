import { NextResponse } from "next/server";
import { createReply, getTicket } from "@/app/api/tickets/service";
import { sendTicketAnsweredEmail } from "@/lib/email";

export async function POST(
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

  const replyBody = typeof payload.body === "string" ? payload.body.trim() : "";
  if (replyBody === "") {
    return NextResponse.json(
      { error: "Please enter a reply" },
      { status: 400 }
    );
  }

  try {
    const ticket = await getTicket(ticketId);
    if (!ticket) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404 }
      );
    }

    const reply = await createReply(ticketId, replyBody);

    let emailSent = false;
    try {
      emailSent = await sendTicketAnsweredEmail(ticket.id, reply.body);
    } catch (error) {
      console.error(`Email failed for ticket ${ticket.id} reply:`, error);
    }

    return NextResponse.json(
      {
        reply,
        emailSent,
        warning: emailSent
          ? undefined
          : "Reply saved, but the email could not be sent.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(`POST /api/tickets/${id}/replies failed:`, error);
    return NextResponse.json(
      { error: "Could not save reply. Please try again." },
      { status: 500 }
    );
  }
}
