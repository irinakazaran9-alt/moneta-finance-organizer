"use client";
import { useState } from "react";
import Link from "next/link";

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const email = "supportmoneta@gmail.com";

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
      <footer className="bg-[#1b3326] text-white mt-12 py-8 px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-2">О сервисе Монета</h3>
            <p className="text-sm text-slate-300">
              Приватный финансовый органайзер без регистрации и платных подписок. 
              Все ваши данные надежно хранятся только на вашем устройстве.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-2">Обратная связь и предложения</h3>
            <div className="flex items-center gap-3">
              <a href={`mailto:${email}`} className="text-sm underline">{email}</a>
              <button 
                onClick={copyEmail}
                className="bg-[#263238] hover:bg-[#37474f] text-white px-2 py-1 rounded text-xs transition-colors"
              >
                {copied ? "Скопировано!" : "Скопировать"}
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-4 border-t border-slate-700 text-center text-xs text-slate-400">
          © 2026 Монета. Все права защищены. <Link href="/privacy" className="hover:underline ml-4">Политика конфиденциальности</Link>
        </div>
      </footer>
  );
}