import Link from 'next/link';
/** عنوان موحّد لكل أداة داخل مساحة العمل. */
export default function ToolHeader({title,description}:{title:string;description:string}){return <div className="mb-6"><div className="mb-3 flex gap-2 text-xs text-slate-400"><Link href="/" className="hover:text-brand-700">الرئيسية</Link><span>/</span><span className="text-brand-700">{title}</span></div><h1 className="font-display text-2xl font-extrabold text-slate-800 md:text-3xl">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p></div>}
