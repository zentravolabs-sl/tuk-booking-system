import React from "react";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GalleryClient } from "@/components/tourism/GalleryClient";
import { RideMasonryGallery } from "@/components/tourism/RideMasonryGallery";
import { Camera } from "lucide-react";
import { SITE_URL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ella Sri Lanka Travel Gallery | Tuk Tuk Adventures, Waterfalls & Nine Arch Bridge",
  description:
    "Browse real photos from our Ella Tuk Tuk safaris, Nine Arch Bridge train crossings, Lipton's Seat sunrises, and happy travelers.",
  alternates: {
    canonical: `${SITE_URL}/gallery`,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default async function GalleryPage() {
  const [settings, categories, images, rides] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.galleryCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" }
    }),
    prisma.galleryImage.findMany({
      where: { visible: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }]
    }),
    prisma.ride.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }]
    })
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream">
      <Navbar phone={settings?.phone} />

      <section className="bg-brand-deep text-white py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-brand-gold bg-white/10 px-3.5 py-1.5 rounded-full">
            <Camera className="w-3.5 h-3.5" />
            <span>Captured in Ella & Uva Highlands</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-3">
            Highland Adventure Gallery
          </h1>
          <p className="text-brand-cream/85 text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            Explore moments from our Tuk Tuk fleet, iconic landmarks, misty tea valleys,
            and international guests.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        <RideMasonryGallery rides={rides} />
        {images.length > 0 && (
          <div className="mt-20">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-dark text-center mb-8">
              More Highland Moments
            </h2>
            <GalleryClient categories={categories} images={images} />
          </div>
        )}
      </section>

      <Footer settings={settings} />
    </div>
  );
}

