"use client";

import { useState } from "react";
import JSZip from "jszip";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import ToolHeader from "../ToolHeader";
import FileDropzone from "../FileDropzone";
import { pdfToText } from "@/lib/convert";
import { parseExcelFile, type ParsedSheet } from "@/lib/excel";
import { downloadBlob, stripExtension } from "@/lib/download";
import { useApp } from "@/context/AppContext";

type Source = "pdf" | "excel" | "word";
type Target = "excel" | "word" | "pdf";

function textRows(text: string): string[][] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => line.split(/\t|\s{2,}|\|/).map((cell) => cell.trim())).filter((row) => row.length);
}

function htmlEscape(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function wordText(file: File): Promise<string> {
  if (/\.docx$/i.test(file.name)) {
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("ملف Word غير صالح أو لا يحتوي على مستند");
    return xml.replace(/<w:tab\s*\/?>(?=.)/g, "\t").replace(/<w:br\s*\/?>(?=.)/g, "\n").replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16))).trim();
  }
  const raw = await file.text();
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function htmlToPdf(title: string, body: string): Promise<Blob> {
  const host = document.createElement("div");
  host.dir = "rtl";
  host.style.cssText = "position:fixed;left:-100000px;top:0;width:794px;background:#fff;color:#111827;padding:48px;font-family:Tajawal,Tahoma,sans-serif;font-size:18px;line-height:1.8";
  host.innerHTML = `<h1 style="font-size:26px;margin:0 0 24px">${htmlEscape(title)}</h1>${body}`;
  document.body.appendChild(host);
  try {
    const canvas = await html2canvas(host, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const margin = 10; const width = pdf.internal.pageSize.getWidth() - margin * 2; const pageHeight = pdf.internal.pageSize.getHeight() - margin * 2; const imageHeight = canvas.height * width / canvas.width; const slice = Math.floor(canvas.height * pageHeight / imageHeight);
    for (let y = 0; y < canvas.height; y += slice) {
      if (y) pdf.addPage();
      const part = document.createElement("canvas"); part.width = canvas.width; part.height = Math.min(slice, canvas.height - y); part.getContext("2d")?.drawImage(canvas, 0, y, canvas.width, part.height, 0, 0, canvas.width, part.height);
      pdf.addImage(part.toDataURL("image/jpeg", 0.9), "JPEG", margin, margin, width, part.height * imageHeight / canvas.height);
    }
    return pdf.output("blob");
  } finally { host.remove(); }
}

function sheetsHtml(sheets: ParsedSheet[]) {
  return sheets.map((sheet) => `<h2 style="margin-top:24px">${htmlEscape(sheet.name)}</h2><table style="width:100%;border-collapse:collapse;margin-bottom:20px">${sheet.data.map((row) => `<tr>${row.map((cell) => `<td style="border:1px solid #cbd5e1;padding:6px;vertical-align:top">${htmlEscape(cell)}</td>`).join("")}</tr>`).join("")}</table>`).join("");
}

export default function OfficeConvert() {
  const [source, setSource] = useState<Source>("pdf");
  const [target, setTarget] = useState<Target>("excel");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const { notify, setStatus } = useApp();

  const accept = source === "pdf" ? ".pdf" : source === "excel" ? ".xlsx,.xls,.csv" : ".doc,.docx";
  function select(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setFile(picked); setStatus(`تم اختيار ${picked.name}`);
  }

  async function convert() {
    if (!file) return;
    setBusy(true);
    try {
      const base = stripExtension(file.name);
      if (source === "pdf") {
        const extracted = await pdfToText(new Uint8Array(await file.arrayBuffer()));
        if (target === "excel") {
          const rows = extracted.pages.flatMap((page, index) => [[`الصفحة ${index + 1}`], ...textRows(page), [""]]);
          const ws = XLSX.utils.aoa_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "PDF");
          downloadBlob(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${base}.xlsx`);
        } else if (target === "word") {
          const body = extracted.pages.map((page, index) => `<h2>الصفحة ${index + 1}</h2>${page.split(/\r?\n/).map((line) => `<p>${htmlEscape(line || " ")}</p>`).join("")}`).join("");
          downloadBlob(new Blob([`<!doctype html><html dir="rtl"><meta charset="utf-8"><body>${body}</body></html>`], { type: "application/msword" }), `${base}.doc`);
        } else notify("الملف بالفعل بصيغة PDF", "info");
      } else if (source === "excel") {
        const sheets = await parseExcelFile(file);
        if (target === "excel") notify("الملف بالفعل بصيغة Excel", "info");
        else if (target === "word") {
          const body = sheetsHtml(sheets); downloadBlob(new Blob([`<!doctype html><html dir="rtl"><meta charset="utf-8"><body>${body}</body></html>`], { type: "application/msword" }), `${base}.doc`);
        } else {
          const blob = await htmlToPdf(base, sheetsHtml(sheets)); downloadBlob(blob, `${base}.pdf`);
        }
      } else {
        const content = await wordText(file);
        if (target === "word") notify("الملف بالفعل بصيغة Word", "info");
        else if (target === "excel") {
          const rows = textRows(content); const ws = XLSX.utils.aoa_to_sheet(rows.length ? rows : [[content]]); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Word");
          downloadBlob(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${base}.xlsx`);
        } else {
          const body = content.split(/\r?\n/).map((line) => `<p>${htmlEscape(line || " ")}</p>`).join(""); const blob = await htmlToPdf(base, body); downloadBlob(blob, `${base}.pdf`);
        }
      }
      setStatus("اكتمل التحويل"); notify("تم إنشاء الملف الجديد", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر التحويل؛ راجع نوع الملف", "error"); }
    finally { setBusy(false); }
  }

  return <section className="space-y-4"><ToolHeader title="تحويل PDF وWord وExcel" description="حوّل المحتوى بين الصيغ المكتبية محليًا. التحويل النصي يحافظ على البيانات، بينما قد تحتاج الجداول والتنسيقات المعقدة إلى مراجعة." /><div className="card p-5"><div className="grid gap-4 md:grid-cols-2"><label className="text-sm font-bold">الصيغة الأصلية<select className="input mt-2" value={source} onChange={(event) => { setSource(event.target.value as Source); setFile(null); }}><option value="pdf">PDF</option><option value="excel">Excel / CSV</option><option value="word">Word</option></select></label><label className="text-sm font-bold">الصيغة المطلوبة<select className="input mt-2" value={target} onChange={(event) => setTarget(event.target.value as Target)}><option value="excel">Excel</option><option value="word">Word</option><option value="pdf">PDF</option></select></label></div><div className="mt-5">{file ? <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4"><span className="min-w-0 flex-1 truncate font-bold">{file.name}</span><button className="btn btn-ghost" onClick={() => setFile(null)}>تغيير الملف</button><button className="btn btn-primary" disabled={busy} onClick={convert}>{busy ? "جارٍ التحويل..." : "تحويل وتنزيل"}</button></div> : <FileDropzone accept={accept} onFiles={select} label={`اختر ملف ${source === "pdf" ? "PDF" : source === "excel" ? "Excel أو CSV" : "Word"}`} hint="تتم المعالجة داخل متصفحك ولا يتم رفع الملف." />}</div></div><div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900"><strong>ملاحظة:</strong> PDF إلى Excel وWord يستخرج النص المرئي فقط، وWord الناتج بصيغة DOC المتوافقة. راجع الجداول والتنسيقات قبل الاعتماد النهائي.</div></section>;
}
