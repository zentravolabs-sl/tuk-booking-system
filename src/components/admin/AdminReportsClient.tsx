"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { formatLkr } from "@/lib/booking-revenue";
import type {
  AdminReportResponse,
  ReportCategory,
  ReportDateBy,
  ReportPeriod,
  ReportStatusFilter
} from "@/lib/reports";
import {
  BadgeDollarSign,
  Calendar,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  RotateCcw,
  Users,
  Wallet
} from "lucide-react";

function formatRevenueCard(usd: number, lkr: number, emptyText: string) {
  if (usd > 0 && lkr > 0) {
    return {
      primary: formatCurrency(usd, "USD"),
      secondary: `+ ${formatLkr(lkr)}`
    };
  }
  if (lkr > 0) {
    return {
      primary: formatLkr(lkr),
      secondary: null
    };
  }
  if (usd > 0) {
    return {
      primary: formatCurrency(usd, "USD"),
      secondary: null
    };
  }
  return {
    primary: formatCurrency(0, "USD"),
    secondary: emptyText
  };
}

function formatBookingTypeShort(bookingType: string): string {
  return bookingType
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildReportSearchParams(params: {
  period: ReportPeriod;
  type: ReportCategory;
  status: ReportStatusFilter;
  dateBy: ReportDateBy;
  from: string;
  to: string;
  page: number;
}) {
  const sp = new URLSearchParams();
  sp.set("period", params.period);
  sp.set("type", params.type);
  if (params.status !== "all") sp.set("status", params.status);
  if (params.dateBy !== "createdAt") sp.set("dateBy", params.dateBy);
  if (params.period === "custom") {
    if (params.from) sp.set("from", params.from);
    if (params.to) sp.set("to", params.to);
  }
  sp.set("page", String(params.page));
  return sp;
}

function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (currentPage > 3) pages.push("ellipsis");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function AdminReportsClient({
  initialData
}: {
  initialData: AdminReportResponse;
}) {
  const [report, setReport] = useState<AdminReportResponse>(initialData);
  const [period, setPeriod] = useState<ReportPeriod>(initialData.filters.period);
  const [type, setType] = useState<ReportCategory>(initialData.filters.type);
  const [status, setStatus] = useState<ReportStatusFilter>(
    initialData.filters.status
  );
  const [dateBy, setDateBy] = useState<ReportDateBy>(initialData.filters.dateBy);
  const [customFrom, setCustomFrom] = useState<string>(initialData.filters.from);
  const [customTo, setCustomTo] = useState<string>(initialData.filters.to);
  const [loading, setLoading] = useState(false);

  const fetchReport = async (next: {
    period?: ReportPeriod;
    type?: ReportCategory;
    status?: ReportStatusFilter;
    dateBy?: ReportDateBy;
    from?: string;
    to?: string;
    page?: number;
  }) => {
    const targetPeriod = next.period ?? period;
    const targetType = next.type ?? type;
    const targetStatus = next.status ?? status;
    const targetDateBy = next.dateBy ?? dateBy;
    const targetFrom = next.from ?? customFrom;
    const targetTo = next.to ?? customTo;
    const targetPage = next.page ?? 1;

    setPeriod(targetPeriod);
    setType(targetType);
    setStatus(targetStatus);
    setDateBy(targetDateBy);
    setCustomFrom(targetFrom);
    setCustomTo(targetTo);

    const sp = buildReportSearchParams({
      period: targetPeriod,
      type: targetType,
      status: targetStatus,
      dateBy: targetDateBy,
      from: targetFrom,
      to: targetTo,
      page: targetPage
    });

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?${sp.toString()}`, {
        cache: "no-store"
      });
      if (!res.ok) {
        throw new Error("Failed to load report");
      }
      const data: AdminReportResponse = await res.json();
      setReport(data);
      setCustomFrom(data.filters.from);
      setCustomTo(data.filters.to);

      if (typeof window !== "undefined") {
        const url = `/admin/reports?${sp.toString()}`;
        window.history.replaceState(null, "", url);
      }
    } catch {
      toast.error("Unable to refresh report data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodClick = (nextPeriod: ReportPeriod) => {
    if (nextPeriod === "custom") {
      setPeriod("custom");
      // Fetch immediately with current customFrom/customTo
      void fetchReport({
        period: "custom",
        from: customFrom,
        to: customTo,
        page: 1
      });
      return;
    }
    void fetchReport({ period: nextPeriod, page: 1 });
  };

  const handleApplyCustomRange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFrom || !customTo) {
      toast.error("Please select both a start date and an end date.");
      return;
    }
    void fetchReport({
      period: "custom",
      from: customFrom,
      to: customTo,
      page: 1
    });
  };

  const handleResetFilters = () => {
    void fetchReport({
      period: "today",
      type: "all",
      status: "all",
      dateBy: "createdAt",
      page: 1
    });
  };

  const handleExportCsv = () => {
    const sp = buildReportSearchParams({
      period,
      type,
      status,
      dateBy,
      from: customFrom,
      to: customTo,
      page: 1
    });
    sp.set("format", "csv");
    window.location.href = `/api/admin/reports?${sp.toString()}`;
  };

  const { summary, pagination, rows, filters } = report;

  const totalRevCard = formatRevenueCard(
    summary.totalRevenueUsd,
    summary.totalRevenueLkr,
    "Confirmed & completed revenue"
  );
  const ridesRevCard = formatRevenueCard(
    summary.ridesRevenueUsd,
    summary.ridesRevenueLkr,
    "No ride revenue in range"
  );
  const packagesRevCard = formatRevenueCard(
    summary.tourPackagesRevenueUsd,
    summary.tourPackagesRevenueLkr,
    "No package revenue in range"
  );

  const startIndex =
    pagination.totalCount === 0
      ? 0
      : (pagination.page - 1) * pagination.pageSize + 1;
  const endIndex = Math.min(
    pagination.page * pagination.pageSize,
    pagination.totalCount
  );

  const visiblePages = getVisiblePageNumbers(
    pagination.page,
    pagination.totalPages
  );

  const isDefaultFilter =
    period === "today" &&
    type === "all" &&
    status === "all" &&
    dateBy === "createdAt";

  return (
    <div className="space-y-6">
      {/* Filter Controls Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-brand-forest/15 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Date Period Filter Pills */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-dark/55 block">
              Date Range
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "today", label: "Today" },
                { key: "week", label: "This Week" },
                { key: "month", label: "This Month" },
                { key: "custom", label: "Custom Range" }
              ].map((item) => {
                const active = period === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={loading}
                    onClick={() => handlePeriodClick(item.key as ReportPeriod)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      active
                        ? "bg-brand-forest text-white shadow-sm"
                        : "bg-brand-cream text-brand-dark hover:bg-brand-gold/25"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Pills (Rides & Tour Packages) */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-dark/55 block">
              Experience Type
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", icon: Compass },
                { key: "rides", label: "Rides", icon: CarFront },
                { key: "tour_package", label: "Tour Package", icon: Package }
              ].map((item) => {
                const Icon = item.icon;
                const active = type === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      void fetchReport({
                        type: item.key as ReportCategory,
                        page: 1
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      active
                        ? "bg-brand-gold text-brand-deep font-extrabold shadow-sm"
                        : "bg-brand-cream text-brand-dark hover:bg-brand-gold/25"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Custom Date Range Picker Row */}
        {period === "custom" && (
          <form
            onSubmit={handleApplyCustomRange}
            className="flex flex-wrap items-end gap-3 pt-3 border-t border-brand-forest/10"
          >
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-dark/60 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                required
                className="px-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs font-semibold text-brand-dark"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-dark/60 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                required
                className="px-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs font-semibold text-brand-dark"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-brand-forest hover:bg-brand-deep text-white text-xs font-bold transition disabled:opacity-60"
            >
              Apply Range
            </button>
          </form>
        )}

        {/* Secondary Controls & Active Range Meta */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-brand-forest/10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-forest/10 text-brand-forest text-xs font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>{filters.dateRangeLabel}</span>
            </span>

            <select
              value={status}
              disabled={loading}
              onChange={(e) =>
                void fetchReport({
                  status: e.target.value as ReportStatusFilter,
                  page: 1
                })
              }
              aria-label="Filter by booking status"
              className="px-3 py-1.5 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs font-semibold text-brand-dark"
            >
              <option value="all">All Statuses</option>
              <option value="revenue">Revenue Only (Confirmed / Done)</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select
              value={dateBy}
              disabled={loading}
              onChange={(e) =>
                void fetchReport({
                  dateBy: e.target.value as ReportDateBy,
                  page: 1
                })
              }
              aria-label="Date field basis"
              className="px-3 py-1.5 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs font-semibold text-brand-dark"
            >
              <option value="createdAt">By Booked Date</option>
              <option value="bookingDate">By Scheduled Ride Date</option>
            </select>

            {!isDefaultFilter && (
              <button
                type="button"
                disabled={loading}
                onClick={handleResetFilters}
                className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-brand-dark text-xs font-bold flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Today</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || pagination.totalCount === 0}
            className="px-4 py-2 rounded-xl bg-brand-gold hover:bg-[#f3c15a] text-brand-deep font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({pagination.totalCount})</span>
          </button>
        </div>
      </div>

      {/* Revenue & Ride Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-3xl p-5 border border-brand-forest/10 shadow-card flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-dark/55">
              Total Revenue
            </span>
            <p className="font-serif text-2xl sm:text-3xl font-black text-brand-dark mt-1 truncate">
              {totalRevCard.primary}
            </p>
            {totalRevCard.secondary && (
              <p className="text-xs mt-0.5 truncate font-bold text-brand-forest">
                {totalRevCard.secondary}
              </p>
            )}
            <span className="text-[11px] text-brand-dark/60 block mt-0.5">
              {summary.revenueBookingsCount} confirmed/completed • Est.{" "}
              {formatCurrency(summary.combinedUsdEquivalent, "USD")}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 bg-brand-gold text-brand-deep">
            <BadgeDollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-brand-forest/10 shadow-card flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-dark/55">
              Rides Revenue
            </span>
            <p className="font-serif text-2xl sm:text-3xl font-black text-brand-dark mt-1 truncate">
              {ridesRevCard.primary}
            </p>
            {ridesRevCard.secondary && (
              <p className="text-xs mt-0.5 truncate text-brand-dark/65 font-semibold">
                {ridesRevCard.secondary}
              </p>
            )}
            <span className="text-[11px] text-brand-dark/60 block mt-0.5">
              {summary.ridesCount} rides ({summary.ridesRevenueCount} revenue)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 bg-brand-forest text-brand-gold">
            <CarFront className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-brand-forest/10 shadow-card flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-dark/55">
              Tour Package Revenue
            </span>
            <p className="font-serif text-2xl sm:text-3xl font-black text-brand-dark mt-1 truncate">
              {packagesRevCard.primary}
            </p>
            {packagesRevCard.secondary && (
              <p className="text-xs mt-0.5 truncate text-brand-dark/65 font-semibold">
                {packagesRevCard.secondary}
              </p>
            )}
            <span className="text-[11px] text-brand-dark/60 block mt-0.5">
              {summary.tourPackagesCount} packages ({summary.tourPackagesRevenueCount}{" "}
              revenue)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 bg-brand-deep text-brand-gold">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-brand-forest/10 shadow-card flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-dark/55">
              Total Bookings
            </span>
            <p className="font-serif text-2xl sm:text-3xl font-black text-brand-dark mt-1 truncate">
              {summary.totalBookings}
            </p>
            <p className="text-xs mt-0.5 truncate text-brand-forest font-bold">
              {summary.totalPassengers} total guests
            </p>
            <span className="text-[11px] text-brand-dark/60 block mt-0.5">
              {summary.pendingCount} pending •{" "}
              {summary.cancelledOrRejectedCount} cancelled/rejected
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 bg-emerald-600 text-white">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Ride Details & Revenue Table */}
      <div className="bg-white rounded-3xl p-6 border border-brand-forest/15 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-brand-dark">
              Ride Details &amp; Revenue Breakdown
            </h2>
            <p className="text-xs text-brand-dark/65">
              Showing {startIndex}–{endIndex} of {pagination.totalCount} matching
              entries • Page {pagination.page} of {pagination.totalPages} (5 per
              page)
            </p>
          </div>
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-forest bg-brand-forest/10 px-3 py-1.5 rounded-full self-start sm:self-auto">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading page...
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-brand-forest/15 text-[11px] font-bold uppercase tracking-wider text-brand-dark/60">
                <th className="py-3 px-3">Ref &amp; Type</th>
                <th className="py-3 px-3">Ride / Package Details</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Revenue</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-brand-forest/10 transition-opacity ${
                loading ? "opacity-60" : "opacity-100"
              }`}
            >
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 px-4 text-center text-brand-dark/65"
                  >
                    <p className="font-semibold text-sm text-brand-dark">
                      No rides or tour packages found for this filter.
                    </p>
                    <p className="text-xs mt-1">
                      Try switching to This Week, This Month, or a Custom Date
                      Range.
                    </p>
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="hover:bg-brand-cream/40 align-top">
                    <td className="py-3.5 px-3">
                      <Link
                        href={`/admin/bookings/${row.id}`}
                        className="font-mono font-bold text-brand-forest hover:underline block"
                      >
                        {row.bookingReference}
                      </Link>
                      <span
                        className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          row.category === "TOUR_PACKAGE"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-900"
                        }`}
                      >
                        {row.category === "TOUR_PACKAGE" ? (
                          <Package className="w-2.5 h-2.5" />
                        ) : (
                          <CarFront className="w-2.5 h-2.5" />
                        )}
                        {row.category === "TOUR_PACKAGE"
                          ? "Tour Package"
                          : "Ride"}
                      </span>
                      <span className="block text-[10px] text-brand-dark/55 mt-1">
                        Booked {new Date(row.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 min-w-[230px]">
                      <p className="font-bold text-brand-dark">{row.title}</p>
                      <p className="text-[11px] text-brand-dark/65 mt-0.5">
                        {formatBookingTypeShort(row.bookingType)} •{" "}
                        {row.passengers} pax
                      </p>
                      <p className="text-[11px] text-brand-dark/80 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-brand-forest shrink-0" />
                        <span>
                          Ride: {new Date(row.bookingDate).toLocaleDateString()}{" "}
                          at {row.bookingTime}
                        </span>
                      </p>
                      <p className="text-[11px] text-brand-dark/65 mt-0.5 flex items-start gap-1">
                        <MapPin className="w-3 h-3 text-brand-forest shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {row.pickupLocation}
                          {row.dropoffLocation ? ` → ${row.dropoffLocation}` : ""}
                        </span>
                      </p>
                      {(row.driverAssigned || row.vehicleNumber) && (
                        <p className="text-[10px] font-semibold text-brand-forest mt-1">
                          Driver: {row.driverAssigned || "Assigned"}
                          {row.vehicleNumber ? ` (${row.vehicleNumber})` : ""}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <p className="font-bold text-brand-dark">
                        {row.customerName}
                      </p>
                      <p className="text-[11px] text-brand-dark/65">
                        {row.customerPhone}
                      </p>
                      <p className="text-[11px] text-brand-dark/55">
                        {row.customerCountry}
                      </p>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                          row.status === "CONFIRMED"
                            ? "bg-emerald-100 text-emerald-800"
                            : row.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : row.status === "IN_PROGRESS"
                                ? "bg-sky-100 text-sky-800"
                                : row.status === "COMPLETED"
                                  ? "bg-brand-forest text-white"
                                  : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <p className="font-extrabold text-brand-forest">
                        {row.amountFormatted}
                      </p>
                      <p
                        className={`text-[10px] font-semibold mt-0.5 ${
                          row.isRevenueEligible
                            ? "text-emerald-700"
                            : "text-brand-dark/50"
                        }`}
                      >
                        {row.isRevenueEligible
                          ? "Included in revenue"
                          : row.status === "PENDING"
                            ? "Pending confirmation"
                            : "Excluded from revenue"}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <Link
                        href={`/admin/bookings/${row.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-gold text-brand-deep font-bold text-xs transition"
                      >
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Controls (Page Size = 5) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 mt-4 border-t border-brand-forest/10">
          <p className="text-xs text-brand-dark/65 font-medium">
            Page <span className="font-bold text-brand-dark">{pagination.page}</span>{" "}
            of{" "}
            <span className="font-bold text-brand-dark">
              {pagination.totalPages}
            </span>{" "}
            • {pagination.totalCount} total{" "}
            {pagination.totalCount === 1 ? "entry" : "entries"} (5 per page)
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={loading || pagination.page <= 1}
              onClick={() => void fetchReport({ page: pagination.page - 1 })}
              className="px-3 py-1.5 rounded-xl border border-brand-forest/15 bg-brand-cream/60 hover:bg-brand-gold/30 text-xs font-bold text-brand-dark flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            {visiblePages.map((item, idx) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-xs text-brand-dark/50"
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  disabled={loading || item === pagination.page}
                  onClick={() => void fetchReport({ page: item })}
                  className={`min-w-[32px] h-8 px-2.5 rounded-xl text-xs font-bold transition ${
                    item === pagination.page
                      ? "bg-brand-forest text-white shadow-sm"
                      : "bg-brand-cream/60 text-brand-dark hover:bg-brand-gold/30 border border-brand-forest/10"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              disabled={loading || pagination.page >= pagination.totalPages}
              onClick={() => void fetchReport({ page: pagination.page + 1 })}
              className="px-3 py-1.5 rounded-xl border border-brand-forest/15 bg-brand-cream/60 hover:bg-brand-gold/30 text-xs font-bold text-brand-dark flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

