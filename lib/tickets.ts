export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};

export const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in the library",
    description:
      "Students cannot connect to the campus WiFi on the second floor of the library.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Computer Lab printer is jammed",
    description:
      "The printer in the Computer Lab keeps jamming and will not print any documents.",
    status: "In progress",
    priority: "Medium",
  },
  {
    id: 103,
    title: "Projector not turning on in Lab 3",
    description:
      "The ceiling projector in Lab 3 does not turn on when using the remote or wall switch.",
    status: "Open",
    priority: "High",
  },
  {
    id: 104,
    title: "Student portal login fails",
    description:
      "Students get an error message when trying to log in to the student portal.",
    status: "In progress",
    priority: "Medium",
  },
  {
    id: 105,
    title: "Air conditioning broken in Room 204",
    description:
      "The air conditioning unit in Room 204 is not cooling and makes a loud noise.",
    status: "Closed",
    priority: "Low",
  },
];
