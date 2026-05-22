import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BookCover from "../../../components/BookCover";
import { createTransaction } from "../../../_services/transactions";
import {
  getCartItems,
  getCartTotal,
  removeCartItem,
  updateCartItemQuantity,
} from "../../../_utils/cart";

// Helper untuk menampilkan harga/total dalam Rupiah.
const formatCurrency = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

// Halaman keranjang membaca item dari localStorage dan checkout per buku.
export default function Cart() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getCartItems());
  const [checkoutItemId, setCheckoutItemId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Sinkronkan item cart jika cart berubah dari tab lain atau event cart-change.
    const syncCart = () => setItems(getCartItems());

    window.addEventListener("storage", syncCart);
    window.addEventListener("cart-change", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("cart-change", syncCart);
    };
  }, []);

  // Menghitung total seluruh item di keranjang.
  const total = useMemo(() => getCartTotal(items), [items]);

  // Mengubah quantity item dan menyimpan ulang ke localStorage.
  const handleQuantityChange = (bookId, quantity) => {
    setItems(updateCartItemQuantity(bookId, quantity));
  };

  // Menghapus item dari keranjang.
  const handleRemove = (bookId) => {
    setItems(removeCartItem(bookId));
  };

  // Membuat transaksi dari item cart, lalu redirect ke Midtrans.
  const handleCheckout = async (item) => {
    const token = localStorage.getItem("token");

    // Jika belum login, user diarahkan dulu ke halaman login.
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setCheckoutItemId(item.id);
      setErrorMessage("");

      const response = await createTransaction({
        book_id: item.id,
        quantity: item.quantity,
      });

      const redirectUrl = response.data?.midtrans_redirect_url;

      if (redirectUrl) {
        removeCartItem(item.id);
        window.location.assign(redirectUrl);
        return;
      }

      setErrorMessage(response.message ?? "Transaksi dibuat, tapi redirect pembayaran belum tersedia.");
    } catch (error) {
      const message = error.response?.data?.message ?? "Gagal membuat transaksi.";
      const detailText = error.response?.data?.data?.detail;
      const readableMessage = message === "Unauthenticated."
        ? "Silakan login sebagai customer dulu."
        : message;

      setErrorMessage(detailText ? `${readableMessage} (${detailText})` : readableMessage);
    } finally {
      setCheckoutItemId(null);
    }
  };

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-8">
          <p className="text-sm font-semibold uppercase text-indigo-700">Keranjang</p>
          <h1 className="mt-3 text-3xl font-bold text-gray-950 dark:text-white md:text-5xl">
            Buku yang siap kamu checkout
          </h1>
          <p className="mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
            Atur jumlah pembelianmu dulu. Untuk saat ini checkout dibuat per buku
            supaya pembayaran Midtrans tetap jelas per transaksi.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <p className="font-semibold text-gray-950">Keranjang masih kosong.</p>
            <p className="mt-2 text-sm text-gray-500">Pilih buku dari katalog dan masukkan ke keranjang dulu.</p>
            <Link
              to="/books"
              className="mt-5 inline-flex rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Lihat Katalog
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:grid-cols-[112px_1fr]"
                >
                  <Link to={`/books/${item.id}`} className="overflow-hidden rounded-xl bg-gray-100">
                    <BookCover
                      className="h-40 w-full object-cover sm:h-full"
                      cover={item.cover_url ?? item.cover_photo ?? item.cover}
                      title={item.title}
                    />
                  </Link>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/books/${item.id}`}
                          className="line-clamp-1 text-lg font-bold text-gray-950 hover:text-indigo-700 dark:text-white"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-sm text-gray-500">{item.author?.name ?? "Author"}</p>
                      </div>
                      <p className="font-bold text-gray-950 dark:text-white">{formatCurrency(item.price)}</p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="h-9 w-9 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={item.stock}
                          value={item.quantity}
                          onChange={(event) => handleQuantityChange(item.id, event.target.value)}
                          className="h-9 w-14 border-0 text-center text-sm font-bold text-gray-950 focus:ring-0"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="h-9 w-9 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCheckout(item)}
                          disabled={checkoutItemId === item.id}
                          className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {checkoutItemId === item.id ? "Memproses..." : "Checkout"}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
                      Subtotal: <span className="font-bold text-gray-950">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm font-semibold uppercase text-indigo-700">Ringkasan</p>
              <div className="mt-5 space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Total item</span>
                  <span className="font-semibold text-gray-950">{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total buku</span>
                  <span className="font-semibold text-gray-950">
                    {items.reduce((count, item) => count + Number(item.quantity), 0)}
                  </span>
                </div>
              </div>
              <div className="mt-5 border-t border-gray-200 pt-5">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">Total</span>
                  <span className="text-xl font-bold text-gray-950">{formatCurrency(total)}</span>
                </div>
                <p className="mt-3 text-xs leading-5 text-gray-500">
                  Pilih tombol checkout pada buku yang ingin dibayar sekarang.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
