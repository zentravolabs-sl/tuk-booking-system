import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  formatBookingTypeLabel,
  getAdminReportData,
  getAdminReportExportRows
} from "@/lib/reports";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  await requireAdmin();

  const sp = req.nextUrl.searchParams;
  const query = {
    period: sp.get("period"),
    type: sp.get("type"),
    status: sp.get("status"),
    dateBy: sp.get("dateBy"),
    from: sp.get("from"),
    to: sp.get("to"),
    page: sp.get("page")
  };

  if (sp.get("format") === "csv") {
    const { rows, from, to } = await getAdminReportExportRows(query);

    const headers = [
      "Reference",
      "Category",
      "Booking Type",
      "Ride / Package",
      "Status",
      "Revenue Counted",
      "Revenue (USD)",
      "Revenue (LKR)",
      "Display Amount",
      "Customer Name",
      "Customer Phone",
      "Customer Email",
      "Country",
      "Passengers",
      "Ride Date",
      "Pickup Time",
      "Pickup Location",
      "Dropoff Location",
      "Driver Assigned",
      "Vehicle Number",
      "Booked At"
    ];

    const lines = rows.map((row) =>
      [
        row.bookingReference,
        row.category === "TOUR_PACKAGE" ? "Tour Package" : "Ride",
        formatBookingTypeLabel(row.bookingType),
        row.title,
        row.status,
        row.isRevenueEligible ? "Yes" : "No",
        row.isRevenueEligible ? row.revenueUsd.toFixed(2) : "0.00",
        row.isRevenueEligible ? row.revenueLkr.toFixed(0) : "0",
        row.amountFormatted,
        row.customerName,
        row.customerPhone,
        row.customerEmail,
        row.customerCountry,
        row.passengers,
        row.bookingDate.split("T")[0],
        row.bookingTime,
        row.pickupLocation,
        row.dropoffLocation || "",
        row.driverAssigned || "",
        row.vehicleNumber || "",
        row.createdAt
      ]
        .map(csvCell)
        .join(",")
    );

    const csvBody = [headers.map(csvCell).join(","), ...lines].join("\n");
    const filename =
      from === to
        ? `ella-tuktuk-report-${from}.csv`
        : `ella-tuktuk-report-${from}-to-${to}.csv`;

    return new NextResponse(csvBody, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    });
  }

  const data = await getAdminReportData(query);
  return NextResponse.json(data);
}

