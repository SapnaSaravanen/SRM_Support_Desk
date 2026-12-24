"use client";

import Link from "next/link";
import { useState } from "react";
import StatusBadge from "@/components/status-badge";
import { useTickets } from "@/lib/ticket-store";
import type { TicketStatus } from "@/lib/tickets";

type StatusFilter = "All" | TicketStatus;

const statusOptions: StatusFilter[] = ["All", "Open", "In progress", "Closed"];

export default function TicketList() {
  const tickets = useTickets();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const query = search.trim().toLowerCase();
  const filtered = tickets.filter((ticket) => {
    const matchesTitle = ticket.title.toLowerCase().includes(query);
    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;
    return matchesTitle && matchesStatus;
  });

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
          aria-label="Search tickets by title"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          aria-label="Filter tickets by status"
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none sm:w-48"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-gray-600">
          No tickets match your search
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full border-collapse text-left">
            <thead className="bg-blue-50 text-sm text-blue-800">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filtered.map((ticket) => (
                <tr key={ticket.id} className="border-t border-gray-200">
                  <td className="px-4 py-3 text-gray-700">{ticket.id}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-blue-700 hover:underline"
                    >
                      {ticket.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-700">{ticket.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
