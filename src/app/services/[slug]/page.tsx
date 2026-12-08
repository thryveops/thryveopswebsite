import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { StarMark } from "@/components/StarMark";
import { FinalCta } from "@/components/home/Sections";
import { CALENDLY, PILLARS } from "@/data/site";
import {
  PILLAR_STEPS,
  SERVICES_V2,
  serviceBySlug,
  servicesFor,
} from "@/data/services";

export function generateStaticParams() {
  return SERVICES_V2.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return { title: s.name, description: `${s.headline} ${s.summary}` };
}

export default function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // the slug is read inside Suspense so every service link shares one prefetched shell
  return (
    <Suspense fallback={<div className="min-h-[80svh]" />}>
      <ServiceBody params={params} />
    </Suspense>
  );
}

async function ServiceBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();

  const pillar = PILLARS.find((p) => p.name === s.pillar)!;
  const steps = PILLAR_STEPS[s.pillar];
  const related = servicesFor(s.pillar).filter((r) => r.slug !== s.slug);

  return (
    <>
      <PageHeader
        eyebrow={`${s.pillar} · ${s.name}`}
        title={s.headline}
        intro={s.summary}
      >
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={CALENDLY}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary chrome"
          >
            Book a free call <span aria-hidden="true">→</span>
          </a>
          <Link href={`/contact?service=${s.slug}`} className="btn-ghost">
            Start a project
          </Link>
        </div>
      </PageHeader>

      {/* problem + what's included */}
      <section className="wrap grid gap-14 py-24 md:grid-cols-2 md:py-32">
        <Reveal>
          <p className="mono-label mb-5">Why it matters</p>
          <p className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-light leading-[1.2] tracking-[-0.03em]">
            {s.problem}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mono-label mb-5">What&apos;s included</p>
          <ul className="border-t border-line">
            {s.included.map((item) => (
              <li
                key={item}
                className="flex items-start gap-4 border-b border-line py-4 text-mist"
              >
                <StarMark
                  className="mt-1.5 size-3 shrink-0"
                  color={pillar.tint}
                />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* how it works */}
      <section className="border-y border-line bg-ink-2">
        <div className="wrap py-24 md:py-28">
          <Reveal className="mb-12">
            <p className="mono-label mb-5">How it works</p>
            <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-light leading-[1] tracking-[-0.05em]">
              Four steps, <span className="text-fog">no surprises.</span>
            </h2>
          </Reveal>
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((st, i) => (
              <Reveal
                as="li"
                key={st.title}
                delay={i * 0.06}
                className="bg-ink-2 p-7"
              >
                <p className="mono-label">Step 0{i + 1}</p>
                <h3 className="mt-4 text-xl font-light tracking-[-0.03em]">
                  {st.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">
                  {st.body}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* proof */}
      {s.proof && (
        <section className="wrap py-24 md:py-28">
          <Reveal className="grid gap-8 rounded-3xl border border-line p-8 md:grid-cols-[0.7fr_1.3fr] md:p-12">
            <div>
              <p className="mono-label mb-4">Client work</p>
              <p className="text-2xl font-light tracking-[-0.03em]">
                {s.proof.client}
              </p>
              <p className="mt-1 text-sm text-fog">{s.proof.note}</p>
              {s.proof.url && (
                <a
                  href={s.proof.url}
                  target="_blank"
                  rel="noopener"
                  className="link-underline mt-6 inline-block text-sm text-mist hover:text-paper"
                >
                  Visit the live site ↗
                </a>
              )}
            </div>
            {s.proof.quote ? (
              <blockquote className="text-[clamp(1.3rem,2.2vw,1.8rem)] font-light leading-[1.3] tracking-[-0.02em]">
                <span style={{ color: pillar.tint }}>&ldquo;</span>
                {s.proof.quote}
                <span style={{ color: pillar.tint }}>&rdquo;</span>
              </blockquote>
            ) : (
              <p className="self-center text-mist">
                Ask us about this project on your free call. We&apos;re happy to
                walk you through how it works.
              </p>
            )}
          </Reveal>
        </section>
      )}

      {/* price + faq */}
      <section
        className={`wrap grid gap-14 pb-24 md:grid-cols-[0.8fr_1.2fr] md:pb-32 ${s.proof ? "" : "pt-24 md:pt-32"}`}
      >
        <Reveal>
          <p className="mono-label mb-5">Pricing</p>
          <p className="text-[clamp(2rem,3.6vw,3rem)] font-light tracking-[-0.04em]">
            {s.price}
          </p>
          <p className="mt-3 max-w-xs text-sm text-mist">
            A starting price. You get a fixed quote after the free call.
          </p>
          <Link
            href="/pricing"
            className="link-underline mt-6 inline-block text-sm text-mist hover:text-paper"
          >
            See all pricing →
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mono-label mb-5">Questions</p>
          <div className="border-t border-line">
            {s.faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-fog transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-6 pr-14 leading-relaxed text-mist">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* related */}
      <section className="border-t border-line">
        <div className="wrap py-20">
          <p className="mono-label mb-8">More in {s.pillar}</p>
          <ul className="grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/services/${r.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line p-6 transition-colors hover:border-line-strong"
                >
                  <span className="text-xl font-light tracking-[-0.03em]">
                    {r.name}
                  </span>
                  <span className="mt-2 flex-1 text-sm text-mist">
                    {r.summary}
                  </span>
                  <span className="mt-6 text-sm text-fog transition-colors group-hover:text-paper">
                    Learn more →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
