"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { clearMatchChoices, likeHotel } from "@/lib/matchChoices";
import { loadTripProfile, type TripProfile } from "@/lib/tripProfile";
import { buildMatches } from "@/lib/matchEngine";
import { Button } from "@/components/ui/Button";

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

export function MatchDeck() {
  const router = useRouter();
  const [profile, setProfile] = useState<TripProfile | null>(null);
  const matches = useMemo(() => {
    if (!profile) return [];
    // Keep the deck short: this product ends with “Final 3”.
    return buildMatches(profile).slice(0, 10);
  }, [profile]);

  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [lastChoice, setLastChoice] = useState<null | "like" | "pass">(null);
  const [likedCount, setLikedCount] = useState(0);

  const startRef = useRef<{ x: number; y: number; pointerId: number | null }>({
    x: 0,
    y: 0,
    pointerId: null,
  });

  const active = matches[index] ?? null;
  const next = matches[index + 1] ?? null;

  useEffect(() => {
    setProfile(loadTripProfile());
    // New session: clear previous likes.
    clearMatchChoices();
    setLikedCount(0);
  }, []);

  useEffect(() => {
    setIndex(0);
    setDragX(0);
    setDragY(0);
    setDragging(false);
    setAnimating(false);
  }, [profile?.city, profile?.budget, profile?.guests, profile?.tripLength]);

  useEffect(() => {
    if (!lastChoice) return;
    const t = window.setTimeout(() => setLastChoice(null), 900);
    return () => window.clearTimeout(t);
  }, [lastChoice]);

  // Avoid calling router/setState during render; redirect when the deck is exhausted.
  useEffect(() => {
    if (!profile) return;
    if (!matches.length) return;
    if (index < matches.length) return;
    router.replace("/match/selected");
  }, [index, matches.length, profile, router]);

  const threshold = 120;
  const progress = clamp01(Math.abs(dragX) / threshold);
  const isLike = dragX > 0;
  const stampOpacity = progress;

  function snapBack() {
    setAnimating(true);
    setDragX(0);
    setDragY(0);
    window.setTimeout(() => setAnimating(false), 180);
  }

  function dismiss(direction: "left" | "right") {
    setAnimating(true);
    const offscreen = Math.max(520, window.innerWidth);
    setDragX(direction === "left" ? -offscreen : offscreen);
    setLastChoice(direction === "right" ? "like" : "pass");

    const willLike = direction === "right" && Boolean(active);

    const nextLikedCount = willLike ? Math.min(3, likedCount + 1) : likedCount;

    if (willLike && active) {
      likeHotel(active.hotel.id);
      setLikedCount(nextLikedCount);
    }

    window.setTimeout(() => {
      // Finish the product fast: when user likes 3, jump to Final 3.
      if (willLike) {
        if (nextLikedCount >= 3) {
          router.replace("/match/selected");
          return;
        }
      }

      setIndex((i) => Math.min(i + 1, matches.length));
      setDragX(0);
      setDragY(0);
      setAnimating(false);
    }, 200);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (!active) return;
    if (animating) return;
    setDragging(true);
    startRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    setDragX(dx);
    setDragY(dy * 0.35);
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!dragging) return;
    setDragging(false);
    try {
      if (startRef.current.pointerId != null) {
        (e.currentTarget as HTMLElement).releasePointerCapture(startRef.current.pointerId);
      }
    } catch {
      // ignore
    }

    const dx = dragX;
    if (Math.abs(dx) >= threshold) {
      dismiss(dx < 0 ? "left" : "right");
    } else {
      snapBack();
    }
  }

  if (!profile) {
    return (
      <section className="glass-card p-4">
        <div className="text-sm font-semibold text-ink">กำลังโหลด…</div>
        <div className="mt-1 text-sm text-muted">กำลังเตรียมเด็คสำหรับคุณ</div>
      </section>
    );
  }

  if (!matches.length) {
    return (
      <section className="glass-card p-4">
        <div className="text-sm font-semibold text-ink">ยังไม่มีตัวเลือกที่ตรง</div>
        <div className="mt-1 text-sm text-muted">กลับไปปรับความต้องการ แล้วเริ่มจับคู่อีกครั้ง</div>
        <div className="mt-3">
          <Link
            href="/match"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus/15"
          >
            กลับไปปรับ
          </Link>
        </div>
      </section>
    );
  }

  if (!active) return null;

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-ink">เลือก 3 ตัวเลือกสุดท้าย</div>
        <div className="text-xs text-muted">
          เลือกแล้ว {Math.min(likedCount, 3)} / 3
          <span className="mx-2 text-muted-2">•</span>
          {Math.min(index + 1, matches.length)} / {matches.length}
        </div>
      </div>

      {lastChoice ? (
        <div
          className={
            lastChoice === "like"
              ? "glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-ink ring-1 ring-border"
              : "glass-surface rounded-xl px-3 py-2 text-xs font-semibold text-ink ring-1 ring-border"
          }
        >
          {lastChoice === "like" ? "เลือก: ชอบ" : "เลือก: ไม่ชอบ"}
        </div>
      ) : null}

      <div className="relative">
        {next ? (
          <div className="glass-card pointer-events-none absolute inset-0 overflow-hidden opacity-60">
            <div className="relative h-44 w-full bg-surface-muted">
              <Image
                alt={`${next.hotel.name} photo`}
                src={next.hotel.images[0]}
                fill
                sizes="(max-width: 768px) 100vw, 448px"
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <div className="truncate text-base font-semibold text-ink">{next.hotel.name}</div>
              <div className="mt-0.5 truncate text-xs text-muted">{next.hotel.location}</div>
            </div>
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Swipe card"
          className="glass-card select-none overflow-hidden touch-none"
          data-swipeback-ignore
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            transform: `translate3d(${dragX}px, ${dragY}px, 0) rotate(${dragX / 18}deg)`,
            transition: dragging
              ? "none"
              : animating
                ? "transform 180ms ease-out"
                : "transform 140ms ease-out",
          }}
        >
          <div className="relative h-44 w-full bg-surface-muted">
            <Image
              alt={`${active.hotel.name} photo`}
              src={active.hotel.images[0]}
              fill
              sizes="(max-width: 768px) 100vw, 448px"
              className="object-cover"
              priority
            />

            {index === 0 ? (
              <div className="absolute left-3 top-3 rounded-full bg-accent-yellow px-3 py-1 text-xs font-semibold text-ink ring-1 ring-border">
                Best match
              </div>
            ) : null}

            {/* Swipe stamps */}
            <div
              className={
                isLike
                  ? "absolute left-3 top-12 rounded-xl border-2 border-primary bg-surface/80 px-3 py-1 text-sm font-extrabold text-primary"
                  : "absolute right-3 top-12 rounded-xl border-2 border-ink bg-surface/80 px-3 py-1 text-sm font-extrabold text-ink"
              }
              style={{ opacity: stampOpacity }}
            >
              {isLike ? "ชอบ" : "ไม่ชอบ"}
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-base font-semibold text-ink">{active.hotel.name}</div>
                <div className="mt-0.5 truncate text-xs text-muted">{active.hotel.location}</div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-xs text-muted">
                  <span className="font-semibold text-ink">{active.hotel.rating}</span>
                  <span className="text-primary"> / 5</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-ink">฿{active.hotel.pricePerNight.toLocaleString()}</div>
                <div className="text-xs text-muted">/ คืน</div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-muted">ทำไมถึงเหมาะ</div>
              <ul className="space-y-1 text-xs text-muted">
                {active.reasons.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span className="min-w-0 flex-1">{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {active.hotel.recommendations?.length ? (
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted">ไฮไลท์</div>
                <ul className="space-y-1 text-xs text-muted">
                  {active.hotel.recommendations.slice(0, 3).map((r) => (
                    <li key={r} className="flex gap-2">
                      <span className="text-primary">✓</span>
                      <span className="min-w-0 flex-1">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button variant="secondary" size="lg" onClick={() => dismiss("left")}>
                ไม่ชอบ
              </Button>
              <Button variant="accent" size="lg" onClick={() => dismiss("right")}>
                ชอบ
              </Button>
            </div>

            <div className="pt-1">
              <Link href={`/hotel/${active.hotel.id}`}>
                <Button size="sm" className="h-10 w-full">
                  ดูรายละเอียดโรงแรม
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs text-muted">
        ลากขวา = ชอบ • ลากซ้าย = ไม่ชอบ
      </div>
    </section>
  );
}
