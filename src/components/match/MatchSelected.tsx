"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { hotels } from "@/lib/hotels";
import { loadTripProfile } from "@/lib/tripProfile";
import { buildMatches } from "@/lib/matchEngine";
import { clearMatchChoices, loadMatchChoices } from "@/lib/matchChoices";
import { Button } from "@/components/ui/Button";

export function MatchSelected() {
  const [loaded, setLoaded] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  useEffect(() => {
    const choices = loadMatchChoices();
    setLikedIds(choices.likedHotelIds);
    setLoaded(true);
  }, []);

  const likedHotels = useMemo(() => {
    const byId = new Map(hotels.map((h) => [h.id, h] as const));
    return likedIds
      .map((id) => byId.get(id))
      .filter((h): h is (typeof hotels)[number] => Boolean(h));
  }, [likedIds]);

  const reasonsById = useMemo(() => {
    const profile = loadTripProfile();
    const matches = buildMatches(profile);
    return new Map(matches.map((m) => [m.hotel.id, m.reasons] as const));
  }, []);

  if (!loaded) {
    return (
      <section className="glass-card p-4">
        <div className="text-sm font-semibold text-ink">กำลังโหลด…</div>
        <div className="mt-1 text-sm text-muted">กำลังดึงรายการที่คุณเลือก</div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-ink">3 ตัวเลือกสุดท้าย</h1>
        <p className="text-sm text-muted">สรุปโรงแรมที่คุณเลือก (ชอบ) สำหรับทริปนี้</p>
      </div>

      {likedHotels.length ? (
        <div className="space-y-3">
          {likedHotels.map((h) => (
            <Link key={h.id} href={`/hotel/${h.id}`} className="glass-card block overflow-hidden">
              <div className="flex">
                <div className="relative h-24 w-24 shrink-0 bg-surface-muted">
                  <Image alt={`${h.name} photo`} src={h.images[0]} fill sizes="96px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col p-3">
                  <div className="truncate text-sm font-semibold text-ink">{h.name}</div>
                  <div className="mt-0.5 truncate text-xs text-muted">{h.location}</div>

                  <div className="mt-2 text-xs text-muted">
                    <span className="font-semibold text-ink">฿{h.pricePerNight.toLocaleString()}</span> / คืน •{" "}
                    <span className="font-semibold text-ink">{h.rating}</span>
                    <span className="text-primary"> / 5</span>
                  </div>

                  {reasonsById.get(h.id)?.length ? (
                    <div className="mt-2 truncate text-xs text-muted">✓ {reasonsById.get(h.id)![0]}</div>
                  ) : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <section className="glass-card p-4">
          <div className="text-sm font-semibold text-ink">ยังไม่มีรายการที่เลือก</div>
          <div className="mt-1 text-sm text-muted">กลับไปที่เด็คแล้วปัดขวาเพื่อเลือก</div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link href="/match">
          <Button variant="secondary" className="w-full">
            ปรับความต้องการ
          </Button>
        </Link>
        <Button
          variant="accent"
          onClick={() => {
            clearMatchChoices();
            setLikedIds([]);
          }}
        >
          ล้างรายการ
        </Button>
      </div>
    </div>
  );
}
