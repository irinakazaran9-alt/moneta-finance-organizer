"use client";
import { useState, useEffect, useRef } from "react";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет. Я Монета AI, ваш финансовый помощник." }]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState({ x: 24, y: 65 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const chatRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleMouseDown = (e: React.MouseEvent, isButton: boolean) => {
    if (!isButton && (e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;

    setIsDragging(false);
    dragStart.current = { x: e.clientX, y: e.clientY };

    const handleMouseMove = (me: MouseEvent) => {
      if (Math.abs(me.clientX - dragStart.current.x) > 5 || Math.abs(me.clientY - dragStart.current.y) > 5) {
        setIsDragging(true);
        let newX = Math.max(16, Math.min(window.innerWidth - (isOpen ? 340 : 60), me.clientX - 30));
        let newY = Math.max(16, Math.min(window.innerHeight - (isOpen ? 440 : 60), me.clientY - 30));
        setPosition({ x: window.innerWidth - newX - (isOpen ? 320 : 60), y: window.innerHeight - newY - (isOpen ? 400 : 60) });
      }
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      if (!isDragging && isButton) setIsOpen(prev => !prev);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    setMessages(prev => [...prev, { role: "user", text: input }]);
    const currentInput = input;
    setInput("");
    try {
      const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: currentInput, userData }) });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "ai", text: data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "Ошибка связи." }]);
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed z-50" style={{ bottom: isOpen ? '96px' : position.y, right: isOpen ? '24px' : position.x }}>
      {!isOpen && (
        <button onMouseDown={(e) => handleMouseDown(e, true)} className="bg-[#234231] text-white p-4 rounded-full shadow-lg border border-white/20 hover:scale-105 transition-transform cursor-grab">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </button>
      )}
      {isOpen && (
        <div ref={chatRef} className="w-80 bg-white border rounded-xl shadow-2xl h-[400px] flex flex-col cursor-default">
          <div onMouseDown={(e) => handleMouseDown(e, false)} className="p-3 bg-slate-100 border-b flex items-center justify-between cursor-grab rounded-t-xl">
            <h3 className="font-bold text-sm">Монета AI</h3>
            <button onClick={() => setIsOpen(false)}>×</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
            {messages.map((m, i) => <div key={i} className={`p-2 rounded ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>{m.text}</div>)}
            <div ref={messagesEndRef} />
            {isLoading && <div className="p-2 text-xs text-slate-500 animate-pulse">Печатаю...</div>}
          </div>
          <div className="p-3 border-t text-[10px] text-slate-500">ИИ может ошибаться. Не является финансовой рекомендацией.</div>
          <div className="p-2 border-t flex gap-2">
            <input disabled={isLoading} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }} className="border p-1 flex-1 rounded text-sm" />
            <button disabled={isLoading} onClick={sendMessage} className="bg-blue-600 text-white px-3 rounded text-sm">➤</button>
          </div>
        </div>
      )}
    </div>
  );
}