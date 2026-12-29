"use client";
import { useState } from "react";
import { getStored, setStored } from "@/lib/store";

export default function CSVImport({ accounts, onImport }: { accounts: any[], onImport: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedAcc, setSelectedAcc] = useState(accounts[0]?.id || "");

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedAcc) return;

    const text = await file.text();
    const lines = text.split("\n");
    const accs = getStored("accounts", []);
    const trans = getStored("transactions", []);
    const accIdx = accs.findIndex(a => a.id === selectedAcc);

    if (accIdx === -1) return;

    for (const line of lines.slice(1)) {
        const parts = line.split(/[;,]/);
        if (parts.length < 2) continue;
        const amount = parseFloat(parts[parts.length - 1]);
        const comment = parts[1];
        if (isNaN(amount)) continue;

        accs[accIdx].balance = Number(accs[accIdx].balance) + amount;
        trans.push({
            id: Date.now().toString() + Math.random(),
            amount,
            accountId: selectedAcc,
            category: "Другое",
            comment,
            date: new Date().toISOString()
        });
    }

    setStored("accounts", accs);
    setStored("transactions", trans);
    onImport();
    setIsOpen(false);
    alert("Импорт завершен!");
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="bg-[#263238] text-white px-4 py-2 rounded hover:bg-[#37474f] transition-colors">Импорт CSV</button>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Импорт выписки</h2>
            <label className="text-xs text-slate-500 mb-1 block">Выберите счет для зачисления</label>
            <select value={selectedAcc} onChange={e => setSelectedAcc(e.target.value)} className="border p-2 w-full mb-4">
                <option value="">Выберите...</option>
                {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <input type="file" accept=".csv" onChange={handleImport} className="mb-4 text-sm w-full" />
            <div className="flex gap-2">
                <button onClick={() => setIsOpen(false)} className="bg-gray-200 px-4 py-2 rounded flex-1">Отмена</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}