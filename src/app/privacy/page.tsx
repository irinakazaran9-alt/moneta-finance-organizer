export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#cfe8b0] p-6">
      <header className="bg-[#1b3326] text-white p-4 rounded-lg mb-6">
        <h1 className="text-2xl font-bold">Политика конфиденциальности Монеты AI</h1>
      </header>
      <main className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
        <h2 className="text-xl font-semibold mb-4">Как мы храним ваши данные</h2>
        <p className="mb-4">В «Монете» ваша приватность — наш приоритет. Все введённые вами финансовые показатели (бюджет, цели, транзакции) сохраняются исключительно в локальном хранилище вашего браузера (localStorage).</p>
        <p className="mb-4">Мы не передаём ваши финансовые данные третьим лицам. Чат использует технологию ИИ для справочных ответов, но ваша информация остаётся на вашем устройстве.</p>
        <p>Используя чат, вы соглашаетесь с тем, что ИИ даёт советы исключительно для ознакомительных целей.</p>
      </main>
    </div>
  );
}