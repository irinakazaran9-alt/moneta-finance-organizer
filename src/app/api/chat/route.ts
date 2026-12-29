import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { message, userData, history } = await req.json();
  const systemPrompt = `Ты — Монета AI, дружелюбный финансовый помощник. Учитывай данные пользователя: ${JSON.stringify(userData)}. Отвечай строго на русском, по существу, без технических подробностей.`;
  
  const channels = [
    async () => {
      const vqdRes = await fetch('https://duckduckgo.com/duckchat/v1/status', { headers: { 'x-vqd-accept': '1' } });
      const vqd = vqdRes.headers.get('x-vqd-4');
      const res = await fetch('https://duckduckgo.com/duckchat/v1/chat', {
        method: 'POST',
        headers: { 'x-vqd-4': vqd!, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-4o-mini', messages: [...history, { role: 'user', content: message }] })
      });
      return await res.text();
    },
    async () => {
      const res = await fetch(`https://text.pollinations.ai/?seed=${Math.floor(Math.random() * 1000000)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: systemPrompt }, ...history, { role: 'user', content: message }], model: 'openai' })
      });
      return await res.text();
    }
  ];

  for (const channel of channels) {
    try {
      const response = await channel();
      if (response && !/Free limit|rate limit|API key|429|Error/i.test(response)) {
        return NextResponse.json({ response });
      }
    } catch (e) { continue; }
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  return NextResponse.json({ response: "Монета AI временно занята, попробуй через пару секунд!" });
}