import { ChromeStar } from "./ChromeStar";
import { WordRise } from "./Reveal";
import { Snowfall } from "./Season";

export function PageHeader({
  eyebrow,
  title,
  accent,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <Snowfall density={40} />
      {/* a quiet echo of the homepage hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 -top-56 -z-10 size-[760px] opacity-40"
      >
        <ChromeStar className="size-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_left,oklch(15.5%_0.006_255/0.9)_30%,transparent_75%)]"
      />
      <div className="wrap pb-20 pt-16 md:pb-28 md:pt-24">
        <p className="mono-label mb-6">{eyebrow}</p>
        <h1 className="max-w-5xl text-[clamp(2.8rem,7vw,6.4rem)] font-light leading-[0.98] tracking-[-0.05em]">
          <WordRise text={title} className="block" />
          {accent && (
            <WordRise text={accent} className="block text-fog" delay={0.2} />
          )}
        </h1>
        {intro && (
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist">
            {intro}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
