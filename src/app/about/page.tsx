import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { StarMark } from "@/components/StarMark";
import { FinalCta } from "@/components/home/Sections";
import { FounderStory } from "./FounderStory";

export const metadata: Metadata = {
  title: "About",
  description:
    "ThryveOps is a tech consulting team from Columbia, Maryland: websites, marketing, data and automation for growing businesses.",
};

const VALUES = [
  {
    t: "Results you can see",
    d: "We measure calls, leads, bookings and hours saved, the numbers that pay your bills. Not likes.",
  },
  {
    t: "Talk to the people doing the work",
    d: "No account managers in the middle. You talk directly to the people building and running your project.",
  },
  {
    t: "You see it before you pay",
    d: "Every project starts with a plan and a fixed quote. Website projects come with a free homepage mockup.",
  },
  {
    t: "You own everything",
    d: "Your domain, your site, your data and your accounts stay in your name. If you ever leave, you take it all with you.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Built in Columbia, MD."
        accent="Working everywhere."
        intro="We started out building websites for local businesses. Today we build, grow and automate the technology growing businesses run on."
      />

      <FounderStory />

      <section className="border-y border-line bg-ink-2">
        <div className="wrap py-24 md:py-32">
          <Reveal className="mb-14">
            <p className="mono-label mb-5">How we work</p>
            <h2 className="text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1] tracking-[-0.05em]">
              Four promises, <span className="text-fog">on every project.</span>
            </h2>
          </Reveal>
          <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2">
            {VALUES.map((v, i) => (
              <Reveal
                as="li"
                key={v.t}
                delay={(i % 2) * 0.08}
                className="relative overflow-hidden bg-ink-2 p-10"
              >
                <StarMark className="absolute right-8 top-9 size-4 text-[var(--accent)]" />
                <span className="mono-label tabular-nums">0{i + 1}</span>
                <p className="mt-6 text-2xl font-light tracking-[-0.03em]">
                  {v.t}
                </p>
                <p className="mt-3 max-w-md leading-relaxed text-mist">{v.d}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
