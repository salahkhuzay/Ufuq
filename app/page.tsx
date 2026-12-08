import Link from "next/link";
import { IconArrowLeft, IconCheck, IconCode, IconFileText, IconImage, IconLandmark, IconShield, IconSparkles, IconTable } from "@/components/icons";

const tools = [
  { href: "/tables", title: "جداول البيانات", desc: "أنشئ الجداول وعدّل الخلايا وصدّرها بسهولة.", icon: IconTable, tone: "emerald", meta: "تنظيم البيانات" },
  { href: "/pdf", title: "محرر PDF", desc: "أضف النصوص والأختام ونظّم صفحات مستنداتك.", icon: IconFileText, tone: "blue", meta: "تحرير المستندات" },
  { href: "/convert", title: "التحويل", desc: "حوّل ملفات PDF إلى صور أو نصوص قابلة للتحرير.", icon: IconImage, tone: "amber", meta: "تغيير الصيغة" },
  { href: "/assistant", title: "المساعد الذكي", desc: "راجع ملفك واقترح تحسينات قبل تطبيقها محلياً.", icon: IconSparkles, tone: "violet", meta: "اقتراحات آمنة" },
];

const toneClasses = {
  emerald: "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white",
  blue: "bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white",
  amber: "bg-amber-50 text-amber-700 group-hover:bg-amber-500 group-hover:text-white",
  violet: "bg-violet-50 text-violet-700 group-hover:bg-violet-600 group-hover:text-white",
};

export default function Home() {
  return <div className="space-y-8">
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-950 via-brand-900 to-teal-900 px-6 py-10 text-white shadow-xl shadow-brand-900/10 md:px-12 md:py-14">
      <div className="relative z-10 max-w-2xl"><span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-teal-100"><span className="h-2 w-2 animate-pulse rounded-full bg-teal-300" /> مساحة عمل محلية وذكية</span><h1 className="font-display text-3xl font-extrabold leading-[1.65] md:text-5xl">أنجز أعمالك،<br /><span className="bg-gradient-to-l from-amber-200 to-teal-200 bg-clip-text text-transparent">بطريقة أذكى.</span></h1><p className="mt-4 max-w-xl text-sm leading-8 text-brand-100 md:text-base">أدوات عربية بسيطة لتحرير الجداول وملفات PDF، مع مساعد ذكي يقترح التحسينات ويترك قرار التطبيق بين يديك.</p><div className="mt-7 flex flex-wrap gap-3"><Link className="btn bg-white text-brand-900 hover:bg-brand-50" href="/assistant"><IconSparkles className="h-4 w-4" /> جرّب المساعد الذكي</Link><Link className="btn border border-white/25 text-white hover:bg-white/10" href="/tables">ابدأ من الجداول <IconArrowLeft className="h-4 w-4" /></Link></div></div><IconLandmark className="absolute -bottom-12 left-2 h-80 w-80 text-white/[0.035]" /><div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />
    </section>

    <section><div className="mb-5 flex items-end justify-between gap-4"><div><p className="mb-1 text-xs font-extrabold text-teal-700">مساحة عملك اليومية</p><h2 className="font-display text-2xl font-extrabold text-slate-800">اختر نقطة البداية</h2></div><span className="hidden rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-400 shadow-sm sm:block">٤ أدوات جاهزة</span></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tools.map((tool) => <Link key={tool.href} href={tool.href} className="card group flex min-h-56 flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"><span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${toneClasses[tool.tone as keyof typeof toneClasses]}`}><tool.icon className="h-6 w-6" /></span><span className="mb-2 text-[11px] font-extrabold text-slate-400">{tool.meta}</span><h3 className="font-display text-lg font-extrabold text-slate-800">{tool.title}</h3><p className="mt-2 flex-1 text-sm leading-7 text-slate-500">{tool.desc}</p><span className="mt-4 flex items-center gap-1 text-sm font-extrabold text-brand-700">فتح الأداة <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /></span></Link>)}</div></section>

    <section className="grid gap-4 md:grid-cols-[1.25fr_.75fr]"><div className="rounded-2xl border border-teal-100 bg-gradient-to-l from-teal-50 to-white p-5"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white"><IconShield className="h-5 w-5" /></span><div><h3 className="font-display font-extrabold text-teal-950">خصوصيتك أولاً</h3><p className="mt-1 text-sm leading-7 text-teal-900/75">معالجة الأدوات الأساسية تتم داخل المتصفح. المساعد الذكي لا يغيّر الملف تلقائياً، ويعرض النتيجة للمراجعة قبل التطبيق.</p></div></div></div><div className="rounded-2xl border border-violet-100 bg-violet-50 p-5"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white"><IconCode className="h-5 w-5" /></span><div><h3 className="font-display font-extrabold text-violet-950">للمطورين أيضاً</h3><p className="mt-1 text-sm leading-7 text-violet-900/75">الصق جزءاً من الكود واطلب إصلاحاً أو تحسيناً واضحاً.</p></div></div></div></section>

    <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400"><IconCheck className="h-4 w-4 text-teal-600" /> لا تحتاج إلى حساب لبدء الاستخدام</div>
  </div>;
}
