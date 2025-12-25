"use client";

import { useEffect, useState } from "react";

const SPLASH_SHOWN_KEY = "checkin.splashShown";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // แสดงแค่ครั้งแรกใน session เท่านั้น
    if (typeof window === "undefined") return;
    
    const alreadyShown = sessionStorage.getItem(SPLASH_SHOWN_KEY);
    if (alreadyShown) {
      setVisible(false);
      return;
    }

    setVisible(true);
    sessionStorage.setItem(SPLASH_SHOWN_KEY, "true");

    const timer = setTimeout(() => {
      setVisible(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-surface"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 300ms ease-out",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="text-4xl font-extrabold tracking-tight text-ink">
          check
          <span className="text-accent-yellow">i</span>
          n
        </div>
        <div className="h-1 w-24 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full bg-primary"
            style={{
              width: visible ? "100%" : "0%",
              transition: "width 1s ease-out",
            }}
          />
        </div>
      </div>
    </div>
  );
}
