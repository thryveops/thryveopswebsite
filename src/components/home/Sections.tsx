"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { BUILDS, CLIENT_WORK, INDUSTRIES, PROCESS, SERVICES, TESTIMONIALS } from "@/data/site";
import { LivePreview } from "../LivePreview";
import { Reveal } from "../Reveal";
import { Snowfall } from "../Season";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Marquee() {
  const items = [...INDUSTRIES, ...INDUSTRIES];
  return (
    <div className="relative overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div className="flex w-max animate-[marquee_42s_linear_infinite] gap-12 motion-reduce:animate-none">
        {items.map((t, i) => (
          <span key={i} className="display flex items-center gap-12 whitespace-nowrap text-3xl text-mist">
            {t}
            <span aria-hidden="true" className="text-base text-[var(--accent)]">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function ServicesList() {
  const [open, setOpen] = useState(0);
  return (
    <section className="wrap py-28 md:py-40">
      <div className="mb-16 grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-end">
        <Reveal>
          <p className="eyebrow mb-5">What we do</p>
          <h2 className="display text-[clamp(2.6rem,5.5vw,4.8rem)]">
            Everything it takes <em className="text-[var(--accent)]">to get found.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="max-w-md text-mist md:justify-self-end">
            A website that turns visits into calls, a Google profile that ranks, and ads that bring in more. One team,
            one monthly plan.
          </p>
        </Reveal>
      </div>

      <ul className="border-t border-line">
        {SERVICES.map((s, i) => {
          const isOpen = open === i;
          return (
            <li key={s.n} className="border-b border-line">
              <button
                onClick={() => setOpen(i)}
                onMouseEnter={() => setOpen(i)}
                aria-expanded={isOpen}
                className="group grid w-full grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-8 text-left md:grid-cols-[6rem_1fr_auto]"
              >
                <span className="text-sm tabular-nums text-fog">{s.n}</span>
                <span
                  className={`display text-[clamp(2rem,4.4vw,3.8rem)] transition-colors duration-300 ${
                    isOpen ? "text-paper" : "text-fog group-hover:text-mist"
                  }`}
                >
                  {s.title}
                </span>
                <span
                  aria-hidden="true"
                  className={`grid size-10 place-items-center rounded-full border transition-all duration-300 ${
                    isOpen ? "rotate-45 border-[var(--accent)] text-[var(--accent)]" : "border-line text-fog"
                  }`}
                >
                  +
                </span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-8 pb-10 md:grid-cols-[6rem_1fr_1fr]">
                    <span />
                    <p className="max-w-md text-lg text-mist">{s.short}</p>
                    <div>
                      <ul className="space-y-2.5 text-sm text-mist">
                        {s.points.map((p) => (
                          <li key={p} className="flex gap-3">
                            <span className="text-[var(--accent)]">—</span>
                            {p}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-6 text-sm font-semibold text-paper">{s.from}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <Reveal className="mt-10">
        <Link href="/services" className="link-underline text-sm font-semibold text-paper">
          How each service works →
        </Link>
      </Reveal>
    </section>
  );
}

const RAIL = [
  ...CLIENT_WORK.map((c) => ({ name: c.name, kind: c.kind, url: c.url, note: c.note, client: true })),
  ...["plumbgreat-plumbing", "stay-dry-roofing", "crown-clean-auto-detailing", "hotwax", "cigar-city-barbershop"]
    .map((s) => BUILDS.find((b) => b.slug === s))
    .filter((b) => !!b)
    .map((b) => ({ name: b!.name, kind: b!.kind, url: b!.url, note: b!.place, client: false })),
];

export function WorkRail() {
  const target = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end end"] });
  const track = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance], { clamp: true });
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 40));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [desktop]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <section ref={target} className={`relative bg-ink-2 ${desktop ? "h-[320vh]" : ""}`}>
      <div className={desktop ? "sticky top-0 flex h-dvh flex-col justify-center overflow-hidden" : ""}>
        <div className="wrap flex flex-col gap-6 pb-10 pt-24 md:flex-row md:items-end md:justify-between md:pt-0">
          <div>
            <p className="eyebrow mb-5">Selected work</p>
            <h2 className="display text-[clamp(2.6rem,5.5vw,4.8rem)]">
              Live sites, <em className="text-[var(--accent)]">not screenshots.</em>
            </h2>
          </div>
          <p className="max-w-sm text-mist">
            Client launches and a few of the 80+ concepts we&apos;ve designed for local businesses. Every frame is
            the real site, running.
          </p>
        </div>
        <motion.ul
          ref={track}
          style={desktop ? { x } : undefined}
          className={`flex gap-6 pb-16 ${desktop ? "w-max pl-[max(1.25rem,calc((100vw-1240px)/2))]" : "snap-x snap-mandatory overflow-x-auto px-5"}`}
        >
          {RAIL.map((r) => (
            <li key={r.url} className="w-[82vw] shrink-0 snap-center md:w-[min(46vw,640px)]">
              <a href={r.url} target="_blank" rel="noopener" className="group block">
                <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2">
                  <LivePreview url={r.url} title={`${r.name} website`} />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-semibold text-paper">{r.name}</p>
                    <p className="text-sm text-fog">{r.note}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[0.65rem] uppercase tracking-widest ${
                      r.client ? "border-[var(--accent)] text-[var(--accent)]" : "border-line text-fog"
                    }`}
                  >
                    {r.client ? "Client" : "Concept"}
                  </span>
                </div>
              </a>
            </li>
          ))}
          <li className="flex w-[70vw] shrink-0 snap-center items-center md:w-[360px]">
            <Link href="/work" className="display group text-4xl text-mist transition-colors hover:text-paper">
              See all
              <br />
              the work <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
            </Link>
          </li>
        </motion.ul>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="wrap grid gap-16 py-28 md:grid-cols-[0.9fr_1.1fr] md:py-40">
      <div className="md:sticky md:top-32 md:self-start">
        <Reveal>
          <p className="eyebrow mb-5">How it works</p>
          <h2 className="display text-[clamp(2.6rem,5.5vw,4.8rem)]">
            You see it <em className="text-[var(--accent)]">before you pay.</em>
          </h2>
          <p className="mt-6 max-w-sm text-mist">Three steps from first call to a site that works for you every month.</p>
        </Reveal>
      </div>
      <ol className="space-y-6">
        {PROCESS.map((p, i) => (
          <Reveal as="li" key={p.n} delay={i * 0.08} className="rounded-2xl border border-line bg-ink-2 p-8 md:p-10">
            <span className="display text-6xl text-[var(--accent)]">{p.n}</span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">{p.title}</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-mist">{p.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function Testimonials() {
  const [i, setI] = useState(0);
  const t = TESTIMONIALS[i];
  return (
    <section className="border-y border-line bg-ink-2">
      <div className="wrap py-28 md:py-36">
        <p className="eyebrow mb-10">Client words</p>
        <div className="min-h-[300px] md:min-h-[260px]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <blockquote className="display max-w-5xl text-[clamp(1.9rem,3.8vw,3.4rem)] leading-[1.1]">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-10 flex items-center gap-4">
                <Image
                  src={t.logo}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-full bg-paper object-cover"
                />
                <span>
                  <span className="block font-semibold">{t.name}</span>
                  <span className="text-sm text-fog">{t.company}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-12 flex gap-2">
          {TESTIMONIALS.map((x, idx) => (
            <button
              key={x.name}
              onClick={() => setI(idx)}
              aria-label={`Show quote from ${x.name}`}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
                idx === i ? "border-paper text-paper" : "border-line text-fog hover:text-paper"
              }`}
            >
              {x.company}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden">
      <Snowfall density={50} />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(100%_0_0/0.08),transparent)]"
      />
      <div className="wrap py-32 text-center md:py-48">
        <Reveal>
          <h2 className="display mx-auto max-w-5xl text-[clamp(3rem,8vw,7.5rem)]">
            Let&apos;s get your phone <em className="text-[var(--accent)]">ringing.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-8 max-w-md text-lg text-mist">
            Get a free homepage mockup and Google profile check. No cost, no obligation.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-primary chrome">
              Get my free mockup <span aria-hidden="true">→</span>
            </Link>
            <Link href="/pricing" className="btn-ghost">
              Plans from $150/mo
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
