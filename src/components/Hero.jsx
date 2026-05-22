import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks } from "../_services/books";
import { getGenres } from "../_services/genres";
import { getCartItems } from "../_utils/cart";

// Data fallback dipakai agar hero tetap terlihat bagus jika API belum berhasil memuat buku.
const fallbackBooks = [
  {
    title: "The Hobbit",
    author: { name: "J.R.R. Tolkien" },
    genre: { name: "Fantasy" },
    cover_photo: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
  },
  {
    title: "The Great Gatsby",
    author: { name: "F. Scott Fitzgerald" },
    genre: { name: "Drama" },
    cover_photo: "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
  },
  {
    title: "Dune",
    author: { name: "Frank Herbert" },
    genre: { name: "Sci-Fi" },
    cover_photo: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
  },
];

// Mengambil field cover yang tersedia dari object buku.
const getCoverUrl = (book) => book.cover_url ?? book.cover_photo ?? book.cover;

// Hero adalah section utama halaman home.
// Component ini menampilkan CTA, ringkasan jumlah buku/genre/cart, dan preview rak buku.
export default function Hero() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [cartCount, setCartCount] = useState(() =>
    getCartItems().reduce((count, item) => count + Number(item.quantity ?? 0), 0)
  );

  useEffect(() => {
    // Mengambil ringkasan buku dan genre untuk angka statistik dan preview rak.
    const fetchSummary = async () => {
      try {
        const [booksData, genresData] = await Promise.all([getBooks(), getGenres()]);
        setBooks(booksData);
        setGenres(genresData);
      } catch (error) {
        console.error("Error get hero summary:", error.response?.data ?? error.message);
      }
    };

    fetchSummary();
  }, []);

  useEffect(() => {
    // Membuat angka cart di hero ikut berubah saat user menambah/menghapus item.
    const syncCart = () => {
      setCartCount(getCartItems().reduce((count, item) => count + Number(item.quantity ?? 0), 0));
    };

    window.addEventListener("storage", syncCart);
    window.addEventListener("cart-change", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("cart-change", syncCart);
    };
  }, []);

  // Jika data API belum ada, tampilkan buku fallback agar layout hero tetap terisi.
  const featuredBooks = useMemo(
    () => (books.length > 0 ? books.slice(0, 3) : fallbackBooks),
    [books]
  );

  // Ringkasan kecil di bawah CTA.
  const summary = [
    [books.length || "-", "Buku"],
    [genres.length || "-", "Genre"],
    [cartCount, "Keranjang"],
  ];

  return (
    <section className="relative overflow-hidden bg-[#faf8f3]">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(17,24,39,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(17,24,39,0.045)_1px,transparent_1px)] bg-[size:42px_42px]" />
      <div className="pointer-events-none absolute left-1/2 top-12 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-28 h-72 w-72 rounded-full bg-teal-200/40 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-76px)] max-w-screen-xl items-center gap-10 px-4 py-12 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div className="max-w-2xl animate-fade-up">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-sm">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-indigo-700 text-white">
              <span className="absolute h-8 w-8 animate-ping-soft rounded-full bg-indigo-400" />
              <span className="relative text-sm font-bold">B</span>
            </span>
            <span className="text-sm font-medium text-gray-700">
              Rak pilihanmu siap diisi
            </span>
          </div>

          <h1 className="text-4xl font-bold leading-tight text-gray-950 md:text-6xl">
            Cari buku, simpan ke keranjang, lalu checkout saat sudah yakin.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 md:text-lg">
            Jelajahi katalog berdasarkan genre, buka detail buku, pilih jumlah
            pembelian, dan lanjutkan pembayaran dari keranjang yang rapi.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/books"
              className="rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-gray-950/15 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Lihat Katalog
            </Link>
            <Link
              to="/cart"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700"
            >
              Buka Keranjang
            </Link>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {summary.map(([value, label]) => (
              <div key={label} className="rounded-lg border border-gray-200 bg-white/90 p-4 shadow-sm">
                <p className="text-2xl font-bold text-gray-950">{value}</p>
                <p className="mt-1 text-xs font-medium text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[600px]">
          <div className="absolute left-1/2 top-2 z-10 w-[min(380px,92vw)] -translate-x-1/2 rounded-[2rem] border border-gray-200 bg-white p-5 shadow-2xl shadow-gray-900/15">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-indigo-700">Today's shelf</p>
                <p className="text-xl font-bold text-gray-950">Pilihan hari ini</p>
              </div>
              <Link
                to="/cart"
                className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                Cart {cartCount}
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {featuredBooks.map((book, index) => (
                // Kartu kecil buku pilihan hari ini.
                <article
                  key={`${book.title}-${index}`}
                  className="animate-fade-up rounded-xl border border-gray-100 bg-gray-50 p-3 shadow-sm"
                  style={{ animationDelay: `${index * 130}ms` }}
                >
                  <div className="grid grid-cols-[72px_1fr] gap-4">
                    <img
                      src={getCoverUrl(book)}
                      alt={book.title}
                      className="h-28 w-[72px] rounded-lg object-cover shadow-md"
                    />
                    <div className="min-w-0 py-1">
                      <span className="inline-flex rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                        {book.genre?.name ?? "Book"}
                      </span>
                      <h2 className="mt-3 line-clamp-2 text-sm font-bold leading-5 text-gray-950">
                        {book.title}
                      </h2>
                      <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                        {book.author?.name ?? "Author"}
                      </p>
                      <div className="mt-3 h-1.5 rounded-full bg-gray-200">
                        <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${76 - index * 12}%` }} />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="absolute left-4 top-24 z-0 hidden h-28 w-28 animate-bounce-soft rounded-2xl border border-yellow-200 bg-yellow-100 p-4 shadow-lg xl:block">
            <p className="text-2xl font-black text-yellow-900">{featuredBooks.length}</p>
            <p className="mt-2 text-[11px] font-bold leading-tight text-yellow-900 xl:text-xs">
              Buku bisa masuk keranjang
            </p>
          </div>

          <div className="absolute bottom-16 right-0 hidden w-48 animate-float-slow rounded-2xl border border-teal-200 bg-white p-4 shadow-xl md:block">
            <p className="text-sm font-semibold text-gray-950">Checkout ready</p>
            <p className="mt-1 text-xs text-gray-500">Bayar per buku dari keranjang</p>
            <div className="mt-3 flex gap-1">
              <span className="h-2 flex-1 rounded-full bg-teal-500" />
              <span className="h-2 flex-1 rounded-full bg-indigo-500" />
              <span className="h-2 flex-1 rounded-full bg-rose-400" />
            </div>
          </div>

          <div className="absolute bottom-8 left-16 hidden h-14 w-14 animate-sparkle rounded-2xl border border-indigo-100 bg-white shadow-lg md:block" />
        </div>
      </div>
    </section>
  );
}
