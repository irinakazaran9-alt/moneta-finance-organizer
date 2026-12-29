import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { message, userData, history } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;

  const systemInstruction = "Ты — Монета AI, живой, умный и дружелюбный личный финансовый помощник. Учитывай данные пользователя: " + JSON.stringify(userData) + ". Отвечай строго на русском, по существу, без шаблонных фраз.";

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];

  if (apiKey) {
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: message }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] }
          })
        });
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return NextResponse.json({ response: text });
      } catch (e) { continue; }
    }
  }

  // Fallback
  const lower = message.toLowerCase();
  const balance = userData.accounts.reduce((s:any, a:any) => s + Number(a.balance), 0).toFixed(2);
  if (lower.includes('баланс')) return NextResponse.json({ response: `Твой текущий баланс ${balance}.` });
  if (lower.includes('бюджет')) return NextResponse.json({ response: `Правило 50/30/20 помогает держать финансы под контролем. Напиши сумму, и я посчитаю пропорции.` });
  return NextResponse.json({ response: `Я Монета AI, помогу с финансами! Твой баланс ${balance}. Что именно тебя интересует?` });
}