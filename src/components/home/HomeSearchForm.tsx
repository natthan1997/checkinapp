"use client";

import { useEffect, useMemo, useState } from "react";
import { cities } from "@/lib/cities";
import { loadTripProfile } from "@/lib/tripProfile";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { t, type Locale } from "@/lib/i18n";

export function HomeSearchForm({ locale }: { locale: Locale }) {
  const cityOptions = useMemo(() => (Array.isArray(cities) ? cities : []), []);

  const [city, setCity] = useState("Chiang Mai");
  const [guests, setGuests] = useState("2");
  const [budget, setBudget] = useState("2000");

  useEffect(() => {
    const profile = loadTripProfile();
    setCity(profile.city);
    setGuests(profile.guests);
    setBudget(profile.budget);
  }, []);

  return (
    <form
      action="/search"
      method="GET"
      className="glass-card space-y-3 p-4"
    >
      <DropdownSelect
        label={t(locale, "field.city")}
        name="city"
        value={city}
        defaultValue={city}
        options={cityOptions.map((c) => ({ value: c, label: c }))}
        onChange={setCity}
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0 space-y-2">
          <label className="text-xs font-medium text-muted">{t(locale, "field.checkIn")}</label>
          <Input type="date" name="checkIn" className="appearance-none [-webkit-appearance:none]" />
        </div>
        <div className="min-w-0 space-y-2">
          <label className="text-xs font-medium text-muted">{t(locale, "field.checkOut")}</label>
          <Input type="date" name="checkOut" className="appearance-none [-webkit-appearance:none]" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <DropdownSelect
          label={t(locale, "field.guests")}
          name="guests"
          value={guests}
          defaultValue={guests}
          options={[
            { value: "1", label: "1" },
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "4", label: "4" },
          ]}
          onChange={setGuests}
        />

        <DropdownSelect
          label={t(locale, "field.budgetNight")}
          name="budget"
          value={budget}
          defaultValue={budget}
          options={[
            { value: "1500", label: "≤ ฿1,500" },
            { value: "2000", label: "≤ ฿2,000" },
            { value: "3000", label: "≤ ฿3,000" },
            { value: "5000", label: "≤ ฿5,000" },
          ]}
          onChange={setBudget}
        />
      </div>

      <Button type="submit">{t(locale, "cta.search")}</Button>
    </form>
  );
}
