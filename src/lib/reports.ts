import { BookingStatus, BookingType, Prisma } from "@prisma/client";
import {
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek
} from "date-fns";
import { prisma } from "@/lib/prisma";
import {
  DAY_TOUR_PACKAGE_NAME,
  formatBookingAmount,
  getBookingRevenue
} from "@/lib/booking-revenue";

export const REPORT_PAGE_SIZE = 5;

export type ReportPeriod = "today" | "week" | "month" | "custom";
export type ReportCategory = "all" | "rides" | "tour_package";
export type ReportDateBy = "createdAt" | "bookingDate";
export type ReportStatusFilter = "all" | "revenue" | BookingStatus;

export const REVENUE_BOOKING_STATUSES = new Set<BookingStatus>([
  BookingStatus.CONFIRMED,
  BookingStatus.IN_PROGRESS,
  BookingStatus.COMPLETED
]);

const VALID_BOOKING_STATUSES = new Set<string>(Object.values(BookingStatus));

export interface ReportQueryInput {
  period?: string | null;
  type?: string | null;
  status?: string | null;
  dateBy?: string | null;
  from?: string | null;
  to?: string | null;
  page?: string | number | null;
}

export interface ReportRowItem {
  id: string;
  bookingReference: string;
  bookingType: BookingType;
  category: "RIDE" | "TOUR_PACKAGE";
  title: string;
  status: BookingStatus;
  isRevenueEligible: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCountry: string;
  passengers: number;
  bookingDate: string;
  bookingTime: string;
  pickupLocation: string;
  dropoffLocation: string | null;
  driverAssigned: string | null;
  vehicleNumber: string | null;
  currency: string;
  basePrice: number;
  additionalCharges: number;
  itemDiscount: number;
  couponDiscount: number;
  totalPrice: number;
  revenueUsd: number;
  revenueLkr: number;
  amountFormatted: string;
  createdAt: string;
}

export interface ReportSummary {
  totalBookings: number;
  revenueBookingsCount: number;
  pendingCount: number;
  confirmedCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledOrRejectedCount: number;
  totalPassengers: number;
  totalRevenueUsd: number;
  totalRevenueLkr: number;
  combinedUsdEquivalent: number;
  ridesCount: number;
  ridesRevenueCount: number;
  ridesRevenueUsd: number;
  ridesRevenueLkr: number;
  tourPackagesCount: number;
  tourPackagesRevenueCount: number;
  tourPackagesRevenueUsd: number;
  tourPackagesRevenueLkr: number;
  exchangeRateLkr: number;
}

export interface AdminReportResponse {
  filters: {
    period: ReportPeriod;
    type: ReportCategory;
    status: ReportStatusFilter;
    dateBy: ReportDateBy;
    from: string;
    to: string;
    dateRangeLabel: string;
  };
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
  summary: ReportSummary;
  rows: ReportRowItem[];
}

function parseLocalDateInput(value?: string | null): Date | null {
  if (!value) return null;
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function normalizePeriod(value?: string | null): ReportPeriod {
  if (value === "week" || value === "month" || value === "custom") {
    return value;
  }
  return "today";
}

export function normalizeCategory(value?: string | null): ReportCategory {
  if (value === "rides" || value === "tour_package") {
    return value;
  }
  return "all";
}

export function normalizeDateBy(value?: string | null): ReportDateBy {
  return value === "bookingDate" ? "bookingDate" : "createdAt";
}

export function normalizeStatusFilter(value?: string | null): ReportStatusFilter {
  if (!value || value === "all") return "all";
  if (value === "revenue") return "revenue";
  if (VALID_BOOKING_STATUSES.has(value)) return value as BookingStatus;
  return "all";
}

export function resolveReportDateRange(
  period: ReportPeriod,
  fromStr?: string | null,
  toStr?: string | null,
  now = new Date()
) {
  let start = startOfDay(now);
  let end = endOfDay(now);

  if (period === "week") {
    start = startOfWeek(now, { weekStartsOn: 1 });
    end = endOfWeek(now, { weekStartsOn: 1 });
  } else if (period === "month") {
    start = startOfMonth(now);
    end = endOfMonth(now);
  } else if (period === "custom") {
    const parsedFrom = parseLocalDateInput(fromStr);
    const parsedTo = parseLocalDateInput(toStr);

    if (parsedFrom && parsedTo) {
      if (parsedFrom <= parsedTo) {
        start = startOfDay(parsedFrom);
        end = endOfDay(parsedTo);
      } else {
        start = startOfDay(parsedTo);
        end = endOfDay(parsedFrom);
      }
    } else if (parsedFrom) {
      start = startOfDay(parsedFrom);
      end = endOfDay(parsedFrom);
    } else if (parsedTo) {
      start = startOfDay(parsedTo);
      end = endOfDay(parsedTo);
    }
  }

  const fromValue = format(start, "yyyy-MM-dd");
  const toValue = format(end, "yyyy-MM-dd");
  const dateRangeLabel =
    fromValue === toValue
      ? format(start, "MMM d, yyyy")
      : `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`;

  return { start, end, fromValue, toValue, dateRangeLabel };
}

function buildCategoryCondition(
  category: ReportCategory
): Prisma.BookingWhereInput | null {
  if (category === "tour_package") {
    return {
      OR: [
        { bookingType: BookingType.TOUR_PACKAGE },
        { tourPackageId: { not: null } },
        {
          customTitle: {
            contains: DAY_TOUR_PACKAGE_NAME,
            mode: "insensitive"
          }
        }
      ]
    };
  }

  if (category === "rides") {
    return {
      AND: [
        { bookingType: { not: BookingType.TOUR_PACKAGE } },
        { tourPackageId: null },
        {
          OR: [
            { customTitle: null },
            {
              NOT: {
                customTitle: {
                  contains: DAY_TOUR_PACKAGE_NAME,
                  mode: "insensitive"
                }
              }
            }
          ]
        }
      ]
    };
  }

  return null;
}

function buildStatusCondition(
  statusFilter: ReportStatusFilter
): Prisma.BookingWhereInput | null {
  if (statusFilter === "all") return null;
  if (statusFilter === "revenue") {
    return {
      status: {
        in: [
          BookingStatus.CONFIRMED,
          BookingStatus.IN_PROGRESS,
          BookingStatus.COMPLETED
        ]
      }
    };
  }
  return { status: statusFilter };
}

export function formatBookingTypeLabel(type: BookingType): string {
  switch (type) {
    case BookingType.DESTINATION_RIDE:
      return "Destination Ride";
    case BookingType.TOUR_PACKAGE:
      return "Tour Package";
    case BookingType.CUSTOM_TOUR:
      return "Custom Tour";
    case BookingType.AIRPORT_TRANSFER:
      return "Airport Transfer";
    case BookingType.HOTEL_PICKUP:
      return "Hotel Pickup";
    case BookingType.TRAIN_STATION_PICKUP:
      return "Train Station Pickup";
    case BookingType.TAXI_TRANSFER:
      return "Taxi Transfer";
    default:
      return type;
  }
}

function buildReportQueryContext(input: ReportQueryInput = {}) {
  const period = normalizePeriod(input.period);
  const type = normalizeCategory(input.type);
  const status = normalizeStatusFilter(input.status);
  const dateBy = normalizeDateBy(input.dateBy);
  const requestedPage = Math.max(
    1,
    Number.parseInt(String(input.page || "1"), 10) || 1
  );

  const range = resolveReportDateRange(period, input.from, input.to);

  const andConditions: Prisma.BookingWhereInput[] = [
    {
      [dateBy]: {
        gte: range.start,
        lte: range.end
      }
    }
  ];

  const categoryWhere = buildCategoryCondition(type);
  if (categoryWhere) {
    andConditions.push(categoryWhere);
  }

  const statusWhere = buildStatusCondition(status);
  if (statusWhere) {
    andConditions.push(statusWhere);
  }

  const where: Prisma.BookingWhereInput = { AND: andConditions };
  const orderBy: Prisma.BookingOrderByWithRelationInput[] =
    dateBy === "bookingDate"
      ? [{ bookingDate: "desc" }, { createdAt: "desc" }, { id: "desc" }]
      : [{ createdAt: "desc" }, { id: "desc" }];

  return {
    period,
    type,
    status,
    dateBy,
    requestedPage,
    range,
    where,
    orderBy
  };
}

function mapBookingToReportRow(b: {
  id: string;
  bookingReference: string;
  bookingType: BookingType;
  tourPackageId: string | null;
  customTitle: string | null;
  specialRequests: string | null;
  status: BookingStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCountry: string;
  passengers: number;
  bookingDate: Date;
  bookingTime: string;
  pickupLocation: string;
  dropoffLocation: string | null;
  driverAssigned: string | null;
  vehicleNumber: string | null;
  currency: string;
  basePrice: number;
  additionalCharges: number;
  itemDiscount: number;
  couponDiscount: number;
  totalPrice: number;
  createdAt: Date;
  destination: { name: string } | null;
  tourPackage: { name: string } | null;
}): ReportRowItem {
  const rev = getBookingRevenue(b);
  const isRevenueEligible = REVENUE_BOOKING_STATUSES.has(b.status);
  const title =
    b.destination?.name ||
    b.tourPackage?.name ||
    b.customTitle ||
    formatBookingTypeLabel(b.bookingType);

  return {
    id: b.id,
    bookingReference: b.bookingReference,
    bookingType: b.bookingType,
    category: rev.isTourPackage ? "TOUR_PACKAGE" : "RIDE",
    title,
    status: b.status,
    isRevenueEligible,
    customerName: b.customerName,
    customerEmail: b.customerEmail,
    customerPhone: b.customerPhone,
    customerCountry: b.customerCountry,
    passengers: b.passengers,
    bookingDate: b.bookingDate.toISOString(),
    bookingTime: b.bookingTime,
    pickupLocation: b.pickupLocation,
    dropoffLocation: b.dropoffLocation,
    driverAssigned: b.driverAssigned,
    vehicleNumber: b.vehicleNumber,
    currency: b.currency,
    basePrice: b.basePrice,
    additionalCharges: b.additionalCharges,
    itemDiscount: b.itemDiscount,
    couponDiscount: b.couponDiscount,
    totalPrice: b.totalPrice,
    revenueUsd: rev.usd,
    revenueLkr: rev.lkr,
    amountFormatted: formatBookingAmount(b),
    createdAt: b.createdAt.toISOString()
  };
}

export async function getAdminReportExportRows(
  input: ReportQueryInput = {}
): Promise<{ rows: ReportRowItem[]; from: string; to: string }> {
  const { range, where, orderBy } = buildReportQueryContext(input);
  const bookings = await prisma.booking.findMany({
    where,
    include: {
      destination: { select: { name: true } },
      tourPackage: { select: { name: true } }
    },
    orderBy
  });

  return {
    rows: bookings.map(mapBookingToReportRow),
    from: range.fromValue,
    to: range.toValue
  };
}

export async function getAdminReportData(
  input: ReportQueryInput = {}
): Promise<AdminReportResponse> {
  const {
    period,
    type,
    status,
    dateBy,
    requestedPage,
    range,
    where,
    orderBy
  } = buildReportQueryContext(input);

  const [totalCount, summaryBookings, siteSettings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      select: {
        status: true,
        totalPrice: true,
        currency: true,
        bookingType: true,
        tourPackageId: true,
        customTitle: true,
        specialRequests: true,
        passengers: true
      }
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { exchangeRateLkr: true }
    })
  ]);

  const exchangeRateLkr = siteSettings?.exchangeRateLkr || 305;
  const totalPages = Math.max(1, Math.ceil(totalCount / REPORT_PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * REPORT_PAGE_SIZE;

  const pagedBookings = await prisma.booking.findMany({
    where,
    include: {
      destination: { select: { name: true } },
      tourPackage: { select: { name: true } }
    },
    orderBy,
    skip,
    take: REPORT_PAGE_SIZE
  });

  const summary: ReportSummary = {
    totalBookings: summaryBookings.length,
    revenueBookingsCount: 0,
    pendingCount: 0,
    confirmedCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    cancelledOrRejectedCount: 0,
    totalPassengers: 0,
    totalRevenueUsd: 0,
    totalRevenueLkr: 0,
    combinedUsdEquivalent: 0,
    ridesCount: 0,
    ridesRevenueCount: 0,
    ridesRevenueUsd: 0,
    ridesRevenueLkr: 0,
    tourPackagesCount: 0,
    tourPackagesRevenueCount: 0,
    tourPackagesRevenueUsd: 0,
    tourPackagesRevenueLkr: 0,
    exchangeRateLkr
  };

  for (const b of summaryBookings) {
    summary.totalPassengers += b.passengers || 0;

    if (b.status === BookingStatus.PENDING) summary.pendingCount += 1;
    else if (b.status === BookingStatus.CONFIRMED) summary.confirmedCount += 1;
    else if (b.status === BookingStatus.IN_PROGRESS) summary.inProgressCount += 1;
    else if (b.status === BookingStatus.COMPLETED) summary.completedCount += 1;
    else summary.cancelledOrRejectedCount += 1;

    const rev = getBookingRevenue(b);
    if (rev.isTourPackage) {
      summary.tourPackagesCount += 1;
    } else {
      summary.ridesCount += 1;
    }

    if (REVENUE_BOOKING_STATUSES.has(b.status)) {
      summary.revenueBookingsCount += 1;
      summary.totalRevenueUsd += rev.usd;
      summary.totalRevenueLkr += rev.lkr;

      if (rev.isTourPackage) {
        summary.tourPackagesRevenueCount += 1;
        summary.tourPackagesRevenueUsd += rev.usd;
        summary.tourPackagesRevenueLkr += rev.lkr;
      } else {
        summary.ridesRevenueCount += 1;
        summary.ridesRevenueUsd += rev.usd;
        summary.ridesRevenueLkr += rev.lkr;
      }
    }
  }

  summary.combinedUsdEquivalent =
    summary.totalRevenueUsd + summary.totalRevenueLkr / exchangeRateLkr;

  const rows: ReportRowItem[] = pagedBookings.map(mapBookingToReportRow);

  return {
    filters: {
      period,
      type,
      status,
      dateBy,
      from: range.fromValue,
      to: range.toValue,
      dateRangeLabel: range.dateRangeLabel
    },
    pagination: {
      page: currentPage,
      pageSize: REPORT_PAGE_SIZE,
      totalCount,
      totalPages
    },
    summary,
    rows
  };
}

/*Backend*/