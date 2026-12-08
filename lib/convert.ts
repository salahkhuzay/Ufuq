import { PDFDocument } from "pdf-lib";
import { loadPdf, renderPageToCanvas } from "./pdfRender";

/**
 * وحدة التحويل بين الصيغ:
 * - PDF إلى صور (PNG/JPG)
 * - PDF إلى نص قابل للتحرير
 * - صور إلى PDF
 */

export interface ConvertedImage {
  page: number;
  blob: Blob;
}

/**
 * تحويل كل صفحات PDF إلى صور
 * @param scale مقياس الدقة (1 عادية، 2 عالية، 3 فائقة)
 * @param onProgress استدعاء اختياري لتحديث نسبة التقدم
 */
export async function pdfToImages(
  bytes: Uint8Array,
  scale: number,
  format: "png" | "jpeg",
  onProgress?: (p: number) => void,
): Promise<ConvertedImage[]> {
  const pdf = await loadPdf(bytes);
  const results: ConvertedImage[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const canvas = await renderPageToCanvas(pdf, i, scale);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("تعذّر إنشاء الصورة"))),
        format === "png" ? "image/png" : "image/jpeg",
        0.92,
      );
    });
    results.push({ page: i, blob });
    onProgress?.(i / pdf.numPages);
  }
  await pdf.destroy();
  return results;
}

/**
 * استخراج النص من ملف PDF (نص كل صفحة على حدة).
 * ملاحظة: الملفات الممسوحة ضوئياً (صور) لا تحتوي على نص،
 * فيُرجع عدد أحرف قليل جداً — وتتولى الواجهة تنبيه المستخدم بذلك.
 */
export async function pdfToText(
  bytes: Uint8Array,
): Promise<{ pages: string[]; totalChars: number }> {
  const pdf = await loadPdf(bytes);
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    let text = "";
    let lastY: number | null = null;
    for (const item of tc.items) {
      if (!("str" in item)) continue;
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) text += "\n";
      text += item.str;
      text += item.hasEOL ? "\n" : " ";
      lastY = y;
    }
    pages.push(text.replace(/[ \t]+/g, " ").trim());
  }
  await pdf.destroy();
  return { pages, totalChars: pages.reduce((s, p) => s + p.length, 0) };
}

/** كشف صيغة الصورة من البايتات الأولى */
function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 2 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

/**
 * دمج مجموعة صور في ملف PDF — كل صورة صفحة بحجم A4
 * مع الحفاظ على نسبة الأبعاد وتوسيط الصورة
 */
export async function imagesToPdf(
  images: { bytes: Uint8Array; width: number; height: number }[],
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const A4_W = 595.28;
  const A4_H = 841.89;
  for (const img of images) {
    const embedded = isJpeg(img.bytes)
      ? await doc.embedJpg(img.bytes)
      : await doc.embedPng(img.bytes);
    const scale = Math.min(A4_W / img.width, A4_H / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    const page = doc.addPage([A4_W, A4_H]);
    page.drawImage(embedded, {
      x: (A4_W - w) / 2,
      y: (A4_H - h) / 2,
      width: w,
      height: h,
    });
  }
  return doc.save();
}
