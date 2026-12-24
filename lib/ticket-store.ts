"use client";

import { useSyncExternalStore } from "react";
import {
  tickets as sampleTickets,
  type Ticket,
  type TicketPriority,
} from "@/lib/tickets";

let ticketList: Ticket[] = [...sampleTickets];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return ticketList;
}

export function addTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}) {
  const nextId =
    ticketList.reduce((max, ticket) => Math.max(max, ticket.id), 0) + 1;
  const newTicket: Ticket = {
    id: nextId,
    title: input.title.trim(),
    description: input.description.trim(),
    status: "Open",
    priority: input.priority,
  };
  ticketList = [...ticketList, newTicket];
  listeners.forEach((listener) => listener());
  return newTicket;
}

export function useTickets() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
