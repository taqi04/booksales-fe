import API from "../_api"

// Service authors berisi semua request API yang berhubungan dengan data penulis.

// Mengambil semua author untuk ditampilkan di admin atau dipakai di form buku.
export const getAuthors = async () => {
  const { data } = await API.get("/authors")
  const authors = data.data?.data ?? data.data ?? data
  return Array.isArray(authors) ? authors : []
}

// Mengambil satu author berdasarkan id.
export const getAuthor = async (id) => {
  const { data } = await API.get(`/authors/${id}`)
  return data.data ?? data
}

// Alias supaya nama function tetap mudah dipakai kalau halaman butuh "show".
export const showAuthor = getAuthor
export const showAuthors = getAuthor

// Menambah author baru dari halaman admin.
export const createAuthor = async (payload) => {
  const { data } = await API.post("/authors", payload)
  return data
}

// Mengubah data author yang sudah ada.
export const updateAuthor = async (id, payload) => {
  const { data } = await API.put(`/authors/${id}`, payload)
  return data
}

// Menghapus author berdasarkan id.
export const deleteAuthor = async (id) => {
  const { data } = await API.delete(`/authors/${id}`)
  return data
}
