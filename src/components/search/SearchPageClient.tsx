"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { hotels } from "@/lib/hotels";
import { DropdownItem, DropdownMenu } from "@/components/ui/DropdownMenu";
import { cities } from "@/lib/cities";
import { t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale.client";
import { Button } from "@/components/ui/Button";

export function SearchPageClient() {
  const locale = useLocale();
  const router = useRouter();
  const sp = useSearchParams();
  const cityFromUrl = sp.get("city") ?? "Bangkok";
  const [city, setCity] = useState(cityFromUrl);
  const cityOptions = useMemo(() => (Array.isArray(cities) ? cities : []), []);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-ink">{city}</h1>
        <p className="text-sm text-muted">{t(locale, "search.subtitle")}</p>
      </div>

      <form
        action="/search"
        method="GET"
        className="glass-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const next = new URLSearchParams(sp.toString());
          next.set("city", city);
          router.push(`/search?${next.toString()}`);
        }}
      >
        <label className="text-xs font-medium text-muted">{t(locale, "field.city")}</label>
        <div className="mt-2 flex gap-2">
          <select
            name="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="glass-input h-10 flex-1 rounded-lg px-3 text-sm text-ink"
          >
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm" className="h-10">
            {t(locale, "cta.update")}
          </Button>
        </div>
      </form>

      <div className="flex gap-2">
        <DropdownMenu label={t(locale, "search.sort")}>
          <DropdownItem>{t(locale, "search.sort.recommended")}</DropdownItem>
          <DropdownItem>{t(locale, "search.sort.priceLow")}</DropdownItem>
          <DropdownItem>{t(locale, "search.sort.rating")}</DropdownItem>
        </DropdownMenu>

        <DropdownMenu label={t(locale, "search.filter")}>
          <div className="px-3 py-2 text-xs font-medium text-muted">
            {t(locale, "search.filter.budget")}
          </div>
          <DropdownItem>≤ ฿1,500</DropdownItem>
          <DropdownItem>≤ ฿2,000</DropdownItem>
          <DropdownItem>≤ ฿3,000</DropdownItem>
          <div className="my-1 border-t border-border" />
          <div className="px-3 py-2 text-xs font-medium text-muted">
            {t(locale, "search.filter.guests")}
          </div>
          <DropdownItem>1</DropdownItem>
          <DropdownItem>2</DropdownItem>
          <DropdownItem>3+</DropdownItem>
        </DropdownMenu>

        <button
          type="button"
          className="glass-surface h-10 flex-1 rounded-full text-sm font-medium text-ink"
        >
          {t(locale, "search.map")}
        </button>
      </div>

      <div className="space-y-3">
        {hotels.map((h) => (
          <Link key={h.id} href={`/hotel/${h.id}`} className="glass-card block overflow-hidden">
            <div className="flex">
              <div className="relative h-28 w-28 shrink-0 bg-surface-muted">
                <Image alt={`${h.name} photo`} src={h.images[0]} fill sizes="112px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink">{h.name}</div>
                    <div className="mt-0.5 truncate text-xs text-muted">{h.location}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xs text-muted">
                      <span className="font-semibold text-ink">{h.rating}</span>
                      <span className="text-primary"> / 5</span>
                    </div>
                  </div>
                </div>

                {h.matchReason?.length ? (
                  <div className="mt-2 text-xs text-muted">✓ {h.matchReason[0]}</div>
                ) : null}

                <div className="mt-auto flex items-end justify-between">
                  <div className="text-xs text-muted">{t(locale, "search.pricePerNight")}</div>
                  <div className="text-right">
                    <div className="text-base font-semibold text-ink">฿{h.pricePerNight.toLocaleString()}</div>
                    <div className="text-xs text-muted">{t(locale, "booking.includesTaxes")}</div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
