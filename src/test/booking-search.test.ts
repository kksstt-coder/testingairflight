import { describe, expect, it } from "vitest";

import { findDemoBooking, validateBookingSearch } from "@/lib/booking-search";

describe("Booking search", () => {
  it("rejects an empty reservation number and last name", () => {
    const result = validateBookingSearch({ mode: "reservation", number: " ", lastName: "" });

    expect(result.success).toBe(false);
    if (!result.success) expect(Object.keys(result.errors).sort()).toEqual(["lastName", "number"]);
  });

  it("finds the supplied sample booking with O0ZIBD and CHIT", () => {
    const booking = findDemoBooking({ mode: "reservation", number: "O0ZIBD", lastName: "CHIT" });

    expect(booking).toMatchObject({
      reference: "O0ZIBD",
      status: "Issued",
      from: "MYT",
      to: "MDL",
      total: "611,000",
      flight: { number: "ST 813" },
      passenger: { name: "MYO Mr. CHIT" },
    });
  });
});
