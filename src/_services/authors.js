import API from "../_api"

export const getAuthors = async () => {
  const { data } = await API.get("/authors")
  const authors = data.data?.data ?? data.data ?? data
  return Array.isArray(authors) ? authors : []
}

export const getAuthor = async (id) => {
  const { data } = await API.get(`/authors/${id}`)
  return data.data ?? data
}

export const createAuthor = async (payload) => {
  const { data } = await API.post("/authors", payload)
  return data
}

export const updateAuthor = async (id, payload) => {
  const { data } = await API.put(`/authors/${id}`, payload)
  return data
}

export const deleteAuthor = async (id) => {
  const { data } = await API.delete(`/authors/${id}`)
  return data
}
