/* المعاينات محلية من Canvas/Blob وليست صوراً تحتاج إلى تحسين من الخادم. */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import ToolHeader from "../ToolHeader";
import FileDropzone from "../FileDropzone";
import OfficeConvert from "./OfficeConvert";
import Compressor from "./Compressor";
import PdfOrganizer from "./PdfOrganizer";
import CameraScanner from "./CameraScanner";
import { imagesToPdf, pdfToText } from "@/lib/convert";
import { loadPdf, renderPageToCanvas } from "@/lib/pdfRender";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/download";
import { useApp } from "@/context/AppContext";
import { IconArrowDown, IconArrowUp, IconCheck, IconFilePlus, IconTrash, IconUpload } from "../icons";

type Operation = "pdf-images" | "images-pdf" | "text" | "office" | "compress" | "organize" | "camera";
type Result = { page: number; blob: Blob; url: string };
type ImageItem = { id: string; file: File; url: string; width: number; height: number };

/** تحويل PDF والصور محلياً داخل المتصفح دون رفع الملفات. */
export default function ConvertTool() {
  const [operation, setOperation] = useState<Operation>("images-pdf");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [imageItems, setImageItems] = useState<ImageItem[]>([]);
  const [format, setFormat] = useState<"png" | "jpeg">("jpeg");
  const [scale, setScale] = useState(1.5);
  const [quality, setQuality] = useState(0.8);
  const [results, setResults] = useState<Result[]>([]);
  const [text, setText] = useState("");
  const [warning, setWarning] = useState("");
  const [busy, setBusy] = useState(false);
  const { notify, setStatus, setProgress } = useApp();
  const imageItemsRef = useRef<ImageItem[]>([]);
  const resultsRef = useRef<Result[]>([]);

  imageItemsRef.current = imageItems;
  resultsRef.current = results;

  useEffect(() => () => {
    resultsRef.current.forEach((result) => URL.revokeObjectURL(result.url));
    imageItemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  function clearPdf() {
    results.forEach((result) => URL.revokeObjectURL(result.url));
    setResults([]); setText(""); setWarning(""); setPdfFile(null);
  }

  function openPdf(files: File[]) {
    const file = files[0];
    if (!file || !file.name.toLowerCase().endsWith(".pdf")) { notify("اختر ملف PDF", "error"); return; }
    clearPdf(); setPdfFile(file); setOperation("pdf-images"); setStatus(`تم اختيار ${file.name}`);
  }

  async function addImages(files: File[]) {
    const valid = files.filter((file) => file.type.startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(file.name));
    if (!valid.length) { notify("اختر صوراً بصيغة PNG أو JPG أو WebP", "error"); return; }
    setBusy(true);
    try {
      const items = await Promise.all(valid.map(async (file, index) => {
        const bitmap = await createImageBitmap(file);
        const item = { id: `${file.name}-${file.lastModified}-${index}`, file, url: URL.createObjectURL(file), width: bitmap.width, height: bitmap.height };
        bitmap.close(); return item;
      }));
      setImageItems((current) => [...current, ...items]); setOperation("images-pdf"); setStatus(`تمت إضافة ${items.length} صورة`);
    } catch { notify("تعذّر قراءة إحدى الصور", "error"); }
    finally { setBusy(false); }
  }

  function removeImage(id: string) {
    setImageItems((current) => { const item = current.find((entry) => entry.id === id); if (item) URL.revokeObjectURL(item.url); return current.filter((entry) => entry.id !== id); });
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImageItems((current) => { const target = index + direction; if (target < 0 || target >= current.length) return current; const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next; });
  }

  async function createPdfFromImages() {
    if (!imageItems.length) return;
    setBusy(true); setProgress(0); setStatus("تجهيز الصور لإنشاء PDF");
    try {
      const images = await Promise.all(imageItems.map(async (item) => {
        if (item.file.type !== "image/webp") return { bytes: new Uint8Array(await item.file.arrayBuffer()), width: item.width, height: item.height };
        const bitmap = await createImageBitmap(item.file);
        const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height;
        canvas.getContext("2d")?.drawImage(bitmap, 0, 0); bitmap.close();
        const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("تعذّر تجهيز صورة WebP")), "image/png"));
        return { bytes: new Uint8Array(await png.arrayBuffer()), width: item.width, height: item.height };
      }));
      const bytes = await imagesToPdf(images);
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "صور-مجمعة.pdf"); setProgress(1); setStatus("اكتمل إنشاء PDF"); notify(`تم دمج ${imageItems.length} صور في ملف PDF`, "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر إنشاء PDF", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  async function convertImages() {
    if (!pdfFile) return;
    setBusy(true); setProgress(0); results.forEach((result) => URL.revokeObjectURL(result.url)); setResults([]);
    const list: Result[] = [];
    try {
      const pdf = await loadPdf(new Uint8Array(await pdfFile.arrayBuffer()));
      for (let page = 1; page <= pdf.numPages; page++) {
        setStatus(`تحويل الصفحة ${page} من ${pdf.numPages}`); const canvas = await renderPageToCanvas(pdf, page, scale);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("تعذّر إنشاء الصورة")), format === "png" ? "image/png" : "image/jpeg", quality));
        list.push({ page, blob, url: URL.createObjectURL(blob) }); setProgress(page / pdf.numPages);
      }
      await pdf.destroy(); setResults(list); setStatus("اكتمل تحويل الصور"); notify("تم تحويل صفحات PDF إلى صور", "success");
    } catch (error) { list.forEach((result) => URL.revokeObjectURL(result.url)); notify(error instanceof Error ? error.message : "تعذّر التحويل", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  async function zipResults() {
    const zip = new JSZip(); results.forEach((result) => zip.file(`page-${result.page}.${result.blob.type === "image/jpeg" ? "jpg" : "png"}`, result.blob));
    downloadBlob(await zip.generateAsync({ type: "blob" }), `${stripExtension(pdfFile?.name || "document")}-صور.zip`);
  }

  async function extractText() {
    if (!pdfFile) return;
    setBusy(true); setText(""); setWarning("");
    try {
      setStatus("جارٍ استخراج النص"); const { pages, totalChars } = await pdfToText(new Uint8Array(await pdfFile.arrayBuffer()));
      const empty = pages.map((page, index) => page.trim().length < 10 ? index + 1 : null).filter((page): page is number => page !== null);
      if (empty.length) setWarning(`الصفحات ذات النص القليل أو غير الموجود: ${empty.join("، ")}. قد تكون ممسوحة ضوئياً وتحتاج إلى OCR خارجي؛ راجع ترتيب العربية.`);
      else setWarning("راجع ترتيب النص العربي وتنسيقه؛ قد تختلف نتيجة الاستخراج عن المستند الأصلي.");
      if (totalChars) setText(pages.map((page, index) => `--- الصفحة ${index + 1} ---\n${page || "[لا يوجد نص قابل للاستخراج]"}\n`).join("\n")); else notify("لم يُعثر على نص قابل للاستخراج؛ قد يحتاج الملف إلى OCR", "info");
      setStatus("اكتمل فحص النص");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر استخراج النص", "error"); }
    finally { setBusy(false); }
  }

  const operationTabs = [{ id: "camera" as const, label: "الفحص بالكاميرا" }, { id: "images-pdf" as const, label: "صور إلى PDF" }, { id: "organize" as const, label: "دمج وتقسيم PDF" }, { id: "office" as const, label: "PDF · Word · Excel" }, { id: "compress" as const, label: "ضغط الملفات" }, { id: "pdf-images" as const, label: "PDF إلى صور" }, { id: "text" as const, label: "استخراج النص" }];

  return <>
    <ToolHeader title="التحويل والمشاركة" description="حوّل الصور إلى PDF، أو استخرج صفحات PDF كصور ونصوص، وكل ذلك داخل متصفحك." />
    <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">{operationTabs.map((tab) => <button key={tab.id} className={`tool-btn flex-1 justify-center ${operation === tab.id ? "tool-btn-active" : "tool-btn-idle"}`} onClick={() => setOperation(tab.id)}>{operation === tab.id && <IconCheck className="h-4 w-4" />}{tab.label}</button>)}</div>

    {operation === "images-pdf" ? <section className="space-y-4">
      <div className="card overflow-hidden border-red-100"><div className="bg-gradient-to-l from-red-50 to-white p-5"><div className="mb-2 flex items-center gap-2 text-red-700"><IconFilePlus className="h-5 w-5" /><h2 className="font-display text-lg font-extrabold">حوّل صورك إلى ملف PDF</h2></div><p className="text-sm leading-7 text-slate-500">اختر صورًا متعددة، رتّبها كما تريد، ثم أنشئ ملف PDF واحدًا جاهزًا للمشاركة.</p></div><div className="p-5"><label className="btn btn-primary cursor-pointer"><IconUpload className="h-4 w-4" /> إضافة صور<input className="hidden" type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(event) => { addImages(Array.from(event.target.files || [])); event.target.value = ""; }} /></label><p className="mt-3 text-xs leading-6 text-slate-500">يدعم PNG وJPG وWebP. تتم المعالجة محليًا ولا تُرفع الصور إلى خادم.</p></div></div>
      {imageItems.length > 0 ? <div className="card p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display font-extrabold">ترتيب الصفحات</h2><p className="mt-1 text-xs text-slate-500">{imageItems.length} صور · ستصبح كل صورة صفحة في PDF</p></div><button className="btn btn-accent" onClick={createPdfFromImages} disabled={busy}>{busy ? "جارٍ الإنشاء..." : "إنشاء PDF وتنزيله"}</button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{imageItems.map((item, index) => <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50" key={item.id}><div className="relative flex h-48 items-center justify-center bg-slate-200 p-3"><img src={item.url} alt={`الصورة ${index + 1}`} className="max-h-full max-w-full object-contain" /><span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/75 text-xs font-extrabold text-white">{index + 1}</span></div><div className="flex items-center gap-2 p-3"><p className="min-w-0 flex-1 truncate text-xs font-bold text-slate-700">{item.file.name}</p><button className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800" onClick={() => moveImage(index, -1)} disabled={index === 0} aria-label="تحريك إلى الأعلى"><IconArrowUp className="h-4 w-4" /></button><button className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800" onClick={() => moveImage(index, 1)} disabled={index === imageItems.length - 1} aria-label="تحريك إلى الأسفل"><IconArrowDown className="h-4 w-4" /></button><button className="rounded-lg p-1.5 text-red-400 hover:bg-red-50" onClick={() => removeImage(item.id)} aria-label="حذف الصورة"><IconTrash className="h-4 w-4" /></button></div></div>)}</div><button className="btn btn-ghost mt-4" onClick={() => imageItems.forEach((item) => removeImage(item.id))}>مسح الصور</button></div> : <FileDropzone accept="image/png,image/jpeg,image/webp" multiple onFiles={addImages} label="اسحب الصور هنا أو اضغط للاختيار" hint="يمكنك إضافة عدة صور وترتيبها قبل إنشاء PDF." />}
    </section> : operation === "camera" ? <CameraScanner /> : operation === "organize" ? <PdfOrganizer /> : operation === "office" ? <OfficeConvert /> : operation === "compress" ? <Compressor /> : <>{!pdfFile ? <FileDropzone accept=".pdf" onFiles={openPdf} label="اختر ملف PDF للبدء" hint="تتم المعالجة داخل متصفحك؛ الملفات الكبيرة قد تحتاج وقتاً وذاكرة إضافية." /> : <><div className="card mb-4 flex flex-wrap items-center gap-3 p-4"><div className="me-auto min-w-0"><p className="truncate font-bold">{pdfFile.name}</p><p className="mt-1 text-xs text-slate-500">{formatBytes(pdfFile.size)} · ملف PDF</p></div><label className="btn btn-ghost">تغيير الملف<input className="hidden" type="file" accept=".pdf" onChange={(event) => { if (event.target.files?.length) openPdf(Array.from(event.target.files)); event.target.value = ""; }} /></label></div>{operation === "pdf-images" ? <div className="space-y-4"><div className="card p-5"><h2 className="mb-4 font-display text-lg font-bold">إعدادات الصور</h2><div className="grid gap-4 sm:grid-cols-3"><label className="text-sm font-bold">الصيغة<select className="input mt-2" value={format} onChange={(event) => setFormat(event.target.value as "png" | "jpeg")}><option value="jpeg">JPG — حجم أصغر</option><option value="png">PNG — جودة بلا فقد</option></select></label><label className="text-sm font-bold">دقة الصورة<select className="input mt-2" value={scale} onChange={(event) => setScale(Number(event.target.value))}><option value="1">مناسبة للمشاركة</option><option value="1.5">متوازنة</option><option value="2">عالية</option><option value="3">فائقة</option></select></label><label className="text-sm font-bold">جودة JPG: {Math.round(quality * 100)}%<input type="range" className="mt-4 w-full" min="0.4" max="1" step="0.05" value={quality} disabled={format === "png"} onChange={(event) => setQuality(Number(event.target.value))} /></label></div><button disabled={busy} className="btn btn-primary mt-5" onClick={convertImages}>{busy ? "جارٍ التحويل..." : "تحويل الصفحات"}</button></div>{results.length > 0 && <div className="card p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">الصور الناتجة ({results.length})</h2><button className="btn btn-ghost" onClick={zipResults}>تنزيل الكل ZIP</button></div><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{results.map((result) => <div className="overflow-hidden rounded-xl border border-slate-200" key={result.page}><img src={result.url} alt={`الصفحة ${result.page}`} className="h-40 w-full bg-slate-100 object-contain" /><div className="p-3"><p className="text-sm font-bold">صفحة {result.page}</p><p className="my-1 text-xs text-slate-500">{formatBytes(result.blob.size)}</p><button className="text-xs font-bold text-brand-700" onClick={() => downloadBlob(result.blob, `page-${result.page}.${result.blob.type === "image/png" ? "png" : "jpg"}`)}>تنزيل الصورة ↓</button></div></div>)}</div></div>}</div> : <div className="card p-5"><h2 className="font-display text-lg font-bold">استخراج النص من PDF</h2><p className="mt-2 text-sm leading-7 text-slate-500">يعمل مع المستندات التي تحتوي على طبقة نصية. الصور الممسوحة تحتاج إلى OCR، وهو غير متاح حاليًا.</p><button disabled={busy} className="btn btn-primary mt-4" onClick={extractText}>{busy ? "جارٍ الاستخراج..." : "فحص واستخراج النص"}</button>{warning && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">{warning}</div>}{text && <><label className="mt-4 block text-sm font-bold">النص المستخرج — قابل للتحرير<textarea className="input mt-2 min-h-80 leading-7" dir="auto" value={text} onChange={(event) => setText(event.target.value)} /></label><button className="btn btn-ghost mt-3" onClick={() => downloadBlob(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }), `${stripExtension(pdfFile.name)}.txt`)}>تنزيل النص TXT</button></>}</div>}</>}</>}
  </>;
}
