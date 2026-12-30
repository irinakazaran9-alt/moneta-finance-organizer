"use client";
import { useEffect, useState, Suspense } from "react";
import { getStored, setStored, initialCategories } from "@/lib/store";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import CSVImport from "@/components/CSVImport";
import ExportCSV from "@/components/ExportCSV";
import BudgetCalculator from "@/components/BudgetCalculator";
import GoalsComponent from "@/components/GoalsComponent";
import TransactionForm from "@/components/TransactionForm";
import ExpenseChart from "@/components/ExpenseChart";
import { useSearchParams } from "next/navigation";

function DashboardContent() {
  const searchParams = useSearchParams();
  const month = searchParams.get("month") || (new Date().getMonth() + 1).toString();
  const year = searchParams.get("year") || new Date().getFullYear().toString();

  const [isLoaded, setIsLoaded] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState([]);

  const refreshData = () => {
    setAccounts(getStored("accounts", []));
    setTransactions(getStored("transactions", []));
    setGoals(getStored("goals", []));
    
    const savedCats = getStored("categories", []);
    const mergedCategories = [...initialCategories];
    savedCats.forEach((saved: any) => {
        if (!mergedCategories.find(c => c.name === saved.name)) {
            mergedCategories.push(saved);
        }
    });
    setCategories(mergedCategories);
  };

  useEffect(() => {
    refreshData();
    setIsLoaded(true);
  }, []);

  const filtered = transactions.filter(t => {
    const d = new Date(t.date);
    return (d.getMonth() + 1).toString() === month && d.getFullYear().toString() === year;
  });

  const totalBalance = accounts.reduce((s, a) => s + Number(a.balance), 0);
  const totalGoalsSaved = goals.reduce((s, g) => s + Number(g.saved || 0), 0);
  const monthIncome = filtered.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const monthExpense = filtered.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const chartData = categories.filter(c => c.type === "expense").map(cat => ({
    name: cat.name,
    value: filtered.filter(t => t.category === cat.name && t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
  })).filter(d => d.value > 0);

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center">Загрузка...</div>;

  return (
    <main className="min-h-screen bg-[#cfe8b0]">
      <header className="bg-[#1b3326] text-white p-6 flex justify-between items-center border-b border-slate-700">
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <img src="/icon.svg" alt="Logo" className="w-10 h-10 rounded-xl shadow-sm" />
          Монета
        </h1>
        <div className="flex gap-4">
          <ExportCSV transactions={filtered} />
          <CSVImport accounts={accounts} onImport={refreshData} />
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <AboutSection />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="card"><h3 className="text-slate-500">Баланс</h3><p className="text-2xl font-bold">{totalBalance.toFixed(2)}</p></div>
          <div className="card"><h3 className="text-slate-500">Доход (мес)</h3><p className="text-2xl font-bold text-green-700">{monthIncome.toFixed(2)}</p></div>
          <div className="card"><h3 className="text-slate-500">Расход (мес)</h3><p className="text-2xl font-bold text-red-700">{monthExpense.toFixed(2)}</p></div>
          <div className="card"><h3 className="text-slate-500">В целях</h3><p className="text-2xl font-bold text-amber-500">{totalGoalsSaved.toFixed(2)}</p></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <BudgetCalculator accounts={accounts} onUpdate={refreshData} />
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 text-[#1b3326]">Расходы за период</h2>
            {chartData.length > 0 ? <ExpenseChart data={chartData} /> : <p className="text-gray-400 text-center py-10">Нет расходов за этот период</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 text-[#1b3326]">Мои счета</h2>
            <div className="grid gap-2 mb-4 text-sm">
              {accounts.map(acc => (
                <div key={acc.id} className="flex justify-between p-2 bg-gray-50 rounded border border-slate-200">
                  <span>{acc.name} ({acc.currency})</span>
                  <div className="flex gap-4 items-center">
                    <span className="font-bold">{Number(acc.balance).toFixed(2)}</span>
                    <button onClick={() => {
                      const updated = accounts.filter(a => a.id !== acc.id);
                      setStored("accounts", updated);
                      refreshData();
                    }} className="text-red-500">✕</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
               <input id="new-acc-name" placeholder="Название" className="border p-2 rounded text-sm" />
               <input id="new-acc-bal" type="number" placeholder="Баланс" className="border p-2 rounded text-sm" />
               <select id="new-acc-cur" className="border p-2 rounded text-sm"><option>UAH</option><option>USD</option><option>EUR</option></select>
               <button onClick={() => {
                 const name = (document.getElementById("new-acc-name") as HTMLInputElement).value;
                 const bal = (document.getElementById("new-acc-bal") as HTMLInputElement).value;
                 const cur = (document.getElementById("new-acc-cur") as HTMLSelectElement).value;
                 if (name && bal) {
                   const newAcc = { id: Date.now().toString(), name, balance: Number(bal), currency: cur };
                   const updated = [...accounts, newAcc];
                   setStored("accounts", updated);
                   refreshData();
                   (document.getElementById("new-acc-name") as HTMLInputElement).value = "";
                   (document.getElementById("new-acc-bal") as HTMLInputElement).value = "";
                 }
               }} className="bg-[#263238] text-white p-2 rounded hover:bg-[#37474f] transition-colors text-sm">Добавить счет</button>
            </div>
          </div>
          <GoalsComponent goals={goals} accounts={accounts} onUpdate={refreshData} />
        </div>

        <TransactionForm accounts={accounts} categories={categories} onUpdate={refreshData} />

        <div className="card">
          <h2 className="text-xl font-semibold mb-4 text-[#1b3326]">История операций</h2>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-400 border-b"><th>Дата</th><th>Комментарий</th><th>Сумма</th><th></th></tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className="border-b">
                  <td className="py-2">{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.comment || "-"}</td>
                  <td className={t.amount < 0 ? "text-red-500 font-mono" : "text-green-600 font-mono"}>{t.amount.toFixed(2)}</td>
                  <td className="text-right">
                    <button onClick={() => {
                      const updated = transactions.filter(tr => tr.id !== t.id);
                      setStored("transactions", updated);
                      const accs = [...accounts];
                      const accIdx = accs.findIndex(a => a.id === t.accountId);
                      if (accIdx > -1) {
                        accs[accIdx].balance = Number(accs[accIdx].balance) - t.amount;
                        setStored("accounts", accs);
                      }
                      refreshData();
                    }} className="text-red-400 hover:text-red-600">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => {
              if (confirm("Вы уверены, что хотите удалить все данные?")) {
                  localStorage.clear();
                  refreshData();
              }
          }} className="w-full mt-6 text-red-500 text-sm hover:underline">Очистить все данные</button>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <DashboardContent />
    </Suspense>
  );
}