import { useEffect, useState } from "react";

import { AdminBookingForm, type BookingRow } from "@/components/admin-booking-form";
import { supabase } from "@/integrations/supabase/client";

export function AdminBookingList() {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const { data, error: err } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
    setLoading(false);
    if (err) return setError("Could not load bookings.");
    setError("");
    setRows((data ?? []) as unknown as BookingRow[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function remove(row: BookingRow) {
    if (!window.confirm(`Delete booking ${String(row["reference"])}?`)) return;
    const { error: err } = await supabase.from("bookings").delete().eq("id", row.id);
    if (err) return setError("Could not delete the booking.");
    void load();
  }

  if (editing) return <AdminBookingForm key={editing.id} booking={editing} onDone={() => { setEditing(null); void load(); }} />;

  const q = query.trim().toUpperCase();
  const shown = q
    ? rows.filter((r) => ["reference", "ticket_number", "passenger_last_name", "passenger_name"].some((k) => String(r[k] ?? "").toUpperCase().includes(q)))
    : rows;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">All Bookings</h2>
        <button type="button" onClick={() => void load()} className="text-sm font-bold underline">Refresh</button>
      </div>
      <input
        aria-label="Search bookings"
        placeholder="Search reference, ticket number or name"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-md border bg-background px-3 py-2"
      />
      {error && <p role="alert" className="rounded-md bg-booking-error/20 p-3 text-sm font-bold">{error}</p>}
      {loading ? <p className="text-sm">Loading...</p> : shown.length === 0 ? <p className="text-sm">No bookings found.</p> : (
        <ul className="space-y-2">
          {shown.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md bg-background p-3 shadow-sm">
              <div className="min-w-0 text-sm">
                <p className="truncate font-bold">{String(r["reference"])} · {String(r["status"])} · {String(r["trip_type"])}</p>
                <p className="truncate">{String(r["passenger_name"])} · {String(r["ticket_number"])}</p>
                <p className="truncate text-muted-foreground">{String(r["out_departure_city"])} → {String(r["out_arrival_city"])} · {String(r["out_departure_date"])}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => setEditing(r)} className="rounded-full border border-foreground bg-brand-lime px-3 py-1 text-sm font-bold">Edit</button>
                <button type="button" onClick={() => void remove(r)} className="rounded-full border border-foreground px-3 py-1 text-sm font-bold">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
