"use client";

import { useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { localeLabels, supportedLocales, type Locale } from "@/lib/i18n";
import { setStoredLocale } from "@/lib/locale.client";
import { DropdownItem, DropdownMenu } from "@/components/ui/DropdownMenu";

export function LanguageSwitcher({ current }: { current: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const items = useMemo(() => supportedLocales, []);

  const currentLabel = `${localeLabels[current].flag} ${localeLabels[current].short}`;

  return (
    <div className={pending ? "opacity-80" : "opacity-100"}>
      <DropdownMenu
        label={currentLabel}
        align="right"
        rootClassName="relative shrink-0"
        triggerClassName="h-9 rounded-full glass-input px-3 text-sm font-medium text-ink"
      >
        {items.map((loc) => {
          const active = loc === current;

          return (
            <DropdownItem
              key={loc}
              onSelect={() => {
                if (active) return;
                startTransition(async () => {
                  setStoredLocale(loc);
                  // Keep this to force any route-level data re-render.
                  router.refresh();
                });
              }}
            >
              <span className="flex w-full items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden>{localeLabels[loc].flag}</span>
                  <span>{localeLabels[loc].label}</span>
                </span>
                {active ? (
                  <span className="text-xs font-semibold text-primary">✓</span>
                ) : null}
              </span>
            </DropdownItem>
          );
        })}
      </DropdownMenu>
    </div>
  );
}
