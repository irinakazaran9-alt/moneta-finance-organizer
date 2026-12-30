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

  const prompt = `Ты финансовый помощник. Вот данные пользователя: ${JSON.stringify(userData)}. Пользователь спрашивает: ${message}`;
  const result = await model.generateContent(prompt);
  return Response.json({ response: result.response.text() });
}