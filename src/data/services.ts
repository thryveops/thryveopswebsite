/**
 * One page per service at /services/[slug], grouped by the three pillars.
 * Prices are placeholders until pricing is finalized with Karl.
 */

export type Pillar = "Build" | "Grow" | "Automate";

export type Service = {
  slug: string;
  pillar: Pillar;
  name: string;
  /** One-line outcome for the client, used as the page headline. */
  headline: string;
  /** Short line for cards and meta descriptions. */
  summary: string;
  /** The problem it solves, 2–3 sentences. */
  problem: string;
  included: string[];
  price: string;
  proof?: { client: string; note: string; url?: string; quote?: string };
  faqs: { q: string; a: string }[];
};

export const PILLAR_STEPS: Record<Pillar, { title: string; body: string }[]> = {
  Build: [
    {
      title: "Free call",
      body: "We learn what the site or app needs to do and who it is for.",
    },
    {
      title: "Mockup & quote",
      body: "You see the design and a fixed quote before anything is built.",
    },
    {
      title: "Build & review",
      body: "We build it, you review every page, and we make the changes.",
    },
    {
      title: "Launch & care",
      body: "We launch, then keep it fast, secure and up to date.",
    },
  ],
  Grow: [
    {
      title: "Free call",
      body: "We look at where your customers come from today and where they are slipping away.",
    },
    {
      title: "Audit & plan",
      body: "You get a plain-English plan for your profile, reviews, social and ads.",
    },
    {
      title: "Set up",
      body: "We fix what is missing, connect tracking and launch the first campaigns.",
    },
    {
      title: "Run & report",
      body: "We run it every month and show you what it brought in.",
    },
  ],
  Automate: [
    {
      title: "Free call",
      body: "You show us the repetitive work, the spreadsheets and the data you wish you had.",
    },
    {
      title: "Scope & quote",
      body: "We map what to build, what it connects to, and give you a fixed quote.",
    },
    {
      title: "Build & test",
      body: "We build it on your tools and test it with your real data.",
    },
    {
      title: "Hand off & support",
      body: "We train your team and keep it running with a monthly service plan.",
    },
  ],
};

export const SERVICES_V2: Service[] = [
  // ── Build ──────────────────────────────────────────────
  {
    slug: "websites",
    pillar: "Build",
    name: "Websites",
    headline: "A website that turns visitors into customers.",
    summary:
      "Fast, custom, mobile-first sites built around what you want visitors to do next.",
    problem:
      "Most small-business sites look fine but do nothing: slow on phones, hard to find on Google, and no clear way to call, book or buy. We design every page around the one action that brings you work.",
    included: [
      "Custom design, never a template",
      "Mobile-first and fast to load",
      "Click-to-call, quote and booking forms",
      "Service-area pages for the towns you serve",
      "Basic SEO and Google Analytics",
      "Your domain and content, always yours",
    ],
    price: "From $750",
    proof: {
      client: "410 Odd Jobs Co.",
      note: "Website, service-area pages and local SEO",
      url: "https://410oddjobs.com/",
      quote:
        "ThryveOps built us a website that completely transformed how customers find us online. Our client inquiries went through the roof almost immediately after launch.",
    },
    faqs: [
      {
        q: "How long does a website take?",
        a: "Most sites launch within a few weeks of the mockup being approved. Bigger builds get a timeline in the quote.",
      },
      {
        q: "Do I own the site?",
        a: "Yes. Your domain, your content and your Google profile are always yours, even if you leave.",
      },
      {
        q: "Can I start with no money down?",
        a: "Yes. A Starter or Business site can be $0 down when you sign 12 months of Care or Grow.",
      },
    ],
  },
  {
    slug: "web-apps",
    pillar: "Build",
    name: "Web apps & portals",
    headline: "Software built around how your business actually works.",
    summary:
      "Client portals, booking flows, internal tools and custom web apps.",
    problem:
      "Off-the-shelf software makes you bend your process to fit it. When a spreadsheet, three apps and a lot of copy-paste are holding things together, a small custom tool usually pays for itself.",
    included: [
      "Client portals and logins",
      "Custom booking and ordering flows",
      "Internal tools and admin dashboards",
      "Integrations with the tools you already use",
      "Hosting, monitoring and updates",
    ],
    price: "From $7,500",
    proof: {
      client: "Big League Barbershop",
      note: "Custom Square booking flow, team profiles and gallery",
      url: "https://big-league-barbershop.vercel.app",
    },
    faqs: [
      {
        q: "What does a web app cost?",
        a: "It depends on what it needs to do. After the free call you get a written scope and a fixed quote.",
      },
      {
        q: "Can it connect to my existing tools?",
        a: "Usually, yes. We connect to tools like Square, Stripe, Google Workspace and most CRMs.",
      },
    ],
  },
  {
    slug: "cms",
    pillar: "Build",
    name: "CMS",
    headline: "Update your own site without calling a developer.",
    summary:
      "A content system so you can edit pages, blog posts or listings yourself.",
    problem:
      "If every menu change, new listing or blog post needs a developer, your site goes stale. A CMS gives your team simple forms to update the site, while the design stays exactly as built.",
    included: [
      "Easy editing for pages, posts or listings",
      "Roles for your team",
      "Image uploads and previews before publishing",
      "Training for your team",
    ],
    price: "By quote, usually from $1,500",
    proof: {
      client: "NYX",
      note: "Full branding and CMS build, launched in 3 weeks",
      url: "https://nyxnights.club/",
    },
    faqs: [
      {
        q: "Can you add a CMS to my existing site?",
        a: "Often, yes. We'll look at your current site on the free call and tell you the best option.",
      },
      {
        q: "Is it hard to use?",
        a: "No. You edit content in simple forms, and we train your team before handing it over.",
      },
    ],
  },
  {
    slug: "website-care",
    pillar: "Build",
    name: "Website care",
    headline: "Your site kept fast, secure and up to date.",
    summary: "Hosting, security, backups and monthly edits, handled for you.",
    problem:
      "Websites break quietly: an expired certificate, a plugin update, a form that stops sending. Care keeps an eye on your site every day and makes the small changes you need each month.",
    included: [
      "Hosting, SSL and daily backups",
      "Uptime and security monitoring",
      "Monthly edits",
      "Google Analytics setup",
    ],
    price: "From $150/mo",
    faqs: [
      { q: "Is there a contract?", a: "No. Care is month to month." },
      {
        q: "Can you take over a site someone else built?",
        a: "Usually, yes. We'll check it on the free call first.",
      },
    ],
  },

  // ── Grow ───────────────────────────────────────────────
  {
    slug: "google-profile",
    pillar: "Grow",
    name: "Google profile & local SEO",
    headline: "Show up first when people nearby search for you.",
    summary: "Google Business Profile management and local SEO, every month.",
    problem:
      "For most local businesses, the Google profile gets more views than the website. If it is incomplete or inactive, the business down the street gets the call instead.",
    included: [
      "Profile audit and full setup",
      "Weekly posts, photos and updates",
      "Service-area pages and directory listings",
      "Keyword and ranking tracking",
      "Monthly results report",
    ],
    price: "Part of Grow, from $1,500/mo",
    proof: {
      client: "410 Odd Jobs Co.",
      note: "Website, service-area pages and local SEO",
      url: "https://410oddjobs.com/",
    },
    faqs: [
      {
        q: "How long until I see results?",
        a: "Most profiles improve within the first few months. Local SEO builds over time, which is why Grow has a 6-month minimum.",
      },
      {
        q: "Can you set up a profile I don't have yet?",
        a: "Yes. We can claim, verify and fully set up your profile.",
      },
    ],
  },
  {
    slug: "reviews",
    pillar: "Grow",
    name: "Reviews",
    headline: "More five-star reviews, without the awkward ask.",
    summary: "Review requests by text and email, plus tap-to-review tags.",
    problem:
      "Happy customers rarely leave reviews on their own. A simple, well-timed request turns the work you already do into the proof new customers look for.",
    included: [
      "Automatic review requests by text and email",
      "Tap-to-review NFC tags for your counter or truck",
      "Replies to reviews on your behalf",
      "Review growth in your monthly report",
    ],
    price: "Part of Grow, from $1,500/mo",
    faqs: [
      {
        q: "What are the tap-to-review tags?",
        a: "Small tags customers tap with their phone to land straight on your Google review page.",
      },
      {
        q: "Is this allowed by Google?",
        a: "Yes. We ask every customer the same way and never offer rewards for reviews.",
      },
    ],
  },
  {
    slug: "social-media",
    pillar: "Grow",
    name: "Social media",
    headline: "A social presence that keeps you top of mind.",
    summary: "Social media content and posting, planned and handled for you.",
    problem:
      "Posting consistently is hard when you're running a business. We plan, create and post content that fits your brand, so your pages stay active and on-message.",
    included: [
      "Monthly content plan",
      "Social media posts created and scheduled",
      "Captions and hashtags",
      "Monthly performance summary",
    ],
    price: "Part of Dominate, from $2,500/mo",
    proof: {
      client: "Aloura",
      note: "Meta ads and social media",
      quote:
        "ThryveOps ran our Meta ads and grew our Instagram following by over 10,000 in a single month. They don't just run ads, they build real momentum.",
    },
    faqs: [
      {
        q: "Which platforms do you post to?",
        a: "Usually Instagram and Facebook. We'll pick the right ones for your customers on the free call.",
      },
      {
        q: "Do I approve posts first?",
        a: "Yes. You see the plan before anything goes out.",
      },
    ],
  },
  {
    slug: "meta-ads",
    pillar: "Grow",
    name: "Meta ads",
    headline: "Ads that bring in customers, not just clicks.",
    summary:
      "Facebook and Instagram ad campaigns, landing pages and reporting.",
    problem:
      "Boosting posts burns money fast. We build campaigns around a clear offer, send people to a page made to convert, and report on what each dollar brought back.",
    included: [
      "Campaign strategy and setup",
      "Ad creative and copy",
      "Campaign landing pages",
      "Ongoing testing and optimization",
      "Monthly performance call",
    ],
    price: "Part of Dominate, from $2,500/mo + ad spend",
    proof: {
      client: "Aloura",
      note: "Meta ads and social media",
      quote:
        "ThryveOps ran our Meta ads and grew our Instagram following by over 10,000 in a single month. They don't just run ads, they build real momentum.",
    },
    faqs: [
      {
        q: "Who pays for the ads?",
        a: "You pay Meta directly for ad spend. Our fee covers strategy, creative and management.",
      },
      {
        q: "Do you run Google ads?",
        a: "We're focused on Meta ads for now. Ask us on the call about Google.",
      },
    ],
  },

  // ── Automate ───────────────────────────────────────────
  {
    slug: "lead-lists",
    pillar: "Automate",
    name: "Lead lists & market data",
    headline: "The right people to call, and the data to back it up.",
    summary:
      "Targeted lead lists and market data, collected from public sources.",
    problem:
      "Buying generic lead lists gets you stale contacts. We build targeted lists and market data from public sources, cleaned and ready to use in your CRM.",
    included: [
      "Targeted business or contact lists",
      "Competitor and pricing data",
      "Cleaned, de-duplicated and ready for your CRM",
      "One-time lists or a recurring data feed",
    ],
    price: "From $300 per list",
    proof: {
      client: "A talent agency",
      note: "Custom data collection project",
    },
    faqs: [
      {
        q: "Where does the data come from?",
        a: "Only publicly available sources, collected in line with each source's terms and privacy law.",
      },
      {
        q: "Can you update the list regularly?",
        a: "Yes. A recurring data feed delivers fresh data on a schedule.",
      },
    ],
  },
  {
    slug: "dashboards",
    pillar: "Automate",
    name: "Dashboards & reporting",
    headline: "Every number that matters, in one live view.",
    summary: "Live dashboards that pull sales, ads and leads into one place.",
    problem:
      "When your numbers live in five different apps, nobody looks at them. A live dashboard puts sales, leads and ad results in one place your whole team can check.",
    included: [
      "Connections to your sales, ads and lead tools",
      "A dashboard designed around your goals",
      "Automatic daily updates",
      "Monthly service and changes",
    ],
    price: "From $1,000, plus a monthly service fee",
    faqs: [
      {
        q: "Which tools can you connect?",
        a: "Most tools with an export or API, including Google Analytics, Meta, Stripe, Square and common CRMs.",
      },
      {
        q: "Who can see it?",
        a: "Anyone you invite. Access is set per person.",
      },
    ],
  },
  {
    slug: "workflow-automation",
    pillar: "Automate",
    name: "Workflow automation",
    headline: "Let leads, invoices and follow-ups move on their own.",
    summary: "Connect your tools so the busywork happens without you.",
    problem:
      "Copying leads into a spreadsheet, sending the same follow-up email, chasing invoices: small tasks that eat hours every week. We connect your tools so they happen automatically.",
    included: [
      "A map of your current process",
      "Automations between the tools you use",
      "Alerts when something needs a person",
      "Documentation and team training",
    ],
    price: "From $750 per workflow",
    faqs: [
      {
        q: "What can be automated?",
        a: "Anything repetitive that follows the same steps: lead capture, follow-ups, invoicing, scheduling and reporting.",
      },
      {
        q: "What if a tool changes?",
        a: "Monthly support keeps your automations working when the tools around them change.",
      },
    ],
  },
  {
    slug: "ai-tools",
    pillar: "Automate",
    name: "AI tools",
    headline: "AI that handles the questions and paperwork for you.",
    summary: "Chat assistants, AI intake forms and document automation.",
    problem:
      "Answering the same questions, sorting inquiries and filling out paperwork take time your team could spend on customers. We build AI tools trained on your business that handle the first pass.",
    included: [
      "A chat assistant trained on your business",
      "AI intake forms that sort and summarize inquiries",
      "Document and email drafting",
      "Ongoing tuning and support",
    ],
    price: "From $1,500, plus a monthly service fee",
    faqs: [
      {
        q: "Will it give customers wrong answers?",
        a: "We limit it to your own information and hand off to a person when it isn't sure.",
      },
      {
        q: "Does it work with my website?",
        a: "Yes. It can live on your site, in your inbox or inside the tools your team uses.",
      },
    ],
  },
];

export const servicesFor = (pillar: Pillar) =>
  SERVICES_V2.filter((s) => s.pillar === pillar);
export const serviceBySlug = (slug: string) =>
  SERVICES_V2.find((s) => s.slug === slug);
