import { useEffect, useRef, useState } from "react";

import s1 from "@/assets/slide_3157.jpg";
import s2 from "@/assets/slide_3158.jpg";
import s3 from "@/assets/slide_3159.jpg";
import s4 from "@/assets/slide_3160.jpg";

const slides = [
  { src: s1, alt: "Air Thanlwin aircraft" },
  { src: s2, alt: "Air Thanlwin charter flights" },
  { src: s3, alt: "Shwedagon Pagoda" },
  { src: s4, alt: "Myanmar river and palace" },
];

export function BannerSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 4000);
    return () => window.clearInterval(id);
  }, [paused, index]);

  return (
    <section
      className="relative overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null || Math.abs(end - start) < 40) return;
        go(end < start ? index + 1 : index - 1);
      }}
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <img key={s.src} src={s.src} alt={s.alt} aria-hidden={i !== index} className="aspect-[1903/650] w-full shrink-0 object-cover" />
        ))}
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            aria-label={`Banner ${i + 1}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${i === index ? "bg-blue-500" : "bg-foreground/80"}`}
          />
        ))}
      </div>
    </section>
  );
}
