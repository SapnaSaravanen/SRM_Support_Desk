import test from "node:test";
import assert from "node:assert/strict";
import { searchTickets } from "./search.ts";
import type { Ticket } from "@/lib/types";

const tickets: Ticket[] = [
  {
    id: 101,
    title: "Computer Lab printer is jammed",
    description: "The printer in the Computer Lab is jammed.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "WiFi not working in the library",
    description: "Students cannot connect to the campus WiFi.",
    status: "Open",
    priority: "Medium",
  },
  {
    id: 103,
    title: "Student portal login fails",
    description: "Students get an error when logging in.",
    status: "Closed",
    priority: "Low",
  },
];

test('searching "lab" finds only the ticket with "Lab" in its title', () => {
  const results = searchTickets(tickets, "lab");

  assert.equal(results.length, 1);
  assert.match(results[0].title, /Lab/);
  assert.equal(results[0].id, 101);
});
