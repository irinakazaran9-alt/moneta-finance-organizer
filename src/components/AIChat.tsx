"use client";
import { useState, useEffect } from "react";
import { playDingSound } from "@/lib/audio";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI — твой личный финансовый помощник 🪙. Чем могу помочь сегодня?" }]);
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState(typeof window !== 'undefined' ? localStorage.getItem("gemini_key") || "" : "");

  useEffect(() => {
    const timer = setTimeout(() => {
        if (!isOpen) {
            playDingSound();
            setUnread(1);
        }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const getLocalResponse = (msg: string) => {
    const lower = msg.toLowerCase();
    const balance = userData.accounts.reduce((s:any, a:any) => s + Number(a.balance), 0).toFixed(2);
    
    if (/привет|здравствуй|хай|утро/i.test(lower)) {
        return `Привет! Твой текущий баланс ${balance}. Хочешь разберем расходы, посчитаем бюджет или спланируем цель?`;
    }
    if (/баланс|деньги|сколько/i.test(lower)) {
        return `Твои счета: ` + userData.accounts.map((a:any) => `${a.name}: ${a.balance}`).join(", ") + `. Всего: ${balance}.`;
    }
    if (/траты|расход|куда/i.test(lower)) {
        return `В этом месяце ты потратил значительную сумму. Попробуй ограничить категорию 'Еда' — это поможет сэкономить до 10%!`;
    }
    if (/цел|накопить/i.test(lower)) {
        return `Чтобы быстрее накопить, попробуй откладывать хотя бы 10% с каждого дохода. У тебя сейчас ${userData.goals.length} активных целей.`;
    }
    const tips = [
        "Не забывай вести учет мелочей — из них складывается бюджет.",
        "Правило 50/30/20 помогает держать финансы под контролем.",
        "Регулярные платежи лучше оплачивать сразу, чтобы не забыть.",
        "Иногда стоит пересмотреть подписки, которыми ты не пользуешься.",
        "Откладывай деньги сразу после получения зарплаты."
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    let responseText = "";
    if (apiKey) {
        const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: input, apiKey, userData, history: messages }) });
        const data = await res.json();
        responseText = data.response;
    } else {
        responseText = getLocalResponse(input);
    }
    setMessages(prev => [...prev, { role: "user", text: input }, { role: "ai", text: responseText }]);
    setInput("");
    playDingSound();
    if (!isOpen) setUnread(prev => prev + 1);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button onClick={() => { setIsOpen(!isOpen); setUnread(0); }} className="bg-[#234231] text-white p-4 rounded-full shadow-lg relative">
        💬
        {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{unread}</span>}
      </button>
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white border rounded-md shadow-xl h-96 flex flex-col">
          <div className="bg-slate-100 p-3 flex items-center gap-2 border-b">
             <img src="/icon.svg" className="w-8 h-8 rounded-full" />
             <div><h3 className="font-bold text-sm">Монета AI</h3><p className="text-[10px] text-green-600">В сети</p></div>
             <input type="password" value={apiKey} onChange={e => {setApiKey(e.target.value); localStorage.setItem("gemini_key", e.target.value)}} placeholder="⚙️ API" className="ml-auto w-16 text-[10px] border p-1" />
          </div>
          <div className="flex-1 p-3 space-y-2 overflow-y-auto">
            {messages.map((m, i) => <div key={i} className={`p-2 rounded-lg text-sm ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>{m.text}</div>)}
          </div>
          <div className="p-2 flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); sendMessage(); } }} className="border p-1 flex-1 rounded" />
            <button onClick={sendMessage} className="bg-blue-600 text-white px-3 rounded">➤</button>
          </div>
        </div>
      )}
    </div>
  );
}