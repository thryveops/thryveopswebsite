import buildsJson from "./builds.json";

export const CONTACT_EMAIL = "contact@thryveops.com";
export const CALENDLY = "https://calendly.com/contact-thryveops/30min";
export const INSTAGRAM = "https://www.instagram.com/thryveops/";
export const FORMSPREE = "https://formspree.io/f/mgvzlqdk";

/** Holiday offer. The site turns it on and off by date in the visitor's browser. */
export const HOLIDAY = {
  start: { month: 12, day: 1 },
  end: { month: 12, day: 31 },
  headline: "Holiday offer",
  offer: "Start any monthly plan by Dec 31 and your first month is free.",
  fine: "Applies to the first month of Care, Grow or Dominate for new clients who sign by December 31. Setup fees and ad spend are not included.",
};

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export const INDUSTRIES = [
  "Home Services",
  "Barbershops",
  "Cafés",
  "Restaurants",
  "Auto Detailing",
  "Contractors",
  "Family Entertainment",
  "Nail & Beauty",
  "Tattoo Studios",
  "Fitness",
];

export type Plan = {
  name: string;
  price: string;
  per: string;
  pitch: string;
  features: string[];
  terms: string;
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    name: "Care",
    price: "$150",
    per: "/mo",
    pitch: "Your site kept fast, secure and up to date.",
    features: [
      "Hosting, SSL and daily backups",
      "Uptime and security monitoring",
      "Up to 1 hour of edits a month",
      "Google Analytics setup",
    ],
    terms: "No setup fee · Month to month",
  },
  {
    name: "Grow",
    price: "$500",
    per: "/mo",
    pitch: "More calls from Google, every month.",
    features: [
      "Everything in Care",
      "Google Business Profile management",
      "Local SEO + a new page every month",
      "Review requests by text and email",
      "Monthly results report",
      "Quarterly strategy call",
    ],
    terms: "Setup from $299 · 6-month minimum",
    featured: true,
  },
  {
    name: "Dominate",
    price: "$1,750",
    per: "/mo + ad spend",
    pitch: "Ad dollars behind everything Grow does.",
    features: [
      "Everything in Grow",
      "Facebook and Instagram ads",
      "12 social posts a month",
      "Campaign landing pages",
      "Monthly performance call",
    ],
    terms: "Setup from $500 · 3-month minimum",
  },
];

export const ONE_TIME = [
  { name: "Starter Website", price: "$1,500", desc: "Up to 5 pages, quote or contact form, 2 rounds of revisions" },
  { name: "Business Website", price: "$3,000", desc: "Up to 10 pages, service-area pages, booking or quote flow, 3 rounds of revisions" },
  { name: "Custom Build", price: "From $5,000", desc: "Online store, client portal, integrations or a web app" },
  { name: "$0-Down Website", price: "$0", desc: "A Starter or Business site when you sign a 12-month Grow plan" },
  { name: "Google Profile Setup", price: "$299", desc: "Claimed, verified and fully filled out" },
  { name: "Logo & Brand Kit", price: "$500", desc: "Logo, colors, fonts and social media templates" },
  { name: "NFC Review Tags", price: "$40 each", desc: "Tap-to-review tags for your counter, truck or front desk" },
  { name: "Extra Page", price: "$150", desc: "Added to your site after launch" },
];

export const FAQS = [
  {
    q: "Do you require long-term contracts?",
    a: "Care is month to month. Grow has a 6-month minimum and Dominate starts with 3 months, because Google and ads take time to show results. After that, you stay because it is working.",
  },
  {
    q: "What does a $0-down website mean?",
    a: "Sign up for Grow for 12 months and we build your Starter or Business website with no upfront cost. If you cancel before the 12 months are up, the rest of the build cost is due.",
  },
  {
    q: "How quickly will I see results?",
    a: "Ads can bring in leads within a few weeks of launch. Google profile and SEO work usually takes 60 to 90 days to build momentum. We set realistic expectations during your free audit.",
  },
  {
    q: "Do the plans include ad spend?",
    a: "No. Ad spend goes straight to Meta or Google on your own card, with no markup from us. Our fee covers strategy, creative and management.",
  },
  {
    q: "What are NFC review tags?",
    a: "Small tap-to-review tags for your counter, truck or front desk. Customers tap them with their phone and land straight on your Google review page.",
  },
  {
    q: "Who owns my website?",
    a: "You do. Your domain, your content and your Google profile stay in your name. If you ever leave, you take all of it with you.",
  },
];

export const SERVICES = [
  {
    n: "01",
    title: "Websites that win the call",
    short: "Fast, custom, mobile-first sites built around one goal: getting the phone to ring.",
    points: [
      "Custom design, never a template",
      "Click-to-call, quote and booking forms",
      "Service-area pages for every town you serve",
      "Hosting, backups and edits handled on Care",
    ],
    from: "From $1,500, or $0 down with Grow",
  },
  {
    n: "02",
    title: "Google profile & reviews",
    short: "We run your Google Business Profile and help happy customers leave 5-star reviews.",
    points: [
      "Profile claimed, verified and fully filled out",
      "Weekly posts, photos and Q&A updates",
      "Review requests by text and email",
      "NFC tap-to-review tags for your counter or truck",
    ],
    from: "Included in Grow, from $500/mo",
  },
  {
    n: "03",
    title: "Meta ads & social",
    short: "Facebook and Instagram campaigns plus content that keeps you top of mind.",
    points: [
      "Targeting by town and radius",
      "Campaign landing pages built in-house",
      "12 designed social posts a month",
      "Ad spend paid straight to Meta, no markup",
    ],
    from: "Included in Dominate, from $1,750/mo",
  },
];

export const PROCESS = [
  {
    n: "01",
    title: "Free mockup & audit",
    body: "Tell us about your business. We design a mockup of your new homepage and review your Google profile, free, before you commit to anything.",
  },
  {
    n: "02",
    title: "Build & launch",
    body: "We build your site, set up your Google profile and tracking, and launch. You approve every page before it goes live.",
  },
  {
    n: "03",
    title: "Grow every month",
    body: "We post to your profile, add pages, bring in reviews and send a plain-English report each month on calls, clicks and reviews.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "ThryveOps built us a website that completely transformed how customers find us online. Our client inquiries went through the roof almost immediately after launch.",
    name: "Ahmad A.",
    company: "410 Odd Jobs Co.",
    logo: "/images/odd_jobs_logo.png",
  },
  {
    quote:
      "Before ThryveOps, my brand was scattered across a dozen platforms with no real home base. Now everything lives in one clean, professional website I'm proud to send people to.",
    name: "Hannah Moon",
    company: "Content Creator",
    logo: "/images/hannah_moon_logo.png",
  },
  {
    quote:
      "ThryveOps ran our Meta ads and grew our Instagram following by over 10,000 in a single month. They don't just run ads, they build real momentum.",
    name: "Noah W.",
    company: "Aloura",
    logo: "/images/aloura_logo.jpeg",
  },
];

export const CLIENT_WORK = [
  { name: "410 Odd Jobs Co.", kind: "Home services", url: "https://410oddjobs.com/", note: "Website, service-area pages and local SEO" },
  { name: "Mental Game", kind: "Music & wellness", url: "https://www.mentalgame.company/", note: "Brand identity and website" },
  { name: "NYX", kind: "Club & lounge", url: "https://nyxnights.club/", note: "Full branding and CMS build, launched in 3 weeks" },
  { name: "Big League Barbershop", kind: "Barbershop", url: "https://big-league-barbershop.vercel.app", note: "Custom Square booking flow, team profiles and gallery" },
];

export const TEAM = [
  { name: "Karl Quist-Therson", role: "CEO & Co-Founder", img: "/images/karl.png" },
  { name: "Jacob Skintges", role: "CMO & Co-Founder", img: "/images/jacob.png" },
  { name: "Ethan Addo", role: "CFO & Co-Founder", img: "/images/ethan.png" },
  { name: "Shiva Sharma", role: "CTO & Co-Founder", img: "/images/shiva.png" },
];

/* ---------- concept builds (from thryveops-previews) ---------- */
const PREVIEW_BASE = "https://thryveops-previews.vercel.app/";
const OVERRIDE: Record<string, string> = {
  "little-tina-cafe": "https://little-tina-cafe.vercel.app",
  "big-league-barbershop": "https://big-league-barbershop.vercel.app",
};
export type Build = {
  slug: string;
  group: string;
  name: string;
  kind: string;
  place: string;
  blurb: string;
  url: string;
};
export const BUILDS: Build[] = (buildsJson as Omit<Build, "url">[]).map((b) => ({
  ...b,
  url: OVERRIDE[b.slug] ?? PREVIEW_BASE + b.slug,
}));
export const BUILD_GROUPS = Array.from(new Set(BUILDS.map((b) => b.group))).filter((g) => g !== "featured");
export const HERO_BUILDS = ["plumbgreat-plumbing", "little-tina-cafe", "big-league-barbershop"]
  .map((s) => BUILDS.find((b) => b.slug === s))
  .filter(Boolean) as Build[];
