import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BookCover from "../../../components/BookCover";
import { getBook, getBooks } from "../../../_services/books";
import { createTransaction } from "../../../_services/transactions";
import { addCartItem } from "../../../_utils/cart";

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

// Halaman detail buku: user memilih jumlah, menambah ke cart, atau checkout langsung.
export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil detail buku berdasarkan id dari URL.
    // Jika endpoint detail gagal, fallback mencari buku dari list semua buku.
    const fetchBook = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        try {
          const bookData = await getBook(id);
          setBook(bookData);
        } catch {
          const books = await getBooks();
          setBook(books.find((item) => String(item.id) === String(id)) ?? null);
        }
      } catch (error) {
        setErrorMessage("Gagal mengambil detail buku.");
        console.error("Error get book detail:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  // Quantity dibatasi oleh stok buku.
  const maxQuantity = Math.max(Number(book?.stock) || 1, 1);

  // Subtotal otomatis berubah saat harga atau quantity berubah.
  const subtotal = useMemo(
    () => Number(book?.price ?? 0) * quantity,
    [book?.price, quantity]
  );

  // Menjaga input quantity tetap valid: minimal 1, maksimal stok.
  const handleQuantityChange = (nextQuantity) => {
    setQuantity(Math.min(Math.max(Number(nextQuantity) || 1, 1), maxQuantity));
  };

  // Menambahkan buku ke keranjang localStorage.
  const handleAddToCart = () => {
    if (!book) return;

    addCartItem(book, quantity);
    setMessage("Buku sudah masuk keranjang.");
    setErrorMessage("");
  };

  // Membuat transaksi langsung dan redirect ke Midtrans jika backend mengirim redirect_url.
  const handleBuyNow = async () => {
    const token = localStorage.getItem("token");

    // Checkout hanya boleh untuk user yang sudah login.
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setIsCheckingOut(true);
      setMessage("");
      setErrorMessage("");

      const response = await createTransaction({
        book_id: book.id,
        quantity,
      });

      const redirectUrl = response.data?.midtrans_redirect_url;

      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }

      setErrorMessage(response.message ?? "Transaksi dibuat, tapi redirect pembayaran belum tersedia.");
    } catch (error) {
      const messageText = error.response?.data?.message ?? "Gagal membuat transaksi.";
      const detailText = error.response?.data?.data?.detail;
      const readableMessage = messageText === "Unauthenticated."
        ? "Silakan login sebagai customer dulu."
        : messageText;

      setErrorMessage(detailText ? `${readableMessage} (${detailText})` : readableMessage);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (isLoading) {
    return (
      <section className="bg-[#faf8f3] py-10 md:py-14">
        <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
          <div className="h-[520px] animate-pulse rounded-2xl bg-white shadow-sm" />
        </div>
      </section>
    );
  }

  if (!book) {
    return (
      <section className="bg-[#faf8f3] py-10 md:py-14">
        <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            Buku tidak ditemukan.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <Link to="/books" className="text-sm font-semibold text-indigo-700 hover:text-indigo-900">
          Kembali ke katalog
        </Link>

        <div className="mt-6 grid gap-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:grid-cols-[0.85fr_1.15fr] lg:p-8">
          <div className="overflow-hidden rounded-2xl bg-gray-100">
            <BookCover
              className="h-full min-h-[420px] w-full object-cover"
              cover={book.cover_url ?? book.cover_photo ?? book.cover}
              title={book.title}
            />
          </div>

          <div>
            <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {book.genre?.name ?? "Book detail"}
            </span>
            <h1 className="mt-4 text-3xl font-bold text-gray-950 dark:text-white md:text-5xl">
              {book.title}
            </h1>
            <p className="mt-2 text-base font-medium text-gray-500">
              {book.author?.name ?? "Author"}
            </p>
            <p className="mt-5 text-2xl font-bold text-gray-950 dark:text-white">
              {formatCurrency(book.price)}
            </p>
            <p className="mt-5 leading-7 text-gray-600 dark:text-gray-400">
              {book.description}
            </p>

            <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-900">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-950 dark:text-white">Jumlah pembelian</p>
                  <p className="mt-1 text-sm text-gray-500">Stok tersedia: {book.stock}</p>
                </div>

                <div className="flex items-center rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="h-10 w-10 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={maxQuantity}
                    value={quantity}
                    onChange={(event) => handleQuantityChange(event.target.value)}
                    className="h-10 w-16 border-0 text-center text-sm font-bold text-gray-950 focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="h-10 w-10 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">
                <p className="text-sm font-semibold text-gray-600">Subtotal</p>
                <p className="text-xl font-bold text-gray-950 dark:text-white">{formatCurrency(subtotal)}</p>
              </div>
            </div>

            {message && (
              <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {message}
              </div>
            )}
            {errorMessage && (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={Number(book.stock) < 1}
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition hover:border-indigo-300 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Tambah ke Keranjang
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isCheckingOut || Number(book.stock) < 1}
                className="rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCheckingOut ? "Memproses..." : "Beli Sekarang"}
              </button>
              <Link
                to="/cart"
                className="rounded-lg bg-indigo-50 px-6 py-3 text-center text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                Lihat Keranjang
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
