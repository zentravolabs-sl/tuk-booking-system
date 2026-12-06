"use client";

import React from "react";
import { ArrowRight, Flame } from "lucide-react";

const HERO_SLIDES = [
  {
    image: "https://res.cloudinary.com/zdikto7r/image/upload/v1796563389/ella-hero-nine-arch_todzc0.webp",
    subtitle: "EXPLORE SRI LANKA",
    titleBefore: "Discover the Beauty of",
    titleHighlight: "Ella",
    titleAfter: "& Beyond",
    description:
      "Breathtaking landscapes, tea hills, waterfalls and unforgettable adventures."
  },
  {
    image: "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=2000&q=85",
    subtitle: "SUNRISE HIGHLAND TOURS",
    titleBefore: "Experience the Magic of",
    titleHighlight: "Lipton's Seat",
    titleAfter: "& Peaks",
    description:
      "Ride with trusted local Ella Tuk Tuk guides to misty mountain summits and hidden tea trails."
  },
  {
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2000&q=85",
    subtitle: "WATERFALL EXPEDITIONS",
    titleBefore: "Swim Atop Majestic",
    titleHighlight: "Diyaluma",
    titleAfter: "& Ravana Falls",
    description:
      "Private half-day and full-day Tuk Tuk safaris to Sri Lanka's most spectacular natural infinity pools."
  }
];

export function HeroCarousel() {
  const slide = HERO_SLIDES[0];

  const handleScrollToDayTour = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("day-tour");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", "#day-tour");
    }
  };

  return (
    <section className="relative bg-[#0B3024] text-white h-[540px] sm:h-[600px] lg:h-[640px] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={slide.image}
          alt="Nine Arch Bridge Blue Train Ella Sri Lanka"
          className="w-full h-full object-cover object-center transition-all duration-700"
        />
        {/* Subtle left gradient for crisp white/golden typography while keeping the blue train bright on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071f17]/80 via-[#071f17]/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071f17]/60 via-transparent to-black/20" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10">
        <div className="max-w-2xl">
          <span className="block text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-white/95 mb-3">
            {slide.subtitle}
          </span>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[64px] font-bold text-white leading-[1.1] tracking-tight drop-shadow-sm">
            {slide.titleBefore} <br />
            <span className="text-[#E8B44C] italic font-serif">
              {slide.titleHighlight}
            </span>{" "}
            <span className="italic font-serif">{slide.titleAfter}</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed max-w-lg font-normal drop-shadow">
            {slide.description}
          </p>

          {/* Compact Day Tour Package Highlight Link */}
          <a
            href="#day-tour"
            onClick={handleScrollToDayTour}
            aria-label="Explore Ella Day Tour special offer for LKR 15,000"
            className="group mt-6 inline-flex flex-wrap items-center gap-2.5 sm:gap-3 rounded-2xl sm:rounded-full bg-[#0B3024]/75 hover:bg-[#0B3024]/90 backdrop-blur-md border border-[#E8B44C]/40 hover:border-[#E8B44C] px-3.5 py-2 shadow-lg transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B44C]"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-red-700 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              <Flame className="w-2.5 h-2.5" /> Special Offer
            </span>

            <span className="text-xs sm:text-sm font-semibold text-white">
              Ella Day Tour
            </span>

            <span className="flex items-baseline gap-1.5 text-xs sm:text-sm">
              <span className="font-bold text-[#E8B44C]">LKR 15,000</span>
              <span className="text-[11px] text-white/55 line-through">20,000</span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8B44C] group-hover:bg-[#f3c15a] text-[#0B3024] text-[11px] sm:text-xs font-bold px-3 py-1 transition-colors">
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

