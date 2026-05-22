import { useEffect, useState } from "react";
import { getUsers } from "../../../_services/users";

// Format tanggal untuk joined date dan last active.
const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

// Warna badge role admin/customer.
const roleClassName = (role) =>
  role === "admin"
    ? "bg-indigo-100 text-indigo-700"
    : "bg-green-100 text-green-700";

// Halaman admin/users menampilkan daftar user dan aktivitas terakhir.
export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil semua user dari backend.
    const fetchUsers = async () => {
      try {
        setErrorMessage("");
        const usersData = await getUsers();
        setUsers(usersData);
      } catch (error) {
        setUsers([]);
        setErrorMessage("Gagal mengambil data users.");
        console.error("Error get users:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
      <div className="bg-white dark:bg-gray-800 relative shadow-md sm:rounded-lg overflow-hidden">
        <div className="p-4">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Users
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Pantau akun customer dan admin, termasuk aktivitas terakhir dan jumlah transaksi.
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
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Transactions</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center">
                    Loading users...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="border-b dark:border-gray-700">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {user.name}
                    </td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${roleClassName(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">{user.transactions_count ?? 0}</td>
                    <td className="px-4 py-3">{formatDate(user.last_active_at)}</td>
                    <td className="px-4 py-3">{formatDate(user.created_at)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center">
                    Data users belum ada.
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
