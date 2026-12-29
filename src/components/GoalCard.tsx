"use client";
import { useState } from "react";
import { getStored, setStored } from "@/lib/store";

export default function GoalCard({ goal, accounts, onUpdate }: { goal: any, accounts: any[], onUpdate: () => void }) {
  const [amount, setAmount] = useState("");
  const [accId, setAccId] = useState("");

  const percent = Math.min((goal.saved / goal.target) * 100, 100);

  const handleContribute = () => {
    const val = parseFloat(amount);
    if (!val || !accId) return;

    const accs = getStored("accounts", []);
    const accIdx = accs.findIndex((a: any) => a.id === accId);
    if (accIdx > -1 && accs[accIdx].balance >= val) {
      accs[accIdx].balance -= val;
      setStored("accounts", accs);

      const goals = getStored("goals", []);
      const gIdx = goals.findIndex((g: any) => g.id === goal.id);
      if (gIdx > -1) {
        goals[gIdx].saved += val;
        setStored("goals", goals);
      }
      onUpdate();
      setAmount("");
    } else {
      alert("Недостаточно средств");
    }
  };

  return (
    <div className="card">
      <h3 className="font-bold">{goal.name}</h3>
      <div className="w-full bg-gray-200 rounded-full h-2.5 my-2">
        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${percent}%` }}></div>
      </div>
      <p className="text-sm">{goal.saved} / {goal.target} {goal.currency}</p>
      <div className="flex gap-2 mt-2">
        <select value={accId} onChange={(e) => setAccId(e.target.value)} className="border p-1 rounded text-sm">
          <option value="">Счет...</option>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" className="border p-1 rounded w-20" placeholder="Сумма" />
        <button onClick={handleContribute} className="bg-blue-500 text-white p-1 rounded text-sm">Пополнить</button>
      </div>
    </div>
  );
}