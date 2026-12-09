import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/tajawal/800.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import StatusBar from "@/components/StatusBar";
import ToastStack from "@/components/ToastStack";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "أُفق (Ufuq) | بيئة عمل مكتبية مصغّرة",
  description:
    "أدوات مكتبية متكاملة باللغة العربية لتجهيز الكتب الرسمية وتحرير الجداول وملفات PDF — مع معالجة الأدوات الأساسية في المتصفح ومساعد اختياري عبر مزود خارجي.",
};

/**
 * التخطيط الجذري للتطبيق:
 * - اتجاه RTL ولغة عربية بالكامل
 * - شريط علوي للتنقل + شريط حالة سفلي + إشعارات
 * - بنية تسمح مستقبلاً بإضافة صفحة تعريفية للجمهور دون تغيير الأدوات
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" >
      <body className="flex min-h-screen flex-col bg-slate-100 font-sans text-slate-800 antialiased">
        <AppProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-16">{children}</main>
          <footer className="border-t border-slate-200 bg-white py-4 pb-14 text-center text-xs text-slate-500">
            أُفق (Ufuq) — تعمل الأدوات الأساسية محلياً؛ يُرسل النص إلى مزود خارجي عند استخدام المساعد الذكي بعد موافقتك.
          </footer>
          <StatusBar />
          <ToastStack />
        </AppProvider>
      </body>
    </html>
  );
}
