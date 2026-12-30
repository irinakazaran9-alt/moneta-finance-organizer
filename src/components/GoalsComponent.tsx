"use client";
import { useState } from "react";
import { getStored, setStored } from "@/lib/store";

export default function GoalsComponent({ goals, accounts, onUpdate }: { goals: any[], accounts: any[], onUpdate: () => void }) {
  const [newGoal, setNewGoal] = useState({ name: "", target: "" });

  const addGoal = () => {
    if (!newGoal.name || !newGoal.target) return;
    const current = getStored("goals", []);
    const updated = [...current, { id: Date.now().toString(), name: newGoal.name, target: Number(newGoal.target), saved: 0, currency: "UAH" }];
    setStored("goals", updated);
    setNewGoal({ name: "", target: "" });
    onUpdate();
  };

  const contribute = (goalId: string, accId: string, amount: number) => {
    if (!accId || !amount) return;
    
    const accs = getStored("accounts", []);
    const accIdx = accs.findIndex(a => a.id === accId);
    if (accIdx > -1 && accs[accIdx].balance >= amount) {
        accs[accIdx].balance -= amount;
        setStored("accounts", accs);
        
        const gList = getStored("goals", []);
        const gIdx = gList.findIndex(g => g.id === goalId);
        if (gIdx > -1) {
            const wasBelow = gList[gIdx].saved < gList[gIdx].target;
            gList[gIdx].saved += amount;
            setStored("goals", gList);
            
            if (wasBelow && gList[gIdx].saved >= gList[gIdx].target) {
                const canvas = document.createElement("canvas");
                canvas.style.position = "fixed";
                canvas.style.top = "0";
                canvas.style.left = "0";
                canvas.style.width = "100vw";
                canvas.style.height = "100vh";
                canvas.style.pointerEvents = "none";
                canvas.style.zIndex = "9999";
                document.body.appendChild(canvas);

                const ctx = canvas.getContext("2d");
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;

                const particles = Array.from({ length: 150 }, () => ({
                  x: Math.random() * canvas.width,
                  y: Math.random() * canvas.height - canvas.height,
                  vx: (Math.random() - 0.5) * 5,
                  vy: Math.random() * 5 + 2,
                  color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                  size: Math.random() * 5 + 2
                }));

                const animate = (time: number) => {
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                  particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                  });
                  if (time < 3500) requestAnimationFrame((t) => animate(t));
                  else {
                    document.body.removeChild(canvas);
                    alert("Поздравляем! Финансовая цель достигнута!");
                  }
                };
                requestAnimationFrame(animate);
            }
        }
        
        const trans = getStored("transactions", []);
        trans.push({ id: Date.now().toString(), amount: -amount, accountId: accId, category: "Другое", comment: `Пополнение цели: ${gList[gIdx].name}`, date: new Date().toISOString() });
        setStored("transactions", trans);
        onUpdate();
    } else {
        alert("Недостаточно средств на счете");
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-[#234231]">Финансовые цели</h2>
      <div className="grid grid-cols-2 gap-2 mb-6">
        <input value={newGoal.name} onChange={e => setNewGoal({...newGoal, name: e.target.value})} placeholder="Название (например: Отпуск)" className="border p-2 rounded col-span-2 text-sm" />
        <input value={newGoal.target} onChange={e => setNewGoal({...newGoal, target: e.target.value})} type="number" placeholder="Сумма" className="border p-2 rounded text-sm" />
        <button onClick={addGoal} className="bg-[#263238] hover:bg-[#37474f] text-white p-2 rounded transition-colors text-sm font-medium">Создать</button>
      </div>
      <div className="space-y-4">
        {goals.map(g => {
          const percent = Math.min((g.saved / g.target) * 100, 100);
          return (
            <div key={g.id} className="p-3 bg-gray-50 rounded border border-slate-200">
              <div className="flex justify-between font-bold text-sm mb-1">
                <span>{g.name}</span>
                <button onClick={() => {
                    const updated = goals.filter(gl => gl.id !== g.id);
                    setStored("goals", updated);
                    onUpdate();
                }} className="text-red-400">✕</button>
              </div>
              <div className="text-xs text-slate-500 mb-2">{g.saved.toFixed(2)} / {g.target.toFixed(2)} {g.currency}</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                <div className="bg-[#1b3326] h-2 rounded-full transition-all" style={{ width: `${percent}%` }}></div>
              </div>
              <div className="flex gap-2">
                <select id={`acc-${g.id}`} className="border p-1 rounded text-xs flex-1"><option value="">Счет...</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                <input id={`amt-${g.id}`} type="number" className="border p-1 rounded w-16 text-xs" placeholder="Сумма" />
                <button onClick={() => {
                    const accId = (document.getElementById(`acc-${g.id}`) as HTMLSelectElement).value;
                    const amt = (document.getElementById(`amt-${g.id}`) as HTMLInputElement).value;
                    contribute(g.id, accId, Number(amt));
                }} className="bg-[#263238] hover:bg-[#37474f] text-white px-3 rounded text-xs">+</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}