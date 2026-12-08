import * as XLSX from "xlsx";

/**
 * وحدة جداول البيانات: قراءة وكتابة ملفات Excel/CSV
 * تعتمد على مكتبة SheetJS وتعمل بالكامل داخل المتصفح
 */

export interface ParsedSheet {
  name: string;
  data: string[][];
}

/**
 * توحيد أبعاد الجدول: ملء الخلايا الناقصة وحذف الصفوف/الأعمدة
 * الفارغة تماماً من النهاية حتى لا تظهر خلايا زائدة
 */
function normalizeRect(data: string[][]): string[][] {
  let rows = data.map((r) => [...r]);
  while (rows.length > 1 && rows[rows.length - 1].every((c) => c === "")) rows.pop();
  const width = Math.max(1, ...rows.map((r) => r.length));
  rows = rows.map((r) => {
    while (r.length < width) r.push("");
    return r;
  });
  let lastCol = width - 1;
  while (lastCol > 0 && rows.every((r) => r[lastCol] === "")) lastCol--;
  rows = rows.map((r) => r.slice(0, lastCol + 1));
  return rows.length ? rows : [[""]];
}

/**
 * قراءة ملف Excel/CSV وإرجاع جميع أوراقه كجداول نصية
 * يدعم .xlsx و .xls و .csv
 */
export async function parseExcelFile(file: File): Promise<ParsedSheet[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  return wb.SheetNames.map((name) => {
    const ws = wb.Sheets[name];
    const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: "",
      raw: false,
    });
    const data = raw.map((row) =>
      row.map((c) => (c === null || c === undefined ? "" : String(c))),
    );
    return { name, data: normalizeRect(data) };
  });
}

/** بناء ملف XLSX من بيانات الجدول الحالية */
export function buildXlsxBlob(data: string[][], sheetName = "Sheet1"): Blob {
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = data[0].map(() => ({ wch: 20 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31) || "Sheet1");
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([out], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

/**
 * بناء نص CSV مع علامة BOM في البداية
 * حتى يعرض برنامج Excel الحروف العربية بشكل صحيح
 */
export function buildCsvText(data: string[][]): string {
  const escape = (v: string) =>
    /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  return "\uFEFF" + data.map((row) => row.map(escape).join(",")).join("\r\n");
}
