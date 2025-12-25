"use client";

import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type NavbarProps = {
  locale: Locale;
  showBack?: boolean;
  onBack?: () => void;
  containerClassName?: string;
  rightSlot?: React.ReactNode;
};

export function Navbar({
  locale,
  showBack,
  onBack,
  containerClassName,
  rightSlot,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-border/60 bg-surface">
      <div
        className={cn(
          "px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)]",
          containerClassName
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xl font-semibold tracking-tight text-ink">
              check<span className="text-accent-yellow">i</span>n.com
            </div>
          </div>

          <div className="flex items-center gap-2">
            {rightSlot}
            <LanguageSwitcher current={locale} />
          </div>
        </div>

        {showBack ? (
          <div className="mt-3">
            <Button
              variant="secondary"
              size="sm"
              className="h-10 w-10 rounded-full p-0"
              onClick={onBack}
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
