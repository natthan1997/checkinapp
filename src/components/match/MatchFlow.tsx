"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/cities";
import { clearMatchChoices } from "@/lib/matchChoices";
import {
  defaultTripProfile,
  loadTripProfile,
  saveTripProfile,
  type TripProfile,
} from "@/lib/tripProfile";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { t, type Locale } from "@/lib/i18n";

export function MatchFlow({ locale }: { locale: Locale }) {
  const router = useRouter();
  const cityOptions = useMemo(() => (Array.isArray(cities) ? cities : []), []);
  const [profile, setProfile] = useState<TripProfile>(defaultTripProfile());

  useEffect(() => {
    setProfile(loadTripProfile());
  }, []);

  return (
    <div className="space-y-4">
      <section className="glass-card p-4">
        <div className="space-y-3">
          <div className="text-sm font-semibold text-ink">ระบบช่วยเลือก</div>

          <DropdownSelect
            label={t(locale, "field.city")}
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

          <div className="grid grid-cols-2 gap-3">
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
          </div>

          <button
            type="button"
            className="h-11 w-full rounded-lg bg-accent-yellow text-sm font-semibold text-ink ring-1 ring-border focus:outline-none focus:ring-2 focus:ring-focus/15"
            onClick={() => {
              saveTripProfile({
                city: profile.city,
                guests: profile.guests,
                budget: profile.budget,
                tripLength: profile.tripLength,
              });
              clearMatchChoices();
              router.push("/match/deck");
            }}
          >
            เริ่มจับคู่
          </button>

          <div className="text-xs text-muted">
            กดเริ่ม แล้วปัดซ้าย/ขวาเพื่อเลือก “ชอบ/ไม่ชอบ”
          </div>
        </div>
      </section>
    </div>
  );
}
