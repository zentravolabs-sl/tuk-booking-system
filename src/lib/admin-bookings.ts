import { BookingStatus, Prisma } from "@prisma/client";

export interface AdminBookingsFilterParams {
  status?: string;
  q?: string;
  dest?: string;
  pkg?: string;
  date?: string;
}

const VALID_BOOKING_STATUSES = new Set<string>(Object.values(BookingStatus));

export function normalizeBookingStatusFilter(raw?: string | null): string {
  if (!raw) return "ALL";
  const upper = raw.toUpperCase();
  return VALID_BOOKING_STATUSES.has(upper) ? upper : "ALL";
}

export function buildAdminBookingsWhere(
  filters: AdminBookingsFilterParams
): Prisma.BookingWhereInput {
  const where: Prisma.BookingWhereInput = {};

  const status = normalizeBookingStatusFilter(filters.status);
  if (status !== "ALL") {
    where.status = status as BookingStatus;
  }

  if (filters.dest) {
    where.destinationId = filters.dest;
  }

  if (filters.pkg) {
    where.tourPackageId = filters.pkg;
  }

  if (filters.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
    const start = new Date(`${filters.date}T00:00:00.000Z`);
    const end = new Date(`${filters.date}T23:59:59.999Z`);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      where.bookingDate = { gte: start, lte: end };
    }
  }

  const q = filters.q?.trim();
  if (q) {
    where.OR = [
      { bookingReference: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerEmail: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } }
    ];
  }

  return where;
}

