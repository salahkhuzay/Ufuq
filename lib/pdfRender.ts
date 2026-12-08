import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";

/**
 * وحدة عرض ملفات PDF باستخدام pdf.js
 * - تُهيّأ العاملة (Worker) عند أول استخدام فقط لتجنب مشاكل SSR
 * - جميع الدوال تُستدعى من الواجهة (Client) فقط
 */

let workerConfigured = false;

/** تهيئة عامل pdf.js مرة واحدة */
function ensurePdfWorker(): void {
  if (workerConfigured) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  workerConfigured = true;
}

/** تحميل ملف PDF من بايتاته وإرجاع كائن المستند */
export async function loadPdf(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  ensurePdfWorker();
  // نسخة مستقلة لأن pdf.js قد ينقل ملكية المخزن المؤقت
  const data = new Uint8Array(bytes);
  const task = pdfjsLib.getDocument({ data });
  return task.promise;
}

/**
 * رسم صفحة واحدة من PDF على Canvas وإرجاعه
 * @param scale مقياس الرسم (1 = حجم النقطة الحقيقي، 2 = دقة أعلى)
 * @param rotation التدوير الإضافي بالدرجات (اختياري)
 */
export async function renderPageToCanvas(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  rotation?: number,
): Promise<HTMLCanvasElement> {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale, rotation });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas غير مدعوم في هذا المتصفح");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas;
}
