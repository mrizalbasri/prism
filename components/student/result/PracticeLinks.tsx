import Link from "next/link";
import { SKILLS } from "./skills";

export default function PracticeLinks() {
  return (
    <section
      aria-labelledby="practice-links-heading"
      className="flex flex-col gap-8 rounded-3xl border border-gray-150 bg-white p-6 shadow-sm sm:p-8 md:p-10 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="max-w-md">
        <h2 id="practice-links-heading" className="font-hanken text-xl font-bold text-gray-900">
          Siap Meningkatkan Kemampuan Bahasa Inggris Anda?
        </h2>
        <p className="mt-2 font-inter text-base leading-relaxed text-gray-600">
          Lanjutkan latihan mandiri di modul PRISM, mulai dari bidang yang skornya paling rendah.
        </p>
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3">
        {SKILLS.map(({ key, name, icon, tile }) => (
          <Link
            key={key}
            href={`/student/${key}`}
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl border px-4 font-hanken text-sm font-bold transition-shadow hover:shadow-md ${tile}`}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">{icon}</span>
            {name}
          </Link>
        ))}
      </div>
    </section>
  );
}
