import React from 'react';

const AboutSection = () => {
  return (
    <section className="py-16 px-6 bg-transparent">
      <div className="max-w-4xl mx-auto bg-white/65 backdrop-blur-md border border-white/80 rounded-3xl shadow-lg p-8 md:p-12">
        <h2 className="text-3xl font-bold text-slate-800 mb-6">О проекте «Монета»</h2>
        <p className="text-lg text-slate-700 mb-10 leading-relaxed">
          Мы развиваем бесплатный и удобный финансовый органайзер «Монета». Если наш сервис оказался для вас полезным, вы можете поддержать развитие проекта любой комфортной суммой — каждая ваша монетка поможет нам делать сайт ещё лучше!
        </p>
        <a href="https://send.monobank.ua/jar/5WJ552bD9T" target="_blank" rel="noopener noreferrer" className="inline-block bg-[#1b3326] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#2c4d3b] transition">
          Поддержать проект
        </a>

      </div>
    </section>
  );
};

export default AboutSection;
