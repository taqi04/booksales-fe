import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteBook, getBooks } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";

const API_URL = "http://127.0.0.1:8000";

const BOOK_COVER_FALLBACKS = {
  bumi: "https://books.google.com/books/content?id=BsU8DwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  "laskar pelangi": "https://books.google.com/books/content?id=S0ZNe2iqM54C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  "bumi manusia": "https://books.google.com/books/content?id=lxoTAAAAMAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
  supernova: "https://books.google.com/books/content?id=Fs2yzwEACAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
};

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

const getBookCoverUrl = (cover) => {
  if (!cover) return "";
  const coverPath = String(cover);

  if (coverPath.startsWith("http")) return coverPath;
  if (coverPath.startsWith("/")) return `${API_URL}${coverPath}`;

  return `${API_URL}/storage/books/${coverPath}`;
};

const getFallbackCoverUrl = (title) => {
  const normalizedTitle = String(title ?? "").toLowerCase();
  const fallbackKey = Object.keys(BOOK_COVER_FALLBACKS).find((key) =>
    normalizedTitle.includes(key)
  );

  return fallbackKey ? BOOK_COVER_FALLBACKS[fallbackKey] : "";
};

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setErrorMessage("");

        const [booksData, genresData] = await Promise.all([
          getBooks(),
          getGenres(),
        ])

        setBooks(booksData)
        setGenres(genresData)
      } catch (error) {
        setBooks([])
        setErrorMessage("Gagal mengambil data buku dari server.")
        console.error("Error get books:", error.response?.data ?? error.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const genreNames = genres.reduce((names, genre) => {
    names[genre.id] = genre.name;
    return names;
  }, {});

  const handleDeleteBook = async (book) => {
    const bookTitle = book.title ?? "buku ini";
    const isConfirmed = window.confirm(`Hapus ${bookTitle}?`);

    if (!isConfirmed) return;

    try {
      setDeletingId(book.id);
      await deleteBook(book.id);
      setBooks((currentBooks) => currentBooks.filter((item) => item.id !== book.id));
    } catch (error) {
      setErrorMessage("Gagal menghapus data buku.")
      console.error("Error delete book:", error.response?.data ?? error.message)
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
          <div className="bg-white dark:bg-gray-800 relative shadow-md sm:rounded-lg overflow-hidden">
            {errorMessage && (
              <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </div>
            )}
            <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-4">
              <div className="w-full md:w-1/2">
                <form className="flex items-center">
                  <label htmlFor="simple-search" className="sr-only">
                    Search
                  </label>
                  <div className="relative w-full">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <svg
                        aria-hidden="true"
                        className="w-5 h-5 text-gray-500 dark:text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="simple-search"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                      placeholder="Search"
                      required=""
                    />
                  </div>
                </form>
              </div>
              <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                <Link
                  to="/admin/books/create"
                  className="flex items-center justify-center text-white bg-indigo-700 hover:bg-indigo-800 focus:ring-4 focus:ring-indigo-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-indigo-600 dark:hover:bg-indigo-700 focus:outline-none dark:focus:ring-indigo-800"
                >
                  <svg
                    className="h-3.5 w-3.5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      clipRule="evenodd"
                      fillRule="evenodd"
                      d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                    />
                  </svg>
                  Add Book
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Title
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Price
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Stok
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Cover
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Genre
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Author
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="7" className="px-4 py-6 text-center">
                        Loading data buku...
                      </td>
                    </tr>
                  ) : books.length > 0 ? (
                    books.map((book, index) => {
                      const coverUrl = getBookCoverUrl(book.cover_url ?? book.cover_photo ?? book.cover);
                      const fallbackCoverUrl = getFallbackCoverUrl(book.title);
                      const imageUrl = coverUrl || fallbackCoverUrl;
                      const bookKey = book.id ?? book.slug ?? index;

                      return (
                        <tr key={bookKey} className="border-b dark:border-gray-700">
                          <th
                            scope="row"
                            className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                          >
                            {book.title ?? book.name ?? "-"}
                          </th>
                          <td className="px-4 py-3">{formatCurrency(book.price)}</td>
                          <td className="px-4 py-3">{book.stock ?? book.stok ?? "-"}</td>
                          <td className="px-4 py-3">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={book.title ?? "Cover buku"}
                                className="h-14 w-10 rounded object-cover"
                                onError={(event) => {
                                  if (fallbackCoverUrl && event.currentTarget.src !== fallbackCoverUrl) {
                                    event.currentTarget.src = fallbackCoverUrl;
                                    return;
                                  }

                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {book.genre?.name ?? book.genre_name ?? genreNames[book.genre_id] ?? "-"}
                          </td>
                          <td className="px-4 py-3">{book.author?.name ?? book.author_name ?? book.author ?? "-"}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                to={`/admin/books/${book.id}/edit`}
                                className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500 dark:text-indigo-300 dark:hover:bg-gray-700"
                              >
                                Edit
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteBook(book)}
                                disabled={deletingId === book.id}
                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-500 dark:text-red-400 dark:hover:bg-gray-700"
                              >
                                {deletingId === book.id ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-4 py-6 text-center">
                        Data tidak ditemukan
                      </td>
                    </tr>
                  )}
                  
                </tbody>
              </table>
            </div>
            <nav className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0 p-4" aria-label="Table navigation">
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                Showing{" "}
                <span className="font-semibold text-gray-900 dark:text-white">{books.length}</span>
                {" "}books
              </span>
              <ul className="inline-flex items-stretch -space-x-px">
                <li>
                  <button
                    type="button"
                    className="flex items-center justify-center h-full py-1.5 px-3 ml-0 text-gray-500 bg-white rounded-l-lg border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    <span className="sr-only">Previous</span>
                    <svg
                      className="w-5 h-5"
                      aria-hidden="true"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="flex items-center justify-center text-sm py-2 px-3 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    1
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="flex items-center justify-center h-full py-1.5 px-3 leading-tight text-gray-500 bg-white rounded-r-lg border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    <span className="sr-only">Next</span>
                    <svg
                      className="w-5 h-5"
                      aria-hidden="true"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
      </section>
    </>
  );
}
