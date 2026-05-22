import { Link } from "react-router-dom";

// Footer public dibuat singkat agar tidak mengulang menu navbar terlalu banyak.
export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div className="min-w-0">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-950 text-xs font-bold text-white">
              B
            </span>
            <span className="text-base font-bold text-gray-950 dark:text-white">BookSales</span>
          </Link>
          <p className="mt-2 max-w-xl text-xs leading-5 text-gray-500 dark:text-gray-400">
            Temukan buku, simpan pilihan ke keranjang, dan checkout saat sudah yakin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-gray-500">Copyright 2026 BookSales.</span>
          <Link to="/contact" className="font-semibold text-indigo-700 hover:text-indigo-900">
            Bantuan
          </Link>
        </div>
      </div>
    </footer>
  );
}
