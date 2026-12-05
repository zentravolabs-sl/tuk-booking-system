import React from "react";
import Link from "next/link";
import {
  Mountain,
  Phone,
  Mail,
  MapPin
} from "lucide-react";
import { formatWhatsAppNumber } from "@/lib/utils";

export function Footer({
  settings
}: {
  settings?: {
    businessName?: string;
    phone?: string;
    whatsapp?: string;
    email?: string;
    address?: string;
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    tripadvisorUrl?: string | null;
  } | null;
}) {
  const phone = settings?.phone || "0785089432";
  const whatsapp = formatWhatsAppNumber(settings?.whatsapp || "+94785089432");
  const email = settings?.email || "kavithsasalanka@gmail.com";
  const address = settings?.address || "Divakara Sewana, Nadaduhinna, Hela Halpe";

  return (
    <footer className="bg-[#0B3024] text-white mt-auto">
      {/* Main 4-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Col 1: Brand */}
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#164B35] border border-[#E8B44C]/40 flex items-center justify-center text-[#E8B44C]">
              <Mountain className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div>
              <span className="block font-serif text-xl font-bold text-white leading-none">
                Ella Hill Tours <span className="text-[#E8B44C]">with Kavith</span>
              </span>
              <span className="block text-[9px] uppercase tracking-[0.22em] text-white/70 font-semibold mt-0.5">
                ELLA • SRI LANKA
              </span>
            </div>
          </Link>
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
            Explore Sri Lanka with trusted tour packages, local experiences and
            unforgettable journeys across Ella&apos;s misty mountains and waterfalls.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#E8B44C] hover:text-[#0B3024] text-xs font-semibold transition"
            >
              WhatsApp
            </a>
            {settings?.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#E8B44C] hover:text-[#0B3024] text-xs font-semibold transition"
              >
                Facebook
              </a>
            )}
            {settings?.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#E8B44C] hover:text-[#0B3024] text-xs font-semibold transition"
              >
                Instagram
              </a>
            )}
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-sm font-bold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-xs sm:text-sm text-white/75">
            <li>
              <Link href="/" className="hover:text-[#E8B44C] transition">
                Home
              </Link>
            </li>
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Our Rides
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#E8B44C] transition">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#E8B44C] transition">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Popular Rides */}
        <div>
          <h4 className="text-sm font-bold text-white mb-4">Popular Rides</h4>
          <ul className="space-y-2.5 text-xs sm:text-sm text-white/75">
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Nine Arches Bridge
              </Link>
            </li>
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Ravana Falls
              </Link>
            </li>
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Little Adam&apos;s Peak
              </Link>
            </li>
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Diyaluma Falls
              </Link>
            </li>
            <li>
              <Link href="/#our-rides" className="hover:text-[#E8B44C] transition">
                Lipton&apos;s Seat
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Contact Us */}
        <div>
          <h4 className="text-sm font-bold text-white mb-4">Contact Us</h4>
          <ul className="space-y-3 text-xs sm:text-sm text-white/80">
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#E8B44C] shrink-0" />
              <a href={`tel:${phone}`} className="hover:text-[#E8B44C]">
                {phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#E8B44C] shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-[#E8B44C] break-all">
                {email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E8B44C] shrink-0 mt-0.5" />
              <span>{address}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings?.businessName || "Ella Hill Tours with Kavith"}. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
