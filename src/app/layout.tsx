import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from "next/font/google";
import { Toaster } from "sonner";
import { prisma } from "@/lib/prisma";
import "./globals.css";
import { SITE_URL } from "@/lib/utils";


const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } }).catch(() => null);
  const title =
    settings?.seoTitle ||
    "Ella Tuk Tuk Tours & Bookings | Ella Tuk By Kavith";
  const description =
    settings?.seoDescription ||
    "Discover breathtaking views, hidden waterfalls and unforgettable adventures with Ella Tuk By Kavith, Ella, Sri Lanka.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s | Ella Tuk By Kavith"
    },
    description,
    keywords: settings?.seoKeywords || "Ella Tuk By Kavith, Ella Tuk Tuk, Ella Taxi Service, Nine Arch Bridge, Little Adams Peak, Diyaluma Falls",
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_US",
      siteName: "Ella Tuk By Kavith",
      images: [
        {
          url:
            settings?.heroBackgroundImage ||
            "https://res.cloudinary.com/zdikto7r/image/upload/v1796210026/og-image_mpn0ty.webp",
          width: 1200,
          height: 630,
          alt: "Ella Tuk By Kavith Sri Lanka"
        }
      ]
    },
        robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "TravelAgency"],
    name: "Ella Tuk By Kavith",
    description:
      "Authentic local Tuk Tuk tours, Nine Arch Bridge excursions, waterfall adventures, and private transfers in Ella, Sri Lanka.",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://www.ellatukbykavith.com",
    telephone: "0785089432",
    email: "kavithsasalanka@gmail.com",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Divakara Sewana, Nadaduhinna, Hela Halpe",
      addressLocality: "Ella",
      addressCountry: "LK"
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 6.8667,
      longitude: 81.0466
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      opens: "00:00",
      closes: "23:59"
    }

  };

  return (
    <html lang="en" className={`${jakarta.variable} ${bricolage.variable}`}>
      <body className="font-sans antialiased bg-brand-cream text-brand-dark selection:bg-brand-gold selection:text-brand-deep min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: {
              borderRadius: "14px",
              fontFamily: "var(--font-sans)"
            }
          }}
        />
      </body>
    </html>
  );
}

