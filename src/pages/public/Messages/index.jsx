import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getMyContactMessages } from "../../../_services/contactMessages";

// Class warna badge berdasarkan status pesan.
const statusClassNames = {
  new: "bg-indigo-100 text-indigo-700",
  read: "bg-amber-100 text-amber-700",
  closed: "bg-green-100 text-green-700",
};

// Mengubah tanggal database menjadi format Indonesia.
const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

// Halaman Pesan Saya menampilkan pesan customer dan balasan admin.
export default function MyMessages() {
  const token = localStorage.getItem("token");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Mengambil pesan milik user login dari backend.
    const fetchMessages = async () => {
      try {
        setErrorMessage("");
        const data = await getMyContactMessages();
        setMessages(data);
      } catch (error) {
        setErrorMessage("Gagal mengambil pesan kamu.");
        console.error("Error get my messages:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    // Fetch hanya dilakukan kalau user punya token.
    if (token) {
      fetchMessages();
    }
  }, [token]);

  // Jika belum login, user diarahkan ke halaman login.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto max-w-screen-xl px-4 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-8">
          <p className="text-sm font-semibold uppercase text-indigo-700">Pesan Saya</p>
          <h1 className="mt-3 text-3xl font-bold text-gray-950 dark:text-white md:text-5xl">
            Riwayat pertanyaan dan balasan
          </h1>
          <p className="mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
            Balasan dari admin untuk pesan contact kamu akan muncul di halaman ini.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 text-sm font-semibold text-gray-600 shadow-sm">
            Memuat pesan...
          </div>
        ) : messages.length > 0 ? (
          <div className="mt-8 space-y-5">
            {messages.map((message) => (
              <article key={message.id} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-950 dark:text-white">{message.subject}</h2>
                    <p className="mt-1 text-xs text-gray-500">{formatDate(message.created_at)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassNames[message.status] ?? statusClassNames.new}`}>
                    {message.status}
                  </span>
                </div>

                <div className="mt-5 rounded-xl bg-gray-50 p-4 dark:bg-gray-900">
                  <p className="text-xs font-semibold uppercase text-gray-500">Pesan kamu</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700 dark:text-gray-300">
                    {message.message}
                  </p>
                </div>

                {(message.replies ?? []).length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {message.replies.map((reply) => (
                      <div key={reply.id} className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase text-indigo-700">
                            Balasan BookSales
                          </p>
                          <p className="text-xs text-indigo-500">{formatDate(reply.created_at)}</p>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                          {reply.message}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl border border-dashed border-gray-200 p-4 text-sm text-gray-500">
                    Belum ada balasan. Pesanmu sudah masuk dan akan dibaca.
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <p className="font-semibold text-gray-950">Belum ada pesan.</p>
            <p className="mt-2 text-sm text-gray-500">Kirim pertanyaan dulu lewat halaman contact.</p>
            <Link
              to="/contact"
              className="mt-5 inline-flex rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Kirim Pesan
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
