"use client";
import { useState, useEffect, useRef } from "react";
import { playDingSound } from "@/lib/audio";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI — твой финансовый помощник." }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState<any>(null);
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const initAudio = () => { playDingSound(); window.removeEventListener('click', initAudio); };
    window.addEventListener('click', initAudio);
    const timer = setTimeout(() => {
        if (!isOpen) {
            playDingSound();
            setUnread(1);
            setNotification({ role: "ai", text: "Привет! Чем помочь сегодня?" });
        }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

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
    
    if (!isOpen) {
        playDingSound();
        setUnread(prev => prev + 1);
        setNotification({ role: "ai", text: data.response });
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {notification && !isOpen && (
        <div className="absolute bottom-20 right-0 w-64 bg-white border shadow-2xl p-4 rounded-xl cursor-move" 
             draggable onDragEnd={(e) => { pos.current = { x: e.clientX, y: e.clientY }; }}
             onClick={() => { setIsOpen(true); setNotification(null); setUnread(0); }}>
          <button onClick={(e) => { e.stopPropagation(); setNotification(null); }} className="absolute top-1 right-2">×</button>
          <div className="flex items-center gap-2 mb-2"><img src="/icon.svg" className="w-6 h-6" /> <h4 className="font-bold text-xs">Монета AI</h4></div>
          <p className="text-xs">{notification.text}</p>
        </div>
      )}
      <button onClick={() => { setIsOpen(!isOpen); setUnread(0); setNotification(null); }} className="bg-[#234231] text-white p-4 rounded-full shadow-lg relative cursor-move">
        💬 {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{unread}</span>}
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