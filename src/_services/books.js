import API from "../_api"

export const getBooks = async () => {
  const { data } = await API.get("/books")
  const books = data.data?.data ?? data.data ?? data;
  return Array.isArray(books) ? books : [];
}

export const getBook = async (id) => {
  const { data } = await API.get(`/books/${id}`)
  return data.data ?? data
}

export const createBook = async (payload) => {
  try {

    const response = await API.post("/books", payload)
    return response.data

  } catch (error) {
     console.log(error);
     throw error
  }

}

export const deleteBook = async (id) => {
  const response = await API.delete(`/books/${id}`)
  return response.data
}

export const updateBook = async (id, payload) => {
  if (payload instanceof FormData) {
    payload.append("_method", "PUT")
    const response = await API.post(`/books/${id}`, payload)
    return response.data
  }

  const response = await API.put(`/books/${id}`, payload)
  return response.data
}
