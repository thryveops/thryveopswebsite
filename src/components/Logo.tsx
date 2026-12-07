"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSeason } from "./Season";

export function LogoMark({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M24,5.5 A15,15 0 1,1 16,5.5" />
      <line x1="7" y1="13" x2="33" y2="13" />
      <line x1="20" y1="13" x2="20" y2="32" />
    </svg>
  );
}

/** Santa hat that sits on the logo mark during the holiday season. */
function SantaHat() {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      width="26"
      height="22"
      viewBox="0 0 26 22"
      aria-hidden="true"
      className="pointer-events-none absolute -top-[13px] left-[7px] origin-bottom-left"
      initial={reduce ? false : { y: -18, rotate: -10, opacity: 0 }}
      animate={{ y: 0, rotate: 14, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.4 }}
    >
      {/* hat body, flopping to the right */}
      <path
        d="M3 17 C4 9 9 3 15 2.5 C19 2.2 22 4.5 23 8.5 C20.5 6.6 18 6.5 16.5 8 C14.8 9.8 15.5 13.5 16.5 17 Z"
        fill="oklch(56% 0.2 27)"
      />
      <path d="M8 8.5 C10 5.5 12.5 3.8 15 3.4" stroke="oklch(66% 0.18 27)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {/* fur brim */}
      <rect x="1.2" y="15.4" width="17.6" height="5" rx="2.5" fill="oklch(96% 0.006 85)" />
      {/* pom-pom */}
      <circle cx="23" cy="9.6" r="2.7" fill="oklch(96% 0.006 85)" />
    </motion.svg>
  );
}

export function Logo() {
  const season = useSeason();
  return (
    <span className="flex items-center gap-2.5 text-silver">
      <span className="relative inline-flex">
        <LogoMark />
        {season === "holiday" && <SantaHat />}
      </span>
      <span className="text-[1.05rem] font-bold tracking-tight text-paper">ThryveOps</span>
    </span>
  );
}
