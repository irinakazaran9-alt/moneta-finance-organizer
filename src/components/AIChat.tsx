"use client";
import { useState, useEffect, useRef } from "react";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI, твой финансовый помощник." }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsTyping(true);

    const res = await fetch("/api/chat", { 
        method: "POST", 
        body: JSON.stringify({ message: userMsg, userData, history: messages }) 
    });
    const data = await res.json();
    setIsTyping(false);
    setMessages(prev => [...prev, { role: "ai", text: data.response }]);
  };

  return (
    <div className="fixed z-50 transition-all" style={{ bottom: 16 + pos.y, right: 16 + pos.x }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        draggable
        onDragStart={(e) => { dragStart.current = { x: e.clientX, y: e.clientY }; }}
        onDragEnd={(e) => { setPos({ x: pos.x - (e.clientX - dragStart.current.x), y: pos.y - (e.clientY - dragStart.current.y) }); }}
        className="bg-[#234231] text-white p-4 rounded-full shadow-lg cursor-grab hover:scale-105 transition-transform"
      >
        💬
      </button>
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white border rounded-xl shadow-2xl h-96 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex items-center gap-3">
             <img src="/icon.svg" className="w-8 h-8 rounded-full border-2 border-[#1b3326]" />
             <div>
                <h3 className="font-bold text-sm">Монета AI</h3>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isTyping ? 'bg-transparent' : 'bg-green-500'}`}></span>
                    {isTyping ? <span className="text-green-600">печатает<span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></span> : "В сети"}
                </div>
             </div>
          </div>
          <div className="flex-1 p-3 space-y-3 overflow-y-auto">
            {messages.map((m, i) => (
                <div key={i} className={`p-3 rounded-lg text-sm animate-in fade-in slide-in-from-bottom-2 duration-300 ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>
                    {m.text}
                </div>
            ))}
            {isTyping && <div className="p-3 bg-slate-100 rounded-lg w-fit"><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></div>}
            <div ref={chatEndRef} />
          </div>
          <div className="p-2 flex gap-2 border-t">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }} className="border p-2 flex-1 rounded text-sm" placeholder="Введите вопрос..." />
            <button onClick={sendMessage} className="bg-[#234231] text-white px-4 rounded">➤</button>
          </div>
        </div>
      )}
    </div>
  );
}