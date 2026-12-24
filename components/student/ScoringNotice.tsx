import Link from "next/link";

export type ScoringStatus = "processing" | "failed";

export function ScoringNotice({ status }: { status: ScoringStatus }) {
  const failed = status === "failed";

  return (
    <section className="rounded-3xl bg-primary p-6 sm:p-8 lg:p-12 text-white animate-fadeIn">
      <h2 className="font-hanken text-3xl md:text-4xl font-bold leading-tight tracking-tight text-balance">
        {failed ? "Penilaian tes Anda tertunda" : "Tes Anda sedang dinilai"}
      </h2>
      <p className="mt-4 max-w-prose font-inter text-base leading-relaxed text-blue-100">
        {failed
          ? "Semua jawaban sudah tersimpan, jadi Anda tidak perlu mengulang tes. Hubungi admin kampus untuk mengulang penilaiannya."
          : "Semua jawaban sudah diterima. Hasilnya muncul begitu penilaian writing dan speaking selesai."}
      </p>
      {!failed && (
        <Link
          href="/student/result"
          className="mt-7 inline-flex min-h-12 items-center rounded-full bg-white px-7 font-inter text-sm font-semibold text-primary transition-colors hover:bg-teal-50 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
        >
          Lihat status penilaian
        </Link>
      )}
    </section>
  );
}
