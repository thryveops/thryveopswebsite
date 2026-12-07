"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BUILD_GROUPS, BUILDS } from "@/data/site";
import { LivePreview } from "@/components/LivePreview";

const PAGE = 9;

export function WorkGrid() {
  const [group, setGroup] = useState<string>("all");
  const [count, setCount] = useState(PAGE);
  const list = BUILDS.filter((b) => b.group !== "featured" && (group === "all" || b.group === group));

  return (
    <>
      <div className="mb-12 flex flex-wrap gap-2" role="tablist" aria-label="Filter by industry">
        {["all", ...BUILD_GROUPS].map((g) => (
          <button
            key={g}
            role="tab"
            aria-selected={group === g}
            onClick={() => {
              setGroup(g);
              setCount(PAGE);
            }}
            className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
              group === g ? "border-paper bg-paper text-ink" : "border-line text-mist hover:border-line-strong hover:text-paper"
            }`}
          >
            {g === "all" ? "All industries" : g}
          </button>
        ))}
      </div>
      <motion.ul layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.slice(0, count).map((b) => (
            <motion.li
              key={b.slug}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <a href={b.url} target="_blank" rel="noopener" className="group block">
                <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5">
                  <LivePreview url={b.url} title={`${b.name} website concept`} />
                </div>
                <p className="mt-4 font-semibold">{b.name}</p>
                <p className="text-sm text-fog">
                  {b.kind} · {b.place}
                </p>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {count < list.length && (
        <div className="mt-16 text-center">
          <button onClick={() => setCount((c) => c + PAGE)} className="btn-ghost">
            Show more ({list.length - count} left)
          </button>
        </div>
      )}
    </>
  );
}
