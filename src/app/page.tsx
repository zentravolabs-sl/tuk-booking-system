import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { cleanCountry } from "@/lib/review-country";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DayTourPackageSection } from "@/components/tourism/DayTourPackageSection";
import { BikeRentalSection } from "@/components/tourism/BikeRentalSection";
import { HeroCarousel } from "@/components/tourism/HeroCarousel";
import { OurRidesSection } from "@/components/tourism/OurRidesSection";
import { TestimonialsSlider } from "@/components/tourism/TestimonialsSlider";
import { FaqSection } from "@/components/tourism/FaqSection";
import { buildFaqJsonLd, HOME_FAQ_ITEMS } from "@/lib/faq-data";
import {
  ShieldCheck,
  Headphones,
  Tag,
  Leaf,
  ArrowRight,
  Award,
  Users,
  MapPin,
  Star,
  Calendar
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const now = new Date();

  const [
    settings,
    ourRides,
    activeOffers,
    approvedReviews,
    currentCustomer
  ] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.ride.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }]
    }),
    prisma.offer.findMany({
      where: {
        active: true,
        endDate: { gte: now }
      },
      orderBy: { createdAt: "desc" },
      take: 1
    }),
    prisma.customerReview.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 12
    }),
    getCurrentCustomer()
  ]);

  const customerPrefill = currentCustomer
    ? {
        id: currentCustomer.id,
        fullName: currentCustomer.fullName,
        email: currentCustomer.email,
        phone:
          currentCustomer.phone && currentCustomer.phone !== "Not provided"
            ? currentCustomer.phone
            : ""
      }
    : null;

  const faqJsonLd = buildFaqJsonLd(HOME_FAQ_ITEMS);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8ED]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar phone={settings?.phone} initialCustomer={customerPrefill} />

      <main className="flex-1">
      {/* 1. CINEMATIC HERO SECTION (Matching Uploaded Design) */}
      <HeroCarousel />

      {/* 3. 4-ITEM TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white/70 rounded-2xl p-5 border border-[#164B35]/10">
          {[
            {
              icon: ShieldCheck,
              title: "Trusted Travel Partner",
              desc: "1000+ Happy Travelers"
            },
            {
              icon: Headphones,
              title: "24/7 Support",
              desc: "Always Here for You"
            },
            {
              icon: Tag,
              title: "Best Price Guarantee",
              desc: "No Hidden Charges"
            },
            {
              icon: Leaf,
              title: "Local Experiences",
              desc: "Authentic & Unique"
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3.5 px-2"
              >
                <div className="w-10 h-10 rounded-full bg-[#164B35]/10 text-[#164B35] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#202820]">
                    {item.title}
                  </h2>
                  <p className="text-[11px] text-gray-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4B. OUR RIDES SECTION (Managed via Admin Panel with USD & Rs + Book a Ride Modal) */}
      <OurRidesSection rides={ourRides} initialCustomer={customerPrefill} />

      {/* 5. SINGLE DAY TOUR PACKAGE (requested like a ride) */}
      <DayTourPackageSection initialCustomer={customerPrefill} />

      {/* 7. WHY CHOOSE US: EXPERIENCE TRAVEL WITH CONFIDENCE + 4 STATS */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="bg-white/80 rounded-3xl p-8 sm:p-10 border border-[#164B35]/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#164B35]">
              WHY CHOOSE US
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#202820] mt-1 leading-snug">
              Experience Travel with Confidence
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 lg:gap-10 w-full lg:w-auto">
            {[
              { icon: Award, value: "5+", label: "Years of Experience" },
              { icon: Users, value: "1000+", label: "Happy Travelers" },
              { icon: MapPin, value: "30+", label: "Scenic Destinations" },
              { icon: Star, value: "4.8/5", label: "Customer Rating" }
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  className="text-center sm:border-l first:border-l-0 border-gray-200 sm:pl-6 first:pl-0"
                >
                  <Icon className="w-6 h-6 text-[#164B35] mx-auto mb-2" />
                  <span className="block font-serif text-2xl sm:text-3xl font-black text-[#202820]">
                    {stat.value}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    {stat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BIKE RENTAL SECTION */}
      <BikeRentalSection
        initialCustomer={customerPrefill}
        phone={settings?.phone}
      />
      {/* 8. TESTIMONIALS: WHAT OUR TRAVELERS SAY */}
      <section className="py-12 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-7">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#164B35]">
            TESTIMONIALS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#202820] mt-1">
            What Our Travelers Say
          </h2>
        </div>
        <div className="relative">
          <TestimonialsSlider
            reviews={approvedReviews.map((rev) => ({
              id: rev.id,
              customerName: rev.customerName,
              rating: rev.rating,
              comment: rev.comment,
              country: cleanCountry(rev.country),
              tourTitle: rev.tourTitle?.replace(/\s*\(Our Rides\)\s*$/i, "").trim() || "Verified Guest"
            }))}
          />
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <FaqSection items={HOME_FAQ_ITEMS} />

      {/* 9. TRAVEL BLOG / TIPS & STORIES (Hidden) */}
      {false && (
      <section className="py-12 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-end justify-between mb-7">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#164B35]">
              TRAVEL BLOG
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#202820] mt-1">
              Travel Tips &amp; Stories
            </h2>
          </div>
          <Link
            href="/gallery"
            className="text-xs sm:text-sm font-bold text-[#202820] hover:text-[#164B35] flex items-center gap-1.5"
          >
            <span>View All Articles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              tag: "Travel Guide",
              title: "A Complete Guide to Visiting Ella in 2026",
              date: "Nov 18, 2026",
              image:
                "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1000&q=80",
              href: "/"
            },
            {
              tag: "Travel Tips",
              title: "Top 10 Things to Do in Ella by Tuk Tuk",
              date: "Nov 10, 2026",
              image:
                "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=1000&q=80",
              href: "/"
            },
            {
              tag: "Highlights",
              title: "Ravana & Diyaluma Falls â€“ A Must Visit in Ella",
              date: "Nov 05, 2026",
              image:
                "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=1000&q=80",
              href: "/"
            }
          ].map((post, idx) => (
            <Link
              key={idx}
              href={post.href}
              className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card hover:shadow-premium transition-all flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-[#0B3024]">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute bottom-3 left-3.5 bg-white/95 text-[#164B35] text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                  {post.tag}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-serif text-lg font-bold text-[#202820] group-hover:text-[#164B35] transition-colors leading-snug">
                  {post.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-3">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{post.date}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      )}
      </main>

      <Footer settings={settings} />
    </div>
  );
}
