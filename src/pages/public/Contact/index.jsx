import { useState } from "react";
import { createContactMessage } from "../../../_services/contactMessages";

// Mengambil data user login agar nama/email contact bisa otomatis terisi.
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "{}");
  } catch {
    return {};
  }
};

// Form awal contact. Jika user login, nama dan email langsung memakai data akun.
const initialForm = () => {
  const user = getStoredUser();

  return {
    name: user.name ?? "",
    email: user.email ?? "",
    subject: "",
    message: "",
  };
};

// Halaman Contact mengirim pesan customer/guest ke admin.
export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Mengubah state form saat user mengetik nama, email, subjek, atau pesan.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  // Mengirim pesan contact ke backend agar muncul di dashboard admin.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await createContactMessage(form);
      setSuccessMessage(response.message ?? "Pesan berhasil dikirim ke admin.");
      setForm({ ...initialForm(), subject: "", message: "" });
    } catch (error) {
      const message = error.response?.data?.message;
      setErrorMessage(typeof message === "string" ? message : "Gagal mengirim pesan. Coba cek lagi datanya.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-[#faf8f3] py-10 antialiased dark:bg-gray-900 md:py-14">
      <div className="mx-auto grid max-w-screen-xl gap-8 px-4 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gray-950 p-7 text-white shadow-2xl shadow-gray-900/20 md:p-9">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/35 blur-3xl" />
          <div className="absolute -bottom-20 left-8 h-56 w-56 rounded-full bg-teal-400/25 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold uppercase text-indigo-200">Contact admin</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              Ada pertanyaan soal buku atau transaksi?
            </h1>
            <p className="mt-5 leading-8 text-gray-300">
              Kirim pesan dari halaman ini. Admin bisa melihat pesanmu langsung
              dari dashboard dan menindaklanjutinya.
            </p>

            <div className="mt-8 space-y-4">
              {[
                ["Email", "admin@booksales.test"],
                ["Jam respon", "Senin - Sabtu, 09.00 - 18.00"],
                ["Topik", "Buku, stok, pembayaran, dan akun"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-xs font-semibold uppercase text-indigo-100">{label}</p>
                  <p className="mt-1 font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
                Nama
              </label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="subject" className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
              Subjek
            </label>
            <input
              id="subject"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="Contoh: Tanya stok buku Dune"
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div className="mt-5">
            <label htmlFor="message" className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white">
              Pesan
            </label>
            <textarea
              id="message"
              name="message"
              rows="7"
              value={form.message}
              onChange={handleChange}
              placeholder="Tulis kebutuhanmu dengan jelas supaya admin cepat bantu."
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          {successMessage && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-lg bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
          </button>
        </form>
      </div>
    </section>
  );
}
