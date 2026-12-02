"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { submitRideModalBookingAction } from "@/app/actions/booking-actions";
import { getCustomerSessionStatusAction } from "@/app/actions/customer-auth-actions";
import type { BookingCustomerPrefill } from "@/components/tourism/OurRidesSection";
import {
  Clock,
  Map as MapIcon,
  Check,
  Flame,
  Calendar,
  Users,
  Mail,
  Phone,
  User,
  X,
  CheckCircle2,
  ArrowRight,
  Sparkles
} from "lucide-react";

const PACKAGE_NAME = "Ella Full-Day Tuk Tuk Tour";
const PRICE_LKR = 15000;
const OLD_PRICE_LKR = 20000;
const MAX_PLACES = 5;

const PLACES = [
  "Little Adam's Peak",
  "Nine Arch Bridge",
  "Rawana Falls",
  "Rawana Cave",
  "Asapuwa Temple",
  "Dowa Rock Temple",
  "Ranpuhulan Wala",
  "View Point Demodara",
  "Demodara Black Bridge",
  "Halpe Tea Factory",
  "Demodara Railway Station (Loop)"
];

export function DayTourPackageSection({
  initialCustomer = null
}: {
  initialCustomer?: BookingCustomerPrefill | null;
}) {
  const router = useRouter();
  const [loggedCustomer, setLoggedCustomer] =
    useState<BookingCustomerPrefill | null>(initialCustomer);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState(
    initialCustomer?.fullName || ""
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialCustomer?.phone && initialCustomer.phone !== "Not provided"
      ? initialCustomer.phone
      : ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialCustomer?.email || ""
  );
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("08:30");
  const [passengers, setPassengers] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const applyCustomer = (c: BookingCustomerPrefill) => {
    setLoggedCustomer(c);
    setCustomerName((prev) => prev || c.fullName || "");
    setCustomerEmail((prev) => prev || c.email || "");
    setWhatsappNumber(
      (prev) => prev || (c.phone && c.phone !== "Not provided" ? c.phone : "")
    );
  };

  useEffect(() => {
    let active = true;
    getCustomerSessionStatusAction()
      .then((res) => {
        if (active && res.loggedIn && res.customer) applyCustomer(res.customer);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const togglePlace = (place: string) => {
    setSelected((prev) => {
      if (prev.includes(place)) return prev.filter((p) => p !== place);
      if (prev.length >= MAX_PLACES) {
        toast.error(`You can select up to ${MAX_PLACES} places.`);
        return prev;
      }
      return [...prev, place];
    });
  };

  const openModal = async () => {
    if (!loggedCustomer) {
      const session = await getCustomerSessionStatusAction().catch(() => null);
      if (!session?.loggedIn || !session.customer) {
        toast.error("Please log in to your account to request this package.");
        router.push("/login");
        return;
      }
      applyCustomer(session.customer);
    }
    setBookingRef(null);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setBookingRef(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedCustomer) {
      toast.error("Please log in to your account to place a booking.");
      router.push("/login");
      return;
    }
    if (selected.length !== MAX_PLACES) {
      toast.error(`Please select exactly ${MAX_PLACES} places.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitRideModalBookingAction({
        rideId: null,
        bookingType: "TOUR_PACKAGE",
        selectedDestination: `${PACKAGE_NAME} — ${selected.join(", ")}`,
        priceUsd: 0,
        priceLkr: PRICE_LKR,
        customerName,
        whatsappNumber,
        customerEmail,
        pickupDate,
        pickupTime,
        passengers: Number(passengers) || 1
      });

      if (!res.success) {
        toast.error(res.error || "Could not submit your request.");
        if ((res as { requiresAuth?: boolean }).requiresAuth) {
          router.push("/login");
        }
      } else {
        setBookingRef(res.bookingReference || "CONFIRMED");
        toast.success("Request sent! Our team will contact you shortly.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const remaining = MAX_PLACES - selected.length;

  return (
    <section
      id="day-tour"
      className="scroll-mt-20 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
    >
      <div className="mb-7 text-center">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#164B35]">
          HANDPICKED
        </span>
        <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#202820] mt-1">
          Our Tour Package
        </h2>
      </div>

      <div className="grid md:grid-cols-5 overflow-hidden rounded-[2rem] border border-[#164B35]/20 shadow-premium">
        {/* Left: forest green photo-backed price panel */}
        <div className="relative md:col-span-2 bg-[#164B35] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-[#E8B44C]/30">
          <img
            src="/images/packages/ella-iconic-highlights-safari.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#164B35]/85 via-[#164B35]/75 to-[#0B3024]/95" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 text-white text-[11px] font-extrabold px-3 py-1 shadow">
              <Flame className="w-3 h-3" /> Special Offer
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-5 leading-tight">
              {PACKAGE_NAME}
            </h3>
            <p className="text-sm text-white/85 mt-2 leading-relaxed">
              Pick your favorite 5 sights and explore Ella at your own pace with a local driver &amp; guide.
            </p>
          </div>
          <div className="relative z-10 mt-8">
            <div className="rounded-2xl bg-black/25 backdrop-blur-sm border border-[#E8B44C]/35 p-4">
              <p className="text-white/60 line-through font-bold text-sm">
                LKR {OLD_PRICE_LKR.toLocaleString()}/-
              </p>
              <p className="font-serif text-4xl sm:text-5xl font-black text-[#E8B44C] leading-none mt-1">
                LKR {PRICE_LKR.toLocaleString()}/-
              </p>
              <p className="text-xs font-semibold text-white/80 mt-1.5">per day • up to 3 guests</p>
            </div>
            <button
              type="button"
              onClick={openModal}
              className="mt-5 w-full px-6 py-3.5 rounded-xl bg-[#E8B44C] hover:bg-[#f3c15a] text-[#0B3024] font-extrabold text-sm shadow-lg transition inline-flex items-center justify-center gap-2"
            >
              <span>Request This Package</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: deep green details panel */}
        <div className="md:col-span-3 bg-[#0B3024] text-white p-8 sm:p-10">
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-xs font-extrabold">
              <Clock className="w-4 h-4 text-[#E8B44C]" /> 8:30 AM to 4:30 PM
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8B44C] text-[#0B3024] px-4 py-2 text-xs font-extrabold">
              <MapIcon className="w-4 h-4" /> Visit Any 5 Places
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-xs font-extrabold">
              <User className="w-4 h-4 text-[#E8B44C]" /> Local Guide Included
            </span>
          </div>
          <h4 className="mt-6 mb-4 font-serif text-xl sm:text-2xl font-bold">
            Select any <span className="text-[#E8B44C]">5 places</span> from below
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PLACES.map((place) => (
              <li
                key={place}
                className="flex items-center gap-3 rounded-xl bg-[#FFF8ED] hover:bg-white transition px-3.5 py-3 text-[13px] font-bold text-[#0B3024]"
              >
                <span className="w-6 h-6 rounded-full bg-[#164B35] text-[#E8B44C] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
                {place}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#164B35]/15 my-8">
            <div className="bg-[#0B3024] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#E8B44C]">
                  <Sparkles className="w-3 h-3" />
                  INSTANT TUK TUK RESERVATION
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
                  Request Day Tour
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingRef ? (
              <div className="p-6 sm:p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#164B35] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-serif text-2xl font-bold text-[#202820]">
                  Request Sent!
                </h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Thank you, <strong>{customerName}</strong>! Your request for
                  the <strong>{PACKAGE_NAME}</strong> on{" "}
                  <strong>{pickupDate}</strong> at <strong>{pickupTime}</strong>{" "}
                  has been sent to our dispatch team.
                </p>
                <div className="bg-[#FFF8ED] border border-[#E8B44C] rounded-2xl p-4 text-left text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Booking Reference:</span>
                    <span className="font-mono font-extrabold text-[#164B35]">
                      {bookingRef}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Places:</span>
                    <p className="font-bold text-[#202820] mt-0.5">
                      {selected.join(", ")}
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Package Price:</span>
                    <span className="font-bold text-[#164B35]">
                      LKR {PRICE_LKR.toLocaleString()} / day
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Passengers:</span>
                    <span className="font-bold text-[#202820]">
                      {passengers} Guest(s)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full py-3.5 rounded-xl bg-[#164B35] hover:bg-[#0B3024] text-white font-bold text-sm transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Select {MAX_PLACES} Places * ({selected.length}/{MAX_PLACES}
                    {remaining > 0 ? ` — ${remaining} more` : ""})
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
                    {PLACES.map((place) => {
                      const active = selected.includes(place);
                      return (
                        <button
                          type="button"
                          key={place}
                          onClick={() => togglePlace(place)}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs text-left transition ${
                            active
                              ? "bg-[#164B35] border-[#164B35] text-white font-bold"
                              : "bg-gray-50 border-gray-200 text-[#202820] hover:border-[#164B35]"
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? "text-[#E8B44C]" : "text-transparent"
                            }`}
                          />
                          {place}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Your Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                      WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                      Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                      Pick-up Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                      Pick-up Time *
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Number of Passengers *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      min={1}
                      max={3}
                      value={passengers}
                      onChange={(e) =>
                        setPassengers(
                          Math.min(
                            3,
                            Math.max(0, Math.floor(Number(e.target.value) || 0))
                          )
                        )
                      }
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="bg-[#FFF8ED] rounded-2xl p-3.5 border border-[#E8B44C]/60 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-gray-500 block">
                      Day Tour Package Rate
                    </span>
                    <span className="text-xs text-gray-600">
                      8:30 AM – 4:30 PM • Guide included • Pay directly to driver
                    </span>
                  </div>
                  <span className="text-lg font-extrabold text-[#0B3024]">
                    LKR {PRICE_LKR.toLocaleString()}
                  </span>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3.5 px-6 rounded-xl bg-[#164B35] hover:bg-[#0B3024] disabled:opacity-60 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-[#E8B44C]" />
                    <span>
                      {submitting ? "Sending Request..." : "Request via Email"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

