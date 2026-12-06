"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

export type TestimonialItem = {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  country: string;
  tourTitle: string;
};

function usePerView() {
  const [perView, setPerView] = useState(3);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setPerView(w >= 1024 ? 3 : w >= 768 ? 2 : 1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return perView;
}

export function TestimonialsSlider({ reviews }: { reviews: TestimonialItem[] }) {
  const perView = usePerView();
  const [index, setIndex] = useState(0);
  const maxIndex = Math.max(0, reviews.length - perView);
  const current = Math.min(index, maxIndex);

  const prev = () => setIndex(current <= 0 ? maxIndex : current - 1);
  const next = () => setIndex(current >= maxIndex ? 0 : current + 1);

  // Auto-advance
  useEffect(() => {
    if (maxIndex === 0) return;
    const t = setInterval(() => {
      setIndex((i) => (Math.min(i, maxIndex) >= maxIndex ? 0 : Math.min(i, maxIndex) + 1));
    }, 6000);
    return () => clearInterval(t);
  }, [maxIndex, current]);

  const showControls = reviews.length > perView;

  return (
    <>
      {showControls && (
        <div className="flex items-center gap-2 absolute right-0 -top-16">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous reviews"
            className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#164B35] hover:text-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next reviews"
            className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#164B35] hover:text-white transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="overflow-hidden -mx-3">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * (100 / perView)}%)` }}
        >
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="shrink-0 px-3"
              style={{ width: `${100 / perView}%` }}
            >
              <div className="h-full bg-white rounded-3xl p-6 border border-gray-100 shadow-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-[#164B35] text-[#E8B44C] font-bold flex items-center justify-center text-sm shrink-0">
                      {rev.customerName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#202820]">{rev.customerName}</h3>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#E8B44C] text-[#E8B44C]" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                  <span>{rev.country}</span>
                  <span>{rev.tourTitle}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showControls && (
        <div className="flex flex-wrap justify-center gap-1 mt-5">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className="inline-flex items-center justify-center min-w-[28px] h-7 px-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164B35]"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  i === current ? "w-6 bg-[#164B35]" : "w-2 bg-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

