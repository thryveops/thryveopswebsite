import Link from "next/link";
import { PLANS } from "@/data/site";
import { Reveal } from "./Reveal";
import { StarMark } from "./StarMark";

export function PlanCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {PLANS.map((p, i) => (
        <Reveal
          key={p.name}
          delay={i * 0.08}
          className={`relative flex flex-col overflow-hidden rounded-3xl border p-8 md:p-10 ${
            p.featured
              ? "border-line-strong bg-ink-3 shadow-[0_30px_80px_oklch(0%_0_0/0.45)] lg:-translate-y-4"
              : "border-line bg-ink-2"
          }`}
        >
          {p.featured && (
            <>
              <StarMark className="pointer-events-none absolute -right-20 -top-20 size-64 text-[var(--accent)] opacity-[0.08]" />
              <span className="mono-label absolute right-8 top-9 !text-[var(--accent)]">
                Most chosen
              </span>
            </>
          )}
          <h3 className="text-4xl font-light tracking-[-0.04em]">{p.name}</h3>
          <p className="mt-2 text-sm text-fog">{p.pitch}</p>
          <p className="mono-label mt-10">Starting at</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-5xl font-light tracking-[-0.04em] tabular-nums">
              {p.price}
            </span>
            <span className="text-sm text-fog">{p.per}</span>
          </p>
          <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-8 text-sm text-mist">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                >
                  <path
                    d="M2.5 7.5l3 3 6-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <p className="mono-label mt-8 !normal-case !tracking-normal">
            {p.terms}
          </p>
          <Link
            href={`/contact?plan=${p.name.toLowerCase()}`}
            className={`mt-5 justify-center ${p.featured ? "btn-primary chrome" : "btn-ghost"}`}
          >
            Start with {p.name}
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
