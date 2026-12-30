# ThryveOps website

The site at [thryveops.com](https://thryveops.com). Built with Next.js, Tailwind CSS and Motion.

## How changes go live

- Push to `main` → Vercel deploys it to thryveops.com automatically (about a minute).
- Push any other branch or open a pull request → Vercel builds a private preview link so the team can review first.
- The old HTML site is saved on the `old-site` branch. It is no longer served anywhere.

## Working on it

```bash
npm install     # once
npm run dev     # http://localhost:3000
npm run build   # check it builds before pushing
```

## Where things live

- `src/data/site.ts`: prices, plans, client work, team, FAQ
- `src/data/services.ts`: the service pages
- `src/app/`: one folder per page
- `src/components/`: shared pieces (nav, footer, homepage sections)
- `public/shots/`: screenshots of client sites, shown on phones instead of live previews
- `workers/reply/`: Cloudflare Worker powering `https://reply.thryveops.com` (ThryveOps Reply)
