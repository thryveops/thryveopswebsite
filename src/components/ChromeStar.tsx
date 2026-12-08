"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { STAR_PATH as STAR } from "./StarMark";

/**
 * The glossy chrome four-point star from the homepage hero: a dark metal tube
 * with a white highlight on one edge and an accent-colored rim light on the
 * other. It sways slowly on its own. Size it with `className`.
 */
export function ChromeStar({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const tube = `tube-${id}`;
  const rim = `rim-${id}`;
  const spec = `spec-${id}`;
  const soft = `soft-${id}`;
  const glow = `glow-${id}`;

  return (
    <motion.svg
      viewBox="-420 -420 840 840"
      aria-hidden="true"
      className={`will-change-transform ${className}`}
      animate={reduce ? undefined : { rotate: [0, 12, 0] }}
      transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id={tube} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(30% 0.01 255)" />
          <stop offset="45%" stopColor="oklch(16% 0.008 255)" />
          <stop offset="100%" stopColor="oklch(26% 0.012 255)" />
        </linearGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
          <stop offset="35%" stopColor="var(--accent)" stopOpacity="0.9" />
          <stop offset="60%" stopColor="oklch(62% 0.12 260)" stopOpacity="0.8" />
          <stop offset="100%" stopColor="oklch(62% 0.12 260)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={spec} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="40%" stopColor="white" stopOpacity="0.95" />
          <stop offset="55%" stopColor="white" stopOpacity="0.2" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={glow} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      {/* colored light spilling off the tube */}
      <path d={STAR} fill="none" stroke={`url(#${rim})`} strokeWidth="110" filter={`url(#${glow})`} opacity="0.45" />
      {/* the tube body */}
      <path d={STAR} fill="none" stroke={`url(#${tube})`} strokeWidth="78" strokeLinejoin="round" />
      {/* rim light along one edge */}
      <path
        d={STAR}
        fill="none"
        stroke={`url(#${rim})`}
        strokeWidth="14"
        strokeLinejoin="round"
        transform="translate(-14 10)"
        filter={`url(#${soft})`}
      />
      {/* specular highlight */}
      <path
        d={STAR}
        fill="none"
        stroke={`url(#${spec})`}
        strokeWidth="10"
        strokeLinejoin="round"
        transform="translate(12 -14)"
        filter={`url(#${soft})`}
      />
      <path d={STAR} fill="none" stroke={`url(#${spec})`} strokeWidth="2.5" transform="translate(16 -18)" />
    </motion.svg>
  );
}
