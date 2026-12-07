"use client";

import { useState } from "react";
import { FAQS } from "@/data/site";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="border-t border-line">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <li key={f.q} className="border-b border-line">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold"
            >
              {f.q}
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full border border-line text-fog transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>
            <div
              className="grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <p className="overflow-hidden pr-14 text-mist">
                <span className="block pb-6 leading-relaxed">{f.a}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
