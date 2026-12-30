import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#cfe8b0] flex items-center justify-center p-6">
      <div className="bg-white/65 backdrop-blur-md border border-white/80 rounded-3xl shadow-lg p-10 max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-slate-800 mb-8">Политика конфиденциальности</h1>
        <ul className="space-y-6 text-slate-700 text-lg mb-10">
          <li className="flex gap-4"><span>✅</span> Ваш финансовый учёт хранится исключительно локально в вашем браузере.</li>
          <li className="flex gap-4"><span>✅</span> Мы не собираем персональные данные, не требуем регистраций и паролей.</li>
          <li className="flex gap-4"><span>✅</span> Никакая информация не передаётся на сторонние серверы.</li>
        </ul>
        <Link href="/" className="block text-center w-full bg-[#1b3326] text-white py-3 rounded-xl hover:bg-[#2c4d3b] transition">
          Вернуться в органайзер
        </Link>
      </div>
    </main>
  );
}
