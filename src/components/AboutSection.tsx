import React from 'react';

const AboutSection = () => {
  return (
    <section className="py-16 px-6 bg-transparent">
      <div className="max-w-4xl mx-auto bg-white/65 backdrop-blur-md border border-white/80 rounded-3xl shadow-lg p-8 md:p-12">
        <h2 className="text-3xl font-bold text-slate-800 mb-6">О проекте «Монета»</h2>
        <p className="text-lg text-slate-700 mb-10 leading-relaxed">
          «Монета» — это ваш личный финансовый помощник, созданный для того, чтобы управление деньгами стало простым и понятным. Мы убрали сложные таблицы и лишнюю суету, чтобы вы могли легко вести учёт доходов, расходов, планировать цели и контролировать регулярные платежи. С «Монетой» вы всегда знаете, куда уходят деньги, и как достичь желаемого комфорта.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white/50 p-6 rounded-2xl border border-white/50">
            <h3 className="font-semibold text-slate-800 mb-2">100% конфиденциальность</h3>
            <p className="text-sm text-slate-600">Все ваши счета, цели и операции хранятся только на вашем устройстве в браузере и никуда не отправляются.</p>
          </div>
          <div className="bg-white/50 p-6 rounded-2xl border border-white/50">
            <h3 className="font-semibold text-slate-800 mb-2">Без регистрации</h3>
            <p className="text-sm text-slate-600">Открыли сайт и сразу пользуетесь. Никаких паролей, почт и долгой настройки — всё готово к работе.</p>
          </div>
          <div className="bg-white/50 p-6 rounded-2xl border border-white/50">
            <h3 className="font-semibold text-slate-800 mb-2">Правило 50/30/20</h3>
            <p className="text-sm text-slate-600">Наглядное и простое распределение бюджета на нужды, желания и финансовую подушку.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
