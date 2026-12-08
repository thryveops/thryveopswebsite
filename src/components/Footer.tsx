import Link from "next/link";
import { CONTACT_EMAIL, INSTAGRAM, NAV } from "@/data/site";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink-2">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="max-w-sm text-4xl font-light leading-[1.05] tracking-[-0.04em] text-paper">
            Technology that grows your business.
          </p>
          <p className="mt-4 max-w-sm text-sm text-fog">
            Websites, marketing, data and automation. Based in Columbia, MD,
            working with businesses everywhere.
          </p>
        </div>
        <div>
          <p className="mono-label mb-4">Site</p>
          <ul className="space-y-2.5 text-sm">
            {[
              { href: "/", label: "Home" },
              ...NAV,
              { href: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="link-underline text-mist hover:text-paper"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mono-label mb-4">Talk to us</p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="link-underline text-mist hover:text-paper"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener"
                className="link-underline text-mist hover:text-paper"
              >
                Instagram @thryveops
              </a>
            </li>
            <li className="text-fog">Mon–Fri, 9am–6pm ET</li>
          </ul>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-bold leading-[0.8] tracking-[-0.06em] text-white/[0.035]"
        style={{ fontSize: "clamp(5rem, 19vw, 17rem)" }}
      >
        ThryveOps
      </div>
      <div className="wrap flex flex-col items-start justify-between gap-3 border-t border-line py-6 text-xs text-fog sm:flex-row sm:items-center">
        <span className="flex items-center gap-2">
          <LogoMark size={16} /> © 2026 ThryveOps LLC
        </span>
        <span>Every client owns their domain, site and Google profile.</span>
      </div>
    </footer>
  );
}
