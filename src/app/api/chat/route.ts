import { GoogleGenerativeAI } from "@google/generative-ai";

const ipRequests = new Map<string, { count: number; date: string }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const today = new Date().toISOString().split("T")[0];

  const usage = ipRequests.get(ip) || { count: 0, date: today };
  if (usage.date !== today) {
    usage.count = 0;
    usage.date = today;
  }
  if (usage.count >= 10) {
    return Response.json({ error: "Лимит запросов (10 в сутки) исчерпан." }, { status: 429 });
  }
  
  usage.count++;
  ipRequests.set(ip, usage);

  const { message, userData } = await req.json();
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  try {
    const systemPrompt = "Ты — Монета AI, лёгкий финансовый помощник в калькуляторе-органайзере. Ты помогаешь только с бюджетом, расходами, доходами, накоплениями и финансовыми целями. Если пользователь спрашивает про погоду, рецепты, новости или другие нефинансовые темы, вежливо ответь одной фразой, что ты финансовый помощник, а не прогноз погоды, и предложи помочь посчитать бюджет или накопления. Отвечай коротко (2–3 предложения) на чистом русском языке, строго без эмодзи и спецсимволов.";
    const prompt = `${systemPrompt} Данные: ${JSON.stringify(userData)}. Вопрос: ${message}`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 160 } }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    const data = await response.json();
    if (data.error) {
      return Response.json({ response: `Ошибка: ${data.error.message}` });
    }
    const text = data.candidates[0].content.parts[0].text;
    return Response.json({ response: text.replace(/[^\w\sа-яА-Я.,!?]/g, "") });
  } catch (err: any) {
    clearTimeout(timeoutId);
    return Response.json({ response: `Извините, сейчас возникла техническая ошибка: ${err.message}` });
  }
}