"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { submitRideModalBookingAction } from "@/app/actions/booking-actions";
import { getCustomerSessionStatusAction } from "@/app/actions/customer-auth-actions";
import { BookingModalShell } from "@/components/tourism/BookingModalShell";
import { CountryPhoneInput } from "@/components/tourism/CountryPhoneInput";
import { PassengerStepper } from "@/components/tourism/PassengerStepper";
import type { BookingCustomerPrefill } from "@/components/tourism/OurRidesSection";
import {
  Bike,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  User,
  ArrowRight
} from "lucide-react";

const BIKE_RENTAL_TITLE = "Ella Bike Rental";
const DAILY_RATE_LKR = 3000;
const USUAL_RATE_LKR = 3500;

export function BikeRentalSection({
  initialCustomer = null,
  phone = "0785089432"
}: {
  initialCustomer?: BookingCustomerPrefill | null;
  phone?: string | null;
}) {
  const router = useRouter();
  const displayPhone = phone || "0785089432";

  const [loggedCustomer, setLoggedCustomer] =
    useState<BookingCustomerPrefill | null>(initialCustomer);
  const [open, setOpen] = useState(false);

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
  const [rentalDays, setRentalDays] = useState(1);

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

  const openModal = async () => {
    if (!loggedCustomer) {
      const session = await getCustomerSessionStatusAction().catch(() => null);
      if (!session?.loggedIn || !session.customer) {
        toast.error("Please log in to your account to book a bike.");
        router.push("/login");
        return;
      }
      applyCustomer(session.customer);
    }
    setRentalDays(1);
    setBookingRef(null);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setBookingRef(null);
  };

  const totalLkr = DAILY_RATE_LKR * rentalDays;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedCustomer) {
      toast.error("Please log in to your account to place a booking.");
      router.push("/login");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitRideModalBookingAction({
        rideId: null,
        bookingType: "BIKE_RENTAL",
        selectedDestination: BIKE_RENTAL_TITLE,
        priceUsd: 0,
        priceLkr: totalLkr,
        customerName,
        whatsappNumber,
        customerEmail,
        pickupDate,
        pickupTime,
        passengers: 1,
        rentalDays
      });

      if (!res.success) {
        toast.error(res.error || "Could not submit your bike booking.");
        if ((res as { requiresAuth?: boolean }).requiresAuth) {
          router.push("/login");
        }
      } else {
        setBookingRef(res.bookingReference || "CONFIRMED");
        toast.success("Bike booking sent! Our team will contact you shortly.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#0B3024] text-white shadow-premium">
        <Image
          src="https://res.cloudinary.com/zdikto7r/image/upload/v1796563389/ella-hero-nine-arch_todzc0.webp"
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B3024] via-[#0B3024]/85 to-[#164B35]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B3024]/70 via-transparent to-transparent" />
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#E8B44C]/20 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <Bike className="absolute right-6 bottom-4 w-56 h-56 sm:w-72 sm:h-72 text-white/[0.06] -rotate-6" />

        <div className="relative z-10 grid md:grid-cols-2 gap-8 p-8 sm:p-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8B44C] text-[#0B3024] text-[11px] font-extrabold uppercase tracking-[0.18em] px-3.5 py-1.5">
              <Bike className="w-3.5 h-3.5" /> Bike Rental
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold mt-4 leading-tight">
              Explore Ella on <span className="text-[#E8B44C]">Two Wheels</span>
            </h2>
            <p className="text-sm text-white/80 mt-3 leading-relaxed max-w-md">
              Ride at your own pace through tea hills, waterfalls and viewpoints.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {["Full-day rental", "Flexible pickup", "Great for explorers"].map(
                (t) => (
                  <li
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#E8B44C]" /> {t}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="md:justify-self-end w-full max-w-sm">
            <div className="relative rounded-3xl bg-white/10 backdrop-blur border border-white/20 p-6 text-center">
              <span className="absolute -top-3 right-5 rounded-full bg-red-700 text-white text-[11px] font-extrabold px-3 py-1 shadow-lg">
                SAVE Rs {(USUAL_RATE_LKR - DAILY_RATE_LKR).toLocaleString()}
              </span>
              <p className="text-xs uppercase tracking-widest text-white/70">
                Special price
              </p>
              <p className="mt-1 text-white/60 line-through font-semibold">
                Usual Rs {USUAL_RATE_LKR.toLocaleString()}
              </p>
              <p className="font-serif text-5xl sm:text-6xl font-black text-[#E8B44C] leading-none mt-1">
                Rs {DAILY_RATE_LKR.toLocaleString()}
              </p>
              <p className="text-sm text-white/80 mt-1">per day</p>
              <button
                type="button"
                onClick={openModal}
                className="mt-5 w-full px-6 py-3.5 rounded-full bg-[#E8B44C] hover:bg-[#f3c15a] text-[#0B3024] font-extrabold text-sm shadow-lg transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Book Bike Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`tel:${displayPhone}`}
                className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs text-white/80 hover:text-[#E8B44C] transition font-semibold"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Or call {displayPhone} for details</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <BookingModalShell
        open={open}
        onClose={closeModal}
        eyebrow="INSTANT BIKE RESERVATION"
        title="Book Your Bike"
      >
        {bookingRef ? (
          <div className="p-5 sm:p-8 text-center space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#164B35] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-serif text-2xl font-bold text-[#202820]">
              Bike Booking Sent!
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Thank you, <strong>{customerName}</strong>! Your bike rental
              request for <strong>{pickupDate}</strong> at{" "}
              <strong>{pickupTime}</strong> has been sent to our dispatch team.
            </p>
            <div className="bg-[#FFF8ED] border border-[#E8B44C] rounded-2xl p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Booking Reference:</span>
                <span className="font-mono font-extrabold text-[#164B35]">
                  {bookingRef}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Rental:</span>
                <span className="font-bold text-[#202820]">
                  {BIKE_RENTAL_TITLE}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Duration:</span>
                <span className="font-bold text-[#202820]">
                  1 Bike • {rentalDays} {rentalDays === 1 ? "Day" : "Days"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Rate:</span>
                <span className="font-bold text-[#164B35]">
                  Rs. {totalLkr.toLocaleString()}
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
          <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 min-h-0 overflow-hidden"
          >
            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain flex-1 min-h-0">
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
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    WhatsApp Number *
                  </label>
                  <CountryPhoneInput
                    value={whatsappNumber}
                    onChange={setWhatsappNumber}
                    placeholder="77 123 4567"
                    required
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-w-0 pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Pick-up Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full min-w-0 max-w-full h-[42px] appearance-none box-border pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                      required
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                    Pick-up Time *
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full min-w-0 max-w-full h-[42px] appearance-none box-border pl-10 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-[#202820] focus:outline-none focus:border-[#164B35] focus:bg-white"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#164B35] mb-1">
                  Rental Duration *
                </label>
                <PassengerStepper
                  value={rentalDays}
                  onChange={setRentalDays}
                  min={1}
                  max={14}
                  singularLabel="Day"
                  pluralLabel="Days"
                  icon={<Calendar className="w-4 h-4 text-gray-400 shrink-0" />}
                />
              </div>

              <div className="bg-[#FFF8ED] rounded-2xl p-3.5 border border-[#E8B44C]/60 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-gray-500 block">
                    Estimated Rental Rate
                  </span>
                  <span className="text-xs text-gray-600">
                    Rs. {DAILY_RATE_LKR.toLocaleString()}/day • 1 bike • Pay at pickup
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-lg font-extrabold text-[#0B3024] block">
                    Rs. {totalLkr.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-[#164B35]">
                    {rentalDays} {rentalDays === 1 ? "day" : "days"}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-4 py-3 sm:px-6 sm:py-4 bg-white border-t border-gray-100 flex items-center gap-3">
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
                  {submitting ? "Sending Booking..." : "Book via Email"}
                </span>
              </button>
            </div>
          </form>
        )}
      </BookingModalShell>
    </section>
  );
}

