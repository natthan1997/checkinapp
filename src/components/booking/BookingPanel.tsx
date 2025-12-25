"use client";

import { useMemo, useState } from "react";
import { diffNights } from "@/lib/pricing";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { t, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function BookingPanel({
  pricePerNight,
  locale,
}: {
  pricePerNight: number;
  locale: Locale;
}) {
  const [checkIn, setCheckIn] = useState<string>("");
  const [checkOut, setCheckOut] = useState<string>("");
  const [guests, setGuests] = useState<string>("2");

  const nights = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut]);
  const total = useMemo(() => (nights > 0 ? nights * pricePerNight : 0), [nights, pricePerNight]);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-sm font-semibold text-ink">
            ฿{pricePerNight.toLocaleString()} {" "}
            <span className="text-sm font-medium text-muted">
              {t(locale, "booking.perNight")}
            </span>
          </div>
          <div className="mt-1 text-xs text-muted">{t(locale, "booking.includesTaxes")}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted">{t(locale, "booking.total")}</div>
          <div className="text-lg font-semibold text-ink">
            {total > 0 ? `฿${total.toLocaleString()}` : "—"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted">{t(locale, "field.checkIn")}</label>
          <Input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="appearance-none [-webkit-appearance:none]"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted">{t(locale, "field.checkOut")}</label>
          <Input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="appearance-none [-webkit-appearance:none]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <DropdownSelect
          label={t(locale, "field.guests")}
          defaultValue={guests}
          options={[
            { value: "1", label: "1" },
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "4", label: "4" },
          ]}
          onChange={setGuests}
        />
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted">{t(locale, "booking.nights")}</label>
          <div className="flex h-11 items-center rounded-lg bg-surface px-3 text-sm text-ink border border-border/60">
            {nights > 0 ? nights : "—"}
          </div>
        </div>
      </div>

      <Button aria-label={`${t(locale, "booking.bookNow")} • ${guests} ${t(locale, "field.guests")}`}>
        {t(locale, "booking.bookNow")}
      </Button>

      <div className="glass-surface rounded-lg p-3">
        <div className="text-xs font-medium text-ink">{t(locale, "booking.secureTitle")}</div>
        <div className="mt-1 text-xs text-muted">
          {t(locale, "booking.secureHint")}
        </div>
      </div>
    </div>
  );
}
