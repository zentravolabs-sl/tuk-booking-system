import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildAdminBookingsWhere } from "@/lib/admin-bookings";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  await requireAdmin();

  const sp = req.nextUrl.searchParams;
  const where = buildAdminBookingsWhere({
    status: sp.get("status") ?? undefined,
    q: sp.get("q") ?? undefined,
    dest: sp.get("dest") ?? undefined,
    pkg: sp.get("pkg") ?? undefined,
    date: sp.get("date") ?? undefined
  });

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      destination: { select: { name: true } },
      tourPackage: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const headers = [
    "Booking Reference",
    "Status",
    "Booking Type",
    "Experience",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Country",
    "Passengers",
    "Date",
    "Pickup Time",
    "Pickup Location",
    "Total Price (USD)"
  ];

  const rows = bookings.map((b) =>
    [
      csvCell(b.bookingReference),
      csvCell(b.status),
      csvCell(b.bookingType),
      csvCell(b.destination?.name || b.tourPackage?.name || b.customTitle || ""),
      csvCell(b.customerName),
      csvCell(b.customerEmail),
      csvCell(b.customerPhone),
      csvCell(b.customerCountry),
      csvCell(b.passengers),
      csvCell(new Date(b.bookingDate).toISOString().split("T")[0]),
      csvCell(b.bookingTime),
      csvCell(b.pickupLocation),
      csvCell(b.totalPrice)
    ].join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const fileDate = new Date().toISOString().split("T")[0];

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ella-tuktuk-bookings-${fileDate}.csv"`
    }
  });
}

