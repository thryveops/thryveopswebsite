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

/** What scrolls under the homepage hero. */
export const CAPABILITIES = [
  "Websites",
  "Web apps",
  "Client portals",
  "Google profiles",
  "Local SEO",
  "Reviews",
  "Social media",
  "Meta ads",
  "Lead lists",
  "Dashboards",
  "Workflow automation",
  "AI tools",
];

/** The three service pillars (see the v2 positioning doc). */
export const PILLARS = [
  {
    n: "01",
    name: "Build",
    tagline: "Websites and software that bring in work.",
    short:
      "Fast, custom websites and web apps, built around what your customers need to do next: call, book, buy or log in.",
    services: ["Websites", "Web apps & portals", "CMS", "Website care"],
    from: "Websites from $750",
    tint: "oklch(92% 0.01 250)",
  },
  {
    n: "02",
    name: "Grow",
    tagline: "Marketing that puts you in front of customers.",
    short:
      "We run your Google profile, reviews, social media and Meta ads as one plan, and report on what it brings in.",
    services: [
      "Google profile & local SEO",
      "Reviews",
      "Social media",
      "Meta ads",
    ],
    from: "Plans from $1,500/mo",
    tint: "oklch(83% 0.11 82)",
  },
  {
    n: "03",
    name: "Automate",
    tagline: "Data and automation that give you hours back.",
    short:
      "Lead lists and market data from public sources, live dashboards, and workflows and AI tools that do the busywork for you.",
    services: [
      "Lead lists & market data",
      "Dashboards",
      "Workflow automation",
      "AI tools",
    ],
    from: "Automations from $750",
    tint: "oklch(72% 0.09 250)",
  },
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
    price: "$1,500",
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
    price: "$2,500",
    per: "/mo + ad spend",
    pitch: "Ad dollars behind everything Grow does.",
    features: [
      "Everything in Grow",
      "Facebook and Instagram ads",
      "Social media posts",
      "Campaign landing pages",
      "Monthly performance call",
    ],
    terms: "Setup from $500 · 3-month minimum",
  },
];

export const ONE_TIME = [
  {
    name: "Starter Website",
    price: "From $750",
    desc: "Up to 5 pages, quote or contact form, 2 rounds of revisions",
  },
  {
    name: "Business Website",
    price: "From $1,500",
    desc: "Up to 10 pages, service-area pages, booking or quote flow, 3 rounds of revisions",
  },
  {
    name: "Custom Website",
    price: "From $2,000",
    desc: "Online store, integrations and custom features",
  },
  {
    name: "Web App or Portal",
    price: "From $7,500",
    desc: "Client portals, internal tools and web apps",
  },
  {
    name: "CMS",
    price: "By quote, from ~$1,500",
    desc: "Edit your own pages, blog or listings without a developer",
  },
  {
    name: "$0-Down Website",
    price: "$0",
    desc: "A Starter or Business site when you sign 12 months of Care or Grow",
  },
  {
    name: "Lead List",
    price: "By quote",
    desc: "Targeted business or contact list from public sources",
  },
  {
    name: "Workflow Automation",
    price: "From $750",
    desc: "Connect your tools so leads, invoices and follow-ups move on their own",
  },
  {
    name: "Dashboard",
    price: "From $1,000",
    desc: "Sales, ads and leads in one live view, plus a monthly service fee",
  },
  {
    name: "AI Assistant or Tool",
    price: "From $1,500",
    desc: "Chat assistants, AI intake forms and document automation, plus a monthly service fee",
  },
  {
    name: "Custom Data Project",
    price: "From $1,500",
    desc: "Market or competitor data collected and cleaned for you",
  },
  {
    name: "Recurring Data Feed",
    price: "From $250/mo",
    desc: "Fresh lead or market data delivered on a schedule",
  },
  {
    name: "Google Profile Setup",
    price: "$150",
    desc: "Claimed, verified and fully filled out",
  },
  {
    name: "Logo & Brand Kit",
    price: "From $500",
    desc: "Logo, colors, fonts and social media templates",
  },
  {
    name: "NFC Review Tags",
    price: "$40 each",
    desc: "Tap-to-review tags for your counter, truck or front desk. Bulk pricing available",
  },
  {
    name: "Extra Page",
    price: "From $100",
    desc: "Added to your site after launch",
  },
];

/** Starting prices for one-time work, shown under the plan cards on the homepage. */
export const PROJECT_FROM = [
  { label: "Websites", price: "$750" },
  { label: "Custom sites", price: "$2,000" },
  { label: "Web apps", price: "$7,500" },
  { label: "Automations", price: "$750" },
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

export const PROCESS = [
  {
    n: "01",
    title: "Free call",
    body: "30 minutes on your business, your goals and what's slowing you down. No pitch deck, no pressure.",
  },
  {
    n: "02",
    title: "Plan & quote",
    body: "You get a written plan and a fixed quote. Website projects come with a free homepage mockup, so you see it before you pay.",
  },
  {
    n: "03",
    title: "Build & launch",
    body: "We build it, connect your tools and launch. You approve every page, campaign and workflow before it goes live.",
  },
  {
    n: "04",
    title: "Run & improve",
    body: "Monthly plans keep it working: updates, new pages and automations, and a plain-English report on what it brought in.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "ThryveOps built us a website that completely transformed how customers find us online. Our client inquiries went through the roof almost immediately after launch.",
    name: "Ahmad A.",
    company: "410 Odd Jobs Co.",
    logo: "/images/odd_jobs_logo.png",
    pillar: "Build",
  },
  {
    quote:
      "Before ThryveOps, my brand was scattered across a dozen platforms with no real home base. Now everything lives in one clean, professional website I'm proud to send people to.",
    name: "Hannah Moon",
    company: "Content Creator",
    logo: "/images/hannah_moon_logo.png",
    pillar: "Build",
  },
  {
    quote:
      "ThryveOps ran our Meta ads and grew our Instagram following by over 10,000 in a single month. They don't just run ads, they build real momentum.",
    name: "Noah W.",
    company: "Aloura",
    logo: "/images/aloura_logo.jpeg",
    pillar: "Grow",
  },
];

export const CLIENT_WORK = [
  {
    name: "Pour Me Up",
    kind: "Music artist",
    url: "https://pourmeup.co/",
    note: "Artist website for dmvaidan",
    pillars: ["Build"],
  },
  {
    name: "Osmeac Solutions",
    kind: "Hospitality staffing",
    url: "https://osmeacsolutions.net/",
    note: "Website for a veteran-led staffing company in Tampa",
    pillars: ["Build"],
  },
  {
    name: "410 Odd Jobs Co.",
    kind: "Home services",
    url: "https://410oddjobs.com/",
    note: "Website, service-area pages and local SEO",
    pillars: ["Build", "Grow"],
  },
  {
    name: "Mental Game",
    kind: "Music & wellness",
    url: "https://www.mentalgame.company/",
    note: "Brand identity and website",
    pillars: ["Build"],
  },
  {
    name: "NYX",
    kind: "Club & lounge",
    url: "https://nyxnights.club/",
    note: "Full branding and CMS build, launched in 3 weeks",
    pillars: ["Build"],
  },
  {
    name: "Big League Barbershop",
    kind: "Barbershop",
    url: "https://big-league-barbershop.vercel.app",
    note: "Custom Square booking flow, team profiles and gallery",
    pillars: ["Build"],
  },
];

export const TEAM = [
  {
    name: "Karl Quist-Therson",
    role: "CEO & Co-Founder",
    img: "/images/karl.png",
  },
  {
    name: "Jacob Skintges",
    role: "CMO & Co-Founder",
    img: "/images/jacob.png",
  },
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
export const BUILDS: Build[] = (buildsJson as Omit<Build, "url">[]).map(
  (b) => ({
    ...b,
    url: OVERRIDE[b.slug] ?? PREVIEW_BASE + b.slug,
  }),
);
export const BUILD_GROUPS = Array.from(
  new Set(BUILDS.map((b) => b.group)),
).filter((g) => g !== "featured");
export const HERO_BUILDS = [
  "plumbgreat-plumbing",
  "little-tina-cafe",
  "big-league-barbershop",
]
  .map((s) => BUILDS.find((b) => b.slug === s))
  .filter(Boolean) as Build[];
