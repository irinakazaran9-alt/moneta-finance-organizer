"use client";
import { useState, useEffect } from "react";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI — твой личный финансовый помощник 🪙." }]);
  const [input, setInput] = useState("");
  const [usage, setUsage] = useState({ date: "", count: 0 });
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = JSON.parse(localStorage.getItem("moneta_ai_daily_usage") || '{"date": "", "count": 0}');
    if (stored.date !== today) {
      setUsage({ date: today, count: 0 });
      localStorage.setItem("moneta_ai_daily_usage", JSON.stringify({ date: today, count: 0 }));
    } else {
      setUsage(stored);
    }

    const timer = setInterval(() => {
      const now = new Date();
      const end = new Date();
      end.setHours(24, 0, 0, 0);
      const diff = end.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sendMessage = async () => {
    if (usage.count >= 5 || !input.trim()) return;
    const newUsage = { ...usage, count: usage.count + 1 };
    setUsage(newUsage);
    localStorage.setItem("moneta_ai_daily_usage", JSON.stringify(newUsage));

    const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: input, userData }) });
    const data = await res.json();
    setMessages(prev => [...prev, { role: "user", text: input }, { role: "ai", text: data.response }]);
    setInput("");
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button onClick={() => setIsOpen(!isOpen)} className="bg-[#234231] text-white p-4 rounded-full shadow-lg">💬</button>
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white border rounded-md shadow-xl h-96 flex flex-col">
          <div className="p-3 bg-slate-100 border-b flex items-center gap-2">
            <img src="/icon.svg" className="w-8 h-8" />
            <div><h3 className="font-bold text-sm">Монета AI</h3><p className="text-[10px] text-green-600">В сети</p></div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((m, i) => <div key={i} className={`p-2 rounded text-sm ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>{m.text}</div>)}
          </div>
            <div className="text-[11px] text-slate-500 pt-2 pb-1 border-t border-slate-200">
              ИИ может ошибаться. Ответы носят информационный характер и не являются официальной финансовой или инвестиционной рекомендацией.
            </div>
            <div className="p-2 border-t">
              {usage.count < 5 ? (
                <div className="flex gap-2">
                  <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); sendMessage(); } }} className="border p-1 flex-1 rounded text-sm" />
                  <button onClick={sendMessage} className="bg-blue-600 text-white px-3 rounded">➤</button>
                </div>
              ) : (
                <div className="text-center p-2 bg-red-50 text-red-700 text-xs rounded">
                  Дневной лимит (5 из 5 сообщений) исчерпан. Новые запросы откроются через {timeLeft}.
                </div>
              )}
              {usage.count < 5 && <p className="text-[10px] mt-1 text-slate-500">Осталось {5 - usage.count}/5 запросов сегодня</p>}
            </div>
        </div>
      )}
    </div>
  );
}