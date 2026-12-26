/* المعاينات محلية من Blob ولا تحتاج إلى تحسين من الخادم. */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { recognize } from "tesseract.js";
import { imagesToPdf } from "@/lib/convert";
import { loadPdf, renderPageToCanvas } from "@/lib/pdfRender";
import { downloadBlob } from "@/lib/download";
import { useApp } from "@/context/AppContext";

type Scan = { id: string; file: File; url: string; width: number; height: number };

export default function CameraScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [scans, setScans] = useState<Scan[]>([]);
  const scansRef = useRef<Scan[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const { notify, setStatus, setProgress } = useApp();

  scansRef.current = scans;
  useEffect(() => () => { streamRef.current?.getTracks().forEach((track) => track.stop()); scansRef.current.forEach((scan) => URL.revokeObjectURL(scan.url)); }, []);

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) { notify("المتصفح لا يدعم الوصول إلى الكاميرا؛ استخدم رفع الصور", "error"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      streamRef.current = stream; if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); } setCameraOn(true); setStatus("الكاميرا جاهزة للفحص");
    } catch { notify("تعذّر تشغيل الكاميرا. تحقق من الإذن أو استخدم رفع الصور", "error"); }
  }

  function stopCamera() { streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null; setCameraOn(false); }

  async function capture() {
    const video = videoRef.current; if (!video || !video.videoWidth) { notify("شغّل الكاميرا أولاً", "error"); return; }
    const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight; canvas.getContext("2d")?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("تعذّر التقاط الصورة")), "image/jpeg", 0.92));
    const file = new File([blob], `scan-${Date.now()}.jpg`, { type: "image/jpeg" }); const scan = { id: crypto.randomUUID(), file, url: URL.createObjectURL(file), width: canvas.width, height: canvas.height };
    setScans((current) => [...current, scan]); setStatus(`تم التقاط الصفحة ${scans.length + 1}`);
  }

  async function addFiles(files: File[]) {
    const valid = files.filter((file) => file.type.startsWith("image/") || file.type === "application/pdf" || /\.pdf$/i.test(file.name));
    if (!valid.length) { notify("اختر صورة أو مستند PDF ممسوحًا", "error"); return; }
    setBusy(true);
    try {
      const added: Scan[] = [];
      for (const file of valid) {
        if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
          const pdf = await loadPdf(new Uint8Array(await file.arrayBuffer()));
          for (let page = 1; page <= pdf.numPages; page++) {
            const canvas = await renderPageToCanvas(pdf, page, 1.5);
            const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("تعذّر تحويل صفحة PDF إلى صورة")), "image/jpeg", 0.92));
            const imageFile = new File([blob], `${file.name}-page-${page}.jpg`, { type: "image/jpeg" });
            added.push({ id: crypto.randomUUID(), file: imageFile, url: URL.createObjectURL(imageFile), width: canvas.width, height: canvas.height });
          }
          await pdf.destroy();
        } else {
          const bitmap = await createImageBitmap(file);
          added.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), width: bitmap.width, height: bitmap.height }); bitmap.close();
        }
      }
      setScans((current) => [...current, ...added]); setStatus(`تم تجهيز ${added.length} صفحات للمسح الضوئي`);
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر تجهيز الملف للمسح الضوئي", "error"); }
    finally { setBusy(false); }
  }

  function remove(id: string) { setScans((current) => { const scan = current.find((item) => item.id === id); if (scan) URL.revokeObjectURL(scan.url); return current.filter((item) => item.id !== id); }); }

  async function makePdf() {
    if (!scans.length) return; setBusy(true); setProgress(0);
    try { const bytes = await imagesToPdf(await Promise.all(scans.map(async (scan) => ({ bytes: new Uint8Array(await scan.file.arrayBuffer()), width: scan.width, height: scan.height })))); downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "مستند-ممَسوح.pdf"); setStatus("اكتمل إنشاء PDF من الفحص"); notify("تم تحويل الصفحات الممسوحة إلى PDF", "success"); }
    catch (error) { notify(error instanceof Error ? error.message : "تعذّر إنشاء PDF", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  async function runOcr() {
    if (!scans.length) return; setBusy(true); setText(""); setProgress(0);
    try {
      const output: string[] = [];
      for (let index = 0; index < scans.length; index++) { setStatus(`قراءة الصفحة ${index + 1} من ${scans.length}`); const result = await recognize(scans[index].file, "ara+eng", { logger: (message) => { if (message.status === "recognizing text" && typeof message.progress === "number") setProgress((index + message.progress) / scans.length); } }); output.push(`--- الصفحة ${index + 1} ---\n${result.data.text.trim()}`); }
      setText(output.join("\n\n")); setStatus("اكتمل استخراج النص"); notify("تم استخراج النص من الصور بالكاميرا", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر تشغيل OCR؛ تحقق من اتصال المتصفح لتنزيل بيانات اللغة أول مرة", "error"); }
    finally { setBusy(false); setProgress(null); }
  }

  return <section className="space-y-4"><div className="card overflow-hidden"><div className="bg-gradient-to-l from-brand-50 to-white p-5"><h2 className="font-display text-lg font-extrabold">فحص المستند بالكاميرا</h2><p className="mt-2 text-sm leading-7 text-slate-500">التقط صفحات المستند بالكاميرا أو ارفع صورة/PDF ممسوحًا، ثم استخرج النص العربي والإنجليزي القابل للتحرير باستخدام OCR.</p></div><div className="p-5"><div className="overflow-hidden rounded-2xl bg-slate-950"><video ref={videoRef} className={`aspect-video w-full object-contain ${cameraOn ? "block" : "hidden"}`} playsInline muted /><div className={`p-10 text-center text-sm text-slate-400 ${cameraOn ? "hidden" : "block"}`}>اضغط تشغيل الكاميرا لبدء الفحص</div></div><div className="mt-4 flex flex-wrap gap-2"><button className="btn btn-primary" onClick={cameraOn ? capture : startCamera} disabled={busy}>{cameraOn ? "التقاط صفحة" : "تشغيل الكاميرا"}</button>{cameraOn && <button className="btn btn-ghost" onClick={stopCamera}>إيقاف الكاميرا</button>}<label className="btn btn-ghost cursor-pointer">رفع صور أو مستند PDF<input className="hidden" type="file" accept="image/*,.pdf" multiple onChange={(event) => { addFiles(Array.from(event.target.files || [])); event.target.value = ""; }} /></label></div><p className="mt-3 text-xs leading-6 text-slate-500">تُحفظ اللقطات داخل هذه الصفحة فقط. قد يحتاج OCR إلى تنزيل بيانات اللغة في أول استخدام.</p></div></div>{scans.length > 0 && <div className="card p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">الصفحات الملتقطة ({scans.length})</h2><p className="mt-1 text-xs text-slate-500">راجع اللقطات قبل التصدير</p></div><div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={busy} onClick={makePdf}>تحويل إلى PDF</button><button className="btn btn-accent" disabled={busy} onClick={runOcr}>استخراج النص OCR</button></div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{scans.map((scan, index) => <div className="overflow-hidden rounded-xl border border-slate-200" key={scan.id}><img src={scan.url} alt={`الصفحة ${index + 1}`} className="h-36 w-full bg-slate-100 object-contain" /><div className="flex items-center justify-between p-2"><span className="text-xs font-bold">صفحة {index + 1}</span><button className="text-xs font-bold text-red-600" onClick={() => remove(scan.id)}>حذف</button></div></div>)}</div>{text && <><label className="mt-5 block text-sm font-bold">النص المستخرج<textarea className="input mt-2 min-h-60 leading-7" dir="auto" value={text} onChange={(event) => setText(event.target.value)} /></label><button className="btn btn-ghost mt-3" onClick={() => downloadBlob(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }), "نص-ممسوح.txt")}>تنزيل النص TXT</button></>}</div>}</section>;
}
