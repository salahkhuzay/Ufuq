"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import ToolHeader from "../ToolHeader";
import FileDropzone from "../FileDropzone";
import { loadPdf, renderPageToCanvas } from "@/lib/pdfRender";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/download";
import { useApp } from "@/context/AppContext";

export default function Compressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.65);
  const [scale, setScale] = useState(1.25);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; size: number } | null>(null);
  const { notify, setStatus, setProgress } = useApp();

  function select(files: File[]) {
    const picked = files[0];
    if (!picked || (!picked.type.startsWith("image/") && picked.type !== "application/pdf" && !/\.(pdf|png|jpe?g|webp)$/i.test(picked.name))) { notify("اختر PDF أو صورة", "error"); return; }
    setFile(picked); setResult(null); setStatus(`تم اختيار ${picked.name}`);
  }

  async function compressImage() {
    if (!file) return;
    const bitmap = await createImageBitmap(file); const canvas = document.createElement("canvas");
    const factor = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height)); canvas.width = Math.max(1, Math.round(bitmap.width * factor)); canvas.height = Math.max(1, Math.round(bitmap.height * factor));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("تعذّر ضغط الصورة")), "image/jpeg", quality));
    return { blob, name: `${stripExtension(file.name)}-مضغوط.jpg` };
  }

  async function compressPdf() {
    if (!file) return;
    const pdf = await loadPdf(new Uint8Array(await file.arrayBuffer())); const out = await PDFDocument.create();
    for (let page = 1; page <= pdf.numPages; page++) {
      setStatus(`ضغط الصفحة ${page} من ${pdf.numPages}`); const canvas = await renderPageToCanvas(pdf, page, scale);
      const jpeg = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("تعذّر ضغط صفحة PDF")), "image/jpeg", quality));
      const image = await out.embedJpg(await jpeg.arrayBuffer()); const pageOut = out.addPage([canvas.width / 2, canvas.height / 2]); pageOut.drawImage(image, { x: 0, y: 0, width: canvas.width / 2, height: canvas.height / 2 }); setProgress(page / pdf.numPages);
    }
    await pdf.destroy(); return { blob: new Blob([new Uint8Array(await out.save())], { type: "application/pdf" }), name: `${stripExtension(file.name)}-مضغوط.pdf` };
  }

  async function compress() {
    if (!file) return;
    setBusy(true); setProgress(0);
    try {
      const output = file.type === "application/pdf" || /\.pdf$/i.test(file.name) ? await compressPdf() : await compressImage();
      if (!output) throw new Error("تعذّر إنشاء الملف المضغوط");
      setResult({ blob: output.blob, size: output.blob.size }); downloadBlob(output.blob, output.name); setStatus("اكتمل الضغط"); notify(`تم الضغط: ${formatBytes(file.size)} ← ${formatBytes(output.blob.size)}`, "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر ضغط الملف", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  return <section className="space-y-4"><ToolHeader title="ضغط الملفات" description="قلّل حجم الصور وملفات PDF محليًا مع الحفاظ على نسخة الملف الأصلي." /><div className="card p-5">{!file ? <FileDropzone accept=".pdf,image/png,image/jpeg,image/webp" onFiles={select} label="اختر PDF أو صورة لضغطها" hint="يدعم PDF وPNG وJPG وWebP. لا يتم رفع ملفاتك." /> : <><div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4"><div className="min-w-0 flex-1"><p className="truncate font-bold">{file.name}</p><p className="mt-1 text-xs text-slate-500">الحجم الأصلي: {formatBytes(file.size)}</p></div><button className="btn btn-ghost" onClick={() => { setFile(null); setResult(null); }}>تغيير الملف</button></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">جودة الضغط: {Math.round(quality * 100)}%<input className="mt-4 w-full" type="range" min="0.35" max="0.9" step="0.05" value={quality} onChange={(event) => setQuality(Number(event.target.value))} /></label>{/\.pdf$/i.test(file.name) && <label className="text-sm font-bold">دقة PDF<select className="input mt-2" value={scale} onChange={(event) => setScale(Number(event.target.value))}><option value="0.85">منخفضة — أصغر حجم</option><option value="1.25">متوازنة</option><option value="1.75">جيدة — حجم أكبر</option></select></label>}</div><button className="btn btn-primary mt-5" disabled={busy} onClick={compress}>{busy ? "جارٍ الضغط..." : "ضغط وتنزيل الملف"}</button>{result && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">الحجم الناتج: {formatBytes(result.size)}. احتفظ بالنسخة الأصلية للمقارنة.</p>}</>}</div><div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900"><strong>تنبيه:</strong> ضغط PDF يحوّل الصفحات إلى صور JPEG، لذلك قد يفقد النص القابل للبحث وبعض البيانات الداخلية. استخدمه للمشاركة والأرشفة المرئية، واحتفظ بالأصل.</div></section>;
}
