"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { TEAM } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

// each founder gets a tilt, like photos pinned up on a wall
const FRAMES = [
  { rotate: -3.5, y: 10 },
  { rotate: 2.5, y: -6 },
  { rotate: -1.5, y: 14 },
  { rotate: 3, y: -2 },
];

/**
 * "Our story" (after Superr): a short, plain-spoken story in a narrow column,
 * then the four founders as tilted, framed photos.
 */
export function FounderStory() {
  const reduce = useReducedMotion();

  return (
    <section className="overflow-hidden py-24 md:py-32">
      <div className="wrap max-w-2xl">
        <p className="mono-label mb-6">Our story</p>
        <div className="space-y-6 text-[1.15rem] leading-relaxed text-mist md:text-xl">
          <p className="text-paper">
            Let us tell you how we got here.
            <br />
            Not the polished version. The real one.
          </p>
          <p>
            We&apos;re four co-founders from Columbia, Maryland who kept
            watching hard-working owners get burned by agencies: generic
            templates, vanity metrics, and no one to call when something broke.
            So we started building websites by hand, and we stayed on after
            launch.
          </p>
          <p>
            Then our clients started asking for more. Could we run their ads?
            Pull a list of leads? Stop them typing the same thing into three
            different apps? We said yes, learned what we didn&apos;t know, and
            grew into what ThryveOps is now: one team for the tech a growing
            business runs on.
          </p>
        </div>
      </div>

      <ul className="mx-auto mt-16 flex max-w-[1400px] snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-10 pt-6 [scrollbar-width:none] md:justify-center md:overflow-visible">
        {TEAM.map((m, i) => {
          const f = FRAMES[i % FRAMES.length];
          return (
            <motion.li
              key={m.name}
              initial={reduce ? false : { opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: f.y, rotate: f.rotate }}
              whileHover={
                reduce ? undefined : { rotate: 0, y: f.y - 8, scale: 1.03 }
              }
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
              className="w-[68vw] max-w-[300px] shrink-0 snap-center md:w-[23%]"
            >
              <figure className="rounded-[6px] bg-[oklch(96%_0.01_85)] p-2.5 pb-4 shadow-[0_24px_50px_oklch(0%_0_0/0.5)] ring-2 ring-[oklch(18%_0.01_255)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-ink-3 ring-2 ring-[oklch(18%_0.01_255)]">
                  <Image
                    src={m.img}
                    alt={m.name}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 px-1 text-[oklch(22%_0.01_255)]">
                  <span className="block text-lg font-semibold tracking-[-0.02em]">
                    {m.name.split(" ")[0]}
                  </span>
                  <span className="block text-xs font-medium uppercase tracking-[0.1em] opacity-60">
                    {m.role.replace(" & Co-Founder", "")} · Co-founder
                  </span>
                </figcaption>
              </figure>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
