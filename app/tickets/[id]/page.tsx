"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StatusBadge from "@/components/status-badge";
import { useTickets } from "@/lib/ticket-store";

export default function TicketPage() {
  const params = useParams<{ id: string }>();
  const tickets = useTickets();
  const id = typeof params.id === "string" ? params.id : params.id?.[0];
  const ticket = tickets.find((item) => String(item.id) === id);

  if (!ticket) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-semibold text-blue-700">
          Ticket not found
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block text-sm text-blue-700 hover:underline"
        >
          Back to list
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <Link href="/" className="text-sm text-blue-700 hover:underline">
        Back to list
      </Link>

      <h1 className="mt-4 text-3xl font-semibold text-blue-700">
        {ticket.title}
      </h1>

      <div className="mt-4 flex items-center gap-4 text-sm text-gray-700">
        <StatusBadge status={ticket.status} />
        <span>
          Priority: <strong>{ticket.priority}</strong>
        </span>
      </div>

      <p className="mt-6 text-gray-700">{ticket.description}</p>
    </main>
  );
}
