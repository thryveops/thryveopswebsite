"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CALENDLY, NAV, PILLARS } from "@/data/site";
import { servicesFor, type Pillar } from "@/data/services";
import { Logo } from "./Logo";
import { StarMark } from "./StarMark";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const [menu, setMenu] = useState(false); // desktop services menu
  const [mobileServices, setMobileServices] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // close everything on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenu(false);
    setOpen(false);
  }

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const openMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(false), 160);
  };

  return (
    <header className="sticky top-0 z-40" onMouseLeave={closeSoon}>
      <div
        className={`transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open || menu ? "border-b border-line bg-ink/85 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <nav className="wrap flex h-[72px] items-center justify-between" aria-label="Main">
          <Link href="/" aria-label="ThryveOps home" className="-my-2 py-2">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              const isServices = item.href === "/services";
              return (
                <li
                  key={item.href}
                  className="flex items-center"
                  onMouseEnter={isServices ? openMenu : () => closeSoon()}
                >
                  <Link
                    href={item.href}
                    className={`relative inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
                      active || (isServices && menu) ? "text-paper" : "text-fog hover:text-paper"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                    {item.label}
                  </Link>
                  {isServices && (
                    <button
                      type="button"
                      aria-label="Show all services"
                      aria-expanded={menu}
                      aria-controls="services-menu"
                      onClick={() => setMenu((m) => !m)}
                      className="-ml-3 grid size-8 place-items-center rounded-full text-fog transition-colors hover:text-paper"
                    >
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        aria-hidden="true"
                        className={`transition-transform duration-300 ${menu ? "rotate-180" : ""}`}
                      >
                        <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3" onMouseEnter={closeSoon}>
            <Link href="/contact" className="btn-primary chrome hidden min-h-11 !py-2.5 !text-sm sm:inline-flex">
              Start a project
            </Link>
            <button
              className="grid size-11 place-items-center rounded-full border border-line md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-4" aria-hidden="true">
                <span
                  className={`absolute left-0 h-px w-4 bg-paper transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`}
                />
                <span
                  className={`absolute left-0 h-px w-4 bg-paper transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
                />
              </span>
            </button>
          </div>
        </nav>
      </div>

      {/* desktop services menu */}
      <AnimatePresence>
        {menu && (
          <motion.div
            id="services-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
            onMouseEnter={openMenu}
            className="absolute inset-x-0 top-full hidden border-b border-line bg-ink/95 shadow-[0_40px_80px_oklch(0%_0_0/0.5)] backdrop-blur-xl md:block"
          >
            <div className="wrap grid grid-cols-[1fr_1fr_1fr_0.9fr] gap-10 py-10">
              {PILLARS.map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE, delay: 0.04 + i * 0.05 }}
                >
                  <Link
                    href={`/services#${p.name.toLowerCase()}`}
                    onClick={() => setMenu(false)}
                    className="mono-label mb-4 flex items-center gap-2 hover:!text-paper"
                  >
                    <StarMark className="size-3" color={p.tint} />
                    {p.name}
                  </Link>
                  <ul className="space-y-1">
                    {servicesFor(p.name as Pillar).map((s) => (
                      <li key={s.slug}>
                        <Link
                          href={`/services/${s.slug}`}
                          onClick={() => setMenu(false)}
                          className="group -mx-3 block rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                        >
                          <span className="block text-sm font-medium text-paper">{s.name}</span>
                          <span className="mt-0.5 block text-xs leading-snug text-fog group-hover:text-mist">
                            {s.summary}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.2 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-ink-2 p-6"
              >
                <StarMark className="pointer-events-none absolute -right-12 -top-12 size-40 text-[var(--accent)] opacity-[0.1]" />
                <div>
                  <p className="mono-label mb-3">Not sure where to start?</p>
                  <p className="text-lg font-light leading-snug tracking-[-0.02em]">
                    Book a free 30-minute call and we&apos;ll point you to the right service.
                  </p>
                </div>
                <a
                  href={CALENDLY}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenu(false)}
                  className="btn-primary chrome mt-6 justify-center !py-2.5 !text-sm"
                >
                  Book a free call <span aria-hidden="true">→</span>
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto overscroll-contain bg-ink md:hidden"
          >
            <ul className="wrap flex flex-col pt-8">
              {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact", label: "Contact" }].map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.6, ease: EASE }}
                  className="border-b border-line"
                >
                  {item.href === "/services" ? (
                    <>
                      <div className="flex items-center justify-between">
                        <Link
                          href="/services"
                          onClick={() => setOpen(false)}
                          className="block py-4 text-4xl font-light tracking-[-0.04em]"
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          aria-label={mobileServices ? "Hide services" : "Show services"}
                          aria-expanded={mobileServices}
                          onClick={() => setMobileServices((v) => !v)}
                          className="grid size-11 place-items-center rounded-full border border-line text-xl text-fog"
                        >
                          <span className={`transition-transform duration-300 ${mobileServices ? "rotate-45" : ""}`}>+</span>
                        </button>
                      </div>
                      <div
                        className="grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{ gridTemplateRows: mobileServices ? "1fr" : "0fr" }}
                      >
                        <div className="overflow-hidden">
                          <div className="space-y-6 pb-6">
                            {PILLARS.map((p) => (
                              <div key={p.name}>
                                <p className="mono-label mb-2 flex items-center gap-2">
                                  <StarMark className="size-3" color={p.tint} />
                                  {p.name}
                                </p>
                                <ul>
                                  {servicesFor(p.name as Pillar).map((s) => (
                                    <li key={s.slug}>
                                      <Link
                                        href={`/services/${s.slug}`}
                                        onClick={() => setOpen(false)}
                                        className="block py-1.5 text-lg text-mist"
                                      >
                                        {s.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block py-4 text-4xl font-light tracking-[-0.04em]"
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.li>
              ))}
            </ul>
            <div className="wrap mt-10 pb-10">
              <Link href="/contact" onClick={() => setOpen(false)} className="btn-primary chrome w-full justify-center">
                Start a project
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
