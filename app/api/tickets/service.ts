import { getSupabase } from "./supabase";
import type { Ticket, TicketPriority } from "@/lib/types";

const ticketColumns = "id, title, description, status, priority";

export async function getTickets(): Promise<Ticket[]> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .select(ticketColumns)
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Failed to load tickets: ${error.message}`);
  }

  return (data ?? []) as Ticket[];
}

export async function getTicket(id: number): Promise<Ticket | null> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .select(ticketColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load ticket ${id}: ${error.message}`);
  }

  return (data as Ticket | null) ?? null;
}

export async function createTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}): Promise<Ticket> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .insert({
      title: input.title,
      description: input.description,
      status: "Open",
      priority: input.priority,
    })
    .select(ticketColumns)
    .single();

  if (error) {
    throw new Error(`Failed to create ticket: ${error.message}`);
  }

  return data as Ticket;
}
