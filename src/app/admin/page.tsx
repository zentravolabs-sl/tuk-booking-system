import React from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatCurrency } from "@/lib/utils";
import {
  formatBookingAmount,
  formatLkr,
  getBookingRevenue
} from "@/lib/booking-revenue";
import {
  CalendarCheck,
  Clock,
  BadgeDollarSign,
  Wallet,
  TrendingUp,
  Plus,
  ArrowRight,
  BarChart3
} from "lucide-react";

export const dynamic = "force-dynamic";

const REVENUE_STATUSES = new Set(["CONFIRMED", "IN_PROGRESS", "COMPLETED"]);

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [allBookings, recentBookings, siteSettings] = await Promise.all([
    prisma.booking.findMany({
      select: {
        totalPrice: true,
        currency: true,
        status: true,
        createdAt: true,
        bookingType: true,
        tourPackageId: true,
        customTitle: true,
        specialRequests: true
      }
    }),
    prisma.booking.findMany({
      include: {
        destination: { select: { name: true } },
        tourPackage: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 8
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { exchangeRateLkr: true }
    })
  ]);

  const exchangeRateLkr = siteSettings?.exchangeRateLkr || 305;

  let todaysBookings = 0;
  let todaysRevenueUsd = 0;
  let todaysRevenueLkr = 0;
  let thisMonthBookings = 0;
  let thisMonthRevenueUsd = 0;
  let thisMonthRevenueLkr = 0;

  const statusCounts = {
    PENDING: 0,
    CONFIRMED: 0,
    COMPLETED: 0,
    CANCELLED: 0
  };

  for (const b of allBookings) {
    const createdAt = new Date(b.createdAt);
    const isRevenueStatus = REVENUE_STATUSES.has(b.status);
    const rev = isRevenueStatus ? getBookingRevenue(b) : null;

    if (createdAt >= startOfToday) {
      todaysBookings += 1;
      if (rev) {
        todaysRevenueUsd += rev.usd;
        todaysRevenueLkr += rev.lkr;
      }
    }

    if (createdAt >= startOfMonth) {
      thisMonthBookings += 1;
      if (rev) {
        thisMonthRevenueUsd += rev.usd;
        thisMonthRevenueLkr += rev.lkr;
      }
    }

    if (b.status === "PENDING") {
      statusCounts.PENDING += 1;
    } else if (b.status === "CONFIRMED") {
      statusCounts.CONFIRMED += 1;
    } else if (b.status === "COMPLETED") {
      statusCounts.COMPLETED += 1;
    } else if (b.status === "CANCELLED" || b.status === "REJECTED") {
      statusCounts.CANCELLED += 1;
    }
  }

  const monthlyRevenueSeries = Array.from({ length: 12 }, (_, idx) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
    const targetYear = date.getFullYear();
    const targetMonth = date.getMonth();

    let revenueUsd = 0;
    let revenueLkr = 0;
    let bookings = 0;

    for (const b of allBookings) {
      const createdAt = new Date(b.createdAt);
      if (
        createdAt.getFullYear() === targetYear &&
        createdAt.getMonth() === targetMonth
      ) {
        bookings += 1;
        if (REVENUE_STATUSES.has(b.status)) {
          const rev = getBookingRevenue(b);
          revenueUsd += rev.usd;
          revenueLkr += rev.lkr;
        }
      }
    }

    const combinedUsdValue = revenueUsd + revenueLkr / exchangeRateLkr;

    return {
      key: `${targetYear}-${targetMonth}`,
      month: date.toLocaleString("en-US", { month: "short" }),
      yearShort: String(targetYear).slice(-2),
      revenueUsd,
      revenueLkr,
      combinedUsdValue,
      bookings,
      isCurrentMonth:
        targetYear === now.getFullYear() && targetMonth === now.getMonth()
    };
  });

  const maxMonthlyCombined = Math.max(
    ...monthlyRevenueSeries.map((m) => m.combinedUsdValue),
    0
  );
  const twelveMonthRevenueUsd = monthlyRevenueSeries.reduce(
    (sum, m) => sum + m.revenueUsd,
    0
  );
  const twelveMonthRevenueLkr = monthlyRevenueSeries.reduce(
    (sum, m) => sum + m.revenueLkr,
    0
  );

  const formatRevenueSummary = (usd: number, lkr: number) => {
    if (usd > 0 && lkr > 0) {
      return {
        primary: formatCurrency(usd, "USD"),
        secondary: `+ ${formatLkr(lkr)}`,
        secondaryTone: "text-brand-forest font-bold",
        sub: "Rides (USD) + Tour Packages (LKR)"
      };
    }
    if (usd === 0 && lkr > 0) {
      return {
        primary: formatLkr(lkr),
        secondary: "$0 USD Rides • Tour Packages (LKR)",
        secondaryTone: "text-brand-dark/65 font-semibold",
        sub: "Confirmed & completed"
      };
    }
    return {
      primary: formatCurrency(usd, "USD"),
      secondary: "Rs. 0 Tour Packages",
      secondaryTone: "text-brand-dark/65 font-semibold",
      sub: "Confirmed & completed"
    };
  };

  const todayRevDisplay = formatRevenueSummary(
    todaysRevenueUsd,
    todaysRevenueLkr
  );
  const monthRevDisplay = formatRevenueSummary(
    thisMonthRevenueUsd,
    thisMonthRevenueLkr
  );

  const twelveMonthBadgeText =
    twelveMonthRevenueUsd > 0 && twelveMonthRevenueLkr > 0
      ? `${formatCurrency(twelveMonthRevenueUsd, "USD")} + ${formatLkr(twelveMonthRevenueLkr)}`
      : twelveMonthRevenueLkr > 0
        ? formatLkr(twelveMonthRevenueLkr)
        : formatCurrency(twelveMonthRevenueUsd, "USD");

  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        {/* Top Welcome & Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-7 border border-brand-forest/15 shadow-card">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-forest">
              Ella Tuk Tuk Operations Center
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-dark mt-1">
              Ayubowan, {admin.name.split(" ")[0]}!
            </h1>
            <p className="text-xs sm:text-sm text-brand-dark/70 mt-0.5">
              Monitor live bookings, highland revenue, destinations, packages, and guest reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/reports"
              className="px-4 py-2.5 rounded-xl bg-brand-gold hover:bg-[#f3c15a] text-brand-deep text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Reports
            </Link>
            <Link
              href="/admin/rides"
              className="px-4 py-2.5 rounded-xl bg-brand-forest hover:bg-brand-deep text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5 text-brand-gold" />
              Add Ride
            </Link>
            <Link
              href="/admin/bookings?status=PENDING"
              className="px-4 py-2.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Clock className="w-3.5 h-3.5" />
              Pending ({statusCounts.PENDING})
            </Link>
          </div>
        </div>

        {/* 4 Overview KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              label: "Today's Bookings",
              value: todaysBookings,
              secondary: null as string | null,
              secondaryTone: "",
              sub: "Received today",
              icon: CalendarCheck,
              color: "bg-brand-forest text-brand-gold"
            },
            {
              label: "Today's Revenue",
              value: todayRevDisplay.primary,
              secondary: todayRevDisplay.secondary,
              secondaryTone: todayRevDisplay.secondaryTone,
              sub: todayRevDisplay.sub,
              icon: BadgeDollarSign,
              color: "bg-brand-gold text-brand-deep"
            },
            {
              label: "This Month's Bookings",
              value: thisMonthBookings,
              secondary: null as string | null,
              secondaryTone: "",
              sub: "Current calendar month",
              icon: TrendingUp,
              color: "bg-emerald-600 text-white"
            },
            {
              label: "This Month's Revenue",
              value: monthRevDisplay.primary,
              secondary: monthRevDisplay.secondary,
              secondaryTone: monthRevDisplay.secondaryTone,
              sub: monthRevDisplay.sub,
              icon: Wallet,
              color: "bg-brand-deep text-brand-gold"
            }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-5 border border-brand-forest/10 shadow-card flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-dark/55">
                    {stat.label}
                  </span>
                  <p className="font-serif text-2xl sm:text-3xl font-black text-brand-dark mt-1 truncate">
                    {stat.value}
                  </p>
                  {stat.secondary && (
                    <p className={`text-xs mt-0.5 truncate ${stat.secondaryTone}`}>
                      {stat.secondary}
                    </p>
                  )}
                  <span className="text-[11px] text-brand-dark/60 block mt-0.5">
                    {stat.sub}
                  </span>
                </div>
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${stat.color}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* 12-Month Revenue Analytics Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-brand-forest/15 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-brand-dark">
                12-Month Revenue Overview
              </h2>
              <p className="text-xs text-brand-dark/65">
                Confirmed &amp; completed rides (USD) and tour package revenue (LKR) across the last 12 months
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-dark/75">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-forest inline-block" />
                  Rides (USD)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-dark/75">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-gold inline-block" />
                  Tour Packages (LKR)
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-brand-forest bg-brand-forest/10 px-3 py-1.5 rounded-full self-start sm:self-auto">
              12-Month Total: {twelveMonthBadgeText}
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[760px] grid grid-cols-12 gap-2 sm:gap-3 h-64 pt-4 px-2 border-b border-brand-forest/10">
              {monthlyRevenueSeries.map((bar) => {
                const hasRevenue =
                  bar.combinedUsdValue > 0 && maxMonthlyCombined > 0;
                const barHeight = hasRevenue
                  ? `${Math.max(12, Math.round((bar.combinedUsdValue / maxMonthlyCombined) * 100))}%`
                  : "6px";

                const lkrUsdEq = bar.revenueLkr / exchangeRateLkr;
                const usdSharePct =
                  bar.combinedUsdValue > 0
                    ? Math.round((bar.revenueUsd / bar.combinedUsdValue) * 100)
                    : 0;
                const lkrSharePct =
                  bar.combinedUsdValue > 0 ? Math.max(0, 100 - usdSharePct) : 0;
                const hasBoth = bar.revenueUsd > 0 && bar.revenueLkr > 0;

                return (
                  <div
                    key={bar.key}
                    title={`${bar.month} '${bar.yearShort}: ${formatCurrency(bar.revenueUsd, "USD")} + ${formatLkr(bar.revenueLkr)} (${bar.bookings} bookings)`}
                    className="flex flex-col items-center gap-1.5 h-full"
                  >
                    <div className="text-center leading-tight min-h-[26px] flex flex-col justify-end">
                      {bar.revenueUsd > 0 && (
                        <span className="text-[10px] font-bold text-brand-forest whitespace-nowrap">
                          {formatCurrency(bar.revenueUsd, "USD")}
                        </span>
                      )}
                      {bar.revenueLkr > 0 && (
                        <span className="text-[10px] font-bold text-amber-700 whitespace-nowrap">
                          {formatLkr(bar.revenueLkr)}
                        </span>
                      )}
                      {bar.revenueUsd === 0 && bar.revenueLkr === 0 && (
                        <span className="text-[10px] font-bold text-brand-dark/35 whitespace-nowrap">
                          $0
                        </span>
                      )}
                    </div>
                    <div className="w-full flex-1 flex items-end justify-center">
                      {hasRevenue ? (
                        <div
                          style={{ height: barHeight }}
                          className="w-full max-w-[40px] flex flex-col justify-end overflow-hidden rounded-t-xl transition-all"
                        >
                          {lkrUsdEq > 0 && (
                            <div
                              style={{
                                height: `${lkrSharePct}%`,
                                minHeight: hasBoth ? "4px" : undefined
                              }}
                              className="w-full bg-gradient-to-t from-amber-500 to-brand-gold"
                            />
                          )}
                          {bar.revenueUsd > 0 && (
                            <div
                              style={{
                                height: `${usdSharePct}%`,
                                minHeight: hasBoth ? "4px" : undefined
                              }}
                              className="w-full bg-gradient-to-t from-brand-deep to-brand-forest"
                            />
                          )}
                        </div>
                      ) : (
                        <div
                          style={{ height: barHeight }}
                          className="w-full max-w-[40px] rounded-t-xl bg-brand-forest/15"
                        />
                      )}
                    </div>
                    <div className="text-center leading-tight pb-1.5">
                      <span
                        className={`block text-xs font-bold ${
                          bar.isCurrentMonth
                            ? "text-brand-forest"
                            : "text-brand-dark/70"
                        }`}
                      >
                        {bar.month}
                      </span>
                      <span className="block text-[10px] text-brand-dark/45">
                        &apos;{bar.yearShort}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Distribution */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-[11px] font-bold uppercase text-amber-800">
                Pending
              </span>
              <p className="text-xl font-black text-amber-900 mt-0.5">
                {statusCounts.PENDING}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-[11px] font-bold uppercase text-emerald-800">
                Confirmed
              </span>
              <p className="text-xl font-black text-emerald-900 mt-0.5">
                {statusCounts.CONFIRMED}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-brand-cream border border-brand-forest/20">
              <span className="text-[11px] font-bold uppercase text-brand-forest">
                Completed
              </span>
              <p className="text-xl font-black text-brand-deep mt-0.5">
                {statusCounts.COMPLETED}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-gray-100 border border-gray-200">
              <span className="text-[11px] font-bold uppercase text-gray-600">
                Cancelled / Other
              </span>
              <p className="text-xl font-black text-gray-800 mt-0.5">
                {statusCounts.CANCELLED}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Bookings Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-brand-forest/15 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-brand-dark">
                Recent Customer Bookings
              </h2>
              <p className="text-xs text-brand-dark/65">
                Click any booking to confirm, assign a driver, or print the voucher.
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="px-4 py-2 rounded-xl bg-brand-forest text-white text-xs font-bold flex items-center gap-1.5"
            >
              <span>View All Bookings</span>
              <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-brand-forest/15 text-[11px] font-bold uppercase tracking-wider text-brand-dark/60">
                  <th className="py-3 px-3">Reference</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Experience</th>
                  <th className="py-3 px-3">Date & Time</th>
                  <th className="py-3 px-3">Total</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-forest/10">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-brand-cream/40">
                    <td className="py-3.5 px-3 font-mono font-bold text-brand-forest">
                      {b.bookingReference}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-brand-dark">{b.customerName}</p>
                      <p className="text-xs text-brand-dark/60">{b.customerCountry}</p>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-brand-dark">
                      {b.destination?.name ||
                        b.tourPackage?.name ||
                        b.customTitle ||
                        b.bookingType}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-brand-dark/80">
                      {new Date(b.bookingDate).toLocaleDateString()} • {b.bookingTime}
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-brand-forest">
                      {formatBookingAmount(b)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${b.status === "CONFIRMED"
                            ? "bg-emerald-100 text-emerald-800"
                            : b.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : b.status === "COMPLETED"
                                ? "bg-brand-forest text-white"
                                : "bg-gray-200 text-gray-700"
                          }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-gold text-brand-deep font-bold text-xs transition"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

