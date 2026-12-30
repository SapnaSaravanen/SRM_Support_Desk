import type { Ticket } from "@/lib/types";

export function searchTickets(tickets: Ticket[], query: string): Ticket[] {
  const search = query.trim().toLowerCase();
  return tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(search)
  );
}
