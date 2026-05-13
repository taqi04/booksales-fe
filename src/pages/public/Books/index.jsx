import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBooks } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";
import { createTransaction } from "../../../_services/transactions";

const API_URL = "http://127.0.0.1:8000";

const BOOK_COVER_FALLBACKS = {
  bumi: "https://books.google.com/books/content?id=BsU8DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  "laskar pelangi": "https://books.google.com/books/content?id=S0ZNe2iqM54C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  "bumi manusia": "https://books.google.com/books/content?id=lxoTAAAAMAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  supernova: "https://books.google.com/books/content?id=Fs2yzwEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
};

const formatCurrency = (value) => {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return value ?? "-";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(numberValue);
};

const getBookCoverUrl = (cover) => {
  if (!cover) return "";
  const coverPath = String(cover);

  if (coverPath.startsWith("http")) return coverPath;
  if (coverPath.startsWith("/")) return `${API_URL}${coverPath}`;

  return `${API_URL}/storage/books/${coverPath}`;
};

const getFallbackCoverUrl = (title) => {
  const normalizedTitle = String(title ?? "").toLowerCase();
  const fallbackKey = Object.keys(BOOK_COVER_FALLBACKS).find((key) =>
    normalizedTitle.includes(key)
  );

  return fallbackKey ? BOOK_COVER_FALLBACKS[fallbackKey] : "";
};

export default function Books() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [checkoutBookId, setCheckoutBookId] = useState(null);

  useEffect(() => {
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

  const genreNames = genres.reduce((names, genre) => {
    names[genre.id] = genre.name;
    return names;
  }, {});

  const handleCheckout = async (book) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setCheckoutBookId(book.id);
      setErrorMessage("");

      const response = await createTransaction({
        book_id: book.id,
        quantity: 1,
      });

      const redirectUrl = response.data?.midtrans_redirect_url;

      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }

      setErrorMessage(response.message ?? "Transaksi dibuat, tapi redirect pembayaran belum tersedia.");
    } catch (error) {
      const message = error.response?.data?.message ?? "Gagal membuat transaksi.";
      setErrorMessage(message === "Unauthenticated." ? "Silakan login sebagai customer dulu." : message);
      console.error("Error checkout:", error.response?.data ?? error.message);
    } finally {
      setCheckoutBookId(null);
    }
  };

  return (
    <section className="bg-gray-50 py-8 antialiased dark:bg-gray-900 md:py-12">
      <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Katalog Buku
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Temukan buku dari data terbaru di server.
          </p>
        </div>

        {isLoading && (
          <p className="text-sm text-gray-600 dark:text-gray-400">Loading books...</p>
        )}

        {!isLoading && errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {!isLoading && !errorMessage && books.length === 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-400">Belum ada data buku.</p>
        )}

        {!isLoading && !errorMessage && books.length > 0 && (
          <div className="mb-4 grid gap-4 sm:grid-cols-2 md:mb-8 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => {
              const coverUrl = getBookCoverUrl(book.cover_url ?? book.cover_photo ?? book.cover);
              const fallbackCoverUrl = getFallbackCoverUrl(book.title);
              const imageUrl = coverUrl || fallbackCoverUrl;

              return (
                <article key={book.id} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                  <div className="h-56 w-full rounded-lg bg-gray-100 dark:bg-gray-700">
                    {imageUrl ? (
                      <img
                        className="mx-auto h-full w-full rounded-lg object-cover"
                        src={imageUrl}
                        alt={book.title}
                        onError={(event) => {
                          if (fallbackCoverUrl && event.currentTarget.src !== fallbackCoverUrl) {
                            event.currentTarget.src = fallbackCoverUrl;
                            return;
                          }

                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-500">
                        No cover
                      </div>
                    )}
                  </div>
                  <div className="pt-6">
                    <h2 className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">
                      {book.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-gray-600 dark:text-gray-400">
                      {book.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-700">
                        {genreNames[book.genre_id] ?? book.genre?.name ?? "Genre"}
                      </span>
                      <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-700">
                        {book.author?.name ?? "Author"}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <p className="text-xl font-extrabold leading-tight text-gray-900 dark:text-white">
                        {formatCurrency(book.price)}
                      </p>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        Stock {book.stock}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCheckout(book)}
                      disabled={checkoutBookId === book.id || book.stock < 1}
                      className="mt-4 w-full rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {checkoutBookId === book.id ? "Processing..." : "Buy Now"}
                    </button>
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
