import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardOverview } from "../../_services/dashboard";

// Helper untuk menampilkan angka uang pada kartu dashboard.
const formatCurrency = (value) => {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) return value ?? "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(numberValue);
};

// Helper untuk menampilkan waktu user/transaksi dalam format Indonesia.
const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

// Halaman dashboard admin: ringkasan jumlah data, revenue, stok, transaksi, dan users.
export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil semua ringkasan dashboard dari endpoint admin/dashboard.
    const fetchOverview = async () => {
      try {
        setErrorMessage("");
        const overviewData = await getDashboardOverview();
        setOverview(overviewData);
      } catch (error) {
        setErrorMessage("Gagal mengambil data dashboard.");
        console.error("Error get dashboard:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const counts = overview?.counts ?? {};
  const totals = overview?.totals ?? {};

  // Kartu angka utama dashboard dan link ke halaman detailnya.
  const cards = [
    { label: "Users", value: counts.users ?? 0, to: "/admin/users" },
    { label: "Books", value: counts.books ?? 0, to: "/admin/books" },
    { label: "Transactions", value: counts.transactions ?? 0, to: "/admin/transactions" },
    { label: "Pending Payment", value: counts.pending_transactions ?? 0, to: "/admin/transactions" },
    { label: "Authors", value: counts.authors ?? 0, to: "/admin/authors" },
    { label: "Genres", value: counts.genres ?? 0, to: "/admin/genres" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Ringkasan toko buku, transaksi, stok, dan user terbaru.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="text-sm text-gray-500 dark:text-gray-400">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
              >
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{card.value}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Paid Revenue</p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totals.revenue ?? 0)}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Potential Revenue</p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totals.potential_revenue ?? 0)}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Stock</p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{totals.stock ?? 0}</p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Recent Transactions</h2>
              <div className="space-y-3">
                {(overview?.recent_transactions ?? []).length > 0 ? (
                  overview.recent_transactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{transaction.order_number}</p>
                        <p className="text-sm text-gray-500">{transaction.user?.name ?? "-"} - {transaction.book?.title ?? "-"}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(transaction.total_amount)}</p>
                        <p className="text-xs text-gray-500">{transaction.payment_status}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Belum ada transaksi.</p>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Latest Users</h2>
              <div className="space-y-3">
                {(overview?.latest_users ?? []).length > 0 ? (
                  overview.latest_users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{user.role}</p>
                        <p className="text-xs text-gray-500">{formatDate(user.last_active_at)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Belum ada user.</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Low Stock Books</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {(overview?.low_stock_books ?? []).length > 0 ? (
                overview.low_stock_books.map((book) => (
                  <div key={book.id} className="rounded-lg border border-gray-100 p-4 dark:border-gray-700">
                    <p className="font-medium text-gray-900 dark:text-white">{book.title}</p>
                    <p className="mt-1 text-sm text-gray-500">{book.author?.name ?? "-"} - {book.genre?.name ?? "-"}</p>
                    <p className="mt-3 text-sm font-semibold text-red-600">Stock {book.stock}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">Tidak ada buku low stock.</p>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
