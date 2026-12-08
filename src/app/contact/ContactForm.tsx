"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FORMSPREE, HOLIDAY, PILLARS } from "@/data/site";
import { servicesFor, type Pillar } from "@/data/services";
import { useSeason } from "@/components/Season";
import { StarMark } from "@/components/StarMark";

const EASE = [0.16, 1, 0.3, 1] as const;

const TIMELINE = [
  "as soon as possible",
  "within a month",
  "in 1–3 months",
  "whenever, just exploring",
];
const BUDGET = [
  "under $1k",
  "$1k – $5k",
  "$5k – $10k",
  "$10k+",
  "a monthly plan",
  "not sure yet",
];

// pricing-page plan → the services it covers
const PLAN_SERVICES: Record<string, string[]> = {
  care: ["Website care"],
  grow: ["Google profile & local SEO", "Reviews"],
  dominate: ["Google profile & local SEO", "Social media", "Meta ads"],
};

const ALL_SERVICES = PILLARS.flatMap((p) => servicesFor(p.name as Pillar));

// shared look for every blank in the sentence
const blank =
  "inline-block border-b border-dashed border-fog/60 bg-transparent px-1 text-paper transition-colors placeholder:text-fog/45 hover:border-paper focus:border-solid focus:border-[var(--accent)] focus:outline-none";
const filled = "!border-solid !border-paper";

/**
 * Contact form written as one Mad Libs sentence: the visitor fills in the
 * blanks inline. Sends the same fields to Formspree as the old brief.
 */
export function ContactForm() {
  const params = useSearchParams();
  const season = useSeason();
  const plan = params.get("plan");
  const holiday = params.get("offer") === "holiday" || season === "holiday";

  const initialServices = (() => {
    if (plan && PLAN_SERVICES[plan]) return PLAN_SERVICES[plan];
    const match = ALL_SERVICES.find((s) => s.slug === params.get("service"));
    return match ? [match.name] : [];
  })();

  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [services, setServices] = useState<string[]>(initialServices);
  const [timeline, setTimeline] = useState("");
  const [budget, setBudget] = useState(plan ? "a monthly plan" : "");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [tried, setTried] = useState(false);

  const missing = {
    name: !name.trim(),
    email: !/^\S+@\S+\.\S+$/.test(email),
    services: services.length === 0,
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTried(true);
    if (missing.name || missing.email || missing.services) return;
    setState("sending");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch(FORMSPREE, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <AnimatePresence mode="wait">
      {state === "done" ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="py-24 text-center"
        >
          <StarMark className="mx-auto mb-8 size-10 text-[var(--accent)]" />
          <p className="text-[clamp(2.6rem,6vw,4.6rem)] font-light tracking-[-0.05em]">
            Nice to meet you{name ? `, ${name.split(" ")[0]}` : ""}.
          </p>
          <p className="mx-auto mt-4 max-w-sm text-mist">
            We&apos;ll get back to you within 24 hours with next steps.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={onSubmit}
          noValidate
          exit={{ opacity: 0 }}
        >
          {holiday && (
            <p className="mb-10 rounded-xl border border-[oklch(83%_0.11_82/0.35)] bg-[oklch(83%_0.11_82/0.08)] px-4 py-3 text-sm text-[oklch(90%_0.06_85)]">
              <b className="text-gold">{HOLIDAY.headline}:</b> {HOLIDAY.offer}
              <input
                type="hidden"
                name="offer"
                value="Holiday: first month free"
              />
            </p>
          )}
          {plan && <input type="hidden" name="plan" value={plan} />}
          <input type="hidden" name="services" value={services.join(", ")} />
          <input type="hidden" name="timeline" value={timeline} />
          <input type="hidden" name="budget" value={budget} />

          <p className="text-[clamp(1.6rem,3.4vw,3rem)] font-light leading-[1.7] tracking-[-0.03em] text-mist">
            Hi, I&apos;m{" "}
            <Blank
              name="name"
              label="Your name"
              placeholder="your name"
              value={name}
              onChange={setName}
              autoComplete="name"
              error={tried && missing.name}
            />{" "}
            from{" "}
            <Blank
              name="business"
              label="Business name"
              placeholder="your business"
              value={business}
              onChange={setBusiness}
              autoComplete="organization"
            />
            . We need help with{" "}
            <ServicePicker
              value={services}
              onChange={setServices}
              error={tried && missing.services}
            />{" "}
            and we&apos;d like to start{" "}
            <Choice
              label="When to start"
              placeholder="sometime soon"
              options={TIMELINE}
              value={timeline}
              onChange={setTimeline}
            />
            . Our budget is{" "}
            <Choice
              label="Budget"
              placeholder="around…"
              options={BUDGET}
              value={budget}
              onChange={setBudget}
            />
            . You can reach me at{" "}
            <Blank
              name="email"
              type="email"
              label="Email"
              placeholder="you@email.com"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              error={tried && missing.email}
            />{" "}
            or call me at{" "}
            <Blank
              name="phone"
              type="tel"
              label="Phone (optional)"
              placeholder="phone (optional)"
              value={phone}
              onChange={setPhone}
              autoComplete="tel"
            />
            .
          </p>

          <label className="mt-10 block">
            <span className="mono-label mb-3 block">
              Anything else? (optional)
            </span>
            <textarea
              name="message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Goals, what's not working today, links we should see…"
              className="w-full resize-y border-b border-line-strong bg-transparent py-3 text-lg text-paper placeholder:text-fog/50 focus:border-paper focus:outline-none"
            />
          </label>

          <div className="mt-10 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-sm" aria-live="polite">
              {tried && (missing.name || missing.email || missing.services) ? (
                <p className="text-[oklch(75%_0.14_25)]">
                  Almost there. Fill in{" "}
                  {[
                    missing.name && "your name",
                    missing.services && "what you need",
                    missing.email && "a valid email",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  .
                </p>
              ) : (
                <p className="text-fog">
                  We reply within 24 hours. Your details are only used to answer
                  you.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={state === "sending"}
              aria-busy={state === "sending"}
              className="btn-primary chrome !px-8 !py-4 text-base disabled:opacity-60"
            >
              {state === "sending" ? "Sending…" : "Send it"}{" "}
              <span aria-hidden="true">→</span>
            </button>
          </div>
          {state === "error" && (
            <p className="mt-4 text-sm text-[oklch(75%_0.14_25)]" role="alert">
              That didn&apos;t send. Please try again, or email
              contact@thryveops.com.
            </p>
          )}
        </motion.form>
      )}
    </AnimatePresence>
  );
}

/** A text blank that grows with what's typed. */
function Blank({
  name,
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  autoComplete,
  error,
}: {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  error?: boolean;
}) {
  // light Geist averages ~0.5em per character; a little extra room for the caret
  const width = Math.max(value.length, placeholder.length) * 0.56 + 0.8;
  return (
    <input
      name={name}
      type={type}
      aria-label={label}
      aria-invalid={error || undefined}
      placeholder={placeholder}
      value={value}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      style={{ width: `min(${width}em, 100%)` }}
      className={`${blank} ${value ? filled : ""} ${error ? "!border-[oklch(75%_0.14_25)]" : ""}`}
    />
  );
}

/** A dropdown blank, shown inline as part of the sentence. */
function Choice({
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <span className="relative inline-block">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: `${(value || placeholder).length * 0.5 + 1.4}em` }}
        className={`${blank} ${value ? filled : "text-fog/60"} cursor-pointer appearance-none pr-7`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-ink text-base text-paper">
            {o}
          </option>
        ))}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[0.5em] text-fog"
      >
        ▾
      </span>
    </span>
  );
}

/** The "we need help with ___" blank: opens a panel of all services, pick one or more. */
function ServicePicker({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (s: string) =>
    onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  const text =
    value.length === 0
      ? "pick what you need"
      : value.length <= 2
        ? value.join(" and ").toLowerCase()
        : `${value.slice(0, 2).join(", ").toLowerCase()} + ${value.length - 2} more`;

  return (
    <span ref={wrap} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${blank} ${value.length ? filled : "text-fog/60"} ${error ? "!border-[oklch(75%_0.14_25)]" : ""} cursor-pointer pr-7 text-left`}
      >
        {text}
        <span
          aria-hidden="true"
          className="absolute right-1 top-1/2 -translate-y-1/2 text-[0.5em] text-fog"
        >
          ▾
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            role="group"
            aria-label="Services"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="absolute left-0 top-full z-30 mt-3 block w-[min(92vw,560px)] rounded-2xl border border-line-strong bg-ink-2/95 p-5 text-base leading-normal tracking-normal shadow-[0_30px_80px_oklch(0%_0_0/0.6)] backdrop-blur-xl"
          >
            {PILLARS.map((p) => (
              <span key={p.name} className="mb-4 block last:mb-0">
                <span className="mono-label mb-2 flex items-center gap-2">
                  <StarMark className="size-3" color={p.tint} />
                  {p.name}
                </span>
                <span className="flex flex-wrap gap-2">
                  {servicesFor(p.name as Pillar).map((s) => {
                    const on = value.includes(s.name);
                    return (
                      <button
                        key={s.slug}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(s.name)}
                        className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                          on
                            ? "border-paper bg-paper text-ink"
                            : "border-line-strong text-mist hover:border-paper hover:text-paper"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </span>
              </span>
            ))}
            <span className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
              <button
                type="button"
                aria-pressed={value.includes("Not sure yet")}
                onClick={() => toggle("Not sure yet")}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  value.includes("Not sure yet")
                    ? "border-paper bg-paper text-ink"
                    : "border-line-strong text-mist hover:border-paper hover:text-paper"
                }`}
              >
                Not sure yet
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-paper"
              >
                Done
              </button>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
