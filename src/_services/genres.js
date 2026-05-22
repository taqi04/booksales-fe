import API from "../_api"

// Service genres menghubungkan halaman genre/admin genre dengan backend API.

// Mengambil semua genre, termasuk banner_image jika tersedia dari database.
export const getGenres = async () => {
  const { data } = await API.get("/genres")
  const genres = data.data?.data ?? data.data ?? data;
  return Array.isArray(genres) ? genres : [];
}

// Mengambil detail satu genre berdasarkan id.
export const getGenre = async (id) => {
  const { data } = await API.get(`/genres/${id}`)
  return data.data ?? data
}

// Alias untuk kebutuhan naming show pada beberapa halaman.
export const showGenre = getGenre
export const showGenres = getGenre

// Menambah genre baru dari admin.
export const createGenre = async (payload) => {
  const { data } = await API.post("/genres", payload)
  return data
}

// Mengubah genre, misalnya nama atau URL banner.
export const updateGenre = async (id, payload) => {
  const { data } = await API.put(`/genres/${id}`, payload)
  return data
}

// Menghapus genre dari database lewat API.
export const deleteGenre = async (id) => {
  const { data } = await API.delete(`/genres/${id}`)
  return data
}
