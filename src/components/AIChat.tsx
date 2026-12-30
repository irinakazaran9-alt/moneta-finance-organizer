"use client";
import { useState, useEffect, useRef } from "react";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI — твой личный финансовый помощник 🪙." }]);
  const [input, setInput] = useState("");
  const [usage, setUsage] = useState({ date: "", count: 0 });
  const [timeLeft, setTimeLeft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const offset = useRef({ x: 0, y: 0 });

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

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    const rect = chatRef.current!.getBoundingClientRect();
    offset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      let x = e.clientX - offset.current.x;
      let y = e.clientY - offset.current.y;
      x = Math.max(0, Math.min(x, window.innerWidth - 320));
      y = Math.max(0, Math.min(y, window.innerHeight - 400));
      setPosition({ x, y });
    };
    const handleMouseUp = () => setIsDragging(false);
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const sendMessage = async () => {
    if (usage.count >= 5 || !input.trim() || isLoading) return;
    setIsLoading(true);
    const newUsage = { ...usage, count: usage.count + 1 };
    setUsage(newUsage);
    localStorage.setItem("moneta_ai_daily_usage", JSON.stringify(newUsage));

    setMessages(prev => [...prev, { role: "user", text: input }]);
    const currentInput = input;
    setInput("");

    const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: currentInput, userData }) });
    const data = await res.json();
    setMessages(prev => [...prev, { role: "ai", text: data.response }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)} 
          className="bg-[#234231] text-white p-4 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.3)] border border-white/20 hover:scale-105 transition-transform"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      )}
      {isOpen && (
        <div ref={chatRef} style={{ transform: isDragging ? 'scale(1.02)' : 'none', left: position.x || 'auto', top: position.y || 'auto' }} className={`absolute bottom-20 right-0 w-80 bg-white border rounded-xl shadow-xl h-[400px] flex flex-col transition-all ${isDragging ? 'shadow-2xl' : ''}`}>
          <div onMouseDown={handleMouseDown} className="p-3 bg-slate-100 border-b flex items-center gap-2 cursor-grab active:cursor-grabbing rounded-t-xl">
            <img src="/icon.svg" className="w-8 h-8" />
            <div className="flex-1"><h3 className="font-bold text-sm">Монета AI</h3><p className="text-[10px] text-green-600">В сети</p></div>
            <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-black font-bold">×</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((m, i) => <div key={i} className={`p-2 rounded text-sm ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>{m.text}</div>)}
            {isLoading && <div className="p-2 bg-slate-100 mr-auto rounded text-sm animate-pulse">Монета AI печатает...</div>}
          </div>
          <div className="text-[11px] text-slate-500 p-2 border-t">ИИ может ошибаться. Не является финансовой рекомендацией.</div>
          <div className="p-2 border-t">
            {usage.count < 5 ? (
              <div className="flex gap-2">
                <input disabled={isLoading} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); sendMessage(); } }} className="border p-1 flex-1 rounded text-sm" placeholder="Ваш вопрос..." />
                <button disabled={isLoading} onClick={sendMessage} className="bg-blue-600 text-white px-3 rounded">➤</button>
              </div>
            ) : (
              <div className="text-center p-2 bg-red-50 text-red-700 text-xs rounded">Дневной лимит исчерпан. Сброс через {timeLeft}.</div>
            )}
            {usage.count < 5 && <p className="text-[10px] mt-1 text-slate-500">Осталось {5 - usage.count}/5 запросов сегодня</p>}
          </div>
        </div>
      )}
    </div>
  );
}