"use client";
import { useState, useRef } from "react";
import { getStored, setStored } from "@/lib/store";

const shopsByCountry: any = {
  "Украина": { "Продукты": ["Супермаркет", "Фруктовый магазин", "Кофейня", "Транспорт"], "Здоровье": ["Аптека", "Клиника"] },
  "Россия": { "Продукты": ["Пятёрочка", "Магнит", "ВкусВилл", "Ozon"], "Здоровье": ["Аптека"] },
  "Другая страна": { "Продукты": ["Супермаркет"], "Услуги": ["Парикмахерская", "Спортзал"] }
};

export default function TransactionForm({ accounts, categories, country, onUpdate }: { accounts: any[], categories: any[], country: string, onUpdate: () => void }) {
  const [comment, setComment] = useState("");
  const commentRef = useRef<HTMLInputElement>(null);
  const countryShops = shopsByCountry[country] || shopsByCountry["Другая страна"];

  const [form, setForm] = useState({ type: "expense", amount: "", accountId: "", categoryName: "", date: new Date().toISOString().split('T')[0] });

  const handleShopChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "Другое") {
        setComment("");
        commentRef.current?.focus();
    } else if (val) {
        setComment(val);
    }
  };

  const [amountError, setAmountError] = useState(false);
  const saveTransaction = () => {
    const accId = form.accountId || accounts[0]?.id;
    if (!accId || !form.amount) return setAmountError(true);

    const accs = getStored("accounts", []);
    const acc = accs.find(a => a.id === accId);
    if (!acc) return;
    if (form.type === "expense" && Number(acc.balance) < Number(form.amount)) {
        setAmountError(true);
        return;
    }
    setAmountError(false);
    const amount = Number(form.amount) * (form.type === "expense" ? -1 : 1);
    
    const accIdx = accs.findIndex(a => a.id === accId);
    if (accIdx > -1) {
        accs[accIdx].balance = Number(accs[accIdx].balance) + amount;
        setStored("accounts", accs);
        
        const trans = getStored("transactions", []);
        trans.push({
            id: Date.now().toString(),
            amount,
            accountId: accId,
            category: form.categoryName || categories[0]?.name,
            comment: comment || "Например: Супермаркет или Фруктовый магазин",
            date: form.date
        });
        setStored("transactions", trans);
        onUpdate();
        setForm({...form, amount: ""});
        setComment("");
        
        // Custom toast logic would go here, omitting as per instructions
    }
  };

  return (
    <div className="card grid grid-cols-1 md:grid-cols-2 gap-4">
      <h2 className="text-xl font-bold col-span-full text-[#1b3326]">Новая операция</h2>
      
      <div>
        <label className="block text-sm font-medium mb-1">Место / Магазин</label>
        <select className="border p-2 rounded w-full bg-white" onChange={handleShopChange}>
            <option value="">Выберите...</option>
            {Object.entries(countryShops).map(([cat, items]: any) => (
                <optgroup key={cat} label={cat}>{items.map((i: string) => <option key={i} value={i}>{i}</option>)}</optgroup>
            ))}
            <option value="Другое">✏️ Другое (вписать своё)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Тип операции</label>
        <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="border p-2 rounded w-full bg-white"><option value="income">Доход</option><option value="expense">Расход</option></select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Сумма</label>
        <input value={form.amount} onChange={e => { setForm({...form, amount: e.target.value}); setAmountError(false); }} type="number" step="0.01" placeholder="Например: 250" className={`border p-2 rounded w-full bg-white ${amountError ? "border-red-500 text-red-600" : ""}`} required />
        {amountError && <p className="text-red-500 text-xs mt-1">Недостаточно средств на счете</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Счет / Кошелек</label>
        <select value={form.accountId} onChange={e => setForm({...form, accountId: e.target.value})} className="border p-2 rounded w-full bg-white" required>
            <option value="">Выберите счет...</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Категория</label>
        <select value={form.categoryName} onChange={e => setForm({...form, categoryName: e.target.value})} className="border p-2 rounded w-full bg-white">
            {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Дата</label>
        <input value={form.date} onChange={e => setForm({...form, date: e.target.value})} type="date" className="border p-2 rounded w-full bg-white" />
      </div>

      <div className="col-span-full">
        <label className="block text-sm font-medium mb-1">Комментарий</label>
        <input ref={commentRef} value={comment} onChange={e => setComment(e.target.value)} placeholder="Впишите своё название или заметку" className="border p-2 rounded w-full bg-white" />
      </div>

      <button onClick={saveTransaction} disabled={accounts.length === 0} className="col-span-full bg-[#263238] text-white p-3 rounded hover:bg-[#37474f] transition-colors disabled:bg-gray-400 font-bold">
        Сохранить операцию
      </button>
    </div>
  );
}