import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { message, userData, history } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;
  
  const getLocalResponse = (msg: string) => {
    const lower = msg.toLowerCase();
    const balance = userData.accounts.reduce((s:any, a:any) => s + Number(a.balance), 0).toFixed(2);
    if (lower.includes('бюджет') || lower.includes('посчитай')) {
        const val = Number(msg.match(/(\d+)/)?.[1] || 0);
        return val ? `Расчёт на ${val}: 50% (Нужды) = ${(val * 0.5).toFixed(2)}, 30% (Желания) = ${(val * 0.3).toFixed(2)}, 20% (Копилка) = ${(val * 0.2).toFixed(2)}.` : "Введите сумму для расчёта.";
    }
    if (lower.includes('баланс')) return `Твой текущий баланс: ${balance}.`;
    return "Монета AI на связи! Чем помочь с твоими финансами?";
  };

  if (apiKey) {
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, { 
            method: "POST", 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `Ты финансовый помощник. Данные: ${JSON.stringify(userData)}. Вопрос: ${message}` }] }]
            }) 
        });
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return NextResponse.json({ response: text });
    } catch (e) {}
  }

  return NextResponse.json({ response: getLocalResponse(message) });
}