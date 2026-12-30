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

  const { message, userData, messages } = await req.json();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2000);

  const fetchWithFallback = async () => {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: `История: ${JSON.stringify(messages)}. Данные: ${JSON.stringify(userData)}. Вопрос: ${message}` }] }], generationConfig: { maxOutputTokens: 160 } }),
        signal: controller.signal
      });
      return await response.json();
    } catch {
      try {
        const response = await fetch("https://text.pollinations.ai/openai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: "openai", messages: [...messages, { role: "user", content: message }] }),
          signal: controller.signal
        });
        return { candidates: [{ content: { parts: [{ text: await response.text() }] } }] };
      } catch {
        return null;
      }
    }
  };

  try {
    const data = await fetchWithFallback();
    clearTimeout(timeoutId);
    
    if (data && data.candidates) {
      return Response.json({ response: data.candidates[0].content.parts[0].text.replace(/[^\w\sа-яА-Я.,!?]/g, "") });
    }
    
    // Fallback handler
    const msg = message.toLowerCase();
    if (msg.includes("привет") || msg.includes("здравствуй")) return Response.json({ response: "Привет! Я финансовый помощник Монета AI. Помогу посчитать бюджет, подсказать остаток или спланировать накопления. Какую сумму или задачу разберем?" });
    if (msg.includes("погода")) return Response.json({ response: "Я финансовый помощник, а не прогноз погоды. С радостью помогу рассчитать ваш бюджет!" });
    const amount = parseFloat(message.replace(/[^\d]/g, ""));
    if (!isNaN(amount)) return Response.json({ response: `На нужды 50% — ${amount * 0.5} UAH, желания 30% — ${amount * 0.3} UAH, копилка 20% — ${amount * 0.2} UAH.` });
    return Response.json({ response: "Я Монета AI, финансовый помощник. Чем могу помочь с бюджетом?" });
  } catch {
    return Response.json({ response: "Монета AI на связи. Чем могу помочь с вашими финансами?" });
  }
}