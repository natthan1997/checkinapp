"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/cities";
import {
  clearTripProfile,
  defaultTripProfile,
  loadTripProfile,
  saveTripProfile,
  type TripProfile,
} from "@/lib/tripProfile";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { t, type Locale } from "@/lib/i18n";

export function TripProfileForm({ locale }: { locale: Locale }) {
  const router = useRouter();
  const cityOptions = useMemo(() => (Array.isArray(cities) ? cities : []), []);

  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<TripProfile>(defaultTripProfile());

  useEffect(() => {
    setProfile(loadTripProfile());
    setLoaded(true);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-ink">{t(locale, "trip.title")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t(locale, "trip.subtitle")}
        </p>
      </div>

      <div className="glass-card p-4">
        <div className="space-y-3">
          <DropdownSelect
            label={t(locale, "trip.defaultCity")}
            value={profile.city}
            defaultValue={profile.city}
            options={cityOptions.map((c) => ({ value: c, label: c }))}
            onChange={(v) => setProfile((p) => ({ ...p, city: v }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <DropdownSelect
              label={t(locale, "field.guests")}
              value={profile.guests}
              defaultValue={profile.guests}
              options={[
                { value: "1", label: "1" },
                { value: "2", label: "2" },
                { value: "3", label: "3" },
                { value: "4", label: "4" },
              ]}
              onChange={(v) => setProfile((p) => ({ ...p, guests: v }))}
            />

            <DropdownSelect
              label={t(locale, "field.budgetNight")}
              value={profile.budget}
              defaultValue={profile.budget}
              options={[
                { value: "1500", label: "≤ ฿1,500" },
                { value: "2000", label: "≤ ฿2,000" },
                { value: "3000", label: "≤ ฿3,000" },
                { value: "5000", label: "≤ ฿5,000" },
              ]}
              onChange={(v) => setProfile((p) => ({ ...p, budget: v }))}
            />
          </div>

          <DropdownSelect
            label={t(locale, "trip.tripLength")}
            value={profile.tripLength}
            defaultValue={profile.tripLength}
            options={[
              { value: "1-2", label: t(locale, "trip.tripLength.1_2") },
              { value: "3-4", label: t(locale, "trip.tripLength.3_4") },
              { value: "5-7", label: t(locale, "trip.tripLength.5_7") },
            ]}
            onChange={(v) => setProfile((p) => ({ ...p, tripLength: v as TripProfile["tripLength"] }))}
          />

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                saveTripProfile({
                  city: profile.city,
                  guests: profile.guests,
                  budget: profile.budget,
                  tripLength: profile.tripLength,
                });
                router.push("/");
                router.refresh();
              }}
              className="h-11 flex-1 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus/15"
              disabled={!loaded}
            >
              {t(locale, "trip.save")}
            </button>

            <button
              type="button"
              onClick={() => {
                clearTripProfile();
                setProfile(defaultTripProfile());
              }}
              className="glass-surface h-11 flex-1 rounded-xl text-sm font-semibold text-ink"
              disabled={!loaded}
            >
              {t(locale, "trip.reset")}
            </button>
          </div>

          <div className="text-xs text-muted">
            {t(locale, "trip.savedDevice")}
            {profile.updatedAt
              ? ` • ${t(locale, "trip.updated")} ${new Date(profile.updatedAt).toLocaleString()}`
              : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
