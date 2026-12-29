"use client";
import { useState, useRef } from "react";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI, твой финансовый помощник." }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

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

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });

  return (
    <div className="fixed z-50" style={{ bottom: 16 + pos.y, right: 16 + pos.x }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        draggable
        onDragStart={(e) => { dragStart.current = { x: e.clientX, y: e.clientY }; }}
        onDragEnd={(e) => { setPos({ x: pos.x - (e.clientX - dragStart.current.x), y: pos.y - (e.clientY - dragStart.current.y) }); }}
        className="bg-[#234231] text-white p-4 rounded-full shadow-lg cursor-grab"
      >
        💬
      </button>
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white border rounded-xl shadow-2xl h-96 flex flex-col">
          <div className="p-3 border-b">
             <h3 className="font-bold text-sm">Монета AI</h3>
             {isTyping && <div className="text-[10px] text-green-600">печатает<span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></div>}
          </div>
          <div className="flex-1 p-3 space-y-2 overflow-y-auto">
            {messages.map((m, i) => <div key={i} className={`p-2 rounded-lg text-sm ${m.role === 'user' ? 'bg-blue-100 ml-auto' : 'bg-slate-100 mr-auto'}`}>{m.text}</div>)}
            {isTyping && <div className="p-2 bg-slate-100 rounded-lg"><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></div>}
          </div>
          <div className="p-2 flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }} className="border p-1 flex-1 rounded" />
            <button onClick={sendMessage} className="bg-blue-600 text-white px-3 rounded">➤</button>
          </div>
        </div>
      )}
    </div>
  );
}