import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import {
  FinalCta,
  Marquee,
  Process,
  ServicesList,
  Testimonials,
  WorkRail,
} from "@/components/home/Sections";
import { PlanCards } from "@/components/PlanCards";
import { PROJECT_FROM } from "@/data/site";
import { Reveal } from "@/components/Reveal";

export default function Home() {
  return (
    <>
      <Hero />
      {/* slides up over the pinned hero; -mt matches the hero's extra scroll height */}
      <div className="relative z-10 rounded-t-[2rem] border-t border-line-strong bg-ink shadow-[0_-40px_80px_oklch(0%_0_0/0.55)] motion-safe:-mt-[75svh] md:rounded-t-[3rem]">
        <Marquee />
        <ServicesList />
        <WorkRail />
        <Process />
        <section className="wrap pb-28 md:pb-40">
          <Reveal className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mono-label mb-5">Pricing</p>
              <h2 className="text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[0.98] tracking-[-0.05em]">
                Monthly plans.{" "}
                <span className="text-fog">One-time projects.</span>
              </h2>
            </div>
            <p className="max-w-sm text-mist">
              Keep things running with a monthly plan, or bring us in for a
              single project. Every price is a starting point, and you get a
              fixed quote before anything starts.
            </p>
          </Reveal>
          <PlanCards />
          <Reveal className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]">
            {PROJECT_FROM.map((p) => (
              <div key={p.label} className="bg-ink-2 px-7 py-6">
                <p className="mono-label">{p.label} from</p>
                <p className="mt-2 text-3xl font-light tracking-[-0.04em] tabular-nums">
                  {p.price}
                </p>
              </div>
            ))}
            <Link
              href="/pricing"
              className="group flex items-center gap-2 bg-ink-2 px-7 py-6 text-sm font-semibold text-paper transition-colors hover:bg-ink-3 col-span-2 lg:col-span-1"
            >
              Full pricing{" "}
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </section>
        <Testimonials />
        <FinalCta />
      </div>
    </>
  );
}
