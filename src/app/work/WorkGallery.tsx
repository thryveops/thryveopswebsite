"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { LivePreview } from "@/components/LivePreview";
import { StarMark } from "@/components/StarMark";
import {
  BUILD_GROUPS,
  BUILDS,
  CLIENT_WORK,
  PILLARS,
  TESTIMONIALS,
} from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;
const PAGE = 12;
const TINT = Object.fromEntries(PILLARS.map((p) => [p.name, p.tint]));

type Item = {
  key: string;
  name: string;
  sub: string;
  url?: string;
  client: boolean;
  group: string;
  pillar: string;
  quote?: string;
};

const aloura = TESTIMONIALS.find((t) => t.company === "Aloura");

const ITEMS: Item[] = [
  ...CLIENT_WORK.map((c) => ({
    key: c.url,
    name: c.name,
    sub: c.note,
    url: c.url,
    client: true,
    group: "clients",
    pillar: c.pillars[0],
  })),
  {
    key: "aloura",
    name: "Aloura",
    sub: "Meta ads and social media",
    client: true,
    group: "clients",
    pillar: "Grow",
    quote: aloura?.quote,
  },
  ...BUILDS.filter((b) => b.group !== "featured").map((b) => ({
    key: b.slug,
    name: b.name,
    sub: `${b.kind} concept · ${b.place}`,
    url: b.url,
    client: false,
    group: b.group,
    pillar: "Build",
  })),
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "clients", label: "Clients" },
  ...BUILD_GROUPS.map((g) => ({ id: g, label: g })),
];

/**
 * The Work page gallery (after Unseen Studio): a centered title, a pill bar of
 * filters with counts, and a two-column grid of large live-site cards with a
 * plain caption and arrow underneath. Cards roll in like they're on a drum:
 * tilted back as they rise from the bottom, flat in the middle of the screen,
 * tipping away again as they leave at the top.
 */
export function WorkGallery() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState("all");
  const [count, setCount] = useState(PAGE);

  const list = ITEMS.filter((i) => filter === "all" || i.group === filter);

  return (
    <>
      <div className="mb-14 flex justify-center">
        <div
          role="group"
          aria-label="Filter work"
          className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-ink-2/80 p-1 backdrop-blur-md [scrollbar-width:none]"
        >
          {FILTERS.map((f) => {
            const n =
              f.id === "all"
                ? ITEMS.length
                : ITEMS.filter((i) => i.group === f.id).length;
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setFilter(f.id);
                  setCount(PAGE);
                }}
                aria-pressed={on}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm capitalize transition-colors ${
                  on ? "text-ink" : "text-mist hover:text-paper"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="work-filter"
                    className="absolute inset-0 -z-10 rounded-full bg-paper"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                )}
                {f.label}
                <sup className="ml-0.5 font-[family-name:var(--font-mono)] text-[0.6rem] opacity-60">
                  {n}
                </sup>
              </button>
            );
          })}
        </div>
      </div>

      <motion.ul
        layout
        className="grid gap-x-6 gap-y-14 md:grid-cols-2 md:gap-x-8 md:gap-y-20"
      >
        <AnimatePresence mode="popLayout">
          {list.slice(0, count).map((item) => (
            <motion.li
              key={item.key}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <Card item={item} still={!!reduce} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {count < list.length && (
        <div className="mt-20 text-center">
          <button
            onClick={() => setCount((c) => c + PAGE)}
            className="btn-ghost"
          >
            Show more{" "}
            <span className="font-[family-name:var(--font-mono)] text-xs opacity-60">
              ({list.length - count})
            </span>
          </button>
        </div>
      )}
    </>
  );
}

function Card({ item, still }: { item: Item; still: boolean }) {
  // position-based roll: 0 = card just entering at the bottom, 1 = just left at the top
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotateX = useTransform(p, [0, 0.4, 0.6, 1], [32, 0, 0, -32]);
  const scale = useTransform(p, [0, 0.4, 0.6, 1], [0.88, 1, 1, 0.9]);
  const y = useTransform(p, [0, 0.4], [60, 0]);
  const opacity = useTransform(p, [0, 0.25, 0.85, 1], [0.3, 1, 1, 0.5]);
  const body = (
    <>
      <motion.div className="overflow-hidden rounded-2xl">
        {item.url ? (
          <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
            <LivePreview
              url={item.url}
              title={`${item.name} website`}
              chrome={false}
              height={860}
              className="!rounded-none !border-0"
            />
          </div>
        ) : (
          <div className="relative flex aspect-[1280/860] flex-col justify-between overflow-hidden bg-ink-2 p-8 md:p-10">
            <StarMark
              className="pointer-events-none absolute -right-16 -top-16 size-72 opacity-[0.1] transition-transform duration-[1.2s] group-hover:rotate-45"
              color={TINT[item.pillar]}
            />
            <p className="mono-label">{item.pillar}</p>
            {item.quote && (
              <p className="max-w-md text-[clamp(1.1rem,1.8vw,1.5rem)] font-light leading-snug tracking-[-0.02em] text-mist">
                &ldquo;{item.quote}&rdquo;
              </p>
            )}
          </div>
        )}
      </motion.div>
      <div className="mt-4 flex items-start justify-between gap-4 border-b border-line-strong pb-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-medium text-paper">
            {item.name}
            {item.client && (
              <span className="rounded-full border border-[var(--accent)] px-2 py-px font-[family-name:var(--font-mono)] text-[0.55rem] uppercase tracking-[0.12em] text-[var(--accent)]">
                Client
              </span>
            )}
          </p>
          <p className="truncate text-sm text-fog">{item.sub}</p>
        </div>
        {item.url && (
          <span
            aria-hidden="true"
            className="mt-0.5 text-fog transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper"
          >
            ↗
          </span>
        )}
      </div>
    </>
  );

  return (
    <div ref={ref} className="[perspective:1200px]">
      <motion.div
        style={still ? undefined : { rotateX, scale, y, opacity }}
        className="will-change-transform"
      >
        {item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener"
            className="group block"
          >
            {body}
          </a>
        ) : (
          <div className="group">{body}</div>
        )}
      </motion.div>
    </div>
  );
}
