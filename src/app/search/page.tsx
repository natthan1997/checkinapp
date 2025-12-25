import { Suspense } from "react";
import { SearchPageClient } from "@/components/search/SearchPageClient";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <section className="glass-card p-4">
          <div className="text-sm font-semibold text-ink">กำลังโหลด…</div>
          <div className="mt-1 text-sm text-muted">กำลังเตรียมหน้าค้นหา</div>
        </section>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
