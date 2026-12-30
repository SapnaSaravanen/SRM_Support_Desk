import Link from "next/link";
import { Suspense } from "react";
import TicketWorkspace from "@/components/ticket-workspace";
import {
  getReplies,
  getTicket,
  getUsers,
} from "@/app/api/tickets/service";
import type { Reply, Ticket, User } from "@/lib/types";

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl px-6 py-12">
          <p className="text-sm text-gray-600">Loading ticket...</p>
        </main>
      }
    >
      <TicketDetails params={params} />
    </Suspense>
  );
}

async function TicketDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticketId = Number(id);
  let ticket: Ticket | null = null;
  let users: User[] = [];
  let replies: Reply[] = [];
  let loadError = "";

  if (Number.isInteger(ticketId) && ticketId > 0 && String(ticketId) === id) {
    try {
      ticket = await getTicket(ticketId);
      if (ticket) {
        [users, replies] = await Promise.all([
          getUsers(),
          getReplies(ticketId),
        ]);
      }
    } catch (error) {
      console.error(`Failed to load ticket ${id}:`, error);
      loadError = "Could not load ticket. Please try again.";
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-semibold text-blue-700">{loadError}</h1>
        <Link
          href="/"
          className="mt-6 inline-block text-sm text-blue-700 hover:underline"
        >
          Back to list
        </Link>
      </main>
    );
  }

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

      <p className="mt-6 text-gray-700">{ticket.description}</p>

      <TicketWorkspace ticket={ticket} users={users} replies={replies} />
    </main>
  );
}
