import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCartItems } from "../_utils/cart";

// Menghitung total quantity semua item dalam keranjang.
const getCartCount = () =>
  getCartItems().reduce((count, item) => count + Number(item.quantity ?? 0), 0);

// Icon keranjang melayang yang muncul di semua halaman public.
export default function FloatingCart() {
  const [cartCount, setCartCount] = useState(getCartCount);

  useEffect(() => {
    // Sinkron jumlah keranjang saat localStorage/cart berubah.
    const syncCart = () => setCartCount(getCartCount());

    // storage untuk perubahan dari tab lain, cart-change untuk perubahan dari tab yang sama.
    window.addEventListener("storage", syncCart);
    window.addEventListener("cart-change", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("cart-change", syncCart);
    };
  }, []);

  return (
    <Link
      to="/cart"
      aria-label="Buka keranjang"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gray-950 text-white shadow-2xl shadow-gray-900/25 transition hover:-translate-y-1 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
    >
      <svg
        aria-hidden="true"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M6 6h15l-2 8H8L6 3H3" />
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </svg>
      {/* Badge hanya muncul jika isi keranjang lebih dari 0. */}
      {cartCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-bold text-white ring-2 ring-white">
          {cartCount}
        </span>
      )}
    </Link>
  );
}
