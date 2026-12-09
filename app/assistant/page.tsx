import Link from "next/link";
import { IconArrowLeft, IconShield, IconSparkles } from "@/components/icons";
import AIWorkbench from "@/components/AIWorkbench";

export default function AssistantPage() {
  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-950 via-brand-900 to-brand-800 px-6 py-9 text-white md:px-10 md:py-11">
        <div className="relative z-10 max-w-3xl">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-violet-200 hover:text-white"><IconArrowLeft className="h-4 w-4" /> العودة إلى لوحة العمل</Link>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-400/20 text-violet-200"><IconSparkles className="h-6 w-6" /></div>
          <p className="mb-2 text-sm font-bold text-violet-200">مساعد أُفق الذكي</p>
          <h1 className="font-display text-3xl font-extrabold leading-relaxed md:text-4xl">اقتراحات أذكى،<br /><span className="text-violet-300">وتحكمك يبقى كاملاً.</span></h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-violet-100">حلّل ملفاً أو جزءاً من كودك، اطلب تحسيناً محدداً، ثم راجع الفرق قبل تطبيقه على النسخة المحلية.</p>
        </div>
        <div className="absolute -left-10 -top-12 h-56 w-56 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
      </section>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600"><IconShield className="h-5 w-5 text-teal-600" /><span>تُعرض ملفات PDF محلياً. يُرسل النص المستخرج للمزود الخارجي فقط عند طلب اقتراح بعد موافقتك. احفظ عملك قبل مغادرة الصفحة.</span></div>
      <AIWorkbench />
    </div>
  );
}
