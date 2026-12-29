"use client";

import { contributeGoal } from "@/lib/actions";

export default function GoalCard({ goal, accounts }: { goal: any, accounts: any[] }) {
  const percent = Math.min((goal.saved / goal.target) * 100, 100);
  return (
    <div className="card">
      <h3 className="font-bold">{goal.name}</h3>
      <div className="w-full bg-gray-200 rounded-full h-2.5 my-2">
        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${percent}%` }}></div>
      </div>
      <p className="text-sm">{goal.saved} / {goal.target} {goal.currency}</p>
      <form action={async (data) => {
          const accId = data.get("accountId") as string;
          const amount = parseFloat(data.get("amount") as string);
          await contributeGoal(goal.id, accId, amount);
      }} className="flex gap-2 mt-2">
        <select name="accountId" className="border p-1 rounded text-sm"><option value="">Счет...</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        <input name="amount" type="number" className="border p-1 rounded w-20" placeholder="Сумма" />
        <button className="bg-blue-500 text-white p-1 rounded text-sm">Пополнить</button>
      </form>
    </div>
  );
}