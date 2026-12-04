import { useState } from "react";

import { supabase } from "@/integrations/supabase/client";

type Field = { key: string; label: string; type?: string; placeholder?: string };

const flightFields = (p: "out" | "ret"): Field[] => [
  { key: `${p}_departure_city`, label: "Departure City", placeholder: "Myitkyina (MYT)" },
  { key: `${p}_arrival_city`, label: "Arrival City", placeholder: "Mandalay (MDL)" },
  { key: `${p}_departure_date`, label: "Departure Date", type: "date" },
  { key: `${p}_departure_time`, label: "Departure Time", type: "time" },
  { key: `${p}_arrival_date`, label: "Arrival Date", type: "date" },
  { key: `${p}_arrival_time`, label: "Arrival Time", type: "time" },
  { key: `${p}_airline`, label: "Airline Name", placeholder: "Air Thanlwin" },
  { key: `${p}_flight_number`, label: "Flight Number", placeholder: "ST 813" },
];

const initial: Record<string, string> = {
  reference: "", status: "Issued", trip_type: "One Way", out_airline: "Air Thanlwin", ret_airline: "Air Thanlwin",
  passenger_name: "", passenger_last_name: "", ticket_number: "", fare: "", taxes: "", total_amount: "", currency: "MMK", passenger_count: "1",
};

function Input({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      {field.label}
      <input
        required
        type={field.type ?? "text"}
        placeholder={field.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border bg-background px-3 py-2"
      />
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-md bg-background p-4 shadow-sm">
      <legend className="rounded bg-brand-lime px-2 text-sm font-bold">{title}</legend>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export type BookingRow = Record<string, string | number | null> & { id: string };

function toValues(row: BookingRow): Record<string, string> {
  const out: Record<string, string> = { ...initial };
  for (const [k, val] of Object.entries(row)) if (val !== null && k !== "id") out[k] = String(val);
  return out;
}

export function AdminBookingForm({ booking, onDone }: { booking?: BookingRow; onDone?: () => void } = {}) {
  const [values, setValues] = useState<Record<string, string>>(() => (booking ? toValues(booking) : initial));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (key: string) => (v: string) => setValues((cur) => ({ ...cur, [key]: v }));
  const v = (key: string) => values[key] ?? "";
  const roundTrip = v("trip_type") === "Round Trip";

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (!/^[A-Za-z0-9]{6}$/.test(v("reference").trim())) return setMessage({ ok: false, text: "Booking Reference must be 6 letters or numbers." });
    if (!/^\d{13}$/.test(v("ticket_number").trim())) return setMessage({ ok: false, text: "Ticket Number must be 13 digits." });
    const num = (k: string) => Number(v(k).replace(/,/g, "")) || 0;
    const ret = (k: string) => (roundTrip ? v(k).trim() || null : null);
    setSaving(true);
    const payload = {
      reference: v("reference").trim().toUpperCase(),
      status: v("status"),
      trip_type: v("trip_type"),
      out_departure_city: v("out_departure_city").trim(),
      out_arrival_city: v("out_arrival_city").trim(),
      out_departure_date: v("out_departure_date"),
      out_departure_time: v("out_departure_time"),
      out_arrival_date: v("out_arrival_date"),
      out_arrival_time: v("out_arrival_time"),
      out_airline: v("out_airline").trim(),
      out_flight_number: v("out_flight_number").trim().toUpperCase(),
      ret_departure_city: ret("ret_departure_city"),
      ret_arrival_city: ret("ret_arrival_city"),
      ret_departure_date: ret("ret_departure_date"),
      ret_departure_time: ret("ret_departure_time"),
      ret_arrival_date: ret("ret_arrival_date"),
      ret_arrival_time: ret("ret_arrival_time"),
      ret_airline: ret("ret_airline"),
      ret_flight_number: roundTrip ? v("ret_flight_number").trim().toUpperCase() : null,
      passenger_name: v("passenger_name").trim(),
      passenger_last_name: v("passenger_last_name").trim().toUpperCase(),
      ticket_number: v("ticket_number").trim(),
      fare: num("fare"),
      taxes: num("taxes"),
      total_amount: num("total_amount"),
      currency: v("currency").trim().toUpperCase() || "MMK",
      passenger_count: Math.max(1, Math.round(num("passenger_count"))),
    };
    const { error } = booking
      ? await supabase.from("bookings").update(payload).eq("id", booking.id)
      : await supabase.from("bookings").insert(payload);
    setSaving(false);
    if (error) {
      const duplicate = error.code === "23505";
      return setMessage({ ok: false, text: duplicate ? "This Booking Reference or Ticket Number already exists." : "Could not save the booking. Please check the fields." });
    }
    setMessage({ ok: true, text: `Booking ${v("reference").trim().toUpperCase()} ${booking ? "updated" : "saved"}.` });
    if (booking) return onDone?.();
    setValues(initial);
  }

  return (
    <form onSubmit={(e) => void save(e)} className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{booking ? "Edit Booking" : "Add Booking"}</h1>
        {booking && <button type="button" onClick={onDone} className="text-sm font-bold underline">Cancel</button>}
      </div>
      <Section title="Booking">
        <Input field={{ key: "reference", label: "Booking Reference", placeholder: "O0ZIBD" }} value={v("reference")} onChange={set("reference")} />
        <label className="block text-sm">
          Booking Status
          <select value={v("status")} onChange={(e) => set("status")(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2">
            <option>Issued</option><option>Pending</option><option>Cancelled</option>
          </select>
        </label>
        <label className="block text-sm">
          Trip Type
          <select value={v("trip_type")} onChange={(e) => set("trip_type")(e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2">
            <option>One Way</option><option>Round Trip</option>
          </select>
        </label>
        <Input field={{ key: "passenger_count", label: "Number of Passengers", type: "number" }} value={v("passenger_count")} onChange={set("passenger_count")} />
      </Section>
      <Section title="Outbound Flight Details">
        {flightFields("out").map((f) => <Input key={f.key} field={f} value={v(f.key)} onChange={set(f.key)} />)}
      </Section>
      {roundTrip && (
        <Section title="Return Flight Details">
          {flightFields("ret").map((f) => <Input key={f.key} field={f} value={v(f.key)} onChange={set(f.key)} />)}
        </Section>
      )}
      <Section title="Passenger Details">
        <Input field={{ key: "passenger_name", label: "Passenger Full Name", placeholder: "MYO Mr. CHIT" }} value={v("passenger_name")} onChange={set("passenger_name")} />
        <Input field={{ key: "passenger_last_name", label: "Passenger Last Name", placeholder: "CHIT" }} value={v("passenger_last_name")} onChange={set("passenger_last_name")} />
        <Input field={{ key: "ticket_number", label: "Ticket Number", placeholder: "3632416461632" }} value={v("ticket_number")} onChange={set("ticket_number")} />
      </Section>
      <Section title="Pricing">
        <Input field={{ key: "fare", label: "Fare", placeholder: "470000" }} value={v("fare")} onChange={set("fare")} />
        <Input field={{ key: "taxes", label: "Taxes", placeholder: "141000" }} value={v("taxes")} onChange={set("taxes")} />
        <Input field={{ key: "total_amount", label: "Total Amount", placeholder: "611000" }} value={v("total_amount")} onChange={set("total_amount")} />
        <Input field={{ key: "currency", label: "Currency" }} value={v("currency")} onChange={set("currency")} />
      </Section>
      {message && (
        <p role="alert" className={`rounded-md p-3 text-sm font-bold ${message.ok ? "bg-brand-lime" : "bg-booking-error/20"}`}>{message.text}</p>
      )}
      <button type="submit" disabled={saving} className="w-full rounded-full border border-foreground bg-brand-magenta py-3 font-bold disabled:opacity-70">
        {saving ? "Saving..." : booking ? "Update Booking" : "Save Booking"}
      </button>
    </form>
  );
}
