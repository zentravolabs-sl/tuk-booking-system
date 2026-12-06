"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { MapPin, X, Maximize2, ChevronLeft, ChevronRight } from "lucide-react";

export interface GalleryRide {
  id: string;
  name: string;
  slug: string;
  image: string;
  tag?: string | null;
  shortDescription?: string | null;
}

const FILTERS = ["All", "Nature", "Waterfalls", "Mountains", "Heritage", "Adventure"] as const;
type Filter = (typeof FILTERS)[number];

function photoFor(r: GalleryRide): string {
  if (r.image && !r.image.includes("images.unsplash.com") && !r.image.startsWith("/images/rides/")) {
    return r.image;
  }
  const t = `${r.name} ${r.slug}`.toLowerCase();
  if (t.includes("nine arch")) return "/images/rides/nine-arch.jpg";
  if (t.includes("little adam")) return "/images/rides/little-adams-peak.jpg";
  if (t.includes("diyaluma")) return "/images/rides/diyaluma-falls.jpg";
  if (t.includes("ravana")) return "/images/rides/ravana-falls.jpg";
  if (t.includes("lipton") || t.includes("dambatenne")) return "/images/rides/liptons-seat.jpg";
  if (t.includes("halpe") || t.includes("demodara")) return "/images/rides/demodara-tea-factory.jpg";
  return r.image;
}

function categoriesFor(r: GalleryRide): Filter[] {
  const t = `${r.name} ${r.slug} ${r.tag || ""} ${r.shortDescription || ""}`.toLowerCase();
  const c = new Set<Filter>();
  if (/fall|waterfall/.test(t)) c.add("Waterfalls");
  if (/peak|lipton|seat|rock|mountain|hill|adam/.test(t)) c.add("Mountains");
  if (/arch|bridge|temple|heritage|factory|railway|colonial|historic/.test(t)) c.add("Heritage");
  if (/adventure|trek|hike|safari|tuk|ride|zip|swing|sunrise/.test(t)) c.add("Adventure");
  if (/tea|nature|fall|peak|forest|jungle|view|sunrise|lipton|adam|ella/.test(t) || c.size === 0)
    c.add("Nature");
  return Array.from(c);
}

// Varied aspect ratios give the masonry its rhythm.
const ASPECTS = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/3]", "aspect-[3/5]", "aspect-[5/6]"];

export function RideMasonryGallery({ rides }: { rides: GalleryRide[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const items = useMemo(
    () =>
      rides
        .map((r) => ({ ...r, src: photoFor(r), cats: categoriesFor(r) }))
        .filter((r) => !!r.src),
    [rides]
  );
  const filtered = useMemo(
    () => (filter === "All" ? items : items.filter((i) => i.cats.includes(filter))),
    [items, filter]
  );
  const featured = filtered[0];
  const rest = filtered.slice(1);

  const close = useCallback(() => setOpenIdx(null), []);
  const step = useCallback(
    (d: number) =>
      setOpenIdx((i) => (i === null ? i : (i + d + filtered.length) % filtered.length)),
    [filtered.length]
  );

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [openIdx, close, step]);

  const Overlay = ({ name, cat, big }: { name: string; cat: string; big?: boolean }) => (
    <>
      <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/90 via-brand-deep/10 to-transparent" />
      <span className="absolute top-3 left-3 bg-brand-gold text-brand-deep text-[11px] font-extrabold px-3 py-1 rounded-full">
        {cat}
      </span>
      <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Maximize2 className="w-4 h-4" />
      </span>
      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-white">
        <h3 className={`font-serif font-bold leading-tight ${big ? "text-2xl sm:text-4xl" : "text-base sm:text-lg"}`}>
          {name}
        </h3>
        <p className="flex items-center gap-1 text-xs sm:text-sm text-brand-cream/90 mt-1">
          <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0" />
          Ella, Sri Lanka
        </p>
      </div>
    </>
  );

  const current = openIdx !== null ? filtered[openIdx] : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-bold transition ${
              filter === f
                ? "bg-brand-forest text-white shadow-sm"
                : "bg-white text-brand-dark border border-brand-forest/15 hover:border-brand-forest"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {!featured ? (
        <p className="text-center text-brand-dark/60 py-16">No photos in this category yet.</p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpenIdx(0)}
            className="group relative block w-full overflow-hidden rounded-3xl bg-brand-deep h-64 sm:h-96 lg:h-[30rem] mb-4 sm:mb-5 shadow-card text-left"
          >
            <Image
              src={featured.src}
              alt={featured.name}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <Overlay name={featured.name} cat={featured.cats[0]} big />
            <span className="absolute top-3 left-1/2 -translate-x-1/2 sm:hidden" />
          </button>

          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-5">
            {rest.map((it, i) => (
              <button
                key={it.id}
                type="button"
                onClick={() => setOpenIdx(i + 1)}
                className={`group relative block w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-brand-deep mb-3 sm:mb-5 break-inside-avoid shadow-card text-left ${
                  ASPECTS[i % ASPECTS.length]
                }`}
              >
                <Image
                  src={it.src}
                  alt={it.name}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />
                <Overlay name={it.name} cat={it.cats[0]} />
              </button>
            ))}
          </div>
        </>
      )}

      {current && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className="absolute left-2 sm:left-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className="absolute right-2 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          <figure onClick={(e) => e.stopPropagation()} className="max-w-5xl w-full">
            <div className="relative w-full h-[75vh]">
              <Image
                src={current.src}
                alt={current.name}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain rounded-2xl"
              />
            </div>
            <figcaption className="text-white mt-4 text-center">
              <h3 className="font-serif text-xl sm:text-2xl font-bold">{current.name}</h3>
              <p className="flex items-center justify-center gap-1 text-sm text-brand-cream/80 mt-1">
                <MapPin className="w-4 h-4 text-brand-gold" />
                Ella, Sri Lanka • {current.cats.join(", ")}
              </p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

