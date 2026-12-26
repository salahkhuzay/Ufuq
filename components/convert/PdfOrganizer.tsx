"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import ToolHeader from "../ToolHeader";
import FileDropzone from "../FileDropzone";
import { downloadBlob, formatBytes } from "@/lib/download";
import { useApp } from "@/context/AppContext";

type Source = { id: string; file: File; bytes: Uint8Array; pages: number };
type PageRef = { id: string; sourceId: string; sourceName: string; page: number; selected: boolean };

export default function PdfOrganizer() {
  const [sources, setSources] = useState<Source[]>([]);
  const [pages, setPages] = useState<PageRef[]>([]);
  const [busy, setBusy] = useState(false);
  const { notify, setStatus, setProgress } = useApp();

  async function open(files: File[]) {
    const pdfFiles = files.filter((file) => file.type === "application/pdf" || /\.pdf$/i.test(file.name));
    if (!pdfFiles.length) { notify("اختر ملفات PDF فقط", "error"); return; }
    setBusy(true);
    try {
      const added: Source[] = [];
      const addedPages: PageRef[] = [];
      for (const file of pdfFiles) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes);
        const source = { id: crypto.randomUUID(), file, bytes, pages: doc.getPageCount() };
        added.push(source);
        for (let page = 1; page <= source.pages; page++) addedPages.push({ id: `${source.id}-${page}`, sourceId: source.id, sourceName: file.name, page, selected: false });
      }
      setSources((current) => [...current, ...added]); setPages((current) => [...current, ...addedPages]); setStatus(`تم فتح ${added.length} ملفات PDF`); notify("تمت إضافة الملفات مع الحفاظ على صفحاتها الأصلية", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر فتح أحد ملفات PDF", "error"); }
    finally { setBusy(false); }
  }

  function togglePage(id: string) { setPages((current) => current.map((page) => page.id === id ? { ...page, selected: !page.selected } : page)); }
  function toggleAll() { const allSelected = pages.length > 0 && pages.every((page) => page.selected); setPages((current) => current.map((page) => ({ ...page, selected: !allSelected }))); }
  function clear() { setSources([]); setPages([]); setStatus("تم مسح مساحة تنظيم PDF"); }

  async function buildPdf(onlySelected: boolean) {
    const chosen = onlySelected ? pages.filter((page) => page.selected) : pages;
    if (!chosen.length) { notify("حدد صفحة واحدة على الأقل للتقسيم", "error"); return; }
    setBusy(true); setProgress(0);
    try {
      const output = await PDFDocument.create();
      const cache = new Map<string, PDFDocument>();
      for (let index = 0; index < chosen.length; index++) {
        const ref = chosen[index];
        let sourceDoc = cache.get(ref.sourceId);
        if (!sourceDoc) { const source = sources.find((item) => item.id === ref.sourceId); if (!source) throw new Error("تعذّر العثور على مصدر الصفحة"); sourceDoc = await PDFDocument.load(source.bytes); cache.set(ref.sourceId, sourceDoc); }
        const [page] = await output.copyPages(sourceDoc, [ref.page - 1]); output.addPage(page); setProgress((index + 1) / chosen.length);
      }
      const bytes = await output.save(); const name = onlySelected ? "صفحات-مقسمة.pdf" : "ملفات-مجمعة.pdf";
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), name); setStatus("اكتمل إنشاء ملف PDF"); notify(`تم إنشاء ${name} مع الحفاظ على التنسيق الأصلي`, "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر إنشاء الملف", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  const selectedCount = pages.filter((page) => page.selected).length;
  return <section className="space-y-4"><ToolHeader title="دمج وتقسيم PDF" description="ادمج عدة ملفات أو استخرج صفحات محددة مع الحفاظ على النصوص والخطوط والتنسيق الأصلي قدر الإمكان." />{!pages.length ? <FileDropzone accept=".pdf" multiple onFiles={open} label="اختر ملفًا أو عدة ملفات PDF" hint="ترتيب الملفات والصفحات سيُحفظ كما تظهر في القائمة." /> : <><div className="card p-4"><div className="flex flex-wrap items-center gap-2"><button className="btn btn-primary" disabled={busy} onClick={() => buildPdf(false)}>دمج كل الملفات</button><button className="btn btn-accent" disabled={busy || !selectedCount} onClick={() => buildPdf(true)}>تقسيم المحدد ({selectedCount})</button><label className="btn btn-ghost cursor-pointer">＋ إضافة ملفات<input className="hidden" type="file" accept=".pdf" multiple onChange={(event) => { open(Array.from(event.target.files || [])); event.target.value = ""; }} /></label><button className="btn btn-ghost" onClick={toggleAll}>{pages.every((page) => page.selected) ? "إلغاء تحديد الكل" : "تحديد الكل"}</button><button className="btn btn-ghost" onClick={clear}>مسح الكل</button></div><p className="mt-3 text-xs leading-6 text-slate-500">الدمج يستخدم الصفحات الأصلية مباشرة. للتقسيم، حدّد الصفحات التي تريد استخراجها ثم اضغط «تقسيم المحدد».</p></div><div className="card overflow-hidden"><div className="border-b border-slate-200 bg-slate-50 p-4"><h2 className="font-bold">صفحات المستند ({pages.length})</h2><p className="mt-1 text-xs text-slate-500">{sources.length} ملفات · {formatBytes(sources.reduce((total, source) => total + source.file.size, 0))}</p></div><div className="divide-y divide-slate-100">{pages.map((page, index) => <label key={page.id} className={`flex cursor-pointer items-center gap-3 p-4 transition-colors ${page.selected ? "bg-brand-50" : "hover:bg-slate-50"}`}><input type="checkbox" checked={page.selected} onChange={() => togglePage(page.id)} aria-label={`تحديد ${page.sourceName} صفحة ${page.page}`} /><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-xs font-extrabold text-red-700">{index + 1}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{page.sourceName}</span><span className="text-xs text-slate-500">الصفحة {page.page}</span></span></label>)}</div></div></>}</section>;
}
