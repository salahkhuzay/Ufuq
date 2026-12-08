"use client";

import { useApp } from "@/context/AppContext";
import type { ToastType } from "@/context/AppContext";
import { IconCheck, IconInfo, IconX } from "./icons";

/** ألوان الإشعارات حسب نوعها */
const COLORS: Record<ToastType, string> = {
  success: "bg-emerald-600",
  error: "bg-red-600",
  info: "bg-brand-700",
};

/** مجموعة الإشعارات المنبثقة أعلى شريط الحالة */
export default function ToastStack() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="fixed bottom-12 start-4 z-50 w-80 max-w-[calc(100vw-2rem)] space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-lg ${COLORS[t.type]}`}
        >
          <span className="mt-0.5 shrink-0">
            {t.type === "success" ? (
              <IconCheck className="h-4 w-4" />
            ) : (
              <IconInfo className="h-4 w-4" />
            )}
          </span>
          <span className="flex-1 leading-6">{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="shrink-0 rounded p-0.5 hover:bg-white/20"
            aria-label="إغلاق"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
