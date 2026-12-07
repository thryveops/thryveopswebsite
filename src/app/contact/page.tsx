import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { CALENDLY, CONTACT_EMAIL } from "@/data/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask ThryveOps for a free homepage mockup and Google profile check.",
};

const STEPS = [
  "We reply within 24 hours",
  "We design a free mockup of your homepage",
  "A short call to walk you through it",
  "A plan and price if it's a good fit",
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's get you"
        accent="more customers."
        intro="Tell us about your business. We'll reply within 24 hours to set up your free homepage mockup and Google profile check."
      />
      <section className="wrap grid gap-16 py-24 md:grid-cols-[0.8fr_1.2fr] md:py-32">
        <Reveal>
          <p className="eyebrow mb-6">What happens next</p>
          <ol className="space-y-5">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-5">
                <span className="display text-3xl leading-none text-[var(--accent)]">{i + 1}</span>
                <span className="pt-1 text-mist">{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-14 space-y-6 border-t border-line pt-10 text-sm">
            <div>
              <p className="eyebrow mb-2">Email</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="link-underline text-lg text-paper">
                {CONTACT_EMAIL}
              </a>
            </div>
            <div>
              <p className="eyebrow mb-2">Rather talk now?</p>
              <a href={CALENDLY} target="_blank" rel="noopener" className="link-underline text-lg text-paper">
                Book a call on our calendar →
              </a>
            </div>
            <div>
              <p className="eyebrow mb-2">Based in</p>
              <p className="text-lg text-paper">Columbia, MD · serving MD, VA and FL</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <Suspense fallback={<div className="h-[640px] rounded-3xl border border-line bg-ink-2" />}>
            <ContactForm />
          </Suspense>
        </Reveal>
      </section>
    </>
  );
}
