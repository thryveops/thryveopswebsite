"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FORMSPREE, HOLIDAY } from "@/data/site";
import { useSeason } from "@/components/Season";

const BUSINESS = [
  "Home services (cleaning, moving, HVAC, landscaping…)",
  "Contractor / trades",
  "Barbershop / salon / spa",
  "Restaurant / café",
  "Auto / detailing",
  "Family entertainment / events",
  "Fitness / wellness",
  "Retail / e-commerce",
  "Professional services",
  "Other",
];
const BUDGET = ["Under $500/mo", "$500 – $1,500/mo", "$1,500 – $3,000/mo", "$3,000+/mo", "Not sure yet"];

const field =
  "w-full rounded-xl border border-line bg-ink px-4 py-3.5 text-paper placeholder:text-fog/60 transition-colors focus:border-silver focus:outline-none";
const label = "mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-fog";

export function ContactForm() {
  const params = useSearchParams();
  const season = useSeason();
  const plan = params.get("plan");
  const holiday = params.get("offer") === "holiday" || season === "holiday";
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch(FORMSPREE, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-ink-2 p-7 md:p-10">
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-20 text-center"
          >
            <p className="display text-5xl">Got it.</p>
            <p className="mx-auto mt-4 max-w-xs text-mist">
              We&apos;ll get back to you within 24 hours to set up your free mockup.
            </p>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} className="space-y-5" exit={{ opacity: 0 }}>
            {holiday && (
              <p className="rounded-xl border border-[oklch(83%_0.11_82/0.35)] bg-[oklch(83%_0.11_82/0.08)] px-4 py-3 text-sm text-[oklch(90%_0.06_85)]">
                <b className="text-gold">{HOLIDAY.headline}:</b> {HOLIDAY.offer}
                <input type="hidden" name="offer" value="Holiday: first month free" />
              </p>
            )}
            {plan && <input type="hidden" name="plan" value={plan} />}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={label}>
                  Name *
                </label>
                <input id="name" name="name" required autoComplete="name" className={field} placeholder="Your name" />
              </div>
              <div>
                <label htmlFor="email" className={label}>
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={field}
                  placeholder="you@business.com"
                />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className={label}>
                  Phone
                </label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} placeholder="(410) 555-0123" />
              </div>
              <div>
                <label htmlFor="website" className={label}>
                  Current website
                </label>
                <input id="website" name="website" inputMode="url" autoComplete="url" className={field} placeholder="yourbusiness.com (if any)" />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="business_type" className={label}>
                  Business type *
                </label>
                <select id="business_type" name="business_type" required defaultValue="" className={field}>
                  <option value="" disabled>
                    Select one
                  </option>
                  {BUSINESS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="budget" className={label}>
                  Monthly budget *
                </label>
                <select
                  id="budget"
                  name="budget"
                  required
                  defaultValue={plan === "dominate" ? "$1,500 – $3,000/mo" : plan === "grow" ? "$500 – $1,500/mo" : ""}
                  className={field}
                >
                  <option value="" disabled>
                    Select a range
                  </option>
                  {BUDGET.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="message" className={label}>
                Tell us about your business
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                className={field}
                placeholder="The towns you serve, and what you want more of: calls, bookings, reviews?"
              />
            </div>
            <button type="submit" disabled={state === "sending"} aria-busy={state === "sending"} className="btn-primary chrome w-full justify-center disabled:opacity-60">
              {state === "sending" ? "Sending…" : "Get my free mockup →"}
            </button>
            {state === "error" && (
              <p className="text-sm text-[oklch(75%_0.14_25)]" role="alert">
                That didn&apos;t send. Please try again, or email contact@thryveops.com.
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
