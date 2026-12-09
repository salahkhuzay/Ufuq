"use client";

import { ChangeEvent, useRef, useState } from "react";
import { IconCheck, IconCode, IconFilePlus, IconSparkles, IconUpload } from "./icons";
import { pdfToText } from "@/lib/convert";
import { downloadBlob, stripExtension } from "@/lib/download";
import PdfAssistantPreview from "./PdfAssistantPreview";

type Change = { startLine: number; endLine: number; replacement: string; reason: string };
type Result = { title: string; summary: string; changes: Change[] };
type PdfInfo = { bytes: Uint8Array; pageCount: number; name: string; id: string };
const MAX_SOURCE_LENGTH = 24000;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const starterCode = `function greet(name) {\n  return "مرحباً " + name;\n}\n\nconsole.log(greet("أفق"));`;
const textExtension = /\.(txt|md|csv|json|js|jsx|ts|tsx|css|html|xml|py|yml|yaml|sql|log)$/i;

/** يرفض الاقتراحات خارج حدود النص أو التي تتداخل فيما بينها. */
function validChanges(changes: Change[], source: string): boolean {
  const max = source.split("\n").length;
  const ordered = [...changes].sort((a, b) => a.startLine - b.startLine);
  return ordered.every((c, i) => Number.isInteger(c.startLine) && Number.isInteger(c.endLine) &&
    c.startLine >= 1 && c.endLine >= c.startLine && c.endLine <= max &&
    typeof c.replacement === "string" && typeof c.reason === "string" &&
    (i === 0 || ordered[i - 1].endLine < c.startLine));
}

/** يفتح PDF للمعاينة ويستخرج طبقته النصية محلياً للمراجعة. */
export default function AIWorkbench() {
  const [fileName, setFileName] = useState("example.js");
  const [source, setSource] = useState(starterCode);
  const [instruction, setInstruction] = useState("حسّن قابلية القراءة وأضف التحقق من الاسم الفارغ.");
  const [result, setResult] = useState<Result | null>(null);
  const [pdfInfo, setPdfInfo] = useState<PdfInfo | null>(null);
  const [warning, setWarning] = useState("");
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [example, setExample] = useState(true);
  const requestNumber = useRef(0);
  const lineCount = source ? source.split("\n").length : 0;

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > MAX_FILE_BYTES) { setError("الملف يتجاوز 20 م.ب؛ اختر ملفاً أصغر."); return; }
    if (!/\.pdf$/i.test(file.name) && !textExtension.test(file.name)) { setError("اختر ملف PDF أو ملفاً نصياً أو ملف كود مدعوماً. ملفات Word وExcel والصور غير مدعومة هنا."); return; }
    setReading(true);
    try {
      if (/\.pdf$/i.test(file.name)) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { pages, totalChars } = await pdfToText(bytes);
        const missing = pages.map((p, i) => p.trim().length < 10 ? i + 1 : null).filter((n): n is number => n !== null);
        const extracted = totalChars ? pages.map((p, i) => `--- الصفحة ${i + 1} ---\n${p || "[لا يوجد نص قابل للاستخراج]"}`).join("\n\n") : "";
        setPdfInfo({ bytes, pageCount: pages.length, name: file.name, id: crypto.randomUUID() });
        setSource(extracted);
        setWarning(missing.length
          ? `تنبيه: الصفحات ${missing.join("، ")} تحتوي نصاً قليلاً أو لا تحتوي نصاً. قد تكون ممسوحة ضوئياً وتحتاج OCR غير متاح هنا. لن يطّلع المساعد على محتوى الصور؛ راجع النص وترتيب العربية قبل الإرسال.`
          : "راجع النص المستخرج وترتيب العربية قبل الإرسال؛ قد يختلف عن المستند الأصلي. لن يرى المساعد الصور أو تخطيط PDF.");
      } else {
        const text = await file.text();
        if (text.includes("\u0000") || (text.match(/\uFFFD/g)?.length || 0) > Math.max(3, text.length * .01)) throw new Error("الملف ليس نصاً قابلاً للقراءة أو ترميزه غير مدعوم. استخدم UTF-8.");
        setPdfInfo(null);
        setSource(text);
        setWarning("");
      }
      requestNumber.current++;
      setFileName(file.name); setResult(null); setExample(false);
    } catch (e) { setError(e instanceof Error ? `تعذّر فتح الملف: ${e.message}` : "تعذّر فتح الملف. قد يكون تالفاً أو محمياً بكلمة مرور."); }
    finally { setReading(false); }
  }

  /** يرسل النص المعروض فقط بعد موافقة المستخدم، وليس PDF الأصلي. */
  async function suggest() {
    if (!window.confirm("سيُرسل النص الظاهر واسم الملف وتعليماتك إلى خادم أُفق ثم إلى مزود الذكاء الاصطناعي الخارجي. لا ترسل معلومات حساسة دون تصريح. هل تريد المتابعة؟")) return;
    setError(""); setResult(null); setLoading(true);
    const id = ++requestNumber.current;
    try {
      const response = await fetch("/api/ai/suggest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName, source, instruction }) });
      const payload = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(payload.error || "تعذر إنشاء الاقتراح.");
      if (!Array.isArray(payload.changes) || !validChanges(payload.changes, source)) throw new Error("الاقتراح يتضمن أسطراً غير صالحة أو متداخلة؛ لم يُطبّق أي تعديل. حاول مجدداً.");
      if (id === requestNumber.current) setResult(payload);
    } catch (e) { if (id === requestNumber.current) setError(e instanceof Error ? e.message : "تعذر إنشاء الاقتراح."); }
    finally { if (id === requestNumber.current) setLoading(false); }
  }

  /** يطبق الاقتراح على النص المحرر فقط بعد التحقق من نطاقاته. */
  function applyChanges() {
    if (!result?.changes.length || !validChanges(result.changes, source)) { setError("تعذّر تطبيق اقتراح غير صالح."); return; }
    const lines = source.split("\n");
    [...result.changes].sort((a, b) => b.startLine - a.startLine).forEach(c => lines.splice(c.startLine - 1, c.endLine - c.startLine + 1, c.replacement));
    setSource(lines.join("\n")); setResult(null);
  }

  return <div className="space-y-6">
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"><strong>الخصوصية:</strong> معاينة PDF واستخراج النص محليان. عند طلب اقتراح، يُرسل النص الظاهر واسم الملف والتعليمات إلى خادم أُفق ثم إلى مزود ذكاء اصطناعي خارجي. لا ترسل معلومات حساسة دون تصريح. لا يُرسل PDF الأصلي أو صوره في هذه النسخة.</div>
    <div className="card overflow-hidden border-brand-100">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-4">
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><IconCode className="h-5 w-5" /></span><div><p className="font-bold text-slate-800">ملف العمل {example && <span className="text-xs text-amber-700">— مثال تجريبي</span>}</p><p className="text-xs text-slate-500">{fileName} · {lineCount} أسطر</p></div></div>
        <label className={`btn btn-ghost ${loading || reading ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}><IconUpload className="h-4 w-4" /> {reading ? "جارٍ فتح الملف..." : "اختيار ملف"}<input type="file" className="hidden" disabled={loading || reading} accept=".pdf,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.css,.html,.xml,.py,.yml,.yaml,.sql,.log" onChange={readFile} /></label>
      </div>
      {pdfInfo && <PdfAssistantPreview key={pdfInfo.id} {...pdfInfo} />}
      {warning && <div className="mx-5 mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">{warning}</div>}
      <div className="grid lg:grid-cols-[1.15fr_.85fr]">
        <div className="border-b border-slate-100 p-5 lg:border-b-0 lg:border-l"><label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="source">{pdfInfo ? "النص المستخرج من PDF — قابل للتحرير" : "محتوى الملف"}</label><textarea id="source" value={source} disabled={loading || reading} onChange={e => { setSource(e.target.value); setResult(null); }} className="code-input min-h-[330px]" spellCheck={false} dir={pdfInfo ? "auto" : "ltr"} placeholder={pdfInfo ? "لم يُعثر على نص قابل للاستخراج. قد تحتاج الصفحات إلى OCR." : "اكتب أو الصق نصاً هنا"} /><p className="mt-2 text-xs leading-6 text-slate-500">{pdfInfo ? "التغييرات هنا على النص فقط، وليس على PDF الأصلي. يمكن تنزيلها كملف TXT." : "تطبيق الاقتراح يغيّر النص هنا فقط، وليس الملف الأصلي."} الحد الأقصى للإرسال ٢٤٬٠٠٠ حرف؛ الحالي {source.length}.</p><button className="btn btn-ghost mt-3" disabled={!source || loading} onClick={() => downloadBlob(new Blob([source], {type:"text/plain;charset=utf-8"}), `${stripExtension(fileName)}-معدل.txt`)}>تنزيل النص TXT</button></div>
        <div className="bg-gradient-to-b from-violet-50/70 to-white p-5"><div className="mb-4 flex items-center gap-2 text-violet-800"><IconSparkles className="h-5 w-5" /><h2 className="font-display font-extrabold">ماذا تريد تحسينه؟</h2></div><textarea value={instruction} disabled={loading || reading} onChange={e => {setInstruction(e.target.value); setResult(null);}} className="input min-h-[170px] resize-none bg-white leading-7" placeholder="مثال: دقق النص لغوياً..." /><button className="btn mt-4 w-full bg-violet-700 py-3 text-white hover:bg-violet-800" onClick={suggest} disabled={loading || reading || !source.trim() || !instruction.trim() || source.length > MAX_SOURCE_LENGTH}><IconSparkles className="h-4 w-4" /> {loading ? "يحلل النص..." : "إنشاء اقتراح"}</button><p className="mt-3 text-xs leading-6 text-slate-500">ستظهر التغييرات للمراجعة قبل تطبيقها على النص، ويجب تنزيلها لحفظها.</p></div>
      </div>
    </div>
    {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}
    {result && <section className="card overflow-hidden"><div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-5"><div><div className="mb-2 flex items-center gap-2 text-emerald-700"><IconCheck className="h-5 w-5" /><span className="text-xs font-extrabold">اقتراح جاهز للمراجعة</span></div><h2 className="font-display text-xl font-extrabold">{result.title}</h2><p className="mt-2 text-sm leading-7 text-slate-500">{result.summary}</p></div><button onClick={applyChanges} disabled={!result.changes.length} className="btn btn-accent">تطبيق على النص</button></div><div className="space-y-3 p-5">{result.changes.length === 0 ? <p className="text-sm">لا توجد تغييرات مقترحة.</p> : result.changes.map((c, i) => <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><p className="mb-2 text-sm font-bold">الأسطر {c.startLine}–{c.endLine} · {c.reason}</p><p className="mb-1 text-xs text-slate-500">النص الأصلي</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-200 p-3 text-sm" dir="auto">{source.split("\n").slice(c.startLine - 1, c.endLine).join("\n")}</pre><p className="mb-1 mt-3 text-xs text-slate-500">النص المقترح</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3 text-sm text-emerald-300" dir="auto">{c.replacement}</pre></div>)}</div></section>}
    <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-4 text-sm leading-7 text-teal-900"><IconFilePlus className="mt-1 h-5 w-5 shrink-0 text-teal-700" /><p>احتفظ بالملف الأصلي وراجع النص المستخرج والاقتراح قبل حفظ نسخة جديدة.</p></div>
  </div>;
}
