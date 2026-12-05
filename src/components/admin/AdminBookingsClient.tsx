"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateBookingStatusAction } from "@/app/actions/admin-actions";
import { formatBookingAmount } from "@/lib/booking-revenue";
import { AdminPagination } from "@/components/admin/AdminPagination";
import type { PaginationMeta } from "@/lib/pagination";
import { BookingStatus } from "@prisma/client";
import {
  Search,
  Download,
  CheckCircle2,
  XCircle,
  Eye
} from "lucide-react";

interface BookingFiltersState {
  status: string;
  q: string;
  dest: string;
  pkg: string;
  date: string;
}

export function AdminBookingsClient({
  bookings,
  destinations,
  packages,
  pagination,
  initialFilters
}: {
  bookings: Array<any>;
  destinations: Array<{ id: string; name: string }>;
  packages: Array<{ id: string; name: string }>;
  pagination: PaginationMeta;
  initialFilters: BookingFiltersState;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState(initialFilters.q);
  const [statusFilter, setStatusFilter] = useState(initialFilters.status);
  const [destFilter, setDestFilter] = useState(initialFilters.dest);
  const [pkgFilter, setPkgFilter] = useState(initialFilters.pkg);
  const [dateFilter, setDateFilter] = useState(initialFilters.date);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchQuery(initialFilters.q);
    setStatusFilter(initialFilters.status);
    setDestFilter(initialFilters.dest);
    setPkgFilter(initialFilters.pkg);
    setDateFilter(initialFilters.date);
  }, [
    initialFilters.q,
    initialFilters.status,
    initialFilters.dest,
    initialFilters.pkg,
    initialFilters.date
  ]);

  const buildFilterParams = (next: BookingFiltersState, page?: number) => {
    const sp = new URLSearchParams();
    if (next.status && next.status !== "ALL") sp.set("status", next.status);
    if (next.q.trim()) sp.set("q", next.q.trim());
    if (next.dest) sp.set("dest", next.dest);
    if (next.pkg) sp.set("pkg", next.pkg);
    if (next.date) sp.set("date", next.date);
    if (page && page > 1) sp.set("page", String(page));
    return sp;
  };

  const navigateWithFilters = (next: BookingFiltersState) => {
    const sp = buildFilterParams(next, 1);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      navigateWithFilters({
        status: statusFilter,
        q: value,
        dest: destFilter,
        pkg: pkgFilter,
        date: dateFilter
      });
    }, 300);
  };

  const handleQuickStatus = async (id: string, status: BookingStatus) => {
    setUpdatingId(id);
    try {
      const res = await updateBookingStatusAction(id, status);
      if (res.success) {
        toast.success(`Booking status updated to ${status}`);
        router.refresh();
      } else {
        toast.error(res.error || "Update failed");
      }
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = () => {
    const sp = buildFilterParams({
      status: statusFilter,
      q: searchQuery,
      dest: destFilter,
      pkg: pkgFilter,
      date: dateFilter
    });
    const qs = sp.toString();
    const url = qs
      ? `/api/admin/bookings/export?${qs}`
      : "/api/admin/bookings/export";
    window.location.href = url;
    toast.success(`Exporting ${pagination.totalCount} bookings to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-brand-forest/15 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    navigateWithFilters({
                      status: st,
                      q: searchQuery,
                      dest: destFilter,
                      pkg: pkgFilter,
                      date: dateFilter
                    });
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    statusFilter === st
                      ? "bg-brand-forest text-white"
                      : "bg-brand-cream text-brand-dark hover:bg-brand-gold/25"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={pagination.totalCount === 0}
            className="px-4 py-2 rounded-xl bg-brand-gold hover:bg-[#f3c15a] text-brand-deep font-extrabold text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export Bookings to CSV ({pagination.totalCount})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-brand-forest/10">
          <div className="relative">
            <Search className="w-4 h-4 text-brand-forest/60 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search reference, customer, email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs"
            />
          </div>

          <select
            value={destFilter}
            onChange={(e) => {
              const val = e.target.value;
              setDestFilter(val);
              navigateWithFilters({
                status: statusFilter,
                q: searchQuery,
                dest: val,
                pkg: pkgFilter,
                date: dateFilter
              });
            }}
            className="px-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs"
          >
            <option value="">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={pkgFilter}
            onChange={(e) => {
              const val = e.target.value;
              setPkgFilter(val);
              navigateWithFilters({
                status: statusFilter,
                q: searchQuery,
                dest: destFilter,
                pkg: val,
                date: dateFilter
              });
            }}
            className="px-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs"
          >
            <option value="">All Tour Packages</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              const val = e.target.value;
              setDateFilter(val);
              navigateWithFilters({
                status: statusFilter,
                q: searchQuery,
                dest: destFilter,
                pkg: pkgFilter,
                date: val
              });
            }}
            className="px-3 py-2 rounded-xl bg-brand-cream/60 border border-brand-forest/15 text-xs"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl p-6 border border-brand-forest/15 shadow-card overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-brand-forest/15 text-[11px] font-bold uppercase tracking-wider text-brand-dark/60">
              <th className="py-3 px-3">Ref #</th>
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Experience</th>
              <th className="py-3 px-3">Date &amp; Pickup</th>
              <th className="py-3 px-3">Guests</th>
              <th className="py-3 px-3">Total</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Quick Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-forest/10">
            {bookings.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-xs sm:text-sm text-brand-dark/60"
                >
                  No bookings match the selected filters.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-brand-cream/40">
                  <td className="py-3.5 px-3 font-mono font-bold text-brand-forest">
                    <Link href={`/admin/bookings/${b.id}`} className="hover:underline">
                      {b.bookingReference}
                    </Link>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold text-brand-dark">{b.customerName}</p>
                    <p className="text-[11px] text-brand-dark/60">
                      {b.customerEmail} • {b.customerCountry}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-brand-dark">
                    {b.destination?.name ||
                      b.tourPackage?.name ||
                      b.customTitle ||
                      b.bookingType}
                  </td>
                  <td className="py-3.5 px-3 text-xs">
                    <p className="font-bold text-brand-dark">
                      {new Date(b.bookingDate).toLocaleDateString()} • {b.bookingTime}
                    </p>
                    <p className="text-[11px] text-brand-dark/60 truncate max-w-[180px]">
                      {b.pickupLocation}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 font-semibold">{b.passengers}</td>
                  <td className="py-3.5 px-3 font-extrabold text-brand-forest">
                    {formatBookingAmount(b)}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        b.status === "CONFIRMED"
                          ? "bg-emerald-100 text-emerald-800"
                          : b.status === "PENDING"
                          ? "bg-amber-100 text-amber-800"
                          : b.status === "IN_PROGRESS"
                          ? "bg-blue-100 text-blue-800"
                          : b.status === "COMPLETED"
                          ? "bg-brand-forest text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            disabled={updatingId === b.id}
                            onClick={() => handleQuickStatus(b.id, "CONFIRMED")}
                            title="Confirm Booking"
                            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === b.id}
                            onClick={() => handleQuickStatus(b.id, "REJECTED")}
                            title="Reject Booking"
                            className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {b.status === "CONFIRMED" && (
                        <button
                          type="button"
                          disabled={updatingId === b.id}
                          onClick={() => handleQuickStatus(b.id, "COMPLETED")}
                          title="Mark Completed"
                          className="px-2 py-1 rounded-lg bg-brand-forest text-white text-[11px] font-bold"
                        >
                          Complete
                        </button>
                      )}
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="px-2.5 py-1.5 rounded-lg bg-brand-cream hover:bg-brand-gold text-brand-deep font-bold text-xs flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <AdminPagination
          pagination={pagination}
          singularLabel="booking"
          pluralLabel="bookings"
        />
      </div>
    </div>
  );
}
