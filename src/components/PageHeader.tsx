import { WordRise } from "./Reveal";
import { Snowfall } from "./Season";

export function PageHeader({
  eyebrow,
  title,
  accent,
  intro,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <Snowfall density={40} />
      <div
        aria-hidden="true"
        className="absolute -top-40 left-0 -z-10 h-[520px] w-[820px] rounded-full bg-[radial-gradient(closest-side,oklch(100%_0_0/0.07),transparent)]"
      />
      <div className="wrap pb-20 pt-16 md:pb-28 md:pt-24">
        <p className="eyebrow mb-6">{eyebrow}</p>
        <h1 className="display max-w-5xl text-[clamp(3rem,7.4vw,6.6rem)]">
          <WordRise text={title} className="block" />
          {accent && <WordRise text={accent} className="block italic text-[var(--accent)]" delay={0.2} />}
        </h1>
        {intro && <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist">{intro}</p>}
      </div>
    </section>
  );
}
