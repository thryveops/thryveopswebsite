import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { FinalCta, Marquee, Process, ServicesList, Testimonials, WorkRail } from "@/components/home/Sections";
import { PlanCards } from "@/components/PlanCards";
import { Reveal } from "@/components/Reveal";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <ServicesList />
      <WorkRail />
      <Process />
      <section className="wrap pb-28 md:pb-40">
        <Reveal className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-5">Plans</p>
            <h2 className="display text-[clamp(2.6rem,5.5vw,4.8rem)]">
              Simple monthly <em className="text-[var(--accent)]">plans.</em>
            </h2>
          </div>
          <Link href="/pricing" className="link-underline text-sm font-semibold">
            Full pricing and one-time projects →
          </Link>
        </Reveal>
        <PlanCards />
      </section>
      <Testimonials />
      <FinalCta />
    </>
  );
}
