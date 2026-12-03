import { z } from "zod";

export type BookingMode = "reservation" | "ticket";

export type BookingSearchInput = {
  mode: BookingMode;
  number: string;
  lastName: string;
};

export type FlightSegment = {
  direction: string;
  headerDate: string;
  number: string;
  fromCity: string;
  toCity: string;
  departure: string;
  arrival: string;
};

export type Booking = {
  reference: string;
  status: string;
  from: string;
  to: string;
  dateSummary: string;
  adults: number;
  tripType: string;
  currency: string;
  total: string;
  flights: FlightSegment[];
  passenger: {
    name: string;
    fare: string;
    taxes: string;
    total: string;
    ticketNumber: string;
  };
};

/** Row shape as stored in the bookings table. */
export type BookingRow = {
  reference: string;
  status: string;
  trip_type: string;
  out_departure_city: string;
  out_arrival_city: string;
  out_departure_date: string;
  out_departure_time: string;
  out_arrival_date: string;
  out_arrival_time: string;
  out_airline: string;
  out_flight_number: string;
  ret_departure_city: string | null;
  ret_arrival_city: string | null;
  ret_departure_date: string | null;
  ret_departure_time: string | null;
  ret_arrival_date: string | null;
  ret_arrival_time: string | null;
  ret_airline: string | null;
  ret_flight_number: string | null;
  passenger_name: string;
  ticket_number: string;
  fare: number;
  taxes: number;
  total_amount: number;
  currency: string;
  passenger_count: number;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parseDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  return { weekday: WEEKDAYS[date.getUTCDay()], day: date.getUTCDate(), month: MONTHS[date.getUTCMonth()], year: date.getUTCFullYear() };
}

/** "Myitkyina (MYT)" -> { name: "Myitkyina", code: "MYT" } */
export function splitCity(value: string) {
  const match = value.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (match) return { name: match[1]!.trim(), code: match[2]!.trim().toUpperCase() };
  const name = value.trim();
  return { name, code: name.slice(0, 3).toUpperCase() };
}

export function formatAmount(value: number) {
  return Math.round(Number(value) || 0).toLocaleString("en-US");
}

function segment(direction: string, depCity: string, arrCity: string, depDate: string, depTime: string, arrDate: string, arrTime: string, flightNo: string): FlightSegment {
  const dep = parseDate(depDate);
  const arr = parseDate(arrDate);
  const from = splitCity(depCity).name;
  const to = splitCity(arrCity).name;
  return {
    direction,
    headerDate: `${dep.weekday} ${dep.day} ${dep.month} ${depTime}`,
    number: flightNo,
    fromCity: from,
    toCity: to,
    departure: `${dep.weekday} ${dep.day} ${dep.month} ${dep.year} ${depTime} - ${from}`,
    arrival: `${arr.weekday} ${arr.day} ${arr.month} ${arr.year} ${arrTime} - ${to}`,
  };
}

export function bookingFromRow(row: BookingRow): Booking {
  const isReturn = row.trip_type === "Round Trip" && Boolean(row.ret_departure_date && row.ret_flight_number);
  const flights = [
    segment("Outbound", row.out_departure_city, row.out_arrival_city, row.out_departure_date, row.out_departure_time, row.out_arrival_date, row.out_arrival_time, row.out_flight_number),
  ];
  if (isReturn) {
    flights.push(
      segment("Return", row.ret_departure_city ?? row.out_arrival_city, row.ret_arrival_city ?? row.out_departure_city, row.ret_departure_date!, row.ret_departure_time ?? "", row.ret_arrival_date ?? row.ret_departure_date!, row.ret_arrival_time ?? "", row.ret_flight_number!),
    );
  }
  const out = parseDate(row.out_departure_date);
  let dateSummary = `${out.day} ${out.month} ${out.year}`;
  if (isReturn) {
    const ret = parseDate(row.ret_departure_date!);
    dateSummary += ` - ${ret.day} ${ret.month} ${ret.year}`;
  }
  return {
    reference: row.reference,
    status: row.status,
    from: splitCity(row.out_departure_city).code,
    to: splitCity(row.out_arrival_city).code,
    dateSummary,
    adults: row.passenger_count,
    tripType: isReturn ? "Round trip" : "One way",
    currency: row.currency,
    total: formatAmount(row.total_amount),
    flights,
    passenger: {
      name: row.passenger_name,
      fare: formatAmount(row.fare),
      taxes: formatAmount(row.taxes),
      total: formatAmount(row.total_amount),
      ticketNumber: row.ticket_number,
    },
  };
}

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

