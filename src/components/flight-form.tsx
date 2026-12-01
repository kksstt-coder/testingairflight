import { useState } from "react";
import { ArrowLeftRight, CalendarDays, ChevronDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function Airports({ leg }: { leg: number }) {
  return (
    <div className="relative grid h-16 grid-cols-2 border border-input bg-background">
      {(["Departure", "Arrival"] as const).map((label) => (
        <label key={label} className={`min-w-0 px-2.5 py-1.5 ${label === "Arrival" ? "border-l pl-5" : ""}`}>
          <span className="block text-xs text-flight-label">{label}</span>
          <input aria-label={`${label} ${leg}`} placeholder="Airport or country" className="mt-1.5 w-full min-w-0 bg-transparent text-base text-flight-ink outline-hidden placeholder:text-flight-placeholder" />
        </label>
      ))}
      <span className="absolute bottom-1.5 left-1/2 flex size-7 -translate-x-1/2 items-center justify-center rounded-full bg-brand-lime/50 text-flight-placeholder">
        <ArrowLeftRight className="size-5" />
      </span>
    </div>
  );
}

function DateField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-2.5 py-1.5">
      <p className="text-xs text-flight-date-label">{label}</p>
      <div className="mt-1.5 flex items-center justify-between gap-1">
        <span className={`text-base ${value === "DD/MM/YYYY" ? "text-flight-placeholder" : "font-bold"}`}>{value}</span>
        <CalendarDays className="size-4 shrink-0" />
      </div>
    </div>
  );
}

export function FlightForm() {
  const [trip, setTrip] = useState("One way");
  return (
    <div className={`rounded-b-md rounded-tr-md bg-brand-lime px-4 pt-4 text-flight-ink shadow-md ${trip === "Multi city" ? "pb-6" : "pb-2.5"}`}>
      <div className="mb-6 flex justify-center gap-2.5">
        {["One way", "Round trip", "Multi city"].map((type) => (
          <Button key={type} type="button" aria-pressed={trip === type} onClick={() => setTrip(type)} className="h-6 rounded-md bg-brand-magenta px-3 text-xs font-normal text-flight-ink shadow-none hover:bg-brand-magenta/90">
            {type}
          </Button>
        ))}
      </div>
      <div className={trip === "Multi city" ? "space-y-1.5" : "space-y-2.5"}>
        <Airports leg={1} />
        <div className="grid h-[61px] grid-cols-2 border border-input bg-background">
          <DateField label="Outbound" value="01/12/2026" />
          {trip === "Round trip" && <DateField label="Return" value="08/12/2026" />}
        </div>
        {trip === "Multi city" && (
          <>
            <Airports leg={2} />
            <div className="grid h-[61px] grid-cols-2 border border-input bg-background">
              <DateField label="Outbound" value="DD/MM/YYYY" />
              <div className="flex items-end justify-center pb-2">
                <Button type="button" variant="ghost" className="h-7 gap-2 px-2 text-xs font-bold text-flight-ink [&_svg]:size-5">Delete <Trash2 className="fill-current" /></Button>
              </div>
            </div>
          </>
        )}
        <div className="h-16 border border-input bg-background px-2.5 py-1.5">
          <p className="text-xs text-flight-label">1 Adult, 0 Infant, 0 Children</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-base">1 passenger</span>
            <ChevronDown className="size-5" strokeWidth={3} />
          </div>
        </div>
      </div>
      <Button type="button" className={`h-9 w-full rounded-full border border-flight-ink bg-brand-magenta text-base font-bold text-flight-ink shadow-none hover:bg-brand-magenta/90 ${trip === "Multi city" ? "mt-4" : "mt-2.5"}`}>Search</Button>
    </div>
  );
}