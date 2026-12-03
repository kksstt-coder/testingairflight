import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";

import { BookingResult } from "@/components/booking-result";
import logo from "@/assets/logo.png.asset.json";
import { lookupBooking } from "@/lib/booking.functions";

const bookingResultSearchSchema = z.object({
  mode: fallback(z.string(), "reservation").default("reservation"),
  number: fallback(z.string(), "").default(""),
  lastName: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/booking-result")({
  validateSearch: zodValidator(bookingResultSearchSchema),
  loaderDeps: ({ search }) => ({
    mode: search["mode"],
    number: search["number"],
    lastName: search["lastName"],
  }),
  loader: ({ deps }) => {
    const mode = deps.mode === "ticket" ? ("ticket" as const) : ("reservation" as const);
    if (!deps.number.trim() || !deps.lastName.trim()) return null;
    return lookupBooking({ data: { mode, number: deps.number, lastName: deps.lastName } }).catch(() => null);
  },
  head: () => ({
    meta: [
      { title: "Your Booking Result — Air Thanlwin" },
      { name: "description", content: "View your Air Thanlwin booking, flight and passenger details." },
      { property: "og:title", content: "Your Booking Result — Air Thanlwin" },
      { property: "og:description", content: "View your Air Thanlwin booking, flight and passenger details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingResultPage,
});

function BookingResultPage() {
  const booking = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-11 items-center justify-center border-b border-booking-header-border bg-linear-to-b from-background to-booking-header">
        <img
          src={logo.url}
          alt="Air Thanlwin — Safe Wings to Fly"
          width={362}
          height={90}
          className="h-9 w-auto max-w-full object-contain"
        />
      </header>
    <main className="px-4 py-4 md:px-10">
      <div className="mx-auto max-w-md">
        {booking ? (
          <BookingResult booking={booking} />
        ) : (
          <section className="rounded-xl border border-booking-error bg-booking-error/20 px-6 py-10 text-center">
            <h1 className="text-2xl font-bold">Booking not found</h1>
            <p className="mt-3 text-sm text-muted-foreground">Check your reservation number and last name, then search again.</p>
            <Link to="/" className="mt-6 inline-flex rounded-full bg-brand-magenta px-6 py-2 font-bold">
              Back to Your Booking
            </Link>
          </section>
        )}
      </div>
    </main>
    </div>
  );
}
