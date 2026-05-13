import API from "../_api"

export const getGenres = async () => {
  const { data } = await API.get("/genres")
  const genres = data.data?.data ?? data.data ?? data;
  return Array.isArray(genres) ? genres : [];
}

export const getGenre = async (id) => {
  const { data } = await API.get(`/genres/${id}`)
  return data.data ?? data
}

export const createGenre = async (payload) => {
  const { data } = await API.post("/genres", payload)
  return data
}

export const updateGenre = async (id, payload) => {
  const { data } = await API.put(`/genres/${id}`, payload)
  return data
}

export const deleteGenre = async (id) => {
  const { data } = await API.delete(`/genres/${id}`)
  return data
}
