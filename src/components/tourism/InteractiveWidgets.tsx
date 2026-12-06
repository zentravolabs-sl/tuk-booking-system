import React from "react";
import { cleanCountry } from "@/lib/review-country";
import { Star, Quote } from "lucide-react";

export function ReviewCard({
  review
}: {
  review: {
    id: string;
    customerName: string;
    country: string;
    rating: number;
    title?: string | null;
    comment: string;
    tourTitle?: string | null;
    travelDate?: string | null;
  };
}) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-brand-forest/10 shadow-card flex flex-col justify-between h-full relative">
      <Quote className="w-10 h-10 text-brand-gold/20 absolute top-6 right-6" />
      <div>
        <div className="flex items-center gap-1 text-brand-gold mb-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < review.rating ? "fill-brand-gold text-brand-gold" : "text-gray-300"
              }`}
            />
          ))}
        </div>
        {review.title && (
          <h4 className="font-serif font-bold text-lg text-brand-dark mb-2">
            &ldquo;{review.title}&rdquo;
          </h4>
        )}
        <p className="text-sm text-brand-dark/80 leading-relaxed">
          {review.comment}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-brand-forest/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-forest text-brand-gold font-bold flex items-center justify-center text-sm">
            {review.customerName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-bold text-brand-dark">{review.customerName}</p>
            <p className="text-xs text-brand-dark/60">
              {[cleanCountry(review.country), review.travelDate].filter(Boolean).join(" • ")}
            </p>
          </div>
        </div>
        {review.tourTitle && (
          <span className="text-[11px] font-semibold bg-brand-cream text-brand-forest px-2.5 py-1 rounded-full border border-brand-forest/15 max-w-[140px] truncate">
            {review.tourTitle.replace(/\s*\(Our Rides\)\s*$/i, "").trim()}
          </span>
        )}
      </div>
    </div>
  );
}

