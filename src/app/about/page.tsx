import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { TEAM } from "@/data/site";

export const metadata: Metadata = {
  title: "About",
  description: "ThryveOps is a Columbia, Maryland team building websites and Google growth for local businesses.",
};

const VALUES = [
  {
    t: "Results you can see",
    d: "We measure calls, clicks and reviews, the numbers that pay your bills. Not likes.",
  },
  {
    t: "Talk to the people doing the work",
    d: "No account managers in the middle. You talk directly to the people building your site and running your ads.",
  },
  {
    t: "A report every month",
    d: "A plain-English report on what happened, good and bad, and a clear plan for what's next.",
  },
  {
    t: "You own everything",
    d: "Your domain, your website content and your Google profile stay in your name. If you ever leave, you take it all with you.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="Built in Columbia, MD." accent="Growing local businesses." />
      <section className="wrap grid gap-12 py-24 md:grid-cols-[0.9fr_1.1fr] md:py-32">
        <Reveal>
          <p className="display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.1]">
            Every business deserves a website that works as hard as they do.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-mist">
          <p>
            ThryveOps started in Columbia, Maryland because we kept watching hard-working owners get burned by
            agencies that over-promised and under-delivered: generic templates, vanity metrics, no one to call.
          </p>
          <p>
            So we do it differently. We show you a mockup before you pay. We build every site by hand. And we stay on
            after launch, keeping your Google profile active and your reviews coming in.
          </p>
          <p>Today we work with local businesses in Maryland, Virginia and Florida.</p>
        </Reveal>
      </section>

      <section className="border-y border-line bg-ink-2">
        <div className="wrap py-24 md:py-32">
          <Reveal className="mb-14">
            <p className="eyebrow mb-4">The team</p>
            <h2 className="display text-5xl">The people behind it</h2>
          </Reveal>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m, i) => (
              <Reveal as="li" key={m.name} delay={i * 0.07}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-ink-3">
                  <Image
                    src={m.img}
                    alt={m.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover grayscale transition duration-700 hover:grayscale-0"
                  />
                </div>
                <p className="mt-4 font-semibold">{m.name}</p>
                <p className="text-sm text-fog">{m.role}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-24 md:py-32">
        <Reveal className="mb-14">
          <p className="eyebrow mb-4">How we work</p>
          <h2 className="display text-5xl">What sets us apart</h2>
        </Reveal>
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2">
          {VALUES.map((v, i) => (
            <Reveal as="li" key={v.t} delay={(i % 2) * 0.08} className="bg-ink p-10">
              <span className="text-sm tabular-nums text-[var(--accent)]">0{i + 1}</span>
              <p className="mt-6 text-2xl font-semibold tracking-tight">{v.t}</p>
              <p className="mt-3 max-w-md leading-relaxed text-mist">{v.d}</p>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
