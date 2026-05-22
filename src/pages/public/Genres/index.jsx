import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";

// Membuat SVG banner fallback agar genre baru tetap punya gambar walau belum diisi admin.
const createGenreBanner = (startColor, endColor, highlightColor) =>
  `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 360">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${startColor}"/>
          <stop offset="100%" stop-color="${endColor}"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="${highlightColor}" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="${highlightColor}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="360" fill="url(#bg)"/>
      <circle cx="690" cy="70" r="170" fill="url(#glow)"/>
      <circle cx="170" cy="300" r="150" fill="${highlightColor}" opacity="0.2"/>
      <path d="M190 245 C280 170 360 170 450 245 C540 170 620 170 710 245 L710 285 C620 215 540 215 450 285 C360 215 280 215 190 285 Z" fill="#ffffff" opacity="0.92"/>
      <path d="M450 245 L450 285" stroke="${startColor}" stroke-width="8" stroke-linecap="round" opacity="0.35"/>
      <path d="M250 115 L275 165 L330 172 L290 210 L300 265 L250 238 L200 265 L210 210 L170 172 L225 165 Z" fill="#ffffff" opacity="0.55"/>
      <path d="M610 85 L625 115 L658 120 L634 143 L640 176 L610 160 L580 176 L586 143 L562 120 L595 115 Z" fill="#ffffff" opacity="0.38"/>
    </svg>
  `)}`;

// Style visual yang dipakai bergantian untuk setiap genre.
const genreStyles = [
  {
    accent: "from-indigo-500 to-sky-500",
    bg: "bg-indigo-50",
    fallbackImage: createGenreBanner("#4f46e5", "#0284c7", "#facc15"),
    image: createGenreBanner("#4f46e5", "#0284c7", "#facc15"),
    text: "text-indigo-700",
  },
  {
    accent: "from-rose-500 to-orange-400",
    bg: "bg-rose-50",
    fallbackImage: createGenreBanner("#e11d48", "#f97316", "#fde68a"),
    image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80",
    text: "text-rose-700",
  },
  {
    accent: "from-emerald-500 to-teal-400",
    bg: "bg-emerald-50",
    fallbackImage: createGenreBanner("#059669", "#0f766e", "#bbf7d0"),
    image: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=900&q=80",
    text: "text-emerald-700",
  },
  {
    accent: "from-violet-500 to-fuchsia-500",
    bg: "bg-violet-50",
    fallbackImage: createGenreBanner("#7c3aed", "#c026d3", "#ddd6fe"),
    image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=900&q=80",
    text: "text-violet-700",
  },
  {
    accent: "from-amber-500 to-yellow-400",
    bg: "bg-amber-50",
    fallbackImage: createGenreBanner("#d97706", "#ca8a04", "#fef3c7"),
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80",
    text: "text-amber-700",
  },
];

// Halaman genre mengambil data dari database dan menghitung jumlah buku tiap genre.
export default function Genres() {
  const [genres, setGenres] = useState([]);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Ambil genre dan buku bersamaan agar bisa menampilkan jumlah buku per genre.
    const fetchGenres = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [genresData, booksData] = await Promise.all([
          getGenres(),
          getBooks(),
        ]);

        setGenres(genresData);
        setBooks(booksData);
      } catch (error) {
        setGenres([]);
        setBooks([]);
        setErrorMessage("Gagal mengambil data genre dari server.");
        console.error("Error get genres:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGenres();
  }, []);

  // Menghitung berapa buku yang punya genre_id tertentu.
  const genreCounts = useMemo(
    () =>
      books.reduce((counts, book) => {
        counts[book.genre_id] = (counts[book.genre_id] ?? 0) + 1;
        return counts;
      }, {}),
    [books]
  );

  // Mengambil maksimal 3 judul buku sebagai preview di kartu genre.
  const bookPreviewByGenre = useMemo(
    () =>
      books.reduce((previews, book) => {
        const current = previews[book.genre_id] ?? [];

        if (current.length < 3) {
          previews[book.genre_id] = [...current, book.title];
        }

        return previews;
      }, {}),
    [books]
  );

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 p-6 text-white shadow-sm md:p-8">
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sky-500/25 blur-3xl" />
          <div className="absolute -bottom-14 left-1/3 h-44 w-44 rounded-full bg-rose-500/20 blur-3xl" />

          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase text-indigo-200">Reading moods</p>
              <h1 className="mt-3 text-3xl font-bold md:text-5xl">Genre Buku</h1>
              <p className="mt-4 max-w-2xl text-gray-300">
                Pilih suasana bacaanmu, lalu langsung masuk ke katalog yang sudah
                otomatis ter-filter sesuai genre pilihanmu.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-2xl font-bold">{genres.length}</p>
                <p className="text-xs text-gray-300">Genre aktif</p>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-2xl font-bold">{books.length}</p>
                <p className="text-xs text-gray-300">Buku tersedia</p>
              </div>
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 text-sm font-semibold text-gray-600 shadow-sm">
            Memuat genre dan jumlah buku...
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {!isLoading && !errorMessage && genres.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            Belum ada data genre.
          </div>
        )}

        {!isLoading && !errorMessage && genres.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {genres.map((genre, index) => {
              const bookCount = genreCounts[genre.id] ?? 0;
              const previews = bookPreviewByGenre[genre.id] ?? [];
              const percentage = Math.max((bookCount / Math.max(books.length, 1)) * 100, 12);
              const style = genreStyles[index % genreStyles.length];
              const bannerImage = genre.banner_image || style.image;

              return (
                <article
                  className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
                  key={genre.id}
                >
                  <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${style.accent}`} />
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={bannerImage}
                      alt={`Ilustrasi genre ${genre.name}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.src = style.fallbackImage;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-gray-950/10 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                      <h2 className="text-2xl font-bold text-white">{genre.name}</h2>
                      <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 shadow-sm">
                        {bookCount} buku
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="min-h-16 text-sm leading-6 text-gray-600 dark:text-gray-400">
                      {genre.description ?? "Tidak ada deskripsi."}
                    </p>

                    <div className="mt-5 space-y-2">
                      {previews.length > 0 ? (
                        previews.map((title) => (
                          <div
                            className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                            key={title}
                          >
                            <span className={`h-2 w-2 rounded-full bg-gradient-to-r ${style.accent}`} />
                            <span className="line-clamp-1">{title}</span>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:bg-gray-700">
                          Belum ada buku di genre ini.
                        </div>
                      )}
                    </div>

                    <div className="mt-6 h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                      <div
                        className={`h-2 rounded-full bg-gradient-to-r ${style.accent}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <Link
                      to={`/books?genre=${genre.id}`}
                      className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Lihat buku genre ini
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
