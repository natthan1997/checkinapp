"use client";

import { MatchChatFlow } from "@/components/match/MatchChatFlow";

export default function MatchPage() {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-ink">ระบบช่วยเลือก</h1>
        <p className="text-sm text-muted">
          ตอบแบบถาม-ตอบ แล้วระบบจะคัดให้เหลือ 3 ตัวเลือกสุดท้าย
        </p>
      </div>

      <MatchChatFlow />
    </div>
  );
}
