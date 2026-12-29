import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  const { message, history, apiKey, userData } = await req.json();
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `Ты финансовый помощник. Вот данные пользователя: ${JSON.stringify(userData)}. Пользователь спрашивает: ${message}`;
  const result = await model.generateContent(prompt);
  const response = result.response.text();
  
  return Response.json({ response });
}