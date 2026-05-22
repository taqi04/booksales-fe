import { useEffect, useState } from "react";
import { createAuthor, deleteAuthor, getAuthors, updateAuthor } from "../../../_services/authors";

// Form awal untuk tambah/edit author.
const initialForm = { name: "", bio: "" };

// Halaman admin untuk CRUD author.
export default function AdminAuthors() {
  const [authors, setAuthors] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mengambil ulang data authors setelah create/update/delete.
  const loadAuthors = async () => {
    try {
      setErrorMessage("");
      const authorsData = await getAuthors();
      setAuthors(authorsData);
    } catch (error) {
      setErrorMessage("Gagal mengambil data author.");
      console.error("Error get authors:", error.response?.data ?? error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Load pertama saat halaman authors dibuka.
    const fetchData = async () => {
      try {
        setErrorMessage("");
        const authorsData = await getAuthors();
        setAuthors(authorsData);
      } catch (error) {
        setErrorMessage("Gagal mengambil data author.");
        console.error("Error get authors:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Menyimpan input form author ke state.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  // Mengosongkan form dan keluar dari mode edit.
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Jika editingId ada, submit akan update. Jika tidak ada, submit akan create.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      if (editingId) {
        await updateAuthor(editingId, form);
      } else {
        await createAuthor(form);
      }

      resetForm();
      await loadAuthors();
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Gagal menyimpan author.");
      console.error("Error save author:", error.response?.data ?? error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mengisi form dengan data author yang dipilih agar bisa diedit.
  const handleEdit = (author) => {
    setEditingId(author.id);
    setForm({
      name: author.name ?? "",
      bio: author.bio ?? "",
    });
  };

  // Menghapus author setelah admin konfirmasi.
  const handleDelete = async (author) => {
    const isConfirmed = window.confirm(`Hapus author ${author.name}?`);
    if (!isConfirmed) return;

    try {
      await deleteAuthor(author.id);
      setAuthors((currentAuthors) => currentAuthors.filter((item) => item.id !== author.id));
    } catch (error) {
      setErrorMessage("Gagal menghapus author.");
      console.error("Error delete author:", error.response?.data ?? error.message);
    }
  };

  return (
    <section className="space-y-6">
      <form onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
          {editingId ? "Edit Author" : "Add Author"}
        </h2>

        {errorMessage && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {typeof errorMessage === "string" ? errorMessage : "Data yang dikirim belum valid."}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Name
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          <div>
            <label htmlFor="bio" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Bio
            </label>
            <input
              id="bio"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save Author"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Bio</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="3" className="px-4 py-6 text-center">Loading authors...</td></tr>
              ) : authors.length > 0 ? (
                authors.map((author) => (
                  <tr key={author.id} className="border-b dark:border-gray-700">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{author.name}</td>
                    <td className="px-4 py-3">{author.bio ?? "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => handleEdit(author)} className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50">
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(author)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="3" className="px-4 py-6 text-center">Data author belum ada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
