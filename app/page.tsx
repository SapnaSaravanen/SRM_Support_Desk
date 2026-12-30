import Link from "next/link";
import { Suspense } from "react";
import TicketList from "@/components/ticket-list";
import { getTickets } from "@/app/api/tickets/service";
import type { Ticket } from "@/lib/types";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-blue-700">Support Desk</h1>
          <p className="mt-2 text-gray-600">
            Report problems with campus WiFi, labs, and facilities so staff can
            fix them.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/settings"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            AI Settings
          </Link>
          <Link
            href="/tickets/new"
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            New Ticket
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <p className="mt-8 text-sm text-gray-600">Loading tickets...</p>
        }
      >
        <TicketListSection />
      </Suspense>
    </main>
  );
}

async function TicketListSection() {
  let tickets: Ticket[] = [];
  let loadError = "";

  try {
    tickets = await getTickets();
  } catch (error) {
    console.error("Failed to load tickets on home page:", error);
    loadError = "Could not load tickets. Please try again.";
  }

  if (loadError) {
    return (
      <p className="mt-8 rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700">
        {loadError}
      </p>
    );
  }

  return <TicketList tickets={tickets} />;
}
