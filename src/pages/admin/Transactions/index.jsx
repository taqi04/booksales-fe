import { useEffect, useState } from "react";
import { getTransactions } from "../../../_services/transactions";

// Helper untuk menampilkan total transaksi dalam format Rupiah.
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

// Menentukan warna badge berdasarkan status pembayaran.
const statusClassName = (status) => {
  if (status === "paid") return "bg-green-100 text-green-700";
  if (status === "failed") return "bg-red-100 text-red-700";
  if (status === "refunded") return "bg-blue-100 text-blue-700";
  if (status === "challenge") return "bg-yellow-100 text-yellow-700";

  return "bg-gray-100 text-gray-700";
};

// Halaman admin/transactions menampilkan order dan status pembayaran Midtrans.
export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil semua transaksi dari backend admin.
    const fetchTransactions = async () => {
      try {
        setErrorMessage("");
        const transactionsData = await getTransactions();
        setTransactions(transactionsData);
      } catch (error) {
        setErrorMessage("Gagal mengambil data transaksi.");
        console.error("Error get transactions:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  return (
    <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
      <div className="bg-white dark:bg-gray-800 relative shadow-md sm:rounded-lg overflow-hidden">
        <div className="p-4">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Data order dan status pembayaran dari Midtrans.
          </p>
        </div>

        {errorMessage && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center">
                    Loading transaksi...
                  </td>
                </tr>
              ) : transactions.length > 0 ? (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b dark:border-gray-700">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {transaction.order_number}
                    </td>
                    <td className="px-4 py-3">{transaction.user?.name ?? "-"}</td>
                    <td className="px-4 py-3">{transaction.book?.title ?? "-"}</td>
                    <td className="px-4 py-3">{transaction.quantity ?? 1}</td>
                    <td className="px-4 py-3">{formatCurrency(transaction.total_amount)}</td>
                    <td className="px-4 py-3">{transaction.payment_type ?? "-"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClassName(transaction.payment_status)}`}>
                        {transaction.payment_status ?? "pending"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center">
                    Data transaksi belum ada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
