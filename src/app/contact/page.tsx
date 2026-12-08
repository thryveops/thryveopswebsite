import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { CALENDLY, CONTACT_EMAIL, INSTAGRAM } from "@/data/site";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project with ThryveOps: websites, marketing, data and automation. Send a short brief or book a free call.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Start a project"
        title="Tell us what"
        accent="you're building."
        intro="Fill in the blanks below. It takes about a minute, and it helps us make the first call useful."
      >
        <div className="mt-12 grid gap-4 md:grid-cols-[1.2fr_1fr_1fr]">
          <a
            href={CALENDLY}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-6 rounded-2xl border border-line-strong bg-ink-2/70 p-6 backdrop-blur-md transition-colors hover:border-paper"
          >
            <span>
              <span className="mono-label block">Prefer to talk?</span>
              <span className="mt-2 block text-lg font-light tracking-[-0.02em]">
                Book a free 30-minute call
              </span>
            </span>
            <span
              aria-hidden="true"
              className="text-xl text-fog transition-transform group-hover:translate-x-1 group-hover:text-paper"
            >
              →
            </span>
          </a>
          <div className="rounded-2xl border border-line p-6">
            <span className="mono-label block">Email</span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="link-underline mt-2 inline-block text-lg font-light"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <span className="mono-label block">Based in</span>
            <p className="mt-2 text-lg font-light">
              Columbia, MD ·{" "}
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener"
                className="link-underline"
              >
                @thryveops
              </a>
            </p>
          </div>
        </div>
      </PageHeader>

      <section className="wrap py-20 md:py-28">
        <Reveal>
          <Suspense fallback={<div className="h-[1200px]" />}>
            <ContactForm />
          </Suspense>
        </Reveal>
      </section>
    </>
  );
}
