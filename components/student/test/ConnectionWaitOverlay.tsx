export default function ConnectionWaitOverlay() {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="connection-wait-title"
      aria-describedby="connection-wait-text"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-gray-900">
        <span aria-hidden="true" className="material-symbols-outlined text-4xl text-amber-600">
          wifi_off
        </span>
        <h2 id="connection-wait-title" className="mt-3 font-hanken text-xl font-bold text-gray-900 dark:text-white">
          Waktu seksi ini habis
        </h2>
        <p id="connection-wait-text" className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Internet Anda terputus. Seksi berikutnya terbuka sendiri setelah koneksi kembali, dan waktunya
          baru berjalan saat itu. Jangan tutup halaman ini.
        </p>
        <p className="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
          Jawaban yang belum terkirim hanya diterima sampai 30 detik setelah waktu habis.
        </p>
      </div>
    </div>
  );
}
