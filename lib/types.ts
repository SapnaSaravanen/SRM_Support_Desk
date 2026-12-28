export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};
