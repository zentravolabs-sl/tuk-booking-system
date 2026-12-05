import React from "react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminRidesClient } from "@/components/admin/AdminRidesClient";
import { buildPaginationMeta, parsePageParam } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export default async function AdminRidesPage({
  searchParams
}: {
  searchParams?: { page?: string };
}) {
  const admin = await requireAdmin();

  const requestedPage = parsePageParam(searchParams?.page);
  const [totalCount, settings] = await Promise.all([
    prisma.ride.count(),
    prisma.siteSettings.findUnique({ where: { id: "default" } })
  ]);

  const { page, pageSize, totalPages, skip } = buildPaginationMeta(
    totalCount,
    requestedPage
  );

  const rides = await prisma.ride.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    skip,
    take: pageSize
  });

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-forest">
            Home Page • Our Rides Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-dark mt-1">
            Our Rides ({totalCount})
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/70">
            Add and manage Tuk Tuk rides displayed in the &ldquo;Our Rides&rdquo; section on
            the home page with dual pricing (USD &amp; Rs), custom tags (e.g., Most Popular,
            Best Value, Nature &amp; Waterfall), and instant email booking.
          </p>
        </div>

        <AdminRidesClient
          rides={rides}
          pagination={{ page, pageSize, totalCount, totalPages }}
          exchangeRateLkr={settings?.exchangeRateLkr || 305}
        />
      </div>
    </AdminShell>
  );
}
