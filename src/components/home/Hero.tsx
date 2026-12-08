"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { CALENDLY } from "@/data/site";
import { WordRise } from "../Reveal";
import { ChromeStar } from "../ChromeStar";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Homepage hero, studio style: a large glossy chrome star filling the screen,
 * with the headline, a short note and the actions centered inside it.
 *
 * On scroll the hero stays pinned while the star zooms and turns and the copy
 * lifts away; the next section slides up over it (the panel in app/page.tsx,
 * whose -mt matches the extra height here). With reduced motion it is a
 * plain, unpinned section.
 */
export function Hero() {
  const reduce = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rot = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), {
    stiffness: 40,
    damping: 18,
  });
  const shiftY = useSpring(useTransform(my, [-0.5, 0.5], [-24, 24]), {
    stiffness: 40,
    damping: 18,
  });

  const pin = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: pin,
    offset: ["start start", "end end"],
  });
  const starScale = useTransform(p, [0, 1], [1, 2.6]);
  const starRotate = useTransform(p, [0, 1], [0, 50]);
  const starOpacity = useTransform(p, [0, 0.7, 1], [1, 0.55, 0.2]);
  const copyY = useTransform(p, [0, 0.6], [0, -160]);
  const copyOpacity = useTransform(p, [0, 0.45], [1, 0]);

  return (
    <div ref={pin} className="relative motion-safe:h-[175svh]">
      <section
        className="relative isolate flex min-h-[calc(100svh-124px)] flex-col overflow-hidden motion-safe:sticky motion-safe:top-[72px] motion-safe:h-[calc(100svh-72px)]"
        onPointerMove={(e) => {
          // mouse only: on phones a touch would fight the scroll
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
      >
        {/* chrome star */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
          initial={reduce ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        >
          <motion.div
            style={
              reduce
                ? undefined
                : { scale: starScale, rotate: starRotate, opacity: starOpacity }
            }
            className="shrink-0 will-change-transform"
          >
            <motion.div
              style={{ rotate: rot, y: shiftY }}
              className="will-change-transform h-[min(130vh,1300px)] w-[min(130vh,1300px)] shrink-0"
            >
              <ChromeStar className="size-full" />
            </motion.div>
          </motion.div>
        </motion.div>
        {/* vignette so text stays readable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_35%,oklch(15.5%_0.006_255/0.85)_100%)]"
        />

        {/* centered copy, sitting in the dark middle of the star */}
        <motion.div
          style={
            reduce
              ? undefined
              : { y: copyY, opacity: copyOpacity }
          }
          className="wrap relative flex flex-1 flex-col items-center justify-center py-16 text-center will-change-transform"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[80%] w-[min(1000px,100vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,oklch(15.5%_0.006_255/0.8),oklch(15.5%_0.006_255/0.45)_60%,transparent)]"
          />
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="mono-label mb-7"
          >
            Build · Grow · Automate
          </motion.p>

          <h1 className="text-[clamp(2.8rem,7vw,7rem)] font-light leading-[0.98] tracking-[-0.05em]">
            <WordRise text="Technology that" className="block" delay={0.15} />{" "}
            <WordRise
              text="grows your business."
              className="block text-[var(--accent)]"
              delay={0.3}
            />
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
            className="mt-8 max-w-xl text-base leading-relaxed text-mist md:text-lg"
          >
            Websites, marketing and data tools for local shops and growing
            companies, built by one team that cares whether they bring in work.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.75 }}
            className="mt-10 flex flex-wrap justify-center gap-3"
          >
            <a
              href={CALENDLY}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary chrome"
            >
              Book a free call <span aria-hidden="true">→</span>
            </a>
            <Link
              href="/services"
              className="btn-ghost bg-ink/50 backdrop-blur-md"
            >
              Explore services
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
