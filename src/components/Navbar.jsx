
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

// Mengambil data user yang sebelumnya disimpan saat login.
// Dibuat try-catch supaya aplikasi tidak error kalau isi localStorage rusak/kosong.
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "{}");
  } catch {
    return {};
  }
};

export default function Navbar() {
  const navigate = useNavigate();

  // Token dipakai untuk mengecek apakah user sudah login atau belum.
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  // Data user dipakai untuk menampilkan avatar/profile sederhana di navbar.
  const [user, setUser] = useState(getStoredUser);

  // Role menentukan menu khusus apa yang boleh tampil, misalnya menu "Pesan Saya" untuk customer.
  const role = String(localStorage.getItem("role") ?? user.role ?? "").toLowerCase();

  useEffect(() => {
    // Menyamakan state navbar dengan localStorage.
    // Ini berguna setelah login/logout agar navbar langsung berubah tanpa refresh manual.
    const syncAuth = () => {
      setToken(localStorage.getItem("token"));
      setUser(getStoredUser());
    };

    // Event "storage" berjalan saat localStorage berubah dari tab lain.
    window.addEventListener("storage", syncAuth);

    // Event custom "auth-change" bisa dipanggil dari halaman login/logout di tab yang sama.
    window.addEventListener("auth-change", syncAuth);

    // Membersihkan event listener saat component navbar dilepas dari halaman.
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-change", syncAuth);
    };
  }, []);

  // Logout menghapus data auth dari localStorage lalu mengarahkan user ke halaman home.
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setToken(null);
    setUser({});
    navigate("/");
  };

  // Membuat avatar bulat dari huruf pertama nama/email user.
  const avatarInitial = (user.name ?? user.email ?? "U").charAt(0).toUpperCase();

  // NavLink memberi isActive otomatis.
  // Kalau link sedang aktif, warnanya dibuat indigo.
  const navLinkClassName = ({ isActive }) =>
    `text-sm font-semibold transition ${
      isActive
        ? "text-indigo-700"
        : "text-gray-700 hover:text-indigo-700 dark:text-gray-400 dark:hover:text-white"
    }`;

  return (
    <>
      <header>
        <nav className="bg-white border-gray-200 px-4 lg:px-6 py-2.5 dark:bg-gray-800">
          <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-4">
            {/* Logo/brand yang mengarah ke halaman home. */}
            <Link to="/" className="flex items-center">
              <span className="mr-3 flex h-9 w-9 items-center justify-center rounded-lg bg-gray-950 text-sm font-bold text-white">
                B
              </span>
              <span className="self-center text-xl font-semibold whitespace-nowrap dark:text-white">
                Taqi's Book
              </span>
            </Link>

            <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
              {/* Menu navigasi utama untuk halaman public/customer. */}
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium">
                <li>
                  <NavLink
                    to="/"
                    className={navLinkClassName}
                  >
                    Home
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/books"
                    className={navLinkClassName}
                  >
                    Katalog Buku
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/genres"
                    className={navLinkClassName}
                  >
                    Genre
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/about"
                    className={navLinkClassName}
                  >
                    About
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/contact"
                    className={navLinkClassName}
                  >
                    Contact
                  </NavLink>
                </li>
                {/* Menu ini hanya muncul jika user sudah login sebagai customer. */}
                {token && role === "customer" && (
                  <li>
                    <NavLink
                      to="/messages"
                      className={navLinkClassName}
                    >
                      Pesan Saya
                    </NavLink>
                  </li>
                )}
              </ul>

              <div className="flex items-center gap-3">
                {/* Jika sudah login, tampilkan avatar dan tombol logout. */}
                {token ? (
                  <>
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200"
                      title={user.name ?? user.email ?? "Profile"}
                    >
                      {avatarInitial}
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:text-white dark:hover:bg-gray-700 dark:focus:ring-gray-800"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  // Jika belum login, tampilkan tombol Masuk dan Bergabung.
                  <>
                    <Link
                      to="/login"
                      className="text-gray-800 dark:text-white hover:bg-gray-50 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-4 lg:px-5 py-2 lg:py-2.5 dark:hover:bg-gray-700 focus:outline-none dark:focus:ring-gray-800"
                    >
                      Masuk
                    </Link>
                    <Link
                      to="/register"
                      className="text-white bg-indigo-700 hover:bg-indigo-800 focus:ring-4 focus:ring-indigo-300 font-medium rounded-lg text-sm px-4 lg:px-5 py-2 lg:py-2.5 dark:bg-indigo-600 dark:hover:bg-indigo-700 focus:outline-none dark:focus:ring-indigo-800"
                    >
                      Bergabung
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
