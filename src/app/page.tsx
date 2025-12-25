"use client";

import Link from "next/link";
import Image from "next/image";
import { Building2, Car, Package } from "lucide-react";
import { hotels } from "@/lib/hotels";
import { HomeSearchForm } from "@/components/home/HomeSearchForm";
import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale.client";
import { Card, CardSection } from "@/components/ui/Card";

export default function HomePage() {
  const locale = useLocale();
  const recommended = hotels.slice(0, 3);

  return (
    <div className="space-y-4">
      <Card>
        <CardSection>
        <div className="grid grid-cols-3 gap-2">
          <Link href="/search" className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-3 border border-border/60">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary border border-primary-soft-border/70">
              <Building2 className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-center text-xs font-medium text-ink">โรงแรม</div>
          </Link>
          <Link href="/search" className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-3 border border-border/60">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary border border-primary-soft-border/70">
              <Car className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-center text-xs font-medium text-ink">รถเช่า</div>
          </Link>
          <Link href="/search" className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-3 border border-border/60">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary border border-primary-soft-border/70">
              <Package className="h-6 w-6" aria-hidden />
            </div>
            <div className="text-center text-xs font-medium text-ink">แพ็กเกจ</div>
          </Link>
        </div>
        </CardSection>
      </Card>

      <Link
        href="/search"
        className="glass-surface flex items-center justify-between gap-3 rounded-full px-4 py-3"
      >
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink">
            {t(locale, "home.title")}
          </div>
          <div className="truncate text-xs text-muted">{t(locale, "home.subtitle")}</div>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-full bg-primary text-xs font-semibold text-white">
          Go
        </div>
      </Link>

      <section className="space-y-3">
        <HomeSearchForm locale={locale} />
      </section>

      <Card>
        <CardSection>
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-ink">{t(locale, "home.recommended")}</div>
          <Link href="/search" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            {t(locale, "home.viewAll")}
          </Link>
        </div>

        <div className="mt-3 space-y-3">
          {recommended.map((h) => (
            <Link key={h.id} href={`/hotel/${h.id}`} className="block rounded-2xl bg-surface p-3 border border-border/60">
              <div className="flex items-start gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface border border-border/60">
                  <Image alt={`${h.name} photo`} src={h.images[0]} fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ink">{h.name}</div>
                  <div className="mt-0.5 truncate text-xs text-muted">{h.location}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="text-xs text-muted">
                      <span className="font-semibold text-ink">{h.rating}</span>
                      <span className="text-primary"> / 5</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-ink">฿{h.pricePerNight.toLocaleString()}</div>
                      <div className="text-xs text-muted">{t(locale, "booking.perNight")}</div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        </CardSection>
      </Card>
    </div>
  );
}
