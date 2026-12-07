import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { LivePreview } from "@/components/LivePreview";
import { SERVICES } from "@/data/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Websites, Google Business Profile management, local SEO, reviews and Meta ads for local businesses.",
};

function GoogleCard() {
  return (
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl border border-line bg-ink-2 p-6">
      <div className="w-full max-w-[380px] rounded-2xl bg-[oklch(98%_0.003_250)] p-5 font-[Arial,sans-serif] text-[oklch(22%_0.01_250)] shadow-[0_40px_100px_-30px_oklch(0%_0_0/0.9)]">
        <div className="mb-4 rounded-full border border-[oklch(90%_0.005_250)] px-3 py-1.5 text-xs text-[oklch(50%_0.01_250)]">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className="mr-1.5 inline-block align-[-1px]">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          plumber near me
        </div>
        <p className="text-lg font-bold">Your Business</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm">
          <b>5.0</b> <span className="tracking-wider text-[oklch(80%_0.16_85)]">★★★★★</span>
          <span className="text-xs text-[oklch(50%_0.01_250)]">Google reviews</span>
        </p>
        <p className="text-xs text-[oklch(50%_0.01_250)]">Plumber · Columbia, MD · Open now</p>
        <div className="my-4 flex gap-2 text-xs">
          <span className="rounded-full bg-[oklch(55%_0.18_255)] px-3 py-1.5 text-white">Call</span>
          <span className="rounded-full border border-[oklch(88%_0.005_250)] px-3 py-1.5 text-[oklch(50%_0.18_255)]">Directions</span>
          <span className="rounded-full border border-[oklch(88%_0.005_250)] px-3 py-1.5 text-[oklch(50%_0.18_255)]">Website</span>
        </div>
        <p className="rounded-lg bg-[oklch(95%_0.004_250)] p-3 text-xs leading-relaxed">
          &ldquo;Showed up same day and fixed it fast. Highly recommend.&rdquo;
        </p>
      </div>
      <span className="absolute bottom-4 right-5 text-[0.65rem] text-fog">Example profile, for illustration</span>
    </div>
  );
}

const VISUALS = [
  <LivePreview key="web" url="https://thryveops-previews.vercel.app/plumbgreat-plumbing" title="Plumbing website concept" />,
  <GoogleCard key="gbp" />,
  <div key="ig" className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
    <Image
      src="/images/ig_profile_screenshot.png"
      alt="ThryveOps Instagram profile"
      fill
      sizes="(min-width: 768px) 50vw, 100vw"
      className="object-cover object-top"
    />
  </div>,
];

const EXTRAS = [
  ["Free homepage mockup before you commit", "You approve every page before launch", "Your domain and content, always yours"],
  ["We audit your profile and fix what is missing", "Tap tags and text requests bring in reviews", "A plain-English report every month"],
  ["Includes everything in Grow", "Social media only: from $750/mo", "Ads only: from $1,000/mo + ad spend"],
];

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Get found. Get chosen."
        accent="Get the call."
        intro="Three services that work together: a website that converts, a Google presence that ranks, and ads that bring in more. Bundle them in a monthly plan, or start with one."
      />
      {SERVICES.map((s, i) => (
        <section key={s.n} className={`border-b border-line ${i % 2 ? "bg-ink-2" : ""}`}>
          <div className="wrap grid items-center gap-14 py-24 md:grid-cols-2 md:py-32">
            <Reveal className={i % 2 ? "md:order-2" : ""}>
              <p className="eyebrow mb-5">Service {s.n}</p>
              <h2 className="display text-[clamp(2.4rem,4.8vw,4.2rem)]">{s.title}</h2>
              <p className="mt-6 max-w-md text-lg text-mist">{s.short}</p>
              <ul className="mt-8 grid gap-3 text-mist sm:grid-cols-2">
                {[...s.points, ...EXTRAS[i]].map((p) => (
                  <li key={p} className="flex gap-3 text-sm">
                    <span className="text-[var(--accent)]">—</span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Link href="/contact" className="btn-primary chrome">
                  Get my free mockup <span aria-hidden="true">→</span>
                </Link>
                <span className="text-sm font-semibold">{s.from}</span>
              </div>
            </Reveal>
            <Reveal delay={0.12} className={i % 2 ? "md:order-1" : ""}>
              {VISUALS[i]}
            </Reveal>
          </div>
        </section>
      ))}
    </>
  );
}
