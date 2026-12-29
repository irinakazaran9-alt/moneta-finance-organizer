"use client";
import { useState } from "react";
import { getStored, setStored } from "@/lib/store";

export default function SubscriptionsComponent({ subs, categories, accounts, onUpdate }: { subs: any[], categories: any[], accounts: any[], onUpdate: () => void }) {
  const [newSub, setNewSub] = useState({ name: "", amount: "", categoryId: "", day: "" });

  const addSub = () => {
    if (!newSub.name || !newSub.amount) return;
    const current = getStored("subs", []);
    const cat = categories.find(c => c.id === newSub.categoryId) || categories[0];
    const updated = [...current, { 
        id: Date.now().toString(), 
        name: newSub.name, 
        amount: Number(newSub.amount), 
        currency: "UAH", 
        dayOfMonth: Number(newSub.day),
        categoryName: cat.name
    }];
    setStored("subs", updated);
    setNewSub({ name: "", amount: "", categoryId: "", day: "" });
    onUpdate();
  };

  const pay = (sub: any, accId: string) => {
    if (!accId) return;
    const accs = getStored("accounts", []);
    const idx = accs.findIndex(a => a.id === accId);
    if (idx > -1) {
        accs[idx].balance -= sub.amount;
        setStored("accounts", accs);
        
        const trans = getStored("transactions", []);
        trans.push({ 
            id: Date.now().toString(), 
            amount: -sub.amount, 
            accountId: accId, 
            category: sub.categoryName, 
            comment: `Оплата подписки: ${sub.name}`, 
            date: new Date().toISOString() 
        });
        setStored("transactions", trans);
        onUpdate();
        alert("Оплачено!");
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-[#234231]">Регулярные платежи</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6 text-sm">
        <input value={newSub.name} onChange={e => setNewSub({...newSub, name: e.target.value})} placeholder="Название" className="border p-2 rounded col-span-2" />
        <input value={newSub.amount} onChange={e => setNewSub({...newSub, amount: e.target.value})} type="number" placeholder="Сумма" className="border p-2 rounded" />
        <input value={newSub.day} onChange={e => setNewSub({...newSub, day: e.target.value})} type="number" placeholder="День" className="border p-2 rounded" />
        <select value={newSub.categoryId} onChange={e => setNewSub({...newSub, categoryId: e.target.value})} className="border p-2 rounded col-span-2">
            {categories.map(c => <option key={c.id || c.name} value={c.id || c.name}>{c.name}</option>)}
        </select>
        <button onClick={addSub} className="bg-[#263238] hover:bg-[#37474f] text-white p-2 rounded col-span-2 transition-colors font-medium">Добавить платеж</button>
      </div>
      <div className="space-y-3">
        {subs.map(s => (
          <div key={s.id} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-slate-200">
            <div>
              <p className="font-bold text-sm">{s.name}</p>
              <p className="text-xs text-slate-500">{s.amount} {s.currency} (день: {s.dayOfMonth})</p>
            </div>
            <div className="flex gap-2">
              <select id={`pay-acc-${s.id}`} className="border p-1 rounded text-xs"><option value="">Счет...</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
              <button onClick={() => {
                  const accId = (document.getElementById(`pay-acc-${s.id}`) as HTMLSelectElement).value;
                  pay(s, accId);
              }} className="bg-[#263238] hover:bg-[#37474f] text-white px-3 py-1 rounded text-xs transition-colors">Оплатить</button>
              <button onClick={() => {
                  const updated = subs.filter(it => it.id !== s.id);
                  setStored("subs", updated);
                  onUpdate();
              }} className="text-red-400 ml-2">✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}