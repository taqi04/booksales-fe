import { useEffect, useState } from "react";
import { getGenres } from "../../../_services/genres";

export default function Genres() {
  const [genres, setGenres] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const genresData = await getGenres();
        setGenres(genresData);
      } catch (error) {
        setGenres([]);
        setErrorMessage("Gagal mengambil data genre dari server.");
        console.error("Error get genres:", error.response?.data ?? error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGenres();
  }, []);

  return (
    <section className="bg-gray-50 py-8 antialiased dark:bg-gray-900 md:py-12">
      <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Genre Buku
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Pilih kategori bacaan yang kamu suka.
          </p>
        </div>

        {isLoading && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Loading genres...
          </p>
        )}

        {!isLoading && errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {!isLoading && !errorMessage && genres.length === 0 && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Belum ada data genre.
          </p>
        )}

        {!isLoading && !errorMessage && genres.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {genres.map((genre) => (
              <article
                className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                key={genre.id}
              >
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {genre.name}
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {genre.description ?? "Tidak ada deskripsi."}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
