import { getSupabase } from "./supabase";
import type {
  Reply,
  Ticket,
  TicketPriority,
  TicketStatus,
  User,
} from "@/lib/types";

const ticketColumns = "id, title, description, status, priority, assigned_to";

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

export async function updateTicket(
  ticketId: number,
  input: {
    status: TicketStatus;
    priority: TicketPriority;
    assigned_to: number | null;
  }
): Promise<Ticket | null> {
  const { data, error } = await getSupabase()
    .from("tickets")
    .update({
      status: input.status,
      priority: input.priority,
      assigned_to: input.assigned_to,
    })
    .eq("id", ticketId)
    .select(ticketColumns)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update ticket ${ticketId}: ${error.message}`);
  }

  return (data as Ticket | null) ?? null;
}

export async function getUsers(): Promise<User[]> {
  const { data, error } = await getSupabase()
    .from("users")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load users: ${error.message}`);
  }

  return (data ?? []) as User[];
}

export async function getUserById(id: number): Promise<User | null> {
  const { data, error } = await getSupabase()
    .from("users")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load user ${id}: ${error.message}`);
  }

  return (data as User | null) ?? null;
}

export async function getReplies(ticketId: number): Promise<Reply[]> {
  const { data, error } = await getSupabase()
    .from("replies")
    .select("id, ticket_id, body, created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Failed to load replies for ticket ${ticketId}: ${error.message}`);
  }

  return (data ?? []) as Reply[];
}

export async function createReply(
  ticketId: number,
  body: string
): Promise<Reply> {
  const { data, error } = await getSupabase()
    .from("replies")
    .insert({
      ticket_id: ticketId,
      body,
    })
    .select("id, ticket_id, body, created_at")
    .single();

  if (error) {
    throw new Error(
      `Failed to create reply for ticket ${ticketId}: ${error.message}`
    );
  }

  return data as Reply;
}
