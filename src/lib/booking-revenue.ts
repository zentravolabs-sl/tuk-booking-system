import { formatCurrency } from "@/lib/utils";

export const DAY_TOUR_PACKAGE_NAME = "Ella Full-Day Tuk Tuk Tour";
export const DAY_TOUR_PACKAGE_PRICE_LKR = 15000;

export interface BookingRevenueInput {
  totalPrice: number;
  currency?: string | null;
  bookingType?: string | null;
  tourPackageId?: string | null;
  customTitle?: string | null;
  specialRequests?: string | null;
}

export function formatLkr(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

export function getBookingRevenue(booking: BookingRevenueInput): {
  usd: number;
  lkr: number;
  isTourPackage: boolean;
} {
  const currency = (booking.currency || "USD").toUpperCase();
  const isDayTourTitle = (booking.customTitle || "")
    .toLowerCase()
    .includes(DAY_TOUR_PACKAGE_NAME.toLowerCase());
  const isTourPackage =
    booking.bookingType === "TOUR_PACKAGE" ||
    Boolean(booking.tourPackageId) ||
    isDayTourTitle;

  const totalPrice = Number(booking.totalPrice) || 0;

  if (currency === "LKR") {
    return { usd: 0, lkr: totalPrice, isTourPackage };
  }

  if (totalPrice > 0) {
    return { usd: totalPrice, lkr: 0, isTourPackage };
  }

  // Fallback for legacy Day Tour Package bookings saved with totalPrice=0 in USD
  const lkrMatch = booking.specialRequests?.match(/Rs\.\s*([\d,]+(?:\.\d+)?)/i);
  if (lkrMatch) {
    const parsed = Number(lkrMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      return { usd: 0, lkr: parsed, isTourPackage: true };
    }
  }

  if (isDayTourTitle) {
    return {
      usd: 0,
      lkr: DAY_TOUR_PACKAGE_PRICE_LKR,
      isTourPackage: true
    };
  }

  return { usd: 0, lkr: 0, isTourPackage };
}

export function formatBookingAmount(booking: BookingRevenueInput): string {
  const { usd, lkr } = getBookingRevenue(booking);
  if (lkr > 0 && usd === 0) {
    return formatLkr(lkr);
  }
  return formatCurrency(usd, booking.currency || "USD");
}

/*Backend Code*/