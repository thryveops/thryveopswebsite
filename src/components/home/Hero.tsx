"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { HERO_BUILDS } from "@/data/site";
import { LivePreview } from "../LivePreview";
import { Snowfall, useSeason } from "../Season";
import { WordRise } from "../Reveal";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const season = useSeason();
  const reduce = useReducedMotion();
  const [front, setFront] = useState(0);

  // pointer parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 20 });

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setFront((f) => (f + 1) % HERO_BUILDS.length), 5200);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <section
      className="relative isolate overflow-hidden"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* light + grid */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[720px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(100%_0_0/0.09),transparent)]" />
        <div
          className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          style={{
            backgroundImage:
              "linear-gradient(to right, oklch(100% 0 0 / 0.06) 1px, transparent 1px), linear-gradient(to bottom, oklch(100% 0 0 / 0.06) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      </div>
      <Snowfall />

      <div className="wrap grid items-center gap-14 pb-24 pt-14 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:pb-32">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="eyebrow mb-7 flex items-center gap-3"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-[var(--accent)]" />
            </span>
            Websites &amp; Google growth for local businesses
          </motion.p>

          <h1 className="display text-[clamp(3.2rem,6.4vw,6rem)]">
            <WordRise text="More calls." className="block" delay={0.1} />
            <WordRise text="More reviews." className="block" delay={0.25} />
            <WordRise text="More customers." className="block italic text-[var(--accent)]" delay={0.4} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.75 }}
            className="mt-8 max-w-md text-lg leading-relaxed text-mist"
          >
            We build fast websites and run your Google profile, reviews and ads, so customers near you find you
            first. See a free mockup of your new homepage before you pay anything.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.9 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Link href="/contact" className="btn-primary chrome">
              Get my free mockup <span aria-hidden="true">→</span>
            </Link>
            <Link href="/pricing" className="btn-ghost">
              See pricing
            </Link>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.15 }}
            className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-fog"
          >
            {["$0-down websites", "Free mockup first", "Plans from $150/mo"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="text-[var(--accent)]">
                  <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* stack of live builds */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.35 }}
          className="relative mx-auto w-full max-w-[640px] pt-[72px] [perspective:1600px] lg:pt-0"
        >
          <motion.div
            style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            className="relative aspect-[1280/900]"
          >
            {HERO_BUILDS.map((b, i) => {
              const pos = (i - front + HERO_BUILDS.length) % HERO_BUILDS.length; // 0 = front
              return (
                <motion.div
                  key={b.slug}
                  className="absolute inset-x-0 top-0"
                  animate={{
                    y: pos * -34,
                    x: pos * 26,
                    scale: 1 - pos * 0.06,
                    opacity: pos === 2 ? 0.45 : 1,
                    zIndex: 10 - pos,
                  }}
                  transition={{ duration: 1.2, ease: EASE }}
                  style={{ transformOrigin: "top right" }}
                >
                  <LivePreview
                    url={b.url}
                    title={`${b.name} website`}
                    eager
                    className={`shadow-[0_40px_120px_-30px_oklch(0%_0_0/0.9)] ${pos === 0 ? "" : "pointer-events-none"}`}
                  />
                </motion.div>
              );
            })}
          </motion.div>
          <div className="mt-6 flex items-center justify-between text-xs text-fog">
            <motion.span key={front} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
              {HERO_BUILDS[front].name} · {HERO_BUILDS[front].kind}
            </motion.span>
            <span className="-my-4 flex">
              {HERO_BUILDS.map((b, i) => (
                <button
                  key={b.slug}
                  onClick={() => setFront(i)}
                  aria-label={`Show ${b.name}`}
                  aria-pressed={i === front}
                  className="group grid size-11 place-items-center"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${i === front ? "w-6 bg-paper" : "w-2 bg-white/25 group-hover:bg-white/50"}`}
                  />
                </button>
              ))}
            </span>
          </div>
        </motion.div>
      </div>
      {season === "holiday" && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
      )}
    </section>
  );
}
