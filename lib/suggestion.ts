import type { TicketPriority } from "@/lib/types";

export function checkSuggestion(data: unknown): TicketPriority | null {
  let value: unknown;

  if (typeof data === "string") {
    value = data;
  } else if (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data)
  ) {
    value = (data as Record<string, unknown>).priority;
  } else {
    return null;
  }

  return value === "Low" || value === "Medium" || value === "High"
    ? value
    : null;
}
