"use client";

import { useApp } from "@/context/AppContext";

/**
 * شريط الحالة السفلي: يعرض حالة الملف الحالية ونسبة التقدم
 * أثناء العمليات الطويلة (تحميل/تصدير/تحويل)
 */
export default function StatusBar() {
  const { status, progress } = useApp();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-brand-900 text-white shadow-[0_-2px_10px_rgba(0,0,0,0.15)]">
      <div className="mx-auto flex h-9 max-w-7xl items-center gap-3 px-4 text-sm">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
        <span className="truncate">{status}</span>
        {progress !== null && (
          <div className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        )}
        <span className="ms-auto hidden shrink-0 text-xs text-white/60 sm:block">
          أُفق (Ufuq)
        </span>
      </div>
    </div>
  );
}
