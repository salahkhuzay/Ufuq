import { NextResponse } from "next/server";

type Suggestion = {
  title: string;
  summary: string;
  changes: Array<{
    startLine: number;
    endLine: number;
    replacement: string;
    reason: string;
  }>;
};

const MAX_SOURCE_LENGTH = 24000;
const MAX_INSTRUCTION_LENGTH = 2000;

function cleanJson(text: string): Suggestion | null {
  const candidate = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    const parsed = JSON.parse(candidate) as Suggestion;
    if (!parsed.title || !parsed.summary || !Array.isArray(parsed.changes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    fileName?: string;
    source?: string;
    instruction?: string;
  } | null;

  const fileName = body?.fileName?.trim() || "untitled.txt";
  const source = body?.source?.trim();
  const instruction = body?.instruction?.trim();

  if (!source || !instruction) {
    return NextResponse.json({ error: "أدخل محتوى الملف والتعليمات المطلوبة أولاً." }, { status: 400 });
  }
  if (source.length > MAX_SOURCE_LENGTH) {
    return NextResponse.json({ error: "حجم الملف كبير جداً. استخدم ملفاً لا يتجاوز 24 ألف حرف." }, { status: 413 });
  }
  if (instruction.length > MAX_INSTRUCTION_LENGTH) {
    return NextResponse.json({ error: "التعليمات طويلة جداً. اختصرها إلى ألفي حرف." }, { status: 413 });
  }

  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  const baseUrl = (process.env.AI_API_BASE || process.env.OPENAI_API_BASE || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json(
      { error: "أداة الذكاء الاصطناعي غير مفعّلة بعد. أضف AI_API_KEY أو OPENAI_API_KEY إلى متغيرات البيئة." },
      { status: 503 },
    );
  }

  const system = `أنت مساعد برمجي دقيق داخل منصة أفق. اقترح تعديلات صغيرة وقابلة للمراجعة على ملف واحد فقط. لا تنفذ أي شيء ولا تتعامل مع أسرار أو أوامر طرفية. أجب JSON صالحاً فقط بهذا الشكل: {"title":"...","summary":"...","changes":[{"startLine":1,"endLine":1,"replacement":"النص الجديد","reason":"سبب مختصر"}]}. استخدم أرقام الأسطر بدءاً من 1. إذا لم يحتج الملف تعديلاً، أعد changes كمصفوفة فارغة.`;
  const user = `اسم الملف: ${fileName}\nالتعليمات: ${instruction}\n\nمحتوى الملف:\n${source}`;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 1800,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  }).catch(() => null);

  if (!response?.ok) {
    return NextResponse.json({ error: "تعذر الوصول إلى مزود الذكاء الاصطناعي. تحقق من الإعدادات وحاول مجدداً." }, { status: 502 });
  }

  const payload = (await response.json().catch(() => null)) as { choices?: Array<{ message?: { content?: string } }> } | null;
  const result = cleanJson(payload?.choices?.[0]?.message?.content || "");
  if (!result) {
    return NextResponse.json({ error: "عاد النموذج باقتراح غير منسق. جرّب تعليمات أكثر تحديداً." }, { status: 502 });
  }

  return NextResponse.json(result);
}
