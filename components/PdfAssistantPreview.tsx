"use client";

import { useEffect, useRef, useState } from "react";
import { loadPdf, renderPageToCanvas } from "@/lib/pdfRender";

/** يعرض صفحة PDF الأصلية داخل المتصفح، دون إرسال الملف للخادم. */
export default function PdfAssistantPreview({ bytes, name, pageCount }: { bytes: Uint8Array; name: string; pageCount: number }) {
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const target = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    async function render() {
      try {
        const pdf = await loadPdf(bytes);
        try {
          const canvas = await renderPageToCanvas(pdf, page, 1.4);
          if (!cancelled && target.current) {
            canvas.style.width = "100%";
            canvas.style.height = "auto";
            canvas.setAttribute("aria-label", `معاينة الصفحة ${page} من ${name}`);
            target.current.replaceChildren(canvas);
          }
        } finally { await pdf.destroy(); }
      } catch {
        if (!cancelled) setError("تعذّرت معاينة هذه الصفحة. جرّب ملفاً آخر.");
      } finally { if (!cancelled) setLoading(false); }
    }
    void render();
    return () => { cancelled = true; };
  }, [bytes, page, name]);

  return <section className="border-b border-slate-200 p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-bold">معاينة ملف PDF الأصلي</h2><p className="mt-1 text-xs text-slate-500">المعاينة لا تتغير بتعديل النص المستخرج.</p></div>
      <div className="flex items-center gap-2"><button className="btn btn-ghost" disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)}>السابقة</button><span className="text-sm">{page} / {pageCount}</span><button className="btn btn-ghost" disabled={page >= pageCount || loading} onClick={() => setPage(p => p + 1)}>التالية</button></div>
    </div>
    {loading && <p className="py-2 text-center text-sm text-slate-500">جارٍ تحميل الصفحة…</p>}
    {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="max-h-[70vh] overflow-auto rounded-xl bg-slate-200 p-4"><div ref={target} className="mx-auto max-w-2xl bg-white shadow" /></div>
  </section>;
}
