"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconFileText, IconHome, IconImage, IconInfo, IconMenu, IconSparkles, IconTable, IconX } from "./icons";

const LINKS = [
  { href: "/", label: "الملفات", icon: IconHome },
  { href: "/tables", label: "الجداول", icon: IconTable },
  { href: "/pdf", label: "محرر PDF", icon: IconFileText },
  { href: "/convert", label: "التحويل", icon: IconImage },
  { href: "/assistant", label: "المساعد الذكي", icon: IconSparkles },
  { href: "/about", label: "حول التطبيق", icon: IconInfo },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="site-logo">أُ</span>
          <span className="hidden sm:block"><span className="block font-display text-base font-extrabold leading-5 text-slate-950">أُفق</span><span className="block text-[10px] font-bold text-slate-400">مركز ملفاتك</span></span>
        </Link>
        <nav className="ms-auto hidden items-center gap-1 md:flex">
          {LINKS.map((link) => { const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`)); return <Link key={link.href} href={link.href} className={`site-nav-link ${active ? "active" : ""}`}><link.icon className="h-4 w-4" />{link.label}</Link>; })}
        </nav>
        <button className="site-menu-button ms-auto md:hidden" onClick={() => setOpen((value) => !value)} aria-label="فتح القائمة">{open ? <IconX className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}</button>
      </div>
      {open && <nav className="border-t border-slate-100 bg-white px-4 py-2 md:hidden">{LINKS.map((link) => { const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`)); return <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={`site-mobile-link ${active ? "active" : ""}`}><link.icon className="h-5 w-5" />{link.label}</Link>; })}</nav>}
    </header>
  );
}
