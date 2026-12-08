import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { StarMark } from "@/components/StarMark";
import { FinalCta } from "@/components/home/Sections";
import { PILLARS } from "@/data/site";
import { servicesFor, type Pillar } from "@/data/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Websites, web apps, Google profiles, reviews, social media, Meta ads, lead lists, dashboards, workflow automation and AI tools, from one team.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Build. Grow."
        accent="Automate."
        intro="Twelve services in three groups, run by one team. Start with the one you need now and add the rest when you're ready."
      >
        <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-2">
          {PILLARS.map((p) => (
            <a
              key={p.name}
              href={`#${p.name.toLowerCase()}`}
              className="flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-mist transition-colors hover:border-paper hover:text-paper"
            >
              <StarMark className="size-3" color={p.tint} />
              {p.name}
            </a>
          ))}
        </nav>
      </PageHeader>

      {PILLARS.map((p, i) => (
        <section
          key={p.name}
          id={p.name.toLowerCase()}
          className={`scroll-mt-20 border-b border-line ${i % 2 ? "bg-ink-2" : ""}`}
        >
          <div className="wrap grid gap-12 py-24 md:grid-cols-[0.8fr_1.2fr] md:py-32">
            <Reveal className="md:sticky md:top-32 md:self-start">
              <p className="mono-label mb-5 flex items-center gap-2">
                <StarMark className="size-3" color={p.tint} />
                {p.n} · {p.name}
              </p>
              <h2 className="text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1] tracking-[-0.05em]">
                {p.tagline}
              </h2>
              <p className="mt-6 max-w-sm text-mist">{p.short}</p>
            </Reveal>

            <ul className="grid gap-4 sm:grid-cols-2">
              {servicesFor(p.name as Pillar).map((s, k) => (
                <Reveal as="li" key={s.slug} delay={k * 0.06}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink p-7 transition-[border-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-line-strong"
                  >
                    <StarMark
                      className="pointer-events-none absolute -right-10 -top-10 size-32 opacity-0 transition-[opacity,transform] duration-700 group-hover:rotate-45 group-hover:opacity-15"
                      color={p.tint}
                    />
                    <h3 className="text-2xl font-light tracking-[-0.03em]">
                      {s.name}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">
                      {s.summary}
                    </p>
                    <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
                      <span className="text-sm font-medium text-paper">
                        {s.price}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-fog transition-transform duration-300 group-hover:translate-x-1 group-hover:text-paper"
                      >
                        →
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <FinalCta />
    </>
  );
}
