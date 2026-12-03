import { describe, expect, it } from "vitest";

import { bookingFromRow, validateBookingSearch, type BookingRow } from "@/lib/booking-search";

describe("Booking search", () => {
  it("rejects an empty reservation number and last name", () => {
    const result = validateBookingSearch({ mode: "reservation", number: " ", lastName: "" });

    expect(result.success).toBe(false);
    if (!result.success) expect(Object.keys(result.errors).sort()).toEqual(["lastName", "number"]);
  });

  const row: BookingRow = {
    reference: "O0ZIBD", status: "Issued", trip_type: "One Way",
    out_departure_city: "Myitkyina (MYT)", out_arrival_city: "Mandalay (MDL)",
    out_departure_date: "2025-12-18", out_departure_time: "12:05", out_arrival_date: "2025-12-18", out_arrival_time: "13:15",
    out_airline: "Air Thanlwin", out_flight_number: "ST 813",
    ret_departure_city: null, ret_arrival_city: null, ret_departure_date: null, ret_departure_time: null,
    ret_arrival_date: null, ret_arrival_time: null, ret_airline: null, ret_flight_number: null,
    passenger_name: "MYO Mr. CHIT", ticket_number: "3632416461632",
    fare: 470000, taxes: 141000, total_amount: 611000, currency: "MMK", passenger_count: 1,
  };

  it("shows a saved one-way booking like the result screen", () => {
    expect(bookingFromRow(row)).toMatchObject({
      reference: "O0ZIBD", from: "MYT", to: "MDL", total: "611,000", tripType: "One way",
      flights: [{ number: "ST 813", headerDate: "Thu 18 December 12:05", fromCity: "Myitkyina" }],
    });
  });

  it("adds a return flight card for round trips", () => {
    const booking = bookingFromRow({
      ...row, trip_type: "Round Trip", ret_departure_city: "Mandalay (MDL)", ret_arrival_city: "Myitkyina (MYT)",
      ret_departure_date: "2025-12-22", ret_departure_time: "09:00", ret_arrival_date: "2025-12-22", ret_arrival_time: "10:10", ret_flight_number: "ST 814",
    });
    expect(booking.flights.map((f) => f.direction)).toEqual(["Outbound", "Return"]);
    expect(booking.tripType).toBe("Round trip");
  });
});
