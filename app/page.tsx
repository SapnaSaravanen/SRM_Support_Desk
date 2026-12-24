import Link from "next/link";
import TicketList from "@/components/ticket-list";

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
        <Link
          href="/tickets/new"
          className="shrink-0 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          New Ticket
        </Link>
      </div>

      <TicketList />
    </main>
  );
}
