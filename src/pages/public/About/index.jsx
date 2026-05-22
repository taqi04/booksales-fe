import { Link } from "react-router-dom";

// Data value ditulis sebagai array agar mudah ditambah/diubah tanpa mengubah markup card.
const values = [
  {
    title: "Kurasi yang terasa personal",
    description: "Katalog dibuat mudah dipindai, dari genre sampai stok, agar pembaca cepat menemukan buku yang cocok.",
  },
  {
    title: "Belanja tanpa terburu-buru",
    description: "Pembaca bisa masuk detail buku, memilih jumlah, menyimpan ke keranjang, lalu checkout saat sudah yakin.",
  },
  {
    title: "Bantuan saat kamu butuh",
    description: "Kalau ada pertanyaan soal buku, stok, atau pembayaran, kamu bisa langsung kirim pesan dari halaman contact.",
  },
];

// Halaman About menjelaskan manfaat BookSales dari sisi customer.
export default function About() {
  return (
    <section className="bg-[#faf8f3] antialiased dark:bg-gray-900">
      <div className="mx-auto max-w-screen-xl px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase text-indigo-700">About BookSales</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-gray-950 dark:text-white md:text-6xl">
              Toko buku online yang dibuat nyaman untuk menemukan bacaan baru.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-600 dark:text-gray-400 md:text-lg">
              BookSales hadir untuk membantu kamu memilih buku dengan lebih mudah:
              jelajahi genre, lihat detail buku, simpan pilihan ke keranjang,
              lalu checkout saat sudah yakin.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/books"
                className="rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Jelajahi Buku
              </Link>
              <Link
                to="/contact"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                Kirim Pertanyaan
              </Link>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-3xl bg-gray-950 p-6 text-white shadow-2xl shadow-gray-900/20">
            <div className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-indigo-500/40 blur-3xl" />
            <div className="absolute -bottom-20 left-8 h-56 w-56 rounded-full bg-teal-400/30 blur-3xl" />
            <div className="relative">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-sm font-semibold text-indigo-100">Reading flow</p>
                <div className="mt-5 space-y-4">
                  {["Pilih genre", "Buka detail buku", "Simpan ke keranjang", "Checkout"].map((item, index) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-gray-950">
                        {index + 1}
                      </span>
                      <span className="font-semibold">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-4 text-gray-950">
                  <p className="text-3xl font-bold">5</p>
                  <p className="text-xs font-semibold text-gray-500">Genre aktif</p>
                </div>
                <div className="rounded-2xl bg-white p-4 text-gray-950">
                  <p className="text-3xl font-bold">24/7</p>
                  <p className="text-xs font-semibold text-gray-500">Katalog online</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {values.map((item) => (
            <article key={item.title} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h2 className="text-lg font-bold text-gray-950 dark:text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
