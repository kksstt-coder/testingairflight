import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plane, Settings, ArrowLeftRight, CalendarDays, ChevronDown, Menu } from "lucide-react";
import logo from "@/assets/logo.png.asset.json";
import s1 from "@/assets/slide_3157.jpg.asset.json";
import i1 from "@/assets/info_3146.jpg.asset.json";
import i2 from "@/assets/info_3147.jpg.asset.json";
import i3 from "@/assets/info_3148.jpg.asset.json";
import i4 from "@/assets/info_3149.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Air Thanlwin — Safe Wings to Fly" },
      { name: "description", content: "Book Air Thanlwin domestic flights in Myanmar." },
    ],
  }),
  component: Index,
});

function Index() {
  const [tab, setTab] = useState<"flights" | "booking">("flights");
  const [mode, setMode] = useState<"reservation" | "ticket">("reservation");
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b px-4 py-3 md:px-10">
        <button className="rounded-full bg-brand-lime px-6 py-1.5 text-sm font-medium tracking-widest text-foreground">
          AGENT LOGIN
        </button>
      </div>

      <header className="px-4 pt-4 md:px-10">
        <div className="flex items-center justify-between gap-3">
          <img src={logo.url} alt="Air Thanlwin — Safe Wings to Fly" className="h-14 w-auto min-w-0 md:h-20" />
          <button aria-label="Menu" className="shrink-0 p-1">
            <Menu className="h-7 w-7" />
          </button>
        </div>
        <div className="mt-3 flex justify-end gap-4 pb-4 pr-6">
          <svg viewBox="0 0 19 10" className="h-7 w-11" aria-label="English">
            {Array.from({ length: 13 }).map((_, i) => (
              <rect key={i} y={(i * 10) / 13} width="19" height={10 / 13} fill={i % 2 ? "#fff" : "#b22234"} />
            ))}
            <rect width="7.6" height={70 / 13} fill="#3c3b6e" />
          </svg>
          <svg viewBox="0 0 18 12" className="h-7 w-11" aria-label="မြန်မာ">
            <rect width="18" height="4" fill="#fecb00" />
            <rect y="4" width="18" height="4" fill="#34b233" />
            <rect y="8" width="18" height="4" fill="#ea2839" />
            <polygon fill="#fff" points="9,1.6 10.3,5.4 14.3,5.4 11.1,7.8 12.3,11.6 9,9.3 5.7,11.6 6.9,7.8 3.7,5.4 7.7,5.4" />
          </svg>
        </div>
      </header>

      <section className="relative">
        <img src={s1.url} alt="Air Thanlwin aircraft" className="aspect-[1903/650] w-full object-cover" />
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-2.5 w-2.5 rounded-full ${i === 0 ? "bg-blue-500" : "bg-foreground/80"}`} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-md px-10 py-16">
        <div className="flex">
          <button
            onClick={() => setTab("flights")}
            className={`flex w-1/2 flex-col items-center gap-1 rounded-t-md py-4 text-sm font-bold ${tab === "flights" ? "bg-brand-lime" : ""}`}
          >
            <Plane className="h-5 w-5 fill-current" />
            FLIGHTS
          </button>
          <button
            onClick={() => setTab("booking")}
            className={`flex w-1/2 flex-col items-center gap-1 rounded-t-md py-4 text-sm font-bold ${tab === "booking" ? "bg-muted" : ""}`}
          >
            <Settings className="h-5 w-5 text-muted-foreground" />
            YOUR BOOKING
          </button>
        </div>
        {tab === "booking" ? (
          <div className="space-y-4 rounded-b-md rounded-tl-md bg-muted px-4 py-5 shadow-md">
            <div className="flex justify-center gap-3">
              {([["reservation", "Reservation number"], ["ticket", "Ticket Number"]] as const).map(([k, t]) => (
                <button
                  key={k}
                  onClick={() => setMode(k)}
                  className={`rounded-md border px-3 py-1 text-xs ${mode === k ? "border-muted-foreground bg-muted-foreground text-background" : "border-muted-foreground text-muted-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 bg-background">
              <div className="border-r p-3">
                <p className="text-xs text-muted-foreground">{mode === "reservation" ? "Reservation number" : "Ticket Number"}</p>
                <input placeholder={mode === "reservation" ? "00123A" : "0123456789123"} className="w-full min-w-0 bg-transparent text-sm outline-hidden" />
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground">Last name</p>
                <input placeholder="NAME" className="w-full min-w-0 bg-transparent text-sm outline-hidden" />
              </div>
            </div>
            <button className="w-full rounded-full border border-foreground bg-brand-magenta py-2 font-bold">Search</button>
          </div>
        ) : (
        <div className="space-y-3 rounded-b-md rounded-tr-md bg-brand-lime px-4 pb-4 pt-4 shadow-md">
          <div className="flex justify-center gap-2">
            {["One way", "Round trip", "Multi city"].map((t) => (
              <button key={t} className="rounded-md bg-brand-magenta px-3 py-1 text-xs text-foreground">
                {t}
              </button>
            ))}
          </div>
          <div className="relative grid grid-cols-2 bg-background">
            <div className="border-r p-3">
              <p className="text-xs text-muted-foreground">Departure</p>
              <input placeholder="Airport or country" className="w-full bg-transparent text-sm outline-hidden" />
            </div>
            <div className="p-3 pl-4">
              <p className="text-xs text-muted-foreground">Arrival</p>
              <input placeholder="Airport or country" className="w-full bg-transparent text-sm outline-hidden" />
            </div>
            <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-lime/70">
              <ArrowLeftRight className="h-4 w-4" />
            </span>
          </div>
          <div className="bg-background p-3">
            <p className="text-xs text-muted-foreground">Outbound</p>
            <div className="flex items-center gap-12">
              <span className="font-bold">01/12/2026</span>
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>
          <div className="bg-background p-3">
            <p className="text-xs text-muted-foreground">1 Adult, 0 Infant, 0 Children</p>
            <div className="flex items-center justify-between">
              <span>1 passenger</span>
              <ChevronDown className="h-5 w-5" />
            </div>
          </div>
          <button className="w-full rounded-full border border-foreground bg-brand-magenta py-2 font-bold">
            Search
          </button>
        </div>
        )}
      </section>

      <section className="mt-40 bg-linear-to-r from-[#c8d82a] via-[#a3a61c] to-[#e46a3e] px-10 py-16 text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold leading-tight md:text-4xl">Welcome to Air Thanlwin</h2>
          <p className="mt-4 text-justify text-lg leading-relaxed">
            Air Thanlwin Holding Ltd. was founded in February 2014, and boasts a remarkable safety record of many years without a single accident or incident. In a journey spanning nearly four years, Air Thanlwin made a strategic decision in 2019 to redefine its brand identity.{" "}
            <span className="text-foreground">read more</span>
          </p>
        </div>
      </section>

      <div className="bg-[#f4ecec] px-10 pb-20 pt-24">
        <div className="mx-auto max-w-2xl space-y-14">
          {[{ img: i1, alt: "Passenger notice" }, { img: i2, alt: "Online booking" }, { img: i3, alt: "Checked baggage for Myitkyina" }].map(({ img, alt }) => (
            <img key={alt} src={img.url} alt={alt} loading="lazy" className="w-full shadow-[10px_10px_0_rgba(0,0,0,0.12)]" />
          ))}
          <h2 className="pt-16 text-center text-4xl font-bold text-foreground/80">ATL Information</h2>
          <img src={i4.url} alt="ATL Information" loading="lazy" className="mx-auto w-[88%] shadow-[10px_10px_0_rgba(0,0,0,0.12)]" />
          <h2 className="text-center text-4xl font-bold text-foreground/80">Website Booking Procedure</h2>
          <iframe src="https://www.youtube.com/embed/U7JmtO61jNE" title="Website Booking Procedure" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full" />
        </div>
      </div>
    </div>
  );
}
