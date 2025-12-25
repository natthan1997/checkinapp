"use client";

import Image from "next/image";
import { BookingPanel } from "@/components/booking/BookingPanel";
import { t, type Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/locale.client";
import { Card, CardSection } from "@/components/ui/Card";

type Hotel = {
  id: string;
  name: string;
  rating: number;
  location: string;
  pricePerNight: number;
  images: string[];
  recommendations: string[];
};

export function HotelDetailClient({ hotel }: { hotel: Hotel }) {
  const locale: Locale = useLocale();

  return (
    <div className="space-y-4">
      <section className="space-y-2">
        <Card className="overflow-hidden">
          <div className="flex gap-2 overflow-x-auto overscroll-x-contain p-3">
            {hotel.images.map((img, idx) => (
              <div
                key={img}
                className="relative h-32 w-52 shrink-0 overflow-hidden rounded-lg bg-surface-muted border border-border/60"
              >
                <Image
                  alt={`${hotel.name} photo ${idx + 1}`}
                  src={img}
                  fill
                  sizes="208px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </Card>

        <div>
          <h1 className="text-lg font-semibold text-ink">{hotel.name}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-muted">
            <span className="font-semibold text-ink">{hotel.rating}</span>
            <span className="text-primary">/ 5</span>
            <span className="text-muted-2">•</span>
            <span className="truncate text-muted">{hotel.location}</span>
          </div>
        </div>
      </section>

      <Card>
        <CardSection>
        <h2 className="text-sm font-semibold text-ink">{t(locale, "property.why")}</h2>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          {hotel.recommendations.map((r) => (
            <li key={r} className="flex gap-2">
              <span className="text-muted">✓</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
        </CardSection>
      </Card>

      <Card>
        <CardSection>
          <BookingPanel pricePerNight={hotel.pricePerNight} locale={locale} />
        </CardSection>
      </Card>
    </div>
  );
}
