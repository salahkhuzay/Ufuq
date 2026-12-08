"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  IconFileText,
  IconHome,
  IconImage,
  IconInfo,
  IconLandmark,
  IconMenu,
  IconSparkles,
  IconTable,
  IconX,
} from "./icons";

/** روابط التنقل الرئيسية بين أدوات المنصة */
const LINKS = [
  { href: "/", label: "الرئيسية", icon: IconHome },
  { href: "/tables", label: "جداول البيانات", icon: IconTable },
  { href: "/pdf", label: "محرر PDF", icon: IconFileText },
  { href: "/convert", label: "التحويل", icon: IconImage },
  { href: "/assistant", label: "المساعد الذكي", icon: IconSparkles },
  { href: "/about", label: "حول التطبيق", icon: IconInfo },
];

/** الشريط العلوي للتنقل بين الأدوات — منفصل عن الواجهات لسهولة التوسع مستقبلاً */
export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-brand-900 text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-brand-950">
            <IconLandmark className="h-6 w-6" />
          </span>
          <span>
            <span className="block font-display text-lg font-extrabold leading-5">
              أُفق (Ufuq)
            </span>
            <span className="block text-[11px] text-brand-200">بيئة عمل مكتبية مصغّرة</span>
          </span>
        </Link>

        <nav className="ms-auto hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(`${l.href}/`));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-brand-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <l.icon className="h-4 w-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          className="ms-auto rounded-xl p-2 hover:bg-white/10 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="القائمة"
        >
          {open ? <IconX className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-white/10 px-4 py-2 md:hidden">
          {LINKS.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(`${l.href}/`));
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold ${
                  active ? "bg-white/15" : "text-brand-100"
                }`}
              >
                <l.icon className="h-4 w-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
