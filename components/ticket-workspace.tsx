"use client";

import { useState } from "react";
import StatusBadge from "@/components/status-badge";
import type {
  Reply,
  Ticket,
  TicketPriority,
  TicketStatus,
  User,
} from "@/lib/types";

const statusOptions: TicketStatus[] = ["Open", "In progress", "Closed"];
const priorityOptions: TicketPriority[] = ["Low", "Medium", "High"];

function formatReplyTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

export default function TicketWorkspace({
  ticket,
  users,
  replies: initialReplies,
}: {
  ticket: Ticket;
  users: User[];
  replies: Reply[];
}) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [assignedTo, setAssignedTo] = useState(
    ticket.assigned_to != null ? String(ticket.assigned_to) : ""
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [replies, setReplies] = useState<Reply[]>(initialReplies);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyWarning, setReplyWarning] = useState("");
  const [replyError, setReplyError] = useState("");

  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [suggestMessage, setSuggestMessage] = useState("");
  const [suggestError, setSuggestError] = useState("");

  async function saveChanges() {
    setSaving(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        error?: unknown;
        ticket?: Ticket;
      } | null;

      if (!response.ok) {
        setSaveError(
          typeof result?.error === "string"
            ? result.error
            : "Could not save ticket. Please try again."
        );
        return;
      }

      if (result?.ticket) {
        setStatus(result.ticket.status);
        setPriority(result.ticket.priority);
        setAssignedTo(
          result.ticket.assigned_to != null
            ? String(result.ticket.assigned_to)
            : ""
        );
      }
      setSaveMessage("Changes saved.");
    } catch {
      setSaveError("Could not save ticket. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function sendReply() {
    setSendingReply(true);
    setReplyMessage("");
    setReplyWarning("");
    setReplyError("");

    try {
      const response = await fetch(`/api/tickets/${ticket.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: replyBody }),
      });
      const result = (await response.json().catch(() => null)) as {
        error?: unknown;
        reply?: Reply;
        emailSent?: boolean;
        warning?: unknown;
      } | null;

      if (!response.ok) {
        setReplyError(
          typeof result?.error === "string"
            ? result.error
            : "Could not save reply. Please try again."
        );
        return;
      }

      if (result?.reply) {
        setReplies((current) => [...current, result.reply as Reply]);
      }
      setReplyBody("");

      if (result?.emailSent === false) {
        setReplyWarning(
          typeof result.warning === "string"
            ? result.warning
            : "Reply saved, but the email could not be sent."
        );
      } else {
        setReplyMessage("Reply saved and email sent.");
      }
    } catch {
      setReplyError("Could not save reply. Please try again.");
    } finally {
      setSendingReply(false);
    }
  }

  async function suggestPriority() {
    setSuggesting(true);
    setSuggestMessage("");
    setSuggestError("");
    setSuggestion(null);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}/suggest`, {
        method: "POST",
      });
      const result = (await response.json().catch(() => null)) as {
        error?: unknown;
        suggestion?: unknown;
      } | null;

      if (!response.ok) {
        setSuggestError(
          typeof result?.error === "string"
            ? result.error
            : "Could not get an AI suggestion. Please try again."
        );
        return;
      }

      if (
        result?.suggestion === "Low" ||
        result?.suggestion === "Medium" ||
        result?.suggestion === "High"
      ) {
        setSuggestion(result.suggestion);
        setSuggestMessage(
          `AI suggests ${result.suggestion}. Click Use to apply it.`
        );
      } else {
        setSuggestError("AI did not give a valid priority. Please try again.");
      }
    } catch {
      setSuggestError("Could not get an AI suggestion. Please try again.");
    } finally {
      setSuggesting(false);
    }
  }

  function useSuggestion() {
    if (!suggestion) return;
    setPriority(suggestion);
    setSuggestMessage(
      `Priority set to ${suggestion}. Click Save changes to save it.`
    );
    setSuggestion(null);
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-4 text-sm text-gray-700">
        <StatusBadge status={status} />
        <span>
          Priority: <strong>{priority}</strong>
        </span>
      </div>

      <section className="mt-8 rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-blue-700">
          Work on this ticket
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="ticket-status"
              className="block text-sm font-medium text-gray-900"
            >
              Status
            </label>
            <select
              id="ticket-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as TicketStatus)
              }
              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ticket-priority"
              className="block text-sm font-medium text-gray-900"
            >
              Priority
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="ticket-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TicketPriority)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                {priorityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={suggestPriority}
                disabled={suggesting}
                className="shrink-0 rounded-lg border border-blue-700 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
              >
                {suggesting ? "Thinking..." : "Suggest"}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="ticket-assigned-to"
              className="block text-sm font-medium text-gray-900"
            >
              Assigned to
            </label>
            <select
              id="ticket-assigned-to"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Nobody</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={saveChanges}
            disabled={saving}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          {saveMessage && (
            <p className="text-sm text-blue-700" role="status">
              {saveMessage}
            </p>
          )}
          {saveError && (
            <p className="text-sm text-red-600" role="alert">
              {saveError}
            </p>
          )}
        </div>

        {(suggestion || suggestMessage || suggestError) && (
          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-gray-800">
            {suggestion && (
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  AI suggested priority: <strong>{suggestion}</strong>
                </span>
                <button
                  type="button"
                  onClick={useSuggestion}
                  className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Use
                </button>
              </div>
            )}
            {suggestMessage && (
              <p className={suggestion ? "mt-2" : ""} role="status">
                {suggestMessage}
              </p>
            )}
            {suggestError && (
              <p className="text-red-600" role="alert">
                {suggestError}
              </p>
            )}
          </div>
        )}
      </section>

      <section className="mt-8 rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-blue-700">Replies</h2>

        <div className="mt-4">
          <label
            htmlFor="ticket-reply"
            className="block text-sm font-medium text-gray-900"
          >
            Add a reply
          </label>
          <textarea
            id="ticket-reply"
            rows={4}
            value={replyBody}
            onChange={(event) => setReplyBody(event.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={sendReply}
              disabled={sendingReply}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {sendingReply ? "Sending..." : "Send"}
            </button>
            {replyMessage && (
              <p className="text-sm text-blue-700" role="status">
                {replyMessage}
              </p>
            )}
            {replyWarning && (
              <p className="text-sm text-red-600" role="alert">
                {replyWarning}
              </p>
            )}
            {replyError && (
              <p className="text-sm text-red-600" role="alert">
                {replyError}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {replies.length === 0 ? (
            <p className="text-sm text-gray-600">No replies yet.</p>
          ) : (
            replies.map((reply) => (
              <article
                key={reply.id}
                className="rounded-lg border border-gray-200 px-4 py-3"
              >
                <p className="whitespace-pre-wrap text-sm text-gray-800">
                  {reply.body}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  {formatReplyTime(reply.created_at)}
                </p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
