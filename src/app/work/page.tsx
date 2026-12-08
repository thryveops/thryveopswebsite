import type { Metadata } from "next";
import { Reveal, WordRise } from "@/components/Reveal";
import { CALENDLY, CONTACT_EMAIL } from "@/data/site";
import { FloatingStars } from "./FloatingStars";
import { WorkGallery } from "./WorkGallery";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Client websites, marketing work and website concepts by ThryveOps. Every frame is the live site.",
};

export default function WorkPage() {
  return (
    <div className="relative isolate overflow-hidden">
      <FloatingStars />

      <section className="wrap pb-28 pt-16 md:pb-40 md:pt-24">
        <div className="mb-10 text-center">
          <p className="mono-label mb-6">Work</p>
          <h1 className="text-[clamp(3rem,7vw,6.4rem)] font-light leading-[0.98] tracking-[-0.05em]">
            <WordRise text="Selected projects" />
          </h1>
          <p className="mx-auto mt-6 max-w-md text-mist">
            Client launches and the concepts we&apos;ve designed. Every frame is
            the real site, running. Click any one to open it.
          </p>
        </div>

        <WorkGallery />

        <Reveal className="mt-32 text-center">
          <p className="text-mist">
            Looking for a partner on your next project?
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${CONTACT_EMAIL}`} className="btn-ghost">
              {CONTACT_EMAIL} <span aria-hidden="true">↘</span>
            </a>
            <a
              href={CALENDLY}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary chrome"
            >
              Book a free call <span aria-hidden="true">→</span>
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
