import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { BookingResult } from "@/components/booking-result";
import {
  findDemoBooking,
  validateBookingSearch,
  type Booking,
  type BookingMode,
  type BookingSearchErrors,
} from "@/lib/booking-search";

function FieldError({ id, message, onDismiss }: { id: string; message: string; onDismiss: () => void }) {
  return (
    <div
      id={id}
      role="alert"
      className="relative mt-3 rounded-lg bg-booking-error px-3 py-3 pr-8 text-sm leading-snug font-bold text-booking-error-foreground before:absolute before:-top-2 before:left-1/2 before:size-0 before:-translate-x-1/2 before:border-x-8 before:border-b-8 before:border-x-transparent before:border-b-booking-error"
    >
      {message}
      <button type="button" aria-label={`Dismiss ${message}`} onClick={onDismiss} className="absolute top-2 right-2 p-0.5">
        <X className="size-4" />
      </button>
    </div>
  );
}

export function BookingSearch() {
  const [mode, setMode] = useState<BookingMode>("reservation");
  const [number, setNumber] = useState("");
  const [lastName, setLastName] = useState("");
  const [errors, setErrors] = useState<BookingSearchErrors>({});
  const [booking, setBooking] = useState<Booking | null>(null);
  const [notFound, setNotFound] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (booking) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [booking]);

  function changeMode(nextMode: BookingMode) {
    setMode(nextMode);
    setNumber("");
    setErrors({});
    setBooking(null);
    setNotFound(false);
  }

  function clearError(field: "number" | "lastName") {
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function updateNumber(value: string) {
    setNumber(value);
    clearError("number");
    setBooking(null);
    setNotFound(false);
  }

  function updateLastName(value: string) {
    setLastName(value);
    clearError("lastName");
    setBooking(null);
    setNotFound(false);
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = validateBookingSearch({ mode, number, lastName });
    if (!parsed.success) {
      setErrors(parsed.errors);
      setBooking(null);
      setNotFound(false);
      return;
    }

    setErrors({});
    const found = findDemoBooking(parsed.data);
    setBooking(found);
    setNotFound(!found);
  }

  const numberLabel = mode === "reservation" ? "Reservation number" : "Ticket Number";
  const numberPlaceholder = mode === "reservation" ? "00123A" : "0123456789123";

  return (
    <>
      <form noValidate onSubmit={submitSearch} className="space-y-4 rounded-b-md rounded-tl-md bg-muted px-4 py-5 shadow-md">
        <div className="flex justify-center gap-3">
          {([
            ["reservation", "Reservation number"],
            ["ticket", "Ticket Number"],
          ] as const).map(([key, text]) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => changeMode(key)}
              className={`rounded-md border px-3 py-1 text-xs ${mode === key ? "border-muted-foreground bg-muted-foreground text-background" : "border-muted-foreground text-muted-foreground"}`}
            >
              {text}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 items-start bg-background">
          <label className={`min-w-0 bg-background p-3 ${errors.number ? "border-4 border-booking-error" : "border-r"}`}>
            <span className="block truncate text-xs text-muted-foreground">{numberLabel}</span>
            <input
              aria-label={numberLabel}
              aria-invalid={Boolean(errors.number)}
              aria-describedby={errors.number ? "number-error" : undefined}
              value={number}
              onChange={(event) => updateNumber(event.target.value)}
              maxLength={mode === "reservation" ? 6 : 13}
              autoCapitalize="characters"
              autoComplete="off"
              placeholder={numberPlaceholder}
              className="mt-1 w-full min-w-0 bg-transparent text-sm outline-hidden"
            />
            {errors.number && (
              <FieldError
                id="number-error"
                message={errors.number}
                onDismiss={() => clearError("number")}
              />
            )}
          </label>
          <label className={`min-w-0 bg-background p-3 ${errors.lastName ? "border-4 border-booking-error" : ""}`}>
            <span className="block text-xs text-muted-foreground">Last name</span>
            <input
              aria-label="Last name"
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={errors.lastName ? "last-name-error" : undefined}
              value={lastName}
              onChange={(event) => updateLastName(event.target.value)}
              maxLength={60}
              autoCapitalize="characters"
              autoComplete="family-name"
              placeholder="NAME"
              className="mt-1 w-full min-w-0 bg-transparent text-sm outline-hidden"
            />
            {errors.lastName && (
              <FieldError
                id="last-name-error"
                message={errors.lastName}
                onDismiss={() => clearError("lastName")}
              />
            )}
          </label>
        </div>

        <button type="submit" className="w-full rounded-full border border-foreground bg-brand-magenta py-2 font-bold">
          Search
        </button>
        {notFound && (
          <p role="alert" className="rounded-md border border-booking-error bg-booking-error/20 px-3 py-2 text-center text-sm">
            No booking was found for those details.
          </p>
        )}
      </form>
      {booking && (
        <div ref={resultRef} className="scroll-mt-6">
          <BookingResult booking={booking} />
        </div>
      )}
    </>
  );
}
