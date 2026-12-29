"use client";
import { useState, useEffect, useRef } from "react";
import { playDingSound } from "@/lib/audio";

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [messages, setMessages] = useState<any[]>([{ role: "ai", text: "Привет! Я Монета AI — твой личный финансовый помощник. Чем могу помочь сегодня?" }]);
  const [input, setInput] = useState("");
  const [notification, setNotification] = useState<any>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);

  useEffect(() => {
    const initAudio = () => {
        playDingSound();
        window.removeEventListener('click', initAudio);
    };
    window.addEventListener('click', initAudio);

    const timer = setTimeout(() => {
        if (!isOpen) {
            playDingSound();
            setUnread(1);
            setNotification(messages[0]);
        }
    }, 2000);
    return () => { clearTimeout(timer); window.removeEventListener('click', initAudio); };
  }, []);

  const getLocalResponse = (msg: string) => {
    const lower = msg.toLowerCase();
    const balance = userData.accounts.reduce((s:any, a:any) => s + Number(a.balance), 0).toFixed(2);
    
    const calcMatch = lower.match(/(\d+)/);
    if (calcMatch && /посчитай|бюджет|рассчитай/i.test(lower)) {
        const val = Number(calcMatch[1]);
        return `Расчёт на ${val}: 50% (Нужды) = ${(val * 0.5).toFixed(2)}, 30% (Желания) = ${(val * 0.3).toFixed(2)}, 20% (Копилка) = ${(val * 0.2).toFixed(2)}.`;
    }

    if (/привет|здравствуй|хай|утро/i.test(lower)) return `Привет! Твой текущий баланс ${balance}. Чем помогу сегодня?`;
    if (/баланс|деньги|сколько/i.test(lower)) return `Твой общий баланс ${balance}. Счета: ` + userData.accounts.map((a:any) => `${a.name}: ${Number(a.balance).toFixed(2)}`).join(", ");
    if (/цел|накопить/i.test(lower)) return `У тебя ${userData.goals.length} целей.`;
    
    return `Я помогу с бюджетом! Спрашивай о балансе, целях или посчитай пропорции 50/30/20.`;
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    
    let responseText = "";
    try {
        const res = await fetch("https://text.pollinations.ai/", { 
            method: "POST", 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [{ role: "system", content: `Данные: ${JSON.stringify(userData)}. Отвечай на русском.` }, { role: "user", content: userMsg }],
                model: "openai"
            }) 
        });
        responseText = await res.text();
    } catch {
        responseText = getLocalResponse(userMsg);
    }
    
    setMessages(prev => [...prev, { role: "user", text: userMsg }, { role: "ai", text: responseText }]);
    playDingSound();
    if (!isOpen) {
        setUnread(prev => prev + 1);
        setNotification({ role: "ai", text: responseText });
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {notification && !isOpen && (
        <div 
          className="absolute bottom-20 right-0 w-64 bg-white border shadow-lg p-3 rounded-lg cursor-grab"
          style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
          onMouseDown={(e) => { dragging.current = true; }}
          onMouseMove={(e) => { if(dragging.current) setPos({ x: pos.x + e.movementX, y: pos.y + e.movementY }) }}
          onMouseUp={() => dragging.current = false}
          onClick={() => { setIsOpen(true); setNotification(null); setUnread(0); }}
        >
          <button onClick={(e) => { e.stopPropagation(); setNotification(null); }} className="absolute top-1 right-1 text-xs">×</button>
          <div className="flex items-center gap-2 mb-1">
             <img src="/icon.svg" className="w-6 h-6" />
             <h4 className="font-bold text-xs">Монета AI</h4>
          </div>
          <p className="text-xs truncate">{notification.text}</p>
        </div>
      )}
      <button onClick={() => { setIsOpen(!isOpen); setUnread(0); setNotification(null); }} className="bg-[#234231] text-white p-4 rounded-full shadow-lg relative">
        💬
        {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{unread}</span>}
      </button>
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white border rounded-md shadow-xl h-96 flex flex-col">
          <div className="bg-slate-100 p-3 flex items-center gap-2 border-b">
             <img src="/icon.svg" className="w-8 h-8 rounded-full" />
             <h3 className="font-bold text-sm">Монета AI</h3>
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