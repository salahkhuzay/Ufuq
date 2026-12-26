"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  IconBookmark,
  IconChevronDown,
  IconClock,
  IconFilePdf,
  IconFileSpreadsheet,
  IconFileText,
  IconHome,
  IconImage,
  IconMore,
  IconSearch,
  IconSettings,
  IconSparkles,
  IconTable,
} from "./icons";

type FileKind = "PDF" | "WORD" | "EXCEL" | "PPT" | "TXT";
type FileItem = { id: number; name: string; type: FileKind; size: string; source: string; date: string; favorite: boolean };

const tabs: Array<{ label: string; value: "ALL" | FileKind }> = [
  { label: "الكل", value: "ALL" },
  { label: "PDF", value: "PDF" },
  { label: "Word", value: "WORD" },
  { label: "Excel", value: "EXCEL" },
  { label: "PPT", value: "PPT" },
  { label: "TXT", value: "TXT" },
];

const initialFiles: FileItem[] = [
  { id: 1, name: "التقرير السنوي 2024.pdf", type: "PDF", size: "9.4 م.ب", source: "المستندات", date: "منذ يومين", favorite: true },
  { id: 2, name: "خطة العمل والتشغيل.docx", type: "WORD", size: "2.1 م.ب", source: "المستندات", date: "منذ 4 أيام", favorite: false },
  { id: 3, name: "ميزانية المشروع.xlsx", type: "EXCEL", size: "785 ك.ب", source: "التنزيلات", date: "منذ أسبوع", favorite: true },
  { id: 4, name: "عرض إنجازات الفريق.pptx", type: "PPT", size: "4.8 م.ب", source: "المشاركة", date: "منذ أسبوعين", favorite: false },
  { id: 5, name: "ملاحظات الاجتماع.txt", type: "TXT", size: "18 ك.ب", source: "المستندات", date: "منذ شهر", favorite: false },
];

const fileStyles: Record<FileKind, { box: string; text: string; icon: typeof IconFileText }> = {
  PDF: { box: "bg-red-50", text: "text-red-600", icon: IconFilePdf },
  WORD: { box: "bg-blue-50", text: "text-blue-600", icon: IconFileText },
  EXCEL: { box: "bg-emerald-50", text: "text-emerald-600", icon: IconFileSpreadsheet },
  PPT: { box: "bg-orange-50", text: "text-orange-600", icon: IconImage },
  TXT: { box: "bg-slate-100", text: "text-slate-600", icon: IconFileText },
};

export default function FileHub() {
  const [activeTab, setActiveTab] = useState<"ALL" | FileKind>("ALL");
  const [query, setQuery] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const [files, setFiles] = useState(initialFiles);
  const [section, setSection] = useState<"all" | "recent" | "bookmarks">("all");

  const filteredFiles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return files
      .filter((file) => activeTab === "ALL" || file.type === activeTab)
      .filter((file) => section !== "bookmarks" || file.favorite)
      .filter((file) => !normalized || `${file.name} ${file.source}`.toLowerCase().includes(normalized))
      .sort((a, b) => sortNewest ? a.id - b.id : b.id - a.id);
  }, [activeTab, files, query, section, sortNewest]);

  function toggleFavorite(id: number) {
    setFiles((current) => current.map((file) => file.id === id ? { ...file, favorite: !file.favorite } : file));
  }

  return (
    <div className="file-hub-shell">
      <div className="file-hub-header">
        <div className="flex items-center gap-3">
          <div className="file-hub-brand-mark">أُ</div>
          <div><p className="text-xs font-bold text-slate-400">مساحة العمل</p><h1 className="font-display text-xl font-extrabold text-slate-950">كل الملفات</h1></div>
        </div>
        <div className="flex items-center gap-1"><button className="file-hub-icon-button" aria-label="بحث" onClick={() => document.getElementById("file-search")?.focus()}><IconSearch className="h-5 w-5" /></button><button className="file-hub-icon-button" aria-label="المزيد"><IconMore className="h-5 w-5" /></button></div>
      </div>

      <div className="file-hub-search"><IconSearch className="h-5 w-5 text-slate-400" /><input id="file-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن ملف..." aria-label="ابحث عن ملف" /><button className="file-hub-sort" onClick={() => setSortNewest((value) => !value)}>{sortNewest ? "الأحدث" : "الأقدم"}<IconChevronDown className="h-4 w-4" /></button></div>

      <div className="file-hub-tabs" role="tablist" aria-label="نوع الملف">{tabs.map((tab) => <button key={tab.value} role="tab" aria-selected={activeTab === tab.value} onClick={() => setActiveTab(tab.value)} className={activeTab === tab.value ? "file-hub-tab active" : "file-hub-tab"}>{tab.label}</button>)}</div>

      <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold text-slate-400">ملفاتك المضافة</p><h2 className="font-display text-lg font-extrabold text-slate-900">{section === "bookmarks" ? "المفضلة" : "جميع الملفات"}</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">{filteredFiles.length} ملف</span></div>

      <div className="space-y-3">{filteredFiles.length === 0 ? <div className="file-hub-empty">لا توجد ملفات مطابقة لبحثك.</div> : filteredFiles.map((file, index) => { const style = fileStyles[file.type]; const FileIcon = style.icon; return <article className={`file-row file-row-animated file-row-delay-${Math.min(index, 5)}`} key={file.id}><div className={`file-type-icon ${style.box} ${style.text}`}><FileIcon className="h-7 w-7" /><span>{file.type === "WORD" ? "W" : file.type === "EXCEL" ? "X" : file.type === "PPT" ? "P" : file.type === "PDF" ? "PDF" : "TXT"}</span></div><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-extrabold text-slate-900">{file.name}</h3><p className="mt-1 text-xs text-slate-400">{file.date} · {file.size}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-slate-300" /> {file.source}</p></div><button className={`file-bookmark ${file.favorite ? "active" : ""}`} aria-label={file.favorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"} onClick={() => toggleFavorite(file.id)}><IconBookmark className="h-5 w-5" /></button></article>; })}</div>

      <div className="file-hub-quick-actions"><Link href="/assistant" className="quick-action violet"><IconSparkles className="h-5 w-5" /><span>تحسين ذكي</span></Link><Link href="/tables" className="quick-action green"><IconTable className="h-5 w-5" /><span>جدول جديد</span></Link><Link href="/pdf" className="quick-action red"><IconFilePdf className="h-5 w-5" /><span>PDF جديد</span></Link><Link href="/convert" className="quick-action blue"><IconImage className="h-5 w-5" /><span>تحويل</span></Link></div>

      <nav className="file-hub-bottom-nav" aria-label="التنقل السفلي"><button className={section === "all" ? "bottom-nav-item active" : "bottom-nav-item"} onClick={() => setSection("all")}><IconHome className="h-5 w-5" /><span>الكل</span></button><button className={section === "recent" ? "bottom-nav-item active" : "bottom-nav-item"} onClick={() => setSection("recent")}><IconClock className="h-5 w-5" /><span>الأخيرة</span></button><button className={section === "bookmarks" ? "bottom-nav-item active" : "bottom-nav-item"} onClick={() => setSection("bookmarks")}><IconBookmark className="h-5 w-5" /><span>المفضلة</span></button><Link href="/about" className="bottom-nav-item"><IconSettings className="h-5 w-5" /><span>الإعدادات</span></Link></nav>
    </div>
  );
}
