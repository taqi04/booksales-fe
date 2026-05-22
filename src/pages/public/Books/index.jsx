import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCover from "../../../components/BookCover";
import { getBooks } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";

// Helper untuk mengubah harga menjadi format Rupiah.
const formatCurrency = (value) => {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) return value ?? "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(numberValue);
};

// Halaman katalog: menampilkan buku dari API, filter genre, dan pencarian.
export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const selectedGenre = searchParams.get("genre") ?? "all";

  useEffect(() => {
    // Mengambil data buku dan genre secara paralel agar loading lebih cepat.
    const fetchData = async () => {
      try {
        setErrorMessage("");
        const [booksData, genresData] = await Promise.all([
          getBooks(),
          getGenres(),
        ]);

        setBooks(booksData);
        setGenres(genresData);
      } catch (error) {
        setErrorMessage("Gagal mengambil data buku.");
        console.error("Error get public books:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Lookup id genre ke nama genre, dipakai saat search dan badge genre.
  const genreNames = useMemo(
    () =>
      genres.reduce((names, genre) => {
        names[genre.id] = genre.name;
        return names;
      }, {}),
    [genres]
  );

  // Buku yang tampil adalah hasil gabungan filter genre dan kata pencarian.
  const filteredBooks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const genreFilteredBooks =
      selectedGenre === "all"
        ? books
        : books.filter((book) => String(book.genre_id) === selectedGenre);

    if (!normalizedQuery) return genreFilteredBooks;

    return genreFilteredBooks.filter((book) => {
      const searchableText = [
        book.title,
        book.author?.name,
        genreNames[book.genre_id],
        book.genre?.name,
        book.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [books, genreNames, searchQuery, selectedGenre]);

  // Menyimpan pilihan genre ke URL agar bisa dibuka langsung, misalnya /books?genre=2.
  const handleSelectGenre = (genreId) => {
    if (genreId === "all") {
      setSearchParams({});
      return;
    }

    setSearchParams({ genre: genreId });
  };

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-8">
          <p className="text-sm font-semibold uppercase text-indigo-700">Book catalog</p>
          <h1 className="mt-3 text-3xl font-bold text-gray-950 dark:text-white md:text-5xl">
            Katalog Buku
          </h1>
          <p className="mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
            Pilih buku favoritmu, buka detailnya, tentukan jumlah pembelian,
            lalu masukkan ke keranjang atau langsung checkout.
          </p>
          <Link
            to="/cart"
            className="mt-6 inline-flex rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Lihat Keranjang
          </Link>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => handleSelectGenre("all")}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
              selectedGenre === "all"
                ? "bg-gray-950 text-white"
                : "bg-white text-gray-700 shadow-sm hover:text-indigo-700"
            }`}
          >
            Semua Buku
          </button>
          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => handleSelectGenre(String(genre.id))}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedGenre === String(genre.id)
                  ? "bg-gray-950 text-white"
                  : "bg-white text-gray-700 shadow-sm hover:text-indigo-700"
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <label htmlFor="book-search" className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
            Cari buku
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="book-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari judul, author, genre, atau deskripsi..."
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                Reset
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Menampilkan {filteredBooks.length} dari {books.length} buku.
          </p>
        </div>

        {isLoading && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-96 animate-pulse rounded-2xl bg-white shadow-sm" />
            ))}
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {!isLoading && !errorMessage && filteredBooks.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            Buku yang kamu cari belum ditemukan.
          </div>
        )}

        {!isLoading && !errorMessage && filteredBooks.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBooks.map((book) => (
              <article
                key={book.id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
              >
                <Link to={`/books/${book.id}`} className="relative block aspect-[4/5] bg-gray-100 dark:bg-gray-700">
                  <BookCover
                    author={book.author?.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    cover={book.cover_url ?? book.cover_photo ?? book.cover}
                    fallbackClassName="flex h-full w-full items-center justify-center bg-gray-100 px-5 text-center text-sm font-semibold text-gray-500"
                    title={book.title}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
                    {genreNames[book.genre_id] ?? book.genre?.name ?? "Genre"}
                  </span>
                </Link>
                <div className="p-5">
                  <h2 className="line-clamp-1 text-lg font-bold text-gray-950 dark:text-white">
                    {book.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    {book.author?.name ?? "Author"}
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                    {book.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <p className="font-bold text-gray-950 dark:text-white">
                      {formatCurrency(book.price)}
                    </p>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      book.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      Stock {book.stock}
                    </span>
                  </div>

                  <Link
                    to={`/books/${book.id}`}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Lihat Detail
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
