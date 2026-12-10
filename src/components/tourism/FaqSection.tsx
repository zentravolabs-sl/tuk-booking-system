"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { HOME_FAQ_ITEMS, type FaqItem } from "@/lib/faq-data";

export function FaqSection({
  items = HOME_FAQ_ITEMS
}: {
  items?: FaqItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-12 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#164B35]">
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ
          </span>
          <h2
            id="faq-heading"
            className="font-serif text-xl sm:text-3xl font-bold text-[#202820] mt-1"
          >
            Frequently Asked Questions – Ella Tuk by Kavith
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const buttonId = `faq-button-${idx}`;

          return (
            <div
              key={item.question}
              className={`rounded-2xl border transition-all duration-200 bg-white ${
                isOpen
                  ? "border-[#164B35]/30 shadow-card"
                  : "border-[#164B35]/10 hover:border-[#164B35]/25"
              }`}
            >
              <h3 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(idx)}
                  className="w-full flex items-start justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <span className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#164B35]/10 text-[#164B35] text-[11px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="font-sans text-sm sm:text-[15px] font-semibold text-[#202820] leading-snug">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#164B35] shrink-0 mt-0.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="px-4 pb-4 pl-11.5 font-sans text-xs sm:text-[13px] text-gray-600 leading-relaxed"
              >
                <p>{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

