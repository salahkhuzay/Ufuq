"use client";

import { ChangeEvent, useMemo, useState } from "react";
import { IconCheck, IconCode, IconFilePlus, IconSparkles, IconUpload } from "./icons";

type Change = { startLine: number; endLine: number; replacement: string; reason: string };
type Result = { title: string; summary: string; changes: Change[] };

const starterCode = `function greet(name) {
  return "مرحباً " + name;
}

console.log(greet("أفق"));`;

export default function AIWorkbench() {
  const [fileName, setFileName] = useState("example.js");
  const [source, setSource] = useState(starterCode);
  const [instruction, setInstruction] = useState("حسّن قابلية القراءة وأضف التحقق من الاسم الفارغ.");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lineCount = useMemo(() => source ? source.split("\n").length : 0, [source]);

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setSource(await file.text());
    setResult(null);
    setError("");
  }

  async function suggest() {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName, source, instruction }),
      });
      const payload = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(payload.error || "تعذر إنشاء الاقتراح.");
      setResult(payload);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "تعذر إنشاء الاقتراح.");
    } finally {
      setLoading(false);
    }
  }

  function applyChanges() {
    if (!result?.changes.length) return;
    const lines = source.split("\n");
    [...result.changes].sort((a, b) => b.startLine - a.startLine).forEach((change) => {
      lines.splice(change.startLine - 1, change.endLine - change.startLine + 1, change.replacement);
    });
    setSource(lines.join("\n"));
    setResult(null);
  }

  return (
    <div className="space-y-6">
      <div className="card overflow-hidden border-brand-100">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><IconCode className="h-5 w-5" /></span>
            <div><p className="font-bold text-slate-800">ملف العمل</p><p className="text-xs text-slate-500">{fileName} · {lineCount} أسطر</p></div>
          </div>
          <label className="btn btn-ghost cursor-pointer"><IconUpload className="h-4 w-4" /> تحميل ملف<input type="file" className="hidden" onChange={readFile} /></label>
        </div>
        <div className="grid lg:grid-cols-[1.15fr_.85fr]">
          <div className="border-b border-slate-100 p-5 lg:border-b-0 lg:border-l">
            <label className="mb-2 block text-sm font-bold text-slate-700" htmlFor="source">محتوى الملف</label>
            <textarea id="source" value={source} onChange={(event) => { setSource(event.target.value); setResult(null); }} className="code-input min-h-[330px]" spellCheck={false} dir="ltr" />
          </div>
          <div className="bg-gradient-to-b from-violet-50/70 to-white p-5">
            <div className="mb-4 flex items-center gap-2 text-violet-800"><IconSparkles className="h-5 w-5" /><h2 className="font-display font-extrabold">ماذا تريد تحسينه؟</h2></div>
            <textarea value={instruction} onChange={(event) => setInstruction(event.target.value)} className="input min-h-[170px] resize-none bg-white leading-7" placeholder="مثال: أصلح الخطأ، حسّن الأداء، أو أضف تعليقات عربية..." />
            <button className="btn mt-4 w-full bg-violet-700 py-3 text-white hover:bg-violet-800" onClick={suggest} disabled={loading || !source.trim() || !instruction.trim()}>
              <IconSparkles className="h-4 w-4" /> {loading ? "يحلل الملف..." : "إنشاء اقتراح آمن"}
            </button>
            <p className="mt-3 text-xs leading-6 text-slate-500">ستظهر التغييرات للمراجعة أولاً. لا يتم تعديل ملفك إلا بعد ضغطك على زر التطبيق.</p>
          </div>
        </div>
      </div>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}

      {result && <section className="card overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-5">
          <div><div className="mb-2 flex items-center gap-2 text-emerald-700"><IconCheck className="h-5 w-5" /><span className="text-xs font-extrabold">اقتراح جاهز للمراجعة</span></div><h2 className="font-display text-xl font-extrabold">{result.title}</h2><p className="mt-2 text-sm leading-7 text-slate-500">{result.summary}</p></div>
          <button onClick={applyChanges} disabled={!result.changes.length} className="btn btn-accent"><IconCheck className="h-4 w-4" /> تطبيق محلي</button>
        </div>
        <div className="space-y-3 p-5">
          {result.changes.length === 0 ? <p className="rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-800">لم يجد المساعد تعديلات ضرورية وفق تعليماتك.</p> : result.changes.map((change, index) => <div key={`${change.startLine}-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-extrabold text-amber-800">الأسطر {change.startLine}–{change.endLine}</span><span className="text-xs text-slate-500">{change.reason}</span></div><pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-left text-xs leading-6 text-emerald-300" dir="ltr">{change.replacement}</pre></div>)}
        </div>
      </section>}

      <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-4 text-sm leading-7 text-teal-900"><IconFilePlus className="mt-1 h-5 w-5 shrink-0 text-teal-700" /><p><strong>فكرة أفق:</strong> استخدم الأداة لمراجعة ملفات الإعداد، مكونات React، أو نصوص المستندات. احتفظ بنسخة قبل تطبيق أي اقتراح.</p></div>
    </div>
  );
}
