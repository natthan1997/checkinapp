"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Search, Plus, Luggage, User } from "lucide-react";
import { SwipeBack } from "@/components/ui/SwipeBack";
import { SplashScreen } from "@/components/ui/SplashScreen";
import { useLocale } from "@/lib/locale.client";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/ui/Navbar";

type UiMode = "native-phone" | "native-pad" | "web";

function detectUiMode(): UiMode {
  if (typeof document === "undefined") return "web";

  const { platform, idiom } = document.documentElement.dataset;
  if (platform === "native-ios") return idiom === "pad" ? "native-pad" : "native-phone";
  if (platform === "web") return "web";

  // Fallback: if the native injection script hasn't run yet, infer from URL scheme.
  // This prevents the iPhone app from accidentally rendering the web shell (top pills nav).
  const protocol = typeof window !== "undefined" ? window.location.protocol : "";
  const isNativeScheme = protocol === "capacitor:" || protocol === "ionic:";
  if (isNativeScheme) {
    const minDim = Math.min(window.innerWidth, window.innerHeight);
    return minDim >= 768 ? "native-pad" : "native-phone";
  }

  return "web";
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5"
    >
      <span
        className={
          active
            ? "grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-semibold text-white"
            : "grid h-8 w-8 place-items-center rounded-full bg-surface text-xs font-semibold text-muted border border-border/60"
        }
        aria-hidden
      >
        <Icon className={active ? "h-5 w-5" : "h-5 w-5"} />
      </span>
      <span className={active ? "text-xs font-medium text-ink" : "text-xs font-medium text-muted"}>
        {label}
      </span>
    </Link>
  );
}

function CenterAction({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5"
      aria-label={label}
    >
      <span
        className="grid h-9 w-9 place-items-center rounded-full bg-accent-yellow text-ink border border-border/60"
        aria-hidden
      >
        <Plus className="h-5 w-5" />
      </span>
      <span className="text-xs font-medium text-muted">{label}</span>
    </Link>
  );
}

function SideNavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "flex items-center gap-3 rounded-xl bg-surface-muted px-3 py-2 text-sm font-medium text-ink border border-border/60"
          : "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted hover:bg-surface-muted hover:text-ink"
      }
    >
      <span
        className={
          active
            ? "grid h-8 w-8 place-items-center rounded-full bg-primary text-white"
            : "grid h-8 w-8 place-items-center rounded-full bg-surface text-muted border border-border/60"
        }
        aria-hidden
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const showBack = pathname !== "/";

  const [uiMode, setUiMode] = useState<UiMode>(() => detectUiMode());

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    // Ensure a stable platform flag.
    // In native iOS, prefer the URL scheme fallback rather than forcing "web".
    if (!document.documentElement.dataset.platform) {
      const protocol = window.location.protocol;
      const isNativeScheme = protocol === "capacitor:" || protocol === "ionic:";
      if (isNativeScheme) {
        document.documentElement.dataset.platform = "native-ios";
        if (!document.documentElement.dataset.idiom) {
          const minDim = Math.min(window.innerWidth, window.innerHeight);
          document.documentElement.dataset.idiom = minDim >= 768 ? "pad" : "phone";
        }
      } else {
        document.documentElement.dataset.platform = "web";
      }
    }
    setUiMode(detectUiMode());
  }, []);

  // Listen for native pull-to-refresh event
  useEffect(() => {
    const handleNativeRefresh = () => {
      // Refresh current page using Next.js router
      router.refresh();

      // Tell native (iOS) when we're done so it can stop the spinner and release held space.
      // router.refresh() isn't awaitable, so we signal after a couple frames.
      const signalDone = () => {
        try {
          type WebkitWindow = Window & {
            webkit?: {
              messageHandlers?: {
                nativeRefreshDone?: { postMessage?: (payload: unknown) => void };
              };
            };
          };

          (window as WebkitWindow).webkit?.messageHandlers?.nativeRefreshDone?.postMessage?.(null);
        } catch {
          // ignore
        }
      };

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.setTimeout(signalDone, 250);
        });
      });
    };

    window.addEventListener('native-refresh', handleNativeRefresh);
    return () => window.removeEventListener('native-refresh', handleNativeRefresh);
  }, [router]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  const navItems = useMemo(
    () => [
      { href: "/", label: "Home", icon: Home, active: pathname === "/" },
      { href: "/search", label: "Search", icon: Search, active: pathname?.startsWith("/search") ?? false },
      { href: "/match", label: "Match", icon: Plus, active: pathname?.startsWith("/match") ?? false },
      { href: "/trip-profile", label: "Trip", icon: Luggage, active: pathname?.startsWith("/trip-profile") ?? false },
    ],
    [pathname]
  );

  const header = (
    <Navbar
      locale={locale}
      showBack={showBack}
      onBack={handleBack}
      containerClassName="mx-auto max-w-md"
      rightSlot={
        <div className="hidden items-center gap-2 sm:flex">
          <div className="rounded-full bg-surface-muted px-3 py-2 text-xs font-medium text-ink border border-border/60">
            Points
            <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-ink border border-border/60">
              24
            </span>
          </div>
        </div>
      }
    />
  );

  const phoneShell = (
    <div className="min-h-dvh bg-bg" data-swipeback-root>
      <SwipeBack />
      {header}
      <main className="mx-auto max-w-md px-4 pb-28 pt-4">{children}</main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-10"
        style={{ transform: "translateY(var(--native-fixed-offset, 0px))" }}
      >
        <div className="bg-surface">
          <div className="border-t border-border">
            <div className="mx-auto max-w-md px-4 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-1">
              <div className="grid grid-cols-5 items-end">
                <NavLink href="/" label="Home" icon={Home} active={pathname === "/"} />
                <NavLink
                  href="/search"
                  label="Search"
                  icon={Search}
                  active={pathname?.startsWith("/search") ?? false}
                />
                <div className="flex items-center justify-center">
                  <CenterAction href="/match" label="Match" />
                </div>
                <NavLink
                  href="/trip-profile"
                  label="Trip"
                  icon={Luggage}
                  active={pathname?.startsWith("/trip-profile") ?? false}
                />
                <NavLink
                  href="/trip-profile"
                  label="Me"
                  icon={User}
                  active={pathname?.startsWith("/trip-profile") ?? false}
                />
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );

  const padShell = (
    <div className="min-h-dvh bg-bg" data-swipeback-root>
      <SwipeBack />
      <Navbar locale={locale} containerClassName="mx-auto max-w-4xl px-6" />

      <div className="mx-auto flex w-full max-w-4xl gap-4 px-6 pb-6 pt-4">
        <aside className="w-60 shrink-0">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <SideNavLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={item.active}
              />
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );

  const webShell = (
    <div className="min-h-dvh bg-bg">
      <Navbar locale={locale} containerClassName="mx-auto max-w-6xl px-6 py-4" />

      <div className="mx-auto flex w-full max-w-6xl gap-6 px-6 py-6">
        <aside className="hidden w-64 shrink-0 md:block">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <SideNavLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={item.active}
              />
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <nav className="mb-4 flex gap-2 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.active
                    ? "rounded-full bg-surface-muted px-3 py-2 text-sm font-medium text-ink border border-border/60"
                    : "rounded-full bg-surface px-3 py-2 text-sm font-medium text-muted border border-border/60"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {children}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <SplashScreen />
      {uiMode === "native-pad" ? padShell : uiMode === "web" ? webShell : phoneShell}
    </>
  );
}
