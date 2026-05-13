
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "{}");
  } catch {
    return {};
  }
};

export default function Navbar() {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    const syncAuth = () => {
      setToken(localStorage.getItem("token"));
      setUser(getStoredUser());
    };

    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth-change", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-change", syncAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setToken(null);
    setUser({});
    navigate("/");
  };

  const avatarInitial = (user.name ?? user.email ?? "U").charAt(0).toUpperCase();

  return (
    <>
      <header>
        <nav className="bg-white border-gray-200 px-4 lg:px-6 py-2.5 dark:bg-gray-800">
          <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-4">
            <Link to="/" className="flex items-center">
              <img
                src="https://flowbite.com/docs/images/logo.svg"
                className="mr-3 h-6 sm:h-9"
                alt="Flowbite Logo"
              />
              <span className="self-center text-xl font-semibold whitespace-nowrap dark:text-white">
                Flowbite
              </span>
            </Link>

            <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium">
                <li>
                  <Link
                    to="/"
                    className="text-indigo-700 hover:text-indigo-800 dark:text-white dark:hover:text-indigo-300"
                    aria-current="page"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/books"
                    className="text-gray-700 hover:text-indigo-700 dark:text-gray-400 dark:hover:text-white"
                  >
                    Buku Terlaris
                  </Link>
                </li>
                <li>
                  <Link
                    to="/genres"
                    className="text-gray-700 hover:text-indigo-700 dark:text-gray-400 dark:hover:text-white"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    to="/genres"
                    className="text-gray-700 hover:text-indigo-700 dark:text-gray-400 dark:hover:text-white"
                  >
                    Layanan
                  </Link>
                </li>
              </ul>

              <div className="flex items-center gap-3">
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
