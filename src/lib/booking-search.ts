import { z } from "zod";

export type BookingMode = "reservation" | "ticket";

export type BookingSearchInput = {
  mode: BookingMode;
  number: string;
  lastName: string;
};

export type Booking = {
  reference: string;
  status: string;
  from: string;
  to: string;
  fromCity: string;
  toCity: string;
  dateSummary: string;
  adults: number;
  tripType: string;
  total: string;
  flight: {
    direction: string;
    headerDate: string;
    number: string;
    departure: string;
    arrival: string;
  };
  passenger: {
    name: string;
    fare: string;
    taxes: string;
    total: string;
    ticketNumber: string;
  };
};

export const demoBooking: Booking = {
  reference: "O0ZIBD",
  status: "Issued",
  from: "MYT",
  to: "MDL",
  fromCity: "Myitkyina",
  toCity: "Mandalay",
  dateSummary: "18 December 2025",
  adults: 1,
  tripType: "One way",
  total: "611,000",
  flight: {
    direction: "Outbound",
    headerDate: "Thu 18 December 12:05",
    number: "ST 813",
    departure: "Thu 18 December 2025 12:05 - Myitkyina",
    arrival: "Thu 18 December 2025 13:15 - Mandalay",
  },
  passenger: {
    name: "MYO Mr. CHIT",
    fare: "470,000",
    taxes: "141,000",
    total: "611,000",
    ticketNumber: "3632416461632",
  },
};

const lastNameSchema = z
  .string()
  .trim()
  .min(1, "Last name is required")
  .max(60, "Last name must be less than 60 characters")
  .regex(/^[A-Za-z][A-Za-z\s'-]*$/, "Last name contains invalid characters");

const reservationSchema = z.object({
  mode: z.literal("reservation"),
  number: z
    .string()
    .trim()
    .min(1, "Reservation number is required")
    .max(6, "Reservation number must be 6 characters")
    .regex(/^[A-Za-z0-9]{6}$/, "Reservation number must be 6 letters or numbers"),
  lastName: lastNameSchema,
});

const ticketSchema = z.object({
  mode: z.literal("ticket"),
  number: z
    .string()
    .trim()
    .min(1, "Ticket number is required")
    .max(13, "Ticket number must be 13 digits")
    .regex(/^\d{13}$/, "Ticket number must be 13 digits"),
  lastName: lastNameSchema,
});

export type BookingSearchErrors = Partial<Record<"number" | "lastName", string>>;

export function validateBookingSearch(input: BookingSearchInput) {
  const schema = input.mode === "reservation" ? reservationSchema : ticketSchema;
  const parsed = schema.safeParse(input);

  if (parsed.success) {
    return {
      success: true as const,
      data: {
        mode: input.mode,
        number: parsed.data.number,
        lastName: parsed.data.lastName,
      },
    };
  }

  const errors: BookingSearchErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if ((field === "number" || field === "lastName") && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false as const, errors };
}

export function findDemoBooking(input: BookingSearchInput): Booking | null {
  const number = input.number.trim().toUpperCase();
  const lastName = input.lastName.trim().toUpperCase();

  if (lastName !== "CHIT") return null;
  if (input.mode === "reservation" && number === demoBooking.reference) return demoBooking;
  if (input.mode === "ticket" && number === demoBooking.passenger.ticketNumber) return demoBooking;
  return null;
}
