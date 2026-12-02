"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star, CheckCircle2, Send, Calendar } from "lucide-react";
import { submitBookingReviewAction } from "@/app/actions/booking-actions";

function ReviewRow({
  booking,
  title,
  alreadyReviewed
}: {
  booking: any;
  title: string;
  alreadyReviewed: boolean;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(alreadyReviewed);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (done || loading) return;
    setLoading(true);
    try {
      const res = await submitBookingReviewAction({
        bookingId: booking.id,
        rating,
        title: reviewTitle,
        comment
      });
      if (!res.success) {
        toast.error(res.error || "Could not submit review.");
        if (res.error?.includes("already")) setDone(true);
      } else {
        setDone(true);
        toast.success("Thank you! Your review has been submitted for approval.");
        router.refresh();
      }
    } catch {
      toast.error("Unable to submit review right now.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full px-4 py-3 rounded-xl bg-brand-cream/60 border border-brand-forest/20 text-sm text-brand-dark focus:outline-none focus:border-brand-forest disabled:opacity-60 disabled:cursor-not-allowed";

  return (
    <div className="bg-white rounded-3xl p-6 border border-brand-forest/15 shadow-card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-brand-dark">{title}</h3>
          <div className="flex items-center gap-3 text-xs text-brand-dark/70 mt-1">
            <span className="font-mono font-extrabold text-[#164B35]">
              {booking.bookingReference}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-brand-forest" />
              {new Date(booking.bookingDate).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric"
              })}
              {booking.bookingTime ? ` • ${booking.bookingTime}` : ""}
            </span>
          </div>
        </div>
        {done && (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-forest bg-brand-forest/10 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" /> Review submitted
          </span>
        )}
      </div>

      {!done && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
              >
                <Star
                  className={`w-7 h-7 ${
                    n <= rating ? "fill-[#E8B44C] text-[#E8B44C]" : "text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <input
            type="text"
            value={reviewTitle}
            onChange={(e) => setReviewTitle(e.target.value)}
            placeholder="Review title (optional)"
            className={inputCls}
            maxLength={120}
          />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your ride..."
            rows={3}
            required
            minLength={10}
            className={inputCls}
          />
          <button
            type="submit"
            disabled={loading || done}
            className="px-6 py-3 rounded-xl bg-[#164B35] hover:bg-[#0B3024] text-white font-extrabold text-sm shadow-sm transition inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
}

export function DashboardReviewsPanel({
  bookings,
  reviewedReferences,
  getTitle
}: {
  bookings: any[];
  reviewedReferences: string[];
  getTitle: (b: any) => string;
}) {
  const completed = bookings.filter((b) => b.status === "COMPLETED");

  if (completed.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center border border-brand-forest/15 shadow-card max-w-2xl mx-auto">
        <Star className="w-10 h-10 text-[#E8B44C] mx-auto mb-3" />
        <h3 className="font-serif text-2xl font-bold text-brand-dark">
          No Completed Rides Yet
        </h3>
        <p className="text-sm text-brand-dark/70 mt-2">
          Once a ride is marked completed, you can leave a review for it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl">
      {completed.map((b) => (
        <ReviewRow
          key={b.id}
          booking={b}
          title={getTitle(b)}
          alreadyReviewed={reviewedReferences.includes(b.bookingReference)}
        />
      ))}
    </div>
  );
}

