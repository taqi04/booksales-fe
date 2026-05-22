import { Link } from "react-router-dom";

// Step ini menjelaskan alur belanja customer di landing page.
const steps = [
  {
    label: "01",
    title: "Temukan buku yang pas",
    description: "Mulai dari genre, stok, harga, dan penulis tanpa perlu menebak-nebak.",
  },
  {
    label: "02",
    title: "Atur jumlah pembelian",
    description: "Masuk ke detail buku, pilih jumlah yang kamu mau, lalu simpan ke keranjang.",
  },
  {
    label: "03",
    title: "Checkout saat sudah yakin",
    description: "Keranjang menahan pilihanmu sampai kamu siap lanjut ke pembayaran.",
  },
];

// Section ini bukan testimonial asli, tapi penjelasan alur belanja yang mudah dipahami user.
export default function Testimonial() {
  return (
    <section className="bg-white py-16 dark:bg-gray-900">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase text-indigo-700">Alur belanja baru</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-gray-950 dark:text-white md:text-5xl">
              Pilih bukunya pelan-pelan, checkout-nya tetap cepat.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-gray-600 dark:text-gray-400">
              BookSales sekarang dibuat seperti toko buku yang nyaman: lihat isi
              buku dulu, tentukan jumlah, simpan pilihan, baru bayar ketika sudah
              yakin.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/books"
                className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Mulai dari katalog
              </Link>
              <Link
                to="/cart"
                className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                Lihat keranjang
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
            {steps.map((item, index) => (
              <article
                key={item.title}
                className="animate-fade-up rounded-2xl border border-gray-200 bg-[#faf8f3] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-950 text-sm font-bold text-white">
                  {item.label}
                </div>
                <h3 className="mt-6 text-lg font-semibold text-gray-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
