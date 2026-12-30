export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to?: number | null;
};

export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};

export type User = {
  id: number;
  name: string;
};

export type AiProviderPublic = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

export type AiProviderRow = AiProviderPublic & {
  address: string;
  secret: string;
};
