import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { PlanCards } from "@/components/PlanCards";
import { Reveal } from "@/components/Reveal";
import { Faq } from "@/components/Faq";
import { ONE_TIME } from "@/data/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: "ThryveOps plans start at $150/mo. Websites from $1,500, or $0 down with Grow.",
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Simple monthly"
        accent="plans."
        intro="Pick a plan, or start with a website and add a plan later. Prices are starting prices; we confirm your exact number after a free audit. Pay a year up front and get one month free."
      />
      <section className="wrap py-24 md:py-32" aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="sr-only">
          Monthly plans
        </h2>
        <PlanCards />
      </section>

      <section className="border-y border-line bg-ink-2">
        <div className="wrap py-24 md:py-32">
          <Reveal className="mb-14 grid gap-6 md:grid-cols-2 md:items-end">
            <div>
              <p className="eyebrow mb-4">One-time projects</p>
              <h2 className="display text-[clamp(2.4rem,5vw,4.2rem)]">Websites &amp; add-ons</h2>
            </div>
            <p className="max-w-md text-mist md:justify-self-end">
              Every new website comes with at least the Care plan after launch, so it stays fast and secure.
            </p>
          </Reveal>
          <dl className="grid border-t border-line sm:grid-cols-2">
            {ONE_TIME.map((o, i) => (
              <Reveal
                key={o.name}
                delay={(i % 2) * 0.06}
                className="flex items-baseline justify-between gap-6 border-b border-line py-7 sm:odd:pr-10 sm:even:border-l sm:even:pl-10"
              >
                <div>
                  <dt className="text-lg font-semibold">{o.name}</dt>
                  <dd className="mt-1 text-sm text-fog">{o.desc}</dd>
                </div>
                <dd className="display shrink-0 text-3xl text-paper">{o.price}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap grid gap-12 py-24 md:grid-cols-[0.8fr_1.2fr] md:py-32">
        <Reveal>
          <p className="eyebrow mb-4">Questions</p>
          <h2 className="display text-5xl">Before you ask</h2>
        </Reveal>
        <Faq />
      </section>
    </>
  );
}
