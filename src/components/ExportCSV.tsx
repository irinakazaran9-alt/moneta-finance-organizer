"use client";

export default function ExportCSV({ transactions }: { transactions: any[] }) {
  const exportToCSV = () => {
    const headers = ["Дата", "Комментарий", "Сумма", "Категория"];
    const rows = transactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.comment || "Без названия",
      t.amount,
      t.category || "Другое"
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob(["\ufeff", csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    link.click();
  };

  return (
    <button onClick={exportToCSV} className="bg-[#263238] text-white px-4 py-2 rounded hover:bg-[#37474f] transition-colors">
      Экспорт в CSV
    </button>
  );
}