"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

function isInteractiveTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;

  // Allow specific regions (e.g., swipe cards) to opt out.
  if (el.closest("[data-swipeback-ignore]") != null) return true;

  const tag = el.tagName?.toLowerCase();
  if (!tag) return false;
  if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") return true;
  if (el.isContentEditable) return true;
  return false;
}

export function SwipeBack() {
  const router = useRouter();
  const state = useRef({
    x0: 0,
    y0: 0,
    tracking: false,
    dragging: false,
    dx: 0,
  });

  useEffect(() => {
    // In the native iOS app, WKWebView already provides the correct interactive back swipe.
    // Avoid double-handling gestures.
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap?.isNativePlatform?.()) return;

    // iOS browsers already have the correct interactive swipe-back animation.
    // Our custom handler tends to fight it and can feel worse.
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) return;

    const rootEl = document.querySelector<HTMLElement>("[data-swipeback-root]");
    if (!rootEl) return;

    const edge = 14; // px from left edge
    const threshold = 90; // px swipe distance
    const maxDx = () => Math.max(0, Math.min(window.innerWidth, window.innerWidth - 8));

    function setTranslateX(px: number, { animate }: { animate: boolean }) {
      const root = rootEl;
      if (!root) return;
      const clamped = Math.max(0, Math.min(px, maxDx()));
      root.style.transition = animate ? "transform 180ms cubic-bezier(0.2, 0.9, 0.2, 1)" : "none";
      root.style.transform = `translate3d(${clamped}px, 0, 0)`;
      root.style.willChange = "transform";
    }

    function reset({ animate }: { animate: boolean }) {
      setTranslateX(0, { animate });
      // Let the browser clean up after animation.
      if (animate) {
        window.setTimeout(() => {
          const root = rootEl;
          if (!root) return;
          root.style.transition = "";
          root.style.transform = "";
          root.style.willChange = "";
        }, 220);
      } else {
        const root = rootEl;
        if (!root) return;
        root.style.transition = "";
        root.style.transform = "";
        root.style.willChange = "";
      }
    }

    function handleBack() {
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push("/");
      }
    }

    function onTouchStart(e: TouchEvent) {
      if (e.touches.length !== 1) return;
      if (isInteractiveTarget(e.target)) return;

      const t = e.touches[0];
      const startAtEdge = t.clientX <= edge;
      state.current = { x0: t.clientX, y0: t.clientY, tracking: startAtEdge, dragging: false, dx: 0 };
    }

    function onTouchMove(e: TouchEvent) {
      if (!state.current.tracking) return;
      if (e.touches.length !== 1) return;

      const t = e.touches[0];
      const dx = t.clientX - state.current.x0;
      const dy = Math.abs(t.clientY - state.current.y0);

      // If the gesture is vertical, give up quickly.
      if (!state.current.dragging) {
        if (dx < 0) {
          state.current.tracking = false;
          return;
        }

        // Activate only when the user is clearly swiping horizontally.
        if (dx > 8 && dy < 18) {
          state.current.dragging = true;
          setTranslateX(dx, { animate: false });
        }

        // If vertical drift is big early, cancel.
        if (dy > 28 && dy > dx) {
          state.current.tracking = false;
          return;
        }
        return;
      }

      // If dragging, follow the finger.
      if (dy > 56 && dy > dx) {
        state.current.tracking = false;
        state.current.dragging = false;
        reset({ animate: true });
        return;
      }

      const clampedDx = Math.max(0, Math.min(dx, maxDx()));
      state.current.dx = clampedDx;
      setTranslateX(clampedDx, { animate: false });

      // Prevent the page from scrolling sideways while dragging.
      // We only do this once we're in a confirmed horizontal drag.
      if (e.cancelable) e.preventDefault();
    }

    function onTouchEnd() {
      const wasDragging = state.current.dragging;
      const dx = state.current.dx;
      state.current.tracking = false;
      state.current.dragging = false;

      if (!wasDragging) return;

      const commit = dx > threshold || dx > window.innerWidth * 0.33;
      if (commit) {
        setTranslateX(window.innerWidth, { animate: true });
        window.setTimeout(() => {
          reset({ animate: false });
          handleBack();
        }, 190);
      } else {
        reset({ animate: true });
      }
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      reset({ animate: false });
    };
  }, [router]);

  return null;
}
