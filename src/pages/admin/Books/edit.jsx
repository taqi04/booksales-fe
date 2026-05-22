import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getAuthors } from "../../../_services/authors";
import { getBook, updateBook } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";

// Bentuk awal form edit buku.
const initialForm = {
  title: "",
  description: "",
  price: "",
  stock: "",
  genre_id: "",
  author_id: "",
  cover_photo: null,
};

// Halaman admin untuk mengubah data buku yang sudah ada.
export default function BookEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [genres, setGenres] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [currentCover, setCurrentCover] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Mengambil detail buku, genre, dan author secara bersamaan.
    const fetchData = async () => {
      try {
        const [bookData, genresData, authorsData] = await Promise.all([
          getBook(id),
          getGenres(),
          getAuthors(),
        ]);

        setForm({
          title: bookData.title ?? "",
          description: bookData.description ?? "",
          price: bookData.price ?? "",
          stock: bookData.stock ?? "",
          genre_id: bookData.genre_id ?? "",
          author_id: bookData.author_id ?? "",
          cover_photo: null,
        });
        setCurrentCover(bookData.cover_photo ?? "");
        setGenres(genresData);
        setAuthors(authorsData);
      } catch (error) {
        setErrorMessage("Gagal mengambil detail buku.");
        console.error("Error get book detail:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Mengubah state form. Untuk input file, simpan file yang dipilih admin.
  const handleInputChange = (event) => {
    const { name, value, files } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: files ? files[0] : value,
    }));
  };

  // Submit edit buku memakai FormData agar update cover tetap bisa dilakukan.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const payload = new FormData();
    payload.append("title", form.title);
    payload.append("description", form.description);
    payload.append("price", form.price);
    payload.append("stock", form.stock);
    payload.append("genre_id", form.genre_id);
    payload.append("author_id", form.author_id);

    // Jika admin tidak memilih cover baru, cover lama tetap dipakai backend.
    if (form.cover_photo) {
      payload.append("cover_photo", form.cover_photo);
    }

    try {
      await updateBook(id, payload);
      navigate("/admin/books");
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Gagal mengubah buku.");
      console.error("Error update book:", error.response?.data ?? error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-white dark:bg-gray-900">
      <div className="max-w-2xl px-4 py-8 mx-auto lg:py-16">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Edit Book
          </h2>
          <Link
            to="/admin/books"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Back
          </Link>
        </div>

        {errorMessage && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="text-sm text-gray-500 dark:text-gray-400">Loading detail buku...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 mb-4 sm:grid-cols-2 sm:gap-6 sm:mb-5">
              <div className="sm:col-span-2">
                <label htmlFor="title" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  value={form.title}
                  onChange={handleInputChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  required
                />
              </div>

              <div>
                <label htmlFor="price" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  id="price"
                  value={form.price}
                  onChange={handleInputChange}
                  min="0"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  required
                />
              </div>

              <div>
                <label htmlFor="stock" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Stock
                </label>
                <input
                  type="number"
                  name="stock"
                  id="stock"
                  value={form.stock}
                  onChange={handleInputChange}
                  min="0"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  required
                />
              </div>

              <div>
                <label htmlFor="genre_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Genre
                </label>
                <select
                  id="genre_id"
                  name="genre_id"
                  value={form.genre_id}
                  onChange={handleInputChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Pilih genre</option>
                  {genres.map((genre) => (
                    <option key={genre.id} value={genre.id}>{genre.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="author_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Author
                </label>
                <select
                  id="author_id"
                  name="author_id"
                  value={form.author_id}
                  onChange={handleInputChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Pilih author</option>
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>{author.name}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="cover_photo" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Cover Photo
                </label>
                {currentCover && (
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
                    Current file: {currentCover}
                  </p>
                )}
                <input
                  type="file"
                  name="cover_photo"
                  id="cover_photo"
                  accept="image/*"
                  onChange={handleInputChange}
                  className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm text-gray-900 file:mr-4 file:border-0 file:bg-indigo-700 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-white hover:file:bg-indigo-800 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="8"
                  value={form.description}
                  onChange={handleInputChange}
                  className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="text-white bg-indigo-700 hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60 focus:ring-4 focus:outline-none focus:ring-indigo-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-indigo-600"
              >
                {isSubmitting ? "Saving..." : "Update Book"}
              </button>
              <Link
                to="/admin/books"
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
