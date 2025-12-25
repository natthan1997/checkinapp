"use client";

import { TripProfileForm } from "@/components/trip-profile/TripProfileForm";
import { useLocale } from "@/lib/locale.client";

export default function TripProfilePage() {
  const locale = useLocale();

  return (
    <TripProfileForm locale={locale} />
  );
}
