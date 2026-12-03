import { Bookmark, ChevronDown, List, Pencil, Plane, Printer, Send, UserRound } from "lucide-react";

import type { Booking } from "@/lib/booking-search";

function shareBooking(booking: Booking) {
  const text = `Air Thanlwin booking ${booking.reference}: ${booking.from} to ${booking.to}, ${booking.dateSummary}. Total ${booking.currency} ${booking.total}.`;
  if (navigator.share) {
    void navigator.share({ title: `Booking ${booking.reference}`, text });
    return;
  }
  window.location.href = `mailto:?subject=${encodeURIComponent(`Air Thanlwin booking ${booking.reference}`)}&body=${encodeURIComponent(text)}`;
}

export function BookingResult({ booking }: { booking: Booking }) {
  return (
    <section aria-label="Booking result" className="mt-8 scroll-mt-6">
      <div className="rounded-xl bg-booking-summary px-4 pb-7 pt-6 text-center shadow-md">
        <h2 className="text-2xl font-bold">Booking reference</h2>
        <div className="mt-2 flex items-center justify-center gap-3">
          <p className="text-3xl font-bold tracking-wide">{booking.reference}</p>
          <span className="rounded-full bg-booking-status px-4 py-0.5 text-xl font-medium text-booking-status-foreground">
            {booking.status}
          </span>
        </div>
        <p className="mt-1 flex items-center justify-center gap-1 text-xl font-bold">
          {booking.from}
          <Plane aria-hidden="true" className="size-6 rotate-45 fill-brand-lime text-brand-lime" />
          {booking.to}
        </p>
        <p className="mt-1 text-sm font-medium">
          {booking.dateSummary} | {booking.adults} Adult(s) | {booking.tripType}
        </p>
        <p className="mt-6 text-2xl font-bold">BOOKING TOTAL AMOUNT</p>
        <p className="mt-1 flex items-baseline justify-center gap-1 font-bold">
          <span className="text-xl">{booking.currency}</span>
          <span className="text-4xl tracking-tight">{booking.total}</span>
        </p>
        <div className="mt-10 flex items-center justify-around">
          <a href="#booking-flight-details" aria-label="View flight details" className="p-2">
            <List className="size-7 fill-current" />
          </a>
          <button type="button" aria-label="Print booking" onClick={() => window.print()} className="p-2">
            <Printer className="size-7 fill-current" />
          </button>
          <button type="button" aria-label="Share booking" onClick={() => shareBooking(booking)} className="p-2">
            <Send className="size-7 fill-current" />
          </button>
        </div>
      </div>

      <div className="mx-auto -mt-1 w-2/3 rounded-b-xl bg-booking-summary px-3 pb-4 pt-7 text-center shadow-md">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-4 py-2 text-sm font-bold whitespace-nowrap"
          onClick={() => document.getElementById("booking-flight-details")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          <Pencil className="size-4 fill-current" />
          Manage booking
          <ChevronDown className="size-4 fill-current" />
        </button>
      </div>

      <article id="booking-flight-details" className="mt-7 scroll-mt-6 border border-input bg-background shadow-md">
        {booking.flights.map((flight) => (
          <div key={flight.direction}>
        <header className="bg-booking-flight px-2.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="border-2 border-foreground px-1.5 text-sm font-medium text-brand-lime">{flight.direction}</span>
            <span className="text-right text-sm">{flight.headerDate}</span>
          </div>
          <div className="mt-5 grid grid-cols-3 items-center gap-2 font-bold">
            <span>{flight.fromCity}</span>
            <Plane aria-label="Flight" className="mx-auto size-7 rotate-45 fill-current" />
            <span className="text-right">{flight.toCity}</span>
          </div>
        </header>

        <div className="relative bg-booking-flight-details px-3 pb-5 pt-10">
          <span className="absolute right-0 top-0 rounded-bl-lg bg-booking-status px-3 py-1.5 text-xs font-medium text-booking-status-foreground">
            {booking.status}
          </span>
          <div className="grid grid-cols-[60px_minmax(0,1fr)] items-start gap-2">
            <p className="pt-0.5 text-xl font-bold whitespace-nowrap">{flight.number}</p>
            <div className="space-y-1 text-[11px] leading-snug font-bold sm:text-sm">
              <p>{flight.departure}</p>
              <p>{flight.arrival}</p>
            </div>
          </div>
        </div>
          </div>
        ))}

        <div className="px-3 py-5">
          <p className="flex items-center gap-2 text-base font-bold">
            <UserRound aria-hidden="true" className="size-7" strokeWidth={2.5} />
            {booking.passenger.name}
          </p>
          <div className="mt-5 grid grid-cols-3 gap-1 text-center">
            {[
              { amount: booking.passenger.fare, label: "FARE", color: "text-booking-fare" },
              { amount: booking.passenger.taxes, label: "TAXES", color: "text-booking-taxes" },
              { amount: booking.passenger.total, label: "Total incl. taxes", color: "text-foreground" },
            ].map((item) => (
              <div key={item.label} className={item.color}>
                <p className="whitespace-nowrap">
                  <span className="align-top text-[10px]">{booking.currency}</span>
                  <span className="text-lg font-medium tracking-tight sm:text-xl">{item.amount}</span>
                </p>
                <p className="mt-1 text-[10px] sm:text-xs">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm font-bold">
            <Bookmark aria-hidden="true" className="size-6" strokeWidth={2.5} />
            {booking.passenger.ticketNumber}
          </p>
        </div>
      </article>
    </section>
  );
}
