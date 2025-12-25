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

type QAKey = "guests" | "budget" | "tripLength" | "accommodation" | "vibe" | "interest" | "activity" | "city";

type QAOption = {
  label: string;
  value: string;
};

type QAItem = {
  key: QAKey;
  question: string;
  options: QAOption[];
};

function asCityOptions(): QAOption[] {
  const list = Array.isArray(cities) ? cities : [];
  // Thailand-first launch: keep it simple and front-load Chiang Mai.
  const preferred = ["Chiang Mai", "Bangkok"];
  const unique = Array.from(new Set([...preferred, ...list]));
  return unique.map((c) => ({ value: c, label: c }));
}

export function MatchChatFlow() {
  const router = useRouter();
  const [profile, setProfile] = useState<TripProfile>(defaultTripProfile());
  const [step, setStep] = useState(0);

  useEffect(() => {
    setProfile(loadTripProfile());
  }, []);

  const questions: QAItem[] = useMemo(
    () => [
      {
        key: "guests",
        question: "มากับใคร?",
        options: [
          { label: "มาคนเดียว", value: "1" },
          { label: "มากับแฟน/คู่", value: "2" },
          { label: "มากับเพื่อน", value: "3" },
          { label: "มากับครอบครัว", value: "4" },
        ],
      },
      {
        key: "budget",
        question: "งบต่อคืนประมาณเท่าไหร่?",
        options: [
          { label: "ไม่เกิน ฿500", value: "500" },
          { label: "ไม่เกิน ฿1,000", value: "1000" },
          { label: "ไม่เกิน ฿1,500", value: "1500" },
          { label: "ไม่เกิน ฿2,000", value: "2000" },
          { label: "ไม่เกิน ฿3,000", value: "3000" },
          { label: "ไม่เกิน ฿5,000", value: "5000" },
          { label: "ไม่เกิน ฿10,000", value: "10000" },
          { label: "ไม่จำกัดงบ", value: "unlimited" },
        ],
      },
      {
        key: "tripLength",
        question: "พักกี่คืนดี?",
        options: [
          { label: "1 คืน", value: "1" },
          { label: "2–3 คืน", value: "2-3" },
          { label: "4–7 คืน", value: "4-7" },
          { label: "1–2 สัปดาห์", value: "7-14" },
          { label: "2–4 สัปดาห์", value: "14-30" },
          { label: "1 เดือนขึ้นไป", value: "30+" },
        ],
      },
      {
        key: "accommodation",
        question: "ประเภทที่พักที่ชอบ?",
        options: [
          { label: "Hostel", value: "hostel" },
          { label: "Hotel", value: "hotel" },
          { label: "Resort", value: "resort" },
          { label: "Boutique", value: "boutique" },
        ],
      },
      {
        key: "vibe",
        question: "ชอบบรรยากาศแบบไหน?",
        options: [
          { label: "เงียบสงบ", value: "quiet" },
          { label: "คึกคัก", value: "lively" },
          { label: "ทันสมัย", value: "modern" },
          { label: "ย้อนยุค", value: "vintage" },
        ],
      },
      {
        key: "interest",
        question: "สนใจอะไรมากสุด?",
        options: [
          { label: "วัด/วัฒนธรรม", value: "culture" },
          { label: "คาเฟ่/ร้านอาหาร", value: "food" },
          { label: "ธรรมชาติ/ภูเขา", value: "nature" },
          { label: "ช้อปปิ้ง/ตลาด", value: "shopping" },
        ],
      },
      {
        key: "activity",
        question: "กิจกรรมที่อยากทำ?",
        options: [
          { label: "ถ่ายรูป", value: "photo" },
          { label: "ผจญภัย", value: "adventure" },
          { label: "พักผ่อน", value: "relax" },
          { label: "เรียนรู้วัฒนธรรม", value: "learn" },
        ],
      },
      {
        key: "city",
        question: "ไปเมืองไหน?",
        options: asCityOptions(),
      },
    ],
    []
  );

  const current = questions[step] ?? null;

  function setAnswer(key: QAKey, value: string) {
    setProfile((p) => ({ ...p, [key]: value } as TripProfile));
  }

  function startDeck(nextProfile: TripProfile) {
    saveTripProfile({
      city: nextProfile.city,
      guests: nextProfile.guests,
      budget: nextProfile.budget,
      tripLength: nextProfile.tripLength,
    });
    clearMatchChoices();
    router.push("/match/deck");
  }

  return (
    <section className="glass-card p-4">
      <div className="space-y-4">
        {current ? (
          <div className="space-y-3">
            <div className="text-base font-semibold text-ink">{current.question}</div>
            <div className="grid grid-cols-2 gap-2">
              {current.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className="h-11 rounded-lg bg-surface text-sm font-semibold text-ink ring-1 ring-border hover:bg-surface-muted"
                  onClick={() => {
                    const nextProfile = { ...profile, [current.key]: o.value } as TripProfile;
                    setAnswer(current.key, o.value);

                    const nextStep = Math.min(step + 1, questions.length);
                    setStep(nextStep);

                    // If that was the last question, start immediately.
                    if (step >= questions.length - 1) {
                      startDeck(nextProfile);
                    }
                  }}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="h-11 w-full rounded-lg bg-accent-yellow text-sm font-semibold text-ink ring-1 ring-border"
            onClick={() => startDeck(profile)}
          >
            เริ่มจับคู่
          </button>
        )}
      </div>
    </section>
  );
}
