"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  BUILDS,
  CALENDLY,
  CAPABILITIES,
  CLIENT_WORK,
  CONTACT_EMAIL,
  PILLARS,
  PROCESS,
  TESTIMONIALS,
} from "@/data/site";
import { ChromeStar } from "../ChromeStar";
import { LivePreview } from "../LivePreview";
import { Reveal } from "../Reveal";
import { Snowfall } from "../Season";
import { StarMark } from "../StarMark";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Marquee() {
  const items = [...CAPABILITIES, ...CAPABILITIES];
  return (
    <div className="relative overflow-hidden border-y border-line py-5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div className="flex w-max animate-[marquee_48s_linear_infinite] gap-10 motion-reduce:animate-none">
        {items.map((t, i) => (
          <span
            key={i}
            aria-hidden={i >= CAPABILITIES.length || undefined}
            className="flex items-center gap-10 whitespace-nowrap text-2xl font-light tracking-[-0.03em] text-mist md:text-3xl"
          >
            {t}
            <StarMark className="size-3.5 text-[var(--accent)]" />
          </span>
        ))}
      </div>
    </div>
  );
}

function ServicesIntro() {
  return (
    <div className="mb-16 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
      <Reveal>
        <p className="mono-label mb-5">What we do</p>
        <h2 className="text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[0.98] tracking-[-0.05em]">
          One team for the tech{" "}
          <span className="text-fog">your business runs on.</span>
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="max-w-md text-mist md:justify-self-end">
          Most businesses juggle a web designer, a marketing agency and a
          spreadsheet person. We do all three, so your site, your marketing and
          your data finally work together.
        </p>
      </Reveal>
    </div>
  );
}

export function ServicesList() {
  const [open, setOpen] = useState(0);
  return (
    <section className="wrap py-28 md:py-40">
      <ServicesIntro />

      <ul className="border-t border-line">
        {PILLARS.map((p, i) => {
          const isOpen = open === i;
          return (
            <li key={p.n} className="border-b border-line">
              <button
                onClick={() => setOpen(i)}
                onMouseEnter={() => setOpen(i)}
                aria-expanded={isOpen}
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-8 text-left md:grid-cols-[6rem_1fr_auto] md:py-10"
              >
                <span className="mono-label tabular-nums">{p.n}</span>
                <span className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                  <span
                    className={`text-[clamp(2.6rem,6vw,5.4rem)] font-light leading-none tracking-[-0.05em] transition-colors duration-300 ${
                      isOpen ? "text-paper" : "text-fog group-hover:text-mist"
                    }`}
                  >
                    {p.name}
                  </span>
                  <span
                    className={`hidden text-base transition-colors duration-300 md:inline ${isOpen ? "text-mist" : "text-fog/60"}`}
                  >
                    {p.tagline}
                  </span>
                </span>
                <motion.span
                  aria-hidden="true"
                  animate={{
                    rotate: isOpen ? 45 : 0,
                    scale: isOpen ? 1 : 0.7,
                    opacity: isOpen ? 1 : 0.5,
                  }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="block size-9 md:size-12"
                >
                  <StarMark
                    className="size-full"
                    color={isOpen ? p.tint : "var(--color-fog)"}
                  />
                </motion.span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-8 pb-12 md:grid-cols-[6rem_1fr_1fr]">
                    <span />
                    <div>
                      <p className="mb-3 text-base text-paper md:hidden">
                        {p.tagline}
                      </p>
                      <p className="max-w-md text-lg leading-relaxed text-mist">
                        {p.short}
                      </p>
                    </div>
                    <div>
                      <ul className="flex flex-wrap gap-2">
                        {p.services.map((svc) => (
                          <li
                            key={svc}
                            className="rounded-full border border-line-strong px-3.5 py-1.5 text-sm text-mist"
                          >
                            {svc}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <p className="text-sm font-semibold text-paper">
                          {p.from}
                        </p>
                        <Link
                          href={`/services#${p.name.toLowerCase()}`}
                          className="link-underline text-sm text-mist hover:text-paper"
                        >
                          Explore {p.name} →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const RAIL = [
  ...CLIENT_WORK.map((c) => ({
    name: c.name,
    url: c.url,
    sub: `Client — ${c.pillars.join(" + ")}`,
    client: true,
  })),
  ...[
    "plumbgreat-plumbing",
    "stay-dry-roofing",
    "crown-clean-auto-detailing",
    "hotwax",
  ]
    .map((s) => BUILDS.find((b) => b.slug === s))
    .filter((b) => !!b)
    .map((b) => ({
      name: b!.name,
      url: b!.url,
      sub: `Concept — ${b!.kind}`,
      client: false,
    })),
];

/**
 * Selected work, laid out like a gallery wall (after Vucko): tall live-site
 * cards in one row, a plain caption under each. On desktop the section pins
 * and vertical scroll slides the row sideways; on phones it swipes.
 * While the row is moving the cards tilt and cast a shadow in the direction
 * of travel, then ease back to flat when it stops.
 */
export function WorkRail() {
  const target = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end end"],
  });
  const track = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance], {
    clamp: true,
  });
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () =>
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 40));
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
    const mq = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // tilt from how fast the row is moving (desktop: pinned slide, phones: swipe)
  const { scrollX } = useScroll({ container: track });
  const slideVel = useVelocity(x);
  const swipeVel = useVelocity(scrollX);
  // only one of these moves at a time: the pinned slide on desktop, the swipe on phones
  const vel = useTransform(
    [slideVel, swipeVel],
    ([a, b]: number[]) => a - b * 2.5,
  );
  const smooth = useSpring(vel, { stiffness: 120, damping: 22, mass: 0.7 });
  // any real movement tilts 25°, a fast flick up to 45°; back to 0° when it stops
  const rotateY = useTransform(
    smooth,
    [-1200, -120, -10, 0, 10, 120, 1200],
    [-45, -25, -4, 0, 4, 25, 45],
    {
      clamp: true,
    },
  );
  const skewY = useTransform(smooth, [-1200, 0, 1200], [3, 0, -3], {
    clamp: true,
  });
  // the shadow is its own pre-blurred layer that only slides and fades, so the
  // browser never has to repaint a box-shadow while the row moves
  const shadowX = useTransform(
    smooth,
    (v) => -Math.sign(v) * Math.min(1, Math.abs(v) / 600) * 60,
  );
  const shadowOpacity = useTransform(
    smooth,
    (v) => 0.35 + Math.min(1, Math.abs(v) / 600) * 0.55,
  );

  return (
    <section
      ref={target}
      className={`relative bg-ink ${desktop ? "h-[300vh]" : ""}`}
    >
      <div
        className={
          desktop
            ? "sticky top-0 flex h-dvh flex-col justify-center overflow-hidden"
            : ""
        }
      >
        <div className="wrap flex flex-col gap-6 pb-10 pt-24 md:flex-row md:items-end md:justify-between md:pt-0">
          <div>
            <p className="mono-label mb-5">Selected work</p>
            <h2 className="text-[clamp(2.4rem,4.6vw,4.2rem)] font-light leading-[0.98] tracking-[-0.05em]">
              Real work, <span className="text-fog">running live.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-mist">
            Client sites and a few of the 70+ concepts we&apos;ve designed.
            Every frame is the real site, running.
          </p>
        </div>

        <motion.ul
          ref={track}
          style={desktop ? { x } : undefined}
          className={`flex gap-5 pb-8 [perspective:1400px] md:gap-6 ${
            desktop
              ? "w-max pl-[max(1.25rem,calc((100vw-1240px)/2))]"
              : "snap-x snap-mandatory overflow-x-auto px-5 [scrollbar-width:none]"
          }`}
        >
          {RAIL.map((r) => (
            <li
              key={r.url}
              className="w-[74vw] shrink-0 snap-center md:w-[min(30vw,420px)]"
            >
              <a
                href={r.url}
                target="_blank"
                rel="noopener"
                className="group block"
              >
                <div className="relative">
                  <motion.div
                    aria-hidden="true"
                    style={{ x: shadowX, opacity: shadowOpacity }}
                    className="absolute inset-x-3 -bottom-8 top-12 rounded-[10px] bg-black blur-2xl will-change-transform"
                  />
                  <motion.div
                    style={{ rotateY, skewY }}
                    className="relative overflow-hidden rounded-[10px] will-change-transform"
                  >
                    <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                      <LivePreview
                        url={r.url}
                        title={`${r.name} website`}
                        chrome={false}
                        height={1120}
                        className="!rounded-none !border-0"
                      />
                    </div>
                  </motion.div>
                </div>
                <p className="mt-4 text-sm text-paper">{r.name}</p>
                <p className="text-sm text-fog">({r.sub})</p>
              </a>
            </li>
          ))}
          <li className="flex w-[60vw] shrink-0 snap-center items-center md:w-[300px]">
            <Link
              href="/work"
              className="group text-3xl font-light tracking-[-0.04em] text-mist transition-colors hover:text-paper"
            >
              See all
              <br />
              the work{" "}
              <span className="inline-block transition-transform group-hover:translate-x-2">
                →
              </span>
            </Link>
          </li>
        </motion.ul>

        <div className="wrap flex items-center justify-between pb-10">
          <p className="mono-label">Clients &amp; concepts — {RAIL.length}</p>
          <p className="mono-label">{desktop ? "(Scroll)" : "(Swipe)"}</p>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: list,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="wrap grid gap-16 py-28 md:grid-cols-[0.9fr_1.1fr] md:py-40">
      <div className="md:sticky md:top-32 md:self-start">
        <Reveal>
          <p className="mono-label mb-5">How it works</p>
          <h2 className="text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[0.98] tracking-[-0.05em]">
            From first call{" "}
            <span className="text-fog">to running on its own.</span>
          </h2>
          <p className="mt-6 max-w-sm text-mist">
            The same four steps whether it&apos;s a website, a marketing plan or
            an automation. You always know what&apos;s next and what it costs.
          </p>
          <a
            href={CALENDLY}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost mt-8"
          >
            Book the free call <span aria-hidden="true">→</span>
          </a>
        </Reveal>
      </div>

      <ol ref={list} className="relative">
        {/* track + scroll-linked fill */}
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-[19px] top-4 w-px bg-line"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: fill }}
          className="absolute bottom-4 left-[19px] top-4 w-px origin-top bg-gradient-to-b from-paper via-[var(--accent)] to-paper"
        />
        {PROCESS.map((p) => (
          <ProcessStep key={p.n} n={p.n} title={p.title} body={p.body} />
        ))}
      </ol>
    </section>
  );
}

function ProcessStep({
  n,
  title,
  body,
}: {
  n: string;
  title: string;
  body: string;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "start 45%"],
  });
  const on = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const starOpacity = useTransform(on, [0, 1], [0.25, 1]);
  const starScale = useTransform(on, [0, 1], [0.6, 1]);
  const starRotate = useTransform(on, [0, 1], [-45, 0]);
  const textOpacity = useTransform(on, [0, 1], [0.35, 1]);
  return (
    <li
      ref={ref}
      className="relative grid grid-cols-[40px_1fr] gap-6 pb-16 last:pb-0 md:gap-10"
    >
      <motion.span
        aria-hidden="true"
        style={{ opacity: starOpacity, scale: starScale, rotate: starRotate }}
        className="relative z-10 grid size-10 place-items-center rounded-full bg-ink"
      >
        <StarMark className="size-6 text-[var(--accent)]" />
      </motion.span>
      <motion.div style={{ opacity: textOpacity }}>
        <p className="mono-label tabular-nums">Step {n}</p>
        <h3 className="mt-3 text-[clamp(1.8rem,3vw,2.6rem)] font-light leading-tight tracking-[-0.04em]">
          {title}
        </h3>
        <p className="mt-3 max-w-lg leading-relaxed text-mist">{body}</p>
      </motion.div>
    </li>
  );
}

const QUOTE_MS = 7000;

/**
 * Client quotes: a list of clients on the left with a progress line under the
 * active one (auto-advances; pauses on hover or once someone picks one), and
 * the quote large on the right, rising in word by word.
 */
export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const t = TESTIMONIALS[i];

  useEffect(() => {
    if (paused || reduce) return;
    const id = setTimeout(
      () => setI((n) => (n + 1) % TESTIMONIALS.length),
      QUOTE_MS,
    );
    return () => clearTimeout(id);
  }, [i, paused, reduce]);

  const words = t.quote.split(" ");

  return (
    <section
      className="relative overflow-hidden border-y border-line bg-ink-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <StarMark className="pointer-events-none absolute -right-40 -top-40 size-[560px] text-paper opacity-[0.03]" />
      <div className="wrap grid gap-14 py-28 md:grid-cols-[17rem_1fr] md:gap-20 md:py-36">
        <div>
          <p className="mono-label mb-8">Client words</p>
          <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-0 md:border-t md:border-line">
            {TESTIMONIALS.map((x, idx) => {
              const on = idx === i;
              return (
                <li
                  key={x.name}
                  className="shrink-0 md:border-b md:border-line"
                >
                  <button
                    onClick={() => {
                      setI(idx);
                      setPaused(true);
                    }}
                    aria-pressed={on}
                    className={`relative flex w-full items-center gap-3 rounded-full border px-4 py-2 text-left transition-colors md:rounded-none md:border-0 md:px-0 md:py-5 ${
                      on
                        ? "border-paper text-paper"
                        : "border-line text-fog hover:text-mist"
                    }`}
                  >
                    <Image
                      src={x.logo}
                      alt=""
                      width={36}
                      height={36}
                      className={`hidden size-9 rounded-full bg-paper object-cover transition-opacity md:block ${on ? "opacity-100" : "opacity-40"}`}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {x.company}
                      </span>
                      <span className="mono-label hidden md:block">
                        {x.pillar}
                      </span>
                    </span>
                    {on && (
                      <motion.span
                        key={`${i}-${paused}`}
                        aria-hidden="true"
                        className="absolute -bottom-px left-0 hidden h-px bg-[var(--accent)] md:block"
                        initial={{ width: paused || reduce ? "100%" : "0%" }}
                        animate={{ width: "100%" }}
                        transition={{
                          duration: paused || reduce ? 0 : QUOTE_MS / 1000,
                          ease: "linear",
                        }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-h-[340px] md:min-h-[320px]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <blockquote className="max-w-4xl text-[clamp(1.8rem,3.4vw,3.2rem)] font-light leading-[1.12] tracking-[-0.035em]">
                <span className="sr-only">{t.quote}</span>
                <span aria-hidden="true">
                  <span className="text-[var(--accent)]">&ldquo;</span>
                  {words.map((w, k) => (
                    <motion.span
                      key={k}
                      className="inline-block"
                      initial={
                        reduce
                          ? false
                          : { opacity: 0, y: 14, filter: "blur(6px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.6,
                        ease: EASE,
                        delay: k * 0.025,
                      }}
                    >
                      {w}
                      {k < words.length - 1 ? (
                        "\u00a0"
                      ) : (
                        <span className="text-[var(--accent)]">&rdquo;</span>
                      )}
                    </motion.span>
                  ))}
                </span>
              </blockquote>
              <motion.figcaption
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-10 flex items-center gap-4"
              >
                <Image
                  src={t.logo}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-full bg-paper object-cover"
                />
                <span>
                  <span className="block font-medium">{t.name}</span>
                  <span className="text-sm text-fog">{t.company}</span>
                </span>
              </motion.figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/** Closing section: the hero's chrome star returns, turning as you scroll past. */
export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-40, 40]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.75, 1, 1.15]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden">
      <Snowfall density={50} />
      <motion.div
        aria-hidden="true"
        style={{ rotate, scale }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -ml-[min(55vw,450px)] -mt-[min(55vw,450px)] size-[min(110vw,900px)] opacity-80 will-change-transform motion-reduce:!transform-none"
      >
        <ChromeStar className="size-full" />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,oklch(15.5%_0.006_255/0.82)_25%,oklch(15.5%_0.006_255/0.35)_60%,transparent)]"
      />
      <div className="wrap py-36 text-center md:py-52">
        <Reveal>
          <p className="mono-label mb-7">Ready when you are</p>
          <h2 className="mx-auto max-w-4xl text-[clamp(2.8rem,7vw,6.6rem)] font-light leading-[0.98] tracking-[-0.05em]">
            Let&apos;s build what&apos;s next{" "}
            <span className="text-fog">for your business.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-8 max-w-md text-lg text-mist">
            Book a free 30-minute call. You&apos;ll leave with a clear plan,
            whether we work together or not.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a
              href={CALENDLY}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary chrome"
            >
              Book a free call <span aria-hidden="true">→</span>
            </a>
            <Link
              href="/contact"
              className="btn-ghost bg-ink/50 backdrop-blur-md"
            >
              Start a project
            </Link>
          </div>
          <p className="mono-label mt-12">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="link-underline hover:text-paper"
            >
              {CONTACT_EMAIL}
            </a>
            <span className="mx-3 opacity-50">·</span>Columbia, MD
            <span className="mx-3 opacity-50">·</span>Mon–Fri, 9am–6pm ET
          </p>
        </Reveal>
      </div>
    </section>
  );
}
