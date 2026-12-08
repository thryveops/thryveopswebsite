import { StarMark } from "@/components/StarMark";

// Fixed positions so server and client render the same thing.
const STARS = [
  { left: "6%", top: "4%", size: 14, dur: 26, delay: 0, opacity: 0.35 },
  { left: "88%", top: "7%", size: 22, dur: 32, delay: -8, opacity: 0.25 },
  { left: "18%", top: "18%", size: 10, dur: 22, delay: -4, opacity: 0.4 },
  { left: "74%", top: "24%", size: 16, dur: 28, delay: -12, opacity: 0.3 },
  { left: "40%", top: "34%", size: 8, dur: 20, delay: -2, opacity: 0.35 },
  { left: "94%", top: "42%", size: 12, dur: 30, delay: -16, opacity: 0.3 },
  { left: "3%", top: "52%", size: 18, dur: 34, delay: -6, opacity: 0.22 },
  { left: "60%", top: "60%", size: 10, dur: 24, delay: -10, opacity: 0.35 },
  { left: "26%", top: "70%", size: 14, dur: 28, delay: -14, opacity: 0.28 },
  { left: "84%", top: "78%", size: 9, dur: 21, delay: -3, opacity: 0.4 },
  { left: "12%", top: "88%", size: 12, dur: 27, delay: -9, opacity: 0.3 },
  { left: "52%", top: "94%", size: 16, dur: 31, delay: -18, opacity: 0.22 },
];

/** Small chrome-tinted stars drifting slowly behind the Work page. */
export function FloatingStars() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <div className="absolute left-1/2 top-0 h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(100%_0_0/0.06),transparent)]" />
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute motion-safe:animate-[drift_var(--d)_ease-in-out_infinite]"
          style={
            {
              left: s.left,
              top: s.top,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
              "--d": `${s.dur}s`,
            } as React.CSSProperties
          }
        >
          <StarMark
            style={{ width: s.size, height: s.size }}
            className="text-silver"
          />
        </span>
      ))}
    </div>
  );
}
