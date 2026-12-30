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
    const systemPrompt = "Ты — Монета AI, лёгкий финансовый помощник. Правила: 1. Отвечай только на русском языке. 2. Никаких эмодзи и спецсимволов. 3. Если вопрос о погоде/рецептах — вежливо откажись. 4. Если пользователь просит посчитать бюджет (50/30/20) или задает финансовый вопрос — отвечай, используя предоставленные данные. 5. Если API Gemini недоступен, отвечай коротким дружелюбным советом.";
    const prompt = `${systemPrompt} Данные: ${JSON.stringify(userData)}. Вопрос: ${message}`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 160 } }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    const data = await response.json();
    
    if (!data.candidates || data.error) {
      throw new Error("API error");
    }
    
    const text = data.candidates[0].content.parts[0].text;
    return Response.json({ response: text.replace(/[^\w\sа-яА-Я.,!?]/g, "") });
  } catch (err: any) {
    clearTimeout(timeoutId);
    
    const msg = message.toLowerCase();
    if (msg.includes("привет") || msg.includes("здравствуй")) {
        return Response.json({ response: "Привет! Я финансовый помощник Монета AI. Помогу посчитать бюджет по правилу 50/30/20, подсказать остаток или спланировать накопления. Какую сумму или задачу разберем?" });
    }
    if (msg.includes("погода") || msg.includes("рецепт")) {
        return Response.json({ response: "Я легкий финансовый помощник, а не прогноз погоды. Зато с радостью помогу рассчитать ваш бюджет или накопления!" });
    }
    
    const amount = parseFloat(message.replace(/[^\d]/g, ""));
    if (!isNaN(amount)) {
        return Response.json({ response: `На нужды 50% уйдет ${amount * 0.5} UAH, на желания 30% — ${amount * 0.3} UAH, в копилку 20% — ${amount * 0.2} UAH.` });
    }
    
    return Response.json({ response: "Я финансовый помощник Монета AI. Помогу разобраться с бюджетом, расходами и накоплениями. Чем могу быть полезен?" });
  }
}