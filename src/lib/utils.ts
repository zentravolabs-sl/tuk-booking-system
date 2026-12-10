import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DiscountType } from "@prisma/client";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.ellatukbykavith.com"
).trim().replace(/\/+$/, "");

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export function calculateFinalPrice(
  price: number,
  discountType: DiscountType | string,
  discountValue: number
): number {
  if (!discountValue || discountValue <= 0 || discountType === "NONE") {
    return Number(price.toFixed(2));
  }
  if (discountType === "PERCENTAGE") {
    const discounted = price - (price * Math.min(discountValue, 95)) / 100;
    return Number(Math.max(0, discounted).toFixed(2));
  }
  if (discountType === "FIXED") {
    return Number(Math.max(0, price - discountValue).toFixed(2));
  }
  return Number(price.toFixed(2));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `ELLA-${year}-${digits}`;
}

export function sanitizeText(input: string | undefined | null): string {
  if (!input) return "";
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/[<>]/g, "")
    .trim();
}

/**
 * Normalize a phone number into digits suitable for https://wa.me/<digits>.
 * Converts local Sri Lankan numbers (e.g. "0771234567" -> "94771234567",
 * "+94 077 123 4567" -> "94771234567", "771234567" -> "94771234567")
 * and international "00" prefixes (e.g. "0094771234567" -> "94771234567").
 */
export function formatWhatsAppNumber(phone: string | undefined | null): string {
  if (!phone) return "";
  let digits = phone.replace(/[^0-9]/g, "");
  if (!digits) return "";

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("940")) {
    digits = "94" + digits.slice(3);
  } else if (digits.startsWith("0")) {
    digits = "94" + digits.slice(1);
  } else if (digits.length === 9 && digits.startsWith("7")) {
    digits = "94" + digits;
  }

  return digits;
}

