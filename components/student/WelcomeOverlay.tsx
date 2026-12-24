import React from 'react';
import HeroPrism from '@/components/landing/HeroPrism';

interface WelcomeOverlayProps {
  onStartTest: () => void;
}

export function WelcomeOverlay({ onStartTest }: WelcomeOverlayProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-primary text-white animate-fadeIn">
      <div className="p-6 sm:p-8 lg:max-w-[34rem] lg:p-12">
        <h2 className="font-hanken text-3xl md:text-4xl font-bold leading-tight tracking-tight text-balance">
          Selesaikan Placement Test Anda
        </h2>
        <p className="mt-4 font-inter text-base leading-relaxed text-blue-100">
          Tes ini mengukur enam kemampuan bahasa Inggris Anda sebelum modul latihan dibuka. Siapkan sekitar 55 menit dan mikrofon untuk bagian speaking.
        </p>
        <button
          onClick={onStartTest}
          className="group mt-7 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-7 font-inter text-sm font-semibold text-primary transition-colors hover:bg-teal-50 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
        >
          Mulai Placement Test
          <span className="material-symbols-outlined text-lg transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
        </button>
      </div>
      <HeroPrism
        onDark
        className="block h-64 w-full sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-full lg:w-[62%] lg:overflow-visible [&_text]:fill-[#0e2034] [&_text]:text-[30px] [&_text]:font-bold"
      />
    </section>
  );
}
