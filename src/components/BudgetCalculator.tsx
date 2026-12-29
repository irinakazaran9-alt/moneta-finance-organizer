"use client";
import { useState } from "react";
import { getStored, setStored } from "@/lib/store";

export default function BudgetCalculator({ accounts, onUpdate }: { accounts: any[], onUpdate: () => void }) {
  const [income, setIncome] = useState(0);
  const [tax, setTax] = useState(0);
  const [selectedAcc, setSelectedAcc] = useState(accounts[0]?.id || "");

  const net = income - (income * tax / 100);
  
  const handleSave = () => {
    if (!selectedAcc || net <= 0) return;
    
    const accs = getStored("accounts", []);
    const idx = accs.findIndex(a => a.id === selectedAcc);
    if (idx > -1) {
        accs[idx].balance = Number(accs[idx].balance) + net;
        setStored("accounts", accs);
        
        const trans = getStored("transactions", []);
        trans.push({
            id: Date.now().toString(),
            amount: net,
            accountId: selectedAcc,
            category: "Зарплата",
            comment: "Зачисление дохода (калькулятор)",
            date: new Date().toISOString()
        });
        setStored("transactions", trans);
        onUpdate();
        alert("Доход успешно зачислен!");
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-4 text-[#234231]">Калькулятор бюджета (50/30/20)</h2>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div>
            <label className="text-xs text-slate-500">Сумма дохода</label>
            <input type="number" onChange={e => setIncome(Number(e.target.value))} placeholder="Доход" className="border p-2 w-full rounded" />
        </div>
        <div>
            <label className="text-xs text-slate-500">Налог %</label>
            <input type="number" onChange={e => setTax(Number(e.target.value))} placeholder="Налог %" className="border p-2 w-full rounded" />
        </div>
      </div>
      
      <div className="mb-4">
        <label className="text-xs text-slate-500">Зачислить на счет</label>
        <select value={selectedAcc} onChange={e => setSelectedAcc(e.target.value)} className="border p-2 w-full rounded">
            <option value="">Выберите счет...</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-6 bg-gray-50 p-3 rounded border border-slate-200">
        <div className="font-bold text-[#1b3326]">Чистый: {net.toFixed(2)}</div>
        <div className="text-blue-700">50% (Нужды): {(net * 0.5).toFixed(2)}</div>
        <div className="text-purple-700">30% (Желания): {(net * 0.3).toFixed(2)}</div>
        <div className="text-green-700">20% (Копилка): {(net * 0.2).toFixed(2)}</div>
      </div>
      
      <button onClick={handleSave} className="bg-[#263238] hover:bg-[#37474f] text-white w-full p-2 rounded transition-colors font-medium">
        Зачислить доход
      </button>
    </div>
  );
}