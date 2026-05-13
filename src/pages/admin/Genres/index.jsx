import { useEffect, useState } from "react";
import { createGenre, deleteGenre, getGenres, updateGenre } from "../../../_services/genres";

const initialForm = { name: "", description: "" };

export default function AdminGenres() {
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadGenres = async () => {
    try {
      setErrorMessage("");
      const genresData = await getGenres();
      setGenres(genresData);
    } catch (error) {
      setErrorMessage("Gagal mengambil data genre.");
      console.error("Error get genres:", error.response?.data ?? error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setErrorMessage("");
        const genresData = await getGenres();
        setGenres(genresData);
      } catch (error) {
        setErrorMessage("Gagal mengambil data genre.");
        console.error("Error get genres:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      if (editingId) {
        await updateGenre(editingId, form);
      } else {
        await createGenre(form);
      }

      resetForm();
      await loadGenres();
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Gagal menyimpan genre.");
      console.error("Error save genre:", error.response?.data ?? error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (genre) => {
    setEditingId(genre.id);
    setForm({
      name: genre.name ?? "",
      description: genre.description ?? "",
    });
  };

  const handleDelete = async (genre) => {
    const isConfirmed = window.confirm(`Hapus genre ${genre.name}?`);
    if (!isConfirmed) return;

    try {
      await deleteGenre(genre.id);
      setGenres((currentGenres) => currentGenres.filter((item) => item.id !== genre.id));
    } catch (error) {
      setErrorMessage("Gagal menghapus genre.");
      console.error("Error delete genre:", error.response?.data ?? error.message);
    }
  };

  return (
    <section className="space-y-6">
      <form onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
          {editingId ? "Edit Genre" : "Add Genre"}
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
            <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              Description
            </label>
            <input
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save Genre"}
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
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="3" className="px-4 py-6 text-center">Loading genres...</td></tr>
              ) : genres.length > 0 ? (
                genres.map((genre) => (
                  <tr key={genre.id} className="border-b dark:border-gray-700">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{genre.name}</td>
                    <td className="px-4 py-3">{genre.description}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => handleEdit(genre)} className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50">
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(genre)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="3" className="px-4 py-6 text-center">Data genre belum ada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
