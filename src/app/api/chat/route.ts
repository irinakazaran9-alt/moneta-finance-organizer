import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const context = body?.context || body?.userData || {};
    const lastMsgObj = messages[messages.length - 1];
    const userText = (lastMsgObj?.content || lastMsgObj?.text || body?.message || "").trim();
    const lower = userText.toLowerCase();

    const balance = Number(context.balance ?? 0);
    const income = Number(context.income ?? 0);
    const expense = Number(context.expense ?? 0);
    const accounts = Array.isArray(context.accounts) ? context.accounts : [];
    const goals = Array.isArray(context.goals) ? context.goals : [];

    // 1. Попытка живого ответа через бесплатный открытый ИИ-шлюз (без ключей)
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);

      const sysPrompt = `Ты — Монета AI, дружелюбный и умный личный финансовый помощник в веб-приложении «Монета». Отвечай строго на русском языке, коротко (2–4 предложения), по существу, без эмодзи. Данные пользователя сейчас: общий баланс ${balance}, доход за месяц ${income}, расход за месяц ${expense}, счетов: ${accounts.length}, целей: ${goals.length}. Никогда не повторяй стандартные приветствия на конкретные вопросы.`;

      const chatHistory = messages.slice(-6).map((m: { role?: string; content?: string; text?: string }) => ({
        role: m.role === "assistant" || m.role === "bot" ? "assistant" : "user",
        content: m.content || m.text || "",
      }));

      if (chatHistory.length === 0 && userText) {
        chatHistory.push({ role: "user", content: userText });
      }

      const res = await fetch("https://pollinations.ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: "openai",
          messages: [{ role: "system", content: sysPrompt }, ...chatHistory],
          seed: Math.floor(Math.random() * 1000000),
        }),
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const aiText = data?.choices?.[0]?.message?.content?.trim();
        if (
          aiText &&
          !aiText.toLowerCase().includes("limit") &&
          !aiText.toLowerCase().includes("please wait") &&
          !aiText.toLowerCase().includes("api key")
        ) {
          return NextResponse.json({ reply: aiText, message: aiText, text: aiText });
        }
      }
    } catch {
      // Переходим к умному контекстному разбору ниже
    }

    // 2. Умный контекстный разбор (если внешний шлюз не успел за 3.5 сек)
    let reply = "";
    const numMatch = userText.replace(/\s+/g, "").match(/\d+(\.\d+)?/);

    if (lower.includes("погод") || lower.includes("дожд") || lower.includes("снег") || lower.includes("температур")) {
      reply = "Я финансовый помощник «Монета AI», а не прогноз погоды. Зато с радостью помогу разобрать ваш бюджет, посчитать 50/30/20 или спланировать накопления.";
    } else if (numMatch) {
      const amount = parseFloat(numMatch[0]);
      const needs = (amount * 0.5).toFixed(2);
      const wants = (amount * 0.3).toFixed(2);
      const savings = (amount * 0.2).toFixed(2);
      reply = `Разбор суммы ${amount.toFixed(2)} по правилу 50/30/20:\n• 50% на обязательные нужды: ${needs}\n• 30% на желания и отдых: ${wants}\n• 20% в копилку и на цели: ${savings}`;
    } else if (lower.includes("сумм") || lower.includes("баланс") || lower.includes("бюджет") || lower.includes("разбер") || lower.includes("сколько") || lower.includes("счет") || lower.includes("деньг")) {
      if (balance > 0 || income > 0) {
        const base = balance > 0 ? balance : income;
        const needs = (base * 0.5).toFixed(2);
        const wants = (base * 0.3).toFixed(2);
        const savings = (base * 0.2).toFixed(2);
        reply = `По вашим текущим данным: общий баланс ${balance.toFixed(2)}, доход за месяц ${income.toFixed(2)}, расход ${expense.toFixed(2)}. Если распределить ${base.toFixed(2)} по правилу 50/30/20, получится: ${needs} на нужды, ${wants} на желания и ${savings} в копилку.`;
      } else {
        reply = "Сейчас ваш баланс равен 0.00. Напишите любую сумму цифрами прямо сюда (например, 15000) или зачислите доход в калькуляторе слева — и я сразу сделаю точный разбор.";
      }
    } else if (lower.includes("цел") || lower.includes("накоп") || lower.includes("копил")) {
      reply = goals.length > 0
        ? `У вас добавлено финансовых целей: ${goals.length}. Старайтесь откладывать минимум 20% с каждого поступления, чтобы закрывать их быстрее.`
        : "У вас пока не добавлены финансовые цели. Создайте первую цель в блоке «Финансовые цели» слева, и мы рассчитаем комфортный ежемесячный взнос.";
    } else if (lower.includes("привет") || lower.includes("здравств")) {
      reply = "Привет! Назовите любую сумму для расчёта или спросите про ваш текущий баланс, расходы или цели — сразу разберём.";
    } else {
      reply = `По вашему запросу «${userText}»: уточните, пожалуйста, сумму или финансовую задачу (например, «посчитай 20000» или «проверь мой баланс»), и я сразу дам конкретный расчёт.`;
    }

    return NextResponse.json({ reply, message: reply, text: reply });
  } catch {
    const fallback = "Уточните, пожалуйста, сумму в цифрах или ваш финансовый вопрос — я сразу сделаю расчёт.";
    return NextResponse.json({ reply: fallback, message: fallback, text: fallback });
  }
}
