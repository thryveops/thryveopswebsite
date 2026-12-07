"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HOLIDAY } from "@/data/site";

type Season = "holiday" | "none";
const SeasonContext = createContext<Season>("none");
export const useSeason = () => useContext(SeasonContext);

function inWindow(d: Date) {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const after = m > HOLIDAY.start.month || (m === HOLIDAY.start.month && day >= HOLIDAY.start.day);
  const before = m < HOLIDAY.end.month || (m === HOLIDAY.end.month && day <= HOLIDAY.end.day);
  return after && before;
}

/**
 * Decides the season in the visitor's browser, so the static site switches
 * itself on Dec 1 and off on Jan 1 without a redeploy.
 * Preview any season with ?season=holiday or ?season=none.
 */
const noopSubscribe = () => () => {};

function readSeason(): Season {
  const forced = new URLSearchParams(window.location.search).get("season");
  if (forced === "holiday" || forced === "none") return forced;
  return inWindow(new Date()) ? "holiday" : "none";
}

export function SeasonProvider({ children }: { children: React.ReactNode }) {
  // Server render is always "none"; the browser picks the real season after hydration.
  const season = useSyncExternalStore<Season>(noopSubscribe, readSeason, () => "none");

  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);

  return <SeasonContext.Provider value={season}>{children}</SeasonContext.Provider>;
}

export function HolidayBanner() {
  const season = useSeason();
  const [dismissed, setDismissed] = useState(false);
  const stored = useSyncExternalStore(
    noopSubscribe,
    () => sessionStorage.getItem("thryve-holiday-banner") === "closed",
    () => false,
  );

  const show = season === "holiday" && !dismissed && !stored;
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-50 overflow-hidden border-b border-[oklch(83%_0.11_82/0.25)] bg-[oklch(22%_0.03_75)]"
        >
          <div className="wrap flex items-center justify-between gap-4 py-2.5 text-[0.82rem]">
            <p className="text-[oklch(92%_0.05_85)]">
              <span className="mr-2 font-bold text-gold">{HOLIDAY.headline}</span>
              {HOLIDAY.offer}{" "}
              <Link href="/contact?offer=holiday" className="link-underline font-semibold text-gold">
                Claim it
              </Link>
            </p>
            <button
              onClick={() => {
                sessionStorage.setItem("thryve-holiday-banner", "closed");
                setDismissed(true);
              }}
              aria-label="Dismiss holiday offer"
              className="-my-2 grid size-11 shrink-0 place-items-center rounded-full text-[oklch(92%_0.05_85)] transition-colors hover:bg-white/10"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Soft, slow snowfall. Only in the holiday season, never with reduced motion. */
export function Snowfall({ density = 70 }: { density?: number }) {
  const season = useSeason();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (season !== "holiday") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const count = Math.round(density * (w / 1200 + 0.4));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      s: 0.15 + Math.random() * 0.45,
      d: Math.random() * Math.PI * 2,
      o: 0.25 + Math.random() * 0.55,
    }));

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.s;
        f.d += 0.006;
        f.x += Math.sin(f.d) * 0.25;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 238, 230, ${f.o})`;
        ctx.fill();
      }
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [season, density]);

  if (season !== "holiday") return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
