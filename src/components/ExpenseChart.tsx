"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function ExpenseChart({ data }: { data: any[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const sortedData = [...data].sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
        <table className="w-full text-xs">
          <tbody>
            {sortedData.map((d, index) => (
              <tr key={d.name} className="border-b last:border-0">
                <td className="p-2 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  {d.name}
                </td>
                <td className="p-2 text-right">{((d.value / total) * 100).toFixed(0)}%</td>
                <td className="p-2 text-right font-medium">{d.value.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
