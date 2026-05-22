import API from "../_api"

// Service books berisi semua request API untuk data buku.

// Mengambil semua buku dari backend.
export const getBooks = async () => {
  const { data } = await API.get("/books")
  const books = data.data?.data ?? data.data ?? data;
  return Array.isArray(books) ? books : [];
}

// Mengambil detail satu buku berdasarkan id.
export const getBook = async (id) => {
  const { data } = await API.get(`/books/${id}`)
  return data.data ?? data
}

// Alias show dipakai agar naming tetap fleksibel di halaman lain.
export const showBook = getBook
export const showBooks = getBook

// Menambah buku baru. Payload bisa berupa FormData jika ada upload cover.
export const createBook = async (payload) => {
  try {

    const response = await API.post("/books", payload)
    return response.data

  } catch (error) {
     console.log(error);
     throw error
  }

}

// Menghapus buku berdasarkan id.
export const deleteBook = async (id) => {
  const response = await API.delete(`/books/${id}`)
  return response.data
}

// Mengupdate buku.
// Jika payload FormData, method PUT dikirim lewat _method karena upload file lebih aman via POST.
export const updateBook = async (id, payload) => {
  if (payload instanceof FormData) {
    payload.append("_method", "PUT")
    const response = await API.post(`/books/${id}`, payload)
    return response.data
  }

  const response = await API.put(`/books/${id}`, payload)
  return response.data
}
