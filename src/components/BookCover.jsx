import { useMemo, useState } from "react";

// Base URL backend dipakai untuk mengubah path gambar lokal menjadi URL penuh.
const API_URL = "http://127.0.0.1:8000";

// Daftar cover fallback dari OpenLibrary.
// Dipakai kalau database belum punya cover yang valid untuk judul tertentu.
const KNOWN_COVERS = {
  "harry potter": "https://covers.openlibrary.org/b/isbn/9780439708180-L.jpg",
  "the hobbit": "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
  "fellowship of the ring": "https://covers.openlibrary.org/b/isbn/9780618574940-L.jpg",
  "lion, the witch": "https://covers.openlibrary.org/b/isbn/9780064471046-L.jpg",
  "game of thrones": "https://covers.openlibrary.org/b/isbn/9780553103540-L.jpg",
  "to kill a mockingbird": "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg",
  "great gatsby": "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
  "pride and prejudice": "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
  "kite runner": "https://covers.openlibrary.org/b/isbn/9781594631931-L.jpg",
  "book thief": "https://covers.openlibrary.org/b/isbn/9780375842207-L.jpg",
  "all the light": "https://covers.openlibrary.org/b/isbn/9781501173219-L.jpg",
  "the nightingale": "https://covers.openlibrary.org/b/isbn/9780312577223-L.jpg",
  "wolf hall": "https://covers.openlibrary.org/b/isbn/9780007230204-L.jpg",
  "the alchemist": "https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg",
  "the shack": "https://covers.openlibrary.org/b/isbn/9780964729230-L.jpg",
  siddhartha: "https://covers.openlibrary.org/b/isbn/9780553208849-L.jpg",
  "the prophet": "https://covers.openlibrary.org/b/isbn/9780394404288-L.jpg",
  dune: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
  "1984": "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
  "fahrenheit 451": "https://covers.openlibrary.org/b/isbn/9781451673319-L.jpg",
  "ender game": "https://covers.openlibrary.org/b/isbn/9780812550702-L.jpg",
  "the martian": "https://covers.openlibrary.org/b/isbn/9780553418026-L.jpg",
};

// Mengecek apakah URL cover masih placeholder/dummy.
const isPlaceholderCover = (url) =>
  String(url ?? "").includes("placehold.co") || String(url ?? "").includes("placeholder");

// Mengubah http menjadi https agar gambar lebih aman dimuat browser.
const normalizeImageUrl = (url) => {
  if (!url) return "";
  return String(url).replace(/^http:\/\//, "https://");
};

// Menentukan URL cover dari data database.
// Bisa berupa URL lengkap, path storage, atau nama file cover.
const getStoredCoverUrl = (cover) => {
  if (!cover || isPlaceholderCover(cover)) return "";

  const coverPath = String(cover);

  if (coverPath.startsWith("http")) return normalizeImageUrl(coverPath);
  if (coverPath.startsWith("/")) return `${API_URL}${coverPath}`;

  return `${API_URL}/storage/books/${coverPath}`;
};

// Mencari cover fallback berdasarkan kata kunci judul buku.
const getKnownCoverUrl = (title) => {
  const normalizedTitle = String(title ?? "").toLowerCase();
  const fallbackKey = Object.keys(KNOWN_COVERS).find((key) =>
    normalizedTitle.includes(key)
  );

  return fallbackKey ? KNOWN_COVERS[fallbackKey] : "";
};

// Component ini menampilkan cover buku.
// Urutannya: cover dari database, fallback dari judul terkenal, lalu fallback teks jika gambar tidak ada.
export default function BookCover({
  className = "h-full w-full object-cover",
  cover,
  fallbackClassName = "flex h-full w-full items-center justify-center bg-gray-100 text-center text-xs font-semibold text-gray-500",
  title,
}) {
  const storedCoverUrl = useMemo(() => getStoredCoverUrl(cover), [cover]);
  const knownCoverUrl = useMemo(() => getKnownCoverUrl(title), [title]);
  const [failedUrl, setFailedUrl] = useState("");

  // Jika gambar database gagal dimuat, jangan dipakai lagi dan pindah ke fallback.
  const primaryUrl = storedCoverUrl && failedUrl !== storedCoverUrl ? storedCoverUrl : "";
  const imageUrl = primaryUrl || (failedUrl !== knownCoverUrl ? knownCoverUrl : "");

  // Jika tidak ada URL gambar yang bisa dipakai, tampilkan kotak teks sederhana.
  if (!imageUrl) {
    return (
      <div className={fallbackClassName}>
        <span className="px-3">{title ?? "No cover"}</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title ?? "Cover buku"}
      className={className}
      loading="lazy"
      onError={() => {
        // Menandai URL ini gagal agar component mencoba sumber gambar lain.
        setFailedUrl(imageUrl);
      }}
    />
  );
}
