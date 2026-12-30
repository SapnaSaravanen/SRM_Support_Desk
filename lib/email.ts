import nodemailer from "nodemailer";
import type { Ticket } from "@/lib/types";

function getEmailConfig() {
  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user) throw new Error("Missing GMAIL_USER environment variable");
  if (!password) {
    throw new Error("Missing GMAIL_APP_PASSWORD environment variable");
  }
  if (!notifyEmail) {
    throw new Error("Missing NOTIFY_EMAIL environment variable");
  }

  return { user, password, notifyEmail };
}

function safeErrorMessage(error: unknown) {
  const password = process.env.GMAIL_APP_PASSWORD;
  let message = error instanceof Error ? error.message : String(error);
  if (password) {
    message = message.split(password).join("[redacted]");
  }
  return message;
}

async function sendEmail(subject: string, text: string): Promise<boolean> {
  try {
    const { user, password, notifyEmail } = getEmailConfig();
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user,
        pass: password,
      },
    });

    await transporter.sendMail({
      from: user,
      to: notifyEmail,
      subject,
      text,
    });
    return true;
  } catch (error) {
    console.error(`Email failed for "${subject}": ${safeErrorMessage(error)}`);
    return false;
  }
}

export async function sendTicketRaisedEmail(ticket: Ticket) {
  const body = [
    `Title: ${ticket.title}`,
    `Priority: ${ticket.priority}`,
    `Description: ${ticket.description}`,
  ].join("\n");

  await sendEmail(`Ticket ${ticket.id} raised`, body);
}

export async function sendTicketAnsweredEmail(
  ticketId: number,
  reply: string
): Promise<boolean> {
  return sendEmail(`Ticket ${ticketId} answered`, reply);
}
