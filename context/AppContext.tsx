"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";

/** أنواع الإشعارات المعروضة للمستخدم */
export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface AppContextValue {
  /** رسالة الحالة الحالية المعروضة في شريط الحالة */
  status: string;
  /** نسبة التقدم (0..1) أثناء العمليات الطويلة، أو null عند عدم وجود عملية */
  progress: number | null;
  toasts: Toast[];
  setStatus: (s: string) => void;
  setProgress: (p: number | null) => void;
  notify: (message: string, type?: ToastType) => void;
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

/**
 * موفّر الحالة العامة للتطبيق:
 * شريط الحالة (حالة الملف/التقدم) + نظام الإشعارات (Toasts)
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState("جاهز للعمل");
  const [progress, setProgress] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** عرض إشعار للمستخدم مع إخفاء تلقائي بعد ثوانٍ */
  const notify = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = ++idRef.current;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  return (
    <AppContext.Provider
      value={{ status, progress, toasts, setStatus, setProgress, notify, dismissToast }}
    >
      {children}
    </AppContext.Provider>
  );
}

/** خطّاف للوصول إلى الحالة العامة من أي مكوّن */
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp يجب أن يُستخدم داخل AppProvider");
  return ctx;
}
