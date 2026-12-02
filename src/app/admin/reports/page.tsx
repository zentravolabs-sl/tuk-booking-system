import React from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";
import { getAdminReportData } from "@/lib/reports";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams
}: {
  searchParams?: {
    period?: string;
    type?: string;
    status?: string;
    dateBy?: string;
    from?: string;
    to?: string;
    page?: string;
  };
}) {
  const admin = await requireAdmin();

  const initialData = await getAdminReportData({
    period: searchParams?.period,
    type: searchParams?.type,
    status: searchParams?.status,
    dateBy: searchParams?.dateBy,
    from: searchParams?.from,
    to: searchParams?.to,
    page: searchParams?.page
  });

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-forest">
            Revenue &amp; Operations Analytics
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-dark mt-1">
            Ride &amp; Revenue Reports
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/70">
            Analyze ride details, tour package bookings, and revenue across today,
            this week, this month, or a custom date range.
          </p>
        </div>

        <AdminReportsClient initialData={initialData} />
      </div>
    </AdminShell>
  );
}

