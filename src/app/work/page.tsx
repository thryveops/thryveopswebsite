import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { LivePreview } from "@/components/LivePreview";
import { CLIENT_WORK } from "@/data/site";
import { WorkGrid } from "./WorkGrid";

export const metadata: Metadata = {
  title: "Work",
  description: "Client websites and 80+ website concepts ThryveOps has designed for local businesses.",
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Real sites,"
        accent="running live."
        intro="Every frame on this page is the actual website, not a screenshot. Click any one to open it."
      />
      <section className="wrap py-24 md:py-32">
        <Reveal className="mb-14">
          <p className="eyebrow mb-4">Client launches</p>
          <h2 className="display text-5xl">Built for clients</h2>
        </Reveal>
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {CLIENT_WORK.map((c, i) => (
            <Reveal as="li" key={c.url} delay={(i % 2) * 0.1}>
              <a href={c.url} target="_blank" rel="noopener" className="group block">
                <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2">
                  <LivePreview url={c.url} title={`${c.name} website`} />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <p className="display text-3xl">{c.name}</p>
                  <span className="text-sm text-fog">{c.kind}</span>
                </div>
                <p className="mt-1 text-sm text-mist">{c.note}</p>
              </a>
            </Reveal>
          ))}
        </ul>
      </section>
      <section className="border-t border-line bg-ink-2">
        <div className="wrap py-24 md:py-32">
          <Reveal className="mb-12 max-w-2xl">
            <p className="eyebrow mb-4">Concept builds</p>
            <h2 className="display text-5xl">Built for your industry</h2>
            <p className="mt-5 text-mist">
              Full website concepts we designed for real local businesses. This is the free mockup we&apos;d make for
              you, done ahead of time.
            </p>
          </Reveal>
          <WorkGrid />
        </div>
      </section>
    </>
  );
}
