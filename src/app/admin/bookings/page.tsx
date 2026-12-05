import React from "react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminBookingsClient } from "@/components/admin/AdminBookingsClient";
import {
  buildAdminBookingsWhere,
  normalizeBookingStatusFilter
} from "@/lib/admin-bookings";
import { buildPaginationMeta, parsePageParam } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage({
  searchParams
}: {
  searchParams?: {
    page?: string;
    status?: string;
    q?: string;
    dest?: string;
    pkg?: string;
    date?: string;
  };
}) {
  const admin = await requireAdmin();

  const initialFilters = {
    status: normalizeBookingStatusFilter(searchParams?.status),
    q: searchParams?.q?.trim() || "",
    dest: searchParams?.dest || "",
    pkg: searchParams?.pkg || "",
    date: searchParams?.date || ""
  };

  const where = buildAdminBookingsWhere(initialFilters);
  const requestedPage = parsePageParam(searchParams?.page);

  const [totalCount, destinations, packages] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.destination.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" }
    }),
    prisma.tourPackage.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" }
    })
  ]);

  const { page, pageSize, totalPages, skip } = buildPaginationMeta(
    totalCount,
    requestedPage
  );

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      destination: { select: { name: true } },
      tourPackage: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: pageSize
  });

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-forest">
            Reservations &amp; Dispatch Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-dark mt-1">
            All Customer Bookings ({totalCount})
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/70">
            Search, filter, confirm, reject, complete, or export bookings to CSV.
          </p>
        </div>

        <AdminBookingsClient
          bookings={bookings}
          destinations={destinations}
          packages={packages}
          pagination={{ page, pageSize, totalCount, totalPages }}
          initialFilters={initialFilters}
        />
      </div>
    </AdminShell>
  );
}
